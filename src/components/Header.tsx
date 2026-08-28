import React from 'react';
import { Database, Plus, RefreshCw, Settings, FileSpreadsheet, History, Layers } from 'lucide-react';

interface HeaderProps {
  isSupabaseLive: boolean;
  isSyncing: boolean;
  onRefresh: () => void;
  onOpenNewProduct: () => void;
  onOpenSupabaseConfig?: () => void;
  onOpenMovements: () => void;
  onExportCSV: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSupabaseLive,
  isSyncing,
  onRefresh,
  onOpenNewProduct,
  onOpenMovements,
  onExportCSV,
}) => {
  return (
    <header className="bg-white border-b border-slate-200/80 text-slate-900 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand & Connection Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-xs shadow-emerald-600/20 text-white font-bold">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                  Controle de Estoque
                </h1>
                <span
                  id="supabase-status-badge"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    isSupabaseLive
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isSupabaseLive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                  <Database className="w-3 h-3" />
                  {isSupabaseLive ? 'Online (Supabase)' : 'Modo Local'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Gestão de produtos, quantidade mínima, categorias e reposição
              </p>
            </div>
          </div>

          <button
            onClick={onRefresh}
            disabled={isSyncing}
            className="md:hidden p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            title="Atualizar dados"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={onRefresh}
            disabled={isSyncing}
            id="btn-refresh-data"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-lg border border-slate-200 shadow-xs transition-all"
            title="Atualizar lista"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-600' : 'text-slate-500'}`} />
            <span>Atualizar</span>
          </button>

          <button
            onClick={onOpenMovements}
            id="btn-movement-history"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-lg border border-slate-200 shadow-xs transition-all"
          >
            <History className="w-3.5 h-3.5 text-teal-600" />
            <span>Histórico</span>
          </button>

          <button
            onClick={onExportCSV}
            id="btn-export-csv"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 hover:text-slate-900 rounded-lg border border-slate-200 shadow-xs transition-all"
            title="Exportar produtos para planilha CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>

          <button
            onClick={onOpenNewProduct}
            id="btn-new-product-header"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs hover:shadow-emerald-600/20 transition-all ml-auto md:ml-0"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Produto</span>
          </button>
        </div>
      </div>
    </header>
  );
};
