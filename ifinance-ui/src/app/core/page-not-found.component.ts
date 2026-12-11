import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-page-not-found',
  imports: [RouterLink, ButtonModule],
  template: `
    <div class="container status-page">
      <i class="pi pi-compass status-icon" aria-hidden="true"></i>
      <h1>Página não encontrada</h1>
      <p>O endereço que você acessou não existe ou foi removido.</p>
      <a pButton label="Ir para a página inicial" icon="pi pi-home" routerLink="/"></a>
    </div>
  `,
  styles: `
    .status-page { text-align: center; padding: 40px 15px; }
    .status-icon { font-size: 3rem; color: #64748b; }
    a { width: auto; }
  `
})
export class PageNotFoundComponent implements OnInit {

  constructor(private readonly title: Title) { }

  ngOnInit(): void {
    this.title.setTitle('Página não encontrada - iFinance');
  }
}
