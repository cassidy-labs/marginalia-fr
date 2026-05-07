"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";

interface AppHeaderProps {
  /** 헤더 중앙-좌측에 표시할 제목 (파일명 등) */
  title?: string;
  /** true면 로고 대신 뒤로가기 화살표 표시 */
  showBack?: boolean;
}

export function AppHeader({ title, showBack = false }: AppHeaderProps) {
  const email = useAuthStore((s) => s.email);
  const logout = useAuthStore((s) => s.logout);
  const hydrate = useAuthStore((s) => s.hydrate);

  // 쿠키 → Zustand 동기화 (새로고침 시 email 복원)
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4">
      {/* 좌측: 로고 or 뒤로가기 + 제목 */}
      <div className="flex min-w-0 items-center gap-3">
        {showBack ? (
          <Link
            href="/"
            className="shrink-0 text-gray-400 transition hover:text-gray-600"
            aria-label="홈으로"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
          </Link>
        ) : (
          <span className="shrink-0 text-sm font-bold text-gray-900">marginalia</span>
        )}
        {title && (
          <span className="truncate text-sm font-medium text-gray-600">{title}</span>
        )}
      </div>

      {/* 우측: 이메일 + 로그아웃 */}
      <div className="flex shrink-0 items-center gap-3">
        {email && (
          <span className="hidden text-xs text-gray-400 sm:block">{email}</span>
        )}
        <button
          onClick={logout}
          className="rounded-md px-2.5 py-1 text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
        >
          로그아웃
        </button>
      </div>
    </header>
  );
}
