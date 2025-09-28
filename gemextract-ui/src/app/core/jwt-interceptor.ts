// src/app/core/jwt-interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { getToken } from './token.util';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = getToken();
  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    // TEMP: uncomment while debugging
    // console.log('[JWT] attaching bearer to', req.method, req.url);
  }
  return next(req);
};
