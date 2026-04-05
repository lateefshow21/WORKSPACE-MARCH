import { useState } from 'react';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const VEHICLES = [
  {id:'V001',name:'Kia K2700 Pickup',plate:'ABJ-384-HG',type:'pickup',capacity:'1,000 kg',status:'active',insurance:'Dec 2024',roadworthy:'Mar 2024',cold:false,jobs_this_month:8},
  {id:'V002',name:'Mitsubishi Fuso Canter',plate:'ABJ-219-LT',type:'truck',capacity:'5,000 kg',status:'active',insurance:'Aug 2024',roadworthy:'Jun 2024',cold:false,jobs_this_month:5},
  {id:'V003',name:'Refrigerated Van (ASHOK)',plate:'KN-442-ZZ',type:'refrigerated',capacity:'2,000 kg',status:'maintenance',insurance:'Nov 2024',roadworthy:'Sep 2024',cold:true,jobs_this_month:0},
];

export default function TransporterVehiclesPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">🚗 My Fleet</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage your registered vehicles</p></div>
        <Button onClick={()=>toast({type:'info',title:'Add vehicle form opening…'})}>+ Add Vehicle</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Vehicles" value={VEHICLES.length} icon="🚗" color="amber"/>
        <KPICard title="Active" value={VEHICLES.filter(v=>v.status==='active').length} icon="✅" color="green"/>
        <KPICard title="In Maintenance" value={VEHICLES.filter(v=>v.status==='maintenance').length} icon="🔧" color="red"/>
        <KPICard title="Cold Chain" value={VEHICLES.filter(v=>v.cold).length} icon="❄️" color="blue"/>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {VEHICLES.map(v=>(
          <DataCard key={v.id}>
            <div className="flex items-start justify-between mb-3">
              <div className="text-3xl">{v.cold?'❄️🚚':'🚚'}</div>
              <Badge color={v.status==='active'?'green':'amber'} dot size="sm">{v.status}</Badge>
            </div>
            <p className="font-extrabold text-lg">{v.name}</p>
            <p className="text-xs text-[rgb(var(--c-muted))] mb-3">Plate: <strong>{v.plate}</strong> · Type: {v.type}</p>
            <div className="space-y-2 text-xs mb-3">
              {[['Capacity',v.capacity],['Jobs This Month',`${v.jobs_this_month} jobs`],['Insurance Expiry',v.insurance],['Roadworthy Expiry',v.roadworthy]].map(([k,val])=>(
                <div key={k} className="flex justify-between py-1 border-b border-[rgb(var(--c-border))] last:border-0">
                  <span className="text-[rgb(var(--c-muted))]">{k}</span>
                  <span className="font-semibold">{val}</span>
                </div>
              ))}
            </div>
            {v.cold && <Badge color="blue" size="xs" className="mb-3">❄️ Cold Chain Certified</Badge>}
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" className="flex-1" onClick={()=>toast({type:'info',title:'Edit vehicle form opening'})}>Edit</Button>
              {v.status==='maintenance' && <Button size="sm" className="flex-1" onClick={()=>toast({type:'success',title:'Vehicle set back to active!'})}>Mark Active</Button>}
              {v.status==='active' && <Button size="sm" variant="secondary" className="flex-1" onClick={()=>toast({type:'info',title:'Vehicle set for maintenance'})}>Maintenance</Button>}
            </div>
          </DataCard>
        ))}
      </div>
    </div>
  );
}