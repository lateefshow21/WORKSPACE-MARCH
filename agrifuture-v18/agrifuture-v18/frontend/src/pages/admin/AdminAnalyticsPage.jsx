import { useState } from 'react';
import { DataCard, KPICard } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

const GROWTH = [{m:'May',farmers:1164,buyers:788,transporters:298,total:2262},{m:'Jun',farmers:1188,buyers:804,transporters:305,total:2309},{m:'Jul',farmers:1210,buyers:818,transporters:309,total:2349},{m:'Aug',farmers:1222,buyers:827,transporters:312,total:2373},{m:'Sep',farmers:1236,buyers:834,transporters:315,total:2397},{m:'Oct',farmers:1248,buyers:842,transporters:317,total:2419}];
const GMV_BY_STATE = [{state:'Nasarawa',gmv:12400000},{state:'Plateau',gmv:9800000},{state:'Kano',gmv:8200000},{state:'FCT',gmv:6800000},{state:'Benue',gmv:5400000},{state:'Lagos',gmv:4200000},{state:'Others',gmv:11780000}];
const RETENTION = [{m:'May',rate:68},{m:'Jun',rate:72},{m:'Jul',rate:70},{m:'Aug',rate:75},{m:'Sep',rate:78},{m:'Oct',rate:81}];
const CONVERSION = [{step:'Visits',count:8420},{step:'Registered',count:2419},{step:'Verified',count:1986},{step:'Active',count:1648},{step:'Repeat',count:1024}];
const DISPUTE_RATE = [{m:'May',rate:2.1},{m:'Jun',rate:1.8},{m:'Jul',rate:2.4},{m:'Aug',rate:1.9},{m:'Sep',rate:1.6},{m:'Oct',rate:1.4}];
const COLORS = ['#10b981','#3b82f6','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#6b7280'];

