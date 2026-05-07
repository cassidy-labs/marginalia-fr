"use client";

import { useState } from "react";
import { PDFPage } from "./PDFPage";
import { PDFControls } from "./PDFControls";
import { SkimPanel } from "@/components/skim/SkimPanel";
import { usePDF } from "@/hooks/usePDF";
import { useAnnotationStore } from "@/store/annotationStore";

const DEFAULT_SCALE = 1.5;
const SCALE_STEP = 0.25;
const MIN_SCALE = 0.5;
const MAX_SCALE = 3.0;

interface PDFViewerProps {
  url: string;
  documentId: string;
  fileName?: string;
}

export function PDFViewer({ url, documentId, fileName = "document.pdf" }: PDFViewerProps) {
  const pdfState = usePDF(url);
  const [scale, setScale] = useState(DEFAULT_SCALE);
  const [skimOpen, setSkimOpen] = useState(false);

  const annotationCount = useAnnotationStore((s) => {
    let count = 0;
    s.byPage.forEach((anns) => { count += anns.length; });
    return count;
  });

  const zoomIn = () => setScale((s) => Math.min(parseFloat((s + SCALE_STEP).toFixed(2)), MAX_SCALE));
  const zoomOut = () => setScale((s) => Math.max(parseFloat((s - SCALE_STEP).toFixed(2)), MIN_SCALE));

  if (pdfState.status === "loading" || pdfState.status === "idle") {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          PDF 불러오는 중…
        </div>
      </div>
    );
  }

  if (pdfState.status === "error") {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-red-500">PDF 로드 실패: {pdfState.message}</p>
      </div>
    );
  }

  const { doc, numPages } = pdfState;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <PDFControls
        scale={scale}
        numPages={numPages}
        annotationCount={annotationCount}
        skimOpen={skimOpen}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onToggleSkim={() => setSkimOpen((o) => !o)}
      />

      <div className="flex min-h-0 flex-1">
        {/* 페이지 스크롤 영역 */}
        <div className="flex-1 overflow-y-auto bg-gray-300 px-4 py-2">
          {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
            <PDFPage
              key={`${url}-${pageNum}`}
              pdfDoc={doc}
              pageNumber={pageNum}
              scale={scale}
              documentId={documentId}
            />
          ))}
        </div>

        {/* Skim 패널 */}
        {skimOpen && (
          <SkimPanel fileName={fileName} onClose={() => setSkimOpen(false)} />
        )}
      </div>
    </div>
  );
}
