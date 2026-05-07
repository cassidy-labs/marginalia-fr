"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { AppHeader } from "@/components/layout/AppHeader";

export default function HomePage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function handleFile(file: File) {
    if (file.type !== "application/pdf") return;
    // Phase 1: 로컬 blob URL — Phase 2에서 R2 presigned upload로 교체
    const blobUrl = URL.createObjectURL(file);
    const docId = uuidv4();
    sessionStorage.setItem(`pdf_${docId}`, blobUrl);
    sessionStorage.setItem(`pdf_name_${docId}`, file.name);
    router.push(`/viewer/${docId}`);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <AppHeader />

      <main className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="w-full max-w-lg text-center">
          <p className="mb-10 text-gray-500">
            PDF를 읽으면서 하이라이트·메모를 남기고 Skim처럼 모아보세요.
          </p>

          <div
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white px-8 py-16 transition hover:border-blue-400 hover:bg-blue-50"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
          >
            <svg
              className="mb-4 h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="text-sm font-medium text-gray-700">
              PDF 파일을 드래그하거나 클릭해서 업로드
            </p>
            <p className="mt-1 text-xs text-gray-400">PDF 파일만 지원</p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </div>
      </main>
    </div>
  );
}
