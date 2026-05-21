import { useState, useEffect, useCallback } from 'react';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { v20Api } from '../../lib/roleApi.js';

const MONTHLY=[{m:'Jun',revenue:1680000,orders:12},{m:'Jul',revenue:1920000,orders:14},{m:'Aug',revenue:2160000,orders:16},{m:'Sep',revenue:1920000,orders:13},{m:'Oct',revenue:2592000,orders:18}];
const CROPS=[{name:'Rice FARO 44',value:7200000,color:'#10b981'},{name:'Dried Chilli',value:2400000,color:'#f59e0b'},{name:'Moringa Leaf',value:960000,color:'#3b82f6'},{name:'Irish Potato',value:520000,color:'#8b5cf6'}];
const SCORECARD=[{subject:'Revenue',A:91},{subject:'Fulfilment',A:88},{subject:'Quality',A:94},{subject:'Delivery',A:84},{subject:'Satisfaction',A:92},{subject:'Sustainability',A:72}];
const RECENT_ORDERS=[
  {id:'ORD-002412',product:'Rice FARO 44',buyer:'FoodMart PLC',amount:2400000,status:'in_transit',date:'Oct 15'},
  {id:'ORD-002408',product:'Dried Chilli',buyer:"Mama's Kitchen",amount:192000,status:'delivered',date:'Oct 12'},
  {id:'ORD-002401',product:'Moringa Leaf',buyer:'HealthVeg Ltd',amount:120000,status:'pending',date:'Oct 10'},
];
const ALERTS=[{type:'info',msg:'3 bulk pricing offers need your response','action':'View Offers'},{type:'warning',msg:'Rice FARO 44 cert expires in 28 days','action':'Renew Cert'},{type:'info',msg:'New buyer opportunity: 500kg chilli order from SpiceWorld','action':'Respond'}];
const STATUS_COLORS={pending:'amber',in_transit:'blue',delivered:'green',confirmed:'blue'};

