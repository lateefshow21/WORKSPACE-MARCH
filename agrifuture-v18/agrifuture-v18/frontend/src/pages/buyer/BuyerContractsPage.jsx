import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const CONTRACTS = [
  {id:'CTR-2023-041',farmer:'Agrifuture Farm',product:'Rice FARO 44',qty:'400 bags/month',price:'₦4,800/bag',value:1920000,end:'Dec 2023',status:'active',payment:'net30'},
  {id:'CTR-2023-028',farmer:'GreenHarvest Ltd',product:'Dried Chilli',qty:'100 kg/month',price:'₦2,400/kg',value:240000,end:'May 2024',status:'active',payment:'on_delivery'},
  {id:'CTR-2024-001',farmer:'Benue Organic Farms',product:'Soybean (proposed)',qty:'2 tonnes/harvest',price:'₦285,000/tonne',value:570000,end:'Dec 2024',status:'draft',payment:'advance'},
];
export default function BuyerContractsPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">📄 My Contracts</h1><p className="text-sm text-[rgb(var(--c-muted))]">Supply agreements with farmers</p></div>
        <Button onClick={()=>toast({type:'info',title:'Request new contract…'})}>+ Request Contract</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Contracts" value={CONTRACTS.filter(c=>c.status==='active').length} icon="📄" color="green"/>
        <KPICard title="Monthly Value" value="₦2.16M" icon="💰" color="blue"/>
        <KPICard title="Compliance" value="100%" icon="✅" color="teal"/>
        <KPICard title="Pending" value={CONTRACTS.filter(c=>c.status==='draft').length} icon="⏳" color="amber"/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'id',label:'Contract',render:v=><code className="text-[9px] font-mono text-blue-600">{v}</code>},
          {key:'farmer',label:'Farmer'},
          {key:'product',label:'Product'},
          {key:'qty',label:'Quantity'},
          {key:'value',label:'Value/Month',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'payment',label:'Payment',render:v=><Badge color="blue" size="xs">{v.replace('_',' ')}</Badge>},
          {key:'end',label:'Expires'},
          {key:'status',label:'Status',render:v=><Badge color={v==='active'?'green':'amber'} dot size="xs">{v}</Badge>},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <div className="flex gap-2">
              <button onClick={()=>toast({type:'info',title:`Contract ${r.id} opened`})} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
              <button onClick={()=>toast({type:'success',title:'PDF downloaded'})} className="text-[9px] text-green-600 font-bold hover:underline">PDF</button>
            </div>
          )},
        ]} rows={CONTRACTS}/>
      </DataCard>
    </div>
  );
}