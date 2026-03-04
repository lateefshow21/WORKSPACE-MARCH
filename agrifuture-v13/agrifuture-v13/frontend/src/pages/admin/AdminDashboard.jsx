import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { KPICard, DataCard, Badge, Button, AlertBanner, Tabs, DataTable } from '../../components/ui/index.jsx';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const REVENUE_DATA = [
  {m:'May',farmer:2400000,buyer:3600000,trans:480000},{m:'Jun',farmer:2800000,buyer:4100000,trans:560000},
  {m:'Jul',farmer:3100000,buyer:4600000,trans:620000},{m:'Aug',farmer:2900000,buyer:4300000,trans:580000},
  {m:'Sep',farmer:3400000,buyer:5100000,trans:680000},{m:'Oct',farmer:3800000,buyer:5600000,trans:760000},
];
const USER_PIE = [
  {name:'Farmers',value:1248,color:'#10b981'},{name:'Buyers',value:842,color:'#3b82f6'},
  {name:'Transporters',value:317,color:'#f59e0b'},{name:'Admins',value:12,color:'#8b5cf6'},
];
const PENDING = [
  {id:'U-2411',name:'Emeka Okafor',role:'farmer',email:'emeka@farm.ng',joined:'Oct 14, 2023',reason:'Document upload pending'},
  {id:'U-2408',name:'Grace Transport Co.',role:'transporter',email:'grace@transport.ng',joined:'Oct 12, 2023',reason:'License verification pending'},
  {id:'U-2405',name:'Kano Wholesale Ltd',role:'buyer',email:'kano@wholesale.ng',joined:'Oct 10, 2023',reason:'CAC verification pending'},
];
const DISPUTES = [
  {id:'DSP-2411',type:'quality',priority:'high',raisedBy:'FoodMart PLC (buyer)',against:'Agrifuture Farm (farmer)',title:'Rice quality below Grade B specification',created:'Oct 13',status:'open'},
  {id:'DSP-2408',type:'delivery',priority:'medium',raisedBy:'Mama's Kitchen (buyer)',against:'ABC Haulage (transporter)',title:'3-day late delivery, produce spoiled',created:'Oct 10',status:'under_review'},
];
const PRODUCTS_PENDING = [
  {id:'PRD-2411',farmer:'Agrifuture Farm',name:'Moringa Leaf Powder (Organic)',category:'other',price:3800,qty:80,submitted:'Oct 15'},
  {id:'PRD-2408',farmer:'GreenHarvest Ltd',name:'Peppers — Mixed (Scotch Bonnet)',category:'spice',price:1800,qty:400,submitted:'Oct 14'},
  {id:'PRD-2405',farmer:'Plateau Farms',name:'Irish Potato (Nicola) — Grade A',category:'tuber',price:680,qty:1200,submitted:'Oct 13'},
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');

  const approve = (id) => window.alert(`✅ Product ${id} approved & live on marketplace`);
  const reject  = (id) => window.alert(`❌ Product ${id} rejected — farmer notified`);
  const verify  = (uid) => window.alert(`✅ User ${uid} verified`);
  const suspend = (uid) => window.alert(`🔴 User ${uid} suspended`);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">🔑 Admin Dashboard</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">{user?.name} · Platform Administrator · APEX v13</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/users"><Button variant="secondary">👥 Users</Button></Link>
          <Link to="/admin/broadcast"><Button>📢 Broadcast</Button></Link>
        </div>
      </div>

      {/* Critical alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <AlertBanner type="error" title="4 Open Disputes" message="2 high-priority disputes require immediate review. Oldest: 3 days." dismissible actionLabel="Review" action={()=>{}}/>
        <AlertBanner type="warning" title="8 Products Pending Approval" message="Farmers are waiting. Review and approve listings to keep the marketplace active." dismissible actionLabel="Review" action={()=>{}}/>
      </div>

      {/* Platform KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPICard title="Total Users" value="2,419" icon="👥" color="purple" trendValue="+42" trend="up" subtitle="This month"/>
        <KPICard title="Platform GMV (Oct)" value="₦10.16M" icon="💰" color="green" trendValue="+19%" trend="up"/>
        <KPICard title="Active Orders" value="48" icon="📋" color="blue"/>
        <KPICard title="Active Shipments" value="23" icon="🚛" color="teal"/>
        <KPICard title="Open Disputes" value="4" icon="⚖️" color="red"/>
      </div>

      <Tabs tabs={[
        {value:'overview',label:'📊 Overview'},
        {value:'verification',label:`✅ Verify Users (${PENDING.length})`},
        {value:'products',label:`📦 Product Approval (${PRODUCTS_PENDING.length})`},
        {value:'disputes',label:`⚖️ Disputes (${DISPUTES.length})`},
        {value:'revenue',label:'💰 Revenue'},
      ]} active={tab} onChange={setTab}/>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* User Distribution */}
          <DataCard title="👥 User Distribution by Role">
            <div className="flex items-center gap-5">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={USER_PIE} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                    {USER_PIE.map((e,i)=><Cell key={i} fill={e.color}/>)}
                  </Pie>
                  <Tooltip/>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2">
                {USER_PIE.map(u=>(
                  <div key={u.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor:u.color}}/>
                    <span className="text-xs font-semibold">{u.name}</span>
                    <span className="text-xs text-[rgb(var(--c-muted))]">{u.value.toLocaleString()}</span>
                  </div>
                ))}
                <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] mt-1">Total: 2,419</p>
              </div>
            </div>
          </DataCard>

          {/* Recent Activity */}
          <DataCard title="🔔 Platform Activity (Live)">
            <div className="space-y-2">
              {[
                {icon:'👨‍🌾',text:'New farmer registered: Emeka Okafor (Nasarawa)',time:'2m'},
                {icon:'📦',text:'Product pending approval: Moringa Powder',time:'8m'},
                {icon:'📋',text:'Order ORD-002412 placed by FoodMart',time:'14m'},
                {icon:'🚛',text:'Shipment SHIP-002411 delivered to Garki',time:'22m'},
                {icon:'⚖️',text:'Dispute DSP-2411 escalated — quality issue',time:'1h'},
                {icon:'💰',text:'Payment ₦1.92M received for ORD-002411',time:'1h'},
                {icon:'🛍️',text:'New buyer registered: Kano Wholesale Ltd',time:'2h'},
              ].map((a,i)=>(
                <div key={i} className="flex items-center gap-2.5 py-1.5 border-b border-[rgb(var(--c-border))] last:border-0">
                  <span className="text-base">{a.icon}</span>
                  <span className="text-xs flex-1">{a.text}</span>
                  <span className="text-[9px] text-[rgb(var(--c-muted))] shrink-0">{a.time} ago</span>
                </div>
              ))}
            </div>
          </DataCard>

          {/* Quick Admin Links */}
          <DataCard title="⚡ Admin Quick Actions" className="lg:col-span-2">
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                {icon:'👥',label:'All Users',to:'/admin/users'},
                {icon:'✅',label:'Verify Users',to:'/admin/farmers'},
                {icon:'📦',label:'Approve Products',to:'/admin/products'},
                {icon:'⚖️',label:'Resolve Disputes',to:'/admin/disputes'},
                {icon:'💰',label:'Financials',to:'/admin/finance'},
                {icon:'📢',label:'Broadcast',to:'/admin/broadcast'},
              ].map(a=>(
                <Link key={a.label} to={a.to} className="flex flex-col items-center gap-2 p-3 rounded-2xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] hover:border-purple-200 transition text-center">
                  <span className="text-2xl">{a.icon}</span>
                  <span className="font-semibold text-[9px]">{a.label}</span>
                </Link>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'verification' && (
        <DataCard title="✅ Users Pending Verification">
          <p className="text-xs text-[rgb(var(--c-muted))] mb-4">Review and verify farmer, buyer, and transporter accounts. Verified accounts gain full platform access.</p>
          <div className="space-y-4">
            {PENDING.map(u=>(
              <div key={u.id} className="flex items-start gap-4 p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:border-purple-200 transition">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${u.role==='farmer'?'bg-green-100':'u.role==="buyer"?bg-blue-100':'bg-amber-100'}`}>
                  {u.role==='farmer'?'👨‍🌾':u.role==='buyer'?'🛍️':'🚛'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-extrabold">{u.name}</p>
                    <Badge color={u.role==='farmer'?'green':u.role==='buyer'?'blue':'amber'} size="xs">{u.role}</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{u.email} · Joined {u.joined}</p>
                  <p className="text-[9px] text-amber-600 mt-0.5">⚠️ {u.reason}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={()=>verify(u.id)} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-[9px] font-bold rounded-xl transition">✅ Verify</button>
                  <button onClick={()=>suspend(u.id)} className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-600 text-[9px] font-bold rounded-xl transition">🔴 Suspend</button>
                  <button className="px-3 py-1.5 border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] text-[9px] font-bold rounded-xl transition">View Docs</button>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab === 'products' && (
        <DataCard title="📦 Products Awaiting Approval">
          <p className="text-xs text-[rgb(var(--c-muted))] mb-4">Approve products to make them visible in the marketplace, or reject with a reason.</p>
          <div className="space-y-4">
            {PRODUCTS_PENDING.map(p=>(
              <div key={p.id} className="flex items-start gap-4 p-4 rounded-2xl border border-[rgb(var(--c-border))]">
                <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center text-xl">🌾</div>
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold">{p.name}</p>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color="green" size="xs">Farmer: {p.farmer}</Badge>
                    <Badge color="blue" size="xs" className="capitalize">{p.category}</Badge>
                  </div>
                  <div className="flex gap-4 text-[9px] text-[rgb(var(--c-muted))]">
                    <span>Price: ₦{p.price.toLocaleString()}/kg</span>
                    <span>Qty: {p.qty} kg</span>
                    <span>Submitted: {p.submitted}</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={()=>approve(p.id)} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-[9px] font-bold rounded-xl transition">✅ Approve</button>
                  <button onClick={()=>reject(p.id)} className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-600 text-[9px] font-bold rounded-xl transition">❌ Reject</button>
                  <button className="px-3 py-1.5 border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] text-[9px] font-bold rounded-xl transition">View Details</button>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab === 'disputes' && (
        <DataCard title="⚖️ Open Disputes">
          <div className="space-y-4">
            {DISPUTES.map(d=>(
              <div key={d.id} className={`p-4 rounded-2xl border ${d.priority==='high'?'border-red-300 bg-red-50/20 dark:bg-red-900/5':'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <code className="text-[9px] font-mono text-purple-600">{d.id}</code>
                      <Badge color={d.priority==='high'?'red':'amber'} size="xs">⚠️ {d.priority} priority</Badge>
                      <Badge color="gray" size="xs" className="capitalize">{d.type}</Badge>
                    </div>
                    <p className="font-extrabold text-sm">{d.title}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">Raised by: {d.raisedBy}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">Against: {d.against}</p>
                  </div>
                  <div className="text-right">
                    <Badge color={d.status==='open'?'red':'amber'} dot size="xs">{d.status.replace('_',' ')}</Badge>
                    <p className="text-[8px] text-[rgb(var(--c-muted))] mt-1">{d.created}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[9px] font-bold rounded-xl transition">Assign to Me</button>
                  <button className="px-3 py-1.5 border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] text-[9px] font-bold rounded-xl transition">View Full Thread</button>
                  <button className="px-3 py-1.5 bg-green-100 hover:bg-green-200 text-green-700 text-[9px] font-bold rounded-xl transition">Resolve</button>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab === 'revenue' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="💰 Platform GMV by Role">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={REVENUE_DATA}>
                <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
                <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                <Bar dataKey="buyer" name="Buyer Spend" fill="#3b82f6" radius={[4,4,0,0]}/>
                <Bar dataKey="farmer" name="Farmer Revenue" fill="#10b981" radius={[4,4,0,0]}/>
                <Bar dataKey="trans" name="Transporter Fees" fill="#f59e0b" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Revenue Breakdown (Oct 2023)">
            <div className="space-y-3">
              {[
                {label:'Buyer Spend (GMV)',value:'₦5.6M',pct:'55%',color:'blue'},
                {label:'Farmer Revenue',value:'₦3.8M',pct:'37%',color:'green'},
                {label:'Transporter Fees',value:'₦760K',pct:'7%',color:'amber'},
                {label:'Platform Commission (3%)',value:'₦168K',pct:'1%',color:'purple'},
              ].map(r=>(
                <div key={r.label}>
                  <div className="flex justify-between mb-1"><span className="text-xs font-semibold">{r.label}</span><span className="text-xs font-extrabold">{r.value}</span></div>
                  <div className="h-1.5 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden">
                    <div className={`h-full bg-${r.color}-500 rounded-full`} style={{width:r.pct}}/>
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
