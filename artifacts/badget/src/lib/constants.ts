export const CATS = [
  { e: '🚗', n: 'Transporte' },
  { e: '🍔', n: 'Alimentación' },
  { e: '⚡', n: 'Servicios' },
  { e: '🎬', n: 'Entretenimiento' },
  { e: '🏥', n: 'Salud' },
  { e: '📚', n: 'Educación' },
  { e: '🏠', n: 'Vivienda' },
  { e: '🛡️', n: 'Seguros' },
  { e: '🌿', n: 'Personal' },
  { e: '⛽', n: 'Gasolina' },
  { e: '💊', n: 'Farmacia' },
  { e: '🐕', n: 'Mascotas' },
  { e: '📌', n: 'Otro' },
];

export const FREQS: Record<string, { days: number | null; label: string }> = {
  semanal: { days: 7, label: 'Semanal' },
  quincenal: { days: 15, label: 'Quincenal' },
  mensual: { days: 30, label: 'Mensual' },
  anual: { days: 365, label: 'Anual' },
  custom: { days: null, label: 'Custom' },
  unico: { days: null, label: 'Único' },
};

export const PAYMENT_METHODS = [
  '💰 Efectivo',
  '💳 Tarjeta de crédito',
  '💸 Débito',
  '📱 Billetera digital',
  '🏦 Transferencia',
];

export type RecordType = 'fijo' | 'variable' | 'imprevisto' | 'ingreso';

export interface Registro {
  id: number;
  type: RecordType;
  name: string;
  amount: number;
  minAmount?: number | null;
  maxAmount?: number | null;
  frequency: string;
  customDays?: number | null;
  date: string;
  noDate?: boolean;
  category?: string | null;
  paymentMethod?: string | null;
  tags?: string[];
  description?: string;
  month: string;
  createdAt: string;
  updatedAt?: string;
}
