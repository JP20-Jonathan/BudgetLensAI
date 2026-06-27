import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DB } from './db';
import type { Registro, Card } from './constants';
import { FREQS } from './constants';
import { monthKey } from './utils';

interface Toast {
  id: number;
  msg: string;
  type: 'ok' | 'err' | 'warn';
}

interface StoreCtx {
  registros: Registro[];
  cards: Card[];
  loading: boolean;
  refresh: () => Promise<void>;
  addRegistro: (data: Omit<Registro, 'id' | 'createdAt'>) => Promise<void>;
  updateRegistro: (data: Registro) => Promise<void>;
  deleteRegistro: (id: number) => Promise<void>;
  bulkDeleteRegistros: (ids: number[]) => Promise<void>;
  markPaid: (id: number, paymentMethod?: string) => Promise<void>;
  registerVariableAbono: (id: number, amount: number, paymentMethod?: string) => Promise<void>;
  unmarkPaid: (id: number) => Promise<void>;
  suspendRegistro: (id: number, reason: string, until: string) => Promise<void>;
  reactivateRegistro: (id: number) => Promise<void>;
  addCard: (data: Omit<Card, 'id' | 'createdAt'>) => Promise<void>;
  updateCard: (data: Card) => Promise<void>;
  deleteCard: (id: number) => Promise<void>;
  toasts: Toast[];
  toast: (msg: string, type?: 'ok' | 'err' | 'warn') => void;
  exportData: () => Promise<void>;
  importData: (json: string) => Promise<void>;
}

const Ctx = createContext<StoreCtx | null>(null);

