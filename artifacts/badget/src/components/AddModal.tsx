import { useState, useEffect, useRef } from 'react';
import { CATS, FREQS, PAYMENT_METHODS, type Registro, type RecordType } from '../lib/constants';
import { formatAmountInput, parseAmount, today, monthKey } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: Omit<Registro, 'id' | 'createdAt'>) => Promise<void>;
  onUpdate: (data: Registro) => Promise<void>;
  editing: Registro | null;
  defaultType?: RecordType;
}

function AmountInput({
  id, placeholder, value, onChange
}: { id: string; placeholder: string; value: string; onChange: (v: string) => void }) {
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) { onChange(''); return; }
    onChange('$' + parseInt(raw).toLocaleString('es-CO'));
  };
  return (
    <input
      id={id}
      className="form-input"
      placeholder={placeholder}
      value={value}
      onChange={handleInput}
    />
  );
}

export default function AddModal({ open, onClose, onSave, onUpdate, editing, defaultType = 'fijo' }: Props) {
  const [type, setType] = useState<RecordType>(defaultType);
  const [name, setName] = useState('');
  const [freq, setFreq] = useState('mensual');
  const [customDays, setCustomDays] = useState('');
  const [useRange, setUseRange] = useState(false);
  const [amount, setAmount] = useState('');
  const [minAmt, setMinAmt] = useState('');
  const [maxAmt, setMaxAmt] = useState('');
  const [date, setDate] = useState(today());
  const [noDate, setNoDate] = useState(false);
  const [category, setCategory] = useState('');
  const [method, setMethod] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      if (editing) {
        setType(editing.type);
        setName(editing.name);
        setFreq(editing.frequency || 'mensual');
        setCustomDays(editing.customDays?.toString() || '');
        setUseRange(!!(editing.minAmount && editing.maxAmount));
        setAmount(editing.amount ? '$' + parseInt(editing.amount.toString()).toLocaleString('es-CO') : '');
        setMinAmt(editing.minAmount ? '$' + parseInt(editing.minAmount.toString()).toLocaleString('es-CO') : '');
        setMaxAmt(editing.maxAmount ? '$' + parseInt(editing.maxAmount.toString()).toLocaleString('es-CO') : '');
        setDate(editing.date || today());
        setNoDate(editing.noDate || false);
        setCategory(editing.category || '');
        setMethod(editing.paymentMethod || '');
        setDescription(editing.description || '');
      } else {
        setType(defaultType);
        setName(''); setFreq('mensual'); setCustomDays('');
        setUseRange(false); setAmount(''); setMinAmt(''); setMaxAmt('');
        setDate(today()); setNoDate(false); setCategory(''); setMethod(''); setDescription('');
      }
    }
  }, [open, editing, defaultType]);

  const showFreq = type === 'fijo' || type === 'variable';
  const minNum = parseAmount(minAmt);
  const maxNum = parseAmount(maxAmt);
  const avgHint = useRange && minNum && maxNum ? `Promedio: $${((minNum + maxNum) / 2).toLocaleString('es-CO')}` : '';

  async function handleSave() {
    if (!name.trim()) return;
    const amtNum = parseAmount(amount);
    const minNum = parseAmount(minAmt);
    const maxNum = parseAmount(maxAmt);
    if (!amtNum && !(useRange && minNum && maxNum)) return;
    if (!category && type !== 'ingreso') return;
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
        date: d,
        noDate,
        category: category || null,
        paymentMethod: method || null,
        tags: [],
        description: description.trim(),
        month: monthKey(new Date(d + 'T12:00:00')),
      };

      if (editing) {
        await onUpdate({ ...data, id: editing.id, createdAt: editing.createdAt });
      } else {
        await onSave(data);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  const typePills: { t: RecordType; label: string; cls: string }[] = [
    { t: 'fijo', label: '🟢 Fijo', cls: 'active-fijo' },
    { t: 'variable', label: '🟡 Variable', cls: 'active-variable' },
    { t: 'imprevisto', label: '🔴 Imprevisto', cls: 'active-imprevisto' },
    { t: 'ingreso', label: '🔵 Ingreso', cls: 'active-ingreso' },
  ];

  const freqKeys = ['semanal', 'quincenal', 'mensual', 'anual', 'custom'];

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
            <div className="form-label">Tipo de registro <span className="req">*</span></div>
            <div className="type-pills">
              {typePills.map(({ t, label, cls }) => (
                <button
                  key={t}
                  type="button"
                  className={`type-pill ${type === t ? cls : ''}`}
                  onClick={() => setType(t)}
                >{label}</button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Nombre <span className="req">*</span></label>
            <input
              className="form-input"
              placeholder="ej: Netflix, Corte, Gasolina"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          {showFreq && (
            <div className="form-group">
              <label className="form-label">Frecuencia</label>
              <div className="freq-grid">
                {freqKeys.map(f => (
                  <button
                    key={f}
                    type="button"
                    className={`freq-pill ${freq === f ? 'active' : ''}`}
                    onClick={() => setFreq(f)}
                  >{FREQS[f]?.label || f}</button>
                ))}
              </div>
              {freq === 'custom' && (
                <div style={{ marginTop: 10 }}>
                  <label className="form-label">Cada cuántos días</label>
                  <input
                    className="form-input"
                    type="number"
                    min={1}
                    placeholder="ej: 8"
                    value={customDays}
                    onChange={e => setCustomDays(e.target.value)}
                  />
                  <div className="form-hint">💡 Útil para pagos que no encajan en semanal/quincenal</div>
                </div>
              )}
            </div>
          )}

          {type === 'variable' && (
            <div className="form-group">
              <label className="form-label">¿Tiene rango de precio?</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--t2)', fontSize: '.87rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={useRange} onChange={e => setUseRange(e.target.checked)} />
                Sí, tiene un rango estimado (ej: hierba $12.000–$20.000)
              </label>
              {useRange && (
                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Mínimo</label>
                    <AmountInput id="fMin" placeholder="$0" value={minAmt} onChange={setMinAmt} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Máximo</label>
                    <AmountInput id="fMax" placeholder="$0" value={maxAmt} onChange={setMaxAmt} />
                  </div>
                </div>
              )}
            </div>
          )}

          {!useRange && (
            <div className="form-group">
              <label className="form-label">
                {type === 'ingreso' ? 'Monto recibido' : 'Monto'} <span className="req">*</span>
              </label>
              <AmountInput id="fAmount" placeholder="$0" value={amount} onChange={setAmount} />
              {avgHint && <div className="form-hint">{avgHint}</div>}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                {type === 'imprevisto' ? 'Fecha en que ocurrió' : type === 'ingreso' ? 'Fecha de ingreso' : 'Próximo pago'}
              </label>
              <input
                className="form-input"
                type="date"
                value={date}
                disabled={noDate}
                onChange={e => setDate(e.target.value)}
              />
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

          <div className="form-group">
            <label className="form-label">Categoría</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">— Selecciona —</option>
              {CATS.map(c => (
                <option key={c.n} value={`${c.e} ${c.n}`}>{c.e} {c.n}</option>
              ))}
            </select>
          </div>

          {type !== 'ingreso' && (
            <div className="form-group">
              <label className="form-label">Método de pago <span style={{ color: 'var(--t3)', fontWeight: 400 }}>(opcional)</span></label>
              <select className="form-select" value={method} onChange={e => setMethod(e.target.value)}>
                <option value="">— No especificar —</option>
                {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Nota / descripción</label>
            <textarea
              className="form-textarea"
              placeholder="Descripción opcional…"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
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
