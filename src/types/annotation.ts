export interface AnnotationRect {
  /** PDF 유저 공간 기준 좌표 (viewport/zoom 독립적) */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface TextQuoteSelector {
  type: "TextQuoteSelector";
  exact: string;
  prefix: string;
  suffix: string;
}

export type AnnotationType = "highlight" | "underline" | "memo";
export type AnnotationColor = "yellow" | "blue" | "green" | "pink";

export interface Annotation {
  id: string;
  documentId: string;
  pageNumber: number;
  rects: AnnotationRect[];
  quoteSelector: TextQuoteSelector;
  textSnapshot: string;
  type: AnnotationType;
  color: AnnotationColor;
  memo?: string;
  createdAt: string;
}

/** 저장 전 선택 중간 상태 */
export interface PendingSelection {
  pageNumber: number;
  rects: AnnotationRect[];
  quoteSelector: TextQuoteSelector;
  textSnapshot: string;
  /** 툴팁을 띄울 화면 좌표 (마지막 rect 기준) */
  tooltipAnchor: { x: number; y: number };
}

/** 화면 렌더링용 viewport 좌표 rect */
export interface ViewportRect {
  left: number;
  top: number;
  width: number;
  height: number;
}