function addFreqDays(dateStr: string, freq: string, customDays?: number | null): string {
  const d = new Date(dateStr + 'T12:00:00');
  const days = freq === 'custom' ? (customDays || 30) : (FREQS[freq]?.days ?? 30);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function calcNextDate(r: Registro): string | null {
  const isRecurring = (r.type === 'fijo' || r.type === 'variable');
  const recurrable = r.frequency && r.frequency !== 'unico' && !r.noDate;
  if (isRecurring && recurrable && r.date) {
    return addFreqDays(r.date, r.frequency, r.customDays);
  }
  return null;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((msg: string, type: 'ok' | 'err' | 'warn' = 'ok') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800);
  }, []);

  const refresh = useCallback(async () => {
    const [all, allCards] = await Promise.all([DB.all(), DB.allCards()]);
    setRegistros(all.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)));
    setCards(allCards);
  }, []);

  useEffect(() => {
    DB.init().then(refresh).finally(() => setLoading(false));
  }, [refresh]);

  const addRegistro = useCallback(async (data: Omit<Registro, 'id' | 'createdAt'>) => {
    await DB.add(data);
    await refresh();
  }, [refresh]);

  const updateRegistro = useCallback(async (data: Registro) => {
    await DB.put(data);
    await refresh();
  }, [refresh]);

  const deleteRegistro = useCallback(async (id: number) => {
    await DB.del(id);
    await refresh();
  }, [refresh]);

  const markPaid = useCallback(async (id: number, paymentMethod?: string) => {
    const r = registros.find(x => x.id === id);
    if (!r) return;
    const now = new Date().toISOString();
    const finalMethod = paymentMethod || r.paymentMethod || null;
    await DB.put({ ...r, paid: true, paidAt: now, paidMethod: finalMethod });

    const isRecurring = r.type === 'fijo' || r.type === 'variable';
    const recurrable = r.frequency && r.frequency !== 'unico' && !r.noDate;
    if (isRecurring && recurrable && r.date) {
      const nextDate = addFreqDays(r.date, r.frequency, r.customDays);
      const nextMonthKey = monthKey(new Date(nextDate + 'T12:00:00'));
      await DB.add({
        ...r,
        id: undefined as unknown as number,
        createdAt: undefined as unknown as string,
        paid: false,
        paidAt: null,
        paidMethod: null,
        date: nextDate,
        month: nextMonthKey,
      });
      toast(`✅ Pagado. Próximo: ${nextDate.split('-').reverse().join('/')}`);
    } else {
      toast('✅ Marcado como pagado');
    }
    await refresh();
  }, [registros, refresh, toast]);

  const registerVariableAbono = useCallback(async (id: number, amount: number, paymentMethod?: string) => {
    const r = registros.find(x => x.id === id);
    if (!r || r.type !== 'variable') return;
    const abono = Math.max(0, Math.round(amount));
    if (!abono) return;

    const consumed = r.varConsumed ?? 0;
    const nextConsumed = Math.min(r.amount, consumed + abono);
    await DB.put({
      ...r,
      varConsumed: nextConsumed,
      paidMethod: paymentMethod || r.paidMethod || null,
    });
    await refresh();
    toast(nextConsumed >= r.amount
      ? '✅ Variable completada para este mes'
      : `✅ Abono registrado: $${abono.toLocaleString('es-CO')}`);
  }, [registros, refresh, toast]);

  const unmarkPaid = useCallback(async (id: number) => {
    const r = registros.find(x => x.id === id);
    if (!r) return;
    await DB.put({ ...r, paid: false, paidAt: null, paidMethod: null });
    await refresh();
    toast('↩️ Pago desmarcado', 'warn');
  }, [registros, refresh, toast]);

  const suspendRegistro = useCallback(async (id: number, reason: string, until: string) => {
    const r = registros.find(x => x.id === id);
    if (!r) return;
    await DB.put({ ...r, suspended: true, suspendedReason: reason, suspendedUntil: until });
    await refresh();
    toast('⏸️ Pago suspendido');
  }, [registros, refresh, toast]);

  const reactivateRegistro = useCallback(async (id: number) => {
    const r = registros.find(x => x.id === id);
    if (!r) return;
    await DB.put({ ...r, suspended: false, suspendedReason: null, suspendedUntil: null });
    await refresh();
    toast('▶️ Pago reactivado');
  }, [registros, refresh, toast]);

  const bulkDeleteRegistros = useCallback(async (ids: number[]) => {
    await Promise.all(ids.map(id => DB.del(id)));
    await refresh();
  }, [refresh]);

  const addCard = useCallback(async (data: Omit<Card, 'id' | 'createdAt'>) => {
    await DB.addCard(data);
    await refresh();
  }, [refresh]);

  const updateCard = useCallback(async (data: Card) => {
    await DB.putCard(data);
    await refresh();
  }, [refresh]);

  const deleteCard = useCallback(async (id: number) => {
    await DB.delCard(id);
    await refresh();
  }, [refresh]);

  const exportData = useCallback(async () => {
    await DB.exportData();
    toast('Datos exportados');
  }, [toast]);

  const importData = useCallback(async (json: string) => {
    try {
      const { imported, skipped } = await DB.importData(json);
      await refresh();
      if (imported > 0) {
        toast(`✅ ${imported} registro${imported !== 1 ? 's' : ''} importado${imported !== 1 ? 's' : ''}${skipped > 0 ? ` (${skipped} omitido${skipped !== 1 ? 's' : ''})` : ''}`);
      } else {
        toast(`Todos los registros ya existían (${skipped} omitidos)`, 'warn');
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Error al importar', 'err');
    }
  }, [refresh, toast]);

  return (
    <Ctx.Provider value={{
      registros, cards, loading, refresh,
      addRegistro, updateRegistro, deleteRegistro, bulkDeleteRegistros,
      markPaid, registerVariableAbono, unmarkPaid, suspendRegistro, reactivateRegistro,
      addCard, updateCard, deleteCard,
      toasts, toast, exportData, importData,
    }}>
      {children}
      <Toasts toasts={toasts} />
    </Ctx.Provider>
  );
}

function Toasts({ toasts }: { toasts: Toast[] }) {
  if (!toasts.length) return null;
  const icons = { ok: '✅', err: '❌', warn: '⚠️' };
  const colors = { ok: '#34d399', err: '#f87171', warn: '#fbbf24' };
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 16px', borderRadius: 12,
          background: 'var(--bg2)', border: '1px solid var(--line2)',
          boxShadow: 'var(--sh2)', minWidth: 260,
          borderLeft: `3px solid ${colors[t.type]}`,
          animation: 'toastIn .25s ease',
          fontSize: '0.87rem', fontWeight: 500, color: 'var(--t1)',
        }}>
          <span>{icons[t.type]}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
