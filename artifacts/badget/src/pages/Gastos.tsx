import { useState, useMemo, useCallback } from 'react';
import type { Registro, RecordType, Card } from '../lib/constants';
import { fCOP, monthlyCost, nowMonth, monthKey, daysUntil } from '../lib/utils';
import ExpenseItem from '../components/ExpenseItem';
import ConfirmDialog from '../components/ConfirmDialog';

interface Props {
  registros: Registro[];
  cards: Card[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onBulkDelete: (ids: number[]) => Promise<void>;
  onTogglePaid: (id: number) => void;
  onUnmarkPaid?: (id: number) => void;
  onSuspend?: (id: number) => void;
  onReactivate?: (id: number) => void;
  onNew: () => void;
  onNewIngreso?: () => void;
  onHoverRecord?: (r: Registro | null) => void;
  initialTypeFilter?: TypeFilter;
}

type ViewMode = 'este-mes' | 'proximo-mes' | 'todos';
type TypeFilter = 'todos' | RecordType;

const NEAR_DUE_DAYS = 15;

const nextMonthStr = (() => {
  const d = new Date(); d.setMonth(d.getMonth() + 1);
  return monthKey(d);
})();

const MONTH_PALETTE = ['var(--blue)', 'var(--violet)', 'var(--amber)'];

function monthAccent(monthStr: string): string {
  const [year, month] = monthStr.split('-').map(Number);
  return MONTH_PALETTE[((year * 12 + month) % 3 + 3) % 3];
}

function monthLabel(monthStr: string): string {
  const d = new Date(monthStr + '-15');
  return d.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
}

function SectionHeader({ title, count, color, accent }: { title: string; count: number; color?: string; accent?: string }) {
  return (
    <div className="month-section-header" style={{
      borderLeftColor: accent || color || 'var(--amber)',
      color: color,
    }}>
      <span>{title}</span>
      <span className="section-count">{count}</span>
    </div>
  );
}

export default function Gastos({
  registros, cards, onEdit, onDelete, onBulkDelete, onTogglePaid,
  onUnmarkPaid, onSuspend, onReactivate,
  onNew, onNewIngreso, onHoverRecord, initialTypeFilter,
}: Props) {
  const [view, setView]             = useState<ViewMode>('este-mes');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(initialTypeFilter ?? 'todos');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const [showPaid, setShowPaid]     = useState(true);
  const [showSuspended, setShowSuspended] = useState(true);

  const viewRecords = useMemo(() => {
    if (view === 'este-mes')    return registros.filter(r => r.month === nowMonth);
    if (view === 'proximo-mes') return registros.filter(r => r.month === nextMonthStr);
    return registros;
  }, [registros, view]);

  const filtered = useMemo(() => {
    if (typeFilter === 'todos') return viewRecords;
    return viewRecords.filter(r => r.type === typeFilter);
  }, [viewRecords, typeFilter]);

  /* Este mes — split into meaningful sections */
  const thisMonthAll = useMemo(() => registros.filter(r => r.month === nowMonth), [registros]);
  const fixedThisMonth = useMemo(() => thisMonthAll.filter(r => r.type === 'fijo'), [thisMonthAll]);
  const variableThisMonth = useMemo(() => thisMonthAll.filter(r => r.type === 'variable'), [thisMonthAll]);

  const suspendedItems = useMemo(() =>
    thisMonthAll.filter(r => r.suspended && r.type !== 'ingreso'), [thisMonthAll]);

  const pendingFijoVar = useMemo(() =>
    fixedThisMonth.filter(r => !r.paid && !r.suspended),
    [fixedThisMonth]);

  const nearDueItems = useMemo(() =>
    pendingFijoVar.filter(r => !r.noDate && r.date && daysUntil(r.date) < NEAR_DUE_DAYS)
      .sort((a, b) => daysUntil(a.date) - daysUntil(b.date)),
    [pendingFijoVar]);

  const laterDueItems = useMemo(() =>
    pendingFijoVar.filter(r => r.noDate || !r.date || daysUntil(r.date) >= NEAR_DUE_DAYS)
      .sort((a, b) => (!a.date || a.noDate) ? 1 : (!b.date || b.noDate) ? -1 : daysUntil(a.date) - daysUntil(b.date)),
    [pendingFijoVar]);

  const imprevistosPending = useMemo(() =>
    thisMonthAll.filter(r => !r.paid && !r.suspended && r.type === 'imprevisto'),
    [thisMonthAll]);

  const ingresosThisMes = useMemo(() =>
    thisMonthAll.filter(r => r.type === 'ingreso'),
    [thisMonthAll]);

  const paidItems = useMemo(() =>
    fixedThisMonth.filter(r => r.paid),
    [fixedThisMonth]);

  const variableConsumed = useMemo(() =>
    variableThisMonth.reduce((sum, r) => sum + (r.varConsumed ?? 0), 0),
    [variableThisMonth]);

  /* Stats */
  const fijoSum = useMemo(() => registros.filter(r => r.type === 'fijo' && !r.suspended).reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const varSum  = useMemo(() => registros.filter(r => r.type === 'variable' && !r.suspended).reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const pendingCount = useMemo(() => registros.filter(r => r.type !== 'ingreso' && !r.paid && !r.suspended && r.month === nowMonth).length, [registros]);
  const nextCount = useMemo(() => registros.filter(r => r.month === nextMonthStr).length, [registros]);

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
            onUnmarkPaid={onUnmarkPaid}
            onSuspend={onSuspend}
            onReactivate={onReactivate}
            cards={cards}
            selectMode={selectMode}
            selected={selectedIds.has(r.id)}
            onSelect={toggleSelect}
            onHover={onHoverRecord}
          />
        ))}
      </>
    );
  }

  /* Todo el historial — grouped by month with color */
  const historialGroups = useMemo(() => {
    if (view !== 'todos') return [];
    const monthMap = new Map<string, Registro[]>();
    filtered.forEach(r => {
      if (!monthMap.has(r.month)) monthMap.set(r.month, []);
      monthMap.get(r.month)!.push(r);
    });
    return Array.from(monthMap.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([month, items]) => ({ month, items, accent: monthAccent(month) }));
  }, [view, filtered]);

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
          <div className="sb-val" style={{ color: 'var(--amber)' }}>${fCOP(variableConsumed)}</div>
          <div className="sb-lbl">Variables abonadas</div>
          <div className="stat-sub">de ${fCOP(varSum)} de límite</div>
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
          📋 Historial
        </button>
      </div>

      {/* Type filter */}
      {!useGroupedView && (
        <div className="filter-tabs" style={{ marginBottom: 16 }}>
          {typeFilters.map(f => (
            <button key={f.key} className={`ftab ${typeFilter === f.key ? 'active' : ''}`} onClick={() => setTypeFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* ── ESTE MES — grouped view ── */}
      {isEsteMes && useGroupedView && (
        <>
          {/* Near due — <15 días */}
          {nearDueItems.length > 0 && (
            <div className="pending-section pending-section--urgent mb12">
              <SectionHeader
                title="⚡ Por vencerse (menos de 15 días)"
                count={nearDueItems.length}
                accent="var(--red)"
              />
              <div className="pending-items">
                <ItemList items={nearDueItems} />
              </div>
            </div>
          )}

          {/* Later due — ≥15 días */}
          {laterDueItems.length > 0 && (
            <div className="pending-section mb12">
              <SectionHeader
                title="📅 Mensualidades pendientes"
                count={laterDueItems.length}
                accent="var(--amber)"
              />
              <div className="pending-items">
                <ItemList items={laterDueItems} />
              </div>
            </div>
          )}

          {/* Imprevistos */}
          {imprevistosPending.length > 0 && (
            <div className="card mb12">
              <SectionHeader title="🔴 Imprevistos pendientes" count={imprevistosPending.length} accent="var(--red)" />
              <div className="card-body p0">
                <ItemList items={imprevistosPending} />
              </div>
            </div>
          )}

          {/* Variables */}
          {variableThisMonth.length > 0 && (
            <div className="card mb12">
              <SectionHeader title="🟡 Variables del mes" count={variableThisMonth.length} accent="var(--amber)" />
              <div className="card-body p0">
                <ItemList items={variableThisMonth} />
              </div>
            </div>
          )}

          {/* Ingresos del mes — separate card */}
          {ingresosThisMes.length > 0 && (
            <div className="card mb12 ingresos-card">
              <div className="ingresos-card-header">
                <span>💰 Ingresos del mes</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '.82rem', color: 'var(--green)', fontWeight: 700 }}>
                    +${fCOP(ingresosThisMes.reduce((s, r) => s + r.amount, 0))}
                  </span>
                  <span className="section-count">{ingresosThisMes.length}</span>
                  {onNewIngreso && (
                    <button className="btn btn-ghost btn-sm" onClick={onNewIngreso}>➕</button>
                  )}
                </div>
              </div>
              <div className="card-body p0">
                <ItemList items={ingresosThisMes} showToggle={false} />
              </div>
            </div>
          )}

          {/* Suspended */}
          {suspendedItems.length > 0 && (
            <div className="card mb12 suspended-section">
              <button className="paid-section-header" style={{ color: 'var(--amber)' }} onClick={() => setShowSuspended(v => !v)}>
                <span>⏸️ Pagos suspendidos</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="section-count">{suspendedItems.length}</span>
                  <span className="vtab-chevron">{showSuspended ? '▲' : '▼'}</span>
                </span>
              </button>
              {showSuspended && (
                <div className="card-body p0">
                  <ItemList items={suspendedItems} showToggle={false} />
                </div>
              )}
            </div>
          )}

          {/* Paid */}
          {paidItems.length > 0 && (
            <div className="card mb12 paid-section">
              <button className="paid-section-header" onClick={() => setShowPaid(v => !v)}>
                <span>✅ Fijos pagados este mes</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '.82rem', color: 'var(--green)', fontWeight: 700 }}>
                    ${fCOP(paidItems.filter(r => r.type !== 'ingreso').reduce((s, r) => s + r.amount, 0))}
                  </span>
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

          {nearDueItems.length === 0 && laterDueItems.length === 0 && imprevistosPending.length === 0 && ingresosThisMes.length === 0 && paidItems.length === 0 && (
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

      {/* ── ESTE MES — filtered view ── */}
      {isEsteMes && !useGroupedView && (
        <div className="card">
          <div className="card-body p0">
            {filtered.length === 0
              ? <div className="empty"><div className="empty-ico">📭</div><div className="empty-t">Sin registros en este filtro</div></div>
              : <ItemList items={filtered} />}
          </div>
        </div>
      )}

      {/* ── PRÓXIMO MES ── */}
      {view === 'proximo-mes' && (
        <>
          {filtered.length === 0 ? (
            <div className="card">
              <div className="empty">
                <div className="empty-ico">🔜</div>
                <div className="empty-t">Sin pagos programados para el próximo mes</div>
                <div className="empty-s">Cuando pagues un fijo o variable mensual, el siguiente período aparecerá aquí</div>
              </div>
            </div>
          ) : (
            <div className="next-month-section">
              <div className="next-month-header">
                <span>📅 {monthLabel(nextMonthStr)}</span>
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

      {/* ── TODO EL HISTORIAL — grouped by month with color ── */}
      {view === 'todos' && (
        <>
          {/* Type filter for history */}
          <div className="filter-tabs" style={{ marginBottom: 16, marginTop: -8 }}>
            {typeFilters.map(f => (
              <button key={f.key} className={`ftab ${typeFilter === f.key ? 'active' : ''}`} onClick={() => setTypeFilter(f.key)}>
                {f.label}
              </button>
            ))}
          </div>

          {historialGroups.length === 0 ? (
            <div className="card">
              <div className="empty"><div className="empty-ico">📭</div><div className="empty-t">Sin registros</div></div>
            </div>
          ) : (
            historialGroups.map(({ month, items, accent }) => (
              <div key={month} className="historial-month-group" style={{ '--month-accent': accent } as React.CSSProperties}>
                <div className="historial-month-header" style={{ borderLeftColor: accent }}>
                  <span style={{ color: accent }}>📅 {monthLabel(month)}</span>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span style={{ fontSize: '.78rem', color: 'var(--t3)' }}>
                      {items.filter(r => r.paid).length}/{items.length} pagados
                    </span>
                    <span className="section-count">{items.length}</span>
                  </div>
                </div>
                <div className="card mb12">
                  <div className="card-body p0">
                    {items.filter(r => r.type === 'fijo').length > 0 && (
                      <div className="card mb12">
                        <SectionHeader title="🟢 Fijos" count={items.filter(r => r.type === 'fijo').length} accent="var(--green)" />
                        <div className="card-body p0">
                          <ItemList items={items.filter(r => r.type === 'fijo')} />
                        </div>
                      </div>
                    )}
                    {items.filter(r => r.type === 'variable').length > 0 && (
                      <div className="card mb12">
                        <SectionHeader title="🟡 Variables" count={items.filter(r => r.type === 'variable').length} accent="var(--amber)" />
                        <div className="card-body p0">
                          <ItemList items={items.filter(r => r.type === 'variable')} />
                        </div>
                      </div>
                    )}
                    {items.filter(r => r.type === 'imprevisto').length > 0 && (
                      <div className="card mb12">
                        <SectionHeader title="🔴 Imprevistos" count={items.filter(r => r.type === 'imprevisto').length} accent="var(--red)" />
                        <div className="card-body p0">
                          <ItemList items={items.filter(r => r.type === 'imprevisto')} />
                        </div>
                      </div>
                    )}
                    {items.filter(r => r.type === 'ingreso').length > 0 && (
                      <div className="card mb12 ingresos-card">
                        <SectionHeader title="🔵 Ingresos" count={items.filter(r => r.type === 'ingreso').length} accent="var(--blue)" />
                        <div className="card-body p0">
                          <ItemList items={items.filter(r => r.type === 'ingreso')} showToggle={false} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </>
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
