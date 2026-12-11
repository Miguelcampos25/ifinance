import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../core/api.config';
import { Category } from '../core/model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private readonly categoriesUrl = `${API_BASE_URL}/categories`;

  constructor(private readonly http: HttpClient) { }

  list(): Promise<Category[]> {
    return firstValueFrom(this.http.get<Category[]>(this.categoriesUrl));
  }

  add(name: string): Promise<Category> {
    return firstValueFrom(this.http.post<Category>(this.categoriesUrl, { name }));
  }

  update(id: number, name: string): Promise<Category> {
    return firstValueFrom(this.http.put<Category>(`${this.categoriesUrl}/${id}`, { name }));
  }

  async delete(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.categoriesUrl}/${id}`));
  }
}
