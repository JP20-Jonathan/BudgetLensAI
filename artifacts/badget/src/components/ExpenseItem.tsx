import type { Registro } from '../lib/constants';
import { fCOP, getCatEmoji, getCatName, fDate } from '../lib/utils';

interface Props {
  r: Registro;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  compact?: boolean;
}

const TYPE_LABELS: Record<string, string> = {
  fijo: 'Fijo', variable: 'Variable', imprevisto: 'Imprevisto', ingreso: 'Ingreso'
};

export default function ExpenseItem({ r, onEdit, onDelete, compact }: Props) {
  const amt = r.minAmount && r.maxAmount
    ? `$${fCOP(r.minAmount)}–$${fCOP(r.maxAmount)}`
    : `$${fCOP(r.amount)}`;

  return (
    <div className="expense-item">
      <div className="ei-icon">{getCatEmoji(r.category)}</div>
      <div className="ei-info">
        <div className="ei-name">{r.name}</div>
        <div className="ei-meta">
          <span className={`pill ${r.type}`}>{TYPE_LABELS[r.type]}</span>
          {r.category && <span>{getCatName(r.category)}</span>}
          {r.date && !r.noDate
            ? <span>{fDate(r.date)}</span>
            : <span style={{ color: 'var(--t3)' }}>Sin fecha fija</span>}
          {r.paymentMethod && <span>{r.paymentMethod}</span>}
        </div>
      </div>
      <div className={`ei-amount${r.type === 'ingreso' ? ' income' : ''}`}>
        {r.type === 'ingreso' ? '+' : '-'}{amt}
      </div>
      {!compact && (
        <div className="ei-actions">
          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => onEdit(r.id)} title="Editar">✏️</button>
          <button className="btn btn-danger btn-sm btn-icon" onClick={() => onDelete(r.id)} title="Eliminar">🗑️</button>
        </div>
      )}
    </div>
  );
}
