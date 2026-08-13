const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

/** Chave de mês no formato YYYY-MM. */
export function monthKey(date: Date | string = new Date()): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return `${MONTHS[(month ?? 1) - 1]} de ${year}`;
}

export function shortMonthLabel(key: string): string {
  const [, month] = key.split('-').map(Number);
  return (MONTHS[(month ?? 1) - 1] ?? '').slice(0, 3);
}

export function addMonths(key: string, delta: number): string {
  const [year, month] = key.split('-').map(Number);
  const d = new Date(year, month - 1 + delta, 1);
  return monthKey(d);
}

/** Data ISO (YYYY-MM-DD) de hoje, no fuso local. */
export function todayISO(): string {
  return toISODate(new Date());
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

/** Cria um Date local a partir de YYYY-MM-DD (evita o shift de fuso do `new Date(str)`). */
export function parseISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** "12/08/2026" */
export function formatDate(iso: string): string {
  const d = parseISO(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(
    2,
    '0',
  )}/${d.getFullYear()}`;
}

/** "Hoje", "Ontem" ou "12 de agosto". */
export function friendlyDate(iso: string): string {
  const today = todayISO();
  if (iso === today) return 'Hoje';
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (iso === toISODate(yesterday)) return 'Ontem';
  const d = parseISO(iso);
  return `${d.getDate()} de ${MONTHS[d.getMonth()].toLowerCase()}`;
}

/** Converte "12/08/2026" para "2026-08-12". Retorna null se inválido. */
export function fromBRDate(text: string): string | null {
  const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, day, month, year] = match;
  const d = new Date(Number(year), Number(month) - 1, Number(day));
  if (d.getMonth() !== Number(month) - 1 || d.getDate() !== Number(day)) return null;
  return toISODate(d);
}

/** Máscara de digitação para data: "12082026" -> "12/08/2026". */
export function maskDate(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/** Meses inteiros restantes até a data (mínimo 1). */
export function monthsUntil(iso: string): number {
  const target = parseISO(iso);
  const now = new Date();
  const months =
    (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  return Math.max(1, months);
}

export function isPast(iso: string): boolean {
  return parseISO(iso).getTime() < parseISO(todayISO()).getTime();
}
