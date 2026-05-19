/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionType = 'receber' | 'pagar';

export type TransactionStatus = 'pago' | 'pendente' | 'vencido';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  dueDate: string; // ISO string YYYY-MM-DD
  status: TransactionStatus;
}

export type FilterStatus = 'todas' | 'pagas' | 'pendentes' | 'vencidas';
export type FilterType = 'todos' | 'receber' | 'pagar';
