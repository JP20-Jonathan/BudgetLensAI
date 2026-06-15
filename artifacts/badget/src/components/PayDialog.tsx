import { useState, useRef } from 'react';
import { PAYMENT_METHODS, type Registro } from '../lib/constants';
import { fCOP, fDate } from '../lib/utils';

interface Props {
  record: Registro | null;
  nextDate?: string | null;
  onConfirm: (id: number, method: string) => void;
  onCancel: () => void;
}

export default function PayDialog({ record, nextDate, onConfirm, onCancel }: Props) {
  const [method, setMethod] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);

  if (!record) return null;

  const today = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
  const isRecurring = (record.type === 'fijo' || record.type === 'variable') &&
    record.frequency && record.frequency !== 'unico' && !record.noDate;

  function handleConfirm() {
    onConfirm(record!.id, method || record!.paymentMethod || '');
    setMethod('');
  }

  return (
    <div
      ref={overlayRef}
      className="modal-overlay open"
      onClick={e => { if (e.target === overlayRef.current) onCancel(); }}
    >
      <div className="modal" style={{ maxWidth: 400 }}>
        <div className="modal-head">
          <span className="modal-title">✅ Confirmar pago</span>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body" style={{ padding: '20px 22px' }}>

          <div style={{ background: 'rgba(52,211,153,.06)', border: '1px solid rgba(52,211,153,.18)', borderRadius: 12, padding: '14px 18px', marginBottom: 18 }}>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--t1)' }}>{record.name}</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--green)', marginTop: 4 }}>
              ${fCOP(record.amount)}
            </div>
            {record.date && !record.noDate && (
              <div style={{ fontSize: '.78rem', color: 'var(--t3)', marginTop: 4 }}>
                📅 Fecha límite: {fDate(record.date)}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 16, marginBottom: 18 }}>
            <div style={{ flex: 1, background: 'var(--bg3)', borderRadius: 10, padding: '10px 14px' }}>
              <div style={{ fontSize: '.68rem', color: 'var(--t3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 4 }}>Fecha de pago</div>
              <div style={{ fontSize: '.9rem', fontWeight: 600, color: 'var(--t1)' }}>{today}</div>
            </div>
            {isRecurring && nextDate && (
              <div style={{ flex: 1, background: 'var(--bg3)', borderRadius: 10, padding: '10px 14px' }}>
                <div style={{ fontSize: '.68rem', color: 'var(--t3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 4 }}>Próximo pago</div>
                <div style={{ fontSize: '.9rem', fontWeight: 600, color: 'var(--blue)' }}>{fDate(nextDate)}</div>
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Método de pago usado</label>
            <select
              className="form-select"
              value={method}
              onChange={e => setMethod(e.target.value)}
            >
              <option value="">— {record.paymentMethod || 'No especificar'} —</option>
              {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
          <button
            className="btn btn-primary"
            onClick={handleConfirm}
            style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
          >
            ✅ Confirmar pago
          </button>
        </div>
      </div>
    </div>
  );
}
