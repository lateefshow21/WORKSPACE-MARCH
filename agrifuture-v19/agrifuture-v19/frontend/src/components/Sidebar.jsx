import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

// ── Role-specific navigation configs ─────────────────────────────
const NAV = {
  farmer: [
    { group: 'OVERVIEW',
      items: [
        { to:'/dashboard',        icon:'🏠', label:'Dashboard' },
        { to:'/financial',        icon:'💰', label:'Financial' },
        { to:'/weather',          icon:'🌤️', label:'Weather' },
        { to:'/analytics',        icon:'📊', label:'Analytics' },
        { to:'/reports',          icon:'📄', label:'Reports' },
        { to:'/alerts',           icon:'🔔', label:'Alerts', badge:'3', badgeColor:'red' },
      ]},
    { group: 'FARM OPERATIONS',
      items: [
        { to:'/fields',           icon:'🌾', label:'My Fields' },
        { to:'/soil-crop',        icon:'🧪', label:'Soil & Crops' },
        { to:'/harvest-plan',     icon:'🌿', label:'Harvest Plan' },
        { to:'/crop-calendar',    icon:'📅', label:'Crop Calendar' },
        { to:'/pest-disease',     icon:'🐛', label:'Pest & Disease', badge:'2', badgeColor:'red' },
        { to:'/water-usage',      icon:'💧', label:'Water Usage' },
        { to:'/equipment',        icon:'🚜', label:'Equipment' },
        { to:'/livestock',        icon:'🐄', label:'Livestock' },
        { to:'/inventory',        icon:'📦', label:'Inventory', badge:'2', badgeColor:'amber' },
      ]},
    { group: 'MARKET & TRADE',
      items: [
        { to:'/my-products',      icon:'🛒', label:'My Products', badge:'NEW', badgeColor:'green' },
        { to:'/farmer/orders',    icon:'📋', label:'Orders' },
        { to:'/farmer/shipments', icon:'🚛', label:'Shipments' },
        { to:'/farmer/contracts', icon:'📄', label:'Contracts' },
        { to:'/marketplace',      icon:'🛍️', label:'Marketplace' },
        { to:'/supply-chain',     icon:'🔗', label:'Supply Chain' },
        { to:'/traceability',     icon:'🔍', label:'Traceability' },
      ]},
    { group: 'PLATINUM v19',
      items: [
        { to:'/farmer/quality-certs',  icon:'🏅', label:'Quality Certs',   badge:'v19', badgeColor:'purple' },
        { to:'/farmer/bulk-pricing',   icon:'💲', label:'Bulk Pricing',    badge:'v19', badgeColor:'purple' },
        { to:'/farmer/farm-analytics', icon:'📊', label:'Farm Analytics',  badge:'v19', badgeColor:'purple' },
        { to:'/farmer/post-harvest',   icon:'🌽', label:'Post-Harvest',    badge:'v19', badgeColor:'purple' },
        { to:'/farmer/crop-insights',  icon:'🌱', label:'Crop Insights',   badge:'v19', badgeColor:'purple' },
        { to:'/farmer/market',         icon:'📈', label:'Market Intel',    badge:'v19', badgeColor:'purple' },
        { to:'/farmer/reports',        icon:'📄', label:'Farm Reports',    badge:'v19', badgeColor:'purple' },
        { to:'/farmer/agri-tools',     icon:'🧮', label:'Agri Tools',      badge:'v19', badgeColor:'purple' },
      ]},
    { group: 'INTELLIGENCE',
      items: [
        { to:'/ai-advisor',       icon:'🤖', label:'AI Advisor', badge:'AI', badgeColor:'purple' },
        { to:'/sensor-hub',       icon:'📡', label:'Sensor Hub' },
        { to:'/farm-map',         icon:'🗺️', label:'Farm Map' },
        { to:'/satellite',        icon:'🛰️', label:'Satellite', badge:'NEW', badgeColor:'blue' },
        { to:'/precision-ag',     icon:'🎯', label:'Precision Ag', badge:'NEW', badgeColor:'blue' },
        { to:'/forecasting',      icon:'📈', label:'Forecasting' },
        { to:'/lab-results',      icon:'🔬', label:'Lab Results' },
        { to:'/farm-intelligence',icon:'🧠', label:'Farm Intelligence' },
        { to:'/drone-operations', icon:'🚁', label:'Drone Ops' },
      ]},
    { group: 'SUSTAINABILITY',
      items: [
        { to:'/carbon-credits',   icon:'🌍', label:'Carbon Credits' },
        { to:'/compliance',       icon:'✅', label:'Compliance' },
        { to:'/financing',        icon:'🏦', label:'Financing' },
        { to:'/market-intelligence', icon:'📈', label:'Market Intel' },
      ]},
    { group: 'SYSTEM',
      items: [
        { to:'/disputes',         icon:'⚖️', label:'Disputes' },
        { to:'/tasks',            icon:'✅', label:'Tasks', badge:'7', badgeColor:'blue' },
        { to:'/settings',         icon:'⚙️', label:'Settings' },
        { to:'/help',             icon:'💬', label:'Help & Support' },
      ]},
  ],

  buyer: [
    { group: 'OVERVIEW',
      items: [
        { to:'/buyer/dashboard',  icon:'🏠', label:'Dashboard' },
        { to:'/marketplace',      icon:'🛍️', label:'Marketplace' },
        { to:'/alerts',           icon:'🔔', label:'Alerts' },
        { to:'/reports',          icon:'📄', label:'Reports' },
      ]},
    { group: 'MY ORDERS',
      items: [
        { to:'/buyer/orders',     icon:'📋', label:'My Orders', badge:'2', badgeColor:'amber' },
        { to:'/buyer/shipments',  icon:'🚛', label:'Shipments' },
        { to:'/buyer/contracts',  icon:'📄', label:'Contracts' },
        { to:'/buyer/favourites', icon:'❤️', label:'Favourite Farmers' },
      ]},
    { group: 'FINANCE',
      items: [
        { to:'/buyer/payments',   icon:'💳', label:'Payments' },
        { to:'/buyer/invoices',   icon:'🧾', label:'Invoices' },
        { to:'/analytics',        icon:'📊', label:'Analytics' },
      ]},
    { group: 'MARKET TOOLS',
      items: [
        { to:'/market-intelligence', icon:'📈', label:'Market Intel' },
        { to:'/weather',          icon:'🌤️', label:'Weather' },
      ]},
    { group: 'PLATINUM v19',
      items: [
        { to:'/buyer/suppliers',          icon:'🌾', label:'Supplier Directory', badge:'v19', badgeColor:'purple' },
        { to:'/buyer/purchase-analytics', icon:'📊', label:'Purchase Analytics', badge:'v19', badgeColor:'purple' },
        { to:'/buyer/price-alerts',       icon:'🔔', label:'Price Alerts',        badge:'v19', badgeColor:'purple' },
        { to:'/buyer/order-templates',    icon:'📋', label:'Order Templates',     badge:'v19', badgeColor:'purple' },
        { to:'/buyer/demand-planner',     icon:'📅', label:'Demand Planner',      badge:'v19', badgeColor:'purple' },
        { to:'/buyer/contract-tracker',   icon:'📑', label:'Contract Tracker',    badge:'v19', badgeColor:'purple' },
        { to:'/buyer/spend-analysis',     icon:'💹', label:'Spend Analysis',      badge:'v19', badgeColor:'purple' },
        { to:'/buyer/quality-reviews',    icon:'⭐', label:'Quality Reviews',     badge:'v19', badgeColor:'purple' },
      ]},
    { group: 'SYSTEM',
      items: [
        { to:'/disputes',         icon:'⚖️', label:'Disputes' },
        { to:'/settings',         icon:'⚙️', label:'Settings' },
        { to:'/help',             icon:'💬', label:'Help' },
      ]},
  ],

  transporter: [
    { group: 'OVERVIEW',
      items: [
        { to:'/transporter/dashboard', icon:'🏠', label:'Dashboard' },
        { to:'/transporter/available', icon:'🔍', label:'Available Jobs', badge:'5', badgeColor:'green' },
        { to:'/alerts',                icon:'🔔', label:'Alerts' },
      ]},
    { group: 'MY SHIPMENTS',
      items: [
        { to:'/transporter/shipments', icon:'🚛', label:'My Shipments' },
        { to:'/transporter/routes',    icon:'🗺️', label:'Route Planner' },
      ]},
    { group: 'MY FLEET',
      items: [
        { to:'/transporter/vehicles',  icon:'🚗', label:'My Vehicles' },
      ]},
    { group: 'EARNINGS',
      items: [
        { to:'/transporter/earnings',  icon:'💰', label:'Earnings' },
        { to:'/transporter/payments',  icon:'💳', label:'Payments' },
        { to:'/analytics',             icon:'📊', label:'Analytics' },
        { to:'/reports',               icon:'📄', label:'Reports' },
      ]},
    { group: 'PLATINUM v19',
      items: [
        { to:'/transporter/fleet',           icon:'🚛', label:'Fleet Management',  badge:'v19', badgeColor:'purple' },
        { to:'/transporter/drivers',         icon:'👤', label:'Driver Management', badge:'v19', badgeColor:'purple' },
        { to:'/transporter/bid-strategy',    icon:'🎯', label:'Bid Strategy',       badge:'v19', badgeColor:'purple' },
        { to:'/transporter/expenses',        icon:'⛽', label:'Fuel & Expenses',    badge:'v19', badgeColor:'purple' },
        { to:'/transporter/route-optimizer', icon:'🗺️', label:'Route Optimizer',   badge:'v19', badgeColor:'purple' },
        { to:'/transporter/my-analytics',    icon:'📊', label:'My Analytics',       badge:'v19', badgeColor:'purple' },
        { to:'/transporter/insurance',       icon:'🛡️', label:'Insurance & Docs',  badge:'v19', badgeColor:'purple' },
      ]},
    { group: 'SYSTEM',
      items: [
        { to:'/disputes',              icon:'⚖️', label:'Disputes' },
        { to:'/weather',               icon:'🌤️', label:'Weather' },
        { to:'/settings',              icon:'⚙️', label:'Settings' },
        { to:'/help',                  icon:'💬', label:'Help' },
      ]},
  ],

  admin: [
    { group: 'ADMIN OVERVIEW',
      items: [
        { to:'/admin/dashboard',   icon:'🏠', label:'Admin Dashboard' },
        { to:'/admin/analytics',   icon:'📊', label:'Platform Analytics' },
        { to:'/admin/reports',     icon:'📄', label:'Reports' },
        { to:'/alerts',            icon:'🔔', label:'Alerts', badge:'12', badgeColor:'red' },
      ]},
    { group: 'USER MANAGEMENT',
      items: [
        { to:'/admin/users',       icon:'👥', label:'All Users' },
        { to:'/admin/farmers',     icon:'👨‍🌾', label:'Farmers', badge:'3 pending', badgeColor:'amber' },
        { to:'/admin/buyers',      icon:'🛍️', label:'Buyers' },
        { to:'/admin/transporters',icon:'🚛', label:'Transporters' },
      ]},
    { group: 'PLATFORM OPS',
      items: [
        { to:'/admin/products',    icon:'✅', label:'Product Approvals', badge:'8', badgeColor:'red' },
        { to:'/admin/orders',      icon:'📋', label:'All Orders' },
        { to:'/admin/shipments',   icon:'📦', label:'All Shipments' },
        { to:'/admin/disputes',    icon:'⚖️', label:'Disputes', badge:'4', badgeColor:'red' },
      ]},
    { group: 'FINANCE',
      items: [
        { to:'/admin/finance',     icon:'💰', label:'Financials' },
        { to:'/marketplace',       icon:'🛍️', label:'Marketplace' },
      ]},
    { group: 'PLATINUM v19',
      items: [
        { to:'/admin/payouts',             icon:'💸', label:'Payout Management',    badge:'v19', badgeColor:'purple' },
        { to:'/admin/kyc',                 icon:'🔍', label:'KYC Verification',     badge:'v19', badgeColor:'purple' },
        { to:'/admin/platform-config',     icon:'⚙️', label:'Platform Config',      badge:'v19', badgeColor:'purple' },
        { to:'/admin/notification-center', icon:'📢', label:'Notifications',        badge:'v19', badgeColor:'purple' },
        { to:'/admin/revenue-analytics',   icon:'📈', label:'Revenue Analytics',    badge:'v19', badgeColor:'purple' },
        { to:'/admin/platform-health',     icon:'🟢', label:'Platform Health',      badge:'v19', badgeColor:'purple' },
        { to:'/admin/user-roles',          icon:'🔐', label:'User Roles & Access',  badge:'v19', badgeColor:'purple' },
        { to:'/admin/audit-logs',          icon:'📋', label:'Audit Logs',           badge:'v19', badgeColor:'purple' },
      ]},
    { group: 'FARM TOOLS (Admin)',
      items: [
        { to:'/dashboard',         icon:'🌾', label:'Farm Dashboard' },
        { to:'/ai-advisor',        icon:'🤖', label:'AI Advisor' },
        { to:'/satellite',         icon:'🛰️', label:'Satellite' },
        { to:'/market-intelligence',icon:'📈',label:'Market Intel' },
      ]},
    { group: 'SYSTEM',
      items: [
        { to:'/admin/broadcast',   icon:'📢', label:'Broadcast' },
        { to:'/admin/audit',       icon:'🔍', label:'Audit Log' },
        { to:'/admin/settings',    icon:'⚙️', label:'System Settings' },
        { to:'/help',              icon:'💬', label:'Help' },
      ]},
  ],
};

