import { useState, useEffect } from 'react';
import { shipmentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const SC = { accepted:'blue', awaiting_pickup:'indigo', picked_up:'cyan', in_transit:'indigo', arrived:'purple', delivered:'green', confirmed:'green', cancelled:'red' };
const NEXT_STATUS = { accepted:'awaiting_pickup', awaiting_pickup:'picked_up', picked_up:'in_transit', in_transit:'arrived', arrived:'delivered' };
const NEXT_LABEL = { accepted:'🚗 On My Way to Farm', awaiting_pickup:'📦 Picked Up from Farm', picked_up:'🚛 Now In Transit', in_transit:'📍 Arrived at Destination', arrived:'✅ Upload Proof of Delivery' };

const DEMO_SHIPMENTS = [
  { _id:'s1', shipmentNumber:'SHIP-002411', status:'in_transit', order:{orderNumber:'ORD-002411'}, farmer:{name:'Agrifuture Farm',phone:'0801234567'}, buyer:{name:'FoodMart PLC',phone:'0141234567'}, cargo:{description:'Rice FARO 44 — 40 bags (2 tonnes)',totalWeight:2000}, pickupAddress:{city:'Karu',state:'Nasarawa',contactPhone:'0801234567'}, deliveryAddress:{city:'Garki',state:'FCT',contactPhone:'0141234567'}, estimatedDistance:85, agreedPrice:45000, netTransporterPay:41400, platformFee:3600, trackingUpdates:[{address:'Karu, Nasarawa',note:'Cargo picked up',timestamp:'2023-10-15T08:00Z'},{address:'Nyanya, Abuja',note:'Approaching destination',timestamp:'2023-10-15T11:00Z'}], requestedDeliveryDate:'2023-10-15' },
  { _id:'s2', shipmentNumber:'SHIP-002408', status:'accepted', order:{orderNumber:'ORD-002408'}, farmer:{name:'Plateau Veg Farm',phone:'0803456789'}, buyer:{name:"Mama's Kitchen",phone:'0804567890'}, cargo:{description:'Cabbage — 50 crates',totalWeight:600}, pickupAddress:{city:'Jos',state:'Plateau'}, deliveryAddress:{city:'Wuse II',state:'FCT'}, estimatedDistance:280, agreedPrice:28000, netTransporterPay:25760, platformFee:2240, trackingUpdates:[], requestedDeliveryDate:'2023-10-17' },
  { _id:'s3', shipmentNumber:'SHIP-002400', status:'confirmed', order:{orderNumber:'ORD-002400'}, farmer:{name:'Nasarawa Spice'}, buyer:{name:'SpiceWorld UK'}, cargo:{description:'Dried Chilli — 280 kg',totalWeight:280}, pickupAddress:{city:'Lafia',state:'Nasarawa'}, deliveryAddress:{city:'Lagos',state:'Lagos'}, estimatedDistance:800, agreedPrice:68000, netTransporterPay:62560, platformFee:5440, trackingUpdates:[] },
];

export default function TransporterShipmentsPage() {
  const { toast } = useToast();
  const [shipments, setShipments] = useState(DEMO_SHIPMENTS);
  const [tab, setTab] = useState('active');
  const [selected, setSelected] = useState(null);
  const [podModal, setPodModal] = useState(null);
  const [locModal, setLocModal] = useState(null);
  const [pod, setPod] = useState({ receiverName:'', receiverPhone:'', notes:'' });
  const [loc, setLoc] = useState({ address:'', note:'' });
  const [acting, setActing] = useState(false);

  useEffect(() => { shipmentsApi.list().then(r => { if (r.data?.data?.shipments?.length) setShipments(r.data.data.shipments); }); }, []);

  const active = shipments.filter(s => !['confirmed','cancelled','failed'].includes(s.status));
  const done = shipments.filter(s => ['confirmed','cancelled'].includes(s.status));

  const updateStatus = async (shipment, newStatus) => {
    if (newStatus === 'delivered') { setPodModal(shipment); return; }
    setActing(true);
    const res = await shipmentsApi.updateTracking(shipment._id, { status: newStatus });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`Status updated: ${newStatus.replace(/_/g,' ')}`);
    setShipments(p => p.map(s => s._id === shipment._id ? { ...s, status: newStatus } : s));
  };

  const updateLocation = async () => {
    if (!locModal || !loc.address) return toast.error('Enter a location.');
    setActing(true);
    const res = await shipmentsApi.updateTracking(locModal._id, { location: { address: loc.address, note: loc.note, timestamp: new Date().toISOString() } });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('Location updated! Buyer can see your position.');
    setShipments(p => p.map(s => s._id === locModal._id ? { ...s, trackingUpdates: [...(s.trackingUpdates||[]), { address: loc.address, note: loc.note, timestamp: new Date().toISOString() }] } : s));
    setLocModal(null); setLoc({ address:'', note:'' });
  };

  const submitPOD = async () => {
    if (!podModal || !pod.receiverName) return toast.error('Enter receiver name.');
    setActing(true);
    const res = await shipmentsApi.uploadPOD(podModal._id, pod);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('Proof of Delivery uploaded! Job complete.');
    setShipments(p => p.map(s => s._id === podModal._id ? { ...s, status: 'delivered' } : s));
    setPodModal(null); setPod({ receiverName:'', receiverPhone:'', notes:'' });
  };

  const ShipCard = ({ s }) => (
    <div className="bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-amber-200 hover:shadow-md transition-all p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <code className="text-[10px] font-mono font-bold text-amber-700">{s.shipmentNumber}</code>
            <Badge color={SC[s.status]||'gray'} dot size="xs">{s.status.replace(/_/g,' ')}</Badge>
          </div>
          <p className="font-extrabold">{s.pickupAddress?.city}, {s.pickupAddress?.state} → {s.deliveryAddress?.city}, {s.deliveryAddress?.state}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.cargo?.description} · {s.estimatedDistance} km</p>
        </div>
        <div className="text-right shrink-0 ml-2">
          <p className="font-extrabold text-green-600">₦{Number(s.netTransporterPay||0).toLocaleString()}</p>
          <p className="text-[9px] text-red-400">-₦{Number(s.platformFee||0).toLocaleString()} fee</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-3 text-[10px] flex-wrap">
        <span>👨‍🌾 {s.farmer?.name} · 📞 {s.farmer?.phone || s.pickupAddress?.contactPhone || '—'}</span>
        <span>🛍️ {s.buyer?.name} · 📞 {s.buyer?.phone || s.deliveryAddress?.contactPhone || '—'}</span>
      </div>

      {/* Progress bar */}
      {s.status !== 'confirmed' && s.status !== 'cancelled' && (
        <div className="mb-3">
          <div className="flex items-center gap-1 mb-1">
            {['accepted','picked_up','in_transit','delivered','confirmed'].map((st,i) => {
              const statuses = ['accepted','awaiting_pickup','picked_up','in_transit','arrived','delivered','confirmed'];
              const myIdx = statuses.indexOf(s.status), stIdx = statuses.indexOf(st === 'delivered' ? 'delivered' : st);
              return <div key={st} className={`h-1.5 flex-1 rounded-full ${myIdx >= stIdx ? 'bg-amber-500' : 'bg-gray-200 dark:bg-gray-700'}`}/>;
            })}
          </div>
          <p className="text-[9px] text-[rgb(var(--c-muted))] text-right">{s.status.replace(/_/g,' ')}</p>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {NEXT_STATUS[s.status] && <button onClick={()=>updateStatus(s,NEXT_STATUS[s.status])} disabled={acting} className="px-3 py-1.5 text-[10px] font-bold bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition">{NEXT_LABEL[s.status]}</button>}
        {['picked_up','in_transit','arrived'].includes(s.status) && <button onClick={()=>{setLocModal(s);setLoc({address:'',note:'']);}} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))]">📍 Update Location</button>}
        <button onClick={()=>setSelected(s)} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))]">Details</button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🚛 My Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track and update all your active deliveries</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Jobs" value={active.length} icon="🚛" color="amber"/>
        <KPICard title="Pending Action" value={active.filter(s=>NEXT_STATUS[s.status]).length} icon="⚡" color="red" subtitle="Needs update"/>
        <KPICard title="Completed" value={done.filter(s=>s.status==='confirmed').length} icon="✅" color="green"/>
        <KPICard title="Active Earnings" value={`₦${active.reduce((s,sh)=>s+(sh.netTransporterPay||0),0).toLocaleString()}`} icon="💰" color="teal"/>
      </div>
      <Tabs tabs={[{value:'active',label:`🚛 Active (${active.length})`},{value:'done',label:'✅ Completed'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(tab==='active'?active:tab==='done'?done:shipments).map(s=><ShipCard key={s._id} s={s}/>)}
      </div>

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Shipment ${selected?.shipmentNumber}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Farmer',selected.farmer?.name],['Buyer',selected.buyer?.name],['Cargo',selected.cargo?.description],['Weight',`${selected.cargo?.totalWeight} kg`],['Distance',`${selected.estimatedDistance} km`],['Agreed Price',`₦${Number(selected.agreedPrice||0).toLocaleString()}`],['Platform Fee (8%)',`-₦${Number(selected.platformFee||0).toLocaleString()}`],['Net Payout',`₦${Number(selected.netTransporterPay||0).toLocaleString()}`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] mb-0.5 uppercase">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            {selected.trackingUpdates?.length > 0 && (
              <DataCard title="📍 Tracking History">
                {selected.trackingUpdates.map((t,i)=>(
                  <div key={i} className="flex gap-2 text-xs py-1.5 border-b border-[rgb(var(--c-border))] last:border-0">
                    <div className={`w-2 h-2 rounded-full mt-0.5 shrink-0 ${i===selected.trackingUpdates.length-1?'bg-amber-500':'bg-gray-300'}`}/>
                    <div><p className="font-semibold">{t.address}</p>{t.note&&<p className="text-[rgb(var(--c-muted))]">{t.note}</p>}<p className="text-[rgb(var(--c-muted))] text-[9px]">{new Date(t.timestamp).toLocaleString()}</p></div>
                  </div>
                ))}
              </DataCard>
            )}
          </div>
        )}
      </Modal>

      {/* Update Location Modal */}
      <Modal isOpen={!!locModal} onClose={()=>setLocModal(null)} title="📍 Update Location" size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setLocModal(null)}>Cancel</Button><Button onClick={updateLocation} loading={acting}>📍 Update</Button></div>}>
        <div className="space-y-3">
          <input value={loc.address} onChange={e=>setLoc(l=>({...l,address:e.target.value}))} placeholder="Current location (e.g. Nyanya, Abuja)" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30"/>
          <input value={loc.note} onChange={e=>setLoc(l=>({...l,note:e.target.value}))} placeholder="Optional note (e.g. Delayed 30 min in traffic)" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30"/>
        </div>
      </Modal>

      {/* POD Modal */}
      <Modal isOpen={!!podModal} onClose={()=>setPodModal(null)} title="✅ Upload Proof of Delivery" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setPodModal(null)}>Cancel</Button><Button onClick={submitPOD} loading={acting}>✅ Submit POD</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm text-[rgb(var(--c-muted))]">Confirm the details of the delivery receipt to close this job and trigger your payment.</p>
          {[['Receiver Name *','receiverName','text'],['Receiver Phone','receiverPhone','tel'],['Delivery Notes','notes','text']].map(([l,k,t])=>(
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
            <input type={t} value={pod[k]} onChange={e=>setPod(p=>({...p,[k]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30"/></div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
