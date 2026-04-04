import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { KPICard, DataCard, Badge, Button, AlertBanner, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const EARN_DATA = [
  {w:'W1',earn:48000,jobs:3},{w:'W2',earn:72000,jobs:5},{w:'W3',earn:56000,jobs:4},
  {w:'W4',earn:84000,jobs:6},{w:'W5',earn:96000,jobs:7},{w:'W6',earn:112000,jobs:8},
];

const ACTIVE_JOBS = [
  {id:'SHIP-002411',route:'Nasarawa → Garki Abuja',cargo:'Rice — 10 tonnes',price:85000,status:'in_transit',eta:'Today 14:00',farmer:'Agrifuture Farm',buyer:'FoodMart'},
  {id:'SHIP-002408',route:'Jos → Lagos',cargo:'Chilli — 280 kg',price:48000,status:'picked_up',eta:'Oct 18',farmer:'GreenHarvest Ltd',buyer:'SpiceWorld UK'},
];

const AVAILABLE_JOBS = [
  {id:'SHIP-002415',route:'Kaduna → Abuja',cargo:'Soybean — 5 tonnes',budget:'₦45,000 – ₦65,000',distance:'190 km',weight:'5000 kg',farmer:'Kaduna Farms Ltd',deadline:'Oct 17'},
  {id:'SHIP-002416',route:'Benue → Port Harcourt',cargo:'Cassava — 8 tonnes',budget:'₦90,000 – ₦120,000',distance:'420 km',weight:'8000 kg',farmer:'Benue Harvest Co.',deadline:'Oct 18'},
  {id:'SHIP-002417',route:'Plateau → Kano',cargo:'Tomato — 3 tonnes (refrigerated)',budget:'₦55,000 – ₦75,000',distance:'280 km',weight:'3000 kg',farmer:'Plateau Veg Farm',deadline:'Oct 17'},
];

const SC = {in_transit:'indigo',picked_up:'teal',delivered:'green',accepted:'blue'};

export default function TransporterDashboard() {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState('overview');
  const [bids, setBids] = useState({});

  const placeBid = (jobId, amount) => setBids(b => ({...b, [jobId]: amount}));

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">🚛 {user?.name?.split(' ')[0]}'s Dashboard</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">{profile?.companyName || 'My Transport'} · Transporter Portal</p>
        </div>
        <Link to="/transporter/available"><Button>🔍 Find Jobs</Button></Link>
      </div>

      {!profile?.verified && (
        <AlertBanner type="warning" title="Account Pending Verification" message="Complete your profile and license verification to start receiving job bids." dismissible/>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Jobs" value={ACTIVE_JOBS.length} icon="🚛" color="amber" subtitle="In progress"/>
        <KPICard title="Earnings (Oct)" value="₦468K" icon="💰" color="green" trendValue="+22%" trend="up"/>
        <KPICard title="On-Time Rate" value="97%" icon="✅" color="teal" trendValue="+1%" trend="up"/>
        <KPICard title="Rating" value="4.8 ★" icon="⭐" color="amber" subtitle="From 124 deliveries"/>
      </div>

      <Tabs tabs={[
        {value:'overview',label:'📊 Overview'},
        {value:'active',label:`🚛 Active Jobs (${ACTIVE_JOBS.length})`},
        {value:'available',label:`🔍 Available (${AVAILABLE_JOBS.length})`,badge:'NEW'},
        {value:'earnings',label:'💰 Earnings'},
      ]} active={tab} onChange={setTab}/>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="💰 Weekly Earnings">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={EARN_DATA}>
                <defs><linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="w" tick={{fontSize:9,fill:"rgb(var(--c-muted))"}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:"rgb(var(--c-muted))"}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
                <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
                <Area type="monotone" dataKey="earn" name="Earnings" stroke="#f59e0b" strokeWidth={2.5} fill="url(#earnGrad)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>

          <DataCard title="🚛 Active Jobs">
            <div className="space-y-3">
              {ACTIVE_JOBS.map(j => (
                <div key={j.id} className="p-3 rounded-2xl border border-[rgb(var(--c-border))]">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <code className="text-[9px] font-mono text-amber-600">{j.id}</code>
                      <p className="font-bold text-xs">{j.route}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{j.cargo}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-green-600">₦{j.price.toLocaleString()}</p>
                      <Badge color={SC[j.status]||'gray'} dot size="xs">{j.status.replace(/_/g,' ')}</Badge>
                    </div>
                  </div>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">ETA: {j.eta} · {j.farmer} → {j.buyer}</p>
                </div>
              ))}
              <Link to="/transporter/shipments" className="block text-center text-xs text-amber-600 font-bold hover:underline">View all shipments →</Link>
            </div>
          </DataCard>

          <DataCard title="⚡ Quick Actions" className="lg:col-span-2">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {icon:'🔍',label:'Find Jobs',to:'/transporter/available',color:'amber'},
                {icon:'🚛',label:'My Shipments',to:'/transporter/shipments',color:'blue'},
                {icon:'🚗',label:'My Vehicles',to:'/transporter/vehicles',color:'teal'},
                {icon:'💰',label:'Earnings',to:'/transporter/earnings',color:'green'},
              ].map(a=>(
                <Link key={a.label} to={a.to} className="flex items-center gap-2.5 p-3 rounded-2xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">
                  <span className="text-xl">{a.icon}</span>
                  <span className="font-semibold text-xs">{a.label}</span>
                </Link>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'active' && (
        <div className="space-y-4">
          {ACTIVE_JOBS.map(j => (
            <DataCard key={j.id} title={`🚛 ${j.id} — ${j.route}`}>
              <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 text-xs mb-3">
                {[['Cargo',j.cargo],['Farmer',j.farmer],['Buyer',j.buyer],['Price',`₦${j.price.toLocaleString()}`],['ETA',j.eta],['Status',j.status.replace(/_/g,' ')]].map(([k,v])=>(
                  <div key={k} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[8px] text-[rgb(var(--c-muted))]">{k}</p><p className="font-bold">{v}</p></div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary">Update Location</Button>
                <Button size="sm">Upload Proof of Delivery</Button>
              </div>
            </DataCard>
          ))}
        </div>
      )}

      {tab === 'available' && (
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-2xl text-xs text-amber-700 font-semibold">
            📢 {AVAILABLE_JOBS.length} new jobs available near you. Place your best bid to win!
          </div>
          {AVAILABLE_JOBS.map(j => (
            <DataCard key={j.id} title={`📦 ${j.id} — ${j.route}`}>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs mb-3">
                {[['Cargo',j.cargo],['Distance',j.distance],['Weight',j.weight],['Budget',j.budget],['Farmer',j.farmer],['Deadline',j.deadline]].map(([k,v])=>(
                  <div key={k} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[8px] text-[rgb(var(--c-muted))]">{k}</p><p className="font-bold">{v}</p></div>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <input type="number" placeholder="Your bid (₦)" onChange={e => placeBid(j.id, e.target.value)}
                  className="w-40 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30"/>
                <Button onClick={() => window.alert(`Bid of ₦${bids[j.id]||'?'} placed for ${j.id}!`)}>Place Bid</Button>
                <span className="text-[9px] text-[rgb(var(--c-muted))]">Deadline: {j.deadline}</span>
              </div>
            </DataCard>
          ))}
        </div>
      )}

      {tab === 'earnings' && (
        <DataCard title="💰 Earnings Breakdown — October 2023">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            {[['Gross Earnings','₦468,000','green'],['Platform Fee (8%)','₦37,440','red'],['Net Earnings','₦430,560','teal'],['Pending Payout','₦85,000','amber']].map(([k,v,c])=>(
              <div key={k} className={`p-3 rounded-xl bg-${c}-50 dark:bg-${c}-900/10 border border-[rgb(var(--c-border))]`}>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{k}</p>
                <p className={`text-xl font-extrabold text-${c}-600`}>{v}</p>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={EARN_DATA}>
              <XAxis dataKey="w" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
              <Bar dataKey="earn" name="Earnings" fill="#f59e0b" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </DataCard>
      )}
    </div>
  );
}
