import { useState, useEffect } from 'react';
import { DataCard, KPICard, Badge, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, LineChart, Line } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const MONTHLY=[{m:'May',revenue:480000,jobs:18,expenses:186000},{m:'Jun',revenue:660000,jobs:22,expenses:228000},{m:'Jul',revenue:572000,jobs:20,expenses:210000},{m:'Aug',revenue:792000,jobs:28,expenses:260000},{m:'Sep',revenue:684000,jobs:24,expenses:240000},{m:'Oct',revenue:864000,jobs:30,expenses:288000}];
const BY_ROUTE=[{route:'Nasarawa→Lagos',jobs:28,revenue:1624000,margin:32},{route:'Kano→Abuja',jobs:22,revenue:616000,margin:38},{route:'Lagos→PH',jobs:16,revenue:784000,margin:28},{route:'Jos→Lagos',jobs:12,revenue:660000,margin:30}];

export default function TransporterAnalyticsPage() {
  const [tab,setTab]=useState('overview');
  const [data,setData]=useState({totalRevenue:4052000,totalJobs:122,avgJobValue:33213,winRate:59.5,expenses:1412000,netProfit:2640000});

  useEffect(()=>{ v19Api.transporterAnalytics().then(r=>{if(r.data?.data)setData(r.data.data);}); },[]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Transport Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Revenue · Jobs · Routes · Margins — v20 Ultimate</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">Total Revenue (YTD)</p><p className="text-2xl font-extrabold">₦{((data.totalRevenue||4052000)/1000000).toFixed(2)}M</p><p className="text-xs mt-1 text-amber-100">↑ +14% growth</p></div>
        <KPICard title="Total Jobs"   value={data.totalJobs||122}    icon="🚛" color="blue"   subtitle="Completed deliveries"/>
        <KPICard title="Net Profit"   value={`₦${((data.netProfit||2640000)/1000000).toFixed(1)}M`} icon="💰" color="green" subtitle="After expenses"/>
        <KPICard title="Win Rate"     value={`${data.winRate||59.5}%`} icon="🏆" color="purple" subtitle="Bids won"/>
      </div>
      <Tabs tabs={[{value:'overview',label:'📊 Revenue'},{value:'routes',label:'🗺️ Routes'},{value:'margins',label:'💰 Margins'}]} active={tab} onChange={setTab}/>
      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly Revenue vs Expenses">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:9}} width={50}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Legend/>
                <Bar dataKey="revenue"  fill="#f59e0b" radius={[4,4,0,0]} name="Revenue"/>
                <Bar dataKey="expenses" fill="#f87171" radius={[4,4,0,0]} name="Expenses"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📦 Jobs per Month">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}><defs><linearGradient id="jg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip/>
                <Area type="monotone" dataKey="jobs" stroke="#f59e0b" strokeWidth={2} fill="url(#jg)" name="Jobs"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}
      {tab==='routes'&&(
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
              {['Route','Jobs','Revenue','Margin'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
            </tr></thead>
            <tbody>
              {BY_ROUTE.map(r=>(
                <tr key={r.route} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                  <td className="py-2.5 pr-4 font-bold">{r.route}</td>
                  <td className="py-2.5 pr-4">{r.jobs}</td>
                  <td className="py-2.5 pr-4 font-semibold text-green-600">₦{(r.revenue/1000000).toFixed(2)}M</td>
                  <td className="py-2.5 pr-4"><div className="flex items-center gap-2"><div className="w-16 h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className="h-full rounded-full bg-amber-400" style={{width:`${r.margin}%`}}/></div><span className="text-xs font-bold">{r.margin}%</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab==='margins'&&(
        <DataCard title="💰 Profit Margin by Month">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={MONTHLY.map(m=>({...m,margin:Math.round((m.revenue-m.expenses)/m.revenue*100)}))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`${v}%`} tick={{fontSize:9}} width={35}/><Tooltip formatter={v=>`${v}%`}/>
              <Line type="monotone" dataKey="margin" stroke="#10b981" strokeWidth={2.5} dot={{r:4}} name="Net Margin"/>
            </LineChart>
          </ResponsiveContainer>
        </DataCard>
      )}
    </div>
  );
}
