import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { MessageService } from 'primeng/api';

const GENERIC_CLIENT_ERROR = 'Ocorreu um erro ao processar a sua solicitação.';
const GENERIC_SERVER_ERROR = 'Erro ao processar serviço remoto. Tente novamente.';
const CONNECTION_ERROR = 'Não foi possível conectar ao servidor. Verifique sua conexão.';

const STATUS_MESSAGES: Record<number, string> = {
  401: 'Sessão expirada. Faça login novamente.',
  403: 'Você não tem permissão para executar esta ação.',
  404: 'Registro não encontrado.'
};

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {

  constructor(private readonly messageService: MessageService) { }

  handle(error: unknown): void {
    this.messageService.add({ severity: 'error', detail: this.messageFor(error) });
  }

  private messageFor(error: unknown): string {
    if (typeof error === 'string') {
      return error;
    }

    console.error('Ocorreu um erro', error);

    if (!(error instanceof HttpErrorResponse)) {
      return GENERIC_SERVER_ERROR;
    }

    const apiMessage = this.apiMessage(error);
    if (apiMessage) {
      return apiMessage;
    }
    if (error.status === 0) {
      return CONNECTION_ERROR;
    }
    if (error.status >= 400 && error.status <= 499) {
      return STATUS_MESSAGES[error.status] ?? GENERIC_CLIENT_ERROR;
    }
    return GENERIC_SERVER_ERROR;
  }

  private apiMessage(error: HttpErrorResponse): string | undefined {
    const body = error.error;
    const message = Array.isArray(body) ? body[0]?.userMessage : undefined;
    return typeof message === 'string' && message ? message : undefined;
  }

}
