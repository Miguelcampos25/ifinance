import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

import { ErrorHandlerService } from '../../core/error-handler.service';
import { User } from '../../core/model';
import { MessageComponent } from '../../shared/message/message.component';
import { UserService } from '../user.service';

@Component({
  selector: 'app-user-register',
  imports: [
    FormsModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    DatePicker,
    RouterLink,
    MessageComponent
  ],
  templateUrl: './user-register.component.html',
  styleUrl: './user-register.component.css'
})
export class UserRegisterComponent implements OnInit {

  user = new User();
  loading = false;
  readonly today = new Date();

  readonly genders = [
    { label: 'Masculino', value: 'MASCULINO' },
    { label: 'Feminino', value: 'FEMININO' },
    { label: 'Outro', value: 'OUTRO' },
    { label: 'Prefiro não dizer', value: 'PREFIRO_NAO_DIZER' }
  ];

  constructor(
    private readonly userService: UserService,
    private readonly errorHandler: ErrorHandlerService,
    private readonly messageService: MessageService,
    private readonly router: Router,
    private readonly title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('Cadastro de Usuário - iFinance');
  }

  save(): void {
    this.loading = true;
    this.userService.add(this.user)
      .then(() => {
        this.messageService.add({ severity: 'success', detail: 'Usuário adicionado com sucesso!' });
        this.router.navigate(['/login']);
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => {
        this.loading = false;
      });
  }

}
