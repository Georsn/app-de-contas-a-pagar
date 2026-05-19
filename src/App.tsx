/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  RotateCcw, 
  Smartphone, 
  Layout, 
  Wifi, 
  Battery, 
  Signal, 
  Info,
  Calendar,
  Layers,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { Transaction, FilterStatus, FilterType } from './types';
import { INITIAL_TRANSACTIONS } from './data';
import Dashboard from './components/Dashboard';
import TransactionItem from './components/TransactionItem';
import TransactionForm from './components/TransactionForm';

export default function App() {
  // State for all current transactions (initialized from mock data)
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    return [...INITIAL_TRANSACTIONS];
  });

  // State for Layout Selection: 'smartphone' (default mobile simulator view) or 'desktop' (full screen dashboard)
  const [layoutMode, setLayoutMode] = useState<'smartphone' | 'desktop'>('smartphone');

  // Transaction form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('todos');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('todas');

  // Add a new transaction
  const handleAddTransaction = (newTransactionData: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...newTransactionData,
      id: Math.random().toString(36).substring(2, 9),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
    setIsFormOpen(false);
  };

  // Toggle paid status instantly
  const handleToggleStatus = (id: string) => {
    setTransactions((prev) => 
      prev.map((t) => {
        if (t.id === id) {
          let nextStatus: 'pago' | 'pendente' | 'vencido' = 'pago';
          if (t.status === 'pago') {
            // Verificar se era vencido em relação ao tempo atual (vencido se due < 2026-05-19)
            const todayStr = '2026-05-19';
            nextStatus = t.dueDate < todayStr ? 'vencido' : 'pendente';
          }
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
  };

  // Delete transaction safely
  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  // Reset to original 4 requested mock values
  const handleResetToMock = () => {
    setTransactions([...INITIAL_TRANSACTIONS]);
  };

  // Helper date checker
  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'pago') return false;
    if (status === 'vencido') return true;
    return dueDate < '2026-05-19';
  };

  // Filter and Search mechanism combined
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // 1. Text Search matching description or category
      const matchesSearch = 
        t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.toLowerCase());

      // 2. Type Filter (todos, pagar, receber)
      const matchesType = 
        filterType === 'todos' || t.type === filterType;

      // 3. Status Filter (todas, pagas, pendentes, vencidas)
      let matchesStatus = true;
      const isItemOverdue = isOverdue(t.dueDate, t.status);

      if (filterStatus === 'pagas') {
        matchesStatus = t.status === 'pago';
      } else if (filterStatus === 'pendentes') {
        matchesStatus = t.status === 'pendente' && !isItemOverdue;
      } else if (filterStatus === 'vencidas') {
        matchesStatus = isItemOverdue;
      }

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [transactions, searchTerm, filterType, filterStatus]);

  // Currency Formatter Utility
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(val);
  };

  // Category summary helper mapping for side stats (Binto Chart)
  const categoryStats = useMemo(() => {
    const summary: { [key: string]: { value: number; type: 'pagar' | 'receber' } } = {};
    transactions.forEach(t => {
      if (!summary[t.category]) {
        summary[t.category] = { value: 0, type: t.type };
      }
      summary[t.category].value += t.amount;
    });
    return Object.entries(summary).map(([name, data]) => ({
      name,
      value: data.value,
      type: data.type
    })).sort((a,b) => b.value - a.value);
  }, [transactions]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12 flex flex-col font-sans" id="root-app-container">
      
      {/* Top Professional Header Bar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 px-6 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          
          {/* Logo & Info */}
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1 px-2.5 bg-indigo-600 text-white font-black rounded-lg text-sm mr-1 shadow-md shadow-indigo-600/20">
                F
              </span>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-800">
                Finclass <span className="text-indigo-600 font-semibold text-xs ml-1 px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded-full">Controle de Contas</span>
              </h1>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Dispositivo emulando Data Local: 19 de Maio de 2026</p>
          </div>

          {/* Controls Bar: Layout Selector & Restart state */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* Reset state */}
            <button
              onClick={handleResetToMock}
              className="px-3.5 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
              title="Restaurar dados iniciais padrão"
              id="btn-restore"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Restaurar Mock</span>
            </button>

            {/* Layout Toggles */}
            <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200/45">
              <button
                onClick={() => setLayoutMode('smartphone')}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  layoutMode === 'smartphone'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Visualizador Mobile Premium"
                id="btn-set-smartphone-layout"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Smartphone</span>
              </button>
              <button
                onClick={() => setLayoutMode('desktop')}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  layoutMode === 'desktop'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Modo Web Dashboard Inteiro"
                id="btn-set-desktop-layout"
              >
                <Layout className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Web Amplo</span>
              </button>
            </div>
          </div>

        </div>
      </header>




      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 mt-6 flex-grow flex flex-col justify-center">

        {/* ========================================================= */}
        {/* INTERACTIVE SMARTPHONE LAYOUT (DEFAULT FINTECH DEVICE VIEW) */}
        {/* ========================================================= */}
        {layoutMode === 'smartphone' ? (
          <div className="w-full flex justify-center items-center py-4" id="view-smartphone-mode">
            
            {/* Elegant Handheld Smartphone Shell Wrapper on Desktop */}
            <div className="w-full max-w-[420px] bg-slate-950 rounded-[50px] p-4 shadow-2xl relative border-4 border-slate-800/80 ring-1 ring-slate-900/10 hover:shadow-indigo-500/5 transition-shadow duration-300">
              
              {/* Dynamic Simulated Physical Notch Speaker / Camera */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-36 bg-slate-950 rounded-b-2xl z-30 flex items-center justify-center gap-2">
                <div className="w-12 h-1 bg-slate-800 rounded-full" />
                <div className="w-2.5 h-2.5 bg-slate-900 rounded-full border border-slate-800" />
              </div>

              {/* Inside Screen Container (Screen Aspect) */}
              <div className="w-full bg-slate-50 rounded-[38px] overflow-hidden flex flex-col relative aspect-[9/19] select-none min-h-[720px]">
                
                {/* Simulated Phone Status Bar */}
                <div className="bg-indigo-950 text-white/90 text-xs px-6 pt-7 pb-2.5 flex items-center justify-between z-20">
                  <span className="font-bold text-[11px] tracking-tight">22:46</span>
                  
                  {/* Notch Filler space */}
                  <div className="w-16" />

                  {/* Right hand Status Icons */}
                  <div className="flex items-center gap-1 text-[10px]">
                    <span className="text-[9px] font-bold text-slate-400 mr-0.5">5G</span>
                    <Signal className="w-3.5 h-3.5" />
                    <Wifi className="w-3.5 h-3.5" />
                    <Battery className="w-4 h-4 text-emerald-400 fill-emerald-500" />
                  </div>
                </div>

                {/* Sub-Header / Fintech App Bar in Smartphone */}
                <div className="bg-indigo-950 text-white px-5 pb-5 pt-2 flex items-center justify-between shadow-md">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/20 flex items-center justify-center font-bold text-xs">
                      GS
                    </div>
                    <div>
                      <p className="text-[10px] text-indigo-200">Olá, Convidado!</p>
                      <p className="text-xs font-bold leading-tight">Finclass Fintech</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800/30">
                    Sincronizado
                  </span>
                </div>

                {/* Scrollable Smartphone OS Space */}
                <div className="flex-grow overflow-y-auto px-4 py-4 space-y-4 relative scrollbar-thin">
                  
                  {/* Dashboard metrics block */}
                  <Dashboard transactions={transactions} />

                  {/* Section Title & Search Input */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                        Fluxo de Caixa ({filteredTransactions.length})
                      </h3>
                      
                      <span className="text-[10px] font-medium text-slate-400">
                        {transactions.length} total
                      </span>
                    </div>

                    {/* Integrated Mobile Search Bar */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5" />
                      <input
                        type="text"
                        placeholder="Buscar transação..."
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl py-2.5 pl-9 pr-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 placeholder-slate-400 transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        id="search-smartphone"
                      />
                      {searchTerm && (
                        <button 
                          onClick={() => setSearchTerm('')}
                          className="absolute right-3 top-2.5 text-[10px] bg-slate-100 px-1.5 py-1 text-slate-500 rounded hover:bg-slate-200 cursor-pointer"
                        >
                          Limpar
                        </button>
                      )}
                    </div>

                    {/* Filter Pills */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                      {(['todos', 'pagar', 'receber'] as FilterType[]).map((type) => (
                        <button
                          key={type}
                          onClick={() => setFilterType(type)}
                          className={`py-1.5 px-3 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                            filterType === type
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200/80 shadow-xs'
                          }`}
                          id={`btn-mobile-filter-type-${type}`}
                        >
                          {type === 'todos' ? 'Todos' : type === 'pagar' ? 'A Pagar' : 'A Receber'}
                        </button>
                      ))}
                    </div>

                    {/* Horizontal Status Segments */}
                    <div className="grid grid-cols-4 gap-1 bg-slate-200/60 p-1 rounded-xl">
                      {(['todas', 'pagas', 'pendentes', 'vencidas'] as FilterStatus[]).map((st) => (
                        <button
                          key={st}
                          onClick={() => setFilterStatus(st)}
                          className={`py-1 px-1 rounded-lg text-[9px] font-bold text-center capitalize transition-all overflow-hidden whitespace-nowrap text-ellipsis cursor-pointer ${
                            filterStatus === st
                              ? 'bg-white text-slate-800 shadow-xs'
                              : 'text-slate-500 hover:text-slate-700'
                          }`}
                          id={`btn-mobile-filter-st-${st}`}
                        >
                          {st === 'todas' ? 'Todas' : st === 'pagas' ? 'Pagas' : st === 'pendentes' ? 'Pend.' : 'Venc.'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Transaction List mapped */}
                  <div className="space-y-3 pb-24">
                    <AnimatePresence initial={false}>
                      {filteredTransactions.length > 0 ? (
                        filteredTransactions.map((item) => (
                          <TransactionItem
                            key={item.id}
                            transaction={item}
                            onToggleStatus={handleToggleStatus}
                            onDeleteTransaction={handleDeleteTransaction}
                          />
                        ))
                      ) : (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="bg-white p-6 border border-slate-100 rounded-2xl text-center space-y-2 flex flex-col items-center justify-center py-8"
                          id="empty-mobile-filtered"
                        >
                          <div className="p-3 bg-slate-50 text-slate-400 rounded-full">
                            <Layers className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-extrabold text-slate-700">Nenhum lançamento localizado</p>
                            <p className="text-[10px] text-slate-400 mt-1">Experimente alterar os filtros aplicados acima.</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                </div>

                {/* Floating Bottom Navigator with Button */}
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-4/5 bg-white/90 backdrop-blur-md rounded-2xl py-3 px-5 shadow-lg border border-slate-200/40 flex items-center justify-between z-10">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold leading-none">Exibindo</span>
                    <span className="text-xs font-extrabold text-indigo-700 mt-0.5">{filteredTransactions.length} de {transactions.length}</span>
                  </div>

                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2 px-3.5 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer hover:shadow-lg shadow-indigo-600/10"
                    id="btn-mobile-add-fab"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar</span>
                  </button>
                </div>

                {/* Phone Bottom Notch line indicator */}
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-24 bg-slate-300 rounded-full" />


                {/* Modal Overlay / Slide-Up Action Sheet for Registering Form inside Smartphone */}
                <AnimatePresence>
                  {isFormOpen && (
                    <>
                      {/* Backdrop */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.3 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsFormOpen(false)}
                        className="absolute inset-0 bg-slate-900 z-40"
                      />

                      {/* Content Sheet */}
                      <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-2xl z-50 border-t border-slate-100"
                        id="widget-mobile-form"
                      >
                        {/* Safe visual pill */}
                        <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mb-3" />
                        
                        <TransactionForm 
                          onAddTransaction={handleAddTransaction}
                          onClose={() => setIsFormOpen(false)}
                        />
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>

              </div>
            </div>

          </div>




        ) : (




          // =========================================================
          // FULL WEB MODE (WEB DASHBOARD LAYOUT)
          // =========================================================
          <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6 items-start" id="view-desktop-mode">
            
            {/* Left side: Balanced overview and interactive form */}
            <div className="lg:col-span-1 space-y-4">
              
              <div className="bg-slate-800 text-white p-4.5 rounded-2xl flex items-center gap-3">
                <div className="p-2 bg-slate-700 rounded-lg text-emerald-400">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-100">Painel de Administração</h3>
                  <p className="text-[10px] text-slate-400">Crie lançamentos e calcule lucros/despesas em alta escala.</p>
                </div>
              </div>

              {/* Core Dashboard Indicators Card */}
              <Dashboard transactions={transactions} />

              {/* Custom Bento Box of Stats (Category totals) */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Lançamentos por Categoria</h4>
                  <span className="text-[10px] text-slate-400 font-semibold">{categoryStats.length} Ativas</span>
                </div>

                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {categoryStats.length > 0 ? (
                    categoryStats.map((catStat, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-600">{catStat.name}</span>
                          <span className={`font-bold ${catStat.type === 'receber' ? 'text-emerald-600' : 'text-slate-700'}`}>
                            {formatCurrency(catStat.value)}
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${catStat.type === 'receber' ? 'bg-emerald-400' : 'bg-slate-400'}`} 
                            style={{ width: `${Math.min((catStat.value / 6000) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">Nenhum dado financeiro consolidado.</p>
                  )}
                </div>
              </div>

              {/* Direct Web Form embedded (no need for click popups) */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm">
                <TransactionForm onAddTransaction={handleAddTransaction} />
              </div>

            </div>

            {/* Right side: Filter tools & Dynamic list */}
            <div className="lg:col-span-2 space-y-4">
              
              {/* Header Box filters */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Fluxo de Caixa Consolidado</h3>
                    <p className="text-xs text-slate-400">Gerencie todos os seus pagamentos em uma grade única ampla.</p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 self-start sm:self-auto">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
                    <span>Lançamentos totais: {filteredTransactions.length} exibidos</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Web Text Search widget */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      placeholder="Pesquisar descrição ou categoria..."
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 placeholder-slate-400 transition-all font-medium"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      id="search-desktop"
                    />
                  </div>

                  {/* Type Filter dropdown */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden xl:inline">Tipo:</span>
                    <select
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-700 font-semibold focus:outline-none"
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value as FilterType)}
                      id="select-desktop-type"
                    >
                      <option value="todos">Todos Lançamentos</option>
                      <option value="pagar">Somente Contas a Pagar</option>
                      <option value="receber">Somente Receitas a Receber</option>
                    </select>
                  </div>

                  {/* Status Filter buttons */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden xl:inline">Status:</span>
                    <select
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-700 font-semibold focus:outline-none"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                      id="select-desktop-status"
                    >
                      <option value="todas">Qualquer Status</option>
                      <option value="pagas">Contas Pagas / Recebidas</option>
                      <option value="pendentes">Situação Pendente</option>
                      <option value="vencidas">Contas Vencidas</option>
                    </select>
                  </div>
                </div>

              </div>

              {/* Transactions grid layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence initial={false}>
                  {filteredTransactions.length > 0 ? (
                    filteredTransactions.map((item) => (
                      <TransactionItem
                        key={item.id}
                        transaction={item}
                        onToggleStatus={handleToggleStatus}
                        onDeleteTransaction={handleDeleteTransaction}
                      />
                    ))
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="col-span-full bg-white p-12 border border-dashed border-slate-200 rounded-2xl text-center space-y-3 flex flex-col items-center justify-center py-16"
                      id="empty-desktop-filtered"
                    >
                      <div className="p-4 bg-indigo-50 text-indigo-500 rounded-full">
                        <Layers className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-700">Nenhum resultado filtrado sob estas condições</h4>
                        <p className="text-xs text-slate-400 max-w-sm mt-1 mx-auto">
                          Experimente usar palavras-chave mais genéricas ou redefinir os seletores de tipo e status do fluxo para exibir tudo.
                        </p>
                      </div>
                      <button 
                        onClick={() => {
                          setSearchTerm('');
                          setFilterType('todos');
                          setFilterStatus('todas');
                        }}
                        className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 py-1.5 px-3.5 rounded-lg transition-all cursor-pointer"
                      >
                        Limpar todos filtros
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>

          </div>
        )}

      </main>

    </div>
  );
}
