import { Component, HostListener } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../security/auth.service';
import { Permission } from '../permissions';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {

  displayingMenu = false;
  readonly permission = Permission;

  constructor(
    public readonly auth: AuthService,
    private readonly router: Router
  ) { }

  get userName(): string {
    return this.auth.jwtPayload?.name ?? '';
  }

  get isLoggedIn(): boolean {
    return this.auth.isLoggedIn();
  }

  toggleMenu(): void {
    this.displayingMenu = !this.displayingMenu;
  }

  // Tecla Esc fecha o menu
  @HostListener('document:keydown.escape')
  closeMenu(): void {
    this.displayingMenu = false;
  }

  logout(): void {
    // O logout sempre limpa a sessão local; só depois vamos para o login
    this.auth.logout()
      .then(() => {
        this.closeMenu();
        this.router.navigate(['/login']);
      });
  }

}
