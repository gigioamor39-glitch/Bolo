import React from 'react';
import { Package, AlertTriangle, CheckCircle2, TrendingUp, Tags } from 'lucide-react';
import { Product, StockStatus } from '../types/inventory';

interface StatsCardsProps {
  products: Product[];
  currentFilter: StockStatus;
  onSelectFilter: (filter: StockStatus) => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  products,
  currentFilter,
  onSelectFilter,
}) => {
  const totalProducts = products.length;
  
  const totalUnits = products.reduce((acc, p) => acc + (Number(p.quantity) || 0), 0);
  
  const lowStockItems = products.filter(
    (p) => p.quantity > 0 && p.quantity <= p.min_quantity
  );
  
  const outOfStockItems = products.filter((p) => p.quantity <= 0);
  
  const criticalCount = lowStockItems.length + outOfStockItems.length;

  const totalValue = products.reduce(
    (acc, p) => acc + (Number(p.quantity) || 0) * (Number(p.price) || 0),
    0
  );

  const uniqueCategories = new Set(products.map((p) => p.category)).size;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Total Products */}
      <div 
        onClick={() => onSelectFilter('all')}
        className={`bg-white border rounded-xl p-4 cursor-pointer transition-all shadow-xs hover:border-slate-300 ${
          currentFilter === 'all' ? 'border-slate-900 ring-1 ring-slate-900/20 bg-slate-50/50' : 'border-slate-200/80'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total de Produtos</span>
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
            <Package className="w-4 h-4 text-emerald-600" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{totalProducts}</span>
          <span className="text-xs text-slate-500 font-medium">{totalUnits} un. em estoque</span>
        </div>
      </div>

      {/* Critical Stock Alert */}
      <div 
        onClick={() => onSelectFilter('low_stock')}
        className={`border rounded-xl p-4 cursor-pointer transition-all shadow-xs ${
          criticalCount > 0 
            ? 'bg-amber-50/60 border-amber-200/90 hover:border-amber-300' 
            : 'bg-white border-slate-200/80 hover:border-slate-300'
        } ${currentFilter === 'low_stock' ? 'ring-2 ring-amber-400/50 border-amber-400' : ''}`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-amber-900 uppercase tracking-wider">Estoque Baixo</span>
          <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold text-amber-900 tracking-tight">{criticalCount}</span>
          <span className="text-xs text-amber-800/80 font-medium">
            {outOfStockItems.length > 0 ? `${outOfStockItems.length} zerados` : 'Necessitam compra'}
          </span>
        </div>
      </div>

      {/* Normal Stock */}
      <div 
        onClick={() => onSelectFilter('in_stock')}
        className={`bg-white border rounded-xl p-4 cursor-pointer transition-all shadow-xs hover:border-slate-300 ${
          currentFilter === 'in_stock' ? 'border-emerald-600 ring-1 ring-emerald-600/30 bg-emerald-50/20' : 'border-slate-200/80'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Estoque Regular</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold text-emerald-900 tracking-tight">
            {totalProducts - criticalCount}
          </span>
          <span className="text-xs text-slate-500 font-medium">Acima do mín.</span>
        </div>
      </div>

      {/* Total Valuation */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Valor Estimado</span>
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalValue)}
          </span>
          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Tags className="w-3 h-3 text-slate-400" />
            {uniqueCategories} cat.
          </span>
        </div>
      </div>
    </div>
  );
};
