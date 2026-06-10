type Page = 'dashboard' | 'gastos' | 'presupuesto' | 'ingresos' | 'tarjetas';

interface Props {
  page: Page;
  onPage: (p: Page) => void;
  onNew: () => void;
  count: number;
  pendingCount: number;
}

export default function Sidebar({ page, onPage, onNew, count, pendingCount }: Props) {
  const nav = (p: Page, icon: string, label: string, badge?: number, badgeColor?: string) => (
    <button className={`nav-btn ${page === p ? 'active' : ''}`} onClick={() => onPage(p)}>
      <span className="ni">{icon}</span>
      <span>{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="nav-badge" style={badgeColor ? { background: badgeColor } : undefined}>{badge}</span>
      )}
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
        {nav('dashboard', '📊', 'Dashboard', pendingCount > 0 ? pendingCount : undefined, '#f87171')}
        {nav('gastos', '📋', 'Mis Gastos', count)}

        <div className="sb-section-label">Registrar</div>
        <button className="nav-btn" onClick={onNew}>
          <span className="ni">➕</span>
          <span>Nuevo registro</span>
        </button>

        <div className="sb-section-label">Análisis</div>
        {nav('presupuesto', '📈', 'Presupuesto')}
        {nav('ingresos', '💰', 'Ingresos')}

        <div className="sb-section-label">Finanzas</div>
        {nav('tarjetas', '🏦', 'Tarjetas')}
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
