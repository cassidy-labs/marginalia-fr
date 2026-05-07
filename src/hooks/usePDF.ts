"use client";

import { useReducer, useEffect } from "react";
import { pdfjsLib } from "@/lib/pdf/pdfWorker";
import type { PDFDocumentProxy } from "pdfjs-dist";

type State =
  | { status: "idle"; doc: null; numPages: 0 }
  | { status: "loading"; doc: null; numPages: 0 }
  | { status: "success"; doc: PDFDocumentProxy; numPages: number }
  | { status: "error"; doc: null; numPages: 0; message: string };

type Action =
  | { type: "LOAD" }
  | { type: "SUCCESS"; doc: PDFDocumentProxy }
  | { type: "ERROR"; message: string }
  | { type: "RESET" };

const IDLE: State = { status: "idle", doc: null, numPages: 0 };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "LOAD":
      return { status: "loading", doc: null, numPages: 0 };
    case "SUCCESS":
      return { status: "success", doc: action.doc, numPages: action.doc.numPages };
    case "ERROR":
      return { status: "error", doc: null, numPages: 0, message: action.message };
    case "RESET":
      return IDLE;
  }
}

export function usePDF(url: string | null) {
  const [state, dispatch] = useReducer(reducer, IDLE);

  useEffect(() => {
    if (!url) {
      dispatch({ type: "RESET" });
      return;
    }

    // dispatch는 useReducer의 것 → react-hooks/set-state-in-effect 대상 아님
    dispatch({ type: "LOAD" });

    let cancelled = false;
    const task = pdfjsLib.getDocument({ url });

    task.promise
      .then((doc) => {
        if (!cancelled) dispatch({ type: "SUCCESS", doc });
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          dispatch({ type: "ERROR", message: (e as Error).message ?? "PDF 로드 실패" });
        }
      });

    return () => {
      cancelled = true;
      task.destroy().catch(() => {});
    };
  }, [url]);

  return state;
}
