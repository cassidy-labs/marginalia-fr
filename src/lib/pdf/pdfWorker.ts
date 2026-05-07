"use client";

/**
 * PDF.js 싱글톤 초기화 모듈.
 *
 * Worker는 public/pdf.worker.min.mjs 에서 서빙.
 * npm install 시 postinstall 스크립트가 자동으로 복사.
 * (package.json > scripts > copy:worker)
 */
import * as pdfjsLib from "pdfjs-dist";

if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
}

export { pdfjsLib };
export type { PDFDocumentProxy, PDFPageProxy, PageViewport } from "pdfjs-dist";
