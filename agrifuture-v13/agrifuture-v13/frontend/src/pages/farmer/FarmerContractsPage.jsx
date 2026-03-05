import { useState } from 'react';
import { Badge, Button, DataCard, Tabs, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const CONTRACTS = [
  {id:'CTR-2023-041',buyer:'FoodMart Superstores PLC',product:'Rice FARO 44',qty:'400 bags/month',price:'₦4,800/bag',value:1920000,start:'Jan 2023',end:'Dec 2023',status:'active',payment:'net30',signed:'Jan 1, 2023'},
  {id:'CTR-2023-028',buyer:'SpiceWorld UK Ltd',product:'Dried Red Chilli',qty:'280 kg/month',price:'$28.50/kg FOB',value:3192000,start:'Jun 2023',end:'May 2024',status:'active',payment:'advance',signed:'Jun 1, 2023'},
  {id:'CTR-2023-012',buyer:'Mama's Kitchen Abuja',product:'Fresh Vegetables (seasonal)',qty:'As available',price:'Market rate',value:240000,start:'Mar 2023',end:'Feb 2024',status:'active',payment:'on_delivery',signed:'Mar 15, 2023'},
  {id:'CTR-2024-001',buyer:'Kaduna Flour Mills Ltd',product:'Wheat (proposed)',qty:'5 tonnes/harvest',price:'₦185,000/tonne',value:925000,start:'Jan 2024',end:'Dec 2024',status:'draft',payment:'advance',signed:'—'},
];

export default function FarmerContractsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('active');
  const active = CONTRACTS.filter(c=>c.status==='active');
  const totalValue = active.reduce((s,c)=>s+c.value,0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">📄 Contracts</h1><p className="text-sm text-[rgb(var(--c-muted))]">Supply agreements and buyer contracts</p></div>
        <Button onClick={()=>toast({type:'info',title:'Contract request form opening…'})}>+ Request Contract</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Contracts" value={active.length} icon="📄" color="green"/>
        <KPICard title="Monthly Contracted Value" value={`₦${(totalValue/1000).toFixed(0)}K`} icon="💰" color="teal"/>
        <KPICard title="Compliance Rate" value="100%" icon="✅" color="green"/>
        <KPICard title="Pending Approval" value={CONTRACTS.filter(c=>c.status==='draft').length} icon="⏳" color="amber"/>
      </div>

      <Tabs tabs={[{value:'active',label:'✅ Active'},{value:'all',label:'All Contracts'},{value:'draft',label:'📝 Drafts'}]} active={tab} onChange={setTab}/>

      <DataCard>
        <DataTable
          columns={[
            {key:'id',label:'Contract ID',render:v=><code className="text-[9px] font-mono text-blue-600">{v}</code>},
            {key:'buyer',label:'Buyer',render:v=><span className="font-semibold text-xs">{v}</span>},
            {key:'product',label:'Product'},
            {key:'qty',label:'Quantity'},
            {key:'price',label:'Price'},
            {key:'value',label:'Monthly Value',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
            {key:'payment',label:'Payment',render:v=><Badge color="blue" size="xs">{v.replace('_',' ')}</Badge>},
            {key:'end',label:'Expires'},
            {key:'status',label:'Status',render:v=><Badge color={v==='active'?'green':v==='draft'?'amber':'red'} dot size="xs">{v}</Badge>},
            {key:'id',label:'',sortable:false,render:(_,r)=>(
              <div className="flex gap-2">
                <button onClick={()=>toast({type:'info',title:`Contract ${r.id} opened`})} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
                <button onClick={()=>toast({type:'success',title:'Contract downloaded as PDF'})} className="text-[9px] text-green-600 font-bold hover:underline">PDF</button>
              </div>
            )},
          ]}
          rows={tab==='draft' ? CONTRACTS.filter(c=>c.status==='draft') : tab==='active' ? active : CONTRACTS}
        />
      </DataCard>
    </div>
  );
}
