import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const BUYERS = [
  {id:'B-001',name:'FoodMart Superstores PLC',type:'retailer',location:'Abuja, FCT',orders:23,total_spent:12840000,credit:5000000,rating:4.8,verified:true,status:'active'},
  {id:'B-002',name:'SpiceWorld UK Ltd',type:'exporter',location:'London (via Lagos)',orders:8,total_spent:3192000,credit:10000000,rating:4.9,verified:true,status:'active'},
  {id:'B-003',name:"Mama's Kitchen Abuja",type:'restaurant',location:'Wuse II, Abuja',orders:12,total_spent:984000,credit:500000,rating:4.5,verified:true,status:'active'},
  {id:'B-004',name:'Kano Wholesale Ltd',type:'wholesaler',location:'Kano',orders:0,total_spent:0,credit:0,rating:0,verified:false,status:'pending_verification'},
];
export default function AdminBuyersPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🛍️ Buyers</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage all registered buyers on the platform</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Buyers" value={BUYERS.length} icon="🛍️" color="blue"/>
        <KPICard title="Total Orders Placed" value="43" icon="📋" color="green"/>
        <KPICard title="Total GMV (Buyers)" value="₦17.02M" icon="💰" color="teal"/>
        <KPICard title="Pending Verify" value={BUYERS.filter(b=>!b.verified).length} icon="⏳" color="amber"/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'name',label:'Buyer'},
          {key:'type',label:'Type',render:v=><Badge color="blue" size="xs" className="capitalize">{v}</Badge>},
          {key:'location',label:'Location'},
          {key:'orders',label:'Orders'},
          {key:'total_spent',label:'Total Spent',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'credit',label:'Credit Limit',render:v=>v?`₦${v.toLocaleString()}`:'—'},
          {key:'rating',label:'Rating',render:v=>v?<span className="text-amber-500 font-bold">{v}★</span>:'—'},
          {key:'verified',label:'Verified',render:v=><Badge color={v?'green':'amber'} size="xs">{v?'✓ Yes':'Pending'}</Badge>},
          {key:'status',label:'Status',render:v=><Badge color={v==='active'?'green':'amber'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <div className="flex gap-1.5">
              {!r.verified && <button onClick={()=>toast({type:'success',title:`✅ ${r.name} verified`})} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Verify</button>}
              <button onClick={()=>toast({type:'info',title:`Viewing ${r.name}`})} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
            </div>
          )},
        ]} rows={BUYERS}/>
      </DataCard>
    </div>
  );
}