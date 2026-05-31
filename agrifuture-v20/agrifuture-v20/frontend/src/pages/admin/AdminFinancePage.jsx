import { useState, useEffect } from 'react';
import { paymentsApi } from '../../lib/roleApi.js';
import { DataCard, KPICard, Badge } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

const MONTHLY = [
  {m:'May',gmv:6480000,commission:194400,transportFees:311040,netRevenue:505440,orders:28},
  {m:'Jun',gmv:7460000,commission:223800,transportFees:357960,netRevenue:581760,orders:34},
  {m:'Jul',gmv:6800000,commission:204000,transportFees:326400,netRevenue:530400,orders:31},
  {m:'Aug',gmv:8300000,commission:249000,transportFees:398400,netRevenue:647400,orders:38},
  {m:'Sep',gmv:9380000,commission:281400,transportFees:450240,netRevenue:731640,orders:42},
  {m:'Oct',gmv:10160000,commission:304800,transportFees:487680,netRevenue:792480,orders:48},
];
const BY_CATEGORY = [{name:'Grain',value:18400000,color:'#10b981'},{name:'Spice',value:11200000,color:'#f59e0b'},{name:'Legume',value:7300000,color:'#3b82f6'},{name:'Tuber',value:4800000,color:'#8b5cf6'},{name:'Other',value:6880000,color:'#6b7280'}];
const TOP_FARMERS = [{name:'Agrifuture Farm',gmv:12400000,orders:62,pct:25.5},{name:'Kano Grain Ltd',gmv:8200000,orders:41,pct:16.9},{name:'Plateau Veg Farm',gmv:6800000,orders:34,pct:14.0},{name:'Benue Bean Farm',gmv:5400000,orders:27,pct:11.1},{name:'SpiceWorld Supply',gmv:3800000,orders:19,pct:7.8}];
const TOP_BUYERS = [{name:'FoodMart PLC',gmv:14600000,orders:73},{name:'Kano Wholesale Ltd',gmv:9200000,orders:46},{name:'NairaProtein Foods',gmv:7100000,orders:35},{name:'SpiceWorld Export',gmv:4800000,orders:24},{name:"Mama's Kitchen",gmv:3200000,orders:16}];

