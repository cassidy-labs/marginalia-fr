"use client";

import { use, useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { PDFViewer } from "@/components/pdf/PDFViewer";

interface Props {
  params: Promise<{ docId: string }>;
}

export default function ViewerPage({ params }: Props) {
  const { docId } = use(params);

  // sessionStorage는 CSR에서만 접근 가능 → lazy init으로 SSR 분기
  // Phase 2에서 백엔드 presigned URL로 교체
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
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-gray-500">
        <p className="text-sm">PDF를 찾을 수 없습니다.</p>
        <Link href="/" className="text-sm text-blue-500 hover:underline">
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <AppHeader title={fileName} showBack />

      <div className="flex min-h-0 flex-1">
        <PDFViewer url={pdfUrl} />
      </div>
    </div>
  );
}
