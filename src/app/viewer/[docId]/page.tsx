"use client";

import { use, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";

// pdfjs-dist는 모듈 평가 시점에 DOMMatrix 등 브라우저 전용 API를 사용한다.
// ssr: false 로 서버 실행을 완전히 차단해야 한다.
// ('use client' 만으로는 Next.js가 SSR pre-render 시 모듈을 평가하므로 불충분)
const PDFViewer = dynamic(
  () => import("@/components/pdf/PDFViewer").then((m) => ({ default: m.PDFViewer })),
  { ssr: false }
);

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
        <PDFViewer url={pdfUrl} documentId={docId} fileName={fileName} />
      </div>
    </div>
  );
}
