import { Outlet, useLocation } from 'react-router-dom';

import { navigation } from '../constants/navigation.js';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

export default function Layout() {
  const location = useLocation();
  const active = navigation.find((item) => item.path === location.pathname) || navigation[0];

  return (
    <div className="min-h-screen bg-shell">
      <Sidebar />
      <div className="min-h-screen pl-[260px] lg:pl-[300px]">
        <Topbar title={active.title} />
        <main className="px-8 py-10 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
