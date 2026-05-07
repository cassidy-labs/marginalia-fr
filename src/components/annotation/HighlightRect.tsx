"use client";

import type { AnnotationColor, AnnotationType, ViewportRect } from "@/types/annotation";

const COLOR_BG: Record<AnnotationColor, string> = {
  yellow: "rgba(250, 204, 21, 0.35)",
  blue: "rgba(96, 165, 250, 0.35)",
  green: "rgba(74, 222, 128, 0.35)",
  pink: "rgba(244, 114, 182, 0.35)",
};

const COLOR_LINE: Record<AnnotationColor, string> = {
  yellow: "rgba(234, 179, 8, 0.8)",
  blue: "rgba(59, 130, 246, 0.8)",
  green: "rgba(34, 197, 94, 0.8)",
  pink: "rgba(236, 72, 153, 0.8)",
};

interface Props {
  rect: ViewportRect;
  color: AnnotationColor;
  type: AnnotationType;
  isFlashing?: boolean;
}

export function HighlightRect({ rect, color, type, isFlashing = false }: Props) {
  const { left, top, width, height } = rect;
  const flashClass = isFlashing ? "annotation-flashing" : "";

  if (type === "underline") {
    return (
      <div
        className={`pointer-events-none absolute ${flashClass}`}
        style={{
          left,
          top: top + height - 2,
          width,
          height: 2,
          backgroundColor: COLOR_LINE[color],
          borderRadius: 1,
          color: COLOR_LINE[color],
        }}
      />
    );
  }

  return (
    <div
      className={`absolute cursor-pointer ${flashClass}`}
      style={{
        left,
        top,
        width,
        height,
        backgroundColor: COLOR_BG[color],
        mixBlendMode: "multiply",
        borderRadius: 2,
        color: COLOR_BG[color],
      }}
    />
  );
}
