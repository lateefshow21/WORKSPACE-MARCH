import { useState, useEffect } from 'react';
import { DataCard, KPICard, Badge, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, PieChart, Pie, Cell } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const MONTHLY=[{m:'May',spend:1840000,orders:11},{m:'Jun',spend:2160000,orders:14},{m:'Jul',spend:1920000,orders:12},{m:'Aug',spend:2640000,orders:17},{m:'Sep',spend:2280000,orders:15},{m:'Oct',spend:3120000,orders:20}];
const BY_CAT=[{name:'Grain',value:7200000,color:'#10b981'},{name:'Spice',value:2640000,color:'#f59e0b'},{name:'Vegetable',value:840000,color:'#6366f1'},{name:'Tuber',value:480000,color:'#f87171'},{name:'Legume',value:360000,color:'#3b82f6'}];
const PRICE_HIST=[{m:'May',rice:4600,chilli:2200},{m:'Jun',rice:4650,chilli:2250},{m:'Jul',rice:4700,chilli:2300},{m:'Aug',rice:4750,chilli:2380},{m:'Sep',rice:4780,chilli:2400},{m:'Oct',rice:4800,chilli:2450}];
const SUPPLIERS=[
  {name:'Agrifuture Farm',spend:5200000,orders:28,savings:520000,rating:4.9,trend:'+8%'},
  {name:'Kano Grain Ltd',  spend:3600000,orders:16,savings:360000,rating:4.8,trend:'+4%'},
  {name:'SpiceWorld',      spend:1800000,orders:10,savings:90000, rating:4.6,trend:'0%'},
  {name:'Plateau Veg',     spend:920000, orders:8, savings:46000, rating:4.7,trend:'-2%'},
];

export default function PurchaseAnalyticsPage() {
  const [tab,setTab]=useState('overview');
  const [summary,setSummary]=useState({totalSpend:13960000,totalOrders:89,avgOrderValue:156854,totalSavings:1614000,avgSavingsPct:11.6,topCrop:'Rice FARO 44',monthly:MONTHLY});

  useEffect(()=>{
    v19Api.purchaseSummary().then(r=>{if(r.data?.data)setSummary(r.data.data);});
  },[]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Purchase Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Spend trends · Price history · Supplier insights — v19 Platinum</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">Total Spend (YTD)</p><p className="text-2xl font-extrabold">₦{((summary.totalSpend||13960000)/1000000).toFixed(1)}M</p><p className="text-xs mt-1 text-blue-200">↑ +18% vs last year</p></div>
        <KPICard title="Total Orders"    value={summary.totalOrders||89}    icon="📋" color="teal"  subtitle="All suppliers"/>
        <KPICard title="Total Savings"   value={`₦${((summary.totalSavings||1614000)/1000).toFixed(0)}K`} icon="💰" color="green" subtitle="vs. list prices"/>
        <KPICard title="Avg Savings"     value={`${summary.avgSavingsPct||11.6}%`} icon="🏷️" color="amber" subtitle="Negotiated discount"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Spend'},{value:'price',label:'📈 Price History'},{value:'suppliers',label:'🌾 By Supplier'},{value:'categories',label:'🥧 Categories'}]} active={tab} onChange={setTab}/>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly Spend">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={summary.monthly||MONTHLY}><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>[`₦${v.toLocaleString()}`,'Spend']}/>
                <Area type="monotone" dataKey="spend" stroke="#3b82f6" strokeWidth={2} fill="url(#sg)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📦 Orders per Month">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={summary.monthly||MONTHLY}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip/><Bar dataKey="orders" fill="#3b82f6" radius={[4,4,0,0]} name="Orders"/></BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='price'&&(
        <DataCard title="📈 Price History — Key Crops">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={PRICE_HIST}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${v.toLocaleString()}`} tick={{fontSize:9}} width={55}/><Tooltip formatter={v=>`₦${v.toLocaleString()}/kg`}/><Legend/>
              <Line type="monotone" dataKey="rice"   stroke="#10b981" strokeWidth={2} name="Rice FARO 44" dot={{r:3}}/>
              <Line type="monotone" dataKey="chilli" stroke="#f59e0b" strokeWidth={2} name="Dried Chilli"  dot={{r:3}}/>
            </LineChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {[{crop:'Rice FARO 44',change:'+4.3%',direction:'up',advice:'Prices rising — lock in contracts now'},{crop:'Dried Chilli',change:'+11.4%',direction:'up',advice:'Strong uptrend — buy in bulk now to save'}].map(t=>(
              <div key={t.crop} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-xs">
                <p className="font-bold mb-0.5">{t.crop}</p>
                <p className="text-green-600 font-bold">{t.change} (6mo)</p>
                <p className="text-[rgb(var(--c-muted))] mt-0.5">💡 {t.advice}</p>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab==='suppliers'&&(
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
              {['Supplier','Total Spend','Orders','Savings','Rating','Trend'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
            </tr></thead>
            <tbody>
              {SUPPLIERS.map(s=>(
                <tr key={s.name} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                  <td className="py-2.5 pr-4 font-bold">{s.name}</td>
                  <td className="py-2.5 pr-4 font-semibold">₦{(s.spend/1000000).toFixed(1)}M</td>
                  <td className="py-2.5 pr-4">{s.orders}</td>
                  <td className="py-2.5 pr-4 text-green-600 font-semibold">₦{(s.savings/1000).toFixed(0)}K</td>
                  <td className="py-2.5 pr-4">{'★'.repeat(Math.round(s.rating))} {s.rating}</td>
                  <td className="py-2.5"><Badge color={s.trend.startsWith('+')?'green':s.trend==='-2%'?'amber':'gray'} size="xs">{s.trend}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab==='categories'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🥧 Spend by Category">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={BY_CAT} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={9}>
                {BY_CAT.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📋 Category Breakdown">
            <div className="space-y-3 pt-2">
              {BY_CAT.map(c=>(
                <div key={c.name} className="flex items-center gap-3">
                  <span className="text-xs w-20 shrink-0">{c.name}</span>
                  <div className="flex-1 h-2 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden"><div className="h-full rounded-full" style={{width:`${Math.round(c.value/BY_CAT.reduce((s,x)=>s+x.value,0)*100)}%`,background:c.color}}/></div>
                  <span className="text-xs font-bold w-24 text-right">₦{(c.value/1000000).toFixed(1)}M</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}
    </div>
  );
}
