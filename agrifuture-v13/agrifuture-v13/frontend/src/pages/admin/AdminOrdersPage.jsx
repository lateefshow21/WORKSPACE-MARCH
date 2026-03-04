import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const ORDERS = [
  {id:'ORD-002412',buyer:'FoodMart PLC',farmer:'Agrifuture Farm',transporter:'ABC Haulage',amount:1920000,status:'in_transit',payment:'paid',date:'Oct 15'},
  {id:'ORD-002411',buyer:'FoodMart PLC',farmer:'Agrifuture Farm',transporter:'ABC Haulage',amount:1920000,status:'delivered',payment:'paid',date:'Oct 14'},
  {id:'ORD-002408',buyer:"Mama's Kitchen",farmer:'Plateau Farms',transporter:'—',amount:92000,status:'confirmed',payment:'unpaid',date:'Oct 10'},
  {id:'ORD-002405',buyer:'SpiceWorld UK',farmer:'GreenHarvest Ltd',transporter:'DHL Nigeria',amount:672000,status:'paid',payment:'paid',date:'Oct 8'},
];
const SC = {pending:'gray',confirmed:'blue',paid:'teal',in_transit:'indigo',delivered:'green',completed:'green',cancelled:'red'};
export default function AdminOrdersPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📋 All Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Platform-wide order management</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Orders (Oct)" value={ORDERS.length} icon="📋" color="blue"/>
        <KPICard title="Active" value={ORDERS.filter(o=>['confirmed','in_transit','paid'].includes(o.status)).length} icon="🔄" color="teal"/>
        <KPICard title="GMV (Oct)" value="₦4.6M" icon="💰" color="green"/>
        <KPICard title="Avg Order Value" value="₦1.15M" icon="📈" color="amber"/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'id',label:'Order',render:v=><code className="text-[9px] font-mono text-blue-600">{v}</code>},
          {key:'buyer',label:'Buyer'},
          {key:'farmer',label:'Farmer'},
          {key:'transporter',label:'Transporter'},
          {key:'amount',label:'Amount',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'payment',label:'Payment',render:v=><Badge color={v==='paid'?'green':'amber'} size="xs">{v}</Badge>},
          {key:'status',label:'Status',render:v=><Badge color={SC[v]||'gray'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
          {key:'date',label:'Date'},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <div className="flex gap-1.5">
              <button onClick={()=>toast({type:'info',title:`Order ${r.id} details`})} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
              <button onClick={()=>toast({type:'info',title:`Intervening in ${r.id}`})} className="text-[9px] text-purple-600 font-bold hover:underline">Intervene</button>
            </div>
          )},
        ]} rows={ORDERS}/>
      </DataCard>
    </div>
  );
}