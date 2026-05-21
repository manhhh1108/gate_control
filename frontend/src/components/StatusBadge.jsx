import { statusTone } from '../constants/status.js';

export default function StatusBadge({ status, dot = true, className = '' }) {
  const tone = statusTone[status] || 'bg-slate-100 text-slate-700';

  return (
    <span className={`status-pill ${tone} ${className}`}>
      {dot && <span className="h-2 w-2 rounded-full bg-current" />}
      {status}
    </span>
  );
}
