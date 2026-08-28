import React from 'react';
import { X, History, ArrowUpRight, ArrowDownLeft, RefreshCw, Calendar, Trash2 } from 'lucide-react';
import { StockMovement } from '../types/inventory';
import { saveLocalMovements } from '../lib/supabase';

interface MovementHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  movements: StockMovement[];
  onClearHistory: () => void;
}

export const MovementHistoryModal: React.FC<MovementHistoryModalProps> = ({
  isOpen,
  onClose,
  movements,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Histórico de Movimentações
              </h2>
              <p className="text-xs text-slate-500">
                Registro de entradas, saídas e ajustes de balanço de estoque
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          {movements.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <History className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">Nenhuma movimentação registrada</p>
              <p className="text-xs text-slate-500 mt-1">
                Use os botões de ajuste rápido (+/-) ou o botão de movimentação para registrar entradas e saídas.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {movements.map((mov) => {
                const isPositive = mov.quantity_change > 0;
                const isNegative = mov.quantity_change < 0;

                return (
                  <div
                    key={mov.id}
                    className="p-3 bg-white border border-slate-200/80 rounded-xl flex items-center justify-between gap-3 hover:border-slate-300 transition-colors shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          isPositive
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                            : isNegative
                            ? 'bg-rose-50 border border-rose-200 text-rose-700'
                            : 'bg-teal-50 border border-teal-200 text-teal-700'
                        }`}
                      >
                        {isPositive ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : isNegative ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <RefreshCw className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {mov.product_name}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                          <span className="flex items-center gap-1 text-[11px] text-slate-400">
                            <Calendar className="w-3 h-3" />
                            {formatDate(mov.created_at)}
                          </span>
                          {mov.reason && (
                            <span className="text-slate-600">
                              • {mov.reason}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span
                        className={`font-mono text-sm font-bold ${
                          isPositive
                            ? 'text-emerald-700'
                            : isNegative
                            ? 'text-rose-700'
                            : 'text-teal-700'
                        }`}
                      >
                        {isPositive ? `+${mov.quantity_change}` : mov.quantity_change} un
                      </span>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {mov.previous_quantity} → {mov.new_quantity}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between">
          {movements.length > 0 ? (
            <button
              onClick={onClearHistory}
              className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Limpar Histórico
            </button>
          ) : <div />}
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
