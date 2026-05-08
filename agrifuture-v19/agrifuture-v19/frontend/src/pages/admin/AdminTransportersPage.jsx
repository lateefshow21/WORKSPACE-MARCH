import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const TRANSPORTERS = [
  {id:'T-001',name:'ABC Haulage Ltd',type:'fleet_owner',location:'Abuja',vehicles:8,cold:true,rating:4.8,deliveries:842,on_time:97,verified:true,status:'active'},
  {id:'T-002',name:'Plateau Logistics',type:'logistics_company',location:'Jos',vehicles:5,cold:false,rating:4.6,deliveries:412,on_time:94,verified:true,status:'active'},
  {id:'T-003',name:'Grace Transport Co.',type:'owner_driver',location:'Lagos',vehicles:2,cold:false,rating:0,deliveries:0,on_time:0,verified:false,status:'pending_verification'},
  {id:'T-004',name:'Kola Rider (Individual)',type:'owner_driver',location:'Nasarawa',vehicles:1,cold:false,rating:4.3,deliveries:84,on_time:91,verified:true,status:'active'},
];
export default function AdminTransportersPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🚛 Transporters</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage registered transport providers</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Transporters" value={TRANSPORTERS.length} icon="🚛" color="amber"/>
        <KPICard title="Total Vehicles" value={TRANSPORTERS.reduce((s,t)=>s+t.vehicles,0)} icon="🚗" color="blue"/>
        <KPICard title="Cold Chain Capable" value={TRANSPORTERS.filter(t=>t.cold).length} icon="❄️" color="teal"/>
        <KPICard title="Avg On-Time Rate" value="94%" icon="⏱️" color="green"/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'name',label:'Transporter'},
          {key:'type',label:'Type',render:v=><Badge color="amber" size="xs">{v.replace(/_/g,' ')}</Badge>},
          {key:'location',label:'Base'},
          {key:'vehicles',label:'Vehicles'},
          {key:'cold',label:'Cold Chain',render:v=><Badge color={v?'blue':'gray'} size="xs">{v?'Yes':'No'}</Badge>},
          {key:'rating',label:'Rating',render:v=>v?<span className="text-amber-500 font-bold">{v}★</span>:'—'},
          {key:'deliveries',label:'Deliveries'},
          {key:'on_time',label:'On-Time',render:v=>v?`${v}%`:'—'},
          {key:'verified',label:'Verified',render:v=><Badge color={v?'green':'amber'} size="xs">{v?'✓':'Pending'}</Badge>},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <div className="flex gap-1.5">
              {!r.verified && <button onClick={()=>toast({type:'success',title:`✅ ${r.name} verified`})} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Verify</button>}
              <button onClick={()=>toast({type:'info',title:`Viewing ${r.name}`})} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
            </div>
          )},
        ]} rows={TRANSPORTERS}/>
      </DataCard>
    </div>
  );
}