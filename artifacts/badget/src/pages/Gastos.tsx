import { useState, useMemo } from 'react';
import type { Registro, RecordType, Card } from '../lib/constants';
import { fCOP, monthlyCost, nowMonth } from '../lib/utils';
import ExpenseItem from '../components/ExpenseItem';

interface Props {
  registros: Registro[];
  cards: Card[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onTogglePaid: (id: number) => void;
  onNew: () => void;
}

type Filter = 'todos' | RecordType | 'pendiente';

export default function Gastos({ registros, cards, onEdit, onDelete, onTogglePaid, onNew }: Props) {
  const [filter, setFilter] = useState<Filter>('todos');

  const filtered = useMemo(() => {
    if (filter === 'todos') return registros;
    if (filter === 'pendiente') return registros.filter(r => r.type !== 'ingreso' && !r.paid);
    return registros.filter(r => r.type === filter);
  }, [registros, filter]);

  const fijoSum = useMemo(() => registros.filter(r => r.type === 'fijo').reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const varSum  = useMemo(() => registros.filter(r => r.type === 'variable').reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const impSum  = useMemo(() => registros.filter(r => r.type === 'imprevisto' && r.month === nowMonth).reduce((s, r) => s + r.amount, 0), [registros]);
  const ingSum  = useMemo(() => registros.filter(r => r.type === 'ingreso' && r.month === nowMonth).reduce((s, r) => s + r.amount, 0), [registros]);
  const pendCount = useMemo(() => registros.filter(r => r.type !== 'ingreso' && !r.paid).length, [registros]);

  const tabs: { key: Filter; label: string }[] = [
    { key: 'todos',      label: 'Todos' },
    { key: 'pendiente',  label: `⏳ Pendientes${pendCount > 0 ? ` (${pendCount})` : ''}` },
    { key: 'fijo',       label: '🟢 Fijos' },
    { key: 'variable',   label: '🟡 Variables' },
    { key: 'imprevisto', label: '🔴 Imprevistos' },
    { key: 'ingreso',    label: '🔵 Ingresos' },
  ];

  return (
    <div className="section active">
      <div className="sec-header">
        <h1 className="sec-title">Mis Gastos</h1>
        <button className="btn btn-primary" onClick={onNew}>➕ Nuevo</button>
      </div>

      <div className="summary-banner">
        <div className="sb-item">
          <div className="sb-val" style={{ color: 'var(--green)' }}>${fCOP(ingSum)}</div>
          <div className="sb-lbl">Ingresos este mes</div>
        </div>
        <div className="sb-item">
          <div className="sb-val" style={{ color: 'var(--blue)' }}>${fCOP(fijoSum)}</div>
          <div className="sb-lbl">Fijos/mes</div>
        </div>
        <div className="sb-item">
          <div className="sb-val" style={{ color: 'var(--amber)' }}>${fCOP(varSum)}</div>
          <div className="sb-lbl">Variables/mes</div>
        </div>
        <div className="sb-item">
          <div className="sb-val" style={{ color: 'var(--red)' }}>${fCOP(impSum)}</div>
          <div className="sb-lbl">Imprevistos</div>
        </div>
      </div>

      <div className="filter-tabs">
        {tabs.map(t => (
          <button key={t.key} className={`ftab ${filter === t.key ? 'active' : ''}`} onClick={() => setFilter(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-body p0">
          {filtered.length === 0 ? (
            <div className="empty">
              <div className="empty-ico">📭</div>
              <div className="empty-t">Sin registros{filter !== 'todos' ? ' en esta categoría' : ''}</div>
              <div className="empty-s">Presiona "+ Nuevo" para comenzar</div>
            </div>
          ) : filtered.map(r => (
            <ExpenseItem key={r.id} r={r} onEdit={onEdit} onDelete={onDelete} onTogglePaid={onTogglePaid} cards={cards} />
          ))}
        </div>
      </div>
    </div>
  );
}
