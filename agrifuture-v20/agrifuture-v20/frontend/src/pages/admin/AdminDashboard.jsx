import { useState, useEffect, useCallback } from 'react';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { v20Api } from '../../lib/roleApi.js';

const REVENUE=[{m:'May',gmv:8240000,fees:659200},{m:'Jun',gmv:10800000,fees:864000},{m:'Jul',gmv:9600000,fees:768000},{m:'Aug',gmv:13200000,fees:1056000},{m:'Sep',gmv:11400000,fees:912000},{m:'Oct',gmv:15600000,fees:1248000}];
const ROLES=[{name:'Farmers',value:1248,color:'#10b981'},{name:'Buyers',value:842,color:'#3b82f6'},{name:'Transporters',value:329,color:'#f59e0b'}];
const RECENT_ACTIONS=[{type:'kyc',actor:'Admin Seun',target:'Emeka Obi (Farmer)',action:'KYC Approved',time:'2m ago',severity:'low'},{type:'payout',actor:'Admin Seun',target:'Kola Express',action:'₦364K Payout Processed',time:'8m ago',severity:'medium'},{type:'dispute',actor:'Admin Femi',target:'ORD-002441',action:'Dispute Resolved — Refund issued',time:'22m ago',severity:'high'},{type:'kyc',actor:'Admin Femi',target:'SwiftMove Ltd',action:'KYC Rejected — Expired CAC',time:'1h ago',severity:'medium'},{type:'config',actor:'Admin Seun',target:'Platform',action:'Transaction fee updated 7%→8%',time:'3h ago',severity:'high'}];
const ALERTS=[{id:1,type:'urgent',msg:'8 KYC applications pending >48h',action:'Review KYC'},{id:2,type:'warning',msg:'3 payout batches due today (₦1.2M)',action:'Process Payouts'},{id:3,type:'info',msg:'Platform health: all systems operational',action:'View Health'},{id:4,type:'warning',msg:'4 active disputes awaiting resolution',action:'View Disputes'}];
const ALERT_COLORS={urgent:'red',warning:'amber',info:'green'};
const TYPE_ICONS={kyc:'🪪',payout:'💸',dispute:'⚖️',config:'⚙️',user:'👤',broadcast:'📣'};

