import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, DataTable, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const PAYMENTS = [
  {id:'PAY-2411',order:'ORD-002411',farmer:'Agrifuture Farm',amount:1920000,method:'bank_transfer',status:'completed',date:'Oct 14, 2023',ref:'GTBNG-202310-14841'},
  {id:'PAY-2408',order:'ORD-002408',farmer:'GreenHarvest Ltd',amount:240000,method:'paystack',status:'completed',date:'Oct 10, 2023',ref:'PS_20231010_8484'},
  {id:'PAY-2405',order:'ORD-002405',farmer:'Plateau Farms',amount:116000,method:'bank_transfer',status:'pending',date:'Oct 8, 2023',ref:'—'},
];

export default function BuyerPaymentsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('history');
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">💳 Payments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Payment history and pending dues</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Paid (Oct)" value="₦2.16M" icon="💰" color="green"/>
        <KPICard title="Pending Payment" value="₦116K" icon="⏳" color="amber"/>
        <KPICard title="Transactions" value={PAYMENTS.length} icon="📊" color="blue"/>
        <KPICard title="Payment Methods" value="2 active" icon="💳" color="teal"/>
      </div>
      <Tabs tabs={[{value:'history',label:'💰 Payment History'},{value:'pending',label:'⏳ Pending'}]} active={tab} onChange={setTab}/>
      <DataCard>
        <DataTable columns={[
          {key:'id',label:'Payment ID',render:v=><code className="text-[9px] font-mono">{v}</code>},
          {key:'order',label:'Order'},
          {key:'farmer',label:'Farmer'},
          {key:'amount',label:'Amount',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'method',label:'Method',render:v=><Badge color="blue" size="xs">{v.replace('_',' ')}</Badge>},
          {key:'status',label:'Status',render:v=><Badge color={v==='completed'?'green':'amber'} dot size="xs">{v}</Badge>},
          {key:'date',label:'Date'},
          {key:'ref',label:'Reference',render:v=><code className="text-[8px] font-mono">{v}</code>},
          {key:'id',label:'',sortable:false,render:(_,r)=>r.status==='pending'?(
            <button onClick={()=>toast({type:'success',title:`Payment ₦${r.amount.toLocaleString()} initiated`})} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Pay Now</button>
          ):(<button onClick={()=>toast({type:'info',title:'Receipt downloaded'})} className="text-[9px] text-blue-600 font-bold hover:underline">Receipt</button>)},
        ]} rows={tab==='pending' ? PAYMENTS.filter(p=>p.status==='pending') : PAYMENTS}/>
      </DataCard>
    </div>
  );
}