const ROLE_COLORS = {
  farmer:      { accent:'bg-green-500', light:'bg-green-50 dark:bg-green-900/20',  text:'text-green-600',  badge:'bg-green-100 text-green-700' },
  buyer:       { accent:'bg-blue-500',  light:'bg-blue-50 dark:bg-blue-900/20',    text:'text-blue-600',   badge:'bg-blue-100 text-blue-700' },
  transporter: { accent:'bg-amber-500', light:'bg-amber-50 dark:bg-amber-900/20',  text:'text-amber-600',  badge:'bg-amber-100 text-amber-700' },
  admin:       { accent:'bg-purple-500',light:'bg-purple-50 dark:bg-purple-900/20',text:'text-purple-600', badge:'bg-purple-100 text-purple-700' },
};

const ROLE_ICONS = { farmer:'👨‍🌾', buyer:'🛍️', transporter:'🚛', admin:'🔑' };
const BADGE_COLORS = {
  red:    'bg-red-500 text-white',
  amber:  'bg-amber-500 text-white',
  green:  'bg-green-500 text-white',
  blue:   'bg-blue-500 text-white',
  purple: 'bg-purple-500 text-white',
};

export default function Sidebar({ open, onClose, collapsed, onCollapseToggle }) {
  const { logout, user } = useAuth();
  const { dark, toggleDark } = useTheme();
  const navigate = useNavigate();
  const [expandedGroups, setExpandedGroups] = useState({});

  const role = user?.role || 'farmer';
  const navGroups = NAV[role] || NAV.farmer;
  const colors = ROLE_COLORS[role] || ROLE_COLORS.farmer;
  const profile = role === 'farmer'      ? user?.farmerProfile
                : role === 'buyer'       ? user?.buyerProfile
                : role === 'transporter' ? user?.transporterProfile
                : null;

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const toggleGroup = (g) => setExpandedGroups(e => ({ ...e, [g]: !e[g] }));

  return (
    <>
      {/* Mobile overlay */}
      {open && <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={onClose}/>}

      <aside className={`
        fixed top-0 left-0 h-full z-40 flex flex-col
        bg-[rgb(var(--c-surface))] border-r border-[rgb(var(--c-border))]
        transition-all duration-300 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${collapsed ? 'w-16' : 'w-60'}
      `}>

        {/* ── Header ─────────────────────────────────────────── */}
        <div className={`flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-4'} py-4 border-b border-[rgb(var(--c-border))] shrink-0`}>
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-8 h-8 rounded-xl ${colors.accent} flex items-center justify-center text-white text-sm font-black shrink-0`}>🌿</div>
              <div className="min-w-0">
                <p className="font-black text-sm leading-tight truncate">Agrifuture</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))] font-bold tracking-widest uppercase">v17 · Diamond</p>
              </div>
            </div>
          )}
          {collapsed && <div className={`w-8 h-8 rounded-xl ${colors.accent} flex items-center justify-center text-white text-sm`}>🌿</div>}
          <div className="flex items-center gap-1 shrink-0">
            {!collapsed && <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-[rgb(var(--c-bg))] transition"><span className="text-sm">✕</span></button>}
            <button onClick={onCollapseToggle} className="hidden lg:flex p-1.5 rounded-lg hover:bg-[rgb(var(--c-bg))] transition">
              {collapsed ? <ChevronRight size={14}/> : <ChevronLeft size={14}/>}
            </button>
          </div>
        </div>

        {/* ── Role Badge ──────────────────────────────────────── */}
        {!collapsed && (
          <div className={`mx-3 mt-3 px-3 py-2 rounded-xl ${colors.light} border border-[rgb(var(--c-border))]`}>
            <div className="flex items-center gap-2">
              <span className="text-lg">{ROLE_ICONS[role]}</span>
              <div className="min-w-0">
                <p className="font-extrabold text-xs truncate">{user?.name}</p>
                <p className={`text-[9px] font-bold capitalize ${colors.text}`}>{role} Portal</p>
              </div>
              {profile?.verified ? (
                <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-bold shrink-0">✓ Verified</span>
              ) : role !== 'admin' ? (
                <span className="text-[8px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-bold shrink-0">Pending</span>
              ) : null}
            </div>
          </div>
        )}

        {/* ── Nav ─────────────────────────────────────────────── */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 scrollbar-thin scrollbar-thumb-[rgb(var(--c-border))] scrollbar-track-transparent space-y-1">
          {navGroups.map(({ group, items }) => (
            <div key={group}>
              {!collapsed && (
                <button onClick={() => toggleGroup(group)} className="w-full flex items-center justify-between px-2 py-1.5 mt-2 mb-0.5 text-left">
                  <span className="text-[9px] font-extrabold tracking-widest text-[rgb(var(--c-muted))] uppercase">{group}</span>
                  <span className={`text-[rgb(var(--c-muted))] text-[10px] transition ${expandedGroups[group] === false ? 'rotate-0' : 'rotate-0'}`}>
                    {expandedGroups[group] === false ? '›' : '‹'}
                  </span>
                </button>
              )}
              {collapsed && <div className="h-px bg-[rgb(var(--c-border))] my-2 mx-2"/>}
              {expandedGroups[group] !== false && items.map(item => (
                <NavLink key={item.to} to={item.to} end={item.to === '/dashboard' || item.to.endsWith('/dashboard')}
                  onClick={() => window.innerWidth < 1024 && onClose()}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all group relative
                     ${isActive
                       ? `${colors.light} ${colors.text} font-extrabold`
                       : 'text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] hover:text-[rgb(var(--c-text))]'
                     }
                     ${collapsed ? 'justify-center' : ''}`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <span className="text-base shrink-0">{item.icon}</span>
                  {!collapsed && <span className="truncate flex-1">{item.label}</span>}
                  {!collapsed && item.badge && (
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${BADGE_COLORS[item.badgeColor] || 'bg-gray-200 text-gray-700'}`}>
                      {item.badge}
                    </span>
                  )}
                  {collapsed && item.badge && (
                    <span className={`absolute top-0.5 right-0.5 w-4 h-4 text-[8px] flex items-center justify-center rounded-full font-black ${BADGE_COLORS[item.badgeColor]}`}>
                      {typeof item.badge === 'number' ? item.badge : '!'}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* ── Footer ──────────────────────────────────────────── */}
        <div className="shrink-0 border-t border-[rgb(var(--c-border))] p-2 space-y-1">
          <button onClick={toggleDark}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold hover:bg-[rgb(var(--c-bg))] transition ${collapsed ? 'justify-center' : ''}`}>
            {dark ? <Sun size={14}/> : <Moon size={14}/>}
            {!collapsed && <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition ${collapsed ? 'justify-center' : ''}`}>
            <LogOut size={14}/>
            {!collapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
