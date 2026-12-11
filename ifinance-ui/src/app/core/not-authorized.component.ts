import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-not-authorized',
  imports: [RouterLink, ButtonModule],
  template: `
    <div class="container status-page">
      <i class="pi pi-lock status-icon" aria-hidden="true"></i>
      <h1>Acesso negado!</h1>
      <p>Você não tem permissão para acessar esta página.</p>
      <a pButton label="Ir para a página inicial" icon="pi pi-home" routerLink="/"></a>
    </div>
  `,
  styles: `
    .status-page { text-align: center; padding: 40px 15px; }
    .status-icon { font-size: 3rem; color: #dc2626; }
    a { width: auto; }
  `
})
export class NotAuthorizedComponent implements OnInit {

  constructor(private readonly title: Title) { }

  ngOnInit(): void {
    this.title.setTitle('Acesso negado - iFinance');
  }
}
