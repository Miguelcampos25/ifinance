import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import moment from 'moment';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../core/api.config';
import { API_DATE_FORMAT, QUERY_DATE_FORMAT } from '../core/date-format';
import { Transaction, TransactionDto, TransactionFilter } from '../core/model';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private readonly transactionsUrl = `${API_BASE_URL}/transactions`;

  constructor(private readonly http: HttpClient) { }

  async search(filter: TransactionFilter = {}): Promise<Transaction[]> {
    let params = new HttpParams();

    if (filter.type) {
      params = params.set('type', filter.type);
    }
    if (filter.initialDate) {
      params = params.set('initialDate', moment(filter.initialDate).format(QUERY_DATE_FORMAT));
    }
    if (filter.finalDate) {
      params = params.set('finalDate', moment(filter.finalDate).format(QUERY_DATE_FORMAT));
    }

    const transactions = await firstValueFrom(
      this.http.get<TransactionDto[]>(this.transactionsUrl, { params })
    );
    return transactions.map(dto => this.toTransaction(dto));
  }

  async findById(id: number): Promise<Transaction> {
    const dto = await firstValueFrom(this.http.get<TransactionDto>(`${this.transactionsUrl}/${id}`));
    return this.toTransaction(dto);
  }

  async add(transaction: Transaction): Promise<Transaction> {
    const dto = await firstValueFrom(
      this.http.post<TransactionDto>(this.transactionsUrl, Transaction.toJson(transaction))
    );
    return this.toTransaction(dto);
  }

  async update(transaction: Transaction): Promise<Transaction> {
    const dto = await firstValueFrom(
      this.http.put<TransactionDto>(`${this.transactionsUrl}/${transaction.id}`, Transaction.toJson(transaction))
    );
    return this.toTransaction(dto);
  }

  async delete(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.transactionsUrl}/${id}`));
  }

  private toTransaction(dto: TransactionDto): Transaction {
    return Object.assign(new Transaction(), { ...dto, date: moment(dto.date, API_DATE_FORMAT).toDate() });
  }

}
