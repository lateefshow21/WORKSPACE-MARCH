import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, DollarSign, CloudSun, Layers, Droplets, Scissors, Bug, Leaf, Tractor, Users, Settings, HelpCircle, X, LogOut, ChevronLeft, ChevronRight, Moon, Sun, CheckSquare, Activity, Package, ShoppingCart, BarChart2, Zap, Calendar, FileBarChart, Beef, Truck, ShieldCheck, Bot, Radio, Map, TrendingUp, FlaskConical, Cpu, Navigation, LineChart, Leaf as LeafIcon, QrCode, Banknote, Globe, Wifi, FileText, Brain, Satellite, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navGroups = [
  { label: 'OVERVIEW', items: [
    { to: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/financial',     icon: DollarSign,      label: 'Financial' },
    { to: '/weather',       icon: CloudSun,        label: 'Weather' },
    { to: '/analytics',     icon: BarChart2,       label: 'Analytics' },
    { to: '/reports',       icon: FileBarChart,    label: 'Reports', badge:'NEW', badgeColor:'green' },
  ]},
  { label: 'FARM OPS', items: [
    { to: '/field',         icon: Layers,    label: 'Fields' },
    { to: '/crop-calendar', icon: Calendar,  label: 'Crop Calendar', badge:'NEW', badgeColor:'green' },
    { to: '/water-usage',   icon: Droplets,  label: 'Water Usage' },
    { to: '/harvest-plan',  icon: Scissors,  label: 'Harvest Plan' },
    { to: '/pest-disease',  icon: Bug,       label: 'Pest & Disease', badge: '3', badgeColor: 'red' },
    { to: '/soil-crop',     icon: Leaf,      label: 'Soil & Crop' },
    { to: '/equipment',     icon: Tractor,   label: 'Equipment' },
    { to: '/livestock',     icon: Beef,      label: 'Livestock', badge:'NEW', badgeColor:'green' },
  ]},
  { label: 'SUPPLY & MARKET', items: [
    { to: '/inventory',    icon: Package,     label: 'Inventory', badge: '2', badgeColor: 'red' },
    { to: '/marketplace',  icon: ShoppingCart,label: 'Marketplace' },
    { to: '/supply-chain', icon: Truck,       label: 'Supply Chain', badge:'NEW', badgeColor:'green' },
  ]},
  { label: 'PRODUCTIVITY', items: [
    { to: '/tasks',      icon: CheckSquare, label: 'Task Board', badge: '7', badgeColor: 'blue' },
    { to: '/compliance', icon: ShieldCheck, label: 'Compliance', badge:'NEW', badgeColor:'green' },
    { to: '/audit',      icon: Activity,    label: 'Audit Log' },
  ]},
  { label: 'INTELLIGENCE', items: [
    { to: '/ai-advisor',   icon: Bot,       label: 'AI Advisor',    badge:'v8', badgeColor:'purple' },
    { to: '/sensor-hub',   icon: Cpu,       label: 'Sensor Hub',    badge:'v8', badgeColor:'purple' },
    { to: '/farm-map',     icon: Map,       label: 'Farm Map',      badge:'v8', badgeColor:'purple' },
    { to: '/forecasting',  icon: TrendingUp,label: 'Forecasting',   badge:'v8', badgeColor:'purple' },
    { to: '/lab-results',  icon: FlaskConical, label: 'Lab Results',badge:'v8', badgeColor:'purple' },
  ]},
  { label: 'HORIZON v12', items: [
    { to: '/drone-operations',    icon: Navigation, label: 'Drone Ops',        badge:'v11', badgeColor:'emerald' },
    { to: '/market-intelligence', icon: LineChart,  label: 'Market Intel',     badge:'v11', badgeColor:'emerald' },
    { to: '/carbon-credits',      icon: Leaf,       label: 'Carbon Credits',   badge:'v11', badgeColor:'emerald' },
    { to: '/traceability',        icon: QrCode,     label: 'Traceability',     badge:'v11', badgeColor:'emerald' },
    { to: '/financing',           icon: Banknote,   label: 'Farm Financing',   badge:'v11', badgeColor:'emerald' },
    { to: '/alerts',              icon: Globe,      label: 'Alert Center',     badge:'v11', badgeColor:'emerald' },
  ]},
  ]},
  { label: 'ADMIN', items: [
    { to: '/user-management', icon: Users,       label: 'Team' },
    { to: '/settings',        icon: Settings,    label: 'Settings' },
    { to: '/help',            icon: HelpCircle,  label: 'Help' },
  ]},
];

