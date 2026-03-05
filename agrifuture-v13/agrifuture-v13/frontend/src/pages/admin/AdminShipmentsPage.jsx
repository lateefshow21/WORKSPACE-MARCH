import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const SHIPMENTS = [
  {id:'SHIP-002411',order:'ORD-002411',farmer:'Agrifuture Farm',buyer:'FoodMart PLC',transporter:'ABC Haulage',route:'Nasarawa→Abuja',weight:'10 tonnes',price:85000,status:'in_transit',eta:'Today 14:00'},
  {id:'SHIP-002408',order:'ORD-002408',farmer:'GreenHarvest',buyer:'SpiceWorld UK',transporter:'DHL Nigeria',route:'Lagos→London',weight:'280 kg',price:48000,status:'picked_up',eta:'Nov 5'},
  {id:'SHIP-002405',order:'ORD-002405',farmer:'Plateau Farms',buyer:"Mama's Kitchen",transporter:'Pending',route:'Jos→Abuja',weight:'1.5 t',price:null,status:'quote_requested',eta:'Oct 18'},
];
const SC = {quote_requested:'amber',accepted:'blue',picked_up:'teal',in_transit:'indigo',delivered:'green',confirmed:'green'};
export default function AdminShipmentsPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📦 All Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Platform-wide shipment tracking</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Shipments" value={SHIPMENTS.filter(s=>['in_transit','picked_up'].includes(s.status)).length} icon="🚛" color="blue"/>
        <KPICard title="Pending Assignment" value={SHIPMENTS.filter(s=>s.status==='quote_requested').length} icon="⏳" color="amber"/>
        <KPICard title="On-Time Rate" value="94%" icon="⏱️" color="green"/>
        <KPICard title="Total Shipment Value" value="₦133K" icon="💰" color="teal"/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'id',label:'Shipment',render:v=><code className="text-[9px] font-mono">{v}</code>},
          {key:'order',label:'Order'},
          {key:'farmer',label:'Farmer'},
          {key:'buyer',label:'Buyer'},
          {key:'transporter',label:'Transporter'},
          {key:'route',label:'Route'},
          {key:'weight',label:'Weight'},
          {key:'price',label:'Price',render:v=>v?`₦${v.toLocaleString()}`:'Bidding'},
          {key:'status',label:'Status',render:v=><Badge color={SC[v]||'gray'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
          {key:'eta',label:'ETA'},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <button onClick={()=>toast({type:'info',title:`Shipment ${r.id} details`})} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
          )},
        ]} rows={SHIPMENTS}/>
      </DataCard>
    </div>
  );
}