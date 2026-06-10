import { useState, useMemo, useRef, useCallback } from 'react';
import { CARD_COLORS, type Card, type Registro } from '../lib/constants';
import { fCOP, getCatEmoji, fDate } from '../lib/utils';
import CardModal from '../components/CardModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useStore } from '../lib/store';

interface Props {
  registros: Registro[];
}

const TYPE_LABEL: Record<string, string> = {
  credito: '💳 Crédito', debito: '💸 Débito',
  digital: '📱 Digital', efectivo: '💰 Efectivo',
};

function VisualCard({ card, onClick }: { card: Card; onClick: () => void }) {
  const cardRef  = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const grad = CARD_COLORS.find(c => c.key === card.color)?.css ?? CARD_COLORS[0].css;

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (y - 0.5) * -16;
    const ry = (x - 0.5) * 16;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.04)`;
    el.style.boxShadow = `
      ${ry * -1.2}px ${rx * 1.2}px 40px rgba(0,0,0,.55),
      0 24px 60px rgba(0,0,0,.45),
      inset 0 1px 0 rgba(255,255,255,.12)
    `;
    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(ellipse at ${x * 100}% ${y * 100}%, rgba(255,255,255,.26) 0%, transparent 55%)`;
      glareRef.current.style.opacity = '1';
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
    el.style.boxShadow = '';
    el.style.transition = 'transform 0.5s cubic-bezier(.23,1,.32,1), box-shadow 0.5s cubic-bezier(.23,1,.32,1)';
    setTimeout(() => { if (el) el.style.transition = ''; }, 500);
    if (glareRef.current) { glareRef.current.style.opacity = '0'; }
  }, []);

  const handleMouseEnter = useCallback(() => {
    const el = cardRef.current;
    if (el) el.style.transition = 'transform 0.08s linear, box-shadow 0.08s linear';
  }, []);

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
      <div className="vc-contactless">◎</div>
      <div className="vc-top">
        <div className="vc-chip-wrap"><div className="vc-chip" /></div>
        <div className="vc-bank">{card.bank || '—'}</div>
      </div>
      <div className="vc-num">
        •••• &nbsp; •••• &nbsp; •••• &nbsp; {card.lastFour || '••••'}
      </div>
      <div className="vc-bottom">
        <div>
          <div className="vc-label">TITULAR</div>
          <div className="vc-holder">{card.name.toUpperCase()}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="vc-label">SALDO</div>
          <div className="vc-balance">${fCOP(card.balance)}</div>
        </div>
      </div>
      <div className="vc-type">{TYPE_LABEL[card.type]}</div>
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

  const totalBalance = useMemo(() => cards.reduce((s, c) => s + c.balance, 0), [cards]);
  const totalLimit   = useMemo(() => cards.filter(c => c.type === 'credito').reduce((s, c) => s + (c.limit || 0), 0), [cards]);

  const linkedMap = useMemo(() => {
    const m: Record<number, Registro[]> = {};
    cards.forEach(c => { m[c.id] = []; });
    registros.forEach(r => { if (r.cardId && m[r.cardId]) m[r.cardId].push(r); });
    return m;
  }, [cards, registros]);

  async function handleSave(data: Omit<Card, 'id' | 'createdAt'>) {
    await addCard(data); toast(`Tarjeta "${data.name}" agregada`);
  }
  async function handleUpdate(data: Card) {
    await updateCard(data); toast(`Tarjeta "${data.name}" actualizada`);
  }
  async function handleDelete() {
    if (!confirmId) return;
    await deleteCard(confirmId);
    toast('Tarjeta eliminada', 'warn');
    setConfirmOpen(false); setConfirmId(null);
    if (selectedCard === confirmId) setSelectedCard(null);
  }

  const confirmName = confirmId ? cards.find(c => c.id === confirmId)?.name || '' : '';
  const focusedTx   = selectedCard ? (linkedMap[selectedCard] || []) : [];

  return (
    <div className="section active">
      <div className="sec-header">
        <h1 className="sec-title">Mis Tarjetas</h1>
        <button className="btn btn-primary" onClick={() => { setEditingCard(null); setModalOpen(true); }}>
          ➕ Nueva tarjeta
        </button>
      </div>

      {cards.length > 0 && (
        <div className="stats-row mb22">
          <div className="stat c-green">
            <div className="stat-label">Saldo total disponible</div>
            <div className="stat-value"><span className="currency">$</span>{fCOP(totalBalance)}</div>
            <div className="stat-sub">{cards.length} {cards.length === 1 ? 'tarjeta' : 'tarjetas'}</div>
          </div>
          {totalLimit > 0 && (
            <div className="stat c-blue">
              <div className="stat-label">Cupo total crédito</div>
              <div className="stat-value"><span className="currency">$</span>{fCOP(totalLimit)}</div>
              <div className="stat-sub">{cards.filter(c => c.type === 'credito').length} tarjeta(s)</div>
            </div>
          )}
          <div className="stat c-violet">
            <div className="stat-label">Pagos vinculados</div>
            <div className="stat-value">{registros.filter(r => r.cardId).length}</div>
            <div className="stat-sub">registros con tarjeta asignada</div>
          </div>
        </div>
      )}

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
                    <div style={{ fontSize: '.85rem', fontWeight: 700, color: 'var(--t1)' }}>{card.name}</div>
                    <div style={{ fontSize: '.75rem', color: 'var(--t3)', marginTop: 2 }}>
                      {TYPE_LABEL[card.type]}
                      {card.limit ? ` · Cupo $${fCOP(card.limit)}` : ''}
                      {tx.length > 0 ? ` · ${tx.length} pagos vinculados` : ''}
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
                                {r.paid && <span style={{ color: 'var(--green)', fontSize: '.7rem', fontWeight: 700 }}>✅ Pagado</span>}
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
