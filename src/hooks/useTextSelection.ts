"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { PageViewport } from "pdfjs-dist";
import { serializeSelection } from "@/lib/pdf/serializer";
import type { PendingSelection } from "@/types/annotation";

interface Opts {
  pageNumber: number;
  viewport: PageViewport | null;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  textLayerRef: RefObject<HTMLDivElement | null>;
  containerRef: RefObject<HTMLDivElement | null>;
}

export function useTextSelection({
  pageNumber,
  viewport,
  canvasRef,
  textLayerRef,
  containerRef,
}: Opts) {
  const [pending, setPending] = useState<PendingSelection | null>(null);
  // handleMouseUp에서 최신 viewport를 참조하기 위한 ref
  const viewportRef = useRef(viewport);
  useEffect(() => {
    viewportRef.current = viewport;
  }, [viewport]);

  const clearPending = useCallback(() => {
    setPending(null);
    window.getSelection()?.removeAllRanges();
  }, []);

  const handleMouseUp = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp || !canvasRef.current || !textLayerRef.current || !containerRef.current) return;

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      setPending(null);
      return;
    }

    const range = sel.getRangeAt(0);
    const textLayer = textLayerRef.current;

    // 이 페이지의 textLayer 안에 선택이 있는지 확인
    if (!textLayer.contains(range.commonAncestorContainer)) {
      setPending(null);
      return;
    }

    // TextQuoteSelector prefix/suffix용 페이지 전체 텍스트
    const fullPageText = Array.from(textLayer.querySelectorAll("span"))
      .map((s) => s.textContent ?? "")
      .join("");

    const result = serializeSelection(range, pageNumber, vp, canvasRef.current, fullPageText);
    if (!result) {
      setPending(null);
      return;
    }

    // tooltipAnchor: 컨테이너 기준 상대 좌표 (absolute 포지셔닝용)
    const containerBounds = containerRef.current.getBoundingClientRect();
    const clientRects = Array.from(range.getClientRects()).filter((r) => r.width > 1);
    const firstRect = clientRects.at(0);
    if (firstRect) {
      result.tooltipAnchor = {
        x: firstRect.left + firstRect.width / 2 - containerBounds.left,
        y: firstRect.top - containerBounds.top,
      };
    }

    setPending(result);
  }, [canvasRef, textLayerRef, containerRef, pageNumber]);

  // document 레벨에서 mouseup 감지: textLayer 외부 클릭(clear) + 내부 선택(set) 모두 처리
  useEffect(() => {
    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, [handleMouseUp]);

  // Escape 키로 선택 취소
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") clearPending();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [clearPending]);

  return { pending, clearPending };
}
