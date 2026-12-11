import moment from 'moment';

import { API_DATE_FORMAT } from './date-format';

export type TransactionType = 'RECEITA' | 'DESPESA' | 'INVESTIMENTO';

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  RECEITA: 'Receita',
  DESPESA: 'Despesa',
  INVESTIMENTO: 'Investimento'
};

export const TRANSACTION_TYPE_OPTIONS = (Object.keys(TRANSACTION_TYPE_LABELS) as TransactionType[])
  .map(value => ({ label: TRANSACTION_TYPE_LABELS[value], value }));

export interface UserPayload {
  name: string;
  email: string;
  password: string;
  date: string;
  gender: string;
}

export class User {
  name!: string;
  email!: string;
  password!: string;
  date!: Date;
  gender!: string;

  static toJson(user: User): UserPayload {
    return {
      name: user.name,
      email: user.email,
      password: user.password,
      date: moment(user.date).format(API_DATE_FORMAT),
      gender: user.gender
    };
  }
}

export interface TransactionPayload {
  type: TransactionType;
  date: string;
  amount: number;
  description: string;
  categoryId: number | null;
}

export class Transaction {
  id!: number;
  type!: TransactionType;
  date!: Date;
  amount!: number;
  description!: string;
  categoryId: number | null = null;
  categoryName: string | null = null;

  static toJson(transaction: Transaction): TransactionPayload {
    return {
      type: transaction.type,
      date: moment(transaction.date).format(API_DATE_FORMAT),
      amount: transaction.amount,
      description: transaction.description,
      categoryId: transaction.categoryId ?? null
    };
  }
}

export type TransactionDto = Omit<Transaction, 'date'> & { date: string };

export interface TransactionFilter {
  type?: TransactionType | null;
  initialDate?: Date | null;
  finalDate?: Date | null;
}

export interface Category {
  id: number;
  name: string;
}

export interface ReportRow {
  label: string;
  receitas: number;
  despesas: number;
  investimentos: number;
  saldo: number;
}

export interface Report {
  initialDate: string;
  finalDate: string;
  total: ReportRow;
  byCategory: ReportRow[];
  byMonth: ReportRow[];
}

// Usuário como aparece na tela de gestão (somente administrador)
export interface UserAdmin {
  id: number;
  name: string;
  email: string;
  active: boolean;
  admin: boolean;
  permissions: string[];
}
