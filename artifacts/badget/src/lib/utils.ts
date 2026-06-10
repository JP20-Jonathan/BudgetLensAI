import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fCOP(n: number): string {
  if (!n && n !== 0) return '0';
  return Math.round(n).toLocaleString('es-CO');
}

export function parseAmount(str: string): number {
  return parseInt((str || '').replace(/\D/g, '')) || 0;
}

export function formatAmountInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return '$' + parseInt(digits).toLocaleString('es-CO');
}

export function today(): string {
  return new Date().toISOString().split('T')[0];
}

export function monthKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 7);
}

export const nowMonth = monthKey();

export function fDate(s: string): string {
  if (!s) return '—';
  try {
    return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' }).format(
      new Date(s + 'T12:00:00')
    );
  } catch {
    return s;
  }
}

export function daysUntil(s: string): number {
  const diff = new Date(s + 'T00:00:00').getTime() - new Date(today() + 'T00:00:00').getTime();
  return Math.round(diff / 86400000);
}

export function monthlyCost(r: {
  type: string;
  amount: number;
  minAmount?: number | null;
  maxAmount?: number | null;
  frequency: string;
  customDays?: number | null;
}): number {
  if (r.type === 'ingreso') return 0;
  const amt = r.minAmount && r.maxAmount ? (r.minAmount + r.maxAmount) / 2 : r.amount;
  const freqDays: Record<string, number | null> = {
    semanal: 7, quincenal: 15, mensual: 30, anual: 365, custom: null, unico: null,
  };
  if (r.frequency === 'unico') return amt;
  const d = r.frequency === 'custom' ? (r.customDays ?? null) : (freqDays[r.frequency] ?? null);
  if (!d) return amt;
  return (365 / d) * amt / 12;
}

export function freqLabel(r: { type: string; frequency?: string; customDays?: number | null }): string {
  if (r.type === 'imprevisto') return 'Imprevisto';
  if (r.type === 'ingreso') return 'Ingreso';
  const map: Record<string, string> = {
    semanal: 'Semanal', quincenal: 'Quincenal', mensual: 'Mensual', anual: 'Anual', unico: 'Único',
  };
  if (r.frequency === 'custom') return `Cada ${r.customDays}d`;
  return map[r.frequency || 'mensual'] || r.frequency || '';
}

export function getCatEmoji(category: string | null | undefined): string {
  if (!category) return '📌';
  return category.split(' ')[0] || '📌';
}

export function getCatName(category: string | null | undefined): string {
  if (!category) return '';
  return category.split(' ').slice(1).join(' ');
}
