import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { paymentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const MONTHLY = [{m:'May',v:712000,txns:4},{m:'Jun',v:980000,txns:6},{m:'Jul',v:856000,txns:5},{m:'Aug',v:1340000,txns:8},{m:'Sep',v:1248000,txns:7},{m:'Oct',v:1650000,txns:9}];
const BY_METHOD = [{name:'Bank Transfer',value:3520000,color:'#3b82f6'},{name:'Paystack',value:1320000,color:'#10b981'},{name:'Flutterwave',value:810000,color:'#f59e0b'},{name:'USSD',value:136000,color:'#8b5cf6'}];
const DEMO = [
  { _id:'t1', orderNumber:'ORD-002411', farmer:'Agrifuture Farm', amount:300000, method:'bank_transfer', ref:'PAY-002411-XY9Z', status:'paid', paidAt:'2023-10-14T14:00Z' },
  { _id:'t2', orderNumber:'ORD-002408', farmer:'Plateau Veg Farm', amount:94500, method:'paystack', ref:'PSK-4418229', status:'paid', paidAt:'2023-10-10T10:00Z' },
  { _id:'t3', orderNumber:'ORD-002405', farmer:'Agrifuture Farm', amount:550000, method:'bank_transfer', ref:'PAY-002405-AB3K', status:'paid', paidAt:'2023-10-12T16:00Z' },
  { _id:'t4', orderNumber:'ORD-002400', farmer:'Kano Grain Ltd', amount:720000, method:'bank_transfer', ref:'PAY-002400-CD1M', status:'paid', paidAt:'2023-10-08T09:00Z' },
  { _id:'t5', orderNumber:'ORD-002412', farmer:'Agrifuture Farm', amount:200500, method:null, ref:null, status:'unpaid', paidAt:null },
];

export default function BuyerPaymentsPage() {
  const { toast } = useToast();
  const [payments, setPayments] = useState(DEMO);
  const [tab, setTab] = useState('history');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    paymentsApi.history().then(r=>{ if(r.data?.data?.payments?.length) setPayments(r.data.data.payments); });
  }, []);

  const paid   = payments.filter(p=>p.status==='paid');
  const unpaid = payments.filter(p=>p.status!=='paid');
  const totalPaid = paid.reduce((s,p)=>s+p.amount,0);
  const totalUnpaid = unpaid.reduce((s,p)=>s+p.amount,0);
  const avgTxn = paid.length ? Math.round(totalPaid/paid.length) : 0;
  const growth = Math.round(((MONTHLY[5].v-MONTHLY[4].v)/MONTHLY[4].v)*100);

  const METHOD_ICONS = { bank_transfer:'🏦', paystack:'💳', flutterwave:'🌊', ussd:'📱' };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">💳 Payments</h1><p className="text-sm text-[rgb(var(--c-muted))]">All payment history · Methods · Monthly spend analytics</p></div>

      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-6 text-white">
        <p className="text-sm font-semibold opacity-80 mb-1">Total Paid (6 months)</p>
        <p className="text-5xl font-black mb-2">₦{(totalPaid/1000000).toFixed(2)}M</p>
        <div className="flex gap-6 text-sm">
          <div><p className="opacity-70 text-xs">Outstanding</p><p className="font-bold text-amber-300">₦{totalUnpaid.toLocaleString()}</p></div>
          <div><p className="opacity-70 text-xs">Avg per Order</p><p className="font-bold">₦{avgTxn.toLocaleString()}</p></div>
          <div><p className="opacity-70 text-xs">MoM Growth</p><p className="font-bold text-lime-300">+{growth}% ↑</p></div>
          <div><p className="opacity-70 text-xs">Transactions</p><p className="font-bold">{paid.length}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Paid Transactions" value={paid.length} icon="✅" color="green"/>
        <KPICard title="Unpaid Orders" value={unpaid.length} icon="⏳" color="amber"/>
        <KPICard title="Avg Transaction" value={`₦${avgTxn.toLocaleString()}`} icon="📊" color="teal"/>
        <KPICard title="This Month" value={`₦${(1650000/1000).toFixed(0)}K`} icon="📅" color="blue" trendValue="+32%" trend="up"/>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {[['history','📋 History'],['analytics','📊 Analytics'],['unpaid','⏳ Outstanding']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-blue-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab==='history' && (
        <DataCard title="💳 Payment History">
          <div className="space-y-2">
            {paid.map((p,i)=>(
              <div key={i} onClick={()=>setSelected(p)} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))] cursor-pointer">
                <div className="w-9 h-9 rounded-xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center text-base shrink-0">{METHOD_ICONS[p.method]||'💰'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm"><code className="text-blue-600 text-[10px]">{p.orderNumber}</code> · {p.farmer}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{p.method?.replace(/_/g,' ')||'—'} · Ref: {p.ref||'—'} · {p.paidAt?new Date(p.paidAt).toLocaleDateString():'—'}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-extrabold text-green-600">₦{Number(p.amount).toLocaleString()}</p>
                  <Badge color="green" dot size="xs">paid</Badge>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab==='analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <DataCard title="📈 Monthly Spend Trend" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}>
                <defs><linearGradient id="payg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Spend']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Area type="monotone" dataKey="v" stroke="#3b82f6" strokeWidth={3} fill="url(#payg)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="💳 By Payment Method">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={BY_METHOD} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({name,percent})=>`${(percent*100).toFixed(0)}%`} labelLine={false}>{BY_METHOD.map((b,i)=><Cell key={i} fill={b.color}/>)}</Pie><Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Spend']}/></PieChart>
            </ResponsiveContainer>
            <div className="mt-2 space-y-1.5">
              {BY_METHOD.map(b=>(
                <div key={b.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{backgroundColor:b.color}}/>
                  <span className="flex-1">{b.name}</span>
                  <span className="font-bold">₦{(b.value/1000).toFixed(0)}K</span>
                </div>
              ))}
            </div>
          </DataCard>
          <DataCard title="📦 Transactions Per Month" className="lg:col-span-3">
            <ResponsiveContainer width="100%" height={100}>
              <BarChart data={MONTHLY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} allowDecimals={false}/>
                <Tooltip contentStyle={{borderRadius:'10px',fontSize:'10px'}}/>
                <Bar dataKey="txns" fill="#10b981" radius={[5,5,0,0]} name="Transactions"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='unpaid' && (
        <div className="space-y-3">
          {unpaid.length===0?<div className="text-center py-12 text-[rgb(var(--c-muted))]"><p className="text-4xl mb-2">✅</p><p>All orders are paid!</p></div>:
          unpaid.map((p,i)=>(
            <div key={i} className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-200 dark:border-amber-900/40 rounded-2xl">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center text-base shrink-0">⏳</div>
              <div className="flex-1 min-w-0"><p className="font-bold text-sm"><code className="text-blue-600 text-[10px]">{p.orderNumber}</code> · {p.farmer}</p></div>
              <div className="text-right"><p className="font-extrabold text-amber-600 text-lg">₦{Number(p.amount).toLocaleString()}</p></div>
              <Button size="sm">💳 Pay Now</Button>
            </div>
          ))}
        </div>
      )}

      {/* Transaction Detail Modal */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title="💳 Payment Receipt" size="md">
        {selected&&(
          <div className="space-y-3">
            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-4 text-center">
              <p className="text-4xl mb-2">✅</p>
              <p className="text-3xl font-extrabold text-green-600">₦{Number(selected.amount).toLocaleString()}</p>
              <p className="text-sm text-green-700 mt-1">{selected.orderNumber} · {selected.farmer}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Payment Method',selected.method?.replace(/_/g,' ')||'—'],['Reference',selected.ref||'—'],['Date',selected.paidAt?new Date(selected.paidAt).toLocaleString():'—'],['Status',selected.status]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold capitalize">{v}</p></div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
