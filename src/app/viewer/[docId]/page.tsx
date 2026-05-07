"use client";

import { use, useState } from "react";

interface Props {
  params: Promise<{ docId: string }>;
}

export default function ViewerPage({ params }: Props) {
  const { docId } = use(params);

  // sessionStorage는 CSR에서만 접근 가능 → lazy init으로 SSR 분기
  // TODO: Phase 2에서 백엔드 presigned URL로 교체
  const [pdfUrl] = useState<string | null>(() =>
    typeof window !== "undefined" ? sessionStorage.getItem(`pdf_${docId}`) : null
  );
  const [fileName] = useState<string>(() =>
    typeof window !== "undefined"
      ? (sessionStorage.getItem(`pdf_name_${docId}`) ?? "document.pdf")
      : "document.pdf"
  );

  if (!pdfUrl) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        PDF를 불러오는 중...
      </div>
    );
  }

  // PDFViewer 컴포넌트는 Week 1 Day 2에서 구현
  return (
    <div className="flex h-screen flex-col bg-gray-100">
      <header className="flex h-12 items-center border-b border-gray-200 bg-white px-4">
        <span className="text-sm font-medium text-gray-700 truncate">{fileName}</span>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 items-center justify-center text-gray-400">
          PDFViewer — Week 1 Day 2에서 구현 예정
          <br />
          <code className="mt-2 text-xs text-gray-300 break-all">{pdfUrl}</code>
        </div>
      </div>
    </div>
  );
}
