import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { shipmentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const SC = { quote_requested:'gray', quote_received:'amber', accepted:'blue', awaiting_pickup:'indigo', picked_up:'cyan', in_transit:'indigo', arrived:'purple', delivered:'green', confirmed:'teal', cancelled:'red' };
const STEPS = ['accepted','awaiting_pickup','picked_up','in_transit','arrived','delivered','confirmed'];

const DEMO = [
  { _id:'s1', shipmentNumber:'SHIP-002411', status:'in_transit', order:{orderNumber:'ORD-002411',totalAmount:300000}, farmer:{name:'Agrifuture Farm',phone:'0801234'}, transporter:{name:'ABC Haulage Ltd',transporterProfile:{rating:4.8,totalDeliveries:842}}, driverName:'Musa Ibrahim', driverPhone:'0804411000', vehiclePlate:'ABJ-384-HG', vehicleType:'truck', cargo:{description:'Dried Red Chilli — 120 kg',totalWeight:120,requiresCold:false}, pickupAddress:{city:'Lafia',state:'Nasarawa'}, deliveryAddress:{city:'Garki',state:'FCT'}, agreedPrice:65000, estimatedDistance:90, trackingUpdates:[{address:'Lafia Market, Nasarawa',note:'Cargo picked up from farm gate',timestamp:'2023-10-15T08:00Z'},{address:'Keffi Junction, Nasarawa',note:'En route to FCT',timestamp:'2023-10-15T09:30Z'},{address:'Nyanya, Abuja',note:'Approaching delivery area',timestamp:'2023-10-15T11:15Z'}], createdAt:'2023-10-14T08:00:00Z' },
  { _id:'s2', shipmentNumber:'SHIP-002408', status:'confirmed', order:{orderNumber:'ORD-002408',totalAmount:94500}, farmer:{name:'Plateau Veg Farm',phone:'0803456'}, transporter:{name:'Kola Express',transporterProfile:{rating:4.5,totalDeliveries:341}}, driverName:'Kola Adebisi', driverPhone:'0805678000', vehiclePlate:'FCT-123-KL', vehicleType:'van', cargo:{description:'Cabbage — 50 crates',totalWeight:600}, pickupAddress:{city:'Jos',state:'Plateau'}, deliveryAddress:{city:'Wuse II',state:'FCT'}, agreedPrice:28000, proofOfDelivery:{receiverName:'Amaka Obi',receivedAt:'2023-10-11T10:00Z',notes:'All crates intact.'}, buyerRating:5, buyerReview:'On time, handled carefully.', createdAt:'2023-10-10T08:00:00Z' },
  { _id:'s3', shipmentNumber:'SHIP-002405', status:'delivered', order:{orderNumber:'ORD-002405',totalAmount:550000}, farmer:{name:'Agrifuture Farm',phone:'0801234'}, transporter:{name:'ABC Haulage Ltd',transporterProfile:{rating:4.8}}, driverName:'Haruna Sule', driverPhone:'0806789000', vehiclePlate:'ABJ-512-YZ', cargo:{description:'Rice 80 bags + Chilli 60kg',totalWeight:4060}, pickupAddress:{city:'Karu',state:'Nasarawa'}, deliveryAddress:{city:'Kano',state:'Kano'}, agreedPrice:82000, trackingUpdates:[{address:'Karu, Nasarawa',timestamp:'2023-10-13T07:00Z',note:'Departure'},{address:'Kaduna',timestamp:'2023-10-13T13:00Z',note:'Rest stop'},{address:'Kano',timestamp:'2023-10-13T17:30Z',note:'Arrived at destination'}], proofOfDelivery:{receiverName:'Alhaji Bello',receivedAt:'2023-10-13T17:45Z'}, createdAt:'2023-10-12T00:00:00Z' },
];

export default function BuyerShipmentsPage() {
  const { toast } = useToast();
  const [shipments, setShipments] = useState(DEMO);
  const [selected, setSelected]   = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [rating, setRating]   = useState(5);
  const [review, setReview]   = useState('');
  const [acting, setActing]   = useState(false);

  useEffect(() => {
    shipmentsApi.list().then(r=>{ if(r.data?.data?.shipments?.length) setShipments(r.data.data.shipments); });
  }, []);

  const active   = shipments.filter(s=>!['confirmed','cancelled'].includes(s.status));
  const done     = shipments.filter(s=>s.status==='confirmed');

  const confirmDelivery = async () => {
    if (!confirmModal) return;
    setActing(true);
    const res = await shipmentsApi.confirmDelivery(confirmModal._id, rating, review);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('✅ Delivery confirmed! Transporter rated.');
    setShipments(p=>p.map(s=>s._id===confirmModal._id?{...s,status:'confirmed',buyerRating:rating,buyerReview:review}:s));
    setConfirmModal(null); setRating(5); setReview('');
  };

  const stepIdx = (status) => STEPS.indexOf(status);

  const ShipCard = ({s}) => {
    const idx = stepIdx(s.status);
    return (
    <div className="bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-md hover:border-blue-200 transition-all p-4 cursor-pointer" onClick={()=>setSelected(s)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <code className="text-[10px] font-mono font-bold text-blue-600">{s.shipmentNumber}</code>
            <Badge color={SC[s.status]||'gray'} dot size="xs">{s.status.replace(/_/g,' ')}</Badge>
          </div>
          <p className="font-extrabold">🚛 {s.transporter?.name}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.pickupAddress?.city}, {s.pickupAddress?.state} → {s.deliveryAddress?.city}, {s.deliveryAddress?.state}</p>
        </div>
        <div className="text-right shrink-0 ml-2">
          <p className="font-extrabold text-green-600">₦{Number(s.agreedPrice).toLocaleString()}</p>
          {s.estimatedDistance&&<p className="text-[9px] text-[rgb(var(--c-muted))]">{s.estimatedDistance} km</p>}
        </div>
      </div>
      {/* Tracking progress */}
      {idx>=0&&!['confirmed','cancelled'].includes(s.status)&&(
        <div className="mb-3">
          <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2 mb-1">
            <div className="h-2 rounded-full bg-blue-500 transition-all" style={{width:`${Math.max(10,(idx/(STEPS.length-1))*100)}%`}}/>
          </div>
          <p className="text-[9px] text-blue-600 font-bold capitalize">{s.status.replace(/_/g,' ')}</p>
        </div>
      )}
      {/* Live tracking */}
      {s.status==='in_transit'&&s.trackingUpdates?.length>0&&(
        <div className="p-2 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl mb-3 text-[9px]">
          <p className="font-bold text-blue-700 mb-0.5">📍 Last Known Location</p>
          <p className="text-blue-600 font-medium">{s.trackingUpdates.slice(-1)[0]?.address}</p>
          <p className="text-[rgb(var(--c-muted))]">{s.trackingUpdates.slice(-1)[0]?.note} · {new Date(s.trackingUpdates.slice(-1)[0]?.timestamp).toLocaleTimeString()}</p>
        </div>
      )}
      <div className="text-[10px] text-[rgb(var(--c-muted))] mb-3">
        {s.cargo?.description}{s.driverName&&` · 👤 ${s.driverName}`}{s.vehiclePlate&&` · ${s.vehiclePlate}`}
      </div>
      <div className="flex gap-2" onClick={e=>e.stopPropagation()}>
        {s.status==='delivered'&&!s.buyerRating&&(
          <button onClick={()=>setConfirmModal(s)} className="flex-1 py-2 text-[10px] font-bold bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition">✅ Confirm & Rate Delivery</button>
        )}
        {s.buyerRating>0&&<div className="flex items-center gap-1 text-[10px] text-amber-600 font-bold">{[1,2,3,4,5].map(i=><span key={i} className={i<=s.buyerRating?'text-amber-400':'text-gray-200'}>★</span>)} Rated {s.buyerRating}/5</div>}
      </div>
    </div>
    );
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🚛 My Deliveries</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track live shipments and confirm deliveries</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Shipments" value={active.length} icon="🚛" color="blue" subtitle="In transit"/>
        <KPICard title="To Confirm" value={shipments.filter(s=>s.status==='delivered'&&!s.buyerRating).length} icon="✅" color="amber" subtitle="Action needed"/>
        <KPICard title="Completed" value={done.length} icon="📦" color="green"/>
        <KPICard title="Total Shipped" value={`${shipments.reduce((s,sh)=>s+(sh.cargo?.totalWeight||0),0).toLocaleString()} kg`} icon="⚖️" color="teal"/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shipments.map(s=><ShipCard key={s._id} s={s}/>)}
      </div>

      {/* ── Detail Modal ── */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Shipment ${selected?.shipmentNumber}`} size="lg">
        {selected&&(
          <div className="space-y-4">
            <Badge color={SC[selected.status]||'gray'} dot>{selected.status.replace(/_/g,' ')}</Badge>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Transporter',selected.transporter?.name],['Rating',`${selected.transporter?.transporterProfile?.rating}★`],['Driver',selected.driverName||'—'],['Driver Phone',selected.driverPhone||'—'],['Vehicle',selected.vehiclePlate||'—'],['Agreed Price',`₦${Number(selected.agreedPrice).toLocaleString()}`],['Cargo',selected.cargo?.description],['Weight',`${selected.cargo?.totalWeight} kg`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v||'—'}</p></div>
              ))}
            </div>
            {selected.trackingUpdates?.length>0&&(
              <DataCard title="📍 Full Tracking History">
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {selected.trackingUpdates.map((t,i)=>(
                    <div key={i} className="flex gap-2 text-xs items-start">
                      <div className={`w-2.5 h-2.5 rounded-full mt-0.5 shrink-0 ${i===selected.trackingUpdates.length-1?'bg-blue-500 animate-pulse':'bg-gray-300'}`}/>
                      <div><p className="font-bold">{t.address}</p>{t.note&&<p className="text-[rgb(var(--c-muted))]">{t.note}</p>}<p className="text-[9px] text-[rgb(var(--c-muted))]">{new Date(t.timestamp).toLocaleString()}</p></div>
                    </div>
                  ))}
                </div>
              </DataCard>
            )}
            {selected.proofOfDelivery&&(
              <DataCard title="🧾 Proof of Delivery">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[['Receiver',selected.proofOfDelivery.receiverName],['Time',new Date(selected.proofOfDelivery.receivedAt).toLocaleString()],['Notes',selected.proofOfDelivery.notes||'—']].map(([k,v])=>(
                    <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2"><p className="text-[8px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v}</p></div>
                  ))}
                </div>
              </DataCard>
            )}
            {selected.status==='delivered'&&!selected.buyerRating&&(
              <Button onClick={()=>{setSelected(null);setConfirmModal(selected);}} fullWidth>✅ Confirm & Rate Delivery</Button>
            )}
          </div>
        )}
      </Modal>

      {/* ── Confirm Delivery Modal ── */}
      <Modal isOpen={!!confirmModal} onClose={()=>setConfirmModal(null)} title="✅ Confirm Delivery" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setConfirmModal(null)}>Cancel</Button><Button onClick={confirmDelivery} loading={acting}>✅ Confirm & Submit Rating</Button></div>}>
        <div className="space-y-4">
          <p className="text-sm text-[rgb(var(--c-muted))]">Confirm delivery of <strong>{confirmModal?.shipmentNumber}</strong> and rate the transporter.</p>
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">Delivery Rating</label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map(s=>(
                <button key={s} onClick={()=>setRating(s)} className={`w-12 h-12 text-2xl rounded-xl border-2 transition ${rating>=s?'border-amber-400 bg-amber-50 dark:bg-amber-900/20':'border-[rgb(var(--c-border))] hover:border-amber-300'}`}>★</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Review (optional)</label>
            <textarea value={review} onChange={e=>setReview(e.target.value)} rows={3} placeholder="How was the delivery experience?" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/>
          </div>
        </div>
      </Modal>
    </div>
  );
}
