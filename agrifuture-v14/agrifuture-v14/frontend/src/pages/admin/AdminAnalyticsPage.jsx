import { useState } from 'react';
import { KPICard, DataCard, Tabs } from '../../components/ui/index.jsx';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

const GMV = [{m:'May',v:6480000},{m:'Jun',v:7460000},{m:'Jul',v:6800000},{m:'Aug',v:8300000},{m:'Sep',v:9380000},{m:'Oct',v:10160000}];
const ORDERS = [{m:'May',orders:28},{m:'Jun',orders:34},{m:'Jul',orders:31},{m:'Aug',orders:38},{m:'Sep',orders:42},{m:'Oct',orders:48}];
const CAT_SALES = [{name:'Grain',value:38},{name:'Spice',value:24},{name:'Vegetable',value:18},{name:'Legume',value:12},{name:'Other',value:8}];
const CATS = ['#10b981','#f59e0b','#3b82f6','#8b5cf6','#6b7280'];
const USER_GROWTH = [{m:'May',farmers:920,buyers:620,transporters:210},{m:'Jun',farmers:990,buyers:680,transporters:238},{m:'Jul',farmers:1050,buyers:730,transporters:259},{m:'Aug',farmers:1120,buyers:778,transporters:280},{m:'Sep',farmers:1190,buyers:815,transporters:302},{m:'Oct',farmers:1248,buyers:842,transporters:317}];

export default function AdminAnalyticsPage() {
  const [tab, setTab] = useState('gmv');
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Platform Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Real-time insights on GMV, users, orders, and categories</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="GMV Growth MoM" value="+8.3%" icon="📈" color="green" trendValue="+8.3%" trend="up"/>
        <KPICard title="Order Growth MoM" value="+14.3%" icon="📋" color="blue" trendValue="+14.3%" trend="up"/>
        <KPICard title="User Growth MoM" value="+42 users" icon="👥" color="purple" trendValue="+1.8%" trend="up"/>
        <KPICard title="Avg Order Value" value="₦211K" icon="💰" color="teal"/>
      </div>
      <Tabs tabs={[{value:'gmv',label:'💰 GMV'},{value:'orders',label:'📋 Orders'},{value:'users',label:'👥 Users'},{value:'categories',label:'🌾 Categories'}]} active={tab} onChange={setTab}/>
      {tab === 'gmv' && (
        <DataCard title="💰 GMV Trend — 6 Months">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={GMV}><CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
              <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
              <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'GMV']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
              <Line type="monotone" dataKey="v" stroke="#10b981" strokeWidth={3} dot={{r:5,fill:'#10b981'}}/>
            </LineChart>
          </ResponsiveContainer>
        </DataCard>
      )}
      {tab === 'orders' && (
        <DataCard title="📋 Orders Per Month">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={ORDERS}><CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
              <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip/>
              <Bar dataKey="orders" fill="#3b82f6" radius={[5,5,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </DataCard>
      )}
      {tab === 'users' && (
        <DataCard title="👥 User Growth by Role">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={USER_GROWTH}><CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
              <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
              <Legend wrapperStyle={{fontSize:'10px'}}/>
              <Line type="monotone" dataKey="farmers" stroke="#10b981" strokeWidth={2} name="Farmers"/>
              <Line type="monotone" dataKey="buyers" stroke="#3b82f6" strokeWidth={2} name="Buyers"/>
              <Line type="monotone" dataKey="transporters" stroke="#f59e0b" strokeWidth={2} name="Transporters"/>
            </LineChart>
          </ResponsiveContainer>
        </DataCard>
      )}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🌾 Sales by Category">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={CAT_SALES} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({name,value})=>`${name} ${value}%`} labelLine={false}>{CAT_SALES.map((_,i)=><Cell key={i} fill={CATS[i]}/>)}</Pie><Tooltip formatter={v=>[`${v}%`,'Share']}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Category Revenue Breakdown">
            <div className="space-y-3 pt-4">
              {CAT_SALES.map((c,i) => (
                <div key={c.name}>
                  <div className="flex justify-between text-sm mb-1"><span className="font-semibold">{c.name}</span><span className="font-extrabold" style={{color:CATS[i]}}>{c.value}%</span></div>
                  <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2"><div className="h-2 rounded-full" style={{width:`${c.value}%`,backgroundColor:CATS[i]}}/></div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}
    </div>
  );
}
