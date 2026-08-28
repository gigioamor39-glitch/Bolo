import React, { useState } from 'react';
import { X, ArrowDownUp, PlusCircle, MinusCircle, Sliders, AlertCircle } from 'lucide-react';
import { Product } from '../types/inventory';

interface StockMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onConfirm: (product: Product, delta: number, reason: string) => Promise<void>;
}

export const StockMovementModal: React.FC<StockMovementModalProps> = ({
  isOpen,
  onClose,
  product,
  onConfirm,
}) => {
  const [movementType, setMovementType] = useState<'in' | 'out' | 'adjust'>('in');
  const [amount, setAmount] = useState<number | ''>(1);
  const [newTotalQuantity, setNewTotalQuantity] = useState<number | ''>('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !product) return null;

  const currentQty = product.quantity;

  const calculatedNewQty = () => {
    if (movementType === 'in') {
      const val = amount === '' ? 0 : Number(amount);
      return currentQty + val;
    }
    if (movementType === 'out') {
      const val = amount === '' ? 0 : Number(amount);
      return Math.max(0, currentQty - val);
    }
    if (movementType === 'adjust') {
      return newTotalQuantity === '' ? currentQty : Number(newTotalQuantity);
    }
    return currentQty;
  };

  const calculatedDelta = () => {
    if (movementType === 'in') {
      return amount === '' ? 0 : Number(amount);
    }
    if (movementType === 'out') {
      return amount === '' ? 0 : -Number(amount);
    }
    if (movementType === 'adjust') {
      const finalQ = newTotalQuantity === '' ? currentQty : Number(newTotalQuantity);
      return finalQ - currentQty;
    }
    return 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const delta = calculatedDelta();

    if (movementType !== 'adjust' && (amount === '' || Number(amount) <= 0)) {
      setError('Informe uma quantidade válida maior que zero.');
      return;
    }

    if (movementType === 'adjust' && (newTotalQuantity === '' || Number(newTotalQuantity) < 0)) {
      setError('Informe a nova quantidade válida (maior ou igual a 0).');
      return;
    }

    if (movementType === 'out' && Number(amount) > currentQty) {
      setError(`A quantidade de saída (${amount}) não pode ser maior que o estoque atual (${currentQty}).`);
      return;
    }

    setIsSubmitting(true);
    try {
      const defaultReason =
        movementType === 'in'
          ? `Entrada de estoque (+${amount} ${product.unit || 'un'})`
          : movementType === 'out'
          ? `Saída de estoque (-${amount} ${product.unit || 'un'})`
          : `Ajuste de inventário para ${newTotalQuantity} ${product.unit || 'un'}`;

      await onConfirm(product, delta, reason.trim() || defaultReason);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erro ao registrar movimentação.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <ArrowDownUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Movimentação de Estoque
              </h2>
              <p className="text-xs text-slate-500 truncate max-w-[220px]">
                {product.name}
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Current Stock Banner */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-slate-500 block">Estoque Atual:</span>
              <span className="text-lg font-bold font-mono text-slate-900">
                {product.quantity} <span className="text-xs text-slate-500 font-normal">{product.unit || 'un'}</span>
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Qtd. Mínima:</span>
              <span className="text-sm font-semibold font-mono text-amber-800">
                {product.min_quantity} {product.unit || 'un'}
              </span>
            </div>
          </div>

          {/* Type Selector (Entrada / Saída / Ajuste) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Tipo de Movimentação
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMovementType('in')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                  movementType === 'in'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs ring-1 ring-emerald-500/30'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                <span>Entrada</span>
              </button>

              <button
                type="button"
                onClick={() => setMovementType('out')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                  movementType === 'out'
                    ? 'bg-rose-50 border-rose-500 text-rose-800 shadow-xs ring-1 ring-rose-500/30'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <MinusCircle className="w-4 h-4 text-rose-600" />
                <span>Saída</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMovementType('adjust');
                  setNewTotalQuantity(product.quantity);
                }}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                  movementType === 'adjust'
                    ? 'bg-teal-50 border-teal-500 text-teal-800 shadow-xs ring-1 ring-teal-500/30'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Sliders className="w-4 h-4 text-teal-600" />
                <span>Ajuste Total</span>
              </button>
            </div>
          </div>

          {/* Amount input */}
          {movementType !== 'adjust' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {movementType === 'in' ? 'Quantidade a Adicionar' : 'Quantidade a Retirar'}
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="1"
                  className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-mono"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 uppercase">
                  {product.unit || 'un'}
                </span>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nova Quantidade Total Contada
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={newTotalQuantity}
                  onChange={(e) => setNewTotalQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0"
                  className="w-full bg-white border border-teal-400 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-mono"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 uppercase">
                  {product.unit || 'un'}
                </span>
              </div>
            </div>
          )}

          {/* Reason / Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Motivo / Observação <span className="text-slate-400 text-[11px]">(Opcional)</span>
            </label>
            <input
              type="text"
              placeholder={
                movementType === 'in'
                  ? 'Ex: Compra NF 1234, Devolução de cliente...'
                  : movementType === 'out'
                  ? 'Ex: Venda balcão, Consumo interno...'
                  : 'Ex: Contagem física de inventário...'
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          {/* Balance Preview */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Novo saldo previsto:</span>
            <span className="font-mono font-bold text-sm text-emerald-700">
              {calculatedNewQty()} {product.unit || 'un'}
            </span>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs hover:shadow-emerald-600/20 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Salvando...' : 'Confirmar Movimentação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
