import { useState, useEffect } from 'react';
import { shipmentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const SC = { accepted:'blue', awaiting_pickup:'indigo', picked_up:'cyan', in_transit:'indigo', arrived:'purple', delivered:'green', confirmed:'green', cancelled:'red' };
const DEMO_SHIPMENTS = [
  { _id:'s1', shipmentNumber:'SHIP-002411', status:'in_transit', order:{orderNumber:'ORD-002411'}, farmer:{name:'Agrifuture Farm'}, transporter:{name:'ABC Haulage Ltd'}, driverName:'Musa Ibrahim', driverPhone:'0804411000', vehiclePlate:'ABJ-384-HG', vehicleType:'truck', cargo:{description:'Rice FARO 44 — 40 bags (2 tonnes)',totalWeight:2000}, pickupAddress:{city:'Karu',state:'Nasarawa'}, deliveryAddress:{city:'Garki',state:'FCT'}, estimatedDistance:85, agreedPrice:45000, requestedDeliveryDate:'2023-10-16', trackingUpdates:[{address:'Karu, Nasarawa',note:'Cargo picked up from farm',timestamp:'2023-10-15T08:00Z'},{address:'Mararaba, Nasarawa',note:'Departed Nasarawa, heading to Abuja',timestamp:'2023-10-15T09:30Z'},{address:'Nyanya, Abuja',note:'Entered FCT, 20 min from destination',timestamp:'2023-10-15T11:15Z'}] },
  { _id:'s2', shipmentNumber:'SHIP-002408', status:'confirmed', order:{orderNumber:'ORD-002408'}, farmer:{name:'Plateau Veg Farm'}, transporter:{name:'Kola Rider'}, driverName:'Emeka K.', driverPhone:'0801200000', vehiclePlate:'FCT-102-ZZ', cargo:{description:'Cabbage — 50 crates',totalWeight:600}, pickupAddress:{city:'Jos',state:'Plateau'}, deliveryAddress:{city:'Wuse II',state:'FCT'}, agreedPrice:28000, proofOfDelivery:{receiverName:'James (Store Manager)',notes:'All 50 crates in perfect condition',receivedAt:'2023-10-10T16:00Z'} },
];

export default function BuyerShipmentsPage() {
  const { toast } = useToast();
  const [shipments, setShipments] = useState(DEMO_SHIPMENTS);
  const [selected, setSelected] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [acting, setActing] = useState(false);

  useEffect(() => { shipmentsApi.list().then(r => { if (r.data?.data?.shipments?.length) setShipments(r.data.data.shipments); }); }, []);

  const confirmDelivery = async () => {
    if (!confirmModal) return;
    setActing(true);
    const res = await shipmentsApi.confirmDelivery(confirmModal._id, { rating, review: reviewText });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('Delivery confirmed! Order is now complete.');
    setShipments(p => p.map(s => s._id === confirmModal._id ? { ...s, status: 'confirmed' } : s));
    setConfirmModal(null);
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🚛 My Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track deliveries to your location in real-time</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="In Transit" value={shipments.filter(s=>s.status==='in_transit').length} icon="🚛" color="blue"/>
        <KPICard title="Delivered" value={shipments.filter(s=>s.status==='delivered').length} icon="📦" color="amber" subtitle="Awaiting confirm"/>
        <KPICard title="Confirmed" value={shipments.filter(s=>s.status==='confirmed').length} icon="✅" color="green"/>
        <KPICard title="Active" value={shipments.filter(s=>!['confirmed','cancelled'].includes(s.status)).length} icon="🔄" color="teal"/>
      </div>

      <div className="space-y-4">
        {shipments.map(s => (
          <div key={s._id} className="bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-blue-200 hover:shadow-md transition-all p-4 cursor-pointer" onClick={()=>setSelected(s)}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <code className="text-[10px] font-mono font-bold text-blue-600">{s.shipmentNumber}</code>
                  <Badge color={SC[s.status]||'gray'} dot size="xs">{s.status.replace(/_/g,' ')}</Badge>
                </div>
                <p className="font-extrabold">{s.farmer?.name} → {s.pickupAddress?.state} to {s.deliveryAddress?.state}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.cargo?.description}</p>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p className="font-extrabold text-green-600">₦{Number(s.agreedPrice||0).toLocaleString()}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.estimatedDistance} km</p>
              </div>
            </div>

            {/* Driver info */}
            {s.driverName && (
              <div className="flex items-center gap-4 mb-3 p-2 bg-[rgb(var(--c-bg))] rounded-xl text-[10px]">
                <span>🚛 <strong>{s.transporter?.name||s.driverName}</strong></span>
                <span>📞 {s.driverPhone}</span>
                <span>🚗 {s.vehiclePlate}</span>
              </div>
            )}

            {/* Live tracking timeline */}
            {s.trackingUpdates?.length > 0 && (
              <div className="mb-3">
                <p className="text-[9px] font-bold text-[rgb(var(--c-muted))] mb-1.5 uppercase tracking-wider">📍 Live Updates</p>
                <div className="space-y-1.5">
                  {s.trackingUpdates.slice(-3).map((t,i) => (
                    <div key={i} className="flex items-start gap-2 text-[10px]">
                      <div className={`w-2 h-2 rounded-full mt-0.5 shrink-0 ${i===s.trackingUpdates.slice(-3).length-1?'bg-blue-500 animate-pulse':'bg-gray-300'}`}/>
                      <div><span className="font-semibold">{t.address}</span>{t.note && <span className="text-[rgb(var(--c-muted))]"> — {t.note}</span>}<span className="text-[rgb(var(--c-muted))] ml-1">· {new Date(t.timestamp).toLocaleTimeString()}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2" onClick={e=>e.stopPropagation()}>
              {s.status==='delivered' && <button onClick={()=>setConfirmModal(s)} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">✅ Confirm Delivery</button>}
              <button onClick={()=>setSelected(s)} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))]">Full Tracking Details</button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Shipment ${selected?.shipmentNumber}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Farmer',selected.farmer?.name],['Transporter',selected.transporter?.name],['Driver',selected.driverName||'TBC'],['Vehicle',`${selected.vehiclePlate||'—'} (${selected.vehicleType||'—'})`],['Cargo',selected.cargo?.description],['Weight',`${selected.cargo?.totalWeight} kg`],['Delivery Cost',`₦${Number(selected.agreedPrice||0).toLocaleString()}`],['Distance',`${selected.estimatedDistance||'—'} km`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] mb-0.5 uppercase">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            {selected.trackingUpdates?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">📍 Full Tracking History</p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selected.trackingUpdates.map((t,i) => (
                    <div key={i} className="flex gap-2 text-xs p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                      <div className={`w-2 h-2 rounded-full mt-0.5 shrink-0 ${i===selected.trackingUpdates.length-1?'bg-blue-500':'bg-gray-300'}`}/>
                      <div><p className="font-semibold">{t.address}</p>{t.note&&<p className="text-[rgb(var(--c-muted))]">{t.note}</p>}<p className="text-[rgb(var(--c-muted))] text-[9px]">{new Date(t.timestamp).toLocaleString()}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {selected.proofOfDelivery?.receivedAt && (
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3">
                <p className="text-xs font-bold text-green-700 mb-1">✅ Proof of Delivery</p>
                <p className="text-xs">Received by: <strong>{selected.proofOfDelivery.receiverName}</strong> · {new Date(selected.proofOfDelivery.receivedAt).toLocaleString()}</p>
                {selected.proofOfDelivery.notes && <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">"{selected.proofOfDelivery.notes}"</p>}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confirm Delivery Modal */}
      <Modal isOpen={!!confirmModal} onClose={()=>setConfirmModal(null)} title="Confirm Delivery Receipt" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setConfirmModal(null)}>Cancel</Button><Button onClick={confirmDelivery} loading={acting}>✅ Confirm & Rate</Button></div>}>
        <div className="space-y-4">
          <p className="text-sm text-[rgb(var(--c-muted))]">Please rate the delivery service to help other buyers.</p>
          <div><p className="text-sm font-bold mb-2">Delivery Rating</p><div className="flex gap-1">{[1,2,3,4,5].map(s=><button key={s} onClick={()=>setRating(s)} className={`text-3xl transition ${rating>=s?'text-amber-400':'text-gray-200'}`}>★</button>)}</div></div>
          <textarea value={reviewText} onChange={e=>setReviewText(e.target.value)} rows={3} placeholder="Optional delivery notes…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/>
        </div>
      </Modal>
    </div>
  );
}
