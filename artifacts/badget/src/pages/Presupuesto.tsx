import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import type { Registro } from '../lib/constants';
import { fCOP, monthlyCost, getCatEmoji } from '../lib/utils';

interface Props { registros: Registro[]; }

export default function Presupuesto({ registros }: Props) {
  const [catFilter, setCatFilter] = useState<string>('todos');

  const expenses = useMemo(() => registros.filter(r => r.type !== 'ingreso'), [registros]);
  const fijoList  = useMemo(() => expenses.filter(r => r.type === 'fijo'), [expenses]);
  const varList   = useMemo(() => expenses.filter(r => r.type === 'variable'), [expenses]);

  const fijoSum = useMemo(() => fijoList.reduce((s, r) => s + monthlyCost(r), 0), [fijoList]);
  const varSum  = useMemo(() => varList.reduce((s, r) => s + monthlyCost(r), 0), [varList]);
  const total   = fijoSum + varSum;

  /* unique categories */
  const categories = useMemo(() => {
    const set = new Set<string>();
    expenses.forEach(r => { if (r.category) set.add(r.category); });
    return Array.from(set).sort();
  }, [expenses]);

  /* filtered lists */
  const filteredFijo = useMemo(() =>
    catFilter === 'todos' ? fijoList : fijoList.filter(r => r.category === catFilter),
    [fijoList, catFilter]
  );
  const filteredVar = useMemo(() =>
    catFilter === 'todos' ? varList : varList.filter(r => r.category === catFilter),
    [varList, catFilter]
  );

  const monthlyData = useMemo(() => {
    const catMap: Record<string, { fijo: number; variable: number }> = {};
    fijoList.forEach(r => {
      if (!r.category) return;
      const k = r.category;
      if (!catMap[k]) catMap[k] = { fijo: 0, variable: 0 };
      catMap[k].fijo += monthlyCost(r);
    });
    varList.forEach(r => {
      if (!r.category) return;
      const k = r.category;
      if (!catMap[k]) catMap[k] = { fijo: 0, variable: 0 };
      catMap[k].variable += monthlyCost(r);
    });
    return Object.entries(catMap).map(([cat, vals]) => ({
      cat: cat.split(' ').slice(0, 2).join(' '),
      fijo: Math.round(vals.fijo),
      variable: Math.round(vals.variable),
      total: Math.round(vals.fijo + vals.variable),
    })).sort((a, b) => b.total - a.total).slice(0, 8);
  }, [fijoList, varList]);

  const radarData = useMemo(() =>
    monthlyData.slice(0, 6).map(d => ({ subject: d.cat, A: d.total })),
    [monthlyData]
  );

  function ProgressItem({ r }: { r: Registro }) {
    const mc = monthlyCost(r);
    const pct = total ? Math.round(mc / total * 100) : 0;
    const gradClass = r.type === 'fijo' ? 'pf-green' : 'pf-amber';
    return (
      <div className="progress-wrap">
        <div className="progress-header">
          <span className="progress-label">
            <span style={{ marginRight: 6 }}>{getCatEmoji(r.category)}</span>
            {r.name}
            {r.paid && <span style={{ marginLeft: 6, fontSize: '.68rem', color: 'var(--green)' }}>✅</span>}
          </span>
          <span className="progress-amounts">${fCOP(mc)}/mes · {pct}%</span>
        </div>
        <div className="progress-bar">
          <div className={`progress-fill ${gradClass}`} style={{ width: `${Math.min(pct * 3, 100)}%` }} />
        </div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="section active">
        <div className="sec-header"><h1 className="sec-title">Presupuesto del Mes</h1></div>
        <div className="card">
          <div className="empty"><div className="empty-ico">📈</div>
            <div className="empty-t">Sin gastos registrados</div>
            <div className="empty-s">Agrega gastos para ver tu presupuesto</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section active">
      <div className="sec-header"><h1 className="sec-title">Presupuesto del Mes</h1></div>

      {/* Stats */}
      <div className="stats-row mb22">
        <div className="stat c-blue">
          <div className="stat-label">Total mensual</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(total)}</div>
          <div className="stat-sub">Fijos + Variables</div>
        </div>
        <div className="stat c-green">
          <div className="stat-label">Gastos fijos</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(fijoSum)}</div>
          <div className="stat-sub">{fijoList.length} conceptos · {total ? Math.round(fijoSum / total * 100) : 0}%</div>
        </div>
        <div className="stat c-amber">
          <div className="stat-label">Gastos variables</div>
          <div className="stat-value"><span className="currency">$</span>{fCOP(varSum)}</div>
          <div className="stat-sub">{varList.length} conceptos · {total ? Math.round(varSum / total * 100) : 0}%</div>
        </div>
      </div>

      {/* Charts */}
      <div className="g2 mb22">
        {monthlyData.length > 0 && (
          <div className="card">
            <div className="card-head"><span className="card-title">📊 Fijos vs Variables por categoría</span></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthlyData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                  <XAxis dataKey="cat" tick={{ fill: 'var(--t3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={v => `$${(v/1000).toFixed(0)}k`} tick={{ fill: 'var(--t3)', fontSize: 10 }} axisLine={false} tickLine={false} width={48} />
                  <Tooltip formatter={(v: number, name: string) => [`$${fCOP(v)}`, name === 'fijo' ? '🟢 Fijo' : '🟡 Variable']} contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--line2)', borderRadius: 10, color: 'var(--t1)', fontSize: '0.8rem' }} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
                  <Bar dataKey="fijo" stackId="a" fill="#34d399" />
                  <Bar dataKey="variable" stackId="a" fill="#fbbf24" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
        {radarData.length >= 3 && (
          <div className="card">
            <div className="card-head"><span className="card-title">🕸️ Radar de categorías</span></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,.08)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--t3)', fontSize: 10 }} />
                  <PolarRadiusAxis tick={{ fill: 'var(--t3)', fontSize: 9 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                  <Radar name="Total" dataKey="A" stroke="#4f8ef7" fill="#4f8ef7" fillOpacity={0.18} />
                  <Tooltip formatter={(v: number) => [`$${fCOP(v)}`, 'Mensual']} contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--line2)', borderRadius: 10, color: 'var(--t1)', fontSize: '0.8rem' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Category filter */}
      {categories.length > 1 && (
        <div className="filter-tabs mb16">
          <button className={`ftab ${catFilter === 'todos' ? 'active' : ''}`} onClick={() => setCatFilter('todos')}>
            Todas las categorías
          </button>
          {categories.map(cat => (
            <button key={cat} className={`ftab ${catFilter === cat ? 'active' : ''}`} onClick={() => setCatFilter(cat)}>
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Breakdown fijos */}
      {filteredFijo.length > 0 && (
        <div className="card mb16">
          <div className="card-head"><span className="card-title">🟢 Gastos fijos</span>
            <span style={{ fontSize: '.8rem', color: 'var(--t3)' }}>{filteredFijo.length} conceptos</span>
          </div>
          <div className="card-body">
            {filteredFijo.map(r => <ProgressItem key={r.id} r={r} />)}
          </div>
        </div>
      )}

      {/* Breakdown variables */}
      {filteredVar.length > 0 && (
        <div className="card mb16">
          <div className="card-head"><span className="card-title">🟡 Gastos variables</span>
            <span style={{ fontSize: '.8rem', color: 'var(--t3)' }}>{filteredVar.length} conceptos</span>
          </div>
          <div className="card-body">
            {filteredVar.map(r => <ProgressItem key={r.id} r={r} />)}
          </div>
        </div>
      )}

      {filteredFijo.length === 0 && filteredVar.length === 0 && catFilter !== 'todos' && (
        <div className="card">
          <div className="empty">
            <div className="empty-ico">🔍</div>
            <div className="empty-t">Sin gastos en esta categoría</div>
          </div>
        </div>
      )}
    </div>
  );
}
