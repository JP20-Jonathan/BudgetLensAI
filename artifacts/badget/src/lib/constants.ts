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
  { e: '🔧', n: 'Mantenimiento' },
  { e: '📌', n: 'Otro' },
];

export const FREQS: Record<string, { days: number | null; label: string }> = {
  semanal:   { days: 7,    label: 'Semanal' },
  quincenal: { days: 15,   label: 'Quincenal' },
  mensual:   { days: 30,   label: 'Mensual' },
  anual:     { days: 365,  label: 'Anual' },
  custom:    { days: null, label: 'Custom' },
  unico:     { days: null, label: 'Único' },
};

export const PAYMENT_METHODS = [
  '💰 Efectivo',
  '💳 Tarjeta de crédito',
  '💸 Débito',
  '📱 Billetera digital',
  '🏦 Transferencia',
  '🔄 PSE',
];

export const BANKS = [
  'Bancolombia',
  'NU Bank',
  'Lulo Bank',
  'BBVA',
  'Davivienda',
  'Banco de Bogotá',
  'Colpatria',
  'Scotiabank',
];

export const CARD_COLORS: { key: string; label: string; css: string }[] = [
  { key: 'blue',   label: 'Azul cobalto',   css: 'linear-gradient(135deg, #0f1b6e 0%, #2455bd 55%, #6694f8 100%)' },
  { key: 'dark',   label: 'Carbón premium', css: 'linear-gradient(135deg, #111117 0%, #2a2a35 55%, #48485a 100%)' },
  { key: 'gold',   label: 'Dorado',         css: 'linear-gradient(135deg, #1a1205 0%, #7c5c14 55%, #d4a843 100%)' },
  { key: 'green',  label: 'Esmeralda',      css: 'linear-gradient(135deg, #042d19 0%, #0a5c30 55%, #22c55e 100%)' },
  { key: 'red',    label: 'Rojo',           css: 'linear-gradient(135deg, #2d0410 0%, #7b1528 55%, #ef4444 100%)' },
  { key: 'violet', label: 'Violeta',        css: 'linear-gradient(135deg, #1a0a3d 0%, #5b21b6 55%, #a855f7 100%)' },
  { key: 'teal',   label: 'Teal',           css: 'linear-gradient(135deg, #042525 0%, #0c6060 55%, #2dd4bf 100%)' },
  { key: 'rose',   label: 'Rosa',           css: 'linear-gradient(135deg, #2d0a1e 0%, #8b1a54 55%, #f472b6 100%)' },
];

export type CardType = 'credito' | 'debito' | 'digital' | 'efectivo';
export type CardFranchise = 'visa' | 'mastercard';

export interface Card {
  id: number;
  name: string;
  type: CardType;
  accountType?: string;
  bank: string;
  lastFour?: string;
  franchise?: CardFranchise;
  showName?: boolean;
  showBalance?: boolean;
  color: string;
  balance: number;
  limit?: number | null;
  createdAt: string;
  updatedAt?: string;
}

export type RecordType = 'fijo' | 'variable' | 'imprevisto' | 'ingreso';

export interface Registro {
  id: number;
  type: RecordType;
  name: string;
  amount: number;
  minAmount?: number | null;
  maxAmount?: number | null;
  varConsumed?: number | null;
  frequency: string;
  customDays?: number | null;
  date: string;
  noDate?: boolean;
  category?: string | null;
  paymentMethod?: string | null;
  cardId?: number | null;
  tags?: string[];
  description?: string;
  month: string;
  paid?: boolean;
  paidAt?: string | null;
  paidMethod?: string | null;
  suspended?: boolean;
  suspendedReason?: string | null;
  suspendedUntil?: string | null;
  createdAt: string;
  updatedAt?: string;
  importedAt?: string;
}
