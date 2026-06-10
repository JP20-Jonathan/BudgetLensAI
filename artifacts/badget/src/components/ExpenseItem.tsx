import type { Registro, Card } from '../lib/constants';
import { fCOP, getCatEmoji, getCatName, fDate } from '../lib/utils';

interface Props {
  r: Registro;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onTogglePaid?: (id: number) => void;
  cards?: Card[];
  compact?: boolean;
  selectMode?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
}

const TYPE_LABELS: Record<string, string> = {
  fijo: 'Fijo', variable: 'Variable', imprevisto: 'Imprevisto', ingreso: 'Ingreso',
};

function daysUntilLocal(dateStr: string) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const d = new Date(dateStr + 'T12:00:00');
  return Math.round((d.getTime() - t.getTime()) / 86400000);
}

export default function ExpenseItem({ r, onEdit, onDelete, onTogglePaid, cards, compact, selectMode, selected, onSelect }: Props) {
  const amt = r.minAmount && r.maxAmount
    ? `$${fCOP(r.minAmount)}–$${fCOP(r.maxAmount)}`
    : `$${fCOP(r.amount)}`;

  const linkedCard = cards?.find(c => c.id === r.cardId);
  const isExpense  = r.type !== 'ingreso';
  const isPaid     = r.paid === true;
  const isOverdue  = isExpense && !isPaid && !r.noDate && !!r.date && daysUntilLocal(r.date) < 0;

  function handleRowClick() {
    if (selectMode && onSelect) onSelect(r.id);
  }

  return (
    <div
      className={`expense-item${isPaid ? ' ei-paid' : ''}${isOverdue ? ' ei-overdue' : ''}${selectMode ? ' selectable' : ''}${selected ? ' is-selected' : ''}`}
      onClick={selectMode ? handleRowClick : undefined}
      style={selectMode ? { cursor: 'pointer' } : undefined}
    >
      {/* Select checkbox */}
      {selectMode && (
        <div className={`select-cb${selected ? ' checked' : ''}`}>
          {selected ? '✓' : ''}
        </div>
      )}

      {/* Paid toggle */}
      {!selectMode && onTogglePaid && isExpense && (
        <button
          className={`paid-toggle${isPaid ? ' is-paid' : ''}`}
          onClick={() => onTogglePaid(r.id)}
          title={isPaid ? 'Marcar como pendiente' : 'Marcar como pagado'}
        >
          {isPaid ? '✅' : isOverdue ? '⚠️' : '⬜'}
        </button>
      )}

      <div className="ei-icon">{getCatEmoji(r.category)}</div>
      <div className="ei-info">
        <div className="ei-name">{r.name}</div>
        <div className="ei-meta">
          <span className={`pill ${r.type}`}>{TYPE_LABELS[r.type]}</span>
          {r.category && <span>{getCatName(r.category)}</span>}
          {r.date && !r.noDate
            ? <span style={{ color: isOverdue ? 'var(--red)' : 'inherit' }}>
                {isOverdue ? '⏰ ' : ''}{fDate(r.date)}
              </span>
            : <span style={{ color: 'var(--t3)' }}>Sin fecha fija</span>}
          {linkedCard && (
            <span style={{
              background: 'rgba(79,142,247,.12)', color: 'var(--blue)',
              padding: '1px 7px', borderRadius: 20, fontSize: '.68rem', fontWeight: 700,
            }}>
              💳 {linkedCard.name}{linkedCard.lastFour ? ` ••${linkedCard.lastFour}` : ''}
            </span>
          )}
          {isPaid && <span style={{ color: 'var(--green)', fontWeight: 700, fontSize: '.7rem' }}>✅ Pagado</span>}
          {isOverdue && !isPaid && <span style={{ color: 'var(--red)', fontWeight: 700, fontSize: '.7rem' }}>Vencido</span>}
        </div>
      </div>

      <div className={`ei-amount${r.type === 'ingreso' ? ' income' : ''}`}>
        {r.type === 'ingreso' ? '+' : '−'}{amt}
      </div>

      {!compact && !selectMode && (
        <div className="ei-actions">
          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => onEdit(r.id)} title="Editar">✏️</button>
          <button className="btn btn-danger btn-sm btn-icon" onClick={() => onDelete(r.id)} title="Eliminar">🗑️</button>
        </div>
      )}
    </div>
  );
}
