import { useState, useEffect } from 'react';
import { Badge, Button, DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { v20Api } from '../../lib/roleApi.js';

const MONTHLY=[{m:'May',gmv:8240000,fees:659200,net:527360},{m:'Jun',gmv:10800000,fees:864000,net:691200},{m:'Jul',gmv:9600000,fees:768000,net:614400},{m:'Aug',gmv:13200000,fees:1056000,net:844800},{m:'Sep',gmv:11400000,fees:912000,net:729600},{m:'Oct',gmv:15600000,fees:1248000,net:998400}];
const ROLE_BREAKDOWN=[{name:'Farmers',value:42280000,color:'#10b981'},{name:'Buyers',value:18640000,color:'#3b82f6'},{name:'Transporters',value:7880000,color:'#f59e0b'}];
const TOP_FARMERS=[{rank:1,name:'Agrifuture Farm',revenue:11080000,orders:80,fees:886400},{rank:2,name:'SpiceWorld Farm',revenue:7200000,orders:48,fees:576000},{rank:3,name:'GreenLeaf Organics',revenue:4800000,orders:36,fees:384000},{rank:4,name:'Plateau Veg Farm',revenue:3600000,orders:28,fees:288000},{rank:5,name:'Kano Grain Ltd',revenue:2880000,orders:22,fees:230400}];
const FEE_SOURCES=[{source:'Transaction Fees (8%)',value:4403200,pct:80},{source:'Express Delivery Premium',value:551600,pct:10},{source:'Withdrawal Fees',value:275800,pct:5},{source:'Listing Upgrades',value:275800,pct:5}];

export default function AdminRevenueAnalyticsPage() {
  const [tab,setTab]=useState('overview');
  const [stats,setStats]=useState({gmvYtd:68800000,feesYtd:5504000,netYtd:4403200,growth:18.4,monthGmv:15600000,monthFees:1248000});

  useEffect(()=>{ v20Api.revenueOverview().then(r=>{ if(r.data) setStats(s=>({...s,...r.data})); }); },[]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Revenue Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">GMV · Platform fees · Top performers — v20 Ultimate</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">GMV (YTD)</p><p className="text-2xl font-extrabold">₦{((stats.gmvYtd||68800000)/1000000).toFixed(0)}M</p><p className="text-xs mt-1 text-green-200">Oct: ₦{((stats.monthGmv||15600000)/1000000).toFixed(0)}M</p></div>
        <KPICard title="Platform Fees (YTD)" value={`₦${((stats.feesYtd||5504000)/1000000).toFixed(1)}M`} icon="💰" color="blue" subtitle="8% avg rate"/>
        <KPICard title="Net Revenue"         value={`₦${((stats.netYtd||4403200)/1000000).toFixed(1)}M`} icon="📈" color="teal" subtitle="After costs"/>
        <KPICard title="YoY Growth"          value={`+${stats.growth||18.4}%`} icon="🚀" color="green" subtitle="vs last year"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'Overview'},{value:'breakdown',label:'By Role'},{value:'top',label:'Top Farmers'},{value:'fees',label:'Fee Sources'}]} active={tab} onChange={setTab}/>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 GMV & Platform Fees by Month">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}><defs>
                <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
              </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.4}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(0)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
                <Area type="monotone" dataKey="gmv" stroke="#10b981" fill="url(#gg)" name="GMV" strokeWidth={2}/>
                <Area type="monotone" dataKey="fees" stroke="#3b82f6" fill="url(#fg)" name="Fees" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Monthly Net Revenue">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.4}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
                <Bar dataKey="net" fill="#10b981" radius={[4,4,0,0]} name="Net Revenue"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}
      {tab==='breakdown'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🥧 GMV by User Role">
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart><Pie data={ROLE_BREAKDOWN} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={70}>{ROLE_BREAKDOWN.map((e,i)=><Cell key={i} fill={e.color}/>)}</Pie><Tooltip formatter={v=>`₦${(v/1000000).toFixed(1)}M`}/></PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {ROLE_BREAKDOWN.map(r=><div key={r.name}><div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full" style={{background:r.color}}/><span className="text-sm flex-1">{r.name}</span><span className="font-bold text-sm">₦{(r.value/1000000).toFixed(0)}M</span></div><div className="h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className="h-full rounded-full" style={{background:r.color,width:`${Math.round(r.value/68800000*100)}%`}}/></div></div>)}
              </div>
            </div>
          </DataCard>
        </div>
      )}
      {tab==='top'&&(
        <div className="overflow-x-auto rounded-2xl border border-[rgb(var(--c-border))]">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">{['#','Farmer','Revenue','Orders','Platform Fees'].map(h=><th key={h} className="text-left px-4 py-3 text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>{TOP_FARMERS.map((f,i)=>(
              <tr key={f.rank} className={`border-b border-[rgb(var(--c-border))] ${i%2===0?'':'bg-[rgb(var(--c-bg))]'}`}>
                <td className="px-4 py-3"><span className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-black ${f.rank===1?'bg-amber-400 text-white':f.rank===2?'bg-gray-300 text-gray-700':'bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>{f.rank}</span></td>
                <td className="px-4 py-3 font-semibold">{f.name}</td>
                <td className="px-4 py-3 font-black text-green-600">₦{(f.revenue/1000000).toFixed(1)}M</td>
                <td className="px-4 py-3">{f.orders}</td>
                <td className="px-4 py-3 text-blue-600">₦{(f.fees/1000).toFixed(0)}K</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {tab==='fees'&&(
        <div className="space-y-3">
          {FEE_SOURCES.map(f=>(
            <div key={f.source} className="p-4 rounded-2xl border border-[rgb(var(--c-border))]">
              <div className="flex items-center justify-between mb-2"><span className="font-semibold text-sm">{f.source}</span><div className="text-right"><span className="font-black text-green-600">₦{(f.value/1000).toFixed(0)}K</span><span className="text-xs text-[rgb(var(--c-muted))] ml-2">{f.pct}%</span></div></div>
              <div className="h-2 bg-[rgb(var(--c-bg))] rounded-full"><div className="h-full rounded-full bg-green-500 transition-all" style={{width:`${f.pct}%`}}/></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
