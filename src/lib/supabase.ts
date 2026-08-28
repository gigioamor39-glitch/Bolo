import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product, StockMovement } from '../types/inventory';

const STORAGE_KEY_CONFIG = 'stock_supabase_config';
const STORAGE_KEY_PRODUCTS = 'stock_local_products';
const STORAGE_KEY_MOVEMENTS = 'stock_local_movements';

// Initial sample data for instant exploration
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Teclado Mecânico RGB',
    sku: 'TEC-001',
    quantity: 14,
    min_quantity: 5,
    category: 'Eletrônicos',
    price: 249.90,
    unit: 'un',
    notes: 'Switch azul, iluminação RGB padrão ABNT2',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Mouse Sem Fio Ergonômico',
    sku: 'MOU-002',
    quantity: 3,
    min_quantity: 8,
    category: 'Eletrônicos',
    price: 119.00,
    unit: 'un',
    notes: 'Sensor óptico 2400 DPI recarregável',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Café Especial Grãos 500g',
    sku: 'ALM-003',
    quantity: 28,
    min_quantity: 10,
    category: 'Alimentos',
    price: 34.50,
    unit: 'pct',
    notes: '100% arábica torra média',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '4',
    name: 'Detergente Neutro 5L',
    sku: 'LMP-004',
    quantity: 0,
    min_quantity: 4,
    category: 'Limpeza',
    price: 22.00,
    unit: 'galão',
    notes: 'Uso profissional / cozinha industrial',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '5',
    name: 'Papel A4 Chamex 75g (Resma 500fls)',
    sku: 'ESC-005',
    quantity: 5,
    min_quantity: 6,
    category: 'Escritório',
    price: 29.90,
    unit: 'resma',
    notes: 'Branco alcalino alta alvura',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '6',
    name: 'Chave de Fenda Philips 6x150mm',
    sku: 'FRR-006',
    quantity: 19,
    min_quantity: 5,
    category: 'Ferramentas',
    price: 18.75,
    unit: 'un',
    notes: 'Haste em aço cromo vanádio com ponta imantada',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: 'Eletrônicos', color: 'blue' },
  { id: 'cat-2', name: 'Alimentos', color: 'amber' },
  { id: 'cat-3', name: 'Limpeza', color: 'emerald' },
  { id: 'cat-4', name: 'Escritório', color: 'purple' },
  { id: 'cat-5', name: 'Ferramentas', color: 'orange' },
  { id: 'cat-6', name: 'Vestuário', color: 'rose' },
  { id: 'cat-7', name: 'Outros', color: 'slate' },
];

export function getSavedCredentials(): { url: string; anonKey: string } {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env || {};
    const envUrl = metaEnv.VITE_SUPABASE_URL || '';
    const envKey = metaEnv.VITE_SUPABASE_ANON_KEY || '';
    
    // Check localStorage first
    const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return { url: parsed.url, anonKey: parsed.anonKey };
      }
    }
    
    // Fallback to env variables if valid (not placeholders)
    if (envUrl && !envUrl.includes('your-project') && envKey && !envKey.includes('your-anon')) {
      return { url: envUrl, anonKey: envKey };
    }
  } catch (e) {
    console.error('Error reading Supabase config:', e);
  }
  return { url: '', anonKey: '' };
}

export function saveCredentials(url: string, anonKey: string) {
  localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify({ url, anonKey }));
}

export function clearCredentials() {
  localStorage.removeItem(STORAGE_KEY_CONFIG);
}

let supabaseInstance: SupabaseClient | null = null;
let currentConfigUrl = '';
let currentConfigKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSavedCredentials();
  
  if (!url || !anonKey) {
    supabaseInstance = null;
    return null;
  }

  if (supabaseInstance && currentConfigUrl === url && currentConfigKey === anonKey) {
    return supabaseInstance;
  }

  try {
    supabaseInstance = createClient(url, anonKey);
    currentConfigUrl = url;
    currentConfigKey = anonKey;
    return supabaseInstance;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}

