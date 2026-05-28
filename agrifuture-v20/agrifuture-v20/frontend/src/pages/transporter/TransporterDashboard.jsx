import { useState, useEffect, useCallback } from 'react';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { v20Api } from '../../lib/roleApi.js';

const MONTHLY=[{m:'Jul',revenue:572000,jobs:20},{m:'Aug',revenue:792000,jobs:28},{m:'Sep',revenue:684000,jobs:24},{m:'Oct',revenue:864000,jobs:30}];
const ACTIVE_JOBS=[
  {id:'SHP-0041',route:'Nasarawa → Lagos',cargo:'Rice FARO 44 · 40 bags',status:'in_transit',eta:'Oct 20 14:00',driver:'Aminu Bello',vehicle:'ABJ-512-YZ',pct:65,distance:930,earned:58000},
  {id:'SHP-0039',route:'Kano → Abuja',cargo:'Dried Chilli · 200kg',status:'delivered',eta:'Delivered Oct 16',driver:'Garba Musa',vehicle:'KD-881-LGA',pct:100,distance:340,earned:22000},
];
const OPEN_JOBS=[
  {orderId:'ORD-002465',route:'Jos → Lagos',cargo:'Irish Potato · 3t',offeredPrice:54000,deadline:'Oct 22',urgency:'standard'},
  {orderId:'ORD-002468',route:'Ibadan → Abuja',cargo:'Moringa Leaf · 150kg',offeredPrice:36000,deadline:'Oct 21',urgency:'express'},
];
const STATUS_COLORS={in_transit:'blue',delivered:'green',pending:'amber',cancelled:'red'};

export default function TransporterDashboard() {
  const [stats,setStats]=useState({totalRevenue:4052000,totalJobs:122,activeJobs:2,winRate:59.5,pendingBids:3,monthRevenue:864000,availableJobs:8,avgRating:4.7});
  const [refreshing,setRefreshing]=useState(false);

  const load=useCallback(async()=>{
    setRefreshing(true);
    const r=await v20Api.transporterAnalytics();
    if(r.data) setStats(s=>({...s,...r.data}));
    setRefreshing(false);
  },[]);
  useEffect(()=>{ load(); },[load]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🚛 Transport Hub</h1><p className="text-sm text-[rgb(var(--c-muted))]">v20 Ultimate · Live operations dashboard</p></div>
        <Button variant="secondary" size="sm" loading={refreshing} onClick={load}>🔄 Refresh</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-4 text-white">
          <p className="text-xs font-semibold opacity-80 mb-1">Revenue (Oct)</p>
          <p className="text-2xl font-extrabold">₦{((stats.monthRevenue||864000)/1000).toFixed(0)}K</p>
          <p className="text-xs mt-1 text-amber-100">YTD: ₦{((stats.totalRevenue||4052000)/1000000).toFixed(2)}M</p>
        </div>
        <KPICard title="Active Jobs"    value={stats.activeJobs||2}      icon="🚛" color="blue"   subtitle="In progress"/>
        <KPICard title="Open Opps."     value={stats.availableJobs||8}   icon="📦" color="green"  subtitle="Ready to bid"/>
        <KPICard title="Pending Bids"   value={stats.pendingBids||3}     icon="⏳" color="amber"  subtitle="Awaiting response"/>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Jobs (YTD)"value={stats.totalJobs||122}    icon="✅" color="teal"/>
        <KPICard title="Win Rate"         value={`${stats.winRate||59.5}%`} icon="🏆" color="purple"/>
        <KPICard title="Avg Rating"       value={`${stats.avgRating||4.7}★`} icon="⭐" color="amber"/>
        <KPICard title="Fleet Status"     value="2 Active" icon="🚌" color="green" subtitle="1 in maintenance"/>
      </div>

      {/* Active Jobs */}
      <div>
        <h2 className="font-bold text-base mb-3">🚛 Active Shipments</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ACTIVE_JOBS.map(j=>(
            <div key={j.id} className={`p-4 rounded-2xl border-2 ${j.status==='in_transit'?'border-blue-200 bg-blue-50/30 dark:bg-blue-900/10':'border-green-200 bg-green-50/30 dark:bg-green-900/10'}`}>
              <div className="flex items-start justify-between mb-2">
                <div><code className="text-[10px] font-mono text-blue-600">{j.id}</code><p className="font-bold text-sm">{j.route}</p><p className="text-xs text-[rgb(var(--c-muted))]">{j.cargo}</p></div>
                <Badge color={STATUS_COLORS[j.status]||'gray'} size="xs">{j.status.replace('_',' ')}</Badge>
              </div>
              <div className="mb-3">
                <div className="flex justify-between text-[10px] mb-1"><span className="text-[rgb(var(--c-muted))]">Progress</span><span className="font-bold">{j.pct}%</span></div>
                <div className="h-2 bg-[rgb(var(--c-bg))] rounded-full"><div className={`h-full rounded-full transition-all ${j.pct===100?'bg-green-500':'bg-blue-500'}`} style={{width:`${j.pct}%`}}/></div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs mb-2">
                <div className="p-1.5 bg-[rgb(var(--c-bg))] rounded-lg"><p className="font-bold">👤 {j.driver.split(' ')[0]}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Driver</p></div>
                <div className="p-1.5 bg-[rgb(var(--c-bg))] rounded-lg"><p className="font-bold">{j.vehicle}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Vehicle</p></div>
                <div className="p-1.5 bg-[rgb(var(--c-bg))] rounded-lg"><p className="font-bold text-green-600">₦{j.earned.toLocaleString()}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Earned</p></div>
              </div>
              <p className="text-xs text-[rgb(var(--c-muted))]">ETA: {j.eta}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Open Jobs */}
      <div>
        <h2 className="font-bold text-base mb-3">📦 Available Jobs to Bid</h2>
        <div className="space-y-2">
          {OPEN_JOBS.map(j=>(
            <div key={j.orderId} className={`flex items-center justify-between p-3 rounded-xl border-2 ${j.urgency==='express'?'border-amber-200 bg-amber-50/20 dark:bg-amber-900/10':'border-[rgb(var(--c-border))]'}`}>
              <div><div className="flex items-center gap-2"><p className="font-bold text-sm">{j.route}</p>{j.urgency==='express'&&<Badge color="amber" size="xs">⚡ Express</Badge>}</div><p className="text-xs text-[rgb(var(--c-muted))]">{j.cargo} · Due: {j.deadline}</p></div>
              <div className="text-right"><p className="font-black text-green-600">₦{j.offeredPrice.toLocaleString()}</p><Button size="xs" className="mt-1">💬 Bid</Button></div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <DataCard title="📈 Monthly Revenue">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={MONTHLY}><defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.4}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:9}} width={48}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
              <Area type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={2} fill="url(#tg)" name="Revenue"/>
            </AreaChart>
          </ResponsiveContainer>
        </DataCard>
        <DataCard title="📦 Jobs per Month">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={MONTHLY}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.4}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip/><Bar dataKey="jobs" fill="#f59e0b" radius={[4,4,0,0]} name="Jobs"/></BarChart>
          </ResponsiveContainer>
        </DataCard>
      </div>
    </div>
  );
}
