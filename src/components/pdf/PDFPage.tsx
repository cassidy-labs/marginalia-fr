"use client";

import { useEffect, useRef, useState } from "react";
import {
  OutputScale,
  RenderingCancelledException,
  TextLayer,
  setLayerDimensions,
} from "pdfjs-dist";
import type { PDFDocumentProxy, PageViewport, RenderTask } from "pdfjs-dist";

interface PDFPageProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  scale: number;
}

// A4 기준 placeholder 치수 (실제 렌더 전 레이아웃 확보용)
const A4_W = 595;
const A4_H = 842;

export function PDFPage({ pdfDoc, pageNumber, scale }: PDFPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<PageViewport | null>(null);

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

        // ── HiDPI(Retina) 대응 ───────────────────────────────────────────────
        // physViewport: canvas 물리 픽셀 렌더링용 (DPR 포함)
        // cssViewport:  TextLayer + 컨테이너 CSS 크기용 (DPR 미포함)
        const { sx: dpr } = new OutputScale();
        const physViewport = page.getViewport({ scale: scale * dpr });
        const cssViewport = page.getViewport({ scale });

        canvas.width = Math.floor(physViewport.width);
        canvas.height = Math.floor(physViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        // ── PDF 렌더링 ───────────────────────────────────────────────────────
        // pdfjs-dist 5.x: canvas 파라미터 사용 (canvasContext 대신)
        renderTask = page.render({ canvas, viewport: physViewport });
        await renderTask.promise;
        if (cancelled) return;

        // ── TextLayer 초기화 ─────────────────────────────────────────────────
        setLayerDimensions(textLayerDiv as HTMLDivElement, cssViewport);
        textLayerDiv.replaceChildren();

        textLayer = new TextLayer({
          textContentSource: page.streamTextContent(),
          container: textLayerDiv,
          viewport: cssViewport,
        });
        await textLayer.render();
        if (cancelled) return;

        // setViewport는 async callback 내부 → react-hooks/set-state-in-effect 대상 아님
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

  const cssW = viewport ? Math.floor(viewport.width) : Math.floor(A4_W * scale);
  const cssH = viewport ? Math.floor(viewport.height) : Math.floor(A4_H * scale);

  return (
    <div
      className="relative mx-auto my-3 bg-white shadow-md"
      style={{ width: cssW, height: cssH }}
    >
      {/* 렌더 전 placeholder */}
      {!viewport && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs text-gray-400">{pageNumber}페이지 로딩 중…</span>
        </div>
      )}

      {/* PDF 렌더링 canvas */}
      <canvas
        ref={canvasRef}
        className="absolute left-0 top-0"
        style={{ display: viewport ? "block" : "none" }}
      />

      {/* PDF.js TextLayer — 투명 텍스트로 드래그 선택 가능 */}
      <div ref={textLayerRef} className="textLayer" />

      {/* 어노테이션 오버레이 — Phase 2에서 채움 */}
      <div className="annotationOverlay" data-page={pageNumber} />
    </div>
  );
}
