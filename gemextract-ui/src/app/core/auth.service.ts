// src/app/core/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, RegisterRequest, AuthResponse, extractToken, UserProfile } from './auth.models';
import { clearToken, getToken, setToken } from './token.util';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiBaseUrl + '/api/auth';
  readonly user$ = new BehaviorSubject<UserProfile | null>(null);

  constructor(private http: HttpClient) {}

  login(body: LoginRequest) {
    return this.http.post<AuthResponse>(`${this.base}/login`, body).pipe(
      tap(res => {
        const t = extractToken(res);
        if (t) setToken(t);
      })
    );
  }

  register(body: RegisterRequest) {
    return this.http.post<AuthResponse>(`${this.base}/register`, body).pipe(
      tap(res => {
        const t = extractToken(res);
        if (t) setToken(t);
      })
    );
  }

  fetchMe() {
    return this.http.get<any>(`${this.base}/me`).pipe(
      map((raw): UserProfile => {
        const id = raw?.id ?? raw?.userId ?? 0;
        const email = raw?.email ?? '';
        const uname =
          raw?.username ??
          raw?.name ??
          (typeof email === 'string' && email.includes('@') ? email.split('@')[0] : email);
        return { id, username: uname, email };
      }),
      tap({
        next: user => this.user$.next(user),
        error: () => this.user$.next(null)
      })
    );
  }

  tryRestoreSession() {
    if (!getToken()) { this.user$.next(null); return; }
    this.fetchMe().subscribe({ error: () => this.user$.next(null) });
  }

  /** 🔧 FIXED: use the same helper the interceptor/guard use */
  hasToken(): boolean {
    return !!getToken();
  }

  logout() {
    clearToken();
    this.user$.next(null);
  }

  // optional alias
  isLoggedIn() { return this.hasToken(); }
}
