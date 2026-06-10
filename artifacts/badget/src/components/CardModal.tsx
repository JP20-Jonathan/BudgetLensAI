import { useState, useEffect } from 'react';
import { CARD_COLORS, type Card, type CardType } from '../lib/constants';
import { formatAmountInput, parseAmount } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: Omit<Card, 'id' | 'createdAt'>) => Promise<void>;
  onUpdate: (data: Card) => Promise<void>;
  editing: Card | null;
}

const TYPE_OPTIONS: { t: CardType; label: string; icon: string }[] = [
  { t: 'credito',  label: 'Crédito',  icon: '💳' },
  { t: 'debito',   label: 'Débito',   icon: '💸' },
  { t: 'digital',  label: 'Digital',  icon: '📱' },
  { t: 'efectivo', label: 'Efectivo', icon: '💰' },
];

function CardPreview({ name, bank, lastFour, color, balance, type }: Partial<Card>) {
  const grad = CARD_COLORS.find(c => c.key === color)?.css ?? CARD_COLORS[0].css;
  const typeIcon = TYPE_OPTIONS.find(t => t.t === type)?.icon ?? '💳';
  return (
    <div className="vc-preview" style={{ background: grad }}>
      <div className="vc-shine" />
      <div className="vc-top">
        <div className="vc-chip" />
        <div className="vc-bank">{bank || 'MI BANCO'}</div>
      </div>
      <div className="vc-num">•••• •••• •••• {lastFour || '0000'}</div>
      <div className="vc-bottom">
        <div>
          <div className="vc-label">Titular</div>
          <div className="vc-holder">{name || 'NOMBRE TARJETA'}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="vc-label">Saldo</div>
          <div className="vc-balance">${balance ? balance.toLocaleString('es-CO') : '0'}</div>
        </div>
        <div className="vc-type-badge">{typeIcon}</div>
      </div>
    </div>
  );
}

export default function CardModal({ open, onClose, onSave, onUpdate, editing }: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState<CardType>('credito');
  const [bank, setBank] = useState('');
  const [lastFour, setLastFour] = useState('');
  const [color, setColor] = useState('blue');
  const [balance, setBalance] = useState('');
  const [limit, setLimit] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (editing) {
        setName(editing.name);
        setType(editing.type);
        setBank(editing.bank);
        setLastFour(editing.lastFour || '');
        setColor(editing.color);
        setBalance(editing.balance ? '$' + editing.balance.toLocaleString('es-CO') : '');
        setLimit(editing.limit ? '$' + editing.limit.toLocaleString('es-CO') : '');
      } else {
        setName(''); setType('credito'); setBank(''); setLastFour('');
        setColor('blue'); setBalance(''); setLimit('');
      }
    }
  }, [open, editing]);

  const handleAmt = (raw: string, set: (v: string) => void) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) { set(''); return; }
    set('$' + parseInt(digits).toLocaleString('es-CO'));
  };

  async function handleSave() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const data: Omit<Card, 'id' | 'createdAt'> = {
        name: name.trim(), type, bank: bank.trim(),
        lastFour: lastFour.slice(-4) || undefined,
        color, balance: parseAmount(balance) || 0,
        limit: type === 'credito' ? (parseAmount(limit) || null) : null,
      };
      if (editing) await onUpdate({ ...data, id: editing.id, createdAt: editing.createdAt });
      else await onSave(data);
      onClose();
    } finally { setSaving(false); }
  }

  if (!open) return null;

  return (
    <div className="modal-overlay open" onClick={e => { if ((e.target as HTMLElement).classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <div className="modal-head">
          <span className="modal-title">{editing ? '✏️ Editar tarjeta' : '💳 Nueva tarjeta'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">

          {/* Live Preview */}
          <div style={{ marginBottom: 20 }}>
            <CardPreview name={name} bank={bank} lastFour={lastFour} color={color} balance={parseAmount(balance)} type={type} />
          </div>

          {/* Type */}
          <div className="form-group">
            <label className="form-label">Tipo de tarjeta</label>
            <div className="type-pills">
              {TYPE_OPTIONS.map(({ t, label, icon }) => (
                <button key={t} type="button"
                  className={`type-pill ${type === t ? 'active-fijo' : ''}`}
                  onClick={() => setType(t)}
                >{icon} {label}</button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nombre de la tarjeta <span className="req">*</span></label>
              <input className="form-input" placeholder="ej: Nómina, Platinum" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Banco</label>
              <input className="form-input" placeholder="ej: Bancolombia" value={bank} onChange={e => setBank(e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Últimos 4 dígitos</label>
              <input className="form-input" placeholder="ej: 4521" maxLength={4} value={lastFour}
                onChange={e => setLastFour(e.target.value.replace(/\D/g, '').slice(0, 4))} />
            </div>
            <div className="form-group">
              <label className="form-label">Saldo actual</label>
              <input className="form-input" placeholder="$0" value={balance}
                onChange={e => handleAmt(e.target.value, setBalance)} />
            </div>
          </div>

          {type === 'credito' && (
            <div className="form-group">
              <label className="form-label">Cupo total <span style={{ color: 'var(--t3)', fontWeight: 400 }}>(opcional)</span></label>
              <input className="form-input" placeholder="$0" value={limit}
                onChange={e => handleAmt(e.target.value, setLimit)} />
            </div>
          )}

          {/* Color picker */}
          <div className="form-group">
            <label className="form-label">Color / estilo</label>
            <div className="color-swatches">
              {CARD_COLORS.map(c => (
                <button key={c.key} type="button" title={c.label}
                  className={`color-swatch ${color === c.key ? 'selected' : ''}`}
                  style={{ background: c.css }}
                  onClick={() => setColor(c.key)}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || !name.trim()}>
            {saving ? '⏳ Guardando…' : '💾 Guardar tarjeta'}
          </button>
        </div>
      </div>
    </div>
  );
}