// SQL DDL helper script with database and storage bucket policies
export const SUPABASE_SQL_SETUP = `-- =======================================================================
-- SCRIPT SQL COMPLETO: TABELAS, POLÍTICAS DE ACESSO E STORAGE (SUPABASE)
-- Copie e cole no Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- =======================================================================

-- 1. EXTENSÃO UUID
create extension if not exists "pgcrypto";

-- 2. TABELA DE PRODUTOS
create table if not exists public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  sku text,
  quantity integer not null default 0,
  min_quantity integer not null default 0,
  category text not null default 'Geral',
  price numeric(10,2) default 0.00,
  unit text default 'un',
  notes text,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. TABELA DE HISTÓRICO DE MOVIMENTAÇÕES
create table if not exists public.stock_movements (
  id uuid default gen_random_uuid() primary key,
  product_id uuid references public.products(id) on delete cascade,
  product_name text not null,
  type text not null check (type in ('in', 'out', 'adjust')),
  quantity_change integer not null,
  previous_quantity integer not null,
  new_quantity integer not null,
  reason text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. ÍNDICES DE PERFORMANCE
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_sku on public.products(sku);
create index if not exists idx_products_name on public.products(name);
create index if not exists idx_movements_product_id on public.stock_movements(product_id);
create index if not exists idx_movements_created_at on public.stock_movements(created_at desc);

-- 5. TRIGGER AUTOMÁTICO PARA UPDATED_AT
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

drop trigger if exists trigger_products_updated_at on public.products;
create trigger trigger_products_updated_at
  before update on public.products
  for each row
  execute function public.handle_updated_at();

-- 6. HABILITAR ROW LEVEL SECURITY (RLS) NAS TABELAS
alter table public.products enable row level security;
alter table public.stock_movements enable row level security;

-- 7. POLÍTICAS DE ACESSO (RLS) PARA AS TABELAS
-- Remover políticas anteriores para evitar duplicatas
drop policy if exists "Permitir leitura de produtos" on public.products;
drop policy if exists "Permitir insercao de produtos" on public.products;
drop policy if exists "Permitir atualizacao de produtos" on public.products;
drop policy if exists "Permitir exclusao de produtos" on public.products;
drop policy if exists "Acesso livre a produtos" on public.products;

create policy "Permitir leitura de produtos"
on public.products for select
using (true);

create policy "Permitir insercao de produtos"
on public.products for insert
with check (true);

create policy "Permitir atualizacao de produtos"
on public.products for update
using (true)
with check (true);

create policy "Permitir exclusao de produtos"
on public.products for delete
using (true);

-- Políticas para stock_movements
drop policy if exists "Permitir leitura de movimentacoes" on public.stock_movements;
drop policy if exists "Permitir insercao de movimentacoes" on public.stock_movements;
drop policy if exists "Permitir exclusao de movimentacoes" on public.stock_movements;
drop policy if exists "Acesso livre a movimentacoes" on public.stock_movements;

create policy "Permitir leitura de movimentacoes"
on public.stock_movements for select
using (true);

create policy "Permitir insercao de movimentacoes"
on public.stock_movements for insert
with check (true);

create policy "Permitir exclusao de movimentacoes"
on public.stock_movements for delete
using (true);

-- =======================================================================
-- 8. ARMAZENAMENTO (SUPABASE STORAGE BUCKET)
-- Cria bucket para fotos/anexos de produtos e configura políticas RLS
-- (Observação: storage.objects já possui RLS ativado nativamente no Supabase)
-- =======================================================================

-- Criar bucket público 'inventory-images' se não existir
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'inventory-images',
  'inventory-images',
  true,
  5242880, -- limite de 5MB por arquivo
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

-- Políticas de Storage (storage.objects)
drop policy if exists "Leitura publica de imagens de produtos" on storage.objects;
drop policy if exists "Upload de imagens de produtos" on storage.objects;
drop policy if exists "Atualizacao de imagens de produtos" on storage.objects;
drop policy if exists "Exclusao de imagens de produtos" on storage.objects;

-- Permite que qualquer pessoa visualize as imagens do bucket
create policy "Leitura publica de imagens de produtos"
on storage.objects for select
using (bucket_id = 'inventory-images');

-- Permite upload de imagens no bucket
create policy "Upload de imagens de produtos"
on storage.objects for insert
with check (bucket_id = 'inventory-images');

-- Permite atualizar/substituir imagens
create policy "Atualizacao de imagens de produtos"
on storage.objects for update
using (bucket_id = 'inventory-images')
with check (bucket_id = 'inventory-images');

-- Permite deletar imagens do bucket
create policy "Exclusao de imagens de produtos"
on storage.objects for delete
using (bucket_id = 'inventory-images');
`;

