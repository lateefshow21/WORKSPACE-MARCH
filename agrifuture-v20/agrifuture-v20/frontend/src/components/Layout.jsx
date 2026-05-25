import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { compact } = useTheme();
  const { user } = useAuth();

  const handleCollapseToggle = () => setCollapsed(p => !p);

  // Role-specific accent colour for the layout background tint
  const roleAccent = {
    farmer: 'from-green-50/30 dark:from-green-900/5',
    buyer: 'from-blue-50/30 dark:from-blue-900/5',
    transporter: 'from-amber-50/30 dark:from-amber-900/5',
    admin: 'from-purple-50/30 dark:from-purple-900/5',
  }[user?.role] || '';

  return (
    <div className={`flex h-screen overflow-hidden bg-gradient-to-br ${roleAccent} to-[rgb(var(--c-bg))] bg-[rgb(var(--c-bg))]`}>
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
        onCollapseToggle={handleCollapseToggle}
      />
      {/* Main content — offset by sidebar width */}
      <div className={`flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-300 ${collapsed ? 'lg:ml-16' : 'lg:ml-60'}`}>
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className={`flex-1 overflow-y-auto ${compact ? 'p-3 lg:p-4' : 'p-0'}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
