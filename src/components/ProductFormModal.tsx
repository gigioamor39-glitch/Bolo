import React, { useState, useEffect } from 'react';
import { X, Package, AlertCircle, Sparkles, Hash, DollarSign, Layers } from 'lucide-react';
import { Product } from '../types/inventory';
import { DEFAULT_CATEGORIES } from '../lib/supabase';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id' | 'created_at' | 'updated_at'> | Product) => Promise<void>;
  productToEdit?: Product | null;
  existingCategories: string[];
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
  existingCategories,
}) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [minQuantity, setMinQuantity] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [unit, setUnit] = useState('un');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Combine default categories with any existing in products
  const allCategories = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES.map((c) => c.name),
      ...existingCategories.filter(Boolean),
    ])
  );

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name || '');
      setSku(productToEdit.sku || '');
      setQuantity(productToEdit.quantity ?? 0);
      setMinQuantity(productToEdit.min_quantity ?? 0);
      setCategory(productToEdit.category || 'Outros');
      setPrice(productToEdit.price || '');
      setUnit(productToEdit.unit || 'un');
      setNotes(productToEdit.notes || '');
      setCustomCategory('');
    } else {
      setName('');
      setSku('');
      setQuantity(0);
      setMinQuantity(5);
      setCategory(allCategories[0] || 'Eletrônicos');
      setCustomCategory('');
      setPrice('');
      setUnit('un');
      setNotes('');
    }
    setErrorMessage('');
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim()) {
      setErrorMessage('O nome do produto é obrigatório.');
      return;
    }

    const finalQuantity = quantity === '' ? 0 : Number(quantity);
    if (isNaN(finalQuantity) || finalQuantity < 0) {
      setErrorMessage('A quantidade deve ser um número maior ou igual a 0.');
      return;
    }

    const finalMinQuantity = minQuantity === '' ? 0 : Number(minQuantity);
    if (isNaN(finalMinQuantity) || finalMinQuantity < 0) {
      setErrorMessage('A quantidade mínima deve ser um número maior ou igual a 0.');
      return;
    }

    const finalCategory = category === '__custom__' ? customCategory.trim() : category;
    if (!finalCategory) {
      setErrorMessage('Selecione ou digite uma categoria.');
      return;
    }

    const finalPrice = price === '' ? 0 : Number(price);

    setIsSubmitting(true);
    try {
      if (productToEdit) {
        await onSave({
          ...productToEdit,
          name: name.trim(),
          sku: sku.trim() || undefined,
          quantity: finalQuantity,
          min_quantity: finalMinQuantity,
          category: finalCategory,
          price: finalPrice,
          unit: unit || 'un',
          notes: notes.trim() || undefined,
        });
      } else {
        await onSave({
          name: name.trim(),
          sku: sku.trim() || undefined,
          quantity: finalQuantity,
          min_quantity: finalMinQuantity,
          category: finalCategory,
          price: finalPrice,
          unit: unit || 'un',
          notes: notes.trim() || undefined,
        });
      }
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao salvar o produto.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateSku = () => {
    if (!name.trim()) return;
    const prefix = name.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'PRD');
    const randomNum = Math.floor(100 + Math.random() * 900);
    setSku(`${prefix}-${randomNum}`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {productToEdit ? 'Editar Produto' : 'Cadastrar Novo Produto'}
              </h2>
              <p className="text-xs text-slate-500">
                Preencha os dados do item e parâmetros de estoque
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Nome do Produto */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nome do Produto <span className="text-emerald-600">*</span>
            </label>
            <input
              type="text"
              id="input-product-name"
              required
              placeholder="Ex: Teclado Mecânico RGB, Café Especial..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
            />
          </div>

          {/* Quantidade e Quantidade Mínima */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quantidade Atual <span className="text-emerald-600">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="input-product-quantity"
                  min="0"
                  step="1"
                  required
                  placeholder="0"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-mono"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 uppercase">
                  {unit}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">Saldo inicial em estoque</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-900 mb-1">
                Quantidade Mínima <span className="text-amber-600">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="input-product-min-quantity"
                  min="0"
                  step="1"
                  required
                  placeholder="5"
                  value={minQuantity}
                  onChange={(e) => setMinQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-amber-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 font-mono"
                />
                <span className="absolute right-3 top-2.5 text-xs text-amber-600 uppercase">
                  {unit}
                </span>
              </div>
              <span className="text-[11px] text-amber-800/80 mt-1 block">Gera alerta quando atingir este valor</span>
            </div>
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Categoria <span className="text-emerald-600">*</span>
            </label>
            <div className="space-y-2">
              <select
                id="select-product-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">+ Adicionar Nova Categoria...</option>
              </select>

              {category === '__custom__' && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="input-custom-category"
                    placeholder="Digite o nome da nova categoria..."
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="flex-1 bg-white border border-emerald-500 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    autoFocus
                  />
                </div>
              )}
            </div>
          </div>

          {/* SKU and Unidade */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Código / SKU <span className="text-slate-400 text-[11px]">(Opcional)</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateSku}
                  className="text-[11px] text-emerald-600 hover:text-emerald-700 flex items-center gap-1 font-semibold"
                >
                  <Sparkles className="w-3 h-3" /> Gerar
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  id="input-product-sku"
                  placeholder="Ex: TEC-001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-mono uppercase"
                />
                <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unidade de Medida
              </label>
              <select
                id="select-product-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                <option value="un">Unidade (un)</option>
                <option value="cx">Caixa (cx)</option>
                <option value="pct">Pacote (pct)</option>
                <option value="kg">Quilo (kg)</option>
                <option value="g">Grama (g)</option>
                <option value="L">Litro (L)</option>
                <option value="ml">Mililitro (ml)</option>
                <option value="m">Metro (m)</option>
                <option value="resma">Resma (resma)</option>
                <option value="galão">Galão (galão)</option>
              </select>
            </div>
          </div>

          {/* Preço Unitário & Observações */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preço Unitário (R$) <span className="text-slate-400 text-[11px]">(Opcional)</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="input-product-price"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-mono"
                />
                <DollarSign className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Localização / Observações
              </label>
              <input
                type="text"
                id="input-product-notes"
                placeholder="Ex: Prateleira B3, Fornecedor X"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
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
              id="btn-submit-product-form"
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs hover:shadow-emerald-600/20 transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Salvando...</span>
              ) : (
                <span>{productToEdit ? 'Atualizar Produto' : 'Cadastrar Produto'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
