type Page = 'dashboard' | 'gastos' | 'presupuesto' | 'ingresos';

interface Props {
  page: Page;
  onPage: (p: Page) => void;
  onNew: () => void;
  count: number;
}

export default function Sidebar({ page, onPage, onNew, count }: Props) {
  const nav = (p: Page, icon: string, label: string, badge?: number) => (
    <button
      className={`nav-btn ${page === p ? 'active' : ''}`}
      onClick={() => onPage(p)}
    >
      <span className="ni">{icon}</span>
      <span>{label}</span>
      {badge !== undefined && <span className="nav-badge">{badge}</span>}
    </button>
  );

  return (
    <nav className="sidebar">
      <div className="sb-logo">
        <div className="sb-logo-mark">💳</div>
        <span className="sb-logo-text">Badget</span>
      </div>

      <div className="sb-nav">
        <div className="sb-section-label">Principal</div>
        {nav('dashboard', '📊', 'Dashboard')}
        {nav('gastos', '📋', 'Mis Gastos', count)}

        <div className="sb-section-label">Registrar</div>
        <button className="nav-btn" onClick={onNew}>
          <span className="ni">➕</span>
          <span>Nuevo registro</span>
        </button>

        <div className="sb-section-label">Análisis</div>
        {nav('presupuesto', '📈', 'Presupuesto')}
        {nav('ingresos', '💰', 'Ingresos')}

        <div className="sb-section-label">Próximamente</div>
        <button className="nav-btn" style={{ opacity: 0.4, cursor: 'default' }}>
          <span className="ni">🏦</span><span>Tarjetas</span>
        </button>
        <button className="nav-btn" style={{ opacity: 0.4, cursor: 'default' }}>
          <span className="ni">⚡</span><span>Imprevistos</span>
        </button>
      </div>

      <div className="sb-footer">
        <div className="user-chip">
          <div className="user-av">👤</div>
          <div>
            <div className="user-name">Mi cuenta</div>
            <div className="user-sub">Medellín, CO</div>
          </div>
        </div>
      </div>
    </nav>
  );
}
