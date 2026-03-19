import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { platformApi } from '../../lib/roleApi.js';
import { KPICard, DataCard, Badge, Button, AlertBanner, Tabs } from '../../components/ui/index.jsx';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ROLE_COLORS = { farmer:'#10b981', buyer:'#3b82f6', transporter:'#f59e0b', admin:'#8b5cf6' };

const DEMO_STATS = {
  users:{total:2419,farmers:1248,buyers:842,transporters:317,pendingVerification:8},
  orders:{total:287,active:48,gmv:10160000},
  pendingProducts:8, openDisputes:4, activeShipments:23,
  revenueByMonth:[{_id:'2023-05',gmv:6480000,count:28},{_id:'2023-06',gmv:7460000,count:34},{_id:'2023-07',gmv:6800000,count:31},{_id:'2023-08',gmv:8300000,count:38},{_id:'2023-09',gmv:9380000,count:42},{_id:'2023-10',gmv:10160000,count:48}],
  recentUsers:[{name:'Emeka Okafor',role:'farmer',status:'pending_verification',email:'emeka@farm.ng',createdAt:'2023-10-15T10:00Z'},{name:'Kano Wholesale Ltd',role:'buyer',status:'pending_verification',email:'kano@wholesale.ng',createdAt:'2023-10-14T09:00Z'},{name:'Grace Transport Co.',role:'transporter',status:'pending_verification',email:'grace@transport.ng',createdAt:'2023-10-12T14:00Z'}],
};
const ACTIVITY = [
  {icon:'👨‍🌾',text:'New farmer: Emeka Okafor (Nasarawa)',time:'3m',type:'user'},{icon:'📦',text:'Product pending: Moringa Powder (Agrifuture Farm)',time:'9m',type:'product'},
  {icon:'📋',text:'Order ORD-002412 placed by FoodMart',time:'15m',type:'order'},{icon:'🚛',text:'SHIP-002411 delivered to Garki, Abuja',time:'25m',type:'shipment'},
  {icon:'⚖️',text:'Dispute DSP-002411 escalated — quality',time:'1h',type:'dispute'},{icon:'💰',text:'Payment ₦300K received for ORD-002411',time:'2h',type:'payment'},
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(DEMO_STATS);
  const [activity, setActivity] = useState(ACTIVITY);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([platformApi.stats(), platformApi.activity()]).then(([sRes, aRes]) => {
      if (sRes.data?.data) setStats(sRes.data.data);
      if (aRes.data?.data?.recentOrders) {
        const acts = aRes.data.data.recentOrders.map(o => ({ icon:'📋', text:`Order ${o.orderNumber} — ₦${Number(o.totalAmount||0).toLocaleString()} (${o.status})`, time: getRelTime(o.createdAt), type:'order' }));
        setActivity(acts.slice(0,10));
      }
      setLoading(false);
    });
  }, []);

  const getRelTime = (d) => { const s = Math.floor((Date.now()-new Date(d))/1000); if(s<60) return `${s}s`; if(s<3600) return `${Math.floor(s/60)}m`; if(s<86400) return `${Math.floor(s/3600)}h`; return `${Math.floor(s/86400)}d`; };

  const userPie = [
    {name:'Farmers',value:stats.users.farmers,color:'#10b981'},{name:'Buyers',value:stats.users.buyers,color:'#3b82f6'},
    {name:'Transporters',value:stats.users.transporters,color:'#f59e0b'},{name:'Admins',value:12,color:'#8b5cf6'},
  ];

  const alerts = [
    stats.users.pendingVerification > 0 && { type:'warning', title:`${stats.users.pendingVerification} Users Pending Verification`, link:'/admin/users' },
    stats.pendingProducts > 0 && { type:'warning', title:`${stats.pendingProducts} Products Awaiting Approval`, link:'/admin/products' },
    stats.openDisputes > 0 && { type:'error', title:`${stats.openDisputes} Open Disputes Need Attention`, link:'/admin/disputes' },
  ].filter(Boolean);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">🔑 Admin Dashboard</h1><p className="text-sm text-[rgb(var(--c-muted))]">{user?.name} · Platform Administrator · ZENITH v14</p></div>
        <div className="flex gap-2"><Link to="/admin/users"><Button variant="secondary">👥 Users</Button></Link><Link to="/admin/broadcast"><Button>📢 Broadcast</Button></Link></div>
      </div>

      <div className="space-y-2">
        {alerts.map((a,i) => <AlertBanner key={i} type={a.type} title={a.title} message="Click to take action." action={()=>window.location.href=a.link} actionLabel="Review Now" dismissible/>)}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPICard title="Total Users" value={stats.users.total.toLocaleString()} icon="👥" color="purple" trendValue="+42/mo" trend="up"/>
        <KPICard title="GMV (Oct)" value={`₦${(stats.orders.gmv/1000000).toFixed(1)}M`} icon="💰" color="green" trendValue="+8.3%" trend="up"/>
        <KPICard title="Active Orders" value={stats.orders.active} icon="📋" color="blue"/>
        <KPICard title="Active Shipments" value={stats.activeShipments} icon="🚛" color="teal"/>
        <KPICard title="Open Disputes" value={stats.openDisputes} icon="⚖️" color="red"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'revenue',label:'💰 Revenue'},{value:'users',label:'👥 Users'},{value:'activity',label:'🔔 Activity'}]} active={tab} onChange={setTab}/>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📊 Platform GMV — 6 Months">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.revenueByMonth}>
                <XAxis dataKey="_id" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'GMV']}/>
                <Bar dataKey="gmv" fill="#10b981" radius={[5,5,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="👥 User Distribution">
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={170} height={170}>
                <PieChart><Pie data={userPie} cx="50%" cy="50%" innerRadius={52} outerRadius={78} dataKey="value" paddingAngle={3}>{userPie.map((e,i)=><Cell key={i} fill={e.color}/>)}</Pie><Tooltip/></PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {userPie.map(u=>(
                  <div key={u.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{backgroundColor:u.color}}/>
                    <span className="text-xs font-semibold">{u.name}</span>
                    <span className="text-xs text-[rgb(var(--c-muted))]">{u.value.toLocaleString()}</span>
                  </div>
                ))}
                <p className="text-xs font-extrabold mt-2">Total: {stats.users.total.toLocaleString()}</p>
              </div>
            </div>
          </DataCard>

          <DataCard title="⚡ Quick Actions" className="lg:col-span-2">
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
              {[{icon:'✅',label:'Verify Users',to:'/admin/users'},{icon:'📦',label:'Approve Products',to:'/admin/products'},{icon:'⚖️',label:'Disputes',to:'/admin/disputes'},{icon:'💰',label:'Financials',to:'/admin/finance'},{icon:'📊',label:'Analytics',to:'/admin/analytics'},{icon:'📢',label:'Broadcast',to:'/admin/broadcast'}].map(a=>(
                <Link key={a.label} to={a.to} className="flex flex-col items-center gap-2 p-3 rounded-2xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] hover:border-purple-200 transition text-center">
                  <span className="text-2xl">{a.icon}</span>
                  <span className="font-semibold text-[9px]">{a.label}</span>
                </Link>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'revenue' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[['GMV (Oct)',`₦${(stats.orders.gmv/1000000).toFixed(2)}M`,'green'],['Commission (3%)',`₦${((stats.orders.gmv||0)*0.03/1000).toFixed(0)}K`,'purple'],['Total Orders (Oct)',stats.orders.active,'blue'],['Avg Order',`₦${stats.orders.active?((stats.orders.gmv||0)/stats.orders.active/1000).toFixed(0)+'K':'—'}`,'teal']].map(([l,v,c])=>(
            <KPICard key={l} title={l} value={v} icon="📊" color={c}/>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <DataCard title="👥 Recent Registrations">
          <div className="space-y-2">
            {stats.recentUsers?.map((u,i)=>(
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${u.role==='farmer'?'bg-green-100':u.role==='buyer'?'bg-blue-100':'bg-amber-100'}`}>{u.role==='farmer'?'👨‍🌾':u.role==='buyer'?'🛍️':'🚛'}</div>
                <div className="flex-1 min-w-0"><p className="font-bold text-sm">{u.name}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{u.email} · {getRelTime(u.createdAt)} ago</p></div>
                <div className="flex gap-2 items-center">
                  <Badge color={u.status==='active'?'green':'amber'} size="xs" dot>{u.status?.replace(/_/g,' ')}</Badge>
                  {u.status==='pending_verification'&&<button onClick={()=>window.alert(`Verify ${u.name}`)} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Verify</button>}
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab === 'activity' && (
        <DataCard title="🔔 Live Platform Activity">
          <div className="space-y-2">
            {activity.map((a,i)=>(
              <div key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-[rgb(var(--c-bg))] transition">
                <span className="text-lg">{a.icon}</span>
                <p className="flex-1 text-sm">{a.text}</p>
                <span className="text-[9px] text-[rgb(var(--c-muted))] shrink-0">{a.time} ago</span>
              </div>
            ))}
          </div>
        </DataCard>
      )}
    </div>
  );
}
