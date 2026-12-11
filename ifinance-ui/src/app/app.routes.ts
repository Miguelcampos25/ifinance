import { Routes } from '@angular/router';

import { NotAuthorizedComponent } from './core/not-authorized.component';
import { PageNotFoundComponent } from './core/page-not-found.component';
import { Permission } from './core/permissions';
import { authGuard } from './security/auth.guard';
import { LoginFormComponent } from './security/login-form/login-form.component';

// As telas (exceto login e páginas de aviso) são carregadas sob demanda (loadComponent),
// o que deixa o bundle inicial bem menor.
// data.roles: permissões que dão acesso à rota (verificadas pelo authGuard).
export const routes: Routes = [
  { path: '', redirectTo: 'transactions', pathMatch: 'full' },
  {
    path: 'transactions/new',
    loadComponent: () => import('./transactions/transaction-register/transaction-register.component')
      .then(m => m.TransactionRegisterComponent),
    canActivate: [authGuard],
    data: { roles: [Permission.REGISTER_TRANSACTION] }
  },
  {
    path: 'transactions/:id',
    loadComponent: () => import('./transactions/transaction-register/transaction-register.component')
      .then(m => m.TransactionRegisterComponent),
    canActivate: [authGuard],
    data: { roles: [Permission.REGISTER_TRANSACTION] }
  },
  {
    path: 'transactions',
    loadComponent: () => import('./transactions/transactions-list/transactions-list.component')
      .then(m => m.TransactionsListComponent),
    canActivate: [authGuard],
    data: { roles: [Permission.SEARCH_TRANSACTION] }
  },
  {
    path: 'categories',
    loadComponent: () => import('./categories/categories-list/categories-list.component')
      .then(m => m.CategoriesListComponent),
    canActivate: [authGuard],
    data: { roles: [Permission.SEARCH_CATEGORY] }
  },
  {
    path: 'reports',
    loadComponent: () => import('./reports/report-view/report-view.component')
      .then(m => m.ReportViewComponent),
    canActivate: [authGuard],
    data: { roles: [Permission.SEARCH_REPORT] }
  },
  {
    path: 'users/new',
    loadComponent: () => import('./users/user-register/user-register.component')
      .then(m => m.UserRegisterComponent)
  },
  {
    path: 'users',
    loadComponent: () => import('./users/users-list/users-list.component')
      .then(m => m.UsersListComponent),
    canActivate: [authGuard],
    data: { roles: [Permission.ADMIN] }
  },
  { path: 'login', component: LoginFormComponent },
  { path: 'not-authorized', component: NotAuthorizedComponent },
  { path: 'page-not-found', component: PageNotFoundComponent },
  { path: '**', redirectTo: 'page-not-found' } // importante que seja a última rota
];
