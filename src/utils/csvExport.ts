import { Product } from '../types/inventory';

export function exportProductsToCSV(products: Product[]) {
  const headers = [
    'ID',
    'Produto',
    'SKU',
    'Categoria',
    'Quantidade Atual',
    'Quantidade Mínima',
    'Unidade',
    'Preço Unitário (R$)',
    'Valor Total em Estoque (R$)',
    'Status do Estoque',
    'Observações'
  ];

  const rows = products.map((p) => {
    let status = 'Regular';
    if (p.quantity <= 0) {
      status = 'Esgotado';
    } else if (p.quantity <= p.min_quantity) {
      status = 'Estoque Baixo';
    }

    const totalVal = (Number(p.quantity) || 0) * (Number(p.price) || 0);

    return [
      `"${p.id}"`,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${(p.sku || '').replace(/"/g, '""')}"`,
      `"${p.category.replace(/"/g, '""')}"`,
      p.quantity,
      p.min_quantity,
      `"${p.unit || 'un'}"`,
      p.price ? p.price.toFixed(2).replace('.', ',') : '0,00',
      totalVal.toFixed(2).replace('.', ','),
      `"${status}"`,
      `"${(p.notes || '').replace(/"/g, '""')}"`
    ].join(';');
  });

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute(
    'download',
    `estoque_produtos_${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
