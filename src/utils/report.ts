import type { Transaction, MonthSummary, User } from '@/types';
import { getCategory } from '@/constants/categories';
import { formatCurrency } from '@/utils/format';
import { monthLabel } from '@/utils/date';

/**
 * Monta o HTML estilizado do relatório mensal do Poupi.
 * Compatível com expo-print (WebView interno).
 */
export function buildReportHTML(
  transactions: Transaction[],
  summary: MonthSummary,
  month: string,
  user: User | null,
): string {
  const userName = user?.name ?? 'Usuário';
  const monthStr = monthLabel(month);
  const generatedAt = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  // Agrupa despesas por categoria
  const expensesByCategory: Record<string, number> = {};
  for (const tx of transactions) {
    if (tx.type === 'expense') {
      expensesByCategory[tx.categoryId] =
        (expensesByCategory[tx.categoryId] ?? 0) + tx.amount;
    }
  }

  const categoryRows = Object.entries(expensesByCategory)
    .sort(([, a], [, b]) => b - a)
    .map(([catId, total]) => {
      const cat = getCategory(catId);
      const pct = summary.expense > 0 ? ((total / summary.expense) * 100).toFixed(1) : '0.0';
      return `
        <tr>
          <td>${cat.label}</td>
          <td style="text-align:right">${formatCurrency(total)}</td>
          <td style="text-align:right">${pct}%</td>
        </tr>`;
    })
    .join('');

  // Lista completa de transações ordenada por data
  const txSorted = [...transactions].sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
  );

  const txRows = txSorted
    .map((tx) => {
      const cat = getCategory(tx.categoryId);
      const sign = tx.type === 'income' ? '+' : '−';
      const color = tx.type === 'income' ? '#2E7D32' : '#C62828';
      const date = new Date(tx.date + 'T12:00:00').toLocaleDateString('pt-BR');
      return `
        <tr>
          <td>${date}</td>
          <td>${tx.description || cat.label}</td>
          <td>${cat.label}</td>
          <td style="text-align:right; color:${color}; font-weight:700">
            ${sign} ${formatCurrency(tx.amount)}
          </td>
        </tr>`;
    })
    .join('');

  const balance = summary.balance >= 0 ? `+${formatCurrency(summary.balance)}` : `−${formatCurrency(Math.abs(summary.balance))}`;
  const balanceColor = summary.balance >= 0 ? '#2E7D32' : '#C62828';

  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Relatório Poupi — ${monthStr}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif;
      color: #1B2A24;
      background: #fff;
      padding: 32px;
      font-size: 13px;
      line-height: 1.5;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 32px;
      padding-bottom: 16px;
      border-bottom: 2px solid #4CAF50;
    }
    .logo { font-size: 28px; font-weight: 900; color: #2E7D32; }
    .logo span { color: #F9CF3B; }
    .meta { text-align: right; color: #7C8C83; font-size: 12px; }
    h2 { font-size: 16px; font-weight: 700; color: #1B2A24; margin: 24px 0 12px; }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 8px;
    }
    .summary-box {
      background: #F6FAF6;
      border: 1px solid #E4EDE6;
      border-radius: 12px;
      padding: 14px;
      text-align: center;
    }
    .summary-box .label { font-size: 11px; color: #7C8C83; font-weight: 600; margin-bottom: 4px; }
    .summary-box .value { font-size: 18px; font-weight: 800; }
    .income { color: #2E7D32; }
    .expense { color: #C62828; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 4px;
    }
    th {
      background: #F6FAF6;
      text-align: left;
      padding: 8px 12px;
      font-size: 11px;
      font-weight: 700;
      color: #7C8C83;
      border-bottom: 1px solid #E4EDE6;
    }
    td {
      padding: 8px 12px;
      border-bottom: 1px solid #EFF4F0;
      font-size: 12px;
      color: #1B2A24;
    }
    tr:last-child td { border-bottom: none; }
    footer {
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #E4EDE6;
      text-align: center;
      color: #A8B5AD;
      font-size: 11px;
    }
  </style>
</head>
<body>
  <header>
    <div class="logo">pou<span>pi</span> 🐷</div>
    <div class="meta">
      <div>Relatório de ${monthStr}</div>
      <div>${userName}</div>
      <div>Gerado em ${generatedAt}</div>
    </div>
  </header>

  <h2>📊 Resumo do Mês</h2>
  <div class="summary-grid">
    <div class="summary-box">
      <div class="label">Receitas</div>
      <div class="value income">${formatCurrency(summary.income)}</div>
    </div>
    <div class="summary-box">
      <div class="label">Despesas</div>
      <div class="value expense">${formatCurrency(summary.expense)}</div>
    </div>
    <div class="summary-box">
      <div class="label">Saldo</div>
      <div class="value" style="color:${balanceColor}">${balance}</div>
    </div>
  </div>

  ${categoryRows ? `
  <h2>📂 Gastos por Categoria</h2>
  <table>
    <thead>
      <tr>
        <th>Categoria</th>
        <th style="text-align:right">Total</th>
        <th style="text-align:right">% das despesas</th>
      </tr>
    </thead>
    <tbody>${categoryRows}</tbody>
  </table>` : ''}

  <h2>🧾 Todas as Transações</h2>
  ${txRows ? `
  <table>
    <thead>
      <tr>
        <th>Data</th>
        <th>Descrição</th>
        <th>Categoria</th>
        <th style="text-align:right">Valor</th>
      </tr>
    </thead>
    <tbody>${txRows}</tbody>
  </table>` : '<p style="color:#7C8C83;margin-top:8px">Nenhuma transação neste mês.</p>'}

  <footer>
    Relatório gerado pelo Poupi 🐷 — Seu porquinho das finanças pessoais
  </footer>
</body>
</html>
  `.trim();
}
