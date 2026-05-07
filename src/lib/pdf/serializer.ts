import type { PageViewport } from "pdfjs-dist";
import type { AnnotationRect, TextQuoteSelector, PendingSelection } from "@/types/annotation";

const CONTEXT_LENGTH = 20;

/**
 * 사용자 텍스트 선택 → {rects, quoteSelector, textSnapshot} 직렬화.
 *
 * rects는 PDF 유저 공간 기준으로 저장 (viewport 독립적).
 * 저장 후 zoom 변경이 일어나도 viewport.convertToViewportPoint()로 재변환 가능.
 */
export function serializeSelection(
  range: Range,
  pageNumber: number,
  viewport: PageViewport,
  canvasEl: HTMLCanvasElement,
  fullPageText: string
): PendingSelection | null {
  const textSnapshot = range.toString().trim();
  if (!textSnapshot) return null;

  const canvasBounds = canvasEl.getBoundingClientRect();

  // getClientRects()는 멀티라인 선택 시 줄마다 rect를 반환
  const clientRects = Array.from(range.getClientRects()).filter(
    (r) => r.width > 1 && r.height > 1
  );
  if (clientRects.length === 0) return null;

  const rects: AnnotationRect[] = clientRects.map((r) => {
    // 화면 좌표 → canvas 내 상대 좌표 (CSS px)
    const relX1 = r.left - canvasBounds.left;
    const relY1 = r.top - canvasBounds.top;
    const relX2 = r.right - canvasBounds.left;
    const relY2 = r.bottom - canvasBounds.top;

    // CSS px → PDF 유저 공간 (viewport.scale 로 나눠서 기본 viewport 좌표로, 그 후 PDF 공간으로)
    const [pdfX1, pdfY1] = viewport.convertToPdfPoint(relX1, relY1);
    const [pdfX2, pdfY2] = viewport.convertToPdfPoint(relX2, relY2);

    return {
      x1: Math.min(pdfX1, pdfX2),
      y1: Math.min(pdfY1, pdfY2),
      x2: Math.max(pdfX1, pdfX2),
      y2: Math.max(pdfY1, pdfY2),
    };
  });

  const quoteSelector = buildQuoteSelector(textSnapshot, fullPageText);

  // 툴팁 앵커: 마지막 rect 우상단
  const lastRect = clientRects[clientRects.length - 1];
  const tooltipAnchor = { x: lastRect.right, y: lastRect.top };

  return { pageNumber, rects, quoteSelector, textSnapshot, tooltipAnchor };
}

function buildQuoteSelector(exact: string, fullText: string): TextQuoteSelector {
  const idx = fullText.indexOf(exact);
  if (idx === -1) {
    return { type: "TextQuoteSelector", exact, prefix: "", suffix: "" };
  }
  return {
    type: "TextQuoteSelector",
    exact,
    prefix: fullText.slice(Math.max(0, idx - CONTEXT_LENGTH), idx),
    suffix: fullText.slice(idx + exact.length, idx + exact.length + CONTEXT_LENGTH),
  };
}
