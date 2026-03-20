import { useState, useEffect } from 'react';
import { paymentsApi, ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const DEMO_PAYMENTS = [
  { orderNumber:'ORD-002411', farmer:{name:'Agrifuture Farm'}, totalAmount:300000, paymentStatus:'paid', paymentMethod:'bank_transfer', paymentPaidAt:'2023-10-14T14:00Z', status:'in_transit' },
  { orderNumber:'ORD-002408', farmer:{name:"Mama's Kitchen"}, totalAmount:94500, paymentStatus:'paid', paymentMethod:'paystack', paymentPaidAt:'2023-10-10T10:00Z', status:'completed' },
  { orderNumber:'ORD-002405', farmer:{name:'Plateau Veg Farm'}, totalAmount:550000, paymentStatus:'paid', paymentMethod:'flutterwave', paymentPaidAt:'2023-10-12T16:00Z', status:'completed' },
  { orderNumber:'ORD-002412', farmer:{name:'Agrifuture Farm'}, totalAmount:200500, paymentStatus:'unpaid', paymentMethod:null, paymentPaidAt:null, status:'confirmed' },
];
const SPEND = [{m:'May',spend:840000},{m:'Jun',spend:1260000},{m:'Jul',spend:940000},{m:'Aug',spend:1680000},{m:'Sep',spend:1440000},{m:'Oct',spend:1145000}];

export default function BuyerPaymentsPage() {
  const { toast } = useToast();
  const [payments, setPayments] = useState(DEMO_PAYMENTS);
  const [stats, setStats] = useState({ totalPaid:944500, totalPending:200500 });
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    paymentsApi.stats().then(r => { if (r.data?.data) setStats(r.data.data); });
    paymentsApi.list().then(r => { if (r.data?.data?.payments?.length) setPayments(r.data.data.payments); });
  }, []);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">💳 Payments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Your payment history and spend analytics</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Paid (Oct)" value={`₦${(stats.totalPaid||944500).toLocaleString()}`} icon="✅" color="green"/>
        <KPICard title="Awaiting Payment" value={`₦${(stats.totalPending||200500).toLocaleString()}`} icon="⏳" color="amber"/>
        <KPICard title="Avg Order Value" value="₦298K" icon="📊" color="blue"/>
        <KPICard title="Total Transactions" value={payments.filter(p=>p.paymentStatus==='paid').length} icon="💳" color="teal"/>
      </div>
      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'history',label:'💳 History'}]} active={tab} onChange={setTab}/>
      {tab==='overview' && (
        <DataCard title="📊 Monthly Spend">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={SPEND}>
              <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={v=>`₦${Number(v).toLocaleString()}`}/>
              <Bar dataKey="spend" fill="#3b82f6" radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </DataCard>
      )}
      {tab==='history' && (
        <DataCard>
          <div className="space-y-2">
            {payments.map((p,i)=>(
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))]">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${p.paymentStatus==='paid'?'bg-green-100 dark:bg-green-900/20':'bg-amber-100 dark:bg-amber-900/20'}`}>{p.paymentStatus==='paid'?'💳':'⏳'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{p.farmer?.name}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]"><code>{p.orderNumber}</code> · {(p.paymentMethod||'—').replace(/_/g,' ')} · {p.paymentPaidAt ? new Date(p.paymentPaidAt).toLocaleDateString() : 'Pending'}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className={`font-extrabold ${p.paymentStatus==='paid'?'text-green-600':'text-amber-600'}`}>₦{Number(p.totalAmount).toLocaleString()}</p>
                  <Badge color={p.paymentStatus==='paid'?'green':'amber'} dot size="xs">{p.paymentStatus}</Badge>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}
    </div>
  );
}
