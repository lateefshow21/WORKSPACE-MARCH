import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const FARMERS = [
  {id:'F-001',name:'Agrifuture Farm',owner:'Chidi Okeke',location:'Nasarawa State',size:'45 ha',crops:['Rice','Chilli','Cabbage'],rating:4.9,orders:23,verified:true,status:'active',joined:'Jan 2023',revenue:'₦2.59M/mo'},
  {id:'F-002',name:'GreenHarvest Ltd',owner:'Aisha Musa',location:'Plateau State',size:'28 ha',crops:['Potato','Tomato'],rating:4.7,orders:11,verified:true,status:'active',joined:'Mar 2023',revenue:'₦840K/mo'},
  {id:'F-003',name:'Emeka's Farm',owner:'Emeka Okafor',location:'Nasarawa State',size:'12 ha',crops:['Cassava','Yam'],rating:0,orders:0,verified:false,status:'pending_verification',joined:'Oct 2023',revenue:'—'},
  {id:'F-004',name:'Benue Organic Farms',owner:'James Terver',location:'Benue State',size:'65 ha',crops:['Soybean','Sesame'],rating:4.5,orders:7,verified:true,status:'active',joined:'Jun 2023',revenue:'₦1.2M/mo'},
];
export default function AdminFarmersPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">👨‍🌾 Farmers</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage all registered farmers on the platform</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Farmers" value={FARMERS.length} icon="👨‍🌾" color="green"/>
        <KPICard title="Verified" value={FARMERS.filter(f=>f.verified).length} icon="✅" color="teal"/>
        <KPICard title="Pending" value={FARMERS.filter(f=>!f.verified).length} icon="⏳" color="amber"/>
        <KPICard title="Total Farm Area" value="150+ ha" icon="🌾" color="blue"/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'name',label:'Farm',render:(v,r)=><div><p className="font-bold">{v}</p><p className="text-[8px] text-[rgb(var(--c-muted))]">{r.owner}</p></div>},
          {key:'location',label:'Location'},
          {key:'size',label:'Farm Size'},
          {key:'crops',label:'Crops',render:v=><div className="flex gap-1 flex-wrap">{v.slice(0,2).map(c=><Badge key={c} color="green" size="xs">{c}</Badge>)}{v.length>2&&<Badge color="gray" size="xs">+{v.length-2}</Badge>}</div>},
          {key:'rating',label:'Rating',render:v=>v?<span className="text-amber-500 font-bold">{v}★</span>:<span className="text-gray-400 text-[9px]">Not yet</span>},
          {key:'orders',label:'Orders'},
          {key:'revenue',label:'Revenue'},
          {key:'verified',label:'Verified',render:v=><Badge color={v?'green':'amber'} size="xs">{v?'✓ Yes':'Pending'}</Badge>},
          {key:'status',label:'Status',render:v=><Badge color={v==='active'?'green':'amber'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <div className="flex gap-1.5">
              {!r.verified && <button onClick={()=>toast({type:'success',title:`✅ ${r.name} verified`})} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Verify</button>}
              <button onClick={()=>toast({type:'info',title:`Viewing ${r.name}`})} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
              <button onClick={()=>toast({type:'info',title:'Feature toggled'})} className="text-[9px] text-purple-600 font-bold hover:underline">Feature</button>
            </div>
          )},
        ]} rows={FARMERS}/>
      </DataCard>
    </div>
  );
}