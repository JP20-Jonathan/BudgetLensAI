import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DB } from './db';
import type { Registro } from './constants';

interface Toast {
  id: number;
  msg: string;
  type: 'ok' | 'err' | 'warn';
}

interface StoreCtx {
  registros: Registro[];
  loading: boolean;
  refresh: () => Promise<void>;
  addRegistro: (data: Omit<Registro, 'id' | 'createdAt'>) => Promise<void>;
  updateRegistro: (data: Registro) => Promise<void>;
  deleteRegistro: (id: number) => Promise<void>;
  toasts: Toast[];
  toast: (msg: string, type?: 'ok' | 'err' | 'warn') => void;
  exportData: () => Promise<void>;
  importData: (json: string) => Promise<void>;
}

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((msg: string, type: 'ok' | 'err' | 'warn' = 'ok') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);

  const refresh = useCallback(async () => {
    const all = await DB.all();
    setRegistros(all.sort((a, b) => b.createdAt > a.createdAt ? 1 : -1));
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
    <Ctx.Provider value={{ registros, loading, refresh, addRegistro, updateRegistro, deleteRegistro, toasts, toast, exportData, importData }}>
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
