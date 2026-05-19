/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction } from './types';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    description: 'Salário Mensal',
    amount: 5000.00,
    type: 'receber',
    category: 'Trabalho',
    dueDate: '2026-05-05',
    status: 'pago' // Em português "Recebido" para receitas
  },
  {
    id: '2',
    description: 'Aluguel da Casa',
    amount: 1200.00,
    type: 'pagar',
    category: 'Moradia',
    dueDate: '2026-06-10',
    status: 'pendente'
  },
  {
    id: '3',
    description: 'Conta de Luz',
    amount: 250.00,
    type: 'pagar',
    category: 'Serviços',
    dueDate: '2026-05-15', // Anterior a 19-05-2026, logo Vencida se pendente
    status: 'vencido'
  },
  {
    id: '4',
    description: 'Freela Design',
    amount: 800.00,
    type: 'receber',
    category: 'Freelance',
    dueDate: '2026-05-25',
    status: 'pendente'
  }
];

export const CATEGORIES_RECEBER = [
  'Trabalho',
  'Freelance',
  'Investimentos',
  'Vendas',
  'Outros'
];

export const CATEGORIES_PAGAR = [
  'Moradia',
  'Serviços',
  'Alimentação',
  'Transporte',
  'Lazer',
  'Saúde',
  'Educação',
  'Outros'
];
