import { useState, useMemo, useCallback } from 'react';
import type { Registro, RecordType, Card } from '../lib/constants';
import { fCOP, monthlyCost, nowMonth, monthKey } from '../lib/utils';
import ExpenseItem from '../components/ExpenseItem';
import ConfirmDialog from '../components/ConfirmDialog';

interface Props {
  registros: Registro[];
  cards: Card[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onBulkDelete: (ids: number[]) => Promise<void>;
  onTogglePaid: (id: number) => void;
  onNew: () => void;
}

type ViewMode = 'este-mes' | 'proximo-mes' | 'todos';
type TypeFilter = 'todos' | RecordType;

const nextMonth = (() => {
  const d = new Date(); d.setMonth(d.getMonth() + 1);
  return monthKey(d);
})();

function SectionHeader({ title, count, color }: { title: string; count: number; color?: string }) {
  return (
    <div className="month-section-header" style={color ? { borderLeftColor: color } : undefined}>
      <span>{title}</span>
      <span className="section-count">{count}</span>
    </div>
  );
}

export default function Gastos({ registros, cards, onEdit, onDelete, onBulkDelete, onTogglePaid, onNew }: Props) {
  const [view, setView]             = useState<ViewMode>('este-mes');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('todos');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const [showPaid, setShowPaid]     = useState(true);

  /* Records filtered by view (month) */
  const viewRecords = useMemo(() => {
    if (view === 'este-mes')    return registros.filter(r => r.month === nowMonth);
    if (view === 'proximo-mes') return registros.filter(r => r.month === nextMonth);
    return registros;
  }, [registros, view]);

  /* Records filtered by type */
  const filtered = useMemo(() => {
    if (typeFilter === 'todos') return viewRecords;
    return viewRecords.filter(r => r.type === typeFilter);
  }, [viewRecords, typeFilter]);

  /* For "este mes" — split into sections */
  const pendingItems = useMemo(() =>
    filtered.filter(r => !r.paid && (r.type === 'fijo' || r.type === 'variable')),
    [filtered]);
  const otherItems = useMemo(() =>
    filtered.filter(r => !r.paid && r.type !== 'fijo' && r.type !== 'variable'),
    [filtered]);
  const paidItems = useMemo(() => filtered.filter(r => r.paid), [filtered]);

  /* Stats */
  const fijoSum = useMemo(() => registros.filter(r => r.type === 'fijo').reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const varSum  = useMemo(() => registros.filter(r => r.type === 'variable').reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const pendingCount = useMemo(() => registros.filter(r => r.type !== 'ingreso' && !r.paid && r.month === nowMonth).length, [registros]);
  const nextCount = useMemo(() => registros.filter(r => r.month === nextMonth).length, [registros]);

  /* Select helpers */
  const toggleSelect = useCallback((id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds(prev =>
      prev.size === filtered.length ? new Set() : new Set(filtered.map(r => r.id))
    );
  }, [filtered]);

  const exitSelectMode = useCallback(() => {
    setSelectMode(false);
    setSelectedIds(new Set());
  }, []);

  async function handleBulkDelete() {
    await onBulkDelete(Array.from(selectedIds));
    exitSelectMode();
    setBulkConfirm(false);
  }

  const isEsteMes = view === 'este-mes';
  const useGroupedView = isEsteMes && typeFilter === 'todos';

  const typeFilters: { key: TypeFilter; label: string }[] = [
    { key: 'todos',      label: 'Todos' },
    { key: 'fijo',       label: '🟢 Fijos' },
    { key: 'variable',   label: '🟡 Variables' },
    { key: 'imprevisto', label: '🔴 Imprevistos' },
    { key: 'ingreso',    label: '🔵 Ingresos' },
  ];

  function ItemList({ items, showToggle = true }: { items: Registro[]; showToggle?: boolean }) {
    if (!items.length) return null;
    return (
      <>
        {items.map(r => (
          <ExpenseItem
            key={r.id} r={r}
            onEdit={onEdit} onDelete={onDelete}
            onTogglePaid={showToggle ? onTogglePaid : undefined}
            cards={cards}
            selectMode={selectMode}
            selected={selectedIds.has(r.id)}
            onSelect={toggleSelect}
          />
        ))}
      </>
    );
  }

  return (
    <div className="section active">
      {/* Header */}
      <div className="sec-header">
        <h1 className="sec-title">Mis Gastos</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {selectMode ? (
            <>
              <button className="btn btn-ghost btn-sm" onClick={toggleSelectAll}>
                {selectedIds.size === filtered.length ? 'Deseleccionar todo' : 'Seleccionar todo'}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={exitSelectMode}>Cancelar</button>
            </>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => { setSelectMode(true); setSelectedIds(new Set()); }}>
                ☑️ Seleccionar
              </button>
              <button className="btn btn-primary btn-sm" onClick={onNew}>➕ Nuevo</button>
            </>
          )}
        </div>
      </div>

      {/* Summary banner */}
      <div className="summary-banner">
        <div className="sb-item">
          <div className="sb-val" style={{ color: 'var(--blue)' }}>${fCOP(fijoSum)}</div>
          <div className="sb-lbl">Fijos/mes</div>
        </div>
        <div className="sb-item">
          <div className="sb-val" style={{ color: 'var(--amber)' }}>${fCOP(varSum)}</div>
          <div className="sb-lbl">Variables/mes</div>
        </div>
        <div className="sb-item">
          <div className="sb-val" style={{ color: pendingCount > 0 ? 'var(--red)' : 'var(--green)' }}>
            {pendingCount}
          </div>
          <div className="sb-lbl">Pendientes este mes</div>
        </div>
        <div className="sb-item">
          <div className="sb-val" style={{ color: 'var(--violet)' }}>{nextCount}</div>
          <div className="sb-lbl">Próximo mes</div>
        </div>
      </div>

      {/* View tabs */}
      <div className="view-tabs">
        <button className={`vtab ${view === 'este-mes' ? 'active' : ''}`} onClick={() => setView('este-mes')}>
          📅 Este mes
          {pendingCount > 0 && <span className="vtab-badge">{pendingCount}</span>}
        </button>
        <button className={`vtab ${view === 'proximo-mes' ? 'active' : ''}`} onClick={() => setView('proximo-mes')}>
          🔜 Próximo mes
          {nextCount > 0 && <span className="vtab-badge vtab-badge--blue">{nextCount}</span>}
        </button>
        <button className={`vtab ${view === 'todos' ? 'active' : ''}`} onClick={() => setView('todos')}>
          📋 Todo el historial
        </button>
      </div>

      {/* Type filter */}
      <div className="filter-tabs" style={{ marginBottom: 16 }}>
        {typeFilters.map(f => (
          <button key={f.key} className={`ftab ${typeFilter === f.key ? 'active' : ''}`} onClick={() => setTypeFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {/* ESTE MES — grouped view */}
      {isEsteMes && useGroupedView && (
        <>
          {/* Pending monthly obligations */}
          {pendingItems.length > 0 && (
            <div className="pending-section">
              <SectionHeader title="⏰ Mensualidades pendientes de pago" count={pendingItems.length} color="var(--amber)" />
              <div className="pending-items">
                <ItemList items={pendingItems} />
              </div>
            </div>
          )}

          {/* Other pending (imprevistos, income) */}
          {otherItems.length > 0 && (
            <div className="card mb12">
              <SectionHeader title="📋 Otros pendientes" count={otherItems.length} />
              <div className="card-body p0">
                <ItemList items={otherItems} />
              </div>
            </div>
          )}

          {/* Paid */}
          {paidItems.length > 0 && (
            <div className="card mb12 paid-section">
              <button className="paid-section-header" onClick={() => setShowPaid(v => !v)}>
                <span>✅ Pagados este mes</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="section-count">{paidItems.length}</span>
                  <span className="vtab-chevron">{showPaid ? '▲' : '▼'}</span>
                </span>
              </button>
              {showPaid && (
                <div className="card-body p0">
                  <ItemList items={paidItems} showToggle={false} />
                </div>
              )}
            </div>
          )}

          {pendingItems.length === 0 && otherItems.length === 0 && paidItems.length === 0 && (
            <div className="card">
              <div className="empty">
                <div className="empty-ico">🎉</div>
                <div className="empty-t">Sin registros este mes</div>
                <div className="empty-s">Agrega pagos con el mes actual para verlos aquí</div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ESTE MES — filtered view (single type selected) */}
      {isEsteMes && !useGroupedView && (
        <div className="card">
          <div className="card-body p0">
            {filtered.length === 0
              ? <div className="empty"><div className="empty-ico">📭</div><div className="empty-t">Sin registros en este filtro</div></div>
              : <ItemList items={filtered} />}
          </div>
        </div>
      )}

      {/* PRÓXIMO MES */}
      {view === 'proximo-mes' && (
        <>
          {filtered.length === 0 ? (
            <div className="card">
              <div className="empty">
                <div className="empty-ico">🔜</div>
                <div className="empty-t">Sin pagos programados para el próximo mes</div>
                <div className="empty-s">Cuando pagues un fijo o variable mensual, el siguiente período aparecerá aquí automáticamente</div>
              </div>
            </div>
          ) : (
            <div className="next-month-section">
              <div className="next-month-header">
                <span>📅 Próximo mes — {new Date(nextMonth + '-15').toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })}</span>
                <span className="section-count">{filtered.length} pagos</span>
              </div>
              <div className="card">
                <div className="card-body p0">
                  <ItemList items={filtered} showToggle={false} />
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* TODOS */}
      {view === 'todos' && (
        <div className="card">
          <div className="card-body p0">
            {filtered.length === 0
              ? <div className="empty"><div className="empty-ico">📭</div><div className="empty-t">Sin registros</div></div>
              : <ItemList items={filtered} />}
          </div>
        </div>
      )}

      {/* Bulk action floating bar */}
      {selectMode && selectedIds.size > 0 && (
        <div className="bulk-bar">
          <span className="bulk-bar-count">{selectedIds.size} seleccionado{selectedIds.size !== 1 ? 's' : ''}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={toggleSelectAll}>
              {selectedIds.size === filtered.length ? 'Deseleccionar todo' : 'Seleccionar todo'}
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => setBulkConfirm(true)}>
              🗑️ Eliminar {selectedIds.size}
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={bulkConfirm}
        title={`¿Eliminar ${selectedIds.size} registro${selectedIds.size !== 1 ? 's' : ''}?`}
        message="Esta acción no se puede deshacer. Todos los registros seleccionados serán eliminados permanentemente."
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkConfirm(false)}
      />
    </div>
  );
}
