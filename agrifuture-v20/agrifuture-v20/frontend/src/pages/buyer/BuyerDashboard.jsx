import { useState, useEffect, useCallback } from 'react';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { v20Api } from '../../lib/roleApi.js';

const MONTHLY=[{m:'Jul',spend:1920000},{m:'Aug',spend:2640000},{m:'Sep',spend:2280000},{m:'Oct',spend:3120000}];
const RECENT_ORDERS=[
  {id:'ORD-002412',product:'Rice FARO 44 · 500kg',farmer:'Agrifuture Farm',amount:2400000,status:'in_transit',date:'Oct 15'},
  {id:'ORD-002408',product:'Dried Chilli · 80kg',farmer:'SpiceWorld Farm',amount:192000,status:'delivered',date:'Oct 12'},
  {id:'ORD-002401',product:'Moringa Leaf · 100kg',farmer:'Green Leaf Farm',amount:120000,status:'completed',date:'Oct 8'},
];
const PRICE_ALERTS=[
  {crop:'Rice FARO 44',currentPrice:4800,targetPrice:4600,gap:200,pct:4.2,direction:'above'},
  {crop:'Dried Chilli',currentPrice:2400,targetPrice:2200,gap:200,pct:9.1,direction:'above'},
];
const STATUS_COLORS={pending:'amber',confirmed:'blue',in_transit:'blue',delivered:'green',completed:'green',cancelled:'red'};
const QUICK_LINKS=[{icon:'🛒',label:'Browse Market',href:'/buyer/marketplace'},{icon:'📋',label:'My Orders',href:'/buyer/orders'},{icon:'🌾',label:'Find Suppliers',href:'/buyer/suppliers'},{icon:'📅',label:'Demand Planner',href:'/buyer/demand-planner'},{icon:'💰',label:'Price Alerts',href:'/buyer/price-alerts'},{icon:'📊',label:'Analytics',href:'/buyer/analytics'}];

export default function BuyerDashboard() {
  const [stats,setStats]=useState({totalSpend:13960000,totalOrders:89,pendingOrders:4,activeContracts:3,monthSpend:3120000,avgOrderValue:156854,totalSavings:1614000,savedProducts:12});

  useEffect(()=>{ v20Api.purchaseSummary().then(r=>{ if(r.data) setStats(s=>({...s,...r.data})); }); },[]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🛒 Buyer Dashboard</h1><p className="text-sm text-[rgb(var(--c-muted))]">v20 Ultimate · Your procurement command centre</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-4 text-white">
          <p className="text-xs font-semibold opacity-80 mb-1">Total Spend (YTD)</p>
          <p className="text-2xl font-extrabold">₦{((stats.totalSpend||13960000)/1000000).toFixed(1)}M</p>
          <p className="text-xs mt-1 text-blue-200">Oct: ₦{((stats.monthSpend||3120000)/1000000).toFixed(1)}M</p>
        </div>
        <KPICard title="Total Orders"    value={stats.totalOrders||89}       icon="📋" color="teal"   subtitle={`${stats.pendingOrders||4} pending`}/>
        <KPICard title="Total Savings"   value={`₦${((stats.totalSavings||1614000)/1000).toFixed(0)}K`} icon="💰" color="green" subtitle="vs. list prices"/>
        <KPICard title="Active Contracts"value={stats.activeContracts||3}    icon="📄" color="purple" subtitle="Long-term supply"/>
      </div>

      {/* Price alerts widget */}
      {PRICE_ALERTS.length>0&&(
        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50 dark:bg-amber-900/10 dark:border-amber-800">
          <div className="flex items-center gap-2 mb-3"><span className="font-bold text-sm text-amber-800 dark:text-amber-300">🔔 Price Alerts</span><Badge color="amber" size="xs">{PRICE_ALERTS.length} active</Badge></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PRICE_ALERTS.map(a=>(
              <div key={a.crop} className="flex items-center justify-between p-2 bg-white dark:bg-amber-900/20 rounded-xl text-sm">
                <div><p className="font-bold">{a.crop}</p><p className="text-xs text-[rgb(var(--c-muted))]">Target: ₦{a.targetPrice.toLocaleString()}/kg</p></div>
                <div className="text-right"><p className="font-black text-amber-600">₦{a.currentPrice.toLocaleString()}</p><p className="text-[10px] text-amber-700">{a.pct}% {a.direction} target</p></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Orders */}
        <DataCard title="📋 Recent Orders">
          <div className="space-y-2">
            {RECENT_ORDERS.map(o=>(
              <div key={o.id} className="flex items-center justify-between p-2.5 rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5"><code className="text-[10px] font-mono text-blue-600">{o.id}</code><Badge color={STATUS_COLORS[o.status]||'gray'} size="xs">{o.status.replace('_',' ')}</Badge></div>
                  <p className="text-xs font-semibold truncate">{o.product}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">From {o.farmer} · {o.date}</p>
                </div>
                <div className="text-right shrink-0"><p className="font-bold text-sm">₦{(o.amount/1000).toFixed(0)}K</p></div>
              </div>
            ))}
          </div>
        </DataCard>

        {/* Spend chart */}
        <DataCard title="📈 Monthly Spend">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={MONTHLY}><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.4}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
              <Area type="monotone" dataKey="spend" stroke="#3b82f6" strokeWidth={2} fill="url(#bg)" name="Spend"/>
            </AreaChart>
          </ResponsiveContainer>
        </DataCard>
      </div>

      {/* Quick links */}
      <div>
        <h2 className="font-bold text-sm mb-3">⚡ Quick Actions</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {QUICK_LINKS.map(l=>(
            <a key={l.label} href={l.href} className="flex flex-col items-center gap-1.5 p-3 rounded-2xl border border-[rgb(var(--c-border))] hover:border-blue-300 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition text-center cursor-pointer">
              <span className="text-2xl">{l.icon}</span><span className="text-[10px] font-semibold leading-tight">{l.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
