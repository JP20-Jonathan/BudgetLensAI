import { useState, useEffect, useRef } from 'react';
import { CATS, FREQS, PAYMENT_METHODS, type Registro, type RecordType, type Card } from '../lib/constants';
import { parseAmount, today, monthKey } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: Omit<Registro, 'id' | 'createdAt'>) => Promise<void>;
  onUpdate: (data: Registro) => Promise<void>;
  editing: Registro | null;
  defaultType?: RecordType;
  cards: Card[];
}

function AmountInput({ id, placeholder, value, onChange }: {
  id: string; placeholder: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <input
      id={id} className="form-input" placeholder={placeholder} value={value}
      onChange={e => {
        const raw = e.target.value.replace(/\D/g, '');
        if (!raw) { onChange(''); return; }
        onChange('$' + parseInt(raw).toLocaleString('es-CO'));
      }}
    />
  );
}

function fCOP(n: number) {
  return Math.round(n).toLocaleString('es-CO');
}

export default function AddModal({ open, onClose, onSave, onUpdate, editing, defaultType = 'fijo', cards }: Props) {
  const [type, setType]         = useState<RecordType>(defaultType);
  const [name, setName]         = useState('');
  const [freq, setFreq]         = useState('mensual');
  const [customDays, setCD]     = useState('');
  const [useRange, setRange]    = useState(false);
  const [amount, setAmount]     = useState('');
  const [minAmt, setMin]        = useState('');
  const [maxAmt, setMax]        = useState('');
  const [date, setDate]         = useState(today());
  const [noDate, setNoDate]     = useState(false);
  const [category, setCategory] = useState('');
  const [method, setMethod]     = useState('');
  const [cardId, setCardId]     = useState<number | null>(null);
  const [description, setDesc]  = useState('');
  const [saving, setSaving]     = useState(false);
  const overlayRef              = useRef<HTMLDivElement>(null);

  const isIngreso = type === 'ingreso';

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setType(editing.type);
      setName(editing.name);
      setFreq(editing.frequency || 'mensual');
      setCD(editing.customDays?.toString() || '');
      setRange(!!(editing.minAmount && editing.maxAmount));
      setAmount(editing.amount ? '$' + parseInt(editing.amount.toString()).toLocaleString('es-CO') : '');
      setMin(editing.minAmount ? '$' + parseInt(editing.minAmount.toString()).toLocaleString('es-CO') : '');
      setMax(editing.maxAmount ? '$' + parseInt(editing.maxAmount.toString()).toLocaleString('es-CO') : '');
      setDate(editing.date || today());
      setNoDate(editing.noDate || false);
      setCategory(editing.category || '');
      setMethod(editing.paymentMethod || '');
      // Only set cardId if the card still exists
      const cardExists = editing.cardId && cards.some(c => c.id === editing.cardId);
      setCardId(cardExists ? editing.cardId! : null);
      setDesc(editing.description || '');
    } else {
      setType(defaultType);
      setName(''); setFreq('mensual'); setCD('');
      setRange(false); setAmount(''); setMin(''); setMax('');
      setDate(today()); setNoDate(false); setCategory(''); setMethod(''); setCardId(null); setDesc('');
    }
  }, [open, editing, defaultType, cards]);

  const showFreq = type === 'fijo' || type === 'variable';
  const minNum = parseAmount(minAmt);
  const maxNum = parseAmount(maxAmt);
  const avgHint = useRange && minNum && maxNum ? `Promedio: $${Math.round((minNum + maxNum) / 2).toLocaleString('es-CO')}` : '';

  async function handleSave() {
    if (!name.trim()) return;
    const amtNum = parseAmount(amount);
    if (!amtNum && !(useRange && minNum && maxNum)) return;
    if (!category && !isIngreso) return;
    if (freq === 'custom' && !customDays) return;
    setSaving(true);
    try {
      const finalAmt = useRange ? Math.round((minNum + maxNum) / 2) : amtNum;
      const d = noDate ? today() : (date || today());
      const data = {
        type, name: name.trim(),
        amount: finalAmt,
        minAmount: useRange ? minNum : null,
        maxAmount: useRange ? maxNum : null,
        frequency: freq,
        customDays: freq === 'custom' ? parseInt(customDays) || null : null,
        date: d, noDate,
        category: isIngreso ? null : (category || null),
        paymentMethod: method || null,
        cardId: cardId || null,
        tags: [],
        description: description.trim(),
        month: monthKey(new Date(d + 'T12:00:00')),
      };
      if (editing) await onUpdate({ ...data, id: editing.id, createdAt: editing.createdAt });
      else await onSave(data);
      onClose();
    } finally { setSaving(false); }
  }

  if (!open) return null;

  const typePills: { t: RecordType; label: string; cls: string }[] = [
    { t: 'fijo',       label: '🟢 Fijo',       cls: 'active-fijo' },
    { t: 'variable',   label: '🟡 Variable',   cls: 'active-variable' },
    { t: 'imprevisto', label: '🔴 Imprevisto', cls: 'active-imprevisto' },
    { t: 'ingreso',    label: '🔵 Ingreso',    cls: 'active-ingreso' },
  ];

  const dateLabel = type === 'imprevisto' ? 'Fecha estimada de pago' : isIngreso ? 'Fecha de ingreso' : 'Próximo pago';
  const nameLabel = isIngreso ? 'Concepto' : 'Nombre';

  return (
    <div
      ref={overlayRef}
      className="modal-overlay open"
      onClick={e => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div className="modal">
        <div className="modal-head">
          <span className="modal-title">{editing ? 'Editar registro' : 'Nuevo registro'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">

          <div className="form-group">
            <div className="form-label">Tipo <span className="req">*</span></div>
            <div className="type-pills">
              {typePills.map(({ t, label, cls }) => (
                <button key={t} type="button" className={`type-pill ${type === t ? cls : ''}`} onClick={() => setType(t)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{nameLabel} <span className="req">*</span></label>
            <input
              className="form-input"
              placeholder={isIngreso ? 'ej: Salario, Freelance, Bono…' : 'ej: Netflix, Corte, Gasolina'}
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          {showFreq && (
            <div className="form-group">
              <label className="form-label">Frecuencia</label>
              <div className="freq-grid">
                {['semanal','quincenal','mensual','anual','custom'].map(f => (
                  <button key={f} type="button" className={`freq-pill ${freq === f ? 'active' : ''}`} onClick={() => setFreq(f)}>
                    {FREQS[f]?.label || f}
                  </button>
                ))}
              </div>
              {freq === 'custom' && (
                <div style={{ marginTop: 10 }}>
                  <label className="form-label">Cada cuántos días</label>
                  <input className="form-input" type="number" min={1} placeholder="ej: 8" value={customDays} onChange={e => setCD(e.target.value)} />
                  <div className="form-hint">💡 Útil para pagos que no encajan en semanal/quincenal</div>
                </div>
              )}
            </div>
          )}

          {type === 'variable' && (
            <div className="form-group">
              <label className="form-label">¿Tiene rango de precio?</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--t2)', fontSize: '.87rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={useRange} onChange={e => setRange(e.target.checked)} />
                Sí, tiene un rango estimado (ej: $12.000–$20.000)
              </label>
              {useRange && (
                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Mínimo</label>
                    <AmountInput id="fMin" placeholder="$0" value={minAmt} onChange={setMin} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Máximo</label>
                    <AmountInput id="fMax" placeholder="$0" value={maxAmt} onChange={setMax} />
                  </div>
                </div>
              )}
            </div>
          )}

          {!useRange && (
            <div className="form-group">
              <label className="form-label">{isIngreso ? 'Monto recibido' : 'Monto'} <span className="req">*</span></label>
              <AmountInput id="fAmount" placeholder="$0" value={amount} onChange={setAmount} />
              {avgHint && <div className="form-hint">{avgHint}</div>}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{dateLabel}</label>
              <input className="form-input" type="date" value={date} disabled={noDate} onChange={e => setDate(e.target.value)} />
            </div>
            {showFreq && (
              <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--t2)', fontSize: '.82rem', cursor: 'pointer', paddingBottom: 10 }}>
                  <input type="checkbox" checked={noDate} onChange={e => setNoDate(e.target.checked)} />
                  Sin fecha fija
                </label>
              </div>
            )}
          </div>

          {/* Category — hidden for ingresos */}
          {!isIngreso && (
            <div className="form-group">
              <label className="form-label">Categoría <span className="req">*</span></label>
              <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">— Selecciona —</option>
                {CATS.map(c => <option key={c.n} value={`${c.e} ${c.n}`}>{c.e} {c.n}</option>)}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Método de pago <span style={{ color: 'var(--t3)', fontWeight: 400 }}>(opcional)</span></label>
            <select className="form-select" value={method} onChange={e => setMethod(e.target.value)}>
              <option value="">— No especificar —</option>
              {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>

          {/* Card selector — only show existing cards */}
          {cards.length > 0 && (
            <div className="form-group">
              <label className="form-label">Tarjeta vinculada <span style={{ color: 'var(--t3)', fontWeight: 400 }}>(opcional)</span></label>
              <select className="form-select" value={cardId?.toString() || ''} onChange={e => setCardId(e.target.value ? parseInt(e.target.value) : null)}>
                <option value="">— Sin tarjeta —</option>
                {cards.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}{c.lastFour ? ` ••••${c.lastFour}` : ''} — ${fCOP(c.balance)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Nota</label>
            <textarea className="form-textarea" placeholder="Descripción opcional…" value={description} onChange={e => setDesc(e.target.value)} />
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? '⏳ Guardando…' : '💾 Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}
