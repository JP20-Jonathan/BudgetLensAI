import { useState, useRef } from 'react';
import type { Registro } from '../lib/constants';
import { fCOP } from '../lib/utils';

interface Props {
  record: Registro | null;
  onConfirm: (id: number, reason: string, until: string) => void;
  onCancel: () => void;
}

export default function SuspendDialog({ record, onConfirm, onCancel }: Props) {
  const [reason, setReason] = useState('');
  const [until, setUntil]   = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);

  if (!record) return null;

  const defaultUntil = (() => {
    const d = new Date(); d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
  })();

  function handleConfirm() {
    if (!reason.trim()) return;
    onConfirm(record!.id, reason.trim(), until || defaultUntil);
    setReason(''); setUntil('');
  }

  return (
    <div
      ref={overlayRef}
      className="modal-overlay open"
      onClick={e => { if (e.target === overlayRef.current) onCancel(); }}
    >
      <div className="modal" style={{ maxWidth: 400 }}>
        <div className="modal-head">
          <span className="modal-title">⏸️ Suspender pago</span>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body" style={{ padding: '20px 22px' }}>

          <div style={{ background: 'rgba(251,191,36,.06)', border: '1px solid rgba(251,191,36,.18)', borderRadius: 12, padding: '12px 16px', marginBottom: 18 }}>
            <div style={{ fontWeight: 700, fontSize: '.95rem', color: 'var(--t1)' }}>{record.name}</div>
            <div style={{ fontSize: '.88rem', color: 'var(--amber)', marginTop: 2 }}>${fCOP(record.amount)}/mes</div>
          </div>

          <div className="form-group">
            <label className="form-label">Motivo de suspensión <span className="req">*</span></label>
            <input
              className="form-input"
              placeholder="ej: Cancelé el servicio, en negociación…"
              value={reason}
              onChange={e => setReason(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Suspendido hasta</label>
            <input
              className="form-input"
              type="date"
              value={until || defaultUntil}
              onChange={e => setUntil(e.target.value)}
            />
            <div className="form-hint">💡 Fecha en que revisar si reactivar el pago</div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
          <button
            className="btn"
            onClick={handleConfirm}
            disabled={!reason.trim()}
            style={{ background: 'rgba(251,191,36,.15)', color: 'var(--amber)', border: '1px solid rgba(251,191,36,.3)' }}
          >
            ⏸️ Suspender
          </button>
        </div>
      </div>
    </div>
  );
}
