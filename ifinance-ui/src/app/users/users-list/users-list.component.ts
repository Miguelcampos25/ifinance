import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';

import { ErrorHandlerService } from '../../core/error-handler.service';
import { UserAdmin } from '../../core/model';
import { AuthService } from '../../security/auth.service';
import { UserService } from '../user.service';

@Component({
  selector: 'app-users-list',
  imports: [ButtonModule, TableModule, TagModule, TooltipModule],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.css'
})
export class UsersListComponent implements OnInit {

  users: UserAdmin[] = [];
  loading = false;

  constructor(
    private readonly userService: UserService,
    private readonly auth: AuthService,
    private readonly confirmation: ConfirmationService,
    private readonly messageService: MessageService,
    private readonly errorHandler: ErrorHandlerService,
    private readonly title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('Usuários - iFinance');
    this.load();
  }

  // O administrador não altera o próprio usuário (a API também bloqueia)
  isLoggedUser(user: UserAdmin): boolean {
    return user.id === this.auth.jwtPayload?.user_id;
  }

  confirmActive(user: UserAdmin): void {
    const active = !user.active;
    this.confirmation.confirm({
      message: active
        ? `Ativar o usuário ${user.name}?`
        : `Desativar o usuário ${user.name}? Ele não conseguirá mais entrar no sistema.`,
      accept: () => this.run(
        this.userService.updateActive(user.id, active),
        active ? 'Usuário ativado com sucesso!' : 'Usuário desativado com sucesso!')
    });
  }

  confirmAdmin(user: UserAdmin): void {
    const admin = !user.admin;
    this.confirmation.confirm({
      message: admin
        ? `Dar o perfil de administrador para ${user.name}?`
        : `Retirar o perfil de administrador de ${user.name}?`,
      accept: () => this.run(
        this.userService.updateAdmin(user.id, admin),
        admin ? 'Perfil de administrador concedido!' : 'Perfil de administrador retirado!')
    });
  }

  private run(request: Promise<void>, successMessage: string): void {
    request
      .then(() => {
        this.messageService.add({ severity: 'success', detail: successMessage });
        this.load();
      })
      .catch(error => this.errorHandler.handle(error));
  }

  private load(): void {
    this.loading = true;
    this.userService.list()
      .then(users => {
        this.users = users;
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => {
        this.loading = false;
      });
  }
}
