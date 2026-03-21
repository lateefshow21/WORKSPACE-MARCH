import { useState, useEffect } from 'react';
import { shipmentsApi, paymentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const MONTHLY = [
  {m:'May',earnings:148000,jobs:6},{m:'Jun',earnings:184000,jobs:8},{m:'Jul',earnings:162000,jobs:7},
  {m:'Aug',earnings:224000,jobs:10},{m:'Sep',earnings:198000,jobs:9},{m:'Oct',earnings:256000,jobs:11},
];
const RECENT = [
  {shipmentNumber:'SHIP-002400',route:'Lafia, Nasarawa → Lagos',pay:62560,platformFee:5440,status:'paid',closedAt:'2023-10-08'},
  {shipmentNumber:'SHIP-002401',route:'Kaduna → Abuja, FCT',pay:27600,platformFee:2400,status:'paid',closedAt:'2023-10-10'},
  {shipmentNumber:'SHIP-002408',route:'Jos, Plateau → Wuse II, FCT',pay:25760,platformFee:2240,status:'paid',closedAt:'2023-10-10'},
  {shipmentNumber:'SHIP-002411',route:'Karu, Nasarawa → Garki, FCT',pay:41400,platformFee:3600,status:'processing',closedAt:null},
];

export default function TransporterEarningsPage() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({ totalEarned:1172560, completed:22, active:2, avgJobValue:53344 });

  useEffect(() => {
    shipmentsApi.transporterStats().then(r => { if (r.data?.data) setStats(r.data.data); });
  }, []);

  const totalGMV = MONTHLY.reduce((s, m) => s + m.earnings, 0);
  const growth = Math.round(((MONTHLY[5].earnings - MONTHLY[4].earnings) / MONTHLY[4].earnings) * 100);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">💰 Earnings</h1><p className="text-sm text-[rgb(var(--c-muted))]">Your delivery earnings · Platform fee: 8% of agreed price</p></div>
        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl px-4 py-2 text-center">
          <p className="text-[9px] text-amber-700 uppercase tracking-wider font-bold">Balance (Oct)</p>
          <p className="text-xl font-extrabold text-amber-700">₦{(stats.totalEarned || 1172560).toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Earned" value={`₦${(stats.totalEarned||1172560).toLocaleString()}`} icon="💰" color="amber" trendValue={`+${growth}%`} trend="up"/>
        <KPICard title="Completed Jobs" value={stats.completed || 22} icon="✅" color="green"/>
        <KPICard title="Active Jobs" value={stats.active || 2} icon="🚛" color="blue"/>
        <KPICard title="Avg Job Value" value={`₦${(stats.avgJobValue||53344).toLocaleString()}`} icon="📊" color="teal"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'history',label:'💳 Payment History'}]} active={tab} onChange={setTab}/>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <DataCard title="📈 Monthly Earnings Trend" className="lg:col-span-3">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}>
                <defs>
                  <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`, 'Earnings']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Area type="monotone" dataKey="earnings" stroke="#f59e0b" strokeWidth={3} fill="url(#earnGrad)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Earnings Summary" className="lg:col-span-2">
            <div className="space-y-2">
              {[
                ['Total GMV (6 months)', `₦${totalGMV.toLocaleString()}`, null],
                ['Platform Fees (8%)', `-₦${Math.round(totalGMV * 0.08).toLocaleString()}`, 'red'],
                ['Net Earnings', `₦${Math.round(totalGMV * 0.92).toLocaleString()}`, 'green'],
                ['Best Month', 'Oct — ₦256K', 'green'],
                ['Growth MoM', `+${growth}%`, 'green'],
                ['Avg per Job', `₦${(stats.avgJobValue||53344).toLocaleString()}`, null],
              ].map(([k,v,c]) => (
                <div key={k} className="flex justify-between items-center py-2 border-b border-[rgb(var(--c-border))] last:border-0 text-sm">
                  <span className="text-[rgb(var(--c-muted))]">{k}</span>
                  <span className={`font-extrabold ${c==='green'?'text-green-600':c==='red'?'text-red-500':''}`}>{v}</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'history' && (
        <DataCard title="💳 Job Payment Records">
          <div className="space-y-2">
            {RECENT.map((r, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))]">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${r.status==='paid'?'bg-green-100 dark:bg-green-900/20':'bg-amber-100 dark:bg-amber-900/20'}`}>{r.status==='paid'?'💰':'⏳'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm"><code className="text-amber-700">{r.shipmentNumber}</code></p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{r.route} · Fee: -₦{Number(r.platformFee).toLocaleString()} · {r.closedAt ? new Date(r.closedAt).toLocaleDateString() : 'In progress'}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className={`font-extrabold ${r.status==='paid'?'text-green-600':'text-amber-600'}`}>₦{Number(r.pay).toLocaleString()}</p>
                  <Badge color={r.status==='paid'?'green':'amber'} dot size="xs">{r.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}
    </div>
  );
}
