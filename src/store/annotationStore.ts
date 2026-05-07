import { create } from "zustand";
import type {
  Annotation,
  AnnotationColor,
  AnnotationType,
  PendingSelection,
} from "@/types/annotation";

const EMPTY_PAGE: Annotation[] = [];

interface AnnotationState {
  /** 페이지 번호 → 해당 페이지 어노테이션 목록 */
  byPage: Map<number, Annotation[]>;
  /** 선택 중인 영역 (툴팁 표시용, 저장 전) */
  pendingSelection: PendingSelection | null;
  /** 현재 렌더 zoom 배율 (viewport scale) */
  scale: number;
  /** Skim 패널에서 클릭 시 잠깐 강조할 어노테이션 ID */
  flashAnnotationId: string | null;

  // actions
  setPendingSelection: (sel: PendingSelection | null) => void;
  setScale: (scale: number) => void;
  setFlashAnnotation: (id: string | null) => void;
  loadPage: (page: number, annotations: Annotation[]) => void;
  addAnnotation: (annotation: Annotation) => void;
  updateAnnotation: (id: string, pageNumber: number, memo: string) => void;
  removeAnnotation: (id: string, pageNumber: number) => void;
  getPage: (page: number) => Annotation[];
  getAllSorted: () => Annotation[];
}

export const useAnnotationStore = create<AnnotationState>((set, get) => ({
  byPage: new Map(),
  pendingSelection: null,
  scale: 1.5,
  flashAnnotationId: null,

  setPendingSelection: (sel) => set({ pendingSelection: sel }),
  setScale: (scale) => set({ scale }),
  setFlashAnnotation: (id) => set({ flashAnnotationId: id }),

  loadPage: (page, annotations) =>
    set((s) => {
      const next = new Map(s.byPage);
      next.set(page, annotations);
      return { byPage: next };
    }),

  addAnnotation: (annotation) =>
    set((s) => {
      const next = new Map(s.byPage);
      const existing = next.get(annotation.pageNumber) ?? [];
      next.set(annotation.pageNumber, [...existing, annotation]);
      return { byPage: next };
    }),

  updateAnnotation: (id, pageNumber, memo) =>
    set((s) => {
      const next = new Map(s.byPage);
      const page = (next.get(pageNumber) ?? []).map((a) => (a.id === id ? { ...a, memo } : a));
      next.set(pageNumber, page);
      return { byPage: next };
    }),

  removeAnnotation: (id, pageNumber) =>
    set((s) => {
      const next = new Map(s.byPage);
      next.set(
        pageNumber,
        (next.get(pageNumber) ?? []).filter((a) => a.id !== id)
      );
      return { byPage: next };
    }),

  getPage: (page) => get().byPage.get(page) ?? EMPTY_PAGE,

  getAllSorted: () => {
    const all: Annotation[] = [];
    get().byPage.forEach((anns) => all.push(...anns));
    return all.sort(
      (a, b) => a.pageNumber - b.pageNumber || a.createdAt.localeCompare(b.createdAt)
    );
  },
}));

// 편의 타입 re-export
export type { AnnotationType, AnnotationColor };
