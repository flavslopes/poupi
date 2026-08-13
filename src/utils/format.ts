/** Formata um número como moeda brasileira: 1234.5 -> "R$ 1.234,50". */
export function formatCurrency(value: number, showSymbol = true): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = Math.abs(safe)
    .toFixed(2)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = safe < 0 ? '-' : '';
  return `${sign}${showSymbol ? 'R$ ' : ''}${formatted}`;
}

/** Versão compacta para cards: 1250 -> "R$ 1,2 mil". */
export function formatCompactCurrency(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1).replace('.', ',')} mi`;
  if (abs >= 10_000) return `R$ ${(value / 1_000).toFixed(1).replace('.', ',')} mil`;
  return formatCurrency(value);
}

/**
 * Converte o texto digitado pelo usuário em número.
 * Aceita "1.234,56", "1234,56", "1234.56" e "R$ 1.234,56".
 */
export function parseCurrencyInput(text: string): number {
  if (!text) return 0;
  const cleaned = text.replace(/[^\d,.-]/g, '');
  if (!cleaned) return 0;

  if (cleaned.includes(',')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  if (cleaned.includes('.')) {
    const parts = cleaned.split('.');
    const lastPart = parts[parts.length - 1];
    if (parts.length > 2 || lastPart.length === 3) {
      const normalized = cleaned.replace(/\./g, '');
      const parsed = Number.parseFloat(normalized);
      return Number.isFinite(parsed) ? parsed : 0;
    }
  }

  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Máscara progressiva para campos de dinheiro (mantém só dígitos e vírgula). */
export function maskCurrencyInput(text: string): string {
  const cleaned = text.replace(/[^\d,]/g, '');
  const [intPart, ...rest] = cleaned.split(',');
  const decimals = rest.join('').slice(0, 2);
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return rest.length > 0 ? `${withThousands},${decimals}` : withThousands;
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

/** Primeiro nome, capitalizado. */
export function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? '';
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
