import { useState, useEffect } from 'react';
import { shipmentsApi } from '../../lib/roleApi.js';
import { DataCard, KPICard, Badge } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const MONTHLY = [{m:'May',gross:240000,net:220800,jobs:6},{m:'Jun',gross:310000,net:285200,jobs:8},{m:'Jul',gross:280000,net:257600,jobs:7},{m:'Aug',gross:420000,net:386400,jobs:10},{m:'Sep',gross:385000,net:354200,jobs:9},{m:'Oct',gross:495000,net:455400,jobs:12}];
const BY_ROUTE = [{name:'Nasarawa→FCT',v:680000,jobs:15,color:'#10b981'},{name:'Plateau→FCT',v:390000,jobs:9,color:'#3b82f6'},{name:'Benue→Lagos',v:310000,jobs:4,color:'#f59e0b'},{name:'Others',v:185000,jobs:8,color:'#8b5cf6'}];
const JOBS = [
  {shipmentNumber:'SHIP-002411',route:'Lafia→Garki FCT',weight:120,agreedPrice:65000,platformFee:5200,net:59800,paidAt:'2023-10-15',cargo:'Dried Red Chilli 120kg'},
  {shipmentNumber:'SHIP-002408',route:'Jos→Wuse II',weight:600,agreedPrice:32000,platformFee:2560,net:29440,paidAt:'2023-10-11',cargo:'Cabbage 50 crates'},
  {shipmentNumber:'SHIP-002400',route:'Karu→Kano',weight:4060,agreedPrice:82000,platformFee:6560,net:75440,paidAt:'2023-10-13',cargo:'Rice 80 bags + Chilli 60kg'},
  {shipmentNumber:'SHIP-002390',route:'Makurdi→Lagos',weight:500,agreedPrice:145000,platformFee:11600,net:133400,paidAt:'2023-10-04',cargo:'Soybeans 500kg'},
];

export default function TransporterEarningsPage() {
  const [tab, setTab] = useState('overview');
  const [period, setPeriod] = useState('6m');

  const totalGross = MONTHLY.reduce((s,m)=>s+m.gross,0);
  const totalNet   = MONTHLY.reduce((s,m)=>s+m.net,0);
  const totalFees  = totalGross - totalNet;
  const totalJobs  = MONTHLY.reduce((s,m)=>s+m.jobs,0);
  const avgJob     = Math.round(totalNet/totalJobs);
  const growth     = Math.round(((MONTHLY[5].net-MONTHLY[4].net)/MONTHLY[4].net)*100);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💰 Earnings</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track your delivery income · Platform fee: 8%</p></div>
        <div className="flex gap-1.5">{['3m','6m','1y'].map(p=><button key={p} onClick={()=>setPeriod(p)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${period===p?'bg-amber-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{p}</button>)}</div>
      </div>

      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-6 text-white">
        <p className="text-sm font-semibold opacity-80 mb-1">Net Earnings (6 months)</p>
        <p className="text-5xl font-black mb-2">₦{(totalNet/1000000).toFixed(2)}M</p>
        <div className="flex gap-6 text-sm flex-wrap">
          <div><p className="opacity-70 text-xs">Gross</p><p className="font-bold">₦{totalGross.toLocaleString()}</p></div>
          <div><p className="opacity-70 text-xs">Platform Fees (8%)</p><p className="font-bold text-red-200">-₦{totalFees.toLocaleString()}</p></div>
          <div><p className="opacity-70 text-xs">Jobs Completed</p><p className="font-bold">{totalJobs}</p></div>
          <div><p className="opacity-70 text-xs">MoM Growth</p><p className="font-bold text-lime-300">+{growth}% ↑</p></div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Avg Per Job" value={`₦${avgJob.toLocaleString()}`} icon="📊" color="amber"/>
        <KPICard title="This Month" value={`₦${MONTHLY[5].net.toLocaleString()}`} icon="📅" color="green" trendValue={`+${growth}%`} trend="up"/>
        <KPICard title="Completed Jobs" value={totalJobs} icon="✅" color="teal"/>
        <KPICard title="Fee Paid" value={`₦${totalFees.toLocaleString()}`} icon="🏦" color="red" subtitle="Platform (8%)"/>
      </div>

      <div className="flex gap-1.5">{[['overview','📊 Overview'],['jobs','📋 Job Payments'],['routes','🗺️ By Route']].map(([v,l])=><button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-amber-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>)}</div>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <DataCard title="📈 Net Earnings Trend" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}>
                <defs><linearGradient id="teg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`]} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Area type="monotone" dataKey="gross" stroke="#f59e0b" strokeWidth={2} fill="url(#teg)" name="Gross" opacity={0.5}/>
                <Area type="monotone" dataKey="net" stroke="#10b981" strokeWidth={3} fill="none" name="Net"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📦 Jobs Per Month">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} allowDecimals={false}/>
                <Tooltip contentStyle={{borderRadius:'10px',fontSize:'10px'}}/>
                <Bar dataKey="jobs" fill="#f59e0b" radius={[5,5,0,0]} name="Jobs"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='jobs'&&(
        <DataCard title="📋 Job Payment Records">
          <div className="space-y-2">
            {JOBS.map((j,i)=>(
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))]">
                <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center text-base shrink-0">🚛</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm"><code className="text-amber-600 text-[10px]">{j.shipmentNumber}</code> · {j.route}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{j.cargo} · {j.weight} kg · {new Date(j.paidAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-extrabold text-green-600">₦{Number(j.net).toLocaleString()}</p>
                  <p className="text-[9px] text-red-500">-₦{Number(j.platformFee).toLocaleString()} fee</p>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab==='routes'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🗺️ Revenue by Route">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={BY_ROUTE} cx="50%" cy="50%" outerRadius={80} dataKey="v" nameKey="name" label={({name,percent})=>`${(percent*100).toFixed(0)}%`} labelLine={false}>{BY_ROUTE.map((b,i)=><Cell key={i} fill={b.color}/>)}</Pie><Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Revenue']}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Route Performance">
            <div className="space-y-3 pt-2">
              {BY_ROUTE.map(r=>(
                <div key={r.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold">{r.name}</span>
                    <div className="text-right"><span className="font-extrabold" style={{color:r.color}}>₦{(r.v/1000).toFixed(0)}K</span><span className="text-[9px] text-[rgb(var(--c-muted))] ml-2">{r.jobs} jobs</span></div>
                  </div>
                  <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2">
                    <div className="h-2 rounded-full" style={{width:`${(r.v/BY_ROUTE[0].v)*100}%`,backgroundColor:r.color}}/>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}
    </div>
  );
}
