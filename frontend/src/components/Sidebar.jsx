import { NavLink } from 'react-router-dom';
import { ShieldCheck, UserRound } from 'lucide-react';

import { navigation } from '../constants/navigation.js';

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-[260px] flex-col border-r border-line bg-sidebar px-6 py-8 lg:w-[300px]">
      <div className="flex items-start gap-4">
        <ShieldCheck className="mt-1 hidden h-7 w-7 text-primary sm:block" strokeWidth={2.5} />
        <div>
          <h1 className="text-2xl font-bold leading-tight text-primary">Sentinel Gate Control</h1>
          <p className="mt-3 text-lg text-slate-700">Admin Terminal</p>
        </div>
      </div>

      <nav className="mt-14 flex flex-1 flex-col gap-3">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                [
                  'flex min-h-12 items-center gap-3 rounded-lg px-4 text-lg transition',
                  isActive ? 'bg-[#cfe0fb] font-semibold text-slate-700' : 'text-slate-800 hover:bg-[#d9e7ff]',
                ].join(' ')
              }
            >
              <Icon className="h-6 w-6 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-line pt-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#d6e4ff] text-slate-800">
            <UserRound className="h-6 w-6" />
          </div>
          <div>
            <p className="font-semibold">System Admin</p>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-600">Active</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
