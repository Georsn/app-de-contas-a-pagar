/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  RotateCcw,
  Check
} from 'lucide-react';
import { Transaction } from '../types';

interface TransactionItemProps {
  key?: string;
  transaction: Transaction;
  onToggleStatus: (id: string) => void;
  onDeleteTransaction?: (id: string) => void;
}

export default function TransactionItem({ 
  transaction, 
  onToggleStatus,
  onDeleteTransaction 
}: TransactionItemProps) {
  const { id, description, amount, type, category, dueDate, status } = transaction;

  // Formatar Moeda R$
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(val);
  };

  // Formatar Data ISO (YYYY-MM-DD) para PT-BR DD/MM/AAAA e nome simplificado
  const formatDate = (dateStr: string) => {
    if (!dateStr) return { full: '', short: '' };
    const [year, month, day] = dateStr.split('-');
    
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
    const listMonths = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];
    
    return {
      full: `${day}/${month}/${year}`,
      short: `${day} ${listMonths[dateObj.getMonth()]}`
    };
  };

  // Verificar se está vencido dinamicamente se o status for pendente
  // Data de referência: 2026-05-19
  const checkIsOverdue = () => {
    if (status === 'pago') return false;
    if (status === 'vencido') return true;
    
    const today = new Date('2026-05-19T22:46:51Z');
    today.setHours(0,0,0,0);
    
    const [year, month, day] = dueDate.split('-');
    const due = new Date(Number(year), Number(month) - 1, Number(day));
    due.setHours(0,0,0,0);
    
    return due < today;
  };

  const isOverdue = checkIsOverdue();
  const formattedDate = formatDate(dueDate);

  // Determinar cores e ícones baseados no tipo (pagar ou receber)
  const isIncome = type === 'receber';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className={`group relative overflow-hidden bg-white p-4 rounded-2xl border ${
        status === 'pago' 
          ? 'border-slate-100 hover:border-slate-200 opacity-80' 
          : isOverdue 
            ? 'border-rose-100 bg-rose-50/10 hover:border-rose-200' 
            : 'border-slate-100 hover:border-indigo-100'
      } shadow-sm transition-all duration-200 flex flex-col gap-3`}
      id={`transaction-card-${id}`}
    >
      {/* Decorative colored strip at the left edge */}
      <div 
        className={`absolute left-0 top-0 bottom-0 w-1 ${
          status === 'pago'
            ? 'bg-slate-300'
            : isIncome 
              ? 'bg-emerald-500' 
              : isOverdue 
                ? 'bg-rose-500 animate-pulse' 
                : 'bg-amber-500'
        }`}
      />

      {/* Primary content row */}
      <div className="flex items-start justify-between gap-3 pl-1">
        
        {/* Left Side: Type Icon + Info */}
        <div className="flex items-start gap-3">
          {/* Badge Icon */}
          <div 
            className={`p-2.5 rounded-xl flex-shrink-0 flex items-center justify-center ${
              status === 'pago'
                ? 'bg-slate-100 text-slate-500'
                : isIncome 
                  ? 'bg-emerald-50 text-emerald-600' 
                  : isOverdue 
                    ? 'bg-rose-50 text-rose-600' 
                    : 'bg-amber-50 text-amber-600'
            }`}
          >
            {isIncome ? (
              <ArrowUpRight className="w-5 h-5 flex-shrink-0" />
            ) : (
              <ArrowDownLeft className="w-5 h-5 flex-shrink-0" />
            )}
          </div>

          <div>
            <h3 className={`text-sm font-bold tracking-tight text-slate-800 ${status === 'pago' && 'line-through text-slate-400'}`}>
              {description}
            </h3>
            
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              {/* Category tag */}
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {category}
              </span>

              {/* Date string */}
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <span className="text-slate-300">•</span>
                <span>Vence: {formattedDate.short}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Amount & Toggle Checkbox */}
        <div className="flex flex-col items-end gap-1.5 text-right flex-shrink-0">
          <span 
            className={`text-sm font-extrabold tracking-tight ${
              status === 'pago'
                ? 'text-slate-400 line-through'
                : isIncome 
                  ? 'text-emerald-600' 
                  : 'text-slate-800'
            }`}
          >
            {isIncome ? '+' : '-'} {formatCurrency(amount)}
          </span>

          {/* Status Badge */}
          <div className="flex items-center">
            {status === 'pago' ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                <Check className="w-2.5 h-2.5" />
                {isIncome ? 'Recebido' : 'Pago'}
              </span>
            ) : isOverdue ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                <AlertTriangle className="w-2.5 h-2.5 animate-bounce" />
                Vencido
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                <Clock className="w-2.5 h-2.5" />
                Pendente
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Active control panel strip */}
      <div className="flex items-center justify-between border-t border-slate-50 pt-2.5 mt-1.5 pl-1">
        <span className="text-[10px] text-slate-400 font-medium">
          {status === 'pago' ? 'Lançamento concluído' : 'Aguardando validação'}
        </span>

        <div className="flex items-center gap-2">
          {/* Toggle Action */}
          <button
            onClick={() => onToggleStatus(id)}
            className={`text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition-all duration-200 cursor-pointer ${
              status === 'pago'
                ? 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                : isIncome
                  ? 'bg-emerald-50 hover:bg-emerald-500 hover:text-white text-emerald-600 border border-emerald-100'
                  : 'bg-amber-50 hover:bg-amber-500 hover:text-white text-amber-700 border border-amber-100'
            }`}
            title={status === 'pago' ? "Marcar como pendente" : "Marcar como concluído"}
            id={`btn-toggle-status-${id}`}
          >
            {status === 'pago' ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reverter</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isIncome ? 'Receber' : 'Pagar'}</span>
              </>
            )}
          </button>

          {/* Optional Delete Button */}
          {onDeleteTransaction && (
            <button
              onClick={() => onDeleteTransaction(id)}
              className="p-1.5 hover:bg-rose-50 hover:text-rose-600 text-slate-300 rounded-lg transition-all cursor-pointer"
              title="Excluir lançamento"
              id={`btn-delete-${id}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
