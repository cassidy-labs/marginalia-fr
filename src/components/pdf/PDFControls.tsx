"use client";

const MIN_SCALE = 0.5;
const MAX_SCALE = 3.0;

interface PDFControlsProps {
  scale: number;
  numPages: number;
  annotationCount: number;
  skimOpen: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleSkim: () => void;
}

export function PDFControls({
  scale,
  numPages,
  annotationCount,
  skimOpen,
  onZoomIn,
  onZoomOut,
  onToggleSkim,
}: PDFControlsProps) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-1 border-b border-gray-200 bg-white px-4">
      {/* 줌 컨트롤 */}
      <button
        onClick={onZoomOut}
        disabled={scale <= MIN_SCALE}
        aria-label="축소"
        className="flex h-7 w-7 items-center justify-center rounded text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
        </svg>
      </button>

      <span className="w-16 text-center text-sm tabular-nums text-gray-600">
        {Math.round(scale * 100)}%
      </span>

      <button
        onClick={onZoomIn}
        disabled={scale >= MAX_SCALE}
        aria-label="확대"
        className="flex h-7 w-7 items-center justify-center rounded text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>

      <span className="ml-2 text-xs text-gray-400">{numPages}p</span>

      {/* Skim 토글 */}
      <button
        onClick={onToggleSkim}
        aria-label="Skim 패널 토글"
        className={`ml-auto flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
          skimOpen
            ? "bg-blue-50 text-blue-600"
            : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
        }`}
      >
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 10h16M4 14h10M4 18h10"
          />
        </svg>
        Skim
        {annotationCount > 0 && (
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
              skimOpen ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
            }`}
          >
            {annotationCount}
          </span>
        )}
      </button>
    </div>
  );
}
