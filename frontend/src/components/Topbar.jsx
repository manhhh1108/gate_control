import { Bell, CircleUserRound, CloudCheck } from 'lucide-react';

export default function Topbar({ title }) {
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-line bg-topbar px-8 lg:px-10">
      <h2 className="text-2xl font-bold text-ink">{title}</h2>
      <div className="flex items-center gap-6 text-slate-700">
        <button className="rounded p-2 hover:bg-white/40" title="Notifications">
          <Bell className="h-6 w-6" />
        </button>
        <button className="rounded p-2 hover:bg-white/40" title="Cloud sync">
          <CloudCheck className="h-7 w-7 text-primary" />
        </button>
        <button className="rounded p-2 hover:bg-white/40" title="Account">
          <CircleUserRound className="h-7 w-7" />
        </button>
      </div>
    </header>
  );
}
