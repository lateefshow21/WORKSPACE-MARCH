import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const PAYMENTS = [
  {id:'PAY-T-2411',shipment:'SHIP-002411',from:'FoodMart PLC',amount:85000,fee:6800,net:78200,status:'paid',date:'Oct 14'},
  {id:'PAY-T-2408',shipment:'SHIP-002408',from:'SpiceWorld UK',amount:48000,fee:3840,net:44160,status:'paid',date:'Oct 10'},
  {id:'PAY-T-2405',shipment:'SHIP-002405',from:"Mama's Kitchen",amount:28000,fee:2240,net:25760,status:'pending',date:'Oct 22'},
];
export default function TransporterPaymentsPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">💳 Payments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Payment history for completed shipments</p></div>
        <Button variant="secondary" onClick={()=>toast({type:'info',title:'Bank details updated'})}>Update Bank Account</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Paid (Oct)" value="₦122.4K" icon="✅" color="green"/>
        <KPICard title="Pending" value="₦25.8K" icon="⏳" color="amber"/>
        <KPICard title="Platform Fees" value="₦12.9K" icon="💸" color="gray"/>
        <KPICard title="Net Paid" value="₦109.4K" icon="💰" color="teal"/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'id',label:'Payment',render:v=><code className="text-[9px] font-mono">{v}</code>},
          {key:'shipment',label:'Shipment'},
          {key:'from',label:'Payer'},
          {key:'amount',label:'Gross',render:v=>`₦${v.toLocaleString()}`},
          {key:'fee',label:'Fee',render:v=><span className="text-red-500">-₦{v.toLocaleString()}</span>},
          {key:'net',label:'Net',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'status',label:'Status',render:v=><Badge color={v==='paid'?'green':'amber'} dot size="xs">{v}</Badge>},
          {key:'date',label:'Date'},
          {key:'id',label:'',sortable:false,render:()=><button onClick={()=>toast({type:'info',title:'Receipt downloaded'})} className="text-[9px] text-blue-600 font-bold hover:underline">Receipt</button>},
        ]} rows={PAYMENTS}/>
      </DataCard>
    </div>
  );
}