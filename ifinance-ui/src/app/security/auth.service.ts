import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../core/api.config';

export const TOKEN_KEY = 'token';

const INVALID_CREDENTIALS_MESSAGE = 'Usuário e/ou senha inválida!';

export interface JwtPayload {
  sub: string;
  user_id: number;
  name: string;
  authorities?: string;
  exp: number;
}

interface TokenResponse {
  accessToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly loginUrl = `${API_BASE_URL}/auth/login`;
  private readonly refreshTokenUrl = `${API_BASE_URL}/auth/refresh`;
  private readonly logoutUrl = `${API_BASE_URL}/auth/logout`;

  // Evita pedir vários tokens ao mesmo tempo quando várias requisições saem juntas
  private refreshing?: Promise<void>;

  jwtPayload?: JwtPayload;

  constructor(
    private readonly http: HttpClient,
    private readonly jwtHelper: JwtHelperService
  ) {
    this.loadToken();
  }

  async login(username: string, password: string): Promise<void> {
    try {
      // withCredentials: o navegador guarda o cookie do refresh token enviado pela API
      const response = await firstValueFrom(
        this.http.post<TokenResponse>(this.loginUrl, { username, password }, { withCredentials: true })
      );
      this.storeToken(response.accessToken);
    } catch (error) {
      if (error instanceof HttpErrorResponse && (error.status === 401 || error.status === 403)) {
        return Promise.reject(INVALID_CREDENTIALS_MESSAGE);
      }
      return Promise.reject(error);
    }
  }

  // Usa o cookie do refresh token para obter um novo access token
  getNewAccessToken(): Promise<void> {
    if (!this.refreshing) {
      this.refreshing = firstValueFrom(
        this.http.post<TokenResponse>(this.refreshTokenUrl, {}, { withCredentials: true })
      )
        .then(response => this.storeToken(response.accessToken))
        .finally(() => {
          this.refreshing = undefined;
        });
    }
    return this.refreshing;
  }

  async logout(): Promise<void> {
    try {
      // A API apaga o cookie do refresh token
      await firstValueFrom(this.http.post(this.logoutUrl, {}, { withCredentials: true }));
    } catch (error) {
      console.error('Erro ao encerrar a sessão na API', error);
    } finally {
      this.clearSession();
    }
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.jwtPayload = undefined;
  }

  // Access token ausente ou expirado (não quer dizer que o usuário saiu: o refresh token pode renovar)
  isInvalidAccessToken(): boolean {
    const token = localStorage.getItem(TOKEN_KEY);
    return !token || this.jwtHelper.isTokenExpired(token);
  }

  isLoggedIn(): boolean {
    return !!this.jwtPayload;
  }

  hasPermission(permission: string): boolean {
    const authorities = this.jwtPayload?.authorities ?? '';
    return authorities.split(' ').includes(permission);
  }

  hasAnyPermission(roles: string[]): boolean {
    return roles.some(role => this.hasPermission(role));
  }

  private storeToken(token: string): void {
    const payload = this.jwtHelper.decodeToken<JwtPayload>(token);
    if (!payload) {
      throw new Error('Token inválido');
    }
    this.jwtPayload = payload;
    localStorage.setItem(TOKEN_KEY, token);
  }

  private loadToken(): void {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      return;
    }
    try {
      this.storeToken(token);
    } catch {
      this.clearSession();
    }
  }

}
