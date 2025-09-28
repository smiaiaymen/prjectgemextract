// src/app/core/token.util.ts
export const TOKEN_KEY = 'auth_token';

export function setToken(token: string | null | undefined) {
  if (!token) return clearToken();
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
