interface Props {
  open: boolean;
  title: string;
  message: string;
  icon?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({ open, title, message, icon = '🗑️', onConfirm, onCancel }: Props) {
  if (!open) return null;
  return (
    <div className="modal-overlay open">
      <div className="confirm-box">
        <div className="confirm-ico">{icon}</div>
        <div className="confirm-title">{title}</div>
        <div className="confirm-msg">{message}</div>
        <div className="confirm-btns">
          <button className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-danger" onClick={onConfirm}>Sí, eliminar</button>
        </div>
      </div>
    </div>
  );
}
