import { useState, useEffect } from 'react';
import { DataCard, KPICard, Badge, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, PieChart, Pie, Cell } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const MONTHLY=[{m:'May',gmv:8240000,fees:659200,net:528640},{m:'Jun',gmv:10800000,fees:864000,net:691200},{m:'Jul',gmv:9600000,fees:768000,net:614400},{m:'Aug',gmv:13200000,fees:1056000,net:844800},{m:'Sep',gmv:11400000,fees:912000,net:729600},{m:'Oct',gmv:15600000,fees:1248000,net:998400}];
const BY_ROLE=[{name:'Farmer',value:58400000,color:'#10b981'},{name:'Buyer',value:32800000,color:'#3b82f6'},{name:'Transporter',value:9600000,color:'#f59e0b'}];
const TOP_FARMERS=[{name:'Emeka Obi',gmv:11080000,fee:886400,orders:80},{name:'Yakubu Lawan',gmv:9600000,fee:768000,orders:68},{name:'Adeola Fashola',gmv:5400000,fee:432000,orders:42},{name:'Adamu Sule',gmv:4200000,fee:336000,orders:35}];
const FEE_BREAKDOWN=[{category:'Transaction Fees (8%)',amount:4272000,pct:63},{category:'Subscription Plans',amount:1440000,pct:21},{category:'Premium Listings',amount:720000,pct:11},{category:'Other',amount:336000,pct:5}];

export default function AdminRevenueAnalyticsPage() {
  const [tab,setTab]=useState('overview');
  const [data,setData]=useState({gmvYtd:68800000,feesYtd:5504000,netYtd:4403200,activeUsers:2419,growth:18.4,monthly:MONTHLY});

  useEffect(()=>{
    v19Api.revenueOverview().then(r=>{if(r.data?.data)setData(r.data.data);});
  },[]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📈 Revenue Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Platform GMV · Fee revenue · Growth metrics — v19 Platinum</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">GMV (YTD)</p><p className="text-2xl font-extrabold">₦{((data.gmvYtd||68800000)/1000000).toFixed(1)}M</p><p className="text-xs mt-1 text-green-200">↑ +{data.growth}% growth</p></div>
        <KPICard title="Platform Fees"  value={`₦${((data.feesYtd||5504000)/1000000).toFixed(1)}M`} icon="💰" color="blue"   subtitle="8% transaction fee"/>
        <KPICard title="Net Revenue"    value={`₦${((data.netYtd||4403200)/1000000).toFixed(1)}M`}  icon="💸" color="purple" subtitle="After payouts"/>
        <KPICard title="Active Users"   value={(data.activeUsers||2419).toLocaleString()} icon="👥" color="teal" subtitle="This month"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 GMV & Fees'},{value:'breakdown',label:'🥧 Breakdown'},{value:'farmers',label:'🌾 Top Farmers'},{value:'fees',label:'💰 Fee Sources'}]} active={tab} onChange={setTab}/>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly GMV & Fees">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={data.monthly||MONTHLY}><defs>
                <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
              </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Legend/>
                <Area type="monotone" dataKey="gmv"  stroke="#10b981" strokeWidth={2} fill="url(#gg)" name="GMV"/>
                <Area type="monotone" dataKey="fees" stroke="#3b82f6" strokeWidth={2} fill="url(#fg)" name="Fees"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="💸 Net Revenue per Month">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.monthly||MONTHLY}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Bar dataKey="net" fill="#8b5cf6" radius={[4,4,0,0]} name="Net Revenue"/></BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='breakdown'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🥧 GMV by User Role">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={BY_ROLE} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                {BY_ROLE.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📋 Role Summary">
            <div className="space-y-3 pt-2">
              {BY_ROLE.map(r=>(
                <div key={r.name} className="flex items-center gap-3">
                  <span className="text-xs w-24 shrink-0">{r.name}s</span>
                  <div className="flex-1 h-3 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden"><div className="h-full rounded-full" style={{width:`${Math.round(r.value/BY_ROLE.reduce((s,x)=>s+x.value,0)*100)}%`,background:r.color}}/></div>
                  <span className="text-xs font-bold w-20 text-right">₦{(r.value/1000000).toFixed(1)}M</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab==='farmers'&&(
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
              {['Rank','Farmer','GMV','Fees Earned','Orders'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
            </tr></thead>
            <tbody>
              {TOP_FARMERS.map((f,i)=>(
                <tr key={f.name} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                  <td className="py-2.5 pr-4"><span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white inline-flex ${i===0?'bg-amber-400':i===1?'bg-gray-400':i===2?'bg-amber-600':'bg-gray-200 text-gray-600'}`}>#{i+1}</span></td>
                  <td className="py-2.5 pr-4 font-bold">{f.name}</td>
                  <td className="py-2.5 pr-4 font-semibold text-green-600">₦{(f.gmv/1000000).toFixed(1)}M</td>
                  <td className="py-2.5 pr-4 text-blue-600">₦{(f.fee/1000).toFixed(0)}K</td>
                  <td className="py-2.5 pr-4">{f.orders}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab==='fees'&&(
        <DataCard title="💰 Fee Revenue Sources">
          <div className="space-y-3 py-2">
            {FEE_BREAKDOWN.map(f=>(
              <div key={f.category} className="flex items-center gap-3 p-3 rounded-xl border border-[rgb(var(--c-border))]">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1"><span className="text-sm font-semibold">{f.category}</span><span className="font-black text-green-600">₦{(f.amount/1000000).toFixed(2)}M</span></div>
                  <div className="h-2 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden"><div className="h-full rounded-full bg-green-500" style={{width:`${f.pct}%`}}/></div>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{f.pct}% of total fee revenue</p>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}
    </div>
  );
}
