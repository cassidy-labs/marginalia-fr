"use client";

const MIN_SCALE = 0.5;
const MAX_SCALE = 3.0;

interface PDFControlsProps {
  scale: number;
  numPages: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export function PDFControls({ scale, numPages, onZoomIn, onZoomOut }: PDFControlsProps) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-1 border-b border-gray-200 bg-white px-4">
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
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      </button>

      <span className="ml-4 text-xs text-gray-400">{numPages}페이지</span>
    </div>
  );
}
