import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { KPICard, DataCard, Badge, Button, AlertBanner, Tabs } from '../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';

const REVENUE_DATA=[{m:'May',r:1248000,o:9},{m:'Jun',r:1680000,o:12},{m:'Jul',r:1456000,o:11},{m:'Aug',r:2184000,o:16},{m:'Sep',r:1920000,o:14},{m:'Oct',r:2592000,o:18}];
const CROP_MIX=[{name:'Rice FARO 44',value:7200000,color:'#10b981'},{name:'Dried Chilli',value:2640000,color:'#f59e0b'},{name:'Moringa',value:840000,color:'#6366f1'},{name:'Irish Potato',value:400000,color:'#f87171'}];
const SCORECARD=[{subject:'Revenue',A:91},{subject:'Fulfilment',A:88},{subject:'Quality',A:94},{subject:'Delivery',A:84},{subject:'Satisfaction',A:92},{subject:'Sustainability',A:72}];
const ACTIVE_ORDERS=[
  {id:'ORD-002412',buyer:'FoodMart PLC',product:'Rice FARO 44 — 40 bags',amount:200500,status:'pending',eta:'Today'},
  {id:'ORD-002411',buyer:'Kano Wholesale',product:'Dried Chilli — 120 kg',amount:300000,status:'in_transit',eta:'Oct 17'},
  {id:'ORD-002408',buyer:"Mama's Kitchen",product:'Cabbage — 50 crates',amount:94500,status:'preparing',eta:'Oct 19'},
];
const ALERTS_DEMO=[
  {type:'warning',msg:'Organic cert expiring in 47 days — renew before Dec 31',link:'/farmer/quality-certs'},
  {type:'info',   msg:'Rice prices +6% this week in Abuja — good time to list more stock',link:'/farmer/market'},
  {type:'success',msg:'New bulk offer from FoodMart: 200kg chilli at ₦2,200/kg',link:'/farmer/bulk-pricing'},
];
const SC={pending:'amber',confirmed:'blue',in_transit:'indigo',preparing:'teal',delivered:'green',completed:'green',cancelled:'red'};

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [tab, setTab]   = useState('overview');
  const [stats, setStats] = useState({ revenue:11080000, orders:80, products:6, rating:4.9, pendingOrders:3, lowStock:2, pendingPayout:820000 });

  useEffect(()=>{
    import('../lib/roleApi.js').then(({v18Api})=>{ v18Api?.farmScorecard?.(); });
  },[]);

  const fmt = v => v>=1000000?`₦${(v/1000000).toFixed(1)}M`:v>=1000?`₦${(v/1000).toFixed(0)}K`:`₦${v}`;

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black">🌾 Farm Dashboard</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">{profile?.farmName||'My Farm'} · Agrifuture v19 Platinum</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/my-products"><Button variant="secondary" size="sm">🛒 Products</Button></Link>
          <Link to="/farmer/orders"><Button size="sm">📋 Orders {stats.pendingOrders>0&&<span className="ml-1 bg-amber-400 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{stats.pendingOrders}</span>}</Button></Link>
        </div>
      </div>

      {ALERTS_DEMO.map((a,i)=>(
        <div key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium border ${a.type==='warning'?'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300':a.type==='success'?'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300':'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300'}`}>
          <span>{a.type==='warning'?'⚠️':a.type==='success'?'🎉':'ℹ️'}</span>
          <span className="flex-1">{a.msg}</span>
          <Link to={a.link}><button className="text-xs underline opacity-80 hover:opacity-100">View →</button></Link>
        </div>
      ))}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white">
          <p className="text-xs font-semibold opacity-80 mb-1">Total Revenue (YTD)</p>
          <p className="text-2xl font-extrabold">{fmt(stats.revenue)}</p>
          <p className="text-xs mt-1 text-green-200">↑ +12% vs last year</p>
        </div>
        <KPICard title="Active Orders"      value={stats.pendingOrders} icon="📋" color="blue"   trendValue="+1" trend="up" subtitle="3 need action"/>
        <KPICard title="Products Listed"    value={stats.products}       icon="🛒" color="teal"   subtitle="4 approved, 1 pending"/>
        <KPICard title="Farmer Rating"      value={`${stats.rating}★`}   icon="⭐" color="amber"  subtitle="Based on 14 reviews"/>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Pending Payout"   value={fmt(stats.pendingPayout)} icon="💰" color="purple" subtitle="Next batch: Nov 1"/>
        <KPICard title="Low Stock Items"  value={stats.lowStock}           icon="⚠️" color="red"    subtitle="Restock needed"/>
        <KPICard title="On-Time Rate"     value="88%"                      icon="🚛" color="indigo" trendValue="-2%" trend="down" subtitle="Oct delivery"/>
        <KPICard title="Sustainability"   value="72 / 100"                 icon="🌍" color="green"  subtitle="Carbon score"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'orders',label:'📋 Orders'},{value:'analytics',label:'📈 Analytics'},{value:'scorecard',label:'🏆 Scorecard'}]} active={tab} onChange={setTab}/>

      {tab==='overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Revenue (6 Months)">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={REVENUE_DATA}><defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>[`₦${v.toLocaleString()}`,'Revenue']}/>
                <Area type="monotone" dataKey="r" stroke="#10b981" strokeWidth={2} fill="url(#rg)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🥧 Revenue by Crop">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={CROP_MIX} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={9}>
                {CROP_MIX.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='orders' && (
        <DataCard title="📋 Active Orders">
          <div className="space-y-3">
            {ACTIVE_ORDERS.map(o=>(
              <div key={o.id} className="flex items-center gap-3 p-3 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5"><code className="text-[9px] font-mono text-blue-600">{o.id}</code><Badge color={SC[o.status]||'gray'} dot size="xs">{o.status.replace(/_/g,' ')}</Badge></div>
                  <p className="text-sm font-semibold truncate">{o.buyer}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))] truncate">{o.product}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold">₦{o.amount.toLocaleString()}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">ETA: {o.eta}</p>
                </div>
                <Link to="/farmer/orders"><Button variant="secondary" size="xs">View</Button></Link>
              </div>
            ))}
          </div>
          <div className="mt-3 text-center"><Link to="/farmer/orders"><Button variant="ghost" size="sm">View all orders →</Button></Link></div>
        </DataCard>
      )}

      {tab==='analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📦 Orders per Month">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={REVENUE_DATA}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip/><Bar dataKey="o" fill="#10b981" radius={[4,4,0,0]} name="Orders"/></BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Crop Performance">
            <div className="space-y-2 pt-2">
              {[{name:'Rice FARO 44',margin:60,trend:'+6%'},{name:'Dried Chilli',margin:68,trend:'+2%'},{name:'Moringa',margin:75,trend:'+8%'},{name:'Irish Potato',margin:50,trend:'-3%'}].map(c=>(
                <div key={c.name} className="flex items-center gap-3">
                  <span className="text-xs w-28 shrink-0">{c.name}</span>
                  <div className="flex-1 h-2 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-green-400 to-emerald-500" style={{width:`${c.margin}%`}}/></div>
                  <span className="text-xs font-bold w-8">{c.margin}%</span>
                  <Badge color={c.trend.startsWith('+')?'green':'red'} size="xs">{c.trend}</Badge>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab==='scorecard' && (
        <DataCard title="🏆 Farm Performance Scorecard">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-center">
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={SCORECARD}><PolarGrid/><PolarAngleAxis dataKey="subject" tick={{fontSize:10}}/><Radar name="Score" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.25} strokeWidth={2}/><Tooltip/></RadarChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {[{l:'Revenue Growth',s:91,c:'green'},{l:'Order Fulfilment',s:88,c:'green'},{l:'Quality Score',s:94,c:'green'},{l:'On-Time Delivery',s:84,c:'amber'},{l:'Buyer Satisfaction',s:92,c:'green'},{l:'Sustainability',s:72,c:'amber'}].map(x=>(
                <div key={x.l} className="flex items-center gap-2">
                  <span className="text-xs w-36 shrink-0">{x.l}</span>
                  <div className="flex-1 h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className={`h-full rounded-full ${x.c==='green'?'bg-green-500':'bg-amber-400'}`} style={{width:`${x.s}%`}}/></div>
                  <span className={`text-xs font-bold ${x.c==='green'?'text-green-600':'text-amber-600'}`}>{x.s}</span>
                </div>
              ))}
              <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl text-center"><p className="text-xs text-green-700 dark:text-green-400 font-bold">Overall Grade: <span className="text-lg">B+</span> · 87/100</p></div>
            </div>
          </div>
        </DataCard>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[{to:'/farmer/crop-insights',icon:'🌱',label:'Crop Insights',color:'green'},{to:'/farmer/farm-analytics',icon:'📊',label:'Analytics',color:'blue'},{to:'/farmer/agri-tools',icon:'🧮',label:'Agri Tools',color:'purple'},{to:'/farmer/market',icon:'📈',label:'Market Intel',color:'amber'}].map(q=>(
          <Link key={q.to} to={q.to}><div className={`p-3 rounded-2xl border border-[rgb(var(--c-border))] hover:border-${q.color}-300 transition text-center cursor-pointer hover:shadow-sm`}><div className="text-2xl mb-1">{q.icon}</div><p className="text-xs font-bold">{q.label}</p></div></Link>
        ))}
      </div>
    </div>
  );
}
