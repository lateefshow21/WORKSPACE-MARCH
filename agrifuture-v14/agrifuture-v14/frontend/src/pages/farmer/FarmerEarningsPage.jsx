import { useState, useEffect } from 'react';
import { paymentsApi, ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const MONTHLY = [
  {m:'May',revenue:1248000,orders:8,paid:1248000},{m:'Jun',revenue:1680000,orders:11,paid:1680000},
  {m:'Jul',revenue:1456000,orders:9,paid:1456000},{m:'Aug',revenue:2184000,orders:14,paid:2184000},
  {m:'Sep',revenue:1920000,orders:12,paid:1920000},{m:'Oct',revenue:2592000,orders:16,paid:2100000},
];
const RECENT_PAYMENTS = [
  {orderNumber:'ORD-002411',buyer:'FoodMart PLC',amount:300000,paymentMethod:'bank_transfer',paymentPaidAt:'2023-10-14T14:00Z',status:'paid'},
  {orderNumber:'ORD-002408',buyer:"Mama's Kitchen",amount:94500,paymentMethod:'paystack',paymentPaidAt:'2023-10-10T10:00Z',status:'paid'},
  {orderNumber:'ORD-002405',buyer:'Kano Wholesale',amount:550000,paymentMethod:'bank_transfer',paymentPaidAt:'2023-10-12T16:00Z',status:'paid'},
  {orderNumber:'ORD-002400',buyer:'SpiceWorld UK',amount:720000,paymentMethod:'flutterwave',paymentPaidAt:'2023-10-08T09:00Z',status:'paid'},
  {orderNumber:'ORD-002412',buyer:'FoodMart PLC',amount:200500,paymentMethod:'—',paymentPaidAt:null,status:'pending'},
];

export default function FarmerEarningsPage() {
  const [tab, setTab] = useState('overview');
  const [payments, setPayments] = useState(RECENT_PAYMENTS);
  const [stats, setStats] = useState({ totalPaid:3664500, totalPending:200500, paidCount:4, pendingCount:1 });

  useEffect(() => {
    paymentsApi.stats().then(r => { if (r.data?.data) setStats(r.data.data); });
    paymentsApi.list().then(r => { if (r.data?.data?.payments?.length) setPayments(r.data.data.payments); });
  }, []);

  const totalGMV = MONTHLY.reduce((s,m) => s + m.revenue, 0);
  const avgMonthly = Math.round(totalGMV / MONTHLY.length);
  const growth = Math.round(((MONTHLY[5].revenue - MONTHLY[4].revenue) / MONTHLY[4].revenue) * 100);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">💰 Earnings & Payments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Revenue analytics and payment history</p></div>
        <Button variant="secondary" onClick={() => window.alert('Bank account settings')}>🏦 Bank Account</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Paid (Oct)" value={`₦${(stats.totalPaid||3664500).toLocaleString()}`} icon="💰" color="green" trendValue={`+${growth}%`} trend="up"/>
        <KPICard title="Pending Payment" value={`₦${(stats.totalPending||200500).toLocaleString()}`} icon="⏳" color="amber"/>
        <KPICard title="Paid Invoices" value={stats.paidCount||4} icon="✅" color="teal"/>
        <KPICard title="Avg Monthly Revenue" value={`₦${avgMonthly.toLocaleString()}`} icon="📈" color="blue"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'payments',label:'💳 Payment History'},{value:'breakdown',label:'📦 Product Revenue'}]} active={tab} onChange={setTab}/>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <DataCard title="💹 Monthly Revenue Trend" className="lg:col-span-3">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(var(--c-border),0.5)"/>
                <XAxis dataKey="m" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Revenue']} contentStyle={{borderRadius:'12px',fontSize:'11px',border:'1px solid rgb(var(--c-border))'}}/>
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fill="url(#revGrad)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>

          <DataCard title="📊 Revenue Summary" className="lg:col-span-2">
            <div className="space-y-3">
              {[['Total GMV (6 months)',`₦${totalGMV.toLocaleString()}`,null],['Average Monthly',`₦${avgMonthly.toLocaleString()}`,null],['Best Month','Oct 2023 — ₦2.59M','green'],['Growth MoM',`+${growth}%`,'green'],['Platform Fee (0%)','₦0','teal'],['Net to You',`₦${totalGMV.toLocaleString()}`,'green']].map(([k,v,c])=>(
                <div key={k} className="flex justify-between items-center py-2 border-b border-[rgb(var(--c-border))] last:border-0 text-sm">
                  <span className="text-[rgb(var(--c-muted))]">{k}</span>
                  <span className={`font-extrabold ${c==='green'?'text-green-600':c==='teal'?'text-teal-600':''}`}>{v}</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'payments' && (
        <DataCard title="💳 Payment History">
          <div className="space-y-2">
            {payments.map((p, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))]">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${p.status==='paid'?'bg-green-100 dark:bg-green-900/20':'bg-amber-100 dark:bg-amber-900/20'}`}>{p.status==='paid'?'💰':'⏳'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{p.buyer}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]"><code>{p.orderNumber}</code> · {p.paymentMethod?.replace('_',' ')} · {p.paymentPaidAt ? new Date(p.paymentPaidAt).toLocaleDateString() : 'Pending'}</p>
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

      {tab === 'breakdown' && (
        <DataCard title="📦 Revenue by Product">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={[
              {product:'Rice FARO 44',revenue:1440000,orders:9},{product:'Dried Red Chilli',revenue:1296000,orders:8},
              {product:'Cabbage',revenue:540000,orders:6},{product:'Moringa Powder',revenue:228000,orders:2},
            ]}>
              <XAxis dataKey="product" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Revenue']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
              <Bar dataKey="revenue" fill="#10b981" radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </DataCard>
      )}
    </div>
  );
}
