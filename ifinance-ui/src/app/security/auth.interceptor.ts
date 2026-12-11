import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { API_BASE_URL } from '../core/api.config';
import { AuthService, TOKEN_KEY } from './auth.service';

// Requisições que não usam access token
const AUTH_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_BASE_URL)) {
    return next(req);
  }

  const auth = inject(AuthService);
  const router = inject(Router);

  const isAuthRequest = AUTH_PATHS.some(path => req.url.includes(path));
  const isSelfRegistration = req.method === 'POST' && req.url === `${API_BASE_URL}/users`;
  if (isAuthRequest || isSelfRegistration) {
    return next(req);
  }

  const goToLogin = () => {
    auth.clearSession();
    router.navigate(['/login'], { queryParams: { sessionExpired: true } });
  };

  const send = () => next(addTokenHeader(req)).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        goToLogin();
      }
      return throwError(() => error);
    })
  );

  // 1. Access token expirado: renova com o refresh token ANTES de enviar a requisição
  if (auth.isInvalidAccessToken()) {
    return from(auth.getNewAccessToken()).pipe(
      catchError((error: unknown) => {
        // Não foi possível renovar (refresh token expirado ou logout): volta ao login
        goToLogin();
        return throwError(() => error);
      }),
      switchMap(() => send())
    );
  }

  // 2. Token válido: só adiciona o cabeçalho
  return send();
};

function addTokenHeader(req: HttpRequest<unknown>): HttpRequest<unknown> {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    return req;
  }
  return req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
}