export default function AdminDashboard() {
  const [stats,setStats]=useState({totalUsers:2419,totalOrders:1284,totalShipments:987,totalRevenue:68800000,pendingKyc:24,activeDisputes:8,totalFarmers:1248,totalBuyers:842,totalTransporters:329,monthGmv:15600000,monthFees:1248000,newUsersToday:12});
  const [tab,setTab]=useState('overview');
  const [refreshing,setRefreshing]=useState(false);

  const load=useCallback(async()=>{
    setRefreshing(true);
    const r=await v20Api.adminDashStats();
    if(r.data?.data) setStats(s=>({...s,...r.data.data}));
    setRefreshing(false);
  },[]);

  useEffect(()=>{ load(); const t=setInterval(load,60000); return()=>clearInterval(t); },[load]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black">🛡️ Admin Command Centre</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">v20 Ultimate Edition · Live platform overview</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[rgb(var(--c-muted))]">Auto-refreshes every 60s</span>
          <Button variant="secondary" size="sm" loading={refreshing} onClick={load}>🔄 Refresh</Button>
        </div>
      </div>

      {/* Alert banners */}
      <div className="space-y-2">
        {ALERTS.map(a=>(
          <div key={a.id} className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm ${a.type==='urgent'?'bg-red-50 border-red-300 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300':a.type==='warning'?'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300':'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300'}`}>
            <div className="flex items-center gap-2"><span>{a.type==='urgent'?'🚨':a.type==='warning'?'⚠️':'✅'}</span><span>{a.msg}</span></div>
            <button className="text-xs font-bold underline opacity-70 hover:opacity-100">{a.action}</button>
          </div>
        ))}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white col-span-2 sm:col-span-1">
          <p className="text-xs font-semibold opacity-80 mb-1">GMV (Oct)</p>
          <p className="text-2xl font-extrabold">₦{(stats.monthGmv/1000000).toFixed(1)}M</p>
          <p className="text-xs mt-1 text-green-200">YTD: ₦{(stats.totalRevenue/1000000).toFixed(0)}M</p>
        </div>
        <KPICard title="Total Users"    value={(stats.totalUsers||0).toLocaleString()} icon="👥" color="blue"   subtitle={`+${stats.newUsersToday||0} today`}/>
        <KPICard title="Pending KYC"    value={stats.pendingKyc||0}    icon="🪪" color="amber"  subtitle="Awaiting review"/>
        <KPICard title="Active Disputes"value={stats.activeDisputes||0} icon="⚖️" color="red"    subtitle="Needs resolution"/>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Orders"     value={(stats.totalOrders||0).toLocaleString()} icon="📋" color="teal"/>
        <KPICard title="Shipments"        value={(stats.totalShipments||0).toLocaleString()} icon="🚛" color="purple"/>
        <KPICard title="Platform Fees"    value={`₦${((stats.monthFees||1248000)/1000).toFixed(0)}K`} icon="💰" color="green" subtitle="Oct revenue"/>
        <KPICard title="Fee Rate"         value="8%" icon="📊" color="blue" subtitle="Transaction fee"/>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[rgb(var(--c-border))] pb-0.5">
        {[{v:'overview',l:'📊 Overview'},{v:'users',l:'👥 Users'},{v:'activity',l:'📋 Activity'}].map(t=>(
          <button key={t.v} onClick={()=>setTab(t.v)} className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition ${tab===t.v?'bg-[rgb(var(--c-bg))] border-b-2 border-amber-500 text-amber-600':'text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))]'}`}>{t.l}</button>
        ))}
      </div>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly GMV & Fees">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={REVENUE}><defs>
                <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                <linearGradient id="af" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
              </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.4}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/>
                <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Area type="monotone" dataKey="gmv" stroke="#10b981" strokeWidth={2} fill="url(#ag)" name="GMV"/><Area type="monotone" dataKey="fees" stroke="#3b82f6" strokeWidth={2} fill="url(#af)" name="Fees"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🥧 Users by Role">
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={160}>
                <PieChart><Pie data={ROLES} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={65}>
                  {ROLES.map((e,i)=><Cell key={i} fill={e.color}/>)}
                </Pie><Tooltip formatter={v=>`${v} users`}/></PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {ROLES.map(r=>(
                  <div key={r.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{background:r.color}}/>
                    <span className="text-sm flex-1">{r.name}</span>
                    <span className="font-bold text-sm">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {tab==='users'&&(
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[{role:'Farmers',count:stats.totalFarmers||1248,icon:'🌾',color:'green',sub:'Active listings: 284'},{role:'Buyers',count:stats.totalBuyers||842,icon:'🛒',color:'blue',sub:'Orders this month: 89'},{role:'Transporters',count:stats.totalTransporters||329,icon:'🚛',color:'amber',sub:'Active routes: 142'}].map(u=>(
            <div key={u.role} className={`p-5 rounded-2xl border-2 border-[rgb(var(--c-border))] text-center`}>
              <div className="text-4xl mb-2">{u.icon}</div>
              <p className="text-3xl font-black">{u.count.toLocaleString()}</p>
              <p className="font-bold mt-1">{u.role}</p>
              <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">{u.sub}</p>
              <button className="mt-3 text-xs text-blue-600 underline">Manage →</button>
            </div>
          ))}
        </div>
      )}

      {tab==='activity'&&(
        <div className="space-y-2">
          <p className="text-xs text-[rgb(var(--c-muted))] mb-3">Recent admin actions across the platform</p>
          {RECENT_ACTIONS.map((a,i)=>(
            <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${a.severity==='high'?'border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-900/10':a.severity==='medium'?'border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-900/10':'border-[rgb(var(--c-border))]'}`}>
              <span className="text-xl shrink-0">{TYPE_ICONS[a.type]||'📋'}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <span className="font-semibold text-sm">{a.action}</span>
                  <Badge color={ALERT_COLORS[a.severity]||'gray'} size="xs">{a.severity}</Badge>
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))]">{a.actor} · {a.target}</p>
              </div>
              <span className="text-xs text-[rgb(var(--c-muted))] shrink-0">{a.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