export default function AdminAnalyticsPage() {
  const [tab, setTab] = useState('users');

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Deep platform insights · User growth · GMV trends · Retention</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Platform MAU" value="1,648" icon="👥" color="blue" trendValue="+3.2%" trend="up"/>
        <KPICard title="User Retention" value="81%" icon="🔄" color="green" trendValue="+3pp" trend="up"/>
        <KPICard title="Dispute Rate" value="1.4%" icon="⚖️" color="teal" trendValue="-0.2pp" trend="up" subtitle="Oct"/>
        <KPICard title="Avg GMV/Order" value="₦211K" icon="📊" color="amber" trendValue="+8%" trend="up"/>
      </div>

      <div className="flex gap-1.5 flex-wrap">{[['users','👥 Users'],['geo','🗺️ Geography'],['funnel','🔽 Funnel'],['quality','⭐ Quality']].map(([v,l])=><button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-indigo-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>)}</div>

      {tab==='users'&&(
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <DataCard title="📈 User Growth by Role" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={GROWTH}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Legend wrapperStyle={{fontSize:'10px'}}/>
                <Line type="monotone" dataKey="farmers" stroke="#10b981" strokeWidth={2} dot={false} name="Farmers"/>
                <Line type="monotone" dataKey="buyers" stroke="#3b82f6" strokeWidth={2} dot={false} name="Buyers"/>
                <Line type="monotone" dataKey="transporters" stroke="#f59e0b" strokeWidth={2} dot={false} name="Transporters"/>
              </LineChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 User Retention Rate">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={RETENTION}>
                <defs><linearGradient id="retg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`} domain={[60,90]}/>
                <Tooltip formatter={v=>[`${v}%`,'Retention']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Area type="monotone" dataKey="rate" stroke="#10b981" strokeWidth={3} fill="url(#retg)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='geo'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🗺️ GMV by State">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={GMV_BY_STATE} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis type="number" tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(0)}M`}/>
                <YAxis type="category" dataKey="state" tick={{fontSize:10}} axisLine={false} tickLine={false} width={70}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'GMV']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Bar dataKey="gmv" radius={[0,6,6,0]}>
                  {GMV_BY_STATE.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🥧 State Share">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart><Pie data={GMV_BY_STATE} cx="50%" cy="50%" outerRadius={100} dataKey="gmv" nameKey="state" label={({state,percent})=>`${state} ${(percent*100).toFixed(0)}%`} labelLine={false}>{GMV_BY_STATE.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'GMV']}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='funnel'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🔽 User Conversion Funnel">
            <div className="space-y-3 pt-2">
              {CONVERSION.map((step,i)=>{
                const pct = Math.round((step.count/CONVERSION[0].count)*100);
                return (
                <div key={step.step}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold">{step.step}</span>
                    <div className="text-right"><span className="font-extrabold">{step.count.toLocaleString()}</span><span className="text-[9px] text-[rgb(var(--c-muted))] ml-2">{pct}%</span></div>
                  </div>
                  <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-3">
                    <div className="h-3 rounded-full transition-all" style={{width:`${pct}%`,backgroundColor:COLORS[i]}}/>
                  </div>
                  {i<CONVERSION.length-1&&<p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">Drop-off: {CONVERSION[i].count-CONVERSION[i+1].count} ({Math.round(((CONVERSION[i].count-CONVERSION[i+1].count)/CONVERSION[i].count)*100)}%)</p>}
                </div>
                );
              })}
            </div>
          </DataCard>
          <DataCard title="⚖️ Dispute Rate Trend">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={DISPUTE_RATE}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`} domain={[0,4]}/>
                <Tooltip formatter={v=>[`${v}%`,'Dispute Rate']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Line type="monotone" dataKey="rate" stroke="#ef4444" strokeWidth={3} dot={{fill:'#ef4444',strokeWidth:2,r:4}} name="Dispute Rate"/>
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3 text-xs">
              <p className="font-bold text-green-700">🎯 Dispute rate trending DOWN</p>
              <p className="text-green-600">From 2.1% → 1.4% — improved mediation process working.</p>
            </div>
          </DataCard>
        </div>
      )}

      {tab==='quality'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="⭐ Platform Quality Metrics">
            <div className="space-y-4 pt-1">
              {[['Avg Farmer Rating','4.72 / 5','⭐','green'],['Avg Transporter Rating','4.61 / 5','🚛','amber'],['On-Time Delivery Rate','87.4%','⏰','blue'],['Order Completion Rate','92.1%','✅','teal'],['Avg Resolution Time','38.4 hrs','⚖️','purple'],['Repeat Buyer Rate','62.3%','🔄','indigo']].map(([k,v,icon,c])=>(
                <div key={k} className={`flex items-center justify-between p-3 rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))]`}>
                  <div className="flex items-center gap-2"><span>{icon}</span><span className="font-semibold text-sm">{k}</span></div>
                  <span className={`font-extrabold text-base ${c==='green'?'text-green-600':c==='amber'?'text-amber-600':c==='blue'?'text-blue-600':c==='teal'?'text-teal-600':c==='purple'?'text-purple-600':'text-indigo-600'}`}>{v}</span>
                </div>
              ))}
            </div>
          </DataCard>
          <DataCard title="📊 Quality vs Industry Benchmark">
            <div className="space-y-3 pt-2">
              {[['Farmer Rating','4.72','4.10','green'],['Delivery Rate','87.4%','79.2%','blue'],['Dispute Rate','1.4%','3.8%','teal'],['Completion Rate','92.1%','84.5%','amber']].map(([m,ours,industry,c])=>(
                <div key={m} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 border border-[rgb(var(--c-border))]">
                  <p className="text-xs font-bold mb-2">{m}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div><p className="text-[9px] text-[rgb(var(--c-muted))] mb-0.5">Agrifuture</p><p className={`font-extrabold ${c==='green'?'text-green-600':c==='blue'?'text-blue-600':c==='teal'?'text-teal-600':'text-amber-600'}`}>{ours}</p></div>
                    <div><p className="text-[9px] text-[rgb(var(--c-muted))] mb-0.5">Industry Avg</p><p className="font-bold text-[rgb(var(--c-muted))]">{industry}</p></div>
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
