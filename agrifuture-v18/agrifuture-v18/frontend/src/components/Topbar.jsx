import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu, Search, ChevronDown, Settings, LogOut, User, X, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const ROLE_COLORS = {
  farmer:      'bg-green-500',
  buyer:       'bg-blue-500',
  transporter: 'bg-amber-500',
  admin:       'bg-purple-600',
};

const ROLE_LABELS = { farmer:'Farmer Portal', buyer:'Buyer Portal', transporter:'Transporter Portal', admin:'Admin Dashboard' };

// Mock notifications per role
const ROLE_NOTIFICATIONS = {
  farmer: [
    { id:1, title:'New order received', body:'FoodMart placed an order for 400 bags of rice', icon:'📦', time:'2m ago', read:false, link:'/farmer/orders' },
    { id:2, title:'Shipment picked up', body:'ABC Haulage collected batch BATCH-2411', icon:'🚛', time:'1h ago', read:false, link:'/farmer/shipments' },
    { id:3, title:'Payment confirmed', body:'₦912,000 received for INV-2023-041', icon:'💰', time:'3h ago', read:true, link:'/financial' },
    { id:4, title:'Pest alert — Field M', body:'Aphid outbreak detected, action required', icon:'🐛', time:'5h ago', read:false, link:'/pest-disease' },
  ],
  buyer: [
    { id:1, title:'Order confirmed', body:'Agrifuture Farm confirmed your order ORD-002411', icon:'✅', time:'5m ago', read:false, link:'/buyer/orders' },
    { id:2, title:'Shipment in transit', body:'Your order is on the way — ETA 2h', icon:'🚛', time:'30m ago', read:false, link:'/buyer/shipments' },
    { id:3, title:'New product listed', body:'Rice FARO 44 available from 3 new farmers', icon:'🛍️', time:'2h ago', read:true, link:'/marketplace' },
  ],
  transporter: [
    { id:1, title:'New job available', body:'2 shipment jobs near Abuja — bid now', icon:'🔍', time:'10m ago', read:false, link:'/transporter/available' },
    { id:2, title:'Bid accepted!', body:'Your bid for SHIP-002411 was accepted', icon:'✅', time:'1h ago', read:false, link:'/transporter/shipments' },
    { id:3, title:'Payment received', body:'₦24,000 deposited for SHIP-002408', icon:'💰', time:'4h ago', read:true, link:'/transporter/payments' },
  ],
  admin: [
    { id:1, title:'3 new user registrations', body:'2 farmers, 1 buyer pending verification', icon:'👥', time:'15m ago', read:false, link:'/admin/users' },
    { id:2, title:'8 products pending approval', body:'Review and approve/reject new listings', icon:'✅', time:'30m ago', read:false, link:'/admin/products' },
    { id:3, title:'New dispute opened', body:'Buyer vs Farmer — quality dispute DSP-2411', icon:'⚖️', time:'1h ago', read:false, link:'/admin/disputes' },
    { id:4, title:'Platform revenue target hit', body:'Monthly revenue target exceeded by 12%', icon:'💰', time:'2h ago', read:true, link:'/admin/finance' },
  ],
};

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { dark, toggleDark } = useTheme();
  const navigate = useNavigate();

  const [userOpen, setUserOpen]   = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ]     = useState('');
  const userRef  = useRef(null);
  const notifRef = useRef(null);

  const role   = user?.role || 'farmer';
  const accent = ROLE_COLORS[role];
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const notifs  = ROLE_NOTIFICATIONS[role] || [];
  const unread  = notifs.filter(n => !n.read).length;

  const profile = role === 'farmer'      ? user?.farmerProfile
                : role === 'buyer'       ? user?.buyerProfile
                : role === 'transporter' ? user?.transporterProfile
                : null;
  const subLabel = profile?.farmName || profile?.companyName || profile?.companyName || user?.email || '';

  useEffect(() => {
    const handler = (e) => {
      if (userRef.current && !userRef.current.contains(e.target))   setUserOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <header className="h-14 bg-[rgb(var(--c-surface))] border-b border-[rgb(var(--c-border))] flex items-center px-4 gap-3 sticky top-0 z-20">
      {/* Hamburger */}
      <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-[rgb(var(--c-bg))] transition">
        <Menu size={18}/>
      </button>

      {/* Role label */}
      <div className="hidden md:flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${accent}`}/>
        <span className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase tracking-wider">{ROLE_LABELS[role]}</span>
      </div>

      <div className="flex-1"/>

      {/* Search */}
      <div className="relative" ref={notifRef}>
        <button onClick={() => setSearchOpen(v => !v)} className="p-2 rounded-xl hover:bg-[rgb(var(--c-bg))] transition">
          <Search size={16}/>
        </button>
        {searchOpen && (
          <div className="absolute right-0 top-12 w-80 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-xl p-3 z-50">
            <input autoFocus value={searchQ} onChange={e => setSearchQ(e.target.value)}
              placeholder="Search anything…"
              className="w-full px-3 py-2 text-sm rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
            {searchQ && (
              <div className="mt-2 space-y-1">
                <p className="text-[9px] font-bold text-[rgb(var(--c-muted))] uppercase px-2">Quick navigate</p>
                {[
                  { label:'Dashboard', path: role === 'buyer' ? '/buyer/dashboard' : role === 'transporter' ? '/transporter/dashboard' : role === 'admin' ? '/admin/dashboard' : '/dashboard' },
                  { label:'Settings', path:'/settings' },
                  { label:'Disputes', path:'/disputes' },
                  { label:'Weather', path:'/weather' },
                  { label:'Help', path:'/help' },
                ].filter(l => l.label.toLowerCase().includes(searchQ.toLowerCase())).map(l => (
                  <button key={l.path} onClick={() => { navigate(l.path); setSearchOpen(false); setSearchQ(''); }}
                    className="w-full text-left px-3 py-2 text-sm rounded-xl hover:bg-[rgb(var(--c-bg))] transition">{l.label}</button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button onClick={() => setNotifOpen(v => !v)}
          className="relative p-2 rounded-xl hover:bg-[rgb(var(--c-bg))] transition">
          <Bell size={16}/>
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white font-black flex items-center justify-center">
              {unread}
            </span>
          )}
        </button>
        {notifOpen && (
          <div className="absolute right-0 top-12 w-80 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[rgb(var(--c-border))]">
              <p className="font-extrabold text-sm">Notifications</p>
              <span className="text-[9px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">{unread} unread</span>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[rgb(var(--c-border))]">
              {notifs.map(n => (
                <button key={n.id} onClick={() => { navigate(n.link); setNotifOpen(false); }}
                  className={`w-full text-left flex gap-3 px-4 py-3 hover:bg-[rgb(var(--c-bg))] transition ${!n.read ? 'bg-blue-50/30 dark:bg-blue-900/5' : ''}`}>
                  <span className="text-xl shrink-0 mt-0.5">{n.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-bold truncate ${!n.read ? 'text-[rgb(var(--c-text))]' : 'text-[rgb(var(--c-muted))]'}`}>{n.title}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] truncate">{n.body}</p>
                    <p className="text-[8px] text-[rgb(var(--c-muted))] mt-0.5">{n.time}</p>
                  </div>
                  {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"/>}
                </button>
              ))}
            </div>
            <div className="p-3 border-t border-[rgb(var(--c-border))]">
              <button onClick={() => { navigate('/alerts'); setNotifOpen(false); }} className="w-full text-xs text-center text-green-600 font-bold hover:underline">View all alerts</button>
            </div>
          </div>
        )}
      </div>

      {/* Dark mode */}
      <button onClick={toggleDark} className="p-2 rounded-xl hover:bg-[rgb(var(--c-bg))] transition hidden sm:flex">
        {dark ? <Sun size={16}/> : <Moon size={16}/>}
      </button>

      {/* User menu */}
      <div className="relative" ref={userRef}>
        <button onClick={() => setUserOpen(v => !v)}
          className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-[rgb(var(--c-bg))] transition">
          <div className={`w-7 h-7 rounded-xl ${accent} flex items-center justify-center text-white text-xs font-black`}>{initials}</div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-bold leading-tight max-w-[100px] truncate">{user?.name}</p>
            <p className={`text-[9px] capitalize font-semibold ${
              role === 'farmer' ? 'text-green-600' : role === 'buyer' ? 'text-blue-600' : role === 'transporter' ? 'text-amber-600' : 'text-purple-600'
            }`}>{role}</p>
          </div>
          <ChevronDown size={12} className="text-[rgb(var(--c-muted))] hidden md:block"/>
        </button>

        {userOpen && (
          <div className="absolute right-0 top-12 w-56 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-xl z-50 overflow-hidden">
            <div className="p-3 border-b border-[rgb(var(--c-border))]">
              <div className={`w-10 h-10 rounded-xl ${accent} flex items-center justify-center text-white font-black mb-2`}>{initials}</div>
              <p className="font-extrabold text-sm truncate">{user?.name}</p>
              <p className="text-[10px] text-[rgb(var(--c-muted))] truncate">{user?.email}</p>
              {subLabel && <p className="text-[9px] text-[rgb(var(--c-muted))] truncate mt-0.5">{subLabel}</p>}
              <div className="flex items-center gap-1 mt-1.5">
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold capitalize ${
                  role === 'farmer' ? 'bg-green-100 text-green-700' : role === 'buyer' ? 'bg-blue-100 text-blue-700' : role === 'transporter' ? 'bg-amber-100 text-amber-700' : 'bg-purple-100 text-purple-700'
                }`}>{role}</span>
                {profile?.verified ? (
                  <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-bold">✓ Verified</span>
                ) : role !== 'admin' ? (
                  <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-bold">Pending</span>
                ) : null}
              </div>
            </div>
            <div className="p-2">
              {[
                { icon:<User size={13}/>, label:'My Profile', action:() => navigate('/settings') },
                { icon:<Settings size={13}/>, label:'Settings', action:() => navigate('/settings') },
                { icon:dark ? <Sun size={13}/> : <Moon size={13}/>, label: dark ? 'Light Mode' : 'Dark Mode', action: toggleDark },
              ].map(item => (
                <button key={item.label} onClick={() => { item.action(); setUserOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-[rgb(var(--c-bg))] transition text-left">
                  {item.icon}<span>{item.label}</span>
                </button>
              ))}
              <div className="border-t border-[rgb(var(--c-border))] mt-1 pt-1">
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 text-red-500 transition">
                  <LogOut size={13}/><span>Log Out</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
