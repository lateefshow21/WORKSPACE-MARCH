import { useState, useEffect, useRef } from 'react';
import { Search, Bell, ChevronDown, Menu, Command, Check, X, Moon, Sun, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate, Link } from 'react-router-dom';
import { activityApi } from '../lib/api';

const sevColors = { success: 'bg-green-100 text-green-600 dark:bg-green-900/30', error: 'bg-red-100 text-red-600 dark:bg-red-900/30', warning: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30', info: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30' };
const iconMap = { wheat: '🌾', bug: '🐛', droplets: '💧', user: '👤', wrench: '🔧', dollar: '💰', task: '✅' };

const QUICK_LINKS = [
  { label: 'Dashboard', path: '/dashboard', icon: '📊', group: 'Pages' },
  { label: 'Field Management', path: '/field', icon: '🌾', group: 'Pages' },
  { label: 'Task Board', path: '/tasks', icon: '✅', group: 'Pages' },
  { label: 'Harvest Plan', path: '/harvest-plan', icon: '🗓️', group: 'Pages' },
  { label: 'Pest & Disease', path: '/pest-disease', icon: '🐛', group: 'Pages' },
  { label: 'Water Usage', path: '/water-usage', icon: '💧', group: 'Pages' },
  { label: 'Financial', path: '/financial', icon: '💰', group: 'Pages' },
  { label: 'Equipment', path: '/equipment', icon: '🚜', group: 'Pages' },
  { label: 'Soil & Crop', path: '/soil-crop', icon: '🧪', group: 'Pages' },
  { label: 'Weather', path: '/weather', icon: '⛅', group: 'Pages' },
  { label: 'Team Management', path: '/user-management', icon: '👥', group: 'Admin' },
  { label: 'Settings', path: '/settings', icon: '⚙️', group: 'Admin' },
  { label: 'Audit Log', path: '/audit', icon: '📋', group: 'Admin' },
  { label: 'Help & Support', path: '/help', icon: '💬', group: 'Admin' },
];

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { dark, toggleDark } = useTheme();
  const navigate = useNavigate();
  const [userOpen, setUserOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(mockNotifications);
  const [unreadCount, setUnreadCount] = useState(mockNotifications.filter(n => !n.read).length);
  const [refreshing, setRefreshing] = useState(false);
  const searchRef = useRef(null);
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'JM';

  useEffect(() => {
    const h = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50); }
      if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery(''); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const handleMarkAllRead = () => {
    setNotifications(p => p.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleMarkRead = (id) => {
    setNotifications(p => p.map(n => n.id === id ? { ...n, read: true } : n));
    setUnreadCount(p => Math.max(0, p - 1));
  };

  const handleDismiss = (id) => {
    setNotifications(p => p.filter(n => n.id !== id));
    setUnreadCount(p => Math.max(0, p - 1));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 800));
    setRefreshing(false);
  };

  const filtered = QUICK_LINKS.filter(i => !searchQuery || i.label.toLowerCase().includes(searchQuery.toLowerCase()));
  const grouped = filtered.reduce((acc, item) => { (acc[item.group] = acc[item.group] || []).push(item); return acc; }, {});

  return (
    <>
      <header className="sticky top-0 z-10 bg-[rgb(var(--c-surface))]/90 backdrop-blur-md border-b border-[rgb(var(--c-border))] h-16 flex items-center px-4 lg:px-6 gap-3">
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-xl text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] transition"><Menu className="w-5 h-5" /></button>

        {/* Search trigger */}
        <button onClick={() => { setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50); }}
          className="flex items-center gap-2 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl px-3 py-2.5 flex-1 max-w-xs text-left text-sm text-[rgb(var(--c-muted))] hover:border-green-500 transition">
          <Search className="w-4 h-4 shrink-0" />
          <span className="flex-1">Quick search...</span>
          <span className="hidden sm:flex items-center gap-0.5 text-[10px] text-[rgb(var(--c-muted))] border border-[rgb(var(--c-border))] rounded px-1.5 py-0.5"><Command className="w-2.5 h-2.5" />K</span>
        </button>

        <div className="flex-1" />

        {/* Refresh */}
        <button onClick={handleRefresh} className="p-2.5 rounded-xl text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] transition hidden sm:flex" title="Refresh data">
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
        </button>

        {/* Dark mode toggle */}
        <button onClick={toggleDark} className="p-2.5 rounded-xl text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] transition hidden sm:flex">
          {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }}
            className="relative p-2.5 rounded-xl text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] transition">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 animate-bounce-in">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-12 z-20 w-84 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-2xl overflow-hidden animate-slide-up" style={{ width: '320px' }}>
                <div className="flex items-center justify-between px-4 py-3 border-b border-[rgb(var(--c-border))]">
                  <div>
                    <p className="font-bold text-sm text-[rgb(var(--c-text))]">Notifications</p>
                    {unreadCount > 0 && <p className="text-[10px] text-[rgb(var(--c-muted))]">{unreadCount} unread</p>}
                  </div>
                  <button onClick={handleMarkAllRead} className="text-xs text-green-600 hover:underline font-semibold flex items-center gap-1">
                    <Check className="w-3 h-3" />All read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-12 text-center"><p className="text-2xl mb-2">🔔</p><p className="text-sm text-[rgb(var(--c-muted))]">All caught up!</p></div>
                  ) : notifications.map(n => (
                    <div key={n.id} className={`flex items-start gap-3 px-4 py-3 border-b border-[rgb(var(--c-border))] group transition ${!n.read ? 'bg-green-50/40 dark:bg-green-900/10' : 'hover:bg-[rgb(var(--c-bg))]'}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5 ${sevColors[n.severity || 'info']}`}>{iconMap[n.icon] || '🔔'}</div>
                      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => handleMarkRead(n.id)}>
                        <p className={`text-xs font-semibold ${!n.read ? 'text-[rgb(var(--c-text))]' : 'text-[rgb(var(--c-muted))]'}`}>{n.title}</p>
                        <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5 clamp-2">{n.message}</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))] mt-1">{n.time}</p>
                      </div>
                      <button onClick={() => handleDismiss(n.id)} className="opacity-0 group-hover:opacity-100 p-0.5 text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition"><X className="w-3 h-3" /></button>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-green-500 mt-2 shrink-0" />}
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 text-center border-t border-[rgb(var(--c-border))]">
                  <Link to="/activities" onClick={() => setNotifOpen(false)} className="text-xs text-green-600 font-semibold hover:underline">View all notifications →</Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User dropdown */}
        <div className="relative">
          <button onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }} className="flex items-center gap-2.5 pl-2 pr-3 py-2 rounded-xl hover:bg-[rgb(var(--c-bg))] transition">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-xs font-extrabold shrink-0">{initials}</div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-bold text-[rgb(var(--c-text))] leading-tight">{user?.name || 'James Mason'}</p>
              <p className="text-xs text-[rgb(var(--c-muted))] capitalize">{user?.role}</p>
            </div>
            <ChevronDown className={`w-4 h-4 text-[rgb(var(--c-muted))] transition-transform ${userOpen ? 'rotate-180' : ''}`} />
          </button>

          {userOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setUserOpen(false)} />
              <div className="absolute right-0 top-12 z-20 w-56 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-xl py-2 overflow-hidden animate-slide-up">
                <div className="px-4 py-3 border-b border-[rgb(var(--c-border))] mb-1">
                  <p className="text-sm font-bold text-[rgb(var(--c-text))]">{user?.name}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{user?.email}</p>
                  {user?.isPro && <span className="mt-1 inline-block text-[9px] font-extrabold bg-gradient-to-r from-orange-400 to-orange-500 text-white px-2 py-0.5 rounded-full">PRO Member</span>}
                </div>
                {[
                  { label: 'My Profile', path: '/settings', icon: '👤' },
                  { label: 'Account Settings', path: '/settings', icon: '⚙️' },
                  { label: 'Task Board', path: '/tasks', icon: '✅' },
                  { label: 'Help & Support', path: '/help', icon: '💬' },
                ].map(item => (
                  <Link key={item.label} to={item.path} onClick={() => setUserOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] transition">
                    <span>{item.icon}</span>{item.label}
                  </Link>
                ))}
                <div className="border-t border-[rgb(var(--c-border))] my-1" />
                <button onClick={async () => { await logout(); navigate('/login'); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition">
                  🚪 Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Command Search */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-md" onClick={() => { setSearchOpen(false); setSearchQuery(''); }} />
          <div className="relative w-full max-w-lg bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
            <div className="flex items-center gap-3 px-4 py-4 border-b border-[rgb(var(--c-border))]">
              <Search className="w-5 h-5 text-[rgb(var(--c-muted))] shrink-0" />
              <input ref={searchRef} type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search pages, features, settings..."
                className="flex-1 text-sm text-[rgb(var(--c-text))] placeholder:text-[rgb(var(--c-muted))] outline-none bg-transparent" />
              <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }} className="text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition"><X className="w-4 h-4" /></button>
            </div>
            <div className="max-h-72 overflow-y-auto py-2">
              {Object.keys(grouped).length === 0 ? (
                <div className="py-10 text-center"><p className="text-2xl mb-2">🔍</p><p className="text-sm text-[rgb(var(--c-muted))]">No results for "{searchQuery}"</p></div>
              ) : Object.entries(grouped).map(([group, items]) => (
                <div key={group}>
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] px-4 py-1.5 uppercase tracking-wider">{group}</p>
                  {items.map(item => (
                    <button key={item.path} onClick={() => { navigate(item.path); setSearchOpen(false); setSearchQuery(''); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] transition text-left">
                      <span className="text-base">{item.icon}</span>{item.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <div className="px-4 py-2.5 border-t border-[rgb(var(--c-border))] flex items-center gap-4 text-[10px] text-[rgb(var(--c-muted))]">
              <span>↵ Navigate</span><span>Esc Close</span><span className="flex items-center gap-0.5"><Command className="w-2.5 h-2.5" />K Open</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const mockNotifications = [
  { id: 1, title: 'Rice Harvest Complete', message: 'Field X rice harvest logged: 560 Kg — quality: excellent', severity: 'success', icon: 'wheat', read: false, time: '2h ago' },
  { id: 2, title: 'Pest Alert: Aphids', message: 'Medium severity pest detected on Field M — treatment recommended', severity: 'warning', icon: 'bug', read: false, time: '4h ago' },
  { id: 3, title: 'Water Limit Reached', message: 'Field Z irrigation usage hit 100% daily limit', severity: 'error', icon: 'droplets', read: false, time: '6h ago' },
  { id: 4, title: 'Task Overdue', message: 'Apply fertilizer to Field M — 2 days overdue', severity: 'warning', icon: 'task', read: false, time: '8h ago' },
  { id: 5, title: 'New Team Member', message: 'Sarah Johnson added as Field Surveyor', severity: 'info', icon: 'user', read: true, time: '1d ago' },
];
