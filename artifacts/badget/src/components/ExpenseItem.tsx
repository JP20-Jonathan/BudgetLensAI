import { useState, useRef, useEffect } from 'react';
import type { Registro, Card } from '../lib/constants';
import { fCOP, getCatEmoji, getCatName, fDate } from '../lib/utils';

interface Props {
  r: Registro;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onTogglePaid?: (id: number) => void;
  onUnmarkPaid?: (id: number) => void;
  onSuspend?: (id: number) => void;
  onReactivate?: (id: number) => void;
  cards?: Card[];
  compact?: boolean;
  selectMode?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
  onHover?: (r: Registro | null) => void;
}

const TYPE_LABELS: Record<string, string> = {
  fijo: 'Fijo', variable: 'Variable', imprevisto: 'Imprevisto', ingreso: 'Ingreso',
};

function daysUntilLocal(dateStr: string) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const d = new Date(dateStr + 'T12:00:00');
  return Math.round((d.getTime() - t.getTime()) / 86400000);
}

function fPaidAt(isoStr: string | null | undefined): string {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}

function ConfigMenu({ r, onEdit, onDelete, onUnmarkPaid, onSuspend, onReactivate, onClose }: {
  r: Registro;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onUnmarkPaid?: (id: number) => void;
  onSuspend?: (id: number) => void;
  onReactivate?: (id: number) => void;
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [onClose]);

  function action(fn: () => void) { fn(); onClose(); }

  return (
    <div ref={menuRef} className="config-menu">
      <button className="config-menu-item" onClick={() => action(() => onEdit(r.id))}>
        ✏️ Editar
      </button>
      {r.paid && onUnmarkPaid && (
        <button className="config-menu-item config-menu-item--warn" onClick={() => action(() => onUnmarkPaid(r.id))}>
          ↩️ Desmarcar pago
        </button>
      )}
      {!r.paid && !r.suspended && onSuspend && (r.type === 'fijo' || r.type === 'variable') && (
        <button className="config-menu-item config-menu-item--amber" onClick={() => action(() => onSuspend(r.id))}>
          ⏸️ Suspender
        </button>
      )}
      {r.suspended && onReactivate && (
        <button className="config-menu-item config-menu-item--green" onClick={() => action(() => onReactivate(r.id))}>
          ▶️ Reactivar
        </button>
      )}
      <div className="config-menu-divider" />
      <button className="config-menu-item config-menu-item--danger" onClick={() => action(() => onDelete(r.id))}>
        🗑️ Eliminar
      </button>
    </div>
  );
}

