import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';

import { ErrorHandlerService } from '../../core/error-handler.service';
import { Category } from '../../core/model';
import { Permission } from '../../core/permissions';
import { AuthService } from '../../security/auth.service';
import { MessageComponent } from '../../shared/message/message.component';
import { CategoryService } from '../category.service';

@Component({
  selector: 'app-categories-list',
  imports: [FormsModule, ButtonModule, InputTextModule, TableModule, TooltipModule, MessageComponent],
  templateUrl: './categories-list.component.html',
  styleUrl: './categories-list.component.css'
})
export class CategoriesListComponent implements OnInit {

  @ViewChild('nameInput') nameInput?: ElementRef<HTMLInputElement>;

  readonly permission = Permission;

  categories: Category[] = [];
  name = '';
  // Categoria em edição (undefined = cadastrando uma nova)
  editing?: Category;
  loading = false;
  saving = false;

  constructor(
    private readonly categoryService: CategoryService,
    private readonly confirmation: ConfirmationService,
    private readonly messageService: MessageService,
    private readonly errorHandler: ErrorHandlerService,
    private readonly title: Title,
    public readonly auth: AuthService
  ) { }

  ngOnInit(): void {
    this.title.setTitle('Categorias - iFinance');
    this.load();
  }

  save(form: NgForm): void {
    const name = this.name.trim();
    const request = this.editing
      ? this.categoryService.update(this.editing.id, name)
      : this.categoryService.add(name);
    const successMessage = this.editing
      ? 'Categoria editada com sucesso!'
      : 'Categoria adicionada com sucesso!';

    this.saving = true;
    request
      .then(() => {
        this.editing = undefined;
        form.resetForm({ categoryName: '' });
        this.messageService.add({ severity: 'success', detail: successMessage });
        this.load();
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => {
        this.saving = false;
      });
  }

  startEdit(category: Category): void {
    this.editing = category;
    this.name = category.name;
    // Leva o foco para o campo, para quem usa teclado ou leitor de tela
    setTimeout(() => this.nameInput?.nativeElement.focus());
  }

  cancelEdit(form: NgForm): void {
    this.editing = undefined;
    form.resetForm({ categoryName: '' });
  }

  confirmRemoval(category: Category): void {
    this.confirmation.confirm({
      message: `Excluir a categoria "${category.name}"? As transações dela ficarão sem categoria.`,
      accept: () => this.delete(category)
    });
  }

  private load(): void {
    this.loading = true;
    this.categoryService.list()
      .then(result => {
        this.categories = result;
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => {
        this.loading = false;
      });
  }

  private delete(category: Category): void {
    this.categoryService.delete(category.id)
      .then(() => {
        if (this.editing?.id === category.id) {
          this.editing = undefined;
          this.name = '';
        }
        this.messageService.add({ severity: 'success', detail: 'Categoria excluída com sucesso!' });
        this.load();
      })
      .catch(error => this.errorHandler.handle(error));
  }
}
