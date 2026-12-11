import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';

import { ErrorHandlerService } from '../../core/error-handler.service';
import {
  TRANSACTION_TYPE_LABELS,
  TRANSACTION_TYPE_OPTIONS,
  Transaction,
  TransactionFilter,
  TransactionType
} from '../../core/model';
import { Permission } from '../../core/permissions';
import { AuthService } from '../../security/auth.service';
import { TransactionService } from '../transaction.service';

const TYPE_ICONS: Record<TransactionType, string> = {
  RECEITA: 'pi-arrow-up-right',
  DESPESA: 'pi-arrow-down-right',
  INVESTIMENTO: 'pi-chart-line'
};

interface Totals {
  receitas: number;
  despesas: number;
  investimentos: number;
  saldo: number;
}

@Component({
  selector: 'app-transactions-list',
  imports: [
    CurrencyPipe,
    DatePipe,
    NgClass,
    FormsModule,
    ButtonModule,
    TableModule,
    TooltipModule,
    SelectModule,
    DatePicker,
    RouterLink
  ],
  templateUrl: './transactions-list.component.html',
  styleUrl: './transactions-list.component.css'
})
export class TransactionsListComponent implements OnInit {

  readonly types = TRANSACTION_TYPE_OPTIONS;
  readonly permission = Permission;

  transactions: Transaction[] = [];
  totals: Totals = { receitas: 0, despesas: 0, investimentos: 0, saldo: 0 };
  filter: TransactionFilter = {};
  loading = false;

  constructor(
    private readonly transactionService: TransactionService,
    private readonly confirmation: ConfirmationService,
    private readonly messageService: MessageService,
    private readonly errorHandler: ErrorHandlerService,
    private readonly title: Title,
    public readonly auth: AuthService
  ) { }

  ngOnInit(): void {
    this.title.setTitle('Transações - iFinance');
    this.search();
  }

  search(): void {
    this.loading = true;
    this.transactionService.search(this.filter)
      .then(result => {
        this.transactions = result;
        this.totals = this.calculateTotals(result);
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => {
        this.loading = false;
      });
  }

  clearFilter(): void {
    this.filter = {};
    this.search();
  }

  typeLabel(type: TransactionType): string {
    return TRANSACTION_TYPE_LABELS[type];
  }

  typeIcon(type: TransactionType): string {
    return TYPE_ICONS[type];
  }

  confirmRemoval(transaction: Transaction): void {
    this.confirmation.confirm({
      message: 'Tem certeza que deseja excluir esta transação?',
      accept: () => this.delete(transaction)
    });
  }

  private delete(transaction: Transaction): void {
    this.transactionService.delete(transaction.id)
      .then(() => {
        this.search();
        this.messageService.add({ severity: 'success', detail: 'Transação excluída com sucesso!' });
      })
      .catch(error => this.errorHandler.handle(error));
  }

  private calculateTotals(transactions: Transaction[]): Totals {
    const sumInCents = (type: TransactionType): number => transactions
      .filter(t => t.type === type)
      .reduce((sum, t) => sum + Math.round((t.amount || 0) * 100), 0);

    const receitas = sumInCents('RECEITA');
    const despesas = sumInCents('DESPESA');
    const investimentos = sumInCents('INVESTIMENTO');

    return {
      receitas: receitas / 100,
      despesas: despesas / 100,
      investimentos: investimentos / 100,
      saldo: (receitas - despesas - investimentos) / 100
    };
  }

}