export default function AdminFinancePage() {
  const [tab, setTab] = useState('overview');
  const [period, setPeriod] = useState('6m');

  const totalGMV       = MONTHLY.reduce((s,m)=>s+m.gmv,0);
  const totalCommission= MONTHLY.reduce((s,m)=>s+m.commission,0);
  const totalTransFees = MONTHLY.reduce((s,m)=>s+m.transportFees,0);
  const totalRevenue   = MONTHLY.reduce((s,m)=>s+m.netRevenue,0);
  const totalOrders    = MONTHLY.reduce((s,m)=>s+m.orders,0);
  const growth         = Math.round(((MONTHLY[5].gmv-MONTHLY[4].gmv)/MONTHLY[4].gmv)*100);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💰 Platform Finance</h1><p className="text-sm text-[rgb(var(--c-muted))]">GMV · Commission (3%) · Transport fees (8%) · Net revenue</p></div>
        <div className="flex gap-1.5">{['3m','6m','1y'].map(p=><button key={p} onClick={()=>setPeriod(p)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${period===p?'bg-purple-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{p}</button>)}</div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-4 text-white">
          <p className="text-xs opacity-80 mb-1">Total GMV</p>
          <p className="text-3xl font-extrabold">₦{(totalGMV/1000000).toFixed(1)}M</p>
          <p className="text-xs mt-1 opacity-70">+{growth}% vs prev month</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white">
          <p className="text-xs opacity-80 mb-1">Platform Revenue</p>
          <p className="text-3xl font-extrabold">₦{(totalRevenue/1000000).toFixed(2)}M</p>
          <p className="text-xs mt-1 opacity-70">Commission + Transport fees</p>
        </div>
        <KPICard title="Commission (3%)" value={`₦${(totalCommission/1000000).toFixed(2)}M`} icon="📊" color="blue"/>
        <KPICard title="Transport Fees (8%)" value={`₦${(totalTransFees/1000000).toFixed(2)}M`} icon="🚛" color="amber"/>
      </div>

      <div className="flex gap-1.5 flex-wrap">{[['overview','📊 Overview'],['breakdown','📋 Breakdown'],['leaderboard','🏆 Leaderboard'],['categories','🗂️ Categories']].map(([v,l])=><button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-purple-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>)}</div>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <DataCard title="📈 GMV Trend" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={MONTHLY}>
                <defs><linearGradient id="fing" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'GMV']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Area type="monotone" dataKey="gmv" stroke="#8b5cf6" strokeWidth={3} fill="url(#fing)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🗂️ GMV by Category">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={BY_CATEGORY} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>{BY_CATEGORY.map((b,i)=><Cell key={i} fill={b.color}/>)}</Pie><Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`]}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='breakdown'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📊 Revenue Streams">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`]} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Legend wrapperStyle={{fontSize:'10px'}}/>
                <Bar dataKey="commission" stackId="a" fill="#3b82f6" name="Commission (3%)"/>
                <Bar dataKey="transportFees" stackId="a" fill="#f59e0b" radius={[5,5,0,0]} name="Transport Fees (8%)"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📋 Monthly Breakdown">
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-5 gap-2 text-[9px] font-bold text-[rgb(var(--c-muted))] uppercase pb-1 border-b border-[rgb(var(--c-border))]">
                {['Month','GMV','Commission','Trans.Fees','Net Rev'].map(h=><span key={h}>{h}</span>)}
              </div>
              {MONTHLY.map(m=>(
                <div key={m.m} className="grid grid-cols-5 gap-2 py-1.5 border-b border-[rgb(var(--c-border))] last:border-0 hover:bg-[rgb(var(--c-bg))] px-1 rounded-lg transition">
                  <span className="font-bold">{m.m}</span>
                  <span>₦{(m.gmv/1000000).toFixed(1)}M</span>
                  <span className="text-blue-600">₦{(m.commission/1000).toFixed(0)}K</span>
                  <span className="text-amber-600">₦{(m.transportFees/1000).toFixed(0)}K</span>
                  <span className="font-extrabold text-green-600">₦{(m.netRevenue/1000).toFixed(0)}K</span>
                </div>
              ))}
              <div className="grid grid-cols-5 gap-2 py-2 font-extrabold text-sm border-t-2 border-[rgb(var(--c-border))] mt-1">
                <span>Total</span>
                <span className="text-purple-600">₦{(totalGMV/1000000).toFixed(1)}M</span>
                <span className="text-blue-600">₦{(totalCommission/1000).toFixed(0)}K</span>
                <span className="text-amber-600">₦{(totalTransFees/1000).toFixed(0)}K</span>
                <span className="text-green-600">₦{(totalRevenue/1000).toFixed(0)}K</span>
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {tab==='leaderboard'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🏆 Top Farmers by GMV">
            <div className="space-y-3 pt-1">
              {TOP_FARMERS.map((f,i)=>(
                <div key={f.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <div className="flex items-center gap-2"><span className={`font-extrabold text-xs ${i===0?'text-amber-500':i===1?'text-gray-400':i===2?'text-amber-700':'text-[rgb(var(--c-muted))]'}`}>{i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`}</span><span className="font-semibold">{f.name}</span></div>
                    <div className="text-right"><span className="font-extrabold text-green-600">₦{(f.gmv/1000000).toFixed(1)}M</span><span className="text-[9px] text-[rgb(var(--c-muted))] ml-2">{f.orders} orders</span></div>
                  </div>
                  <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2"><div className="h-2 rounded-full bg-green-500 transition-all" style={{width:`${f.pct}%`}}/></div>
                  <p className="text-[8px] text-[rgb(var(--c-muted))] mt-0.5">{f.pct}% of total GMV</p>
                </div>
              ))}
            </div>
          </DataCard>
          <DataCard title="🏆 Top Buyers by Spend">
            <div className="space-y-3 pt-1">
              {TOP_BUYERS.map((b,i)=>(
                <div key={b.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <div className="flex items-center gap-2"><span className={`font-extrabold text-xs ${i===0?'text-amber-500':i===1?'text-gray-400':i===2?'text-amber-700':'text-[rgb(var(--c-muted))]'}`}>{i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`}</span><span className="font-semibold">{b.name}</span></div>
                    <div className="text-right"><span className="font-extrabold text-blue-600">₦{(b.gmv/1000000).toFixed(1)}M</span><span className="text-[9px] text-[rgb(var(--c-muted))] ml-2">{b.orders} orders</span></div>
                  </div>
                  <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2"><div className="h-2 rounded-full bg-blue-500 transition-all" style={{width:`${(b.gmv/TOP_BUYERS[0].gmv)*100}%`}}/></div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab==='categories'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🗂️ GMV by Category">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart><Pie data={BY_CATEGORY} cx="50%" cy="50%" outerRadius={90} dataKey="value" nameKey="name" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`}>{BY_CATEGORY.map((b,i)=><Cell key={i} fill={b.color}/>)}</Pie><Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'GMV']}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Category Performance">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={BY_CATEGORY} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis type="number" tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(0)}M`}/>
                <YAxis type="category" dataKey="name" tick={{fontSize:10}} axisLine={false} tickLine={false} width={60}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'GMV']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Bar dataKey="value" radius={[0,6,6,0]}>
                  {BY_CATEGORY.map((b,i)=><Cell key={i} fill={b.color}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}
    </div>
  );
}
