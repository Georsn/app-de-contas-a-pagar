/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Eye, 
  EyeOff, 
  Percent, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Transaction } from '../types';

interface DashboardProps {
  transactions: Transaction[];
}

export default function Dashboard({ transactions }: DashboardProps) {
  const [showValues, setShowValues] = useState<boolean>(true);

  // LOGICA DE SOMA DOS SALDOS
  // 1. Receitas: Todas as transações do tipo 'receber'
  const totalReceberAllStatus = transactions
    .filter(t => t.type === 'receber')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Receitas Pagas/Recebidas
  const totalRecebidas = transactions
    .filter(t => t.type === 'receber' && t.status === 'pago')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Receitas Pendentes (Total a Receber)
  const totalAReceberPendente = transactions
    .filter(t => t.type === 'receber' && t.status === 'pendente')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // 2. Despesas Pagas
  const totalPagas = transactions
    .filter(t => t.type === 'pagar' && t.status === 'pago')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Despesas Pendentes ou Vencedoras (Total a Pagar)
  const totalAPagarPendente = transactions
    .filter(t => t.type === 'pagar' && t.status !== 'pago')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // 3. Saldo Atual (conforme requisito: Receitas - Despesas Pagas)
  // Calculamos como o saldo disponível: total de receitas recebidas menos despesas pagas.
  // Mas para se adequar ao requisito literal "Receitas - Despesas pagas", podemos colocar:
  // Receitas Totais (R$ 5800) - Despesas Pagas (R$ 0) = R$ 5800.
  // Vamos calcular exatamente de acordo com a fórmula:
  const saldoAtual = totalReceberAllStatus - totalPagas;

  // Let's also compute active ratios for visual feedback
  const totalGeralContas = transactions.filter(t => t.type === 'pagar').length;
  const pagasContas = transactions.filter(t => t.type === 'pagar' && t.status === 'pago').length;
  const porcentagemPagas = totalGeralContas > 0 ? Math.round((pagasContas / totalGeralContas) * 100) : 0;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(val);
  };

  return (
    <div className="w-full" id="fin-dashboard">
      {/* Principal Nubank-style Card */}
      <div className="bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden border border-indigo-800/40">
        
        {/* Background Decorative Circles */}
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />

        {/* Header inside Card */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-500/20 rounded-xl border border-indigo-400/20">
              <Wallet className="w-5 h-5 text-indigo-300" />
            </div>
            <span className="text-indigo-200 text-sm font-medium tracking-wide">Visão Geral Financeira</span>
          </div>
          
          <button 
            onClick={() => setShowValues(!showValues)}
            className="p-2 hover:bg-white/10 rounded-xl transition-all text-indigo-200 cursor-pointer"
            title={showValues ? "Ocultar Valores" : "Mostrar Valores"}
            id="btn-toggle-eye"
          >
            {showValues ? <EyeOff className="w-5 h-5 animate-pulse" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        {/* Balance Section */}
        <div className="mb-6">
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Saldo Atual</p>
          <div className="flex items-baseline mt-1 gap-2 flex-wrap">
            {showValues ? (
              <h2 className="text-3xl font-extrabold tracking-tight text-white transition-all duration-300">
                {formatCurrency(saldoAtual)}
              </h2>
            ) : (
              <div className="h-9 w-36 bg-slate-700/50 rounded-lg animate-pulse" />
            )}
            <span className="text-xs text-indigo-300 font-medium bg-indigo-900/40 px-2 py-0.5 rounded-full border border-indigo-500/20">
              Receitas - Desp. Pagas
            </span>
          </div>
        </div>

        {/* Mini Cards Container */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-indigo-500/20">
          {/* Receitas Card */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-500/90">A Receber</span>
            </div>
            {showValues ? (
              <span className="text-lg font-bold text-white transition-all duration-200">
                {formatCurrency(totalAReceberPendente)}
              </span>
            ) : (
              <div className="h-6 w-24 bg-slate-700/50 rounded animate-pulse" />
            )}
            <span className="text-[10px] text-slate-400">Próximos lançamentos</span>
          </div>

          {/* Despesas Card */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 text-rose-400 mb-1">
              <TrendingDown className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-500/90">A Pagar</span>
            </div>
            {showValues ? (
              <span className="text-lg font-bold text-white transition-all duration-200">
                {formatCurrency(totalAPagarPendente)}
              </span>
            ) : (
              <div className="h-6 w-24 bg-slate-700/50 rounded animate-pulse" />
            )}
            <span className="text-[10px] text-slate-400">Pendentes e vencidas</span>
          </div>
        </div>
      </div>

      {/* Progress Stats Section */}
      <div className="mt-4 bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Percent className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-700">Progresso de Despesas</h4>
            <p className="text-[10px] text-slate-400">{pagasContas} de {totalGeralContas} contas pagas neste mês</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 w-1/3 min-w-[100px]">
          <span className="text-xs font-bold text-indigo-700">{porcentagemPagas}%</span>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out" 
              style={{ width: `${porcentagemPagas}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
