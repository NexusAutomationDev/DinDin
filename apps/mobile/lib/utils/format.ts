import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Format money in BRL (R$ 1.234,56)
 */
export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}

/**
 * Format money without symbol (1.234,56)
 */
export function formatMoneyPlain(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Parse money string to number (R$ 1.234,56 -> 1234.56)
 */
export function parseMoney(value: string): number {
  const cleaned = value.replace(/[^\d,]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

/**
 * Format date (2024-01-15 -> 15/01/2024)
 */
export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'dd/MM/yyyy', { locale: ptBR });
}

/**
 * Format date short (2024-01-15 -> 15 jan)
 */
export function formatDateShort(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'dd MMM', { locale: ptBR });
}

/**
 * Format date long (2024-01-15 -> 15 de janeiro de 2024)
 */
export function formatDateLong(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
}

/**
 * Format relative time (2 hours ago, 3 days ago, etc)
 */
export function formatRelativeTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true, locale: ptBR });
}

/**
 * Format month and year (2024-01 -> Janeiro 2024)
 */
export function formatMonthYear(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'MMMM yyyy', { locale: ptBR });
}

/**
 * Group dates for transaction list (Today, Yesterday, 15/01/2024)
 */
export function formatGroupDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const dateStr = format(dateObj, 'yyyy-MM-dd');
  const todayStr = format(today, 'yyyy-MM-dd');
  const yesterdayStr = format(yesterday, 'yyyy-MM-dd');

  if (dateStr === todayStr) {
    return 'Hoje';
  } else if (dateStr === yesterdayStr) {
    return 'Ontem';
  } else {
    return formatDate(dateObj);
  }
}

/**
 * Format date friendly (matches web version)
 * Data amigavel para displays simplificados
 */
export function formatDateFriendly(date: string): string {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  if (date === today) return 'Hoje';
  if (date === yesterday) return 'Ontem';

  return new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'short',
  });
}

/**
 * Format percentage (0.15 -> 15%)
 */
export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(0)}%`;
}

/**
 * Format compact number (1234 -> 1,2K)
 */
export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    compactDisplay: 'short',
  }).format(value);
}
