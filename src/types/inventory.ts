export interface Product {
  id: string;
  name: string;
  sku?: string;
  quantity: number;
  min_quantity: number;
  category: string;
  price?: number;
  unit?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export type StockStatus = 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';

export interface StockMovement {
  id: string;
  product_id: string;
  product_name: string;
  type: 'in' | 'out' | 'adjust';
  quantity_change: number;
  previous_quantity: number;
  new_quantity: number;
  reason?: string;
  created_at: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  tableName: string;
}

export interface CategoryOption {
  id: string;
  name: string;
  color: string;
  icon?: string;
}
