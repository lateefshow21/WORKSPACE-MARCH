import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { ordersApi, paymentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

const MONTHLY = [
  {m:'May',gross:1248000,orders:8,avgOrder:156000},{m:'Jun',gross:1680000,orders:11,avgOrder:152727},
  {m:'Jul',gross:1456000,orders:9,avgOrder:161778},{m:'Aug',gross:2184000,orders:14,avgOrder:156000},
  {m:'Sep',gross:1920000,orders:12,avgOrder:160000},{m:'Oct',gross:2592000,orders:16,avgOrder:162000},
];
const BY_PRODUCT = [
  {name:'Rice FARO 44',revenue:3840000,qty:800,orders:24},{name:'Dried Red Chilli',revenue:2880000,qty:1200,orders:18},
  {name:'Moringa Powder',revenue:570000,qty:150,orders:6},{name:'Irish Potato',revenue:408000,qty:600,orders:8},
];
const PAYMENTS = [
  {orderNumber:'ORD-002411',buyer:'FoodMart PLC',amount:288000,method:'bank_transfer',paidAt:'2023-10-14T14:00Z',status:'paid'},
  {orderNumber:'ORD-002408',buyer:"Mama's Kitchen",amount:90000,method:'paystack',paidAt:'2023-10-10T10:00Z',status:'paid'},
  {orderNumber:'ORD-002405',buyer:'Kano Wholesale Ltd',amount:528000,method:'bank_transfer',paidAt:'2023-10-12T16:00Z',status:'paid'},
  {orderNumber:'ORD-002400',buyer:'SpiceWorld Ltd',amount:720000,method:'bank_transfer',paidAt:'2023-10-08T09:00Z',status:'paid'},
  {orderNumber:'ORD-002412',buyer:'FoodMart PLC',amount:192000,method:null,paidAt:null,status:'pending'},
];
const COLORS = ['#10b981','#f59e0b','#3b82f6','#8b5cf6'];

export default function FarmerEarningsPage() {
  const [tab, setTab] = useState('overview');
  const [period, setPeriod] = useState('6m');
  const [payments, setPayments] = useState(PAYMENTS);

  useEffect(() => {
    paymentsApi.history().then(r => { if (r.data?.data?.payments?.length) setPayments(r.data.data.payments); });
  }, []);

  const totalGross   = MONTHLY.reduce((s,m)=>s+m.gross,0);
  const totalOrders  = MONTHLY.reduce((s,m)=>s+m.orders,0);
  const avgMonthly   = Math.round(totalGross/MONTHLY.length);
  const growthMoM    = Math.round(((MONTHLY[5].gross-MONTHLY[4].gross)/MONTHLY[4].gross)*100);
  const platformFee  = Math.round(totalGross*0.03);
  const netEarnings  = totalGross - platformFee;

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💰 Earnings & Revenue</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track your farm income · Platform fee: 3% of GMV</p></div>
        <div className="flex gap-1.5">
          {['3m','6m','1y'].map(p=>(
            <button key={p} onClick={()=>setPeriod(p)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${period===p?'bg-green-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{p}</button>
          ))}
        </div>
      </div>

      {/* Hero stat */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-6 text-white">
        <p className="text-sm font-semibold opacity-80 mb-1">Total Revenue (6 months)</p>
        <p className="text-5xl font-black mb-2">₦{(totalGross/1000000).toFixed(2)}M</p>
        <div className="flex gap-6 text-sm">
          <div><p className="opacity-70 text-xs">Platform Fee</p><p className="font-bold">-₦{platformFee.toLocaleString()}</p></div>
          <div><p className="opacity-70 text-xs">Net Earnings</p><p className="font-bold">₦{netEarnings.toLocaleString()}</p></div>
          <div><p className="opacity-70 text-xs">MoM Growth</p><p className="font-bold text-lime-300">+{growthMoM}% ↑</p></div>
          <div><p className="opacity-70 text-xs">Total Orders</p><p className="font-bold">{totalOrders}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Avg Monthly" value={`₦${(avgMonthly/1000).toFixed(0)}K`} icon="📊" color="blue"/>
        <KPICard title="Avg Order Value" value={`₦${Math.round(totalGross/totalOrders).toLocaleString()}`} icon="💳" color="teal"/>
        <KPICard title="Paid Orders" value={payments.filter(p=>p.status==='paid').length} icon="✅" color="green"/>
        <KPICard title="Pending" value={`₦${payments.filter(p=>p.status==='pending').reduce((s,p)=>s+(p.amount||0),0).toLocaleString()}`} icon="⏳" color="amber"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'products',label:'🌾 By Product'},{value:'payments',label:'💳 Payments'}]} active={tab} onChange={setTab}/>

      {tab==='overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <DataCard title="📈 Monthly Revenue Trend" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={MONTHLY}>
                <defs><linearGradient id="earngr" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.35}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Gross Revenue']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Area type="monotone" dataKey="gross" stroke="#10b981" strokeWidth={3} fill="url(#earngr)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📦 Orders Per Month">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={MONTHLY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Bar dataKey="orders" fill="#3b82f6" radius={[5,5,0,0]} name="Orders"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Revenue Breakdown (6 mo)" className="lg:col-span-3">
            <div className="grid grid-cols-3 gap-4 text-center">
              {[['Gross Revenue',`₦${totalGross.toLocaleString()}`,'green'],['Platform Fee (3%)',`-₦${platformFee.toLocaleString()}`,'red'],['Net to Farmer',`₦${netEarnings.toLocaleString()}`,'emerald']].map(([k,v,c])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-2xl p-4">
                  <p className="text-[10px] text-[rgb(var(--c-muted))] uppercase tracking-wider mb-1">{k}</p>
                  <p className={`text-xl font-extrabold ${c==='green'?'text-green-600':c==='red'?'text-red-500':'text-emerald-600'}`}>{v}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab==='products' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🌾 Revenue by Product">
            <ResponsiveContainer width="100%" height={230}>
              <PieChart><Pie data={BY_PRODUCT} cx="50%" cy="50%" outerRadius={90} dataKey="revenue" nameKey="name" label={({name,percent})=>`${name.split(' ')[0]} ${(percent*100).toFixed(0)}%`} labelLine={false}>{BY_PRODUCT.map((_,i)=><Cell key={i} fill={COLORS[i]}/>)}</Pie><Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Revenue']}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Product Performance">
            <div className="space-y-3 pt-2">
              {BY_PRODUCT.map((p,i)=>(
                <div key={p.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold">{p.name}</span>
                    <div className="text-right">
                      <span className="font-extrabold" style={{color:COLORS[i]}}>₦{(p.revenue/1000).toFixed(0)}K</span>
                      <span className="text-[9px] text-[rgb(var(--c-muted))] ml-2">{p.orders} orders · {p.qty} kg</span>
                    </div>
                  </div>
                  <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2">
                    <div className="h-2 rounded-full transition-all" style={{width:`${(p.revenue/BY_PRODUCT[0].revenue)*100}%`,backgroundColor:COLORS[i]}}/>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab==='payments' && (
        <DataCard title="💳 Payment History">
          <div className="space-y-2">
            {payments.map((p,i)=>(
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))]">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 ${p.status==='paid'?'bg-green-100 dark:bg-green-900/20':'bg-amber-100 dark:bg-amber-900/20'}`}>{p.status==='paid'?'💰':'⏳'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm"><code className="text-blue-600 text-[10px]">{p.orderNumber}</code> · {p.buyer}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{p.method?.replace(/_/g,' ')||'—'} · {p.paidAt?new Date(p.paidAt).toLocaleDateString():'Awaiting payment'}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className={`font-extrabold ${p.status==='paid'?'text-green-600':'text-amber-600'}`}>₦{Number(p.amount).toLocaleString()}</p>
                  <Badge color={p.status==='paid'?'green':'amber'} dot size="xs">{p.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}
    </div>
  );
}
