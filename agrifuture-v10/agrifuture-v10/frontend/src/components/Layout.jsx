import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useTheme } from '../context/ThemeContext';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('agri_sidebar_collapsed') === 'true');
  const { compact } = useTheme();

  const handleCollapseToggle = () => {
    setCollapsed(p => { localStorage.setItem('agri_sidebar_collapsed', !p); return !p; });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[rgb(var(--c-bg))]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} collapsed={collapsed} onCollapseToggle={handleCollapseToggle} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className={`flex-1 overflow-y-auto ${compact ? 'p-3 lg:p-4' : 'p-4 lg:p-6'}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
