import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../core/api.config';
import { User, UserAdmin } from '../core/model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly usersUrl = `${API_BASE_URL}/users`;

  constructor(private readonly http: HttpClient) { }

  async add(user: User): Promise<void> {
    await firstValueFrom(this.http.post(this.usersUrl, User.toJson(user)));
  }

  // ---------- Gestão de usuários (ROLE_ADMIN) ----------

  list(): Promise<UserAdmin[]> {
    return firstValueFrom(this.http.get<UserAdmin[]>(this.usersUrl));
  }

  async updateActive(id: number, active: boolean): Promise<void> {
    await firstValueFrom(this.http.put<void>(`${this.usersUrl}/${id}/active`, active));
  }

  async updateAdmin(id: number, admin: boolean): Promise<void> {
    await firstValueFrom(this.http.put<void>(`${this.usersUrl}/${id}/admin`, admin));
  }
}