export default function Sidebar({ open, onClose, collapsed, onCollapseToggle }) {
  const { logout, user } = useAuth();
  const { dark, toggleDark } = useTheme();
  const navigate = useNavigate();
  const initials = user?.name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || 'AF';

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden backdrop-blur-sm" onClick={onClose} />}
      <aside className={`fixed top-0 left-0 h-full z-30 flex flex-col border-r border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] transition-all duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto
        ${collapsed ? 'lg:w-[68px]' : 'lg:w-64'} w-64`}>

        {/* Logo */}
        <div className="flex items-center justify-between p-4 pb-3 shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="relative w-9 h-9 shrink-0">
              <div className="absolute inset-0 bg-orange-400 rounded-xl rotate-6 opacity-80" />
              <div className="absolute inset-0 bg-green-600 rounded-xl -rotate-3" />
              <Leaf className="absolute inset-0 m-auto text-white w-4 h-4 z-10" />
            </div>
            {!collapsed && <div className="min-w-0">
              <p className="font-extrabold text-[rgb(var(--c-text))] text-sm">Agrifuture</p>
              <p className="text-[rgb(var(--c-muted))] text-[10px] font-medium tracking-wide">v12.0 · Horizon</p>
            </div>}
          </div>
          <div className="flex items-center gap-1">
            <button onClick={onCollapseToggle} className="hidden lg:flex p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] transition">
              {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>
            <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))]"><X className="w-4 h-4" /></button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 pb-2 space-y-3">
          {navGroups.map(group => (
            <div key={group.label}>
              {!collapsed && <p className="text-[9px] font-extrabold text-[rgb(var(--c-muted))] tracking-[0.14em] px-3 mb-1 uppercase">{group.label}</p>}
              <div className="space-y-0.5">
                {group.items.map(({ to, icon: Icon, label, badge, badgeColor }) => (
                  <NavLink key={to} to={to} onClick={onClose} title={collapsed ? label : undefined}
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative group
                      ${collapsed ? 'lg:justify-center' : ''}
                      ${isActive ? 'bg-green-600 text-white shadow-sm' : 'text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))]'}`}>
                    {({ isActive }) => (<>
                      <Icon className="w-4 h-4 shrink-0" />
                      {!collapsed && <span className="flex-1 truncate">{label}</span>}
                      {!collapsed && badge && (
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full text-white ${badgeColor==='red'?'bg-red-500':badgeColor==='blue'?'bg-blue-500':badgeColor==='green'?'bg-green-500':'bg-gray-400'}`}>{badge}</span>
                      )}
                      {collapsed && (
                        <span className="absolute left-full ml-2.5 px-3 py-1.5 bg-gray-800 dark:bg-gray-900 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition whitespace-nowrap z-50 hidden lg:flex items-center gap-2 shadow-xl">
                          {label}{badge && <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white ${badgeColor==='red'?'bg-red-500':'bg-blue-500'}`}>{badge}</span>}
                        </span>
                      )}
                    </>)}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className={`mx-2 mb-2 ${collapsed ? 'flex justify-center' : ''}`}>
          <button onClick={toggleDark} title={collapsed ? (dark ? 'Light Mode' : 'Dark Mode') : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] transition ${collapsed ? 'lg:justify-center' : 'w-full'}`}>
            {dark ? <Sun className="w-4 h-4 shrink-0 text-amber-400" /> : <Moon className="w-4 h-4 shrink-0" />}
            {!collapsed && <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
        </div>

        {!collapsed && (
          <div className="mx-3 mb-2 p-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-xs font-extrabold shrink-0">
                {initials}
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-[rgb(var(--c-surface))] rounded-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[rgb(var(--c-text))] truncate">{user?.name || 'Farm Admin'}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))] capitalize">{user?.role || 'admin'}</p>
              </div>
              <span className="text-[9px] font-extrabold bg-gradient-to-r from-orange-400 to-orange-600 text-white px-2 py-0.5 rounded-full">v7</span>
            </div>
          </div>
        )}

        {!collapsed && (
          <div className="mx-3 mb-3">
            <div className="relative rounded-2xl overflow-hidden p-4 text-center" style={{ background:'linear-gradient(135deg,#052e16 0%,#14532d 50%,#052e16 100%)' }}>
              <div className="absolute inset-0" style={{ backgroundImage:'radial-gradient(circle at 20% 80%,rgba(22,163,74,0.3) 0%,transparent 50%),radial-gradient(circle at 80% 20%,rgba(249,115,22,0.3) 0%,transparent 50%)' }} />
              <p className="relative z-10 text-white text-xs font-bold mb-1">🚀 Agrifuture v12 Horizon</p>
              <p className="relative z-10 text-green-200 text-[10px] mb-3 leading-relaxed">AI insights · Livestock · Supply Chain · Compliance</p>
              <button className="relative z-10 w-full py-2 bg-white text-green-700 text-xs font-extrabold rounded-xl hover:bg-green-50 transition">Explore New Features</button>
            </div>
          </div>
        )}

        <button onClick={async()=>{ await logout(); navigate('/login'); }}
          className={`flex items-center gap-3 px-4 py-4 text-sm text-[rgb(var(--c-muted))] hover:text-red-500 border-t border-[rgb(var(--c-border))] transition ${collapsed?'lg:justify-center':''}`}>
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </aside>
    </>
  );
}
