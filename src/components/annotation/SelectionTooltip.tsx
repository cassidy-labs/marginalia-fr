"use client";

import type { AnnotationColor, AnnotationType, PendingSelection } from "@/types/annotation";

const COLORS: { color: AnnotationColor; bg: string; label: string }[] = [
  { color: "yellow", bg: "#fde047", label: "노란색" },
  { color: "blue", bg: "#93c5fd", label: "파란색" },
  { color: "green", bg: "#86efac", label: "초록색" },
  { color: "pink", bg: "#f9a8d4", label: "분홍색" },
];

const TYPES: { type: AnnotationType; icon: string; label: string }[] = [
  { type: "highlight", icon: "H", label: "형광펜" },
  { type: "underline", icon: "U", label: "밑줄" },
];

interface Props {
  pending: PendingSelection;
  onSave: (type: AnnotationType, color: AnnotationColor) => void;
  onClose: () => void;
}

export function SelectionTooltip({ pending, onSave, onClose }: Props) {
  const { tooltipAnchor, textSnapshot } = pending;

  return (
    <>
      {/* 배경 오버레이: 툴팁 외부 클릭 시 닫기 */}
      <div
        className="fixed inset-0 z-20"
        onMouseDown={(e) => {
          e.preventDefault();
          onClose();
        }}
      />

      {/* 툴팁 본체 */}
      <div
        className="absolute z-30 flex flex-col gap-1.5 rounded-xl bg-gray-900 px-3 py-2.5 shadow-2xl"
        style={{
          left: tooltipAnchor.x,
          top: tooltipAnchor.y,
          transform: "translate(-50%, calc(-100% - 10px))",
          minWidth: 200,
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* 선택된 텍스트 미리보기 */}
        <p className="max-w-xs truncate text-xs text-gray-400">
          &ldquo;{textSnapshot}&rdquo;
        </p>

        <div className="h-px bg-gray-700" />

        {/* 색상 + 타입 선택 */}
        <div className="flex items-center gap-2">
          {/* 색상 버튼 */}
          <div className="flex gap-1">
            {COLORS.map(({ color, bg, label }) => (
              <button
                key={color}
                aria-label={label}
                title={label}
                onClick={() => onSave("highlight", color)}
                className="h-5 w-5 rounded-full ring-2 ring-transparent transition hover:scale-110 hover:ring-white"
                style={{ backgroundColor: bg }}
              />
            ))}
          </div>

          <div className="h-4 w-px bg-gray-700" />

          {/* 타입 버튼 (밑줄) */}
          {TYPES.filter((t) => t.type !== "highlight").map(({ type, label }) => (
            <button
              key={type}
              aria-label={label}
              title={label}
              onClick={() => onSave(type, "yellow")}
              className="rounded px-1.5 py-0.5 text-xs font-medium text-gray-300 underline transition hover:bg-gray-700 hover:text-white"
            >
              {label}
            </button>
          ))}
        </div>

        {/* 꼬리 삼각형 */}
        <div
          className="absolute left-1/2 -translate-x-1/2 translate-y-full border-4 border-transparent border-t-gray-900"
          style={{ bottom: -8 }}
        />
      </div>
    </>
  );
}
