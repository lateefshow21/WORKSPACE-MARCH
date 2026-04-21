import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { KPICard, DataCard, Badge, Button, AlertBanner, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SPEND_DATA = [
  {m:'May',spend:840000,orders:3},{m:'Jun',spend:1240000,orders:5},{m:'Jul',spend:980000,orders:4},
  {m:'Aug',spend:1480000,orders:6},{m:'Sep',spend:1820000,orders:7},{m:'Oct',spend:2040000,orders:8},
];

const ACTIVE_ORDERS = [
  {id:'ORD-002411',farmer:'Agrifuture Farm (Nasarawa)',product:'Rice FARO 44 — 400 bags',amount:1920000,status:'in_transit',eta:'Today 14:00'},
  {id:'ORD-002408',farmer:'GreenHarvest Ltd',product:'Dried Chilli — 100 kg',amount:240000,status:'preparing',eta:'Oct 18'},
  {id:'ORD-002405',farmer:'Plateau Farms Co.',product:'Potato — 20 bags',amount:116000,status:'confirmed',eta:'Oct 20'},
];

const STATUS_COLORS = {confirmed:'blue',preparing:'teal',in_transit:'indigo',delivered:'green',completed:'green'};

export default function BuyerDashboard() {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState('overview');

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">👋 Welcome, {user?.name?.split(' ')[0]}</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">{profile?.companyName || 'My Company'} · Buyer Dashboard</p>
        </div>
        <div className="flex gap-2">
          <Link to="/marketplace"><Button>🛍️ Browse Marketplace</Button></Link>
        </div>
      </div>

      {!profile?.verified && (
        <AlertBanner type="warning" title="Account Pending Verification" message="Our team is reviewing your buyer account. You can browse the marketplace but cannot place orders until verified." dismissible/>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Orders" value="3" icon="📋" color="blue" trendValue="+1" trend="up" subtitle="vs last week"/>
        <KPICard title="Spend This Month" value="₦2.04M" icon="💰" color="green" trendValue="+12%" trend="up" subtitle="vs last month"/>
        <KPICard title="Pending Deliveries" value="2" icon="🚛" color="teal" subtitle="ETAs within 5 days"/>
        <KPICard title="Verified Suppliers" value="8" icon="✅" color="amber" subtitle="Farmers you've ordered from"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'orders',label:'📋 Active Orders'},{value:'spending',label:'💰 Spending Analysis'}]} active={tab} onChange={setTab}/>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📦 Active Orders">
            <div className="space-y-3">
              {ACTIVE_ORDERS.map(o=>(
                <div key={o.id} className="flex items-center gap-3 p-3 rounded-2xl border border-[rgb(var(--c-border))] hover:border-blue-200 transition">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <code className="text-[9px] font-mono text-blue-600">{o.id}</code>
                      <Badge color={STATUS_COLORS[o.status]||'gray'} dot size="xs">{o.status.replace(/_/g,' ')}</Badge>
                    </div>
                    <p className="font-bold text-xs truncate">{o.product}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{o.farmer}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-extrabold text-green-600">₦{o.amount.toLocaleString()}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">ETA {o.eta}</p>
                  </div>
                </div>
              ))}
              <Link to="/buyer/orders" className="block text-center text-xs text-blue-600 font-bold hover:underline mt-2">View all orders →</Link>
            </div>
          </DataCard>

          <DataCard title="💰 Monthly Spend Trend">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={SPEND_DATA}>
                <defs><linearGradient id="buyerSpend" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="m" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
                <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
                <Area type="monotone" dataKey="spend" name="Spend" stroke="#3b82f6" strokeWidth={2.5} fill="url(#buyerSpend)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>

          <DataCard title="🛍️ Quick Actions" className="lg:col-span-2">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {icon:'🛍️',label:'Browse Products',to:'/marketplace',color:'blue'},
                {icon:'📋',label:'Track Orders',to:'/buyer/orders',color:'teal'},
                {icon:'🚛',label:'Track Deliveries',to:'/buyer/shipments',color:'indigo'},
                {icon:'💳',label:'Payments',to:'/buyer/payments',color:'green'},
              ].map(a=>(
                <Link key={a.label} to={a.to} className={`flex items-center gap-2.5 p-3 rounded-2xl border border-[rgb(var(--c-border))] hover:border-${a.color}-300 bg-${a.color}-50/20 transition`}>
                  <span className="text-xl">{a.icon}</span>
                  <span className="font-semibold text-xs">{a.label}</span>
                </Link>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-3">
          {ACTIVE_ORDERS.map(o=>(
            <div key={o.id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))]">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <code className="text-[9px] font-mono text-blue-600">{o.id}</code>
                    <Badge color={STATUS_COLORS[o.status]||'gray'} dot size="xs">{o.status.replace(/_/g,' ')}</Badge>
                  </div>
                  <p className="font-extrabold">{o.product}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">From: {o.farmer}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-green-600">₦{o.amount.toLocaleString()}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">ETA: {o.eta}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary">Track Shipment</Button>
                <Button size="sm" variant="secondary">Contact Farmer</Button>
                {o.status==='delivered' && <Button size="sm">Confirm Receipt</Button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'spending' && (
        <DataCard title="📊 Spend by Category — Oct 2023">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            {[['Grains & Cereals','₦1.92M','48%','green'],['Spices','₦672K','17%','red'],['Vegetables','₦252K','6%','teal'],['Others','₦196K','5%','gray']].map(([k,v,p,c])=>(
              <div key={k} className={`p-3 rounded-xl bg-${c}-50 dark:bg-${c}-900/10 border border-[rgb(var(--c-border))]`}>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{k}</p>
                <p className="font-extrabold text-lg">{v}</p>
                <p className="text-[9px] font-bold text-green-600">{p} of spend</p>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={SPEND_DATA}>
              <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
              <Bar dataKey="spend" name="Spend" fill="#3b82f6" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </DataCard>
      )}
    </div>
  );
}
