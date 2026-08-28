import React from 'react';
import { AlertTriangle, ArrowRight, X } from 'lucide-react';
import { Product } from '../types/inventory';

interface LowStockBannerProps {
  products: Product[];
  onFilterLowStock: () => void;
  onDismiss?: () => void;
}

export const LowStockBanner: React.FC<LowStockBannerProps> = ({
  products,
  onFilterLowStock,
}) => {
  const criticalProducts = products.filter((p) => p.quantity <= p.min_quantity);

  if (criticalProducts.length === 0) return null;

  const outOfStock = criticalProducts.filter((p) => p.quantity <= 0);
  const lowStock = criticalProducts.filter((p) => p.quantity > 0 && p.quantity <= p.min_quantity);

  return (
    <div className="bg-amber-50/90 border border-amber-200/90 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 flex-shrink-0 mt-0.5">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-2">
            Atenção: Itens em Nível Crítico de Estoque ({criticalProducts.length})
          </h4>
          <p className="text-xs text-amber-800/90 mt-0.5">
            {outOfStock.length > 0 && (
              <span className="text-rose-700 font-semibold mr-2">
                {outOfStock.length} produto(s) esgotado(s)
              </span>
            )}
            {lowStock.length > 0 && (
              <span>
                {lowStock.length} item(ns) atingiram ou estão abaixo da quantidade mínima estipulada.
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {criticalProducts.slice(0, 4).map((p) => (
              <span
                key={p.id}
                className="text-[11px] bg-white text-amber-900 border border-amber-200/80 px-2 py-0.5 rounded-md font-mono shadow-xs"
              >
                {p.name} ({p.quantity}/{p.min_quantity} {p.unit || 'un'})
              </span>
            ))}
            {criticalProducts.length > 4 && (
              <span className="text-[11px] text-amber-800/80 py-0.5 font-medium">
                +{criticalProducts.length - 4} outros
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={onFilterLowStock}
        id="btn-filter-low-stock-banner"
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs transition-all whitespace-nowrap self-start sm:self-center"
      >
        <span>Ver Itens Críticos</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
