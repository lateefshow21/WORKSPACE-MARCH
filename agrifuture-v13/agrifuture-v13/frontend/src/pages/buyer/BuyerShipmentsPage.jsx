import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const SHIPMENTS = [
  {id:'SHIP-002411',order:'ORD-002411',transporter:'ABC Haulage Ltd',driver:'Abubakar Sule',phone:'0802-XXX-1234',from:'Nasarawa',to:'Garki Abuja',status:'in_transit',eta:'Today 14:00',weight:'10 tonnes'},
  {id:'SHIP-002408',order:'ORD-002408',transporter:'Plateau Logistics',driver:'James A.',phone:'0803-XXX-5678',from:'Plateau State',to:'Wuse II Abuja',status:'picked_up',eta:'Oct 18',weight:'100 kg'},
];
const SC = {in_transit:'indigo',picked_up:'teal',delivered:'green',confirmed:'green'};

export default function BuyerShipmentsPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🚛 My Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track inbound produce deliveries</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Deliveries" value={SHIPMENTS.length} icon="🚛" color="blue"/>
        <KPICard title="On Time Rate" value="96%" icon="✅" color="green"/>
        <KPICard title="Avg Delivery" value="4.2 days" icon="⏱️" color="teal"/>
        <KPICard title="This Month" value="8 deliveries" icon="📦" color="amber"/>
      </div>
      <div className="space-y-4">
        {SHIPMENTS.map(s=>(
          <DataCard key={s.id} title={`🚛 ${s.id} — ${s.from} → ${s.to}`}>
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 text-xs mb-3">
              {[['Transporter',s.transporter],['Driver',s.driver],['Phone',s.phone],['Weight',s.weight],['ETA',s.eta],['Order',s.order]].map(([k,v])=>(
                <div key={k} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[8px] text-[rgb(var(--c-muted))]">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Badge color={SC[s.status]||'gray'} dot size="sm">{s.status.replace(/_/g,' ')}</Badge>
              <button onClick={()=>toast({type:'info',title:'Live tracking opened'})} className="text-xs text-blue-600 font-bold hover:underline">Track Live</button>
              {s.status==='delivered' && <button onClick={()=>toast({type:'success',title:'Delivery confirmed!'})} className="text-xs bg-green-600 text-white px-3 py-1 rounded-full font-bold hover:bg-green-700 transition">Confirm Delivery</button>}
            </div>
          </DataCard>
        ))}
      </div>
    </div>
  );
}