// Test connection
export async function testSupabaseConnection(url: string, anonKey: string): Promise<{ success: boolean; message: string; tableExists?: boolean }> {
  try {
    if (!url || !anonKey) {
      return { success: false, message: 'URL e Anon Key são obrigatórios.' };
    }
    const testClient = createClient(url, anonKey);
    const { data, error } = await testClient.from('products').select('id').limit(1);

    if (error) {
      if (error.code === '42P01' || error.message.includes('relation "public.products" does not exist')) {
        return {
          success: true,
          tableExists: false,
          message: 'Conectado com sucesso ao Supabase! A tabela "products" ainda não existe. Execute o script SQL fornecido no SQL Editor do Supabase.'
        };
      }
      return {
        success: false,
        message: `Erro do Supabase: ${error.message} (${error.code || 'sem código'})`
      };
    }

    return {
      success: true,
      tableExists: true,
      message: 'Conectado ao Supabase com sucesso e tabela "products" encontrada!'
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Erro na conexão: ${err.message || 'Verifique se a URL e a Chave estão corretas.'}`
    };
  }
}

// Local Storage helpers
export function getLocalProducts(): Product[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveLocalProducts(products: Product[]) {
  localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
}

export function getLocalMovements(): StockMovement[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MOVEMENTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalMovements(movements: StockMovement[]) {
  localStorage.setItem(STORAGE_KEY_MOVEMENTS, JSON.stringify(movements));
}

// Data API: fetches products from Supabase or fallback
export async function fetchProducts(): Promise<{ products: Product[]; isLive: boolean; error?: string }> {
  const client = getSupabaseClient();
  
  if (!client) {
    return { products: getLocalProducts(), isLive: false };
  }

  try {
    const { data, error } = await client
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetch failed, falling back to local:', error.message);
      return {
        products: getLocalProducts(),
        isLive: false,
        error: `Supabase: ${error.message}. Exibindo dados locais.`
      };
    }

    const mapped: Product[] = (data || []).map((item) => ({
      id: String(item.id),
      name: item.name || '',
      sku: item.sku || '',
      quantity: Number(item.quantity) || 0,
      min_quantity: Number(item.min_quantity) || 0,
      category: item.category || 'Outros',
      price: item.price ? Number(item.price) : 0,
      unit: item.unit || 'un',
      notes: item.notes || '',
      created_at: item.created_at,
      updated_at: item.updated_at
    }));

    // Cache locally as backup
    saveLocalProducts(mapped);
    return { products: mapped, isLive: true };
  } catch (err: any) {
    console.error('Error fetching from Supabase:', err);
    return {
      products: getLocalProducts(),
      isLive: false,
      error: `Erro ao conectar: ${err.message}`
    };
  }
}

// Create product
export async function createProduct(productData: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<{ product: Product; isLive: boolean; error?: string }> {
  const client = getSupabaseClient();
  const now = new Date().toISOString();

  if (client) {
    try {
      const { data, error } = await client
        .from('products')
        .insert([{
          name: productData.name,
          sku: productData.sku || null,
          quantity: productData.quantity,
          min_quantity: productData.min_quantity,
          category: productData.category,
          price: productData.price || 0,
          unit: productData.unit || 'un',
          notes: productData.notes || null,
          created_at: now,
          updated_at: now
        }])
        .select()
        .single();

      if (!error && data) {
        const newProd: Product = {
          id: String(data.id),
          name: data.name,
          sku: data.sku || '',
          quantity: Number(data.quantity),
          min_quantity: Number(data.min_quantity),
          category: data.category,
          price: Number(data.price) || 0,
          unit: data.unit || 'un',
          notes: data.notes || '',
          created_at: data.created_at,
          updated_at: data.updated_at
        };
        // Update local cache
        const local = getLocalProducts();
        saveLocalProducts([newProd, ...local]);
        return { product: newProd, isLive: true };
      }
    } catch (e: any) {
      console.warn('Supabase create failed, using local:', e);
    }
  }

  // Fallback to local
  const newLocalProd: Product = {
    ...productData,
    id: 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    created_at: now,
    updated_at: now
  };
  const local = getLocalProducts();
  saveLocalProducts([newLocalProd, ...local]);
  return { product: newLocalProd, isLive: false };
}

// Update product
export async function updateProduct(product: Product): Promise<{ product: Product; isLive: boolean; error?: string }> {
  const client = getSupabaseClient();
  const now = new Date().toISOString();
  const updatedProduct = { ...product, updated_at: now };

  if (client && !product.id.startsWith('local_')) {
    try {
      const { data, error } = await client
        .from('products')
        .update({
          name: product.name,
          sku: product.sku || null,
          quantity: product.quantity,
          min_quantity: product.min_quantity,
          category: product.category,
          price: product.price || 0,
          unit: product.unit || 'un',
          notes: product.notes || null,
          updated_at: now
        })
        .eq('id', product.id)
        .select()
        .single();

      if (!error && data) {
        const result: Product = {
          id: String(data.id),
          name: data.name,
          sku: data.sku || '',
          quantity: Number(data.quantity),
          min_quantity: Number(data.min_quantity),
          category: data.category,
          price: Number(data.price) || 0,
          unit: data.unit || 'un',
          notes: data.notes || '',
          created_at: data.created_at,
          updated_at: data.updated_at
        };
        const local = getLocalProducts().map(p => p.id === product.id ? result : p);
        saveLocalProducts(local);
        return { product: result, isLive: true };
      }
    } catch (e) {
      console.warn('Supabase update failed, updating locally:', e);
    }
  }

  // Local update
  const local = getLocalProducts().map(p => p.id === product.id ? updatedProduct : p);
  saveLocalProducts(local);
  return { product: updatedProduct, isLive: false };
}

// Delete product
export async function deleteProduct(id: string): Promise<{ success: boolean; isLive: boolean; error?: string }> {
  const client = getSupabaseClient();

  if (client && !id.startsWith('local_')) {
    try {
      const { error } = await client
        .from('products')
        .delete()
        .eq('id', id);

      if (!error) {
        const local = getLocalProducts().filter(p => p.id !== id);
        saveLocalProducts(local);
        return { success: true, isLive: true };
      }
    } catch (e) {
      console.warn('Supabase delete failed, removing locally:', e);
    }
  }

  const local = getLocalProducts().filter(p => p.id !== id);
  saveLocalProducts(local);
  return { success: true, isLive: false };
}

// Quick adjust quantity (+1, -1, or custom delta)
export async function adjustProductStock(
  product: Product,
  delta: number,
  reason?: string
): Promise<{ product: Product; movement?: StockMovement; isLive: boolean }> {
  const prevQty = product.quantity;
  const newQty = Math.max(0, prevQty + delta);
  const updated = { ...product, quantity: newQty };
  
  const movement: StockMovement = {
    id: 'mov_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
    product_id: product.id,
    product_name: product.name,
    type: delta > 0 ? 'in' : delta < 0 ? 'out' : 'adjust',
    quantity_change: delta,
    previous_quantity: prevQty,
    new_quantity: newQty,
    reason: reason || (delta > 0 ? 'Entrada rápida no estoque' : 'Saída rápida do estoque'),
    created_at: new Date().toISOString()
  };

  // Save movement locally
  const movements = [movement, ...getLocalMovements()].slice(0, 100);
  saveLocalMovements(movements);

  // If Supabase client exists, try recording movement
  const client = getSupabaseClient();
  if (client && !product.id.startsWith('local_')) {
    try {
      client.from('stock_movements').insert([{
        product_id: product.id,
        product_name: product.name,
        type: movement.type,
        quantity_change: movement.quantity_change,
        previous_quantity: movement.previous_quantity,
        new_quantity: movement.new_quantity,
        reason: movement.reason,
        created_at: movement.created_at
      }]).then(() => {});
    } catch (e) {
      // Non-blocking movement log
    }
  }

  const res = await updateProduct(updated);
  return { product: res.product, movement, isLive: res.isLive };
}

// Upload/Sync all local products to Supabase
export async function syncLocalToSupabase(): Promise<{ count: number; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { count: 0, error: 'Configure e conecte seu Supabase primeiro.' };
  }

  try {
    const localProducts = getLocalProducts();
    if (localProducts.length === 0) {
      return { count: 0 };
    }

    const payload = localProducts.map(p => ({
      name: p.name,
      sku: p.sku || null,
      quantity: p.quantity,
      min_quantity: p.min_quantity,
      category: p.category,
      price: p.price || 0,
      unit: p.unit || 'un',
      notes: p.notes || null,
    }));

    const { data, error } = await client
      .from('products')
      .insert(payload)
      .select();

    if (error) {
      return { count: 0, error: error.message };
    }

    return { count: data?.length || 0 };
  } catch (err: any) {
    return { count: 0, error: err.message };
  }
}
