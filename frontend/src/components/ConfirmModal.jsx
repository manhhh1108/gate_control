import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Xác nhận', danger, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <section className="panel w-full max-w-md bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div className={`flex h-12 w-12 items-center justify-center rounded ${danger ? 'bg-red-100 text-danger' : 'bg-blue-100 text-primary'}`}>
            <AlertTriangle className="h-6 w-6" />
          </div>
          <button className="rounded p-2 text-slate-500 hover:bg-slate-100" onClick={onCancel}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <h3 className="mt-5 text-2xl font-bold text-ink">{title}</h3>
        <p className="mt-3 text-slate-700">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-secondary" onClick={onCancel}>Hủy</button>
          <button className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </section>
    </div>
  );
}
