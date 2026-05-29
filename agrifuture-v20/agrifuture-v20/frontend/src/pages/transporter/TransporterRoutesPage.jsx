import { useState } from 'react';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const ROUTES = [
  {id:'RT-001',from:'Nasarawa State',to:'FCT Abuja',distance:'80–130 km',avg_price:28000,frequency:'3×/week',status:'active',notes:'Best for produce — morning pickups preferred'},
  {id:'RT-002',from:'Jos Plateau State',to:'FCT Abuja',distance:'280 km',avg_price:55000,frequency:'2×/week',status:'active',notes:'Overnight trips, refrigerated available'},
  {id:'RT-003',from:'Benue State',to:'Lagos',distance:'720 km',avg_price:110000,frequency:'1×/week',status:'active',notes:'Long-haul, 24h advance notice required'},
];

export default function TransporterRoutesPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">🗺️ My Routes</h1><p className="text-sm text-[rgb(var(--c-muted))]">Operating routes — helps farmers find you</p></div>
        <Button onClick={()=>toast({type:'info',title:'Add route form opening…'})}>+ Add Route</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Routes" value={ROUTES.filter(r=>r.status==='active').length} icon="🗺️" color="amber"/>
        <KPICard title="Avg Price/Route" value="₦64.3K" icon="💰" color="green"/>
        <KPICard title="Total Distance" value="1,180+ km" icon="📏" color="blue"/>
        <KPICard title="Weekly Trips" value="6 planned" icon="🔁" color="teal"/>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {ROUTES.map(r=>(
          <DataCard key={r.id}>
            <div className="flex items-center gap-2 mb-1">
              <Badge color={r.status==='active'?'green':'gray'} dot size="xs">{r.status}</Badge>
            </div>
            <p className="font-extrabold text-lg mb-0.5">{r.from}</p>
            <p className="text-xs text-[rgb(var(--c-muted))] mb-2">↓ to <strong>{r.to}</strong></p>
            <div className="space-y-2 text-xs mb-3">
              {[['Distance',r.distance],['Avg Price',`₦${r.avg_price.toLocaleString()}`],['Frequency',r.frequency]].map(([k,v])=>(
                <div key={k} className="flex justify-between py-1 border-b border-[rgb(var(--c-border))] last:border-0">
                  <span className="text-[rgb(var(--c-muted))]">{k}</span><span className="font-semibold">{v}</span>
                </div>
              ))}
            </div>
            <p className="text-[9px] text-[rgb(var(--c-muted))] bg-[rgb(var(--c-bg))] p-2 rounded-xl mb-3">📝 {r.notes}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" className="flex-1" onClick={()=>toast({type:'info',title:'Edit route'})}>Edit</Button>
              <Button size="sm" className="flex-1" onClick={()=>toast({type:'info',title:'Route paused'})}>Pause</Button>
            </div>
          </DataCard>
        ))}
      </div>
    </div>
  );
}