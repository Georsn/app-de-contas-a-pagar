/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  X, 
  HelpCircle, 
  DollarSign, 
  CalendarDays,
  CheckCircle,
  Tag
} from 'lucide-react';
import { Transaction, TransactionType, TransactionStatus } from '../types';
import { CATEGORIES_PAGAR, CATEGORIES_RECEBER } from '../data';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  onClose?: () => void;
}

export default function TransactionForm({ onAddTransaction, onClose }: TransactionFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [type, setType] = useState<TransactionType>('pagar');
  const [category, setCategory] = useState('');
  const [dueDate, setDueDate] = useState('2026-05-19'); // Hoje em 2026-05-19
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Atualizar a categoria padrão quando mudar o tipo de transação
  useEffect(() => {
    const defaultCats = type === 'receber' ? CATEGORIES_RECEBER : CATEGORIES_PAGAR;
    setCategory(defaultCats[0] || 'Outros');
  }, [type]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!description.trim()) {
      newErrors.description = 'A descrição do lançamento é obrigatória.';
    }
    
    const parsedAmount = parseFloat(amount.replace(',', '.'));
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'Informe um valor válido e maior que R$ 0,00.';
    }

    if (!dueDate) {
      newErrors.dueDate = 'A data de vencimento é obrigatória.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const parsedAmount = parseFloat(amount.replace(',', '.'));
    
    // Determinar status padrão
    // Se a data de vencimento está no passado em relação a 2026-05-19, setamos "vencido" por padrão
    const todayStr = '2026-05-19';
    let initialStatus: TransactionStatus = 'pendente';
    if (dueDate < todayStr) {
      initialStatus = 'vencido';
    }

    onAddTransaction({
      description: description.trim(),
      amount: parsedAmount,
      type,
      category,
      dueDate,
      status: initialStatus,
    });

    // Resetar campos
    setDescription('');
    setAmount('');
    setErrors({});
    
    if (onClose) onClose();
  };

  const categories = type === 'receber' ? CATEGORIES_RECEBER : CATEGORIES_PAGAR;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" id="frm-add-transaction">
      {/* Title */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <span className="p-1 px-1.5 bg-indigo-50 text-indigo-700 rounded-md text-sm">+</span>
            Novo Lançamento
          </h3>
          <p className="text-[11px] text-slate-400">Preencha os dados abaixo para cadastrar</p>
        </div>
        {onClose && (
          <button 
            type="button" 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
            id="btn-close-form"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Segmented Control Selector for Type (Pagar vs Receber) */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
          Tipo Jurídico do Lançamento
        </label>
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setType('pagar')}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              type === 'pagar' 
                ? 'bg-rose-500 text-white shadow-sm' 
                : 'text-slate-600 hover:bg-slate-200/50'
            }`}
            id="btn-select-pagar"
          >
            <div className={`w-1.5 h-1.5 rounded-full ${type === 'pagar' ? 'bg-white' : 'bg-rose-500'}`} />
            Contas a Pagar (Despesa)
          </button>
          <button
            type="button"
            onClick={() => setType('receber')}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              type === 'receber' 
                ? 'bg-emerald-500 text-white shadow-sm' 
                : 'text-slate-600 hover:bg-slate-200/50'
            }`}
            id="btn-select-receber"
          >
            <div className={`w-1.5 h-1.5 rounded-full ${type === 'receber' ? 'bg-white' : 'bg-emerald-500'}`} />
            Contas a Receber (Receita)
          </button>
        </div>
      </div>

      {/* Description Field */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
          Descrição Simplificada
        </label>
        <div className="relative">
          <input
            type="text"
            className={`w-full text-sm bg-slate-50 border ${
              errors.description ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-200 focus:ring-indigo-100'
            } rounded-xl py-2.5 px-3.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-4 transition-all`}
            placeholder="Ex: Aluguel, Supermercado, Salário, Freela..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors(prev => ({ ...prev, description: '' }));
            }}
            id="inp-description"
          />
        </div>
        {errors.description && (
          <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1 animate-pulse">
            <span>⚠️</span> {errors.description}
          </p>
        )}
      </div>

      {/* Row: Value & Date */}
      <div className="grid grid-cols-2 gap-3">
        {/* Value Field */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Valor (R$)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-3 text-slate-400 text-xs font-bold">R$</span>
            <input
              type="text"
              inputMode="decimal"
              className={`w-full text-sm bg-slate-50 border ${
                errors.amount ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-200 focus:ring-indigo-100'
              } rounded-xl py-2.5 pl-9 pr-3.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-4 transition-all font-bold`}
              placeholder="0,00"
              value={amount}
              onChange={(e) => {
                // Permitir apenas numéricos e vírgula/ponto simples
                const value = e.target.value.replace(/[^0-9.,]/g, '');
                setAmount(value);
                if (errors.amount) setErrors(prev => ({ ...prev, amount: '' }));
              }}
              id="inp-amount"
            />
          </div>
          {errors.amount && (
            <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1">
              <span>⚠️</span> {errors.amount}
            </p>
          )}
        </div>

        {/* Due Date Field */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Vencimento
          </label>
          <div className="relative">
            <input
              type="date"
              className={`w-full text-sm bg-slate-50 border ${
                errors.dueDate ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-200 focus:ring-indigo-100'
              } rounded-xl py-2 px-3.5 text-slate-800 focus:outline-none focus:ring-4 transition-all`}
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                if (errors.dueDate) setErrors(prev => ({ ...prev, dueDate: '' }));
              }}
              id="inp-duedate"
            />
          </div>
          {errors.dueDate && (
            <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1">
              <span>⚠️</span> {errors.dueDate}
            </p>
          )}
        </div>
      </div>

      {/* Categories Selector Tags */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
          <Tag className="w-3.5 h-3.5" />
          <span>Categoria Selecionada: {category}</span>
        </label>
        
        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200/55 scrollbar-thin">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategory(cat)}
              className={`py-1 px-2.5 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                category === cat
                  ? 'bg-slate-800 text-white scale-105 shadow-sm font-semibold'
                  : 'bg-white hover:bg-slate-200/60 text-slate-600 border border-slate-200'
              }`}
              id={`btn-cat-${cat}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Button Save */}
      <button
        type="submit"
        className={`w-full text-slate-50 py-3 rounded-xl text-xs font-extrabold tracking-wide uppercase shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
          type === 'pagar' 
            ? 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 hover:shadow-rose-600/20' 
            : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 hover:shadow-emerald-600/20'
        }`}
        id="btn-submit-transaction"
      >
        <Plus className="w-4 h-4" />
        Salvar Lançamento Financeiro
      </button>
    </form>
  );
}
