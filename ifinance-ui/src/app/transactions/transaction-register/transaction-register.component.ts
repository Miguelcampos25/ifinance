import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

import { ErrorHandlerService } from '../../core/error-handler.service';
import { TRANSACTION_TYPE_OPTIONS, Transaction } from '../../core/model';
import { CategoryService } from '../../categories/category.service';
import { MessageComponent } from '../../shared/message/message.component';
import { TransactionService } from '../transaction.service';

@Component({
  selector: 'app-transaction-register',
  imports: [
    FormsModule,
    InputTextModule,
    InputNumberModule,
    ButtonModule,
    DatePicker,
    SelectModule,
    MessageComponent,
    RouterLink
  ],
  templateUrl: './transaction-register.component.html',
  styleUrl: './transaction-register.component.css'
})
export class TransactionRegisterComponent implements OnInit {

  readonly types = TRANSACTION_TYPE_OPTIONS;

  categories: { label: string; value: number }[] = [];
  transaction = new Transaction();
  loading = false;

  constructor(
    private readonly transactionService: TransactionService,
    private readonly categoryService: CategoryService,
    private readonly errorHandler: ErrorHandlerService,
    private readonly messageService: MessageService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly title: Title
  ) { }

  ngOnInit(): void {
    this.loadCategories();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.title.setTitle('Edição de Transação - iFinance');
      this.loadTransaction(Number(id));
    } else {
      this.title.setTitle('Nova Transação - iFinance');
    }
  }

  get editing(): boolean {
    return Boolean(this.transaction.id);
  }

  save(): void {
    if (this.editing) {
      this.updateTransaction();
    } else {
      this.addTransaction();
    }
  }

  startNew(): void {
    this.router.navigate(['/transactions/new']);
  }

  private loadCategories(): void {
    this.categoryService.list()
      .then(categories => {
        this.categories = categories.map(c => ({ label: c.name, value: c.id }));
      })
      .catch(error => this.errorHandler.handle(error));
  }

  private loadTransaction(id: number): void {
    this.transactionService.findById(id)
      .then(transaction => {
        this.transaction = transaction;
      })
      .catch(error => this.errorHandler.handle(error));
  }

  private updateTransaction(): void {
    this.loading = true;
    this.transactionService.update(this.transaction)
      .then(transaction => {
        this.transaction = transaction;
        this.messageService.add({ severity: 'success', detail: 'Transação editada com sucesso!' });
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => {
        this.loading = false;
      });
  }

  private addTransaction(): void {
    this.loading = true;
    this.transactionService.add(this.transaction)
      .then(addedTransaction => {
        this.messageService.add({ severity: 'success', detail: 'Transação adicionada com sucesso!' });
        this.router.navigate(['/transactions', addedTransaction.id]);
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => {
        this.loading = false;
      });
  }

}
