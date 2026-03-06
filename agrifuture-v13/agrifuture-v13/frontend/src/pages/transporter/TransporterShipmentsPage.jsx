import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, DataTable, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const SHIPMENTS = [
  {id:'SHIP-002411',route:'Nasarawa → Garki Abuja',cargo:'Rice — 10 tonnes',farmer:'Agrifuture Farm',buyer:'FoodMart PLC',price:85000,status:'in_transit',eta:'Today 14:00'},
  {id:'SHIP-002408',route:'Jos → Lagos',cargo:'Chilli — 280 kg',farmer:'GreenHarvest Ltd',buyer:'SpiceWorld UK',price:48000,status:'picked_up',eta:'Oct 18'},
  {id:'SHIP-002400',route:'Nasarawa → Wuse II',cargo:'Cabbage — 50 crates',farmer:'Agrifuture Farm',buyer:"Mama's Kitchen",price:28000,status:'delivered',eta:'Done'},
  {id:'SHIP-002395',route:'Benue → Abuja',cargo:'Cassava — 5 tonnes',farmer:'Benue Farms',buyer:'Dakata Mill',price:62000,status:'confirmed',eta:'Done'},
];
const SC = {in_transit:'indigo',picked_up:'teal',delivered:'green',confirmed:'green',accepted:'blue',failed:'red'};

export default function TransporterShipmentsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('active');
  const active = SHIPMENTS.filter(s=>['in_transit','picked_up','accepted'].includes(s.status));
  const done = SHIPMENTS.filter(s=>['delivered','confirmed'].includes(s.status));

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🚛 My Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage all your active and past deliveries</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active" value={active.length} icon="🚛" color="amber"/>
        <KPICard title="Completed (Oct)" value={done.length} icon="✅" color="green"/>
        <KPICard title="On-Time Rate" value="97%" icon="⏱️" color="teal"/>
        <KPICard title="Earnings (Active)" value={`₦${active.reduce((s,j)=>s+j.price,0).toLocaleString()}`} icon="💰" color="blue"/>
      </div>
      <Tabs tabs={[{value:'active',label:'Active'},{value:'done',label:'Completed'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>
      <div className="space-y-4">
        {(tab==='active'?active:tab==='done'?done:SHIPMENTS).map(s=>(
          <DataCard key={s.id} title={`🚛 ${s.id} — ${s.route}`}>
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 text-xs mb-3">
              {[['Cargo',s.cargo],['Farmer',s.farmer],['Buyer',s.buyer],['Price',`₦${s.price.toLocaleString()}`],['ETA',s.eta],['Status',s.status.replace(/_/g,' ')]].map(([k,v])=>(
                <div key={k} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[8px] text-[rgb(var(--c-muted))]">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge color={SC[s.status]||'gray'} dot size="sm">{s.status.replace(/_/g,' ')}</Badge>
              {s.status==='in_transit' && <>
                <Button size="sm" variant="secondary" onClick={()=>toast({type:'info',title:'Location updated'})}>Update Location</Button>
                <Button size="sm" onClick={()=>toast({type:'success',title:'Delivery marked complete!'})}>Upload POD</Button>
              </>}
              {s.status==='accepted' && <Button size="sm" onClick={()=>toast({type:'success',title:'Pickup confirmed!'})}>Confirm Pickup</Button>}
              {['delivered','confirmed'].includes(s.status) && <Badge color="green" size="sm">✓ Complete — ₦{s.price.toLocaleString()} earned</Badge>}
            </div>
          </DataCard>
        ))}
      </div>
    </div>
  );
}