export default function Dashboard() {
  const [stats,setStats]=useState({totalRevenue:11080000,totalOrders:80,avgOrderValue:138500,avgRating:4.9,pendingOrders:3,activeContracts:2,nextPayout:'Nov 1, 2024',pendingPayout:475000,monthRevenue:2592000,monthOrders:18});
  const [tab,setTab]=useState('overview');
  const [refreshing,setRefreshing]=useState(false);

  const load=useCallback(async()=>{
    setRefreshing(true);
    const r=await v20Api.farmPerformance();
    if(r.data?.data) setStats(s=>({...s,...r.data.data}));
    setRefreshing(false);
  },[]);
  useEffect(()=>{ load(); },[load]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🌾 Farm Dashboard</h1><p className="text-sm text-[rgb(var(--c-muted))]">v20 Ultimate Edition · Live overview</p></div>
        <Button variant="secondary" size="sm" loading={refreshing} onClick={load}>🔄 Refresh</Button>
      </div>

      {/* Alerts */}
      <div className="space-y-2">
        {ALERTS.map((a,i)=>(
          <div key={i} className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm ${a.type==='warning'?'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300':'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300'}`}>
            <div className="flex items-center gap-2"><span>{a.type==='warning'?'⚠️':'ℹ️'}</span><span>{a.msg}</span></div>
            <button className="text-xs font-bold underline opacity-70 hover:opacity-100 shrink-0">{a.action}</button>
          </div>
        ))}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white">
          <p className="text-xs font-semibold opacity-80 mb-1">Revenue (Oct)</p>
          <p className="text-2xl font-extrabold">₦{((stats.monthRevenue||2592000)/1000000).toFixed(2)}M</p>
          <p className="text-xs mt-1 text-green-200">YTD: ₦{((stats.totalRevenue||11080000)/1000000).toFixed(1)}M</p>
        </div>
        <KPICard title="Pending Payout" value={`₦${((stats.pendingPayout||475000)/1000).toFixed(0)}K`} icon="💰" color="amber" subtitle={`Due ${stats.nextPayout||'Nov 1'}`}/>
        <KPICard title="Orders (Oct)"   value={stats.monthOrders||18} icon="📋" color="blue" subtitle={`${stats.pendingOrders||3} pending`}/>
        <KPICard title="Avg Rating"     value={`${stats.avgRating||4.9}★`} icon="⭐" color="purple"/>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Orders"   value={(stats.totalOrders||80).toLocaleString()} icon="✅" color="teal"/>
        <KPICard title="Active Contracts" value={stats.activeContracts||2} icon="📄" color="indigo"/>
        <KPICard title="Avg Order Value" value={`₦${((stats.avgOrderValue||138500)/1000).toFixed(0)}K`} icon="📈" color="green"/>
        <KPICard title="YTD Revenue"    value={`₦${((stats.totalRevenue||11080000)/1000000).toFixed(1)}M`} icon="🏆" color="amber"/>
      </div>

      {/* Tab nav */}
      <div className="flex gap-2 border-b border-[rgb(var(--c-border))]">
        {[{v:'overview',l:'📊 Overview'},{v:'orders',l:'📋 Orders'},{v:'crops',l:'🌾 Crops'},{v:'scorecard',l:'🏅 Scorecard'}].map(t=>(
          <button key={t.v} onClick={()=>setTab(t.v)} className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition ${tab===t.v?'border-b-2 border-green-500 text-green-600 bg-[rgb(var(--c-bg))]':'text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))]'}`}>{t.l}</button>
        ))}
      </div>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly Revenue">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={MONTHLY}><defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.4}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#rg)" name="Revenue"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🌾 Revenue by Crop">
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={180}>
                <PieChart><Pie data={CROPS} dataKey="value" cx="50%" cy="50%" innerRadius={35} outerRadius={60}>{CROPS.map((e,i)=><Cell key={i} fill={e.color}/>)}</Pie><Tooltip formatter={v=>`₦${(v/1000000).toFixed(1)}M`}/></PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1 text-sm">
                {CROPS.map(c=><div key={c.name} className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full shrink-0" style={{background:c.color}}/><span className="flex-1 text-xs truncate">{c.name}</span><span className="font-bold text-xs">₦{(c.value/1000000).toFixed(1)}M</span></div>)}
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {tab==='orders'&&(
        <div className="space-y-2">
          {RECENT_ORDERS.map(o=>(
            <div key={o.id} className="flex items-center justify-between p-3 rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5"><code className="text-[10px] font-mono text-blue-600">{o.id}</code><Badge color={STATUS_COLORS[o.status]||'gray'} size="xs">{o.status.replace('_',' ')}</Badge></div>
                <p className="text-sm font-semibold truncate">{o.product}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">Buyer: {o.buyer} · {o.date}</p>
              </div>
              <div className="text-right shrink-0"><p className="font-bold">₦{(o.amount/1000).toFixed(0)}K</p></div>
            </div>
          ))}
        </div>
      )}

      {tab==='crops'&&(
        <DataCard title="🌾 Crop Revenue Breakdown">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={CROPS} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.4}/><XAxis type="number" tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}}/><YAxis type="category" dataKey="name" tick={{fontSize:10}} width={100}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
              <Bar dataKey="value" radius={[0,4,4,0]} name="Revenue">{CROPS.map((e,i)=><Cell key={i} fill={e.color}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </DataCard>
      )}

      {tab==='scorecard'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🏅 Performance Radar">
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={SCORECARD}><PolarGrid/><PolarAngleAxis dataKey="subject" tick={{fontSize:10}}/><Radar name="Score" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.25}/><Tooltip/></RadarChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="space-y-2">
            {[{name:'Revenue Growth',score:91,color:'green'},{name:'Order Fulfilment',score:88,color:'green'},{name:'Quality Score',score:94,color:'green'},{name:'On-Time Delivery',score:84,color:'amber'},{name:'Buyer Satisfaction',score:92,color:'green'},{name:'Sustainability',score:72,color:'amber'}].map(c=>(
              <div key={c.name} className="p-3 rounded-xl border border-[rgb(var(--c-border))]">
                <div className="flex items-center justify-between mb-1"><span className="text-sm font-semibold">{c.name}</span><span className={`font-black text-lg ${c.color==='green'?'text-green-600':'text-amber-600'}`}>{c.score}</span></div>
                <div className="h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className={`h-full rounded-full ${c.color==='green'?'bg-green-500':'bg-amber-500'}`} style={{width:`${c.score}%`}}/></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
