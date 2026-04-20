import { useState, useEffect } from 'react';
import { platformApi } from '../../lib/roleApi.js';
import { DataCard, KPICard, Badge, Button } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, Legend } from 'recharts';
import { useNavigate } from 'react-router-dom';

const GMV_DATA = [{m:'May',gmv:6480000,orders:28,users:44},{m:'Jun',gmv:7460000,orders:34,users:56},{m:'Jul',gmv:6800000,orders:31,users:41},{m:'Aug',gmv:8300000,orders:38,users:62},{m:'Sep',gmv:9380000,orders:42,users:68},{m:'Oct',gmv:10160000,orders:48,users:74}];
const USER_DIST = [{name:'Farmers',value:1248,color:'#10b981'},{name:'Buyers',value:842,color:'#3b82f6'},{name:'Transporters',value:317,color:'#f59e0b'},{name:'Admins',value:12,color:'#8b5cf6'}];
const DISPUTES_DATA = [{m:'May',open:4,resolved:9},{m:'Jun',open:6,resolved:11},{m:'Jul',open:3,resolved:8},{m:'Aug',open:8,resolved:14},{m:'Sep',open:5,resolved:12},{m:'Oct',open:7,resolved:10}];
const ACTIVITY = [
  {time:'2 min ago',action:'New product submitted for approval',role:'farmer',name:'Emeka Agrifuture',icon:'📦',link:'/admin/products',color:'green'},
  {time:'8 min ago',action:'Dispute DSP-002416 escalated to HIGH',role:'admin',name:'System',icon:'⚠️',link:'/admin/disputes',color:'red'},
  {time:'15 min ago',action:'New transporter registered',role:'transporter',name:'Swift Cargo NG',icon:'🚛',link:'/admin/users',color:'amber'},
  {time:'28 min ago',action:'Order ORD-002412 paid — ₦200,500',role:'buyer',name:'FoodMart PLC',icon:'💰',link:'/admin/orders',color:'teal'},
  {time:'45 min ago',action:'Shipment SHIP-002411 delivered',role:'transporter',name:'ABC Haulage Ltd',icon:'✅',link:'/admin/shipments',color:'blue'},
  {time:'1 hr ago',action:'New buyer: Kano Spice Co verified',role:'admin',name:'Admin Charles',icon:'👤',link:'/admin/users',color:'purple'},
];
const QUICK_ACTIONS = [
  {label:'Approve Products',icon:'📦',color:'green',link:'/admin/products'},
  {label:'Resolve Disputes',icon:'⚖️',color:'red',link:'/admin/disputes'},
  {label:'Verify Users',icon:'👥',color:'blue',link:'/admin/users'},
  {label:'Review Orders',icon:'📋',color:'indigo',link:'/admin/orders'},
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalUsers:2419, farmers:1248, buyers:842, transporters:317, monthlyGMV:10160000, totalGMV:48580000, platformRevenue:1457400, pendingProducts:7, openDisputes:7, activeOrders:14, activeShipments:9 });
  const [chart, setChart] = useState('gmv');

  useEffect(() => {
    platformApi.stats().then(r=>{ if(r.data?.data) setStats(r.data.data); });
  }, []);

  const totalUsers = USER_DIST.reduce((s,u)=>s+u.value,0);
  const growth = Math.round(((GMV_DATA[5].gmv-GMV_DATA[4].gmv)/GMV_DATA[4].gmv)*100);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🔑 Admin Dashboard</h1><p className="text-sm text-[rgb(var(--c-muted))]">Agrifuture v15.0 Apex · Platform command center</p></div>
        <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl px-4 py-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/>
          <span className="text-sm font-bold text-green-700">{totalUsers.toLocaleString()} Active Users</span>
        </div>
      </div>

      {/* Hero KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white">
          <p className="text-xs font-semibold opacity-80 mb-1">Monthly GMV (Oct)</p>
          <p className="text-3xl font-extrabold">₦{((stats.monthlyGMV||10160000)/1000000).toFixed(1)}M</p>
          <p className="text-xs mt-1 text-green-200">+{growth}% vs Sep</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-4 text-white">
          <p className="text-xs font-semibold opacity-80 mb-1">Platform Revenue</p>
          <p className="text-3xl font-extrabold">₦{((stats.platformRevenue||1457400)/1000000).toFixed(2)}M</p>
          <p className="text-xs mt-1 text-purple-200">3% commission</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-4 text-white">
          <p className="text-xs font-semibold opacity-80 mb-1">Active Orders</p>
          <p className="text-3xl font-extrabold">{stats.activeOrders||14}</p>
          <p className="text-xs mt-1 text-blue-200">{stats.activeShipments||9} in transit</p>
        </div>
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-4 text-white">
          <p className="text-xs font-semibold opacity-80 mb-1">Pending Actions</p>
          <p className="text-3xl font-extrabold">{(stats.pendingProducts||7)+(stats.openDisputes||7)}</p>
          <p className="text-xs mt-1 text-amber-200">{stats.pendingProducts||7} products · {stats.openDisputes||7} disputes</p>
        </div>
      </div>

      {/* Role stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[['👨‍🌾 Farmers',stats.farmers||1248,'green'],['🛍️ Buyers',stats.buyers||842,'blue'],['🚛 Transporters',stats.transporters||317,'amber'],['🔑 Total Users',totalUsers,'purple']].map(([k,v,c])=>(
          <div key={k} className={`bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] p-3 text-center hover:shadow-md transition cursor-pointer`} onClick={()=>navigate('/admin/users')}>
            <p className="text-[10px] text-[rgb(var(--c-muted))] mb-1">{k}</p>
            <p className="text-2xl font-extrabold">{Number(v).toLocaleString()}</p>
            <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-1 mt-2"><div className={`h-1 rounded-full ${c==='green'?'bg-green-500':c==='blue'?'bg-blue-500':c==='amber'?'bg-amber-500':'bg-purple-500'}`} style={{width:`${(v/totalUsers)*100}%`}}/></div>
          </div>
        ))}
      </div>

      {/* Main charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <DataCard title={<div className="flex gap-1.5">{[['gmv','GMV'],['orders','Orders'],['users','Users']].map(([v,l])=><button key={v} onClick={()=>setChart(v)} className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition ${chart===v?'bg-green-600 text-white':'hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>)}</div>} className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={GMV_DATA}>
              <defs><linearGradient id="admgr" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={chart==='gmv'?'#10b981':chart==='orders'?'#3b82f6':'#8b5cf6'} stopOpacity={0.3}/><stop offset="95%" stopColor={chart==='gmv'?'#10b981':chart==='orders'?'#3b82f6':'#8b5cf6'} stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
              <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>chart==='gmv'?`₦${(v/1000000).toFixed(1)}M`:v}/>
              <Tooltip formatter={v=>[chart==='gmv'?`₦${Number(v).toLocaleString()}`:v,chart]} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
              <Area type="monotone" dataKey={chart} stroke={chart==='gmv'?'#10b981':chart==='orders'?'#3b82f6':'#8b5cf6'} strokeWidth={3} fill="url(#admgr)"/>
            </AreaChart>
          </ResponsiveContainer>
        </DataCard>
        <DataCard title="👥 User Distribution">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart><Pie data={USER_DIST} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({name,percent})=>`${name.split(' ')[0]} ${(percent*100).toFixed(0)}%`} labelLine={false}>{USER_DIST.map((u,i)=><Cell key={i} fill={u.color}/>)}</Pie><Tooltip formatter={v=>[v,'Users']}/></PieChart>
          </ResponsiveContainer>
        </DataCard>
      </div>

      {/* Disputes trend */}
      <DataCard title="⚖️ Dispute Trend (Open vs Resolved)">
        <ResponsiveContainer width="100%" height={130}>
          <BarChart data={DISPUTES_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
            <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
            <Legend wrapperStyle={{fontSize:'10px'}}/>
            <Bar dataKey="open" fill="#ef4444" radius={[4,4,0,0]} name="Open"/>
            <Bar dataKey="resolved" fill="#10b981" radius={[4,4,0,0]} name="Resolved"/>
          </BarChart>
        </ResponsiveContainer>
      </DataCard>

      {/* Quick actions + Activity feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <DataCard title="⚡ Quick Actions">
          <div className="grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map(a=>(
              <button key={a.label} onClick={()=>navigate(a.link)} className="p-3 rounded-xl bg-[rgb(var(--c-bg))] hover:bg-[rgb(var(--c-border))] border border-[rgb(var(--c-border))] text-left transition hover:shadow-sm">
                <p className="text-xl mb-1">{a.icon}</p>
                <p className="text-xs font-bold">{a.label}</p>
              </button>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-[rgb(var(--c-border))] grid grid-cols-2 gap-2 text-xs text-center">
            {[['Products',stats.pendingProducts||7,'amber'],['Disputes',stats.openDisputes||7,'red']].map(([k,v,c])=>(
              <div key={k} className={`p-2 rounded-xl ${c==='amber'?'bg-amber-50 dark:bg-amber-900/10':'bg-red-50 dark:bg-red-900/10'}`}>
                <p className={`text-2xl font-extrabold ${c==='amber'?'text-amber-600':'text-red-600'}`}>{v}</p>
                <p className={`text-[9px] ${c==='amber'?'text-amber-600':'text-red-600'}`}>Pending {k}</p>
              </div>
            ))}
          </div>
        </DataCard>

        <DataCard title="🔔 Live Activity Feed" className="lg:col-span-2">
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {ACTIVITY.map((a,i)=>(
              <div key={i} onClick={()=>navigate(a.link)} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[rgb(var(--c-bg))] cursor-pointer transition group">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 ${a.color==='green'?'bg-green-100 dark:bg-green-900/20':a.color==='red'?'bg-red-100 dark:bg-red-900/20':a.color==='amber'?'bg-amber-100 dark:bg-amber-900/20':a.color==='blue'?'bg-blue-100 dark:bg-blue-900/20':a.color==='teal'?'bg-teal-100 dark:bg-teal-900/20':'bg-purple-100 dark:bg-purple-900/20'}`}>{a.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold group-hover:text-blue-600 transition">{a.action}</p>
                  <div className="flex gap-2 mt-0.5"><span className="text-[9px] text-[rgb(var(--c-muted))]">{a.name}</span><span className="text-[9px] text-[rgb(var(--c-muted))]">·</span><span className="text-[9px] text-[rgb(var(--c-muted))]">{a.time}</span></div>
                </div>
                <span className="text-[9px] text-[rgb(var(--c-muted))] group-hover:text-blue-500 transition shrink-0">→</span>
              </div>
            ))}
          </div>
        </DataCard>
      </div>
    </div>
  );
}
