import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { CARD_COLORS, type Card, type Registro } from '../lib/constants';
import { fCOP, getCatEmoji, fDate } from '../lib/utils';
import CardModal from '../components/CardModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useStore } from '../lib/store';

interface Props {
  registros: Registro[];
}

const TYPE_LABEL: Record<string, string> = {
  credito: 'CRÉDITO', debito: 'DÉBITO',
  digital: 'DIGITAL', efectivo: 'EFECTIVO',
};

function ChipSVG() {
  return (
    <svg width="44" height="34" viewBox="0 0 44 34" fill="none">
      <rect x="1" y="1" width="42" height="32" rx="5" fill="url(#chipG1)" stroke="rgba(200,160,10,0.35)" strokeWidth="0.6"/>
      <rect x="15" y="1" width="14" height="9" fill="rgba(150,110,0,0.22)"/>
      <rect x="15" y="24" width="14" height="9" fill="rgba(150,110,0,0.22)"/>
      <rect x="1" y="11" width="10" height="12" fill="rgba(150,110,0,0.22)"/>
      <rect x="33" y="11" width="10" height="12" fill="rgba(150,110,0,0.22)"/>
      <rect x="14" y="10" width="16" height="14" rx="2.5" fill="url(#chipG2)" stroke="rgba(190,150,5,0.28)" strokeWidth="0.5"/>
      <line x1="14" y1="17" x2="30" y2="17" stroke="rgba(140,100,0,0.22)" strokeWidth="0.8"/>
      <line x1="22" y1="10" x2="22" y2="24" stroke="rgba(140,100,0,0.22)" strokeWidth="0.8"/>
      <line x1="14" y1="13" x2="30" y2="13" stroke="rgba(140,100,0,0.13)" strokeWidth="0.5"/>
      <line x1="14" y1="21" x2="30" y2="21" stroke="rgba(140,100,0,0.13)" strokeWidth="0.5"/>
      <defs>
        <linearGradient id="chipG1" x1="0" y1="0" x2="44" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d4a843"/>
          <stop offset="35%" stopColor="#f5e070"/>
          <stop offset="65%" stopColor="#e2c048"/>
          <stop offset="100%" stopColor="#c09030"/>
        </linearGradient>
        <linearGradient id="chipG2" x1="14" y1="10" x2="30" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0b840"/>
          <stop offset="50%" stopColor="#f8ee88"/>
          <stop offset="100%" stopColor="#c89828"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function ContactlessIcon() {
  return (
    <svg width="26" height="32" viewBox="0 0 26 32" fill="none">
      <circle cx="5.5" cy="16" r="2.3" fill="rgba(255,255,255,0.88)"/>
      <path d="M10.5 9 Q18 16 10.5 23" stroke="rgba(255,255,255,0.78)" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
      <path d="M15 5.5 Q25 16 15 26.5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
      <path d="M19.5 2 Q32 16 19.5 30" stroke="rgba(255,255,255,0.28)" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

function VisaLogo() {
  return (
    <svg viewBox="0 0 80 28" width="52" height="18">
      <text x="2" y="24" fontFamily="'Arial Black','Arial',sans-serif" fontWeight="900" fontSize="26" fill="white" fontStyle="italic" letterSpacing="-1">VISA</text>
      <text x="2" y="24" fontFamily="'Arial Black','Arial',sans-serif" fontWeight="900" fontSize="26" fill="rgba(255,255,255,0.15)" fontStyle="italic" letterSpacing="-1" dx="0.5" dy="0.5">VISA</text>
    </svg>
  );
}

function MastercardLogo() {
  return (
    <svg viewBox="0 0 52 32" width="46" height="28">
      <circle cx="17" cy="16" r="14" fill="#EB001B" opacity="0.9"/>
      <circle cx="35" cy="16" r="14" fill="#F79E1B" opacity="0.9"/>
      <path d="M26 4.2a14 14 0 0 1 0 23.6 14 14 0 0 1 0-23.6z" fill="#FF5F00"/>
    </svg>
  );
}

function EncryptedBlock() {
  const [chars, setChars] = useState('▓▓▓▓');
  const ref = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const pool = '0123456789ABCDEF▓█▒░#*@$';
    let phase = 0;
    ref.current = setInterval(() => {
      if (phase < 8) {
        setChars(Array.from({ length: 4 }, () => pool[Math.floor(Math.random() * pool.length)]).join(''));
        phase++;
      } else {
        // Pause on encrypted state
        setChars('•  •  •  •'.slice(0, 4).replace(/ /g, ''));
        phase = 0;
        clearInterval(ref.current!);
        ref.current = setTimeout(() => {
          ref.current = setInterval(() => {
            if (phase < 8) {
              setChars(Array.from({ length: 4 }, () => pool[Math.floor(Math.random() * pool.length)]).join(''));
              phase++;
            }
          }, 90);
        }, 2200);
      }
    }, 90);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, []);

  return <span className="vc-enc-block">{chars}</span>;
}

function VisualCard({ card, onClick }: { card: Card; onClick: () => void }) {
  const cardRef  = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const grad = CARD_COLORS.find(c => c.key === card.color)?.css ?? CARD_COLORS[0].css;
  const isDigital = card.type === 'digital';

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (y - 0.5) * -22;
    const ry = (x - 0.5) * 22;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.045) translateZ(10px)`;
    el.style.boxShadow = `
      ${ry * -1.5}px ${rx * 1.5}px 50px rgba(0,0,0,.6),
      0 28px 70px rgba(0,0,0,.5),
      inset 0 1px 0 rgba(255,255,255,.14),
      inset 0 -1px 0 rgba(0,0,0,.2)
    `;
    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(ellipse at ${x * 100}% ${y * 100}%, rgba(255,255,255,.32) 0%, transparent 55%)`;
      glareRef.current.style.opacity = '1';
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transition = 'transform 0.6s cubic-bezier(.23,1,.32,1), box-shadow 0.6s cubic-bezier(.23,1,.32,1)';
    el.style.transform = '';
    el.style.boxShadow = '';
    setTimeout(() => { if (el) el.style.transition = ''; }, 600);
    if (glareRef.current) { glareRef.current.style.opacity = '0'; }
  }, []);

  const handleMouseEnter = useCallback(() => {
    const el = cardRef.current;
    if (el) el.style.transition = 'transform 0.06s linear, box-shadow 0.06s linear';
  }, []);

  const typeLabel = TYPE_LABEL[card.type] || card.type.toUpperCase();

  return (
    <div
      ref={cardRef}
      className="vc"
      style={{ background: grad }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onClick={onClick}
    >
      <div className="vc-shine" />
      <div ref={glareRef} className="vc-glare" />

      {/* Contactless icon — top right */}
      <div className="vc-contactless-pos">
        <ContactlessIcon />
      </div>

      {/* Top row: chip + bank */}
      <div className="vc-top">
        <div className="vc-chip-wrap">
          {!isDigital ? <ChipSVG /> : <div className="vc-digital-mark">📱</div>}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="vc-bank">{card.bank || '—'}</div>
          <div className="vc-type-label">{typeLabel}</div>
        </div>
      </div>

      {/* Card number row */}
      {!isDigital ? (
        <div className="vc-num">
          <EncryptedBlock />{' '}<EncryptedBlock />{' '}<EncryptedBlock />{' '}
          <span className="vc-num-last">{card.lastFour || '••••'}</span>
        </div>
      ) : (
        <div className="vc-num" style={{ opacity: .4, letterSpacing: 4 }}>— — — — — —</div>
      )}

      {/* Bottom row */}
      <div className="vc-bottom">
        <div>
          {card.showName !== false && (
            <>
              <div className="vc-label">TITULAR</div>
              <div className="vc-holder">{card.name.toUpperCase()}</div>
            </>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          {card.showBalance !== false && (
            <div style={{ textAlign: 'right' }}>
              <div className="vc-label">SALDO</div>
              <div className="vc-balance">${fCOP(card.balance)}</div>
            </div>
          )}
          {!isDigital && card.franchise === 'visa' && <VisaLogo />}
          {!isDigital && card.franchise === 'mastercard' && <MastercardLogo />}
        </div>
      </div>
    </div>
  );
}

export default function Tarjetas({ registros }: Props) {
  const { cards, addCard, updateCard, deleteCard, toast } = useStore();
  const [modalOpen,    setModalOpen]    = useState(false);
  const [editingCard,  setEditingCard]  = useState<Card | null>(null);
  const [confirmOpen,  setConfirmOpen]  = useState(false);
  const [confirmId,    setConfirmId]    = useState<number | null>(null);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);

  const linkedMap = useMemo(() => {
    const m: Record<number, Registro[]> = {};
    cards.forEach(c => { m[c.id] = []; });
    registros.forEach(r => { if (r.cardId && m[r.cardId]) m[r.cardId].push(r); });
    return m;
  }, [cards, registros]);

  async function handleSave(data: Omit<Card, 'id' | 'createdAt'>) {
    await addCard(data); toast(`Tarjeta agregada`);
  }
  async function handleUpdate(data: Card) {
    await updateCard(data); toast(`Tarjeta actualizada`);
  }
  async function handleDelete() {
    if (!confirmId) return;
    await deleteCard(confirmId);
    toast('Tarjeta eliminada', 'warn');
    setConfirmOpen(false); setConfirmId(null);
    if (selectedCard === confirmId) setSelectedCard(null);
  }

  const confirmName = confirmId ? cards.find(c => c.id === confirmId)?.name || '' : '';

  return (
    <div className="section active">
      <div className="sec-header">
        <h1 className="sec-title">Mis Tarjetas</h1>
        <button className="btn btn-primary" onClick={() => { setEditingCard(null); setModalOpen(true); }}>
          ➕ Nueva tarjeta
        </button>
      </div>

      {cards.length === 0 ? (
        <div className="card glass-hero">
          <div className="empty" style={{ padding: '56px 24px' }}>
            <div className="empty-ico">💳</div>
            <div className="empty-t">Sin tarjetas registradas</div>
            <div className="empty-s">Agrega tus tarjetas de crédito, débito o billeteras digitales</div>
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => { setEditingCard(null); setModalOpen(true); }}>
              ➕ Agregar primera tarjeta
            </button>
          </div>
        </div>
      ) : (
        <div className="cards-grid">
          {cards.map(card => {
            const tx = linkedMap[card.id] || [];
            const isSelected = selectedCard === card.id;
            return (
              <div key={card.id} className={`card-slot${isSelected ? ' selected' : ''}`}>
                <VisualCard card={card} onClick={() => setSelectedCard(isSelected ? null : card.id)} />

                <div className="card-info-row">
                  <div>
                    <div style={{ fontSize: '.85rem', fontWeight: 700, color: 'var(--t1)' }}>
                      {card.bank || card.name}
                    </div>
                    <div style={{ fontSize: '.75rem', color: 'var(--t3)', marginTop: 2 }}>
                      {TYPE_LABEL[card.type]}
                      {card.franchise && ` · ${card.franchise.toUpperCase()}`}
                      {card.lastFour && ` · ••••${card.lastFour}`}
                      {card.limit ? ` · Cupo $${fCOP(card.limit)}` : ''}
                      {tx.length > 0 ? ` · ${tx.length} pago${tx.length !== 1 ? 's' : ''} vinculado${tx.length !== 1 ? 's' : ''}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={() => { setEditingCard(card); setModalOpen(true); }} title="Editar">✏️</button>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={() => { setConfirmId(card.id); setConfirmOpen(true); }} title="Eliminar">🗑️</button>
                  </div>
                </div>

                {isSelected && (
                  <div className="card-tx-list">
                    <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--t3)', textTransform: 'uppercase', letterSpacing: '.8px', padding: '10px 16px 6px' }}>
                      Pagos vinculados {tx.length > 0 ? `(${tx.length})` : ''}
                    </div>
                    {tx.length === 0 ? (
                      <div style={{ padding: '10px 16px 16px', fontSize: '.82rem', color: 'var(--t3)', textAlign: 'center' }}>
                        Sin pagos vinculados. Asigna esta tarjeta al crear un gasto.
                      </div>
                    ) : (
                      <>
                        {tx.map(r => (
                          <div key={r.id} className="expense-item">
                            <div className="ei-icon">{getCatEmoji(r.category)}</div>
                            <div className="ei-info">
                              <div className="ei-name">{r.name}</div>
                              <div className="ei-meta">
                                <span className={`pill ${r.type}`}>{r.type}</span>
                                {r.date && <span>{fDate(r.date)}</span>}
                                {r.paid && <span style={{ color: 'var(--green)', fontSize: '.7rem', fontWeight: 700 }}>✓ Pagado</span>}
                              </div>
                            </div>
                            <div className={`ei-amount${r.type === 'ingreso' ? ' income' : ''}`}>
                              {r.type === 'ingreso' ? '+' : '−'}${fCOP(r.amount)}
                            </div>
                          </div>
                        ))}
                        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', color: 'var(--t2)' }}>
                          <span>Total cargado</span>
                          <strong style={{ color: 'var(--red)' }}>
                            −${fCOP(tx.filter(r => r.type !== 'ingreso').reduce((s, r) => s + r.amount, 0))}
                          </strong>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <CardModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} onUpdate={handleUpdate} editing={editingCard} />
      <ConfirmDialog
        open={confirmOpen}
        title={`¿Eliminar "${confirmName}"?`}
        message="La tarjeta será eliminada. Los pagos vinculados a ella no serán borrados."
        onConfirm={handleDelete}
        onCancel={() => { setConfirmOpen(false); setConfirmId(null); }}
      />
    </div>
  );
}
