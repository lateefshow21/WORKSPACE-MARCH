import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { StatCard, Badge, Button, DataCard, Tabs, AlertBanner, DataTable, KPICard } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const ORDERS = [
  {id:'ORD-002411',buyer:'FoodMart Superstores PLC',product:'Rice FARO 44 — 400 bags',amount:1920000,status:'confirmed',date:'Oct 14, 2023',payment:'bank_transfer',paymentStatus:'paid',delivery:'delivery',eta:'Oct 16'},
  {id:'ORD-002408',buyer:'SpiceWorld UK Ltd',product:'Dried Chilli — 280 kg',amount:672000,status:'preparing',date:'Oct 10, 2023',payment:'lc',paymentStatus:'paid',delivery:'delivery',eta:'Nov 5'},
  {id:'ORD-002405',buyer:'Mama's Kitchen Abuja',product:'Cabbage — 50 crates',amount:92000,status:'ready_for_pickup',date:'Oct 8, 2023',payment:'on_delivery',paymentStatus:'unpaid',delivery:'pickup',eta:'Oct 15'},
  {id:'ORD-002400',buyer:'Dakata Rice Mill',product:'Rice grade C — 90 bags',amount:126000,status:'completed',date:'Oct 1, 2023',payment:'bank_transfer',paymentStatus:'paid',delivery:'delivery',eta:'Oct 4'},
  {id:'ORD-002398',buyer:'Wuse Wholesale Market',product:'Potato — 40 bags',amount:232000,status:'cancelled',date:'Sep 28, 2023',payment:'advance',paymentStatus:'refunded',delivery:'delivery',eta:'—'},
];

const STATUS_COLORS = {pending:'amber',confirmed:'blue',preparing:'teal',ready_for_pickup:'purple',picked_up:'indigo',in_transit:'blue',delivered:'green',completed:'green',cancelled:'red',disputed:'red'};

export default function FarmerOrdersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState(null);

  const filtered = tab === 'all' ? ORDERS : ORDERS.filter(o => {
    if (tab === 'active') return ['confirmed','preparing','ready_for_pickup','picked_up','in_transit'].includes(o.status);
    if (tab === 'completed') return o.status === 'completed';
    if (tab === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  const confirmOrder = (id) => toast({type:'success', title:`Order ${id} confirmed`, message:'Buyer has been notified'});
  const markReady   = (id) => toast({type:'success', title:`Order ${id} ready for pickup`, message:'Transporter notified'});

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">📋 Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage incoming purchase orders</p></div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Orders" value={ORDERS.length} icon="📋" color="green"/>
        <KPICard title="Active Orders" value={ORDERS.filter(o=>['confirmed','preparing','ready_for_pickup'].includes(o.status)).length} icon="🔄" color="blue"/>
        <KPICard title="Revenue This Month" value="₦2.84M" icon="💰" color="teal" trendValue="+18%" trend="up"/>
        <KPICard title="Avg Order Value" value="₦608K" icon="📈" color="amber"/>
      </div>

      <Tabs tabs={[
        {value:'all',label:'All Orders'},
        {value:'active',label:'🔄 Active'},
        {value:'completed',label:'✅ Completed'},
        {value:'cancelled',label:'❌ Cancelled'},
      ]} active={tab} onChange={setTab}/>

      <DataCard>
        <DataTable
          columns={[
            {key:'id',label:'Order ID',render:v=><code className="text-[9px] font-mono text-blue-600">{v}</code>},
            {key:'buyer',label:'Buyer',render:v=><span className="font-semibold text-xs">{v}</span>},
            {key:'product',label:'Product'},
            {key:'amount',label:'Amount',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
            {key:'paymentStatus',label:'Payment',render:v=><Badge color={v==='paid'?'green':v==='unpaid'?'red':'amber'} size="xs">{v}</Badge>},
            {key:'status',label:'Status',render:v=><Badge color={STATUS_COLORS[v]||'gray'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
            {key:'delivery',label:'Type',render:v=><Badge color={v==='pickup'?'teal':'blue'} size="xs">{v}</Badge>},
            {key:'eta',label:'ETA'},
            {key:'id',label:'',sortable:false,render:(id,row)=>(
              <div className="flex gap-1.5 flex-wrap">
                {row.status==='pending' && <button onClick={()=>confirmOrder(id)} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold hover:bg-green-200 transition">Confirm</button>}
                {row.status==='preparing' && <button onClick={()=>markReady(id)} className="text-[9px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-bold hover:bg-purple-200 transition">Mark Ready</button>}
                <button onClick={()=>setSelected(row)} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
              </div>
            )},
          ]}
          rows={filtered}
        />
      </DataCard>

      {/* Order Detail Panel */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={()=>setSelected(null)}>
          <div className="bg-[rgb(var(--c-surface))] rounded-3xl p-6 max-w-md w-full shadow-2xl" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-lg">Order Details</h3>
              <button onClick={()=>setSelected(null)} className="text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))]">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              {[['Order ID',selected.id],['Buyer',selected.buyer],['Product',selected.product],['Amount',`₦${selected.amount.toLocaleString()}`],['Payment',selected.paymentStatus],['Status',selected.status.replace(/_/g,' ')],['Delivery',selected.delivery],['ETA',selected.eta],['Date',selected.date]].map(([k,v])=>(
                <div key={k} className="flex justify-between py-1.5 border-b border-[rgb(var(--c-border))] last:border-0">
                  <span className="text-[rgb(var(--c-muted))]">{k}</span>
                  <span className="font-semibold">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <Button variant="secondary" className="flex-1" onClick={()=>setSelected(null)}>Close</Button>
              {selected.status==='pending' && <Button className="flex-1" onClick={()=>{ confirmOrder(selected.id); setSelected(null); }}>Confirm Order</Button>}
              {selected.status==='preparing' && <Button className="flex-1" onClick={()=>{ markReady(selected.id); setSelected(null); }}>Mark Ready</Button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
