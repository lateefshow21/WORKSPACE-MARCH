import { useState, useEffect } from 'react';
import { DataCard, KPICard, Badge, Tabs } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const MONTHLY=[{m:'May',gross:1248000,fees:99840,net:1148160},{m:'Jun',gross:1680000,fees:134400,net:1545600},{m:'Jul',gross:1456000,fees:116480,net:1339520},{m:'Aug',gross:2184000,fees:174720,net:2009280},{m:'Sep',gross:1920000,fees:153600,net:1766400},{m:'Oct',gross:2592000,fees:207360,net:2384640}];
const PENDING=[
  {orderId:'ORD-002412',buyer:'FoodMart PLC',  amount:200500,dueDate:'Nov 1', status:'processing'},
  {orderId:'ORD-002408',buyer:"Mama's Kitchen",amount:94500, dueDate:'Nov 1', status:'processing'},
  {orderId:'ORD-002411',buyer:'Kano Wholesale',amount:180000,dueDate:'Nov 1', status:'processing'},
];
const HISTORY=[
  {batchId:'BATCH-OCT-1',processedAt:'2024-10-01',amount:620000,status:'paid',orders:5},
  {batchId:'BATCH-SEP-2',processedAt:'2024-09-15',amount:842000,status:'paid',orders:7},
  {batchId:'BATCH-SEP-1',processedAt:'2024-09-01',amount:724000,status:'paid',orders:6},
];

export default function FarmerEarningsPage() {
  const [tab,setTab]=useState('overview');
  const [data,setData]=useState({totalGross:11080000,totalNet:10193600,totalFees:886400,pendingAmount:475000,nextPayout:'Nov 1, 2024'});

  useEffect(()=>{ v19Api.farmEarnings().then(r=>{if(r.data?.data)setData(r.data.data);}); },[]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">💰 Farm Earnings</h1><p className="text-sm text-[rgb(var(--c-muted))]">Revenue · Payouts · Fee breakdown — v20 Ultimate</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">Gross Revenue (YTD)</p><p className="text-2xl font-extrabold">₦{((data.totalGross||11080000)/1000000).toFixed(1)}M</p></div>
        <KPICard title="Net Earnings"    value={`₦${((data.totalNet||10193600)/1000000).toFixed(1)}M`}  icon="✅" color="teal"   subtitle="After platform fees"/>
        <KPICard title="Pending Payout"  value={`₦${((data.pendingAmount||475000)/1000).toFixed(0)}K`}  icon="⏳" color="amber"  subtitle={`Due: ${data.nextPayout||'Nov 1'}`}/>
        <KPICard title="Fees Paid"       value={`₦${((data.totalFees||886400)/1000).toFixed(0)}K`}       icon="💸" color="red"   subtitle="Platform transaction fee"/>
      </div>
      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'pending',label:'⏳ Pending'},{value:'history',label:'✅ History'}]} active={tab} onChange={setTab}/>
      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly Gross vs Net">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Bar dataKey="gross" fill="#10b981" radius={[4,4,0,0]} name="Gross"/><Bar dataKey="net" fill="#6366f1" radius={[4,4,0,0]} name="Net"/></BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="💸 Fees Paid per Month">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}><defs><linearGradient id="fg2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f87171" stopOpacity={0.3}/><stop offset="95%" stopColor="#f87171" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:9}} width={50}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
                <Area type="monotone" dataKey="fees" stroke="#f87171" strokeWidth={2} fill="url(#fg2)" name="Fees"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}
      {tab==='pending'&&(
        <div className="space-y-3">
          <div className="p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-200 text-sm font-semibold text-amber-800 dark:text-amber-300">⏳ Next payout batch: {data.nextPayout||'Nov 1, 2024'} · Estimated: ₦{((data.pendingAmount||475000)/1000).toFixed(0)}K</div>
          {PENDING.map(p=>(
            <div key={p.orderId} className="flex items-center justify-between p-3 rounded-xl border border-[rgb(var(--c-border))]">
              <div><p className="font-semibold text-sm">{p.buyer}</p><p className="text-xs text-[rgb(var(--c-muted))]"><code className="font-mono text-blue-600">{p.orderId}</code> · Due: {p.dueDate}</p></div>
              <div className="text-right"><p className="font-black text-green-600">₦{p.amount.toLocaleString()}</p><Badge color="amber" size="xs">{p.status}</Badge></div>
            </div>
          ))}
        </div>
      )}
      {tab==='history'&&(
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">{['Batch','Date','Amount','Orders','Status'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}</tr></thead>
            <tbody>{HISTORY.map(h=>(
              <tr key={h.batchId} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                <td className="py-2.5 pr-4 font-mono text-xs">{h.batchId}</td>
                <td className="py-2.5 pr-4">{h.processedAt}</td>
                <td className="py-2.5 pr-4 font-bold text-green-600">₦{h.amount.toLocaleString()}</td>
                <td className="py-2.5 pr-4">{h.orders}</td>
                <td className="py-2.5"><Badge color="green" size="xs">✅ {h.status}</Badge></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
