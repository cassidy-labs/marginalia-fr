"use client";

import { useMemo } from "react";
import { useAnnotationStore } from "@/store/annotationStore";
import { SkimEntry } from "./SkimEntry";
import type { Annotation, AnnotationColor } from "@/types/annotation";

const EMOJI: Record<AnnotationColor, string> = {
  yellow: "🟡",
  blue: "🔵",
  green: "🟢",
  pink: "🩷",
};

interface Props {
  fileName: string;
  onClose: () => void;
}

export function SkimPanel({ fileName, onClose }: Props) {
  const byPage = useAnnotationStore((s) => s.byPage);
  const setFlash = useAnnotationStore((s) => s.setFlashAnnotation);

  // 페이지 순 정렬된 flat 목록 — byPage Map이 바뀔 때만 재계산
  const sorted = useMemo<Annotation[]>(() => {
    return Array.from(byPage.entries())
      .sort(([a], [b]) => a - b)
      .flatMap(([, anns]) => [...anns].sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
  }, [byPage]);

  function handleClick(ann: Annotation) {
    // 해당 페이지로 스크롤
    document
      .getElementById(`pdf-page-${ann.pageNumber}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

    // 어노테이션 flash
    setFlash(ann.id);
    setTimeout(() => setFlash(null), 900);
  }

  function exportMarkdown() {
    const lines: string[] = [`# ${fileName}`, ""];
    let lastPage = -1;

    for (const ann of sorted) {
      if (ann.pageNumber !== lastPage) {
        if (lastPage !== -1) lines.push("");
        lines.push(`## p.${ann.pageNumber}`, "");
        lastPage = ann.pageNumber;
      }
      lines.push(`> "${ann.textSnapshot}"`);
      const meta = `${EMOJI[ann.color]} ${ann.type === "underline" ? "밑줄" : "하이라이트"}${ann.memo ? `  \n> *${ann.memo}*` : ""}`;
      lines.push(meta, "");
    }

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName.replace(/\.pdf$/i, "")}_annotations.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-gray-200 bg-white">
      {/* 헤더 */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2.5">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Skim</h2>
          <p className="text-[11px] text-gray-400">
            {sorted.length === 0 ? "메모 없음" : `${sorted.length}개`}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {/* 마크다운 내보내기 */}
          <button
            onClick={exportMarkdown}
            disabled={sorted.length === 0}
            title="마크다운으로 내보내기"
            className="flex h-7 w-7 items-center justify-center rounded text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
          </button>
          {/* 닫기 */}
          <button
            onClick={onClose}
            title="닫기"
            className="flex h-7 w-7 items-center justify-center rounded text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* 목록 */}
      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
              <svg className="h-5 w-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-400">아직 메모가 없어요</p>
            <p className="mt-1 text-xs text-gray-300">
              텍스트를 드래그해
              <br />
              하이라이트를 추가해보세요.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {sorted.map((ann) => (
              <SkimEntry key={ann.id} annotation={ann} onClick={() => handleClick(ann)} />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
