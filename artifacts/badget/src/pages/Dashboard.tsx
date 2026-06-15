import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import type { Registro, Card } from '../lib/constants';
import { fCOP, monthlyCost, nowMonth, daysUntil, fDate, getCatEmoji } from '../lib/utils';
import ExpenseItem from '../components/ExpenseItem';

type Page = 'dashboard' | 'gastos' | 'presupuesto' | 'ingresos' | 'tarjetas';

interface Props {
  registros: Registro[];
  cards: Card[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onTogglePaid: (id: number) => void;
  onUnmarkPaid?: (id: number) => void;
  onSuspend?: (id: number) => void;
  onReactivate?: (id: number) => void;
  onNew: () => void;
  onNavigateTo?: (page: Page) => void;
  onHoverRecord?: (r: Registro | null) => void;
}

const COLORS = { fijo: '#34d399', variable: '#fbbf24', imprevisto: '#f87171', ingreso: '#4f8ef7' };

export default function Dashboard({
  registros, cards, onEdit, onDelete, onTogglePaid,
  onUnmarkPaid, onSuspend, onReactivate,
  onNew, onNavigateTo, onHoverRecord,
}: Props) {
  const fijoSum = useMemo(() => registros.filter(r => r.type === 'fijo').reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const varSum  = useMemo(() => registros.filter(r => r.type === 'variable').reduce((s, r) => s + monthlyCost(r), 0), [registros]);
  const ingSum  = useMemo(() => registros.filter(r => r.type === 'ingreso' && r.month === nowMonth).reduce((s, r) => s + r.amount, 0), [registros]);
  const balance = ingSum - (fijoSum + varSum);
  const total   = fijoSum + varSum;
  const pFijo   = total ? Math.round(fijoSum / total * 100) : 0;
  const pVar    = total ? Math.round(varSum / total * 100) : 0;
  const ingCount = registros.filter(r => r.type === 'ingreso' && r.month === nowMonth).length;

  const recientes = useMemo(() => [...registros].slice(0, 5), [registros]);

  const pendientes = useMemo(() => {
    return registros
      .filter(r => r.type !== 'ingreso' && !r.paid && !r.suspended && !r.noDate && r.date && daysUntil(r.date) <= 3)
      .map(r => ({ ...r, days: daysUntil(r.date) }))
      .sort((a, b) => a.days - b.days);
  }, [registros]);

  const overdueCount = pendientes.filter(r => r.days < 0).length;

  const proximos = useMemo(() =>
    registros
      .filter(r => (r.type === 'fijo' || r.type === 'variable') && !r.noDate && r.date && !r.paid && !r.suspended)
      .map(r => ({ ...r, days: daysUntil(r.date) }))
      .sort((a, b) => a.days - b.days)
      .slice(0, 6),
    [registros]);

  const pieData = [
    { name: 'Fijos',     value: Math.round(fijoSum), color: COLORS.fijo },
    { name: 'Variables', value: Math.round(varSum),  color: COLORS.variable },
  ].filter(d => d.value > 0);

  const catData = useMemo(() => {
    const map: Record<string, number> = {};
    registros.filter(r => r.type !== 'ingreso' && r.category).forEach(r => {
      map[r.category!] = (map[r.category!] || 0) + monthlyCost(r);
    });
    return Object.entries(map)
      .map(([cat, val]) => ({ cat: cat.split(' ').slice(0, 2).join(' '), val: Math.round(val) }))
      .sort((a, b) => b.val - a.val).slice(0, 6);
  }, [registros]);

  return (
    <div className="section active" id="sec-dashboard">

      {overdueCount > 0 && (
        <div
          className="alert-banner"
          style={{ cursor: onNavigateTo ? 'pointer' : 'default' }}
          onClick={() => onNavigateTo?.('gastos')}
          title="Ver en Mis Gastos"
        >
          <span className="alert-ico">⏰</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '.9rem' }}>
              {overdueCount === 1 ? '1 pago vencido sin marcar' : `${overdueCount} pagos vencidos sin marcar`}
            </div>
            <div style={{ fontSize: '.78rem', color: 'var(--t2)', marginTop: 2 }}>
              {pendientes.filter(r => r.days < 0).map(r => r.name).join(', ')}
            </div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: '.75rem', color: 'var(--red)', fontWeight: 700 }}>
            {onNavigateTo ? 'Ver → ' : '↓ ver abajo'}
          </div>
        </div>
      )}

      {/* Stat cards — clickable */}
      <div className="stats-row">
        <button className="stat c-blue stat-clickable" onClick={() => onNavigateTo?.('gastos')} title="Ver gastos fijos">
          <div className="stat-label">Gastos fijos/mes</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(fijoSum)}</div>
          <div className="stat-sub">Pagos obligatorios recurrentes</div>
          {onNavigateTo && <div className="stat-nav-hint">Ver detalles →</div>}
        </button>
        <button className="stat c-amber stat-clickable" onClick={() => onNavigateTo?.('gastos')} title="Ver gastos variables">
          <div className="stat-label">Variables/mes</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(varSum)}</div>
          <div className="stat-sub">Estimado de gastos flexibles</div>
          {onNavigateTo && <div className="stat-nav-hint">Ver detalles →</div>}
        </button>
        <button className="stat c-green stat-clickable" onClick={() => onNavigateTo?.('ingresos')} title="Ver ingresos">
          <div className="stat-label">Ingresos este mes</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(ingSum)}</div>
          <div className="stat-sub">{ingCount} {ingCount === 1 ? 'fuente' : 'fuentes'}</div>
          {onNavigateTo && <div className="stat-nav-hint">Ver detalles →</div>}
        </button>
        <button className="stat c-violet stat-clickable" onClick={() => onNavigateTo?.('gastos')} title="Ver resumen">
          <div className="stat-label">Balance proyectado</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(Math.abs(balance))}</div>
          <div className="stat-sub" style={{ color: balance >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {balance >= 0 ? 'Proyección positiva ✅' : 'Gastos > Ingresos ⚠️'}
          </div>
          {onNavigateTo && <div className="stat-nav-hint">Ver detalles →</div>}
        </button>
      </div>

      {/* Charts row */}
      <div className="g2 mb22">
        <div className="card">
          <div className="card-head"><span className="card-title">🎯 Distribución mensual</span></div>
          <div className="card-body">
            {!total ? (
              <div className="empty">
                <div className="empty-ico">📊</div>
                <div className="empty-t">Sin datos aún</div>
                <div className="empty-s">Agrega tus pagos para ver la distribución</div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <ResponsiveContainer width={140} height={140}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={3} dataKey="value">
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="none" />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => `$${fCOP(v)}`} contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--line2)', borderRadius: 10, color: 'var(--t1)', fontSize: '0.8rem' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  <div className="progress-wrap">
                    <div className="progress-header">
                      <span className="progress-label">🟢 Fijos</span>
                      <span className="progress-amounts">${fCOP(fijoSum)} · {pFijo}%</span>
                    </div>
                    <div className="progress-bar"><div className="progress-fill pf-green" style={{ width: `${pFijo}%` }} /></div>
                  </div>
                  <div className="progress-wrap">
                    <div className="progress-header">
                      <span className="progress-label">🟡 Variables</span>
                      <span className="progress-amounts">${fCOP(varSum)} · {pVar}%</span>
                    </div>
                    <div className="progress-bar"><div className="progress-fill pf-amber" style={{ width: `${pVar}%` }} /></div>
                  </div>
                  <div style={{ fontSize: '.82rem', color: 'var(--t2)', marginTop: 8 }}>
                    Total mensual: <strong style={{ color: 'var(--t1)' }}>${fCOP(total)}</strong>
                  </div>
                  {ingSum > 0 && (
                    <div style={{ fontSize: '.8rem', color: balance >= 0 ? 'var(--green)' : 'var(--red)', marginTop: 4 }}>
                      {balance >= 0 ? `Te quedaría $${fCOP(balance)}` : `⚠️ Gastas $${fCOP(Math.abs(balance))} más de tus ingresos`}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><span className="card-title">🕐 Últimos registros</span></div>
          <div className="card-body p0">
            {recientes.length === 0 ? (
              <div className="empty">
                <div className="empty-ico">📭</div>
                <div className="empty-t">Sin registros aún</div>
                <div className="empty-s">Agrega tu primer pago</div>
              </div>
            ) : recientes.map(r => (
              <ExpenseItem
                key={r.id} r={r} onEdit={onEdit} onDelete={onDelete}
                cards={cards} compact onHover={onHoverRecord}
              />
            ))}
          </div>
        </div>
      </div>

      {catData.length > 0 && (
        <div className="card mb16">
          <div className="card-head"><span className="card-title">📊 Gasto mensual por categoría</span></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={catData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                <XAxis dataKey="cat" tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={v => `$${(v/1000).toFixed(0)}k`} tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} width={52} />
                <Tooltip formatter={(v: number) => [`$${fCOP(v)}`, 'Mensual']} contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--line2)', borderRadius: 10, color: 'var(--t1)', fontSize: '0.8rem' }} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
                <Bar dataKey="val" radius={[6,6,0,0]} fill="url(#barGrad)" />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f8ef7" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Upcoming payments */}
      <div className="card mb16">
        <div className="card-head">
          <span className="card-title">⏰ Próximos pagos obligatorios</span>
          <button className="btn btn-primary btn-sm" onClick={onNew}>➕ Agregar</button>
        </div>
        <div className="card-body p0">
          {proximos.length === 0 ? (
            <div className="empty">
              <div className="empty-ico">📅</div>
              <div className="empty-t">Sin pagos próximos pendientes</div>
              <div className="empty-s">Agrega pagos fijos con fecha para verlos aquí</div>
            </div>
          ) : proximos.map(r => {
            const d = r.days;
            const color = d < 0 ? 'var(--red)' : d === 0 ? 'var(--amber)' : d <= 3 ? 'var(--amber)' : 'var(--t2)';
            const label = d < 0 ? `Vencido hace ${Math.abs(d)}d` : d === 0 ? 'Hoy' : `En ${d}d`;
            const linkedCard = cards.find(c => c.id === r.cardId);
            return (
              <div
                key={r.id}
                className={`expense-item${d < 0 ? ' ei-overdue' : ''}`}
                style={{ cursor: onNavigateTo ? 'pointer' : 'default' }}
                onMouseEnter={() => onHoverRecord?.(r)}
                onMouseLeave={() => onHoverRecord?.(null)}
                onClick={() => d < 0 && onNavigateTo?.('gastos')}
              >
                <button
                  className={`paid-toggle${r.paid ? ' is-paid' : ''}${d < 0 ? ' is-overdue' : ''}`}
                  onClick={e => { e.stopPropagation(); onTogglePaid(r.id); }}
                  title="Marcar como pagado"
                >
                  {r.paid ? '✓' : (d < 0 ? '!' : '○')}
                </button>
                <div className="ei-icon">{getCatEmoji(r.category)}</div>
                <div className="ei-info">
                  <div className="ei-name">{r.name}</div>
                  <div className="ei-meta">
                    <span className={`pill ${r.type}`}>{r.type === 'fijo' ? 'Fijo' : 'Variable'}</span>
                    <span>{fDate(r.date)}</span>
                    {linkedCard && (
                      <span style={{ background: 'rgba(79,142,247,.12)', color: 'var(--blue)', padding: '1px 7px', borderRadius: 20, fontSize: '.68rem', fontWeight: 700 }}>
                        💳 {linkedCard.name}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                  <div className="ei-amount">${fCOP(r.amount)}</div>
                  <div style={{ fontSize: '.75rem', fontWeight: 600, color }}>{label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
