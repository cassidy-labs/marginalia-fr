"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  OutputScale,
  RenderingCancelledException,
  TextLayer,
  setLayerDimensions,
} from "pdfjs-dist";
import type { PDFDocumentProxy, PageViewport, RenderTask } from "pdfjs-dist";
import { v4 as uuidv4 } from "uuid";
import { useAnnotationStore } from "@/store/annotationStore";
import { useTextSelection } from "@/hooks/useTextSelection";
import { AnnotationOverlay } from "@/components/annotation/AnnotationOverlay";
import { SelectionTooltip } from "@/components/annotation/SelectionTooltip";
import type { Annotation, AnnotationColor, AnnotationType } from "@/types/annotation";

interface PDFPageProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  scale: number;
  documentId: string;
}

const A4_W = 595;
const A4_H = 842;

export function PDFPage({ pdfDoc, pageNumber, scale, documentId }: PDFPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<PageViewport | null>(null);

  const addAnnotation = useAnnotationStore((s) => s.addAnnotation);

  // ── PDF 렌더링 ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    const textLayerDiv = textLayerRef.current;
    if (!canvas || !textLayerDiv) return;

    let cancelled = false;
    let renderTask: RenderTask | null = null;
    let textLayer: TextLayer | null = null;

    (async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const { sx: dpr } = new OutputScale();
        const physViewport = page.getViewport({ scale: scale * dpr });
        const cssViewport = page.getViewport({ scale });

        canvas.width = Math.floor(physViewport.width);
        canvas.height = Math.floor(physViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        renderTask = page.render({ canvas, viewport: physViewport });
        await renderTask.promise;
        if (cancelled) return;

        setLayerDimensions(textLayerDiv as HTMLDivElement, cssViewport);
        textLayerDiv.replaceChildren();

        textLayer = new TextLayer({
          textContentSource: page.streamTextContent(),
          container: textLayerDiv,
          viewport: cssViewport,
        });
        await textLayer.render();
        if (cancelled) return;

        setViewport(cssViewport);
      } catch (e) {
        if (!(e instanceof RenderingCancelledException)) {
          console.error(`[PDFPage] page ${pageNumber} render error:`, e);
        }
      }
    })();

    return () => {
      cancelled = true;
      renderTask?.cancel();
      textLayer?.cancel();
    };
  }, [pdfDoc, pageNumber, scale]);

  // ── 텍스트 선택 감지 ───────────────────────────────────────────────────────
  const { pending, clearPending } = useTextSelection({
    pageNumber,
    viewport,
    canvasRef,
    textLayerRef,
    containerRef,
  });

  // ── 어노테이션 저장 ────────────────────────────────────────────────────────
  const handleSave = useCallback(
    (type: AnnotationType, color: AnnotationColor) => {
      if (!pending) return;

      const annotation: Annotation = {
        id: uuidv4(),
        documentId,
        pageNumber: pending.pageNumber,
        rects: pending.rects,
        quoteSelector: pending.quoteSelector,
        textSnapshot: pending.textSnapshot,
        type,
        color,
        createdAt: new Date().toISOString(),
      };

      addAnnotation(annotation);
      clearPending();
    },
    [pending, documentId, addAnnotation, clearPending]
  );

  const cssW = viewport ? Math.floor(viewport.width) : Math.floor(A4_W * scale);
  const cssH = viewport ? Math.floor(viewport.height) : Math.floor(A4_H * scale);

  return (
    <div
      ref={containerRef}
      id={`pdf-page-${pageNumber}`}
      className="relative mx-auto my-3 bg-white shadow-md"
      style={{ width: cssW, height: cssH }}
    >
      {/* 렌더 전 placeholder */}
      {!viewport && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs text-gray-400">{pageNumber}페이지 로딩 중…</span>
        </div>
      )}

      {/* PDF canvas (z-index 0) */}
      <canvas
        ref={canvasRef}
        className="absolute left-0 top-0"
        style={{ display: viewport ? "block" : "none" }}
      />

      {/* TextLayer (z-index 2, CSS에서 정의) */}
      <div ref={textLayerRef} className="textLayer" />

      {/* 하이라이트 오버레이 (z-index 10) */}
      {viewport && (
        <AnnotationOverlay pageNumber={pageNumber} viewport={viewport} />
      )}

      {/* 선택 툴팁 (z-index 30) */}
      {pending && (
        <SelectionTooltip
          pending={pending}
          onSave={handleSave}
          onClose={clearPending}
        />
      )}
    </div>
  );
}
