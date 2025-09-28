// src/app/core/auth.models.ts
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  accessToken?: string;
  jwt?: string;
  // add other fields if your backend sends them
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
}

export function extractToken(res: AuthResponse | any): string | null {
  return res?.token ?? res?.accessToken ?? res?.jwt ?? null;
}
