import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const INVOICES = [
  {id:'INV-2023-041',order:'ORD-002411',farmer:'Agrifuture Farm',amount:1920000,tax:96000,total:2016000,status:'paid',due:'Oct 21',issued:'Oct 14'},
  {id:'INV-2023-038',order:'ORD-002408',farmer:'GreenHarvest Ltd',amount:240000,tax:12000,total:252000,status:'paid',due:'Oct 24',issued:'Oct 10'},
  {id:'INV-2023-035',order:'ORD-002405',farmer:'Plateau Farms',amount:116000,tax:5800,total:121800,status:'due',due:'Oct 22',issued:'Oct 8'},
];
export default function BuyerInvoicesPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🧾 Invoices</h1><p className="text-sm text-[rgb(var(--c-muted))]">All purchase invoices</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Invoiced" value="₦2.39M" icon="🧾" color="blue"/>
        <KPICard title="Outstanding" value="₦121.8K" icon="⏳" color="amber"/>
        <KPICard title="Paid (Oct)" value="₦2.27M" icon="✅" color="green"/>
        <KPICard title="Avg Payment Days" value="3.2 days" icon="⏱️" color="teal"/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'id',label:'Invoice',render:v=><code className="text-[9px] font-mono text-blue-600">{v}</code>},
          {key:'farmer',label:'Supplier'},
          {key:'amount',label:'Subtotal',render:v=>`₦${v.toLocaleString()}`},
          {key:'tax',label:'Tax (5%)',render:v=>`₦${v.toLocaleString()}`},
          {key:'total',label:'Total',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'issued',label:'Issued'},
          {key:'due',label:'Due Date'},
          {key:'status',label:'Status',render:v=><Badge color={v==='paid'?'green':'red'} dot size="xs">{v}</Badge>},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <div className="flex gap-2">
              <button onClick={()=>toast({type:'success',title:'PDF downloaded'})} className="text-[9px] text-blue-600 font-bold hover:underline">PDF</button>
              {r.status==='due' && <button onClick={()=>toast({type:'success',title:'Payment initiated'})} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Pay</button>}
            </div>
          )},
        ]} rows={INVOICES}/>
      </DataCard>
    </div>
  );
}