import { useMemo } from 'react';
import type { Registro, Card } from '../lib/constants';
import { fCOP, monthlyCost, nowMonth, daysUntil, fDate, getCatEmoji } from '../lib/utils';

interface Props {
  registros: Registro[];
  cards: Card[];
  hoveredRecord: Registro | null;
}

function HealthRing({ pct, color }: { pct: number; color: string }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = circ * Math.min(1, pct / 100);
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="6"/>
      <circle
        cx="36" cy="36" r={r} fill="none"
        stroke={color} strokeWidth="6"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
        style={{ transition: 'stroke-dasharray .6s ease' }}
      />
      <text x="36" y="40" textAnchor="middle" fill={color} fontSize="13" fontWeight="700">{pct}%</text>
    </svg>
  );
}

export default function ContextPanel({ registros, cards, hoveredRecord }: Props) {
  const fijoSum = useMemo(() => registros.filter(r => r.type === 'fijo' && !r.suspended).reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const varSum  = useMemo(() => registros.filter(r => r.type === 'variable' && !r.suspended).reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const ingSum  = useMemo(() => registros.filter(r => r.type === 'ingreso' && r.month === nowMonth).reduce((s, r) => s + r.amount, 0), [registros]);
  const totalGastos = fijoSum + varSum;
  const balance = ingSum - totalGastos;
  const healthPct = ingSum > 0 ? Math.round(Math.max(0, Math.min(100, (balance / ingSum) * 100))) : 0;
  const healthColor = healthPct > 30 ? 'var(--green)' : healthPct > 10 ? 'var(--amber)' : 'var(--red)';

  const paidThisMonth = registros.filter(r => r.month === nowMonth && r.paid && r.type !== 'ingreso');
  const pendingThisMonth = registros.filter(r => r.month === nowMonth && !r.paid && !r.suspended && r.type !== 'ingreso');
  const paidPct = (paidThisMonth.length + pendingThisMonth.length) > 0
    ? Math.round(paidThisMonth.length / (paidThisMonth.length + pendingThisMonth.length) * 100)
    : 0;

  const proximos = useMemo(() =>
    registros
      .filter(r => (r.type === 'fijo' || r.type === 'variable') && !r.noDate && r.date && !r.paid && !r.suspended)
      .map(r => ({ ...r, days: daysUntil(r.date) }))
      .sort((a, b) => a.days - b.days)
      .slice(0, 4),
    [registros]);

  const linkedCard = hoveredRecord?.cardId ? cards.find(c => c.id === hoveredRecord.cardId) : null;

  return (
    <aside className="context-panel">
      <div className="cp-scroll">

        {/* Hovering a record — show details */}
        {hoveredRecord ? (
          <div className="cp-hover-card">
            <div className="cp-section-title">📌 Detalle</div>
            <div className="cp-hover-icon">{getCatEmoji(hoveredRecord.category)}</div>
            <div className="cp-hover-name">{hoveredRecord.name}</div>
            <div className="cp-hover-amount" style={{ color: hoveredRecord.type === 'ingreso' ? 'var(--green)' : 'var(--t1)' }}>
              {hoveredRecord.type === 'ingreso' ? '+' : '−'}${fCOP(hoveredRecord.amount)}
            </div>
            {hoveredRecord.date && !hoveredRecord.noDate && (
              <div className="cp-hover-meta">📅 {fDate(hoveredRecord.date)}</div>
            )}
            {hoveredRecord.paymentMethod && (
              <div className="cp-hover-meta">{hoveredRecord.paymentMethod}</div>
            )}
            {linkedCard && (
              <div className="cp-hover-meta">💳 {linkedCard.name}{linkedCard.lastFour ? ` ••••${linkedCard.lastFour}` : ''}</div>
            )}
            {hoveredRecord.paid && hoveredRecord.paidAt && (
              <div className="cp-hover-paid">✓ Pagado</div>
            )}
            {hoveredRecord.description && (
              <div className="cp-hover-desc">"{hoveredRecord.description}"</div>
            )}
          </div>
        ) : (
          <>
            {/* Financial health */}
            <div className="cp-section-title">💡 Salud financiera</div>
            <div className="cp-health-row">
              <HealthRing pct={healthPct} color={healthColor} />
              <div>
                <div className="cp-health-label">Balance disponible</div>
                <div className="cp-health-value" style={{ color: balance >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {balance >= 0 ? '+' : '−'}${fCOP(Math.abs(balance))}
                </div>
              </div>
            </div>

            {/* Pagos este mes */}
            <div className="cp-paid-progress">
              <div className="cp-paid-header">
                <span>Pagos este mes</span>
                <span style={{ color: 'var(--green)' }}>{paidThisMonth.length}/{paidThisMonth.length + pendingThisMonth.length}</span>
              </div>
              <div className="progress-bar" style={{ height: 5 }}>
                <div className="progress-fill pf-green" style={{ width: `${paidPct}%` }} />
              </div>
            </div>

            {/* Stats mini */}
            <div className="cp-mini-stats">
              <div className="cp-mini-stat">
                <span className="cp-mini-label">Ingresos</span>
                <span className="cp-mini-val" style={{ color: 'var(--green)' }}>${fCOP(ingSum)}</span>
              </div>
              <div className="cp-mini-stat">
                <span className="cp-mini-label">Gastos</span>
                <span className="cp-mini-val" style={{ color: 'var(--red)' }}>${fCOP(totalGastos)}</span>
              </div>
            </div>

            {/* Próximos pagos */}
            {proximos.length > 0 && (
              <>
                <div className="cp-section-title" style={{ marginTop: 18 }}>⏰ Próximos vencimientos</div>
                {proximos.map(r => {
                  const d = r.days;
                  const color = d < 0 ? 'var(--red)' : d <= 3 ? 'var(--amber)' : d <= 7 ? 'var(--amber)' : 'var(--t3)';
                  const label = d < 0 ? `${Math.abs(d)}d vencido` : d === 0 ? 'Hoy' : `${d}d`;
                  return (
                    <div key={r.id} className="cp-upcoming-item">
                      <div className="cp-upcoming-icon">{getCatEmoji(r.category)}</div>
                      <div className="cp-upcoming-info">
                        <div className="cp-upcoming-name">{r.name}</div>
                        <div className="cp-upcoming-date" style={{ color }}>{fDate(r.date)} · {label}</div>
                      </div>
                      <div className="cp-upcoming-amt">${fCOP(r.amount)}</div>
                    </div>
                  );
                })}
              </>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
