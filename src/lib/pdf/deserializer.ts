import type { PageViewport } from "pdfjs-dist";
import type { AnnotationRect, ViewportRect } from "@/types/annotation";

/**
 * PDF 유저 공간 rect → 현재 viewport 기준 CSS px rect 변환.
 * HighlightRect 컴포넌트에서 절대 위치 계산에 사용.
 */
export function rectToViewport(rect: AnnotationRect, viewport: PageViewport): ViewportRect {
  const [vx1, vy1] = viewport.convertToViewportPoint(rect.x1, rect.y1);
  const [vx2, vy2] = viewport.convertToViewportPoint(rect.x2, rect.y2);

  return {
    left: Math.min(vx1, vx2),
    top: Math.min(vy1, vy2),
    width: Math.abs(vx2 - vx1),
    height: Math.abs(vy2 - vy1),
  };
}

/**
 * rects 전부를 viewport 좌표로 변환.
 * rects가 현재 페이지 범위를 벗어나면 fallback 신호 반환.
 */
export function rectsToViewport(
  rects: AnnotationRect[],
  viewport: PageViewport
): { viewportRects: ViewportRect[]; needsFallback: boolean } {
  const { width, height } = viewport;
  const viewportRects = rects.map((r) => rectToViewport(r, viewport));

  const needsFallback = viewportRects.some(
    (r) => r.left < -5 || r.top < -5 || r.left + r.width > width + 5 || r.top + r.height > height + 5
  );

  return { viewportRects, needsFallback };
}

/**
 * TextQuoteSelector fallback: textLayer span을 순회해 정확한 텍스트를 찾고
 * 그 span의 DOM rect를 canvasEl 기준 상대 좌표로 반환.
 *
 * rects가 범위 밖일 때 (PDF 재처리, OCR 등) 사용.
 */
export function findViewportRectsByText(
  exact: string,
  textLayerEl: HTMLElement,
  canvasEl: HTMLCanvasElement
): ViewportRect[] {
  const canvasBounds = canvasEl.getBoundingClientRect();
  const results: ViewportRect[] = [];

  const spans = Array.from(textLayerEl.querySelectorAll<HTMLSpanElement>("span"));
  for (const span of spans) {
    if (!span.textContent?.includes(exact)) continue;
    const r = span.getBoundingClientRect();
    results.push({
      left: r.left - canvasBounds.left,
      top: r.top - canvasBounds.top,
      width: r.width,
      height: r.height,
    });
  }
  return results;
}
