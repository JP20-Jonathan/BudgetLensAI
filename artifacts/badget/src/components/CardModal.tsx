import { useState, useEffect } from 'react';
import { CARD_COLORS, BANKS, type Card, type CardType, type CardFranchise } from '../lib/constants';
import { parseAmount } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: Omit<Card, 'id' | 'createdAt'>) => Promise<void>;
  onUpdate: (data: Card) => Promise<void>;
  editing: Card | null;
}

const ACCOUNT_TYPE_OPTIONS: { value: string; label: string; icon: string; cardType: CardType }[] = [
  { value: 'ahorros',  label: 'Ahorros',        icon: '🏦', cardType: 'debito' },
  { value: 'credito',  label: 'Crédito',         icon: '💳', cardType: 'credito' },
  { value: 'debito',   label: 'Débito',          icon: '💸', cardType: 'debito' },
  { value: 'digital',  label: 'Wallet Digital',  icon: '📱', cardType: 'digital' },
];

function ChipSVG() {
  return (
    <svg width="44" height="34" viewBox="0 0 44 34" fill="none">
      <rect x="1" y="1" width="42" height="32" rx="5" fill="url(#cg1)" stroke="rgba(200,160,10,0.4)" strokeWidth="0.6"/>
      <rect x="15" y="1" width="14" height="10" fill="rgba(160,120,0,0.25)"/>
      <rect x="15" y="23" width="14" height="10" fill="rgba(160,120,0,0.25)"/>
      <rect x="1" y="11" width="10" height="12" fill="rgba(160,120,0,0.25)"/>
      <rect x="33" y="11" width="10" height="12" fill="rgba(160,120,0,0.25)"/>
      <rect x="14" y="10" width="16" height="14" rx="2.5" fill="url(#cg2)" stroke="rgba(200,160,10,0.3)" strokeWidth="0.5"/>
      <line x1="14" y1="17" x2="30" y2="17" stroke="rgba(160,120,0,0.25)" strokeWidth="0.8"/>
      <line x1="22" y1="10" x2="22" y2="24" stroke="rgba(160,120,0,0.25)" strokeWidth="0.8"/>
      <line x1="14" y1="13.5" x2="30" y2="13.5" stroke="rgba(160,120,0,0.15)" strokeWidth="0.6"/>
      <line x1="14" y1="20.5" x2="30" y2="20.5" stroke="rgba(160,120,0,0.15)" strokeWidth="0.6"/>
      <defs>
        <linearGradient id="cg1" x1="0" y1="0" x2="44" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d4a843"/>
          <stop offset="35%" stopColor="#f5e070"/>
          <stop offset="65%" stopColor="#e2c048"/>
          <stop offset="100%" stopColor="#c09030"/>
        </linearGradient>
        <linearGradient id="cg2" x1="14" y1="10" x2="30" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#dbb040"/>
          <stop offset="50%" stopColor="#f8ee88"/>
          <stop offset="100%" stopColor="#c89828"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function ContactlessIcon() {
  return (
    <svg width="24" height="30" viewBox="0 0 24 30" fill="none">
      <circle cx="5" cy="15" r="2.2" fill="rgba(255,255,255,0.85)"/>
      <path d="M10 8 Q17 15 10 22" stroke="rgba(255,255,255,0.75)" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
      <path d="M14 5 Q23 15 14 25" stroke="rgba(255,255,255,0.5)" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
      <path d="M18 2 Q29 15 18 28" stroke="rgba(255,255,255,0.28)" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

function VisaLogo() {
  return (
    <svg viewBox="0 0 78 26" width="52" height="17" fill="none">
      <text x="1" y="22" fontFamily="'Arial Black', 'Arial', sans-serif" fontWeight="900" fontSize="24" fill="white" fontStyle="italic" letterSpacing="-1">VISA</text>
    </svg>
  );
}

function MastercardLogo() {
  return (
    <svg viewBox="0 0 52 32" width="44" height="28" fill="none">
      <circle cx="17" cy="16" r="14" fill="#EB001B" opacity="0.92"/>
      <circle cx="35" cy="16" r="14" fill="#F79E1B" opacity="0.92"/>
      <path d="M26 5.1a14 14 0 0 1 0 21.8 14 14 0 0 1 0-21.8z" fill="#FF5F00" opacity="0.95"/>
    </svg>
  );
}

function CardPreview({ name, bank, lastFour, color, balance, type, franchise, showName, showBalance, accountType }: Partial<Card>) {
  const grad = CARD_COLORS.find(c => c.key === color)?.css ?? CARD_COLORS[0].css;
  const isDigital = type === 'digital';
  const typeLabel = accountType === 'credito' ? 'CRÉDITO' : accountType === 'ahorros' ? 'AHORROS' : accountType === 'digital' ? 'DIGITAL' : 'DÉBITO';

  return (
    <div className="vc-preview" style={{ background: grad }}>
      <div className="vc-shine" />
      <div className="vc-top">
        {!isDigital && <ChipSVG />}
        {isDigital && <div style={{ width: 44 }} />}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <div className="vc-bank">{bank || 'MI BANCO'}</div>
          <div className="vc-type-label">{typeLabel}</div>
        </div>
      </div>
      {!isDigital ? (
        <div className="vc-num-row">
          <span className="vc-num-enc">•••• •••• ••••</span>
          <span className="vc-num-real">{lastFour || '0000'}</span>
        </div>
      ) : (
        <div style={{ height: 22 }} />
      )}
      <div className="vc-bottom">
        <div>
          {(showName !== false) && (
            <>
              <div className="vc-label">TITULAR</div>
              <div className="vc-holder">{name || 'NOMBRE TARJETA'}</div>
            </>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          {(showBalance !== false) && (
            <div style={{ textAlign: 'right' }}>
              <div className="vc-label">SALDO</div>
              <div className="vc-balance">${balance ? balance.toLocaleString('es-CO') : '0'}</div>
            </div>
          )}
          {!isDigital && franchise === 'visa' && <VisaLogo />}
          {!isDigital && franchise === 'mastercard' && <MastercardLogo />}
        </div>
      </div>
      <div className="vc-contactless-pos">
        <ContactlessIcon />
      </div>
    </div>
  );
}

export default function CardModal({ open, onClose, onSave, onUpdate, editing }: Props) {
  const [accountType, setAccountType] = useState('credito');
  const [name, setName]       = useState('');
  const [bank, setBank]       = useState('');
  const [customBank, setCustomBank] = useState('');
  const [showCustomBank, setShowCustomBank] = useState(false);
  const [lastFour, setLastFour] = useState('');
  const [franchise, setFranchise] = useState<CardFranchise | ''>('visa');
  const [showName, setShowName] = useState(true);
  const [showBalance, setShowBalance] = useState(true);
  const [color, setColor]     = useState('blue');
  const [balance, setBalance] = useState('');
  const [limit, setLimit]     = useState('');
  const [saving, setSaving]   = useState(false);

  const cardType = ACCOUNT_TYPE_OPTIONS.find(o => o.value === accountType)?.cardType ?? 'credito';
  const isDigital = accountType === 'digital';

  useEffect(() => {
    if (open) {
      if (editing) {
        const at = editing.accountType || (editing.type === 'credito' ? 'credito' : editing.type === 'digital' ? 'digital' : 'debito');
        setAccountType(at);
        setName(editing.name);
        const knownBank = BANKS.includes(editing.bank);
        setBank(knownBank ? editing.bank : (editing.bank ? 'Otro' : ''));
        setCustomBank(knownBank ? '' : editing.bank);
        setShowCustomBank(!knownBank && !!editing.bank);
        setLastFour(editing.lastFour || '');
        setFranchise(editing.franchise || '');
        setShowName(editing.showName !== false);
        setShowBalance(editing.showBalance !== false);
        setColor(editing.color);
        setBalance(editing.balance ? '$' + editing.balance.toLocaleString('es-CO') : '');
        setLimit(editing.limit ? '$' + editing.limit.toLocaleString('es-CO') : '');
      } else {
        setAccountType('credito'); setName(''); setBank(''); setCustomBank(''); setShowCustomBank(false);
        setLastFour(''); setFranchise('visa'); setShowName(true); setShowBalance(true);
        setColor('blue'); setBalance(''); setLimit('');
      }
    }
  }, [open, editing]);

  const handleAmt = (raw: string, set: (v: string) => void) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) { set(''); return; }
    set('$' + parseInt(digits).toLocaleString('es-CO'));
  };

  function handleBankChange(val: string) {
    if (val === 'Otro') {
      setBank('Otro'); setShowCustomBank(true);
    } else {
      setBank(val); setShowCustomBank(false); setCustomBank('');
    }
  }

  async function handleSave() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const finalBank = showCustomBank ? (customBank.trim() || '') : bank;
      const data: Omit<Card, 'id' | 'createdAt'> = {
        name: name.trim(),
        type: cardType,
        accountType,
        bank: finalBank,
        lastFour: !isDigital ? (lastFour.slice(-4) || undefined) : undefined,
        franchise: !isDigital && franchise ? franchise : undefined,
        showName,
        showBalance,
        color,
        balance: parseAmount(balance) || 0,
        limit: cardType === 'credito' ? (parseAmount(limit) || null) : null,
      };
      if (editing) await onUpdate({ ...data, id: editing.id, createdAt: editing.createdAt });
      else await onSave(data);
      onClose();
    } finally { setSaving(false); }
  }

  if (!open) return null;

  return (
    <div className="modal-overlay open" onClick={e => { if ((e.target as HTMLElement).classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal" style={{ maxWidth: 500 }}>
        <div className="modal-head">
          <span className="modal-title">{editing ? '✏️ Editar tarjeta' : '💳 Nueva tarjeta'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">

          {/* Live Preview */}
          <div style={{ marginBottom: 22 }}>
            <CardPreview
              name={showName ? name : ''}
              bank={showCustomBank ? customBank : bank}
              lastFour={lastFour}
              color={color}
              balance={parseAmount(balance)}
              type={cardType}
              accountType={accountType}
              franchise={franchise || undefined}
              showName={showName}
              showBalance={showBalance}
            />
          </div>

          {/* Account type */}
          <div className="form-group">
            <label className="form-label">Tipo de cuenta</label>
            <div className="type-pills">
              {ACCOUNT_TYPE_OPTIONS.map(({ value, label, icon }) => (
                <button key={value} type="button"
                  className={`type-pill ${accountType === value ? 'active-fijo' : ''}`}
                  onClick={() => setAccountType(value)}
                >{icon} {label}</button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nombre propietario <span className="req">*</span></label>
              <input className="form-input" placeholder="Tu nombre completo" value={name} onChange={e => setName(e.target.value)} />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--t3)', fontSize: '.76rem', cursor: 'pointer', marginTop: 6 }}>
                <input type="checkbox" checked={showName} onChange={e => setShowName(e.target.checked)} />
                Mostrar nombre en la tarjeta
              </label>
            </div>
            <div className="form-group">
              <label className="form-label">Entidad bancaria</label>
              <select className="form-select" value={bank} onChange={e => handleBankChange(e.target.value)}>
                <option value="">— Selecciona —</option>
                {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                {!isDigital && <option value="Otro">Otro</option>}
              </select>
              {showCustomBank && (
                <input className="form-input" style={{ marginTop: 8 }} placeholder="Nombre del banco" value={customBank} onChange={e => setCustomBank(e.target.value)} />
              )}
            </div>
          </div>

          {!isDigital && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Últimos 4 dígitos</label>
                <input className="form-input" placeholder="ej: 4521" maxLength={4} value={lastFour}
                  onChange={e => setLastFour(e.target.value.replace(/\D/g, '').slice(0, 4))} />
              </div>
              <div className="form-group">
                <label className="form-label">Franquicia</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['visa', 'mastercard'] as CardFranchise[]).map(f => (
                    <button key={f} type="button"
                      className={`type-pill ${franchise === f ? 'active-fijo' : ''}`}
                      style={{ flex: 1, textTransform: 'capitalize' }}
                      onClick={() => setFranchise(f)}
                    >{f === 'visa' ? '🔵 VISA' : '🔴 Mastercard'}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Saldo actual <span style={{ color: 'var(--t3)', fontWeight: 400 }}>(opcional)</span></label>
              <input className="form-input" placeholder="$0" value={balance}
                onChange={e => handleAmt(e.target.value, setBalance)} />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--t3)', fontSize: '.76rem', cursor: 'pointer', marginTop: 6 }}>
                <input type="checkbox" checked={showBalance} onChange={e => setShowBalance(e.target.checked)} />
                Mostrar saldo en la tarjeta
              </label>
            </div>
            {cardType === 'credito' && (
              <div className="form-group">
                <label className="form-label">Cupo total <span style={{ color: 'var(--t3)', fontWeight: 400 }}>(opcional)</span></label>
                <input className="form-input" placeholder="$0" value={limit}
                  onChange={e => handleAmt(e.target.value, setLimit)} />
              </div>
            )}
          </div>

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
