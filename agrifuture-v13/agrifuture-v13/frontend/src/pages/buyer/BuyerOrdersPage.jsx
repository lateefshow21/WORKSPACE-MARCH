import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, DataCard, KPICard, DataTable, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const ORDERS = [
  {id:'ORD-002411',farmer:'Agrifuture Farm',product:'Rice FARO 44 — 400 bags',amount:1920000,status:'in_transit',payment:'paid',eta:'Today 14:00',date:'Oct 14'},
  {id:'ORD-002408',farmer:'GreenHarvest Ltd',product:'Dried Chilli — 100 kg',amount:240000,status:'preparing',payment:'paid',eta:'Oct 18',date:'Oct 10'},
  {id:'ORD-002405',farmer:'Plateau Farms',product:'Potato — 20 bags',amount:116000,status:'confirmed',payment:'unpaid',eta:'Oct 20',date:'Oct 8'},
  {id:'ORD-002400',farmer:'Agrifuture Farm',product:'Cabbage — 30 crates',amount:276000,status:'completed',payment:'paid',eta:'Done',date:'Oct 2'},
];
const SC = {confirmed:'blue',preparing:'teal',in_transit:'indigo',completed:'green',cancelled:'red'};

export default function BuyerOrdersPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('all');
  const filtered = tab==='active' ? ORDERS.filter(o=>!['completed','cancelled'].includes(o.status)) : tab==='completed' ? ORDERS.filter(o=>o.status==='completed') : ORDERS;
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">📋 My Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track all your purchase orders</p></div>
        <Link to="/marketplace"><Button>+ New Order</Button></Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Orders" value={ORDERS.length} icon="📋" color="blue"/>
        <KPICard title="Active" value={ORDERS.filter(o=>!['completed','cancelled'].includes(o.status)).length} icon="🔄" color="teal"/>
        <KPICard title="Total Spent (Oct)" value="₦2.55M" icon="💰" color="green"/>
        <KPICard title="Avg Delivery Time" value="4.2 days" icon="⏱️" color="amber"/>
      </div>
      <Tabs tabs={[{value:'all',label:'All'},{value:'active',label:'Active'},{value:'completed',label:'Completed'}]} active={tab} onChange={setTab}/>
      <DataCard>
        <DataTable columns={[
          {key:'id',label:'Order',render:v=><code className="text-[9px] font-mono text-blue-600">{v}</code>},
          {key:'farmer',label:'Farmer'},
          {key:'product',label:'Product'},
          {key:'amount',label:'Amount',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'payment',label:'Payment',render:v=><Badge color={v==='paid'?'green':'red'} size="xs">{v}</Badge>},
          {key:'status',label:'Status',render:v=><Badge color={SC[v]||'gray'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
          {key:'eta',label:'ETA'},
          {key:'date',label:'Date'},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <div className="flex gap-2">
              {r.status==='delivered' && <button onClick={()=>toast({type:'success',title:'Order confirmed!'})} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Confirm</button>}
              <button onClick={()=>toast({type:'info',title:'Tracking opened'})} className="text-[9px] text-blue-600 font-bold hover:underline">Track</button>
            </div>
          )},
        ]} rows={filtered}/>
      </DataCard>
    </div>
  );
}