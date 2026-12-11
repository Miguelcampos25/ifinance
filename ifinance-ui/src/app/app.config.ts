import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localePt from '@angular/common/locales/pt';
import { ApplicationConfig, LOCALE_ID, provideZoneChangeDetection } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';
import { JWT_OPTIONS, JwtHelperService } from '@auth0/angular-jwt';
import Aura from '@primeng/themes/aura';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';

import { routes } from './app.routes';
import { PRIMENG_PT_BR } from './core/primeng-pt-br';
import { authInterceptor } from './security/auth.interceptor';

registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // O authInterceptor adiciona o access token e o renova com o refresh token quando expira
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),
    provideRouter(routes),
    // JwtHelperService (decodificar o token e ver a expiração)
    { provide: JWT_OPTIONS, useValue: {} },
    JwtHelperService,
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: false // mantém o tema claro mesmo com o Windows em modo escuro
        }
      },
      translation: PRIMENG_PT_BR
    }),
    MessageService,
    ConfirmationService,
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ]
};
