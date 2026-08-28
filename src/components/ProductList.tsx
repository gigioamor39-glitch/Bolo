import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Minus, 
  Edit3, 
  Trash2, 
  ArrowUpDown, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Layers, 
  LayoutGrid, 
  Table as TableIcon,
  ArrowDownUp,
  Tag,
  Boxes
} from 'lucide-react';
import { Product, StockStatus } from '../types/inventory';

interface ProductListProps {
  products: Product[];
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  statusFilter: StockStatus;
  onSelectStatusFilter: (status: StockStatus) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: string, name: string) => void;
  onQuickAdjust: (product: Product, delta: number) => void;
  onOpenMovementModal: (product: Product) => void;
  onOpenNewProduct: () => void;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  statusFilter,
  onSelectStatusFilter,
  onEditProduct,
  onDeleteProduct,
  onQuickAdjust,
  onOpenMovementModal,
  onOpenNewProduct,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'quantity' | 'min_quantity' | 'category' | 'recent'>('recent');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Search
      const searchMatch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase());

      if (!searchMatch) return false;

      // Category
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }

      // Status
      if (statusFilter === 'in_stock') {
        return product.quantity > product.min_quantity;
      }
      if (statusFilter === 'low_stock') {
        return product.quantity <= product.min_quantity;
      }
      if (statusFilter === 'out_of_stock') {
        return product.quantity <= 0;
      }

      return true;
    });
  }, [products, searchTerm, selectedCategory, statusFilter]);

  // Sort products
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'quantity') {
        comparison = a.quantity - b.quantity;
      } else if (sortBy === 'min_quantity') {
        comparison = a.min_quantity - b.min_quantity;
      } else if (sortBy === 'category') {
        comparison = a.category.localeCompare(b.category);
      } else if (sortBy === 'recent') {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        comparison = dateB - dateA;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [filteredProducts, sortBy, sortOrder]);

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getStatusBadge = (quantity: number, minQuantity: number) => {
    if (quantity <= 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="w-3 h-3 text-rose-600" />
          Esgotado
        </span>
      );
    }
    if (quantity <= minQuantity) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          Estoque Baixo
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
        Normal
      </span>
    );
  };

  const getCategoryColor = (categoryName: string) => {
    const colors: Record<string, string> = {
      Eletrônicos: 'bg-blue-50 text-blue-700 border-blue-200',
      Alimentos: 'bg-amber-50 text-amber-700 border-amber-200',
      Limpeza: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Escritório: 'bg-purple-50 text-purple-700 border-purple-200',
      Ferramentas: 'bg-orange-50 text-orange-700 border-orange-200',
      Vestuário: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    return colors[categoryName] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
      {/* Top Controls: Search, View Switcher, Filter pills */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            id="input-search-products"
            placeholder="Buscar por produto, SKU ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 font-medium"
            >
              Limpar
            </button>
          )}
        </div>

        {/* View mode toggle & Status filter */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Status filter dropdown on mobile / buttons on desktop */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200/80 text-xs">
            <button
              onClick={() => onSelectStatusFilter('all')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                statusFilter === 'all' ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos ({products.length})
            </button>
            <button
              onClick={() => onSelectStatusFilter('low_stock')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                statusFilter === 'low_stock' ? 'bg-amber-100 text-amber-900 font-semibold shadow-xs' : 'text-slate-600 hover:text-amber-800'
              }`}
            >
              Estoque Baixo
            </button>
            <button
              onClick={() => onSelectStatusFilter('in_stock')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                statusFilter === 'in_stock' ? 'bg-emerald-100 text-emerald-900 font-semibold shadow-xs' : 'text-slate-600 hover:text-emerald-800'
              }`}
            >
              Regular
            </button>
          </div>

          {/* View toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200/80 text-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-all ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualização em Tabela"
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualização em Grade"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-200">
        <button
          onClick={() => onSelectCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white border-slate-900 font-semibold shadow-xs'
              : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100'
          }`}
        >
          Todas as Categorias
        </button>
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat).length;
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 font-semibold shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100'
              }`}
            >
              <span>{cat}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Product Content: Table or Grid */}
      {sortedProducts.length === 0 ? (
        <div className="text-center py-12 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
          <Boxes className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-900">Nenhum produto encontrado</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchTerm || selectedCategory !== 'all' || statusFilter !== 'all'
              ? 'Tente alterar os filtros ou o termo de busca para visualizar outros itens.'
              : 'Comece adicionando seu primeiro produto com quantidade e quantidade mínima para controle.'}
          </p>
          <button
            onClick={onOpenNewProduct}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            Cadastrar Produto
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-[11px] border-b border-slate-200 font-semibold uppercase tracking-wider select-none">
              <tr>
                <th
                  onClick={() => toggleSort('name')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Produto</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('category')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Categoria</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('quantity')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Estoque Atual</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('min_quantity')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Qtd. Mínima</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {sortedProducts.map((product) => {
                const isLow = product.quantity <= product.min_quantity;
                const isZero = product.quantity <= 0;
                return (
                  <tr
                    key={product.id}
                    id={`product-row-${product.id}`}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isZero ? 'bg-rose-50/30' : isLow ? 'bg-amber-50/30' : ''
                    }`}
                  >
                    {/* Name & SKU */}
                    <td className="py-3 px-4">
                      <div className="flex items-start gap-2.5">
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-900 hover:text-emerald-700 transition-colors cursor-pointer" onClick={() => onEditProduct(product)}>
                            {product.name}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-slate-500 text-xs">
                            {product.sku && (
                              <span className="font-mono bg-slate-100 px-1.5 py-0.2 rounded text-[11px] text-slate-700 border border-slate-200">
                                {product.sku}
                              </span>
                            )}
                            {product.price ? (
                              <span className="font-medium text-slate-700">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                              </span>
                            ) : null}
                            {product.notes && (
                              <span className="truncate max-w-[150px] text-slate-400" title={product.notes}>
                                • {product.notes}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(product.category)}`}>
                        <Tag className="w-2.5 h-2.5" />
                        {product.category}
                      </span>
                    </td>

                    {/* Quantity + Quick Adjust */}
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onQuickAdjust(product, -1)}
                          disabled={product.quantity <= 0}
                          className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors border border-slate-200 shadow-2xs"
                          title="Diminuir 1 unidade"
                        >
                          <Minus className="w-3 h-3" />
                        </button>

                        <span className={`font-mono text-sm font-bold min-w-[2.5rem] text-center ${
                          isZero ? 'text-rose-700' : isLow ? 'text-amber-800' : 'text-slate-900'
                        }`}>
                          {product.quantity} <span className="text-[10px] font-normal text-slate-500">{product.unit || 'un'}</span>
                        </span>

                        <button
                          onClick={() => onQuickAdjust(product, +1)}
                          className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors border border-slate-200 shadow-2xs"
                          title="Adicionar 1 unidade"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>

                    {/* Min Quantity */}
                    <td className="py-3 px-4 text-center">
                      <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-medium">
                        {product.min_quantity} {product.unit || 'un'}
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 text-center">
                      {getStatusBadge(product.quantity, product.min_quantity)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onOpenMovementModal(product)}
                          className="p-1.5 rounded-lg text-teal-700 hover:bg-teal-50 transition-colors"
                          title="Registrar Entrada/Saída detalhada"
                        >
                          <ArrowDownUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEditProduct(product)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          title="Editar Produto"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteProduct(product.id, product.name)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Excluir Produto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {sortedProducts.map((product) => {
            const isLow = product.quantity <= product.min_quantity;
            const isZero = product.quantity <= 0;
            const healthPercentage = Math.min(
              100,
              Math.round((product.quantity / (product.min_quantity * 1.8 || 10)) * 100)
            );

            return (
              <div
                key={product.id}
                id={`product-card-${product.id}`}
                className={`bg-white border rounded-xl p-4 transition-all shadow-xs hover:border-slate-300 hover:shadow-sm flex flex-col justify-between ${
                  isZero
                    ? 'border-rose-200 bg-rose-50/20'
                    : isLow
                    ? 'border-amber-200 bg-amber-50/20'
                    : 'border-slate-200/80'
                }`}
              >
                <div>
                  {/* Top card row: Category & Status */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${getCategoryColor(product.category)}`}>
                      {product.category}
                    </span>
                    {getStatusBadge(product.quantity, product.min_quantity)}
                  </div>

                  {/* Title & SKU */}
                  <h4 
                    onClick={() => onEditProduct(product)}
                    className="font-semibold text-slate-900 text-sm hover:text-emerald-700 cursor-pointer transition-colors line-clamp-1"
                  >
                    {product.name}
                  </h4>
                  {product.sku && (
                    <span className="text-[11px] font-mono text-slate-500">
                      SKU: {product.sku}
                    </span>
                  )}
                  {product.notes && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                      {product.notes}
                    </p>
                  )}

                  {/* Stock Bar Meter */}
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Estoque atual:</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {product.quantity} / Mín: {product.min_quantity} {product.unit || 'un'}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isZero ? 'bg-rose-500 w-0' : isLow ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${healthPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom Actions & +/- buttons */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  {/* Quick +/- */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onQuickAdjust(product, -1)}
                      disabled={product.quantity <= 0}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors border border-slate-200 shadow-2xs"
                      title="Diminuir 1"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-mono font-bold text-slate-900 min-w-[28px] text-center">
                      {product.quantity}
                    </span>
                    <button
                      onClick={() => onQuickAdjust(product, +1)}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors border border-slate-200 shadow-2xs"
                      title="Aumentar 1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onOpenMovementModal(product)}
                      className="p-1.5 rounded-lg text-teal-700 hover:bg-teal-50 transition-colors"
                      title="Registrar Movimentação"
                    >
                      <ArrowDownUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEditProduct(product)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                      title="Editar"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteProduct(product.id, product.name)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
