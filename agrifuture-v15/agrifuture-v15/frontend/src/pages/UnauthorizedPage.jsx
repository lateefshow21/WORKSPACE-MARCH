import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
export default function UnauthorizedPage() {
  const { user } = useAuth();
  const dash = { farmer:'/', buyer:'/buyer/dashboard', transporter:'/transporter/dashboard', admin:'/admin/dashboard' };
  return (
    <div className="min-h-screen flex items-center justify-center bg-[rgb(var(--c-bg))] p-4">
      <div className="text-center max-w-md">
        <div className="text-7xl mb-4">🚫</div>
        <h1 className="text-3xl font-black mb-2">Access Denied</h1>
        <p className="text-[rgb(var(--c-muted))] mb-6">You don't have permission to view this page. This area is restricted to a different role.</p>
        <div className="flex gap-3 justify-center">
          <Link to={dash[user?.role] || '/'} className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition">Go to my Dashboard</Link>
          <Link to="/settings" className="px-6 py-3 border border-[rgb(var(--c-border))] rounded-xl font-bold hover:bg-[rgb(var(--c-surface))] transition">Settings</Link>
        </div>
        {user && <p className="text-xs text-[rgb(var(--c-muted))] mt-4">Logged in as: <strong>{user.name}</strong> ({user.role})</p>}
      </div>
    </div>
  );
}
