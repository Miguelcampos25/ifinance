import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

import { AuthService } from '../auth.service';

const DEFAULT_RETURN_URL = '/transactions';
const LOGIN_FAILED_MESSAGE = 'Não foi possível entrar. Tente novamente.';

@Component({
  selector: 'app-login-form',
  imports: [
    FormsModule,
    InputTextModule,
    ButtonModule,
    RouterLink
  ],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.css'
})
export class LoginFormComponent implements OnInit {

  credentials = { username: '', password: '' };
  msg?: string;
  loading = false;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('Login - iFinance');

    if (this.route.snapshot.queryParamMap.get('sessionExpired')) {
      this.msg = 'Sua sessão expirou. Faça login novamente.';
    }
  }

  login(): void {
    this.msg = undefined;
    this.loading = true;
    this.auth.login(this.credentials.username.trim(), this.credentials.password)
      .then(() => this.router.navigateByUrl(this.returnUrl()))
      .catch(error => {
        this.msg = typeof error === 'string' ? error : LOGIN_FAILED_MESSAGE;
      })
      .finally(() => {
        this.loading = false;
      });
  }

  private returnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl?.startsWith('/') ? returnUrl : DEFAULT_RETURN_URL;
  }

}
