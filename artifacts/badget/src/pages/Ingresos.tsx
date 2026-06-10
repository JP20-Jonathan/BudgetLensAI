import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Registro } from '../lib/constants';
import { fCOP, nowMonth, fDate, getCatEmoji } from '../lib/utils';

interface Props {
  registros: Registro[];
  onNew: (type: 'ingreso') => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function Ingresos({ registros, onNew, onEdit, onDelete }: Props) {
  const ingresos = useMemo(() => registros.filter(r => r.type === 'ingreso'), [registros]);
  const thisMoth = useMemo(() => ingresos.filter(r => r.month === nowMonth), [ingresos]);
  const totalMes = useMemo(() => thisMoth.reduce((s, r) => s + r.amount, 0), [thisMoth]);
  const totalAll = useMemo(() => ingresos.reduce((s, r) => s + r.amount, 0), [ingresos]);

  const chartData = useMemo(() => {
    const byMonth: Record<string, number> = {};
    ingresos.forEach(r => {
      byMonth[r.month] = (byMonth[r.month] || 0) + r.amount;
    });
    return Object.entries(byMonth)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, total]) => ({ month: month.slice(5), total: Math.round(total) }));
  }, [ingresos]);

  return (
    <div className="section active">
      <div className="sec-header">
        <h1 className="sec-title">Ingresos</h1>
        <button className="btn btn-primary" onClick={() => onNew('ingreso')}>➕ Registrar ingreso</button>
      </div>

      <div className="stats-row mb22">
        <div className="stat c-green">
          <div className="stat-label">Este mes</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(totalMes)}</div>
          <div className="stat-sub">{thisMoth.length} {thisMoth.length === 1 ? 'fuente' : 'fuentes'}</div>
        </div>
        <div className="stat c-blue">
          <div className="stat-label">Total histórico</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(totalAll)}</div>
          <div className="stat-sub">{ingresos.length} registros</div>
        </div>
        <div className="stat c-violet">
          <div className="stat-label">Promedio mensual</div>
          <div className="stat-value">
            <span className="currency">$</span>
            {chartData.length ? fCOP(chartData.reduce((s, d) => s + d.total, 0) / chartData.length) : '0'}
          </div>
          <div className="stat-sub">Últimos {chartData.length} meses</div>
        </div>
      </div>

      {chartData.length >= 2 && (
        <div className="card mb22">
          <div className="card-head"><span className="card-title">📈 Evolución de ingresos</span></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                <defs>
                  <linearGradient id="ingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} width={52} />
                <Tooltip formatter={(v: number) => [`$${fCOP(v)}`, 'Ingresos']} contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--line2)', borderRadius: 10, color: 'var(--t1)', fontSize: '0.8rem' }} />
                <Area type="monotone" dataKey="total" stroke="#34d399" strokeWidth={2} fill="url(#ingGrad)" dot={{ fill: '#34d399', r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body p0">
          {ingresos.length === 0 ? (
            <div className="empty">
              <div className="empty-ico">💰</div>
              <div className="empty-t">Sin ingresos registrados</div>
              <div className="empty-s">Registra tus fuentes de ingreso</div>
            </div>
          ) : ingresos.map(r => (
            <div key={r.id} className="expense-item">
              <div className="ei-icon" style={{ background: 'rgba(52,211,153,.1)' }}>{getCatEmoji(r.category)}</div>
              <div className="ei-info">
                <div className="ei-name">{r.name}</div>
                <div className="ei-meta">
                  <span className="pill ingreso">Ingreso</span>
                  {r.date && <span>{fDate(r.date)}</span>}
                  {r.description && <span>{r.description}</span>}
                </div>
              </div>
              <div className="ei-amount income">+${fCOP(r.amount)}</div>
              <div className="ei-actions">
                <button className="btn btn-ghost btn-sm btn-icon" onClick={() => onEdit(r.id)}>✏️</button>
                <button className="btn btn-danger btn-sm btn-icon" onClick={() => onDelete(r.id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
