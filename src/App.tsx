/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  fetchProducts, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  adjustProductStock, 
  getLocalMovements, 
  saveLocalMovements, 
  getSavedCredentials,
  DEFAULT_CATEGORIES
} from './lib/supabase';
import { Product, StockStatus, StockMovement } from './types/inventory';
import { Header } from './components/Header';
import { StatsCards } from './components/StatsCards';
import { LowStockBanner } from './components/LowStockBanner';
import { ProductList } from './components/ProductList';
import { ProductFormModal } from './components/ProductFormModal';
import { StockMovementModal } from './components/StockMovementModal';
import { MovementHistoryModal } from './components/MovementHistoryModal';
import { SupabaseSetupModal } from './components/SupabaseSetupModal';
import { exportProductsToCSV } from './utils/csvExport';
import { AlertCircle, CheckCircle2, Trash2, X } from 'lucide-react';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isSupabaseLive, setIsSupabaseLive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Filters & State
  const [statusFilter, setStatusFilter] = useState<StockStatus>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [selectedMovementProduct, setSelectedMovementProduct] = useState<Product | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  // Delete Confirmation modal
  const [productToDelete, setProductToDelete] = useState<{ id: string; name: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setFeedbackToast({ message, type });
    setTimeout(() => {
      setFeedbackToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  // Load products and check Supabase status
  const loadData = useCallback(async () => {
    setIsSyncing(true);
    try {
      const result = await fetchProducts();
      setProducts(result.products);
      setIsSupabaseLive(result.isLive);
      setMovements(getLocalMovements());

      if (result.error) {
        console.info(result.error);
      }
    } catch (err: any) {
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Derived categories list
  const existingCategories = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES.map((c) => c.name),
      ...products.map((p) => p.category).filter(Boolean),
    ])
  );

  // Save / Update product
  const handleSaveProduct = async (productData: any) => {
    if (productData.id) {
      const res = await updateProduct(productData);
      setProducts((prev) => prev.map((p) => (p.id === res.product.id ? res.product : p)));
      showToast(`Produto "${res.product.name}" atualizado com sucesso!`);
    } else {
      const res = await createProduct(productData);
      setProducts((prev) => [res.product, ...prev]);
      showToast(`Produto "${res.product.name}" cadastrado com sucesso!`);
    }
  };

  // Delete product
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete.id);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      showToast(`Produto "${productToDelete.name}" excluído.`, 'info');
      setProductToDelete(null);
    } catch (err: any) {
      showToast(`Erro ao excluir: ${err.message}`, 'error');
    }
  };

  // Quick adjust +/- 1
  const handleQuickAdjust = async (product: Product, delta: number) => {
    try {
      const res = await adjustProductStock(product, delta);
      setProducts((prev) => prev.map((p) => (p.id === res.product.id ? res.product : p)));
      setMovements(getLocalMovements());
      showToast(
        `Estoque de "${product.name}": ${product.quantity} → ${res.product.quantity} ${product.unit || 'un'}`
      );
    } catch (err: any) {
      showToast(`Erro no ajuste: ${err.message}`, 'error');
    }
  };

  // Detailed movement modal submit
  const handleConfirmMovement = async (product: Product, delta: number, reason: string) => {
    try {
      const res = await adjustProductStock(product, delta, reason);
      setProducts((prev) => prev.map((p) => (p.id === res.product.id ? res.product : p)));
      setMovements(getLocalMovements());
      showToast(`Movimentação registrada com sucesso para "${product.name}"!`);
    } catch (err: any) {
      showToast(`Erro ao salvar movimentação: ${err.message}`, 'error');
    }
  };

  // Clear movements history
  const handleClearHistory = () => {
    saveLocalMovements([]);
    setMovements([]);
    showToast('Histórico de movimentações limpo.', 'info');
  };

  // Export CSV
  const handleExportCSV = () => {
    if (products.length === 0) {
      showToast('Nenhum produto cadastrado para exportar.', 'error');
      return;
    }
    exportProductsToCSV(products);
    showToast('Arquivo CSV exportado com sucesso!');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <Header
        isSupabaseLive={isSupabaseLive}
        isSyncing={isSyncing}
        onRefresh={loadData}
        onOpenNewProduct={() => {
          setProductToEdit(null);
          setIsProductModalOpen(true);
        }}
        onOpenSupabaseConfig={() => setIsSupabaseModalOpen(true)}
        onOpenMovements={() => setIsHistoryModalOpen(true)}
        onExportCSV={handleExportCSV}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Toast Notification */}
        {feedbackToast && (
          <div
            className={`fixed bottom-5 right-5 z-50 p-3.5 rounded-xl border shadow-xl flex items-center gap-2.5 text-xs sm:text-sm animate-in fade-in slide-in-from-bottom-5 duration-200 ${
              feedbackToast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : feedbackToast.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            {feedbackToast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : feedbackToast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-cyan-600 flex-shrink-0" />
            )}
            <span className="font-medium">{feedbackToast.message}</span>
          </div>
        )}

        {/* Stats Cards */}
        <StatsCards
          products={products}
          currentFilter={statusFilter}
          onSelectFilter={(filter) => setStatusFilter(filter)}
        />

        {/* Low Stock Highlight Alert Banner */}
        <LowStockBanner
          products={products}
          onFilterLowStock={() => setStatusFilter('low_stock')}
        />

        {/* Products Management List */}
        <ProductList
          products={products}
          categories={existingCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          statusFilter={statusFilter}
          onSelectStatusFilter={setStatusFilter}
          onEditProduct={(p) => {
            setProductToEdit(p);
            setIsProductModalOpen(true);
          }}
          onDeleteProduct={(id, name) => setProductToDelete({ id, name })}
          onQuickAdjust={handleQuickAdjust}
          onOpenMovementModal={(p) => {
            setSelectedMovementProduct(p);
            setIsMovementModalOpen(true);
          }}
          onOpenNewProduct={() => {
            setProductToEdit(null);
            setIsProductModalOpen(true);
          }}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Sistema de Controle de Estoque &bull; Gestão de Produtos e Reposição</span>
          <button
            onClick={() => setIsSupabaseModalOpen(true)}
            className="text-slate-600 hover:text-emerald-600 font-medium transition-colors inline-flex items-center gap-1"
          >
            {isSupabaseLive ? '✓ Supabase Ativo' : '⚙ Conectar Banco Supabase'}
          </button>
        </div>
      </footer>

      {/* MODAL: Product Create / Edit */}
      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setProductToEdit(null);
        }}
        onSave={handleSaveProduct}
        productToEdit={productToEdit}
        existingCategories={existingCategories}
      />

      {/* MODAL: Detailed Stock Movement */}
      <StockMovementModal
        isOpen={isMovementModalOpen}
        onClose={() => {
          setIsMovementModalOpen(false);
          setSelectedMovementProduct(null);
        }}
        product={selectedMovementProduct}
        onConfirm={handleConfirmMovement}
      />

      {/* MODAL: Movement History */}
      <MovementHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        movements={movements}
        onClearHistory={handleClearHistory}
      />

      {/* MODAL: Supabase Setup & SQL Schema */}
      <SupabaseSetupModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigUpdated={loadData}
      />

      {/* MODAL: Delete Confirmation */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-xl p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Excluir Produto</h3>
                <p className="text-xs text-slate-500">Esta ação não pode ser desfeita.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              Tem certeza que deseja remover o produto <strong>"{productToDelete.name}"</strong> do estoque?
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                id="btn-confirm-delete-product"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs transition-all"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
