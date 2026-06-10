import { useState, useCallback, useRef } from 'react';
import { StoreProvider, useStore } from './lib/store';
import type { Registro, RecordType } from './lib/constants';
import BgCanvas from './components/BgCanvas';
import Sidebar from './components/Sidebar';
import AddModal from './components/AddModal';
import ConfirmDialog from './components/ConfirmDialog';
import Dashboard from './pages/Dashboard';
import Gastos from './pages/Gastos';
import Presupuesto from './pages/Presupuesto';
import Ingresos from './pages/Ingresos';
import Tarjetas from './pages/Tarjetas';
import { daysUntil } from './lib/utils';

type Page = 'dashboard' | 'gastos' | 'presupuesto' | 'ingresos' | 'tarjetas';

const PAGE_TITLES: Record<Page, string> = {
  dashboard:  'Dashboard',
  gastos:     'Mis Gastos',
  presupuesto:'Presupuesto',
  ingresos:   'Ingresos',
  tarjetas:   'Mis Tarjetas',
};

function AppInner() {
  const {
    registros, cards, loading,
    addRegistro, updateRegistro, deleteRegistro, markPaid,
    toast, exportData, importData,
  } = useStore();

  const [page, setPage]                 = useState<Page>('dashboard');
  const [modalOpen, setModalOpen]       = useState(false);
  const [editingRecord, setEditing]     = useState<Registro | null>(null);
  const [defaultType, setDefaultType]   = useState<RecordType>('fijo');
  const [confirmOpen, setConfirmOpen]   = useState(false);
  const [confirmId, setConfirmId]       = useState<number | null>(null);
  const importRef                       = useRef<HTMLInputElement>(null);

  /* count overdue / due-soon for sidebar badge */
  const pendingCount = registros.filter(r =>
    r.type !== 'ingreso' && !r.paid && !r.noDate && r.date && daysUntil(r.date) <= 0
  ).length;

  const openNew = useCallback((type: RecordType = 'fijo') => {
    setEditing(null); setDefaultType(type); setModalOpen(true);
  }, []);

  const openEdit = useCallback((id: number) => {
    const r = registros.find(x => x.id === id);
    if (r) { setEditing(r); setDefaultType(r.type); setModalOpen(true); }
  }, [registros]);

  const openDelete = useCallback((id: number) => { setConfirmId(id); setConfirmOpen(true); }, []);

  const handleDelete = useCallback(async () => {
    if (confirmId === null) return;
    await deleteRegistro(confirmId);
    toast('Registro eliminado', 'warn');
    setConfirmOpen(false); setConfirmId(null);
  }, [confirmId, deleteRegistro, toast]);

  const handleSave = useCallback(async (data: Omit<Registro, 'id' | 'createdAt'>) => {
    await addRegistro(data);
    toast(`"${data.name}" guardado`);
  }, [addRegistro, toast]);

  const handleUpdate = useCallback(async (data: Registro) => {
    await updateRegistro(data);
    toast(`"${data.name}" actualizado`);
  }, [updateRegistro, toast]);

  const handleImportFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => importData(ev.target?.result as string);
    reader.readAsText(file);
    e.target.value = '';
  }, [importData]);

  const confirmName = confirmId ? registros.find(r => r.id === confirmId)?.name || '' : '';

  if (loading) {
    return (
      <div id="loading">
        <div className="ld-mark">💳</div>
        <div className="ld-spin" />
        <div className="ld-txt">Cargando Badget…</div>
      </div>
    );
  }

  return (
    <>
      <BgCanvas />
      <Sidebar
        page={page}
        onPage={setPage}
        onNew={() => openNew('fijo')}
        count={registros.length}
        pendingCount={pendingCount}
      />
      <div className="main">
        <div className="topbar">
          <span className="topbar-title">{PAGE_TITLES[page]}</span>
          <div className="topbar-actions">
            <input ref={importRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={handleImportFile} />
            <button className="icon-btn" title="Importar JSON"  onClick={() => importRef.current?.click()}>📥</button>
            <button className="icon-btn" title="Exportar datos" onClick={exportData}>📤</button>
            <button className="icon-btn" title="Nuevo registro" onClick={() => openNew('fijo')}>✚</button>
          </div>
        </div>

        {page === 'dashboard' && (
          <Dashboard registros={registros} cards={cards} onEdit={openEdit} onDelete={openDelete} onTogglePaid={markPaid} onNew={() => openNew('fijo')} />
        )}
        {page === 'gastos' && (
          <Gastos registros={registros} cards={cards} onEdit={openEdit} onDelete={openDelete} onTogglePaid={markPaid} onNew={() => openNew('fijo')} />
        )}
        {page === 'presupuesto' && <Presupuesto registros={registros} />}
        {page === 'ingresos' && (
          <Ingresos registros={registros} onNew={openNew} onEdit={openEdit} onDelete={openDelete} />
        )}
        {page === 'tarjetas' && <Tarjetas registros={registros} />}
      </div>

      <AddModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onUpdate={handleUpdate}
        editing={editingRecord}
        defaultType={defaultType}
        cards={cards}
      />
      <ConfirmDialog
        open={confirmOpen}
        title={`¿Eliminar "${confirmName}"?`}
        message="Este registro será eliminado permanentemente."
        onConfirm={handleDelete}
        onCancel={() => { setConfirmOpen(false); setConfirmId(null); }}
      />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppInner />
    </StoreProvider>
  );
}