export default function ExpenseItem({
  r, onEdit, onDelete, onTogglePaid, onUnmarkPaid, onSuspend, onReactivate,
  cards, compact, selectMode, selected, onSelect, onHover,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const amt = `$${fCOP(r.amount)}`;
  const consumed = r.type === 'variable' ? (r.varConsumed ?? 0) : 0;
  const remaining = r.type === 'variable' ? Math.max(r.amount - consumed, 0) : 0;
  const variableComplete = r.type === 'variable' && consumed >= r.amount;

  const linkedCard = cards?.find(c => c.id === r.cardId);
  const isExpense  = r.type !== 'ingreso';
  const isPaid     = r.paid === true;
  const isSuspended = r.suspended === true;
  const isOverdue  = isExpense && !isPaid && !isSuspended && !r.noDate && !!r.date && daysUntilLocal(r.date) < 0;
  const isUrgent   = isExpense && !isPaid && !isSuspended && !r.noDate && !!r.date && daysUntilLocal(r.date) >= 0 && daysUntilLocal(r.date) <= 3;

  function handleRowClick() {
    if (selectMode && onSelect) onSelect(r.id);
  }

  const hasConfig = !compact && !selectMode && (onUnmarkPaid || onSuspend || onReactivate);

  let itemClass = 'expense-item';
  if (isPaid) itemClass += ' ei-paid';
  else if (isSuspended) itemClass += ' ei-suspended';
  else if (isOverdue) itemClass += ' ei-overdue';
  else if (isUrgent) itemClass += ' ei-urgent';
  if (selectMode) itemClass += ' selectable';
  if (selected) itemClass += ' is-selected';

  return (
    <div
      className={itemClass}
      onClick={selectMode ? handleRowClick : undefined}
      style={selectMode ? { cursor: 'pointer' } : undefined}
      onMouseEnter={() => onHover?.(r)}
      onMouseLeave={() => onHover?.(null)}
    >
      {/* Select checkbox */}
      {selectMode && (
        <div className={`select-cb${selected ? ' checked' : ''}`}>
          {selected ? '✓' : ''}
        </div>
      )}

      {/* Paid toggle — unpaid items get a pulsing ring */}
      {!selectMode && onTogglePaid && isExpense && !isSuspended && (
        <button
          className={`paid-toggle${isPaid || variableComplete ? ' is-paid' : ''}${isOverdue ? ' is-overdue' : ''}${isUrgent ? ' is-urgent' : ''}`}
          onClick={() => onTogglePaid(r.id)}
          title={r.type === 'variable'
            ? 'Registrar abono'
            : isPaid
              ? 'Ver opciones'
              : 'Marcar como pagado'}
        >
          {r.type === 'variable' ? (variableComplete ? '✓' : '+') : isPaid ? '✓' : isOverdue ? '!' : '○'}
        </button>
      )}

      {isSuspended && !selectMode && (
        <div className="suspended-badge" title="Suspendido">⏸</div>
      )}

      <div className="ei-icon">{getCatEmoji(r.category)}</div>

      <div className="ei-info">
        <div className="ei-name">{r.name}</div>
        <div className="ei-meta">
          <span className={`pill ${r.type}`}>{TYPE_LABELS[r.type]}</span>
          {r.category && <span>{getCatName(r.category)}</span>}
          {r.date && !r.noDate
            ? <span style={{ color: isOverdue ? 'var(--red)' : isUrgent ? 'var(--amber)' : 'inherit' }}>
                {isOverdue ? '⏰ ' : isUrgent ? '⚡ ' : ''}{fDate(r.date)}
              </span>
            : r.type !== 'ingreso' && <span style={{ color: 'var(--t3)' }}>Sin fecha fija</span>}
          {r.type === 'variable' && (
            <span style={{ color: variableComplete ? 'var(--green)' : 'var(--amber)', fontWeight: 700 }}>
              {fCOP(consumed)} abonado de {fCOP(r.amount)}{remaining > 0 ? ` · faltan ${fCOP(remaining)}` : ''}
            </span>
          )}
          {linkedCard && (
            <span style={{
              background: 'rgba(79,142,247,.12)', color: 'var(--blue)',
              padding: '1px 7px', borderRadius: 20, fontSize: '.68rem', fontWeight: 700,
            }}>
              💳 {linkedCard.name}{linkedCard.lastFour ? ` ••${linkedCard.lastFour}` : ''}
            </span>
          )}
          {isOverdue && !isPaid && <span style={{ color: 'var(--red)', fontWeight: 700, fontSize: '.7rem' }}>Vencido</span>}
          {isSuspended && r.suspendedReason && (
            <span style={{ color: 'var(--amber)', fontSize: '.7rem' }}>Motivo: {r.suspendedReason}</span>
          )}
        </div>
        {/* Paid details row */}
        {isPaid && (r.paidAt || r.paidMethod) && (
          <div className="ei-paid-details">
            {r.paidAt && <span>📅 Pagado el {fPaidAt(r.paidAt)}</span>}
            {r.paidMethod && <span>· {r.paidMethod}</span>}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2, position: 'relative' }}>
        <div className={`ei-amount${r.type === 'ingreso' ? ' income' : ''}`}>
          {r.type === 'ingreso' ? '+' : '−'}{amt}
        </div>
        {isPaid && (
          <div className="ei-paid-badge">✓ pagado</div>
        )}
        {!compact && !selectMode && (
          <div className="ei-actions" style={{ position: 'relative' }}>
            {hasConfig && (
              <div style={{ position: 'relative' }}>
                <button
                  className="btn btn-ghost btn-sm btn-icon"
                  onClick={e => { e.stopPropagation(); setMenuOpen(v => !v); }}
                  title="Opciones"
                >
                  ⋮
                </button>
                {menuOpen && (
                  <ConfigMenu
                    r={r}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onUnmarkPaid={onUnmarkPaid}
                    onSuspend={onSuspend}
                    onReactivate={onReactivate}
                    onClose={() => setMenuOpen(false)}
                  />
                )}
              </div>
            )}
            {!hasConfig && (
              <>
                <button className="btn btn-ghost btn-sm btn-icon" onClick={() => onEdit(r.id)} title="Editar">✏️</button>
                <button className="btn btn-danger btn-sm btn-icon" onClick={() => onDelete(r.id)} title="Eliminar">🗑️</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
