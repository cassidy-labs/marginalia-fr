import { create } from "zustand";

const TOKEN_KEY = "auth_token";
const EMAIL_KEY = "auth_email";
const MAX_AGE = 60 * 60 * 24 * 7; // 7일

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${MAX_AGE}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0`;
}

interface AuthState {
  email: string;
  login: (email: string) => void;
  logout: () => void;
  /** 페이지 마운트 시 쿠키 → 스토어 동기화 */
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  email: "",

  login: (email) => {
    const token = `mock_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    writeCookie(TOKEN_KEY, token);
    writeCookie(EMAIL_KEY, email);
    set({ email });
  },

  logout: () => {
    deleteCookie(TOKEN_KEY);
    deleteCookie(EMAIL_KEY);
    set({ email: "" });
    // full reload → middleware가 /login으로 리다이렉트
    window.location.href = "/login";
  },

  hydrate: () => {
    const email = readCookie(EMAIL_KEY);
    if (email) set({ email });
  },
}));
