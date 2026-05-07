"use client";

import type { PageViewport } from "pdfjs-dist";
import { useAnnotationStore } from "@/store/annotationStore";
import { rectsToViewport } from "@/lib/pdf/deserializer";
import { HighlightRect } from "./HighlightRect";
import type { Annotation } from "@/types/annotation";

// s.getPage()는 내부에서 get()을 재호출해 셀렉터 스냅샷과 분리됨.
// s.byPage를 직접 읽어야 Zustand가 참조 동일성을 올바르게 추적한다.
const EMPTY: Annotation[] = [];

interface Props {
  pageNumber: number;
  viewport: PageViewport;
}

export function AnnotationOverlay({ pageNumber, viewport }: Props) {
  const annotations = useAnnotationStore((s) => s.byPage.get(pageNumber) ?? EMPTY);
  const flashId = useAnnotationStore((s) => s.flashAnnotationId);

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {annotations.map((ann) => {
        const { viewportRects, needsFallback } = rectsToViewport(ann.rects, viewport);

        if (needsFallback) {
          console.warn(`[AnnotationOverlay] page ${pageNumber} ann ${ann.id}: rects out of bounds`);
        }

        return viewportRects.map((vRect, i) => (
          <HighlightRect
            key={`${ann.id}-${i}`}
            rect={vRect}
            color={ann.color}
            type={ann.type}
            isFlashing={ann.id === flashId}
          />
        ));
      })}
    </div>
  );
}
