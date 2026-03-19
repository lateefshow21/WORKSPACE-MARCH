import { useState, useEffect } from 'react';
import { platformApi } from '../../lib/roleApi.js';
import { DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const MONTHLY = [
  {m:'May',gmv:6480000,commission:194400,payouts:6044400},{m:'Jun',gmv:7460000,commission:223800,payouts:6958600},
  {m:'Jul',gmv:6800000,commission:204000,payouts:6348800},{m:'Aug',gmv:8300000,commission:249000,payouts:7749200},
  {m:'Sep',gmv:9380000,commission:281400,payouts:8750280},{m:'Oct',gmv:10160000,commission:304800,payouts:9476960},
];

export default function AdminFinancePage() {
  const [tab, setTab] = useState('overview');
  const totalGMV = MONTHLY.reduce((s,m)=>s+m.gmv, 0);
  const totalComm = MONTHLY.reduce((s,m)=>s+m.commission, 0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">💰 Platform Finance</h1><p className="text-sm text-[rgb(var(--c-muted))]">GMV, commissions, payouts, and financial analytics</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total GMV (6mo)" value={`₦${(totalGMV/1000000).toFixed(1)}M`} icon="💰" color="green" trendValue="+32%" trend="up"/>
        <KPICard title="Platform Revenue" value={`₦${(totalComm/1000).toFixed(0)}K`} icon="🏦" color="purple" subtitle="3% commission"/>
        <KPICard title="Farmer Payouts" value={`₦${((totalGMV*0.69)/1000000).toFixed(1)}M`} icon="👨‍🌾" color="teal"/>
        <KPICard title="Transporter Pay" value={`₦${((totalGMV*0.08)/1000000).toFixed(1)}M`} icon="🚛" color="amber"/>
      </div>
      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'monthly',label:'📅 Monthly'}]} active={tab} onChange={setTab}/>
      {tab==='overview' && (
        <DataCard title="Platform GMV & Commission — 6 Months">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={MONTHLY}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
              <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
              <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`]} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
              <Bar dataKey="gmv" fill="#10b981" radius={[5,5,0,0]} name="GMV"/>
              <Bar dataKey="commission" fill="#8b5cf6" radius={[5,5,0,0]} name="Commission"/>
            </BarChart>
          </ResponsiveContainer>
        </DataCard>
      )}
      {tab==='monthly' && (
        <div className="space-y-3">
          {MONTHLY.slice().reverse().map((m,i)=>(
            <div key={i} className="bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] p-4">
              <div className="flex justify-between items-center">
                <p className="font-extrabold text-base">{m.m} 2023</p>
                <p className="font-extrabold text-green-600 text-lg">₦{Number(m.gmv).toLocaleString()}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-3">
                {[['GMV',m.gmv,'green'],['Commission (3%)',m.commission,'purple'],['Payouts',m.payouts,'teal']].map(([k,v,c])=>(
                  <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5 text-center">
                    <p className="text-[8px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p>
                    <p className={`text-xs font-extrabold ${c==='green'?'text-green-600':c==='purple'?'text-purple-600':'text-teal-600'}`}>₦{Number(v).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
