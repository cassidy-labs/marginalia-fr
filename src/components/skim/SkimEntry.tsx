"use client";

import type { Annotation, AnnotationColor } from "@/types/annotation";

const DOT_COLOR: Record<AnnotationColor, string> = {
  yellow: "#fde047",
  blue: "#60a5fa",
  green: "#4ade80",
  pink: "#f472b6",
};

interface Props {
  annotation: Annotation;
  onClick: () => void;
}

export function SkimEntry({ annotation, onClick }: Props) {
  const { pageNumber, textSnapshot, color, type, memo } = annotation;

  return (
    <button
      onClick={onClick}
      className="w-full px-4 py-3 text-left transition-colors hover:bg-gray-50 active:bg-gray-100"
    >
      <div className="flex items-start gap-2.5">
        {/* 색상 인디케이터 */}
        <span
          className="mt-[3px] h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: DOT_COLOR[color] }}
        />

        <div className="min-w-0 flex-1">
          {/* 텍스트 스냅샷 */}
          <p className="line-clamp-2 text-xs leading-relaxed text-gray-700">
            &ldquo;{textSnapshot}&rdquo;
          </p>

          {/* 메모 */}
          {memo && (
            <p className="mt-1 line-clamp-1 text-xs italic text-gray-400">{memo}</p>
          )}

          {/* 페이지 번호 + 타입 */}
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-400">
              p.{pageNumber}
            </span>
            {type === "underline" && (
              <span className="text-[10px] text-gray-400">밑줄</span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
