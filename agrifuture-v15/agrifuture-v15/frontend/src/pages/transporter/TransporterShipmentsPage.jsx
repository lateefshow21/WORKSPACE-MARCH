import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { shipmentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const SC = { accepted:'blue', awaiting_pickup:'indigo', picked_up:'cyan', in_transit:'indigo', arrived:'purple', delivered:'green', confirmed:'teal', cancelled:'red' };
const STEPS = [['accepted','Accepted'],['awaiting_pickup','Awaiting Pickup'],['picked_up','Picked Up'],['in_transit','In Transit'],['arrived','Arrived'],['delivered','Delivered']];

const DEMO = [
  { _id:'s1', shipmentNumber:'SHIP-002411', status:'in_transit', farmer:{name:'Agrifuture Farm',phone:'0801234'}, buyer:{name:'FoodMart PLC',phone:'014411000'}, cargo:{description:'Dried Red Chilli — 120 kg',totalWeight:120,requiresCold:false}, pickupAddress:{city:'Lafia',state:'Nasarawa',contactPhone:'0801234'}, deliveryAddress:{city:'Garki',state:'FCT',contactPhone:'014411000'}, agreedPrice:65000, platformFee:5200, netTransporterPay:59800, driverName:'Musa Ibrahim', vehiclePlate:'ABJ-384-HG', estimatedDistance:90, trackingUpdates:[{address:'Lafia Market',note:'Picked up',timestamp:'2023-10-15T08:00Z'},{address:'Keffi Junction',note:'En route',timestamp:'2023-10-15T09:30Z'},{address:'Nyanya, Abuja',note:'Almost there',timestamp:'2023-10-15T11:15Z'}], order:{orderNumber:'ORD-002411'}, createdAt:'2023-10-14T08:00:00Z' },
  { _id:'s2', shipmentNumber:'SHIP-002409', status:'accepted', farmer:{name:'Plateau Veg Farm',phone:'0803456'}, buyer:{name:"Mama's Kitchen",phone:'0804411000'}, cargo:{description:'Cabbage Fresh — 50 crates',totalWeight:600,requiresCold:false}, pickupAddress:{city:'Jos',state:'Plateau',contactPhone:'0803456'}, deliveryAddress:{city:'Wuse II',state:'FCT',contactPhone:'0804411000'}, agreedPrice:32000, platformFee:2560, netTransporterPay:29440, driverName:'Kola Adebisi', vehiclePlate:'FCT-123-KL', estimatedDistance:320, trackingUpdates:[], order:{orderNumber:'ORD-002409'}, createdAt:'2023-10-15T06:00:00Z' },
];

const STATUS_NEXT = { accepted:'awaiting_pickup', awaiting_pickup:'picked_up', picked_up:'in_transit', in_transit:'arrived', arrived:'delivered' };
const STATUS_LABEL = { accepted:'▶️ Mark Awaiting Pickup', awaiting_pickup:'📍 Mark Picked Up', picked_up:'🚛 Mark In Transit', in_transit:'🏁 Mark Arrived', arrived:'📦 Upload POD & Deliver' };

export default function TransporterShipmentsPage() {
  const { toast } = useToast();
  const [shipments, setShipments] = useState(DEMO);
  const [selected, setSelected] = useState(null);
  const [locModal, setLocModal] = useState(null);
  const [podModal, setPodModal] = useState(null);
  const [locForm, setLocForm] = useState({ address:'', note:'', temperature:'' });
  const [podForm, setPodForm] = useState({ receiverName:'', receiverPhone:'', notes:'' });
  const [acting, setActing] = useState(false);

  useEffect(() => {
    shipmentsApi.list({status:'accepted,awaiting_pickup,picked_up,in_transit,arrived'}).then(r=>{ if(r.data?.data?.shipments?.length) setShipments(r.data.data.shipments); });
  }, []);

  const updateStatus = async (s, status) => {
    if (status==='delivered') { setPodModal(s); return; }
    setActing(true);
    const res = await shipmentsApi.updateTracking(s._id, { status, location:{address:''}, note:`Marked ${status.replace(/_/g,' ')}` });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`Status updated: ${status.replace(/_/g,' ')}`);
    setShipments(p=>p.map(x=>x._id===s._id?{...x,status}:x));
    if(selected?._id===s._id) setSelected(x=>({...x,status}));
  };

  const submitLocation = async () => {
    if (!locModal||!locForm.address.trim()) return toast.error('Location address required.');
    setActing(true);
    const res = await shipmentsApi.updateTracking(locModal._id, { location:{ address:locForm.address, note:locForm.note, temperature:locForm.temperature }, note:locForm.note });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('📍 Location updated!');
    const newUpdate = { address:locForm.address, note:locForm.note, temperature:locForm.temperature, timestamp:new Date().toISOString() };
    setShipments(p=>p.map(x=>x._id===locModal._id?{...x,trackingUpdates:[...(x.trackingUpdates||[]),newUpdate]}:x));
    setLocModal(null); setLocForm({address:'',note:'',temperature:''});
  };

  const submitPOD = async () => {
    if (!podModal||!podForm.receiverName.trim()) return toast.error('Receiver name required.');
    setActing(true);
    const res = await shipmentsApi.submitPOD(podModal._id, podForm);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('🎉 POD submitted! Shipment marked as delivered.');
    setShipments(p=>p.map(x=>x._id===podModal._id?{...x,status:'delivered',proofOfDelivery:podForm}:x));
    setPodModal(null); setPodForm({receiverName:'',receiverPhone:'',notes:''});
  };

  const stepIdx = (status) => STEPS.findIndex(([v])=>v===status);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🚛 Active Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage your current deliveries · Update location and status</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active" value={shipments.filter(s=>!['confirmed','cancelled'].includes(s.status)).length} icon="🚛" color="blue"/>
        <KPICard title="In Transit" value={shipments.filter(s=>s.status==='in_transit').length} icon="🛣️" color="indigo"/>
        <KPICard title="To Deliver" value={shipments.filter(s=>s.status==='arrived').length} icon="📦" color="amber"/>
        <KPICard title="Earnings (active)" value={`₦${shipments.filter(s=>!['confirmed','cancelled'].includes(s.status)).reduce((s,sh)=>s+(sh.netTransporterPay||0),0).toLocaleString()}`} icon="💰" color="green"/>
      </div>

      <div className="space-y-5">
        {shipments.filter(s=>!['confirmed','cancelled'].includes(s.status)).map(s => {
          const idx = stepIdx(s.status);
          const nextStatus = STATUS_NEXT[s.status];
          return (
          <div key={s._id} className="bg-[rgb(var(--c-surface))] rounded-2xl border-2 border-[rgb(var(--c-border))] hover:border-amber-200 hover:shadow-md transition-all p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <code className="text-[11px] font-mono font-bold text-amber-600">{s.shipmentNumber}</code>
                  <Badge color={SC[s.status]||'gray'} dot>{s.status.replace(/_/g,' ')}</Badge>
                  {s.cargo?.requiresCold&&<Badge color="blue" size="xs">❄️ Cold</Badge>}
                </div>
                <p className="font-extrabold text-base">{s.pickupAddress?.city}, {s.pickupAddress?.state} → {s.deliveryAddress?.city}, {s.deliveryAddress?.state}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">{s.cargo?.description} · {s.cargo?.totalWeight} kg · {s.estimatedDistance} km</p>
              </div>
              <div className="text-right shrink-0 ml-3">
                <p className="text-2xl font-extrabold text-green-600">₦{Number(s.netTransporterPay||0).toLocaleString()}</p>
                <p className="text-[9px] text-amber-600">-₦{Number(s.platformFee||0).toLocaleString()} fee</p>
              </div>
            </div>

            {/* Progress stepper */}
            <div className="mb-4">
              <div className="flex items-center">
                {STEPS.map(([v,l],i)=>(
                  <div key={v} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold border-2 transition-all ${i<idx?'bg-amber-500 border-amber-500 text-white':i===idx?'bg-white border-amber-500 text-amber-600 scale-110 shadow-md':i===idx+1?'border-gray-300 text-gray-300':'border-gray-200 text-gray-200'}`}>{i<idx?'✓':i+1}</div>
                      <p className={`text-[7px] mt-0.5 text-center max-w-[50px] ${i<=idx?'text-amber-600 font-bold':'text-gray-300'}`}>{l}</p>
                    </div>
                    {i<STEPS.length-1&&<div className={`flex-1 h-0.5 mx-1 ${i<idx?'bg-amber-500':'bg-gray-200'}`}/>}
                  </div>
                ))}
              </div>
            </div>

            {/* Contacts */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl text-xs"><p className="text-[8px] text-[rgb(var(--c-muted))] uppercase mb-0.5">Pickup Contact</p><p className="font-bold">{s.farmer?.name}</p><p className="text-[rgb(var(--c-muted))]">{s.pickupAddress?.contactPhone||s.farmer?.phone}</p></div>
              <div className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl text-xs"><p className="text-[8px] text-[rgb(var(--c-muted))] uppercase mb-0.5">Delivery Contact</p><p className="font-bold">{s.buyer?.name}</p><p className="text-[rgb(var(--c-muted))]">{s.deliveryAddress?.contactPhone||s.buyer?.phone}</p></div>
            </div>

            {/* Last tracking */}
            {s.trackingUpdates?.length>0&&(
              <div className="p-2.5 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 rounded-xl mb-4 text-[10px]">
                <span className="font-bold text-blue-700">📍 Last Update: </span>
                <span className="text-blue-600">{s.trackingUpdates.slice(-1)[0]?.address}</span>
                {s.trackingUpdates.slice(-1)[0]?.note&&<span className="text-[rgb(var(--c-muted))] ml-2">— {s.trackingUpdates.slice(-1)[0]?.note}</span>}
                <span className="text-[9px] text-[rgb(var(--c-muted))] ml-2">{new Date(s.trackingUpdates.slice(-1)[0]?.timestamp).toLocaleTimeString()}</span>
              </div>
            )}

            <div className="flex gap-2 flex-wrap">
              {nextStatus&&(
                <button disabled={acting} onClick={()=>updateStatus(s,nextStatus)} className="flex-1 py-2.5 text-xs font-bold bg-amber-600 text-white rounded-xl hover:bg-amber-700 disabled:opacity-60 transition">{STATUS_LABEL[s.status]||`Mark ${nextStatus}`}</button>
              )}
              {s.status==='in_transit'&&(
                <button disabled={acting} onClick={()=>{setLocModal(s);setLocForm({address:'',note:'',temperature:''}); }} className="px-4 py-2.5 text-xs font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition">📍 Update Location</button>
              )}
              <button onClick={()=>setSelected(s)} className="px-4 py-2.5 text-xs font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))] transition">Full Details</button>
            </div>
          </div>
          );
        })}
      </div>

      {/* ── Update Location Modal ── */}
      <Modal isOpen={!!locModal} onClose={()=>setLocModal(null)} title="📍 Update Location" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setLocModal(null)}>Cancel</Button><Button onClick={submitLocation} loading={acting}>📍 Update</Button></div>}>
        <div className="space-y-3">
          {[['address','Current Location *','e.g. Keffi Junction, Nasarawa State'],['note','Update Note','e.g. En route, no delays'],['temperature','Cargo Temp (°C) — cold chain only','']].map(([k,l,ph])=>(
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
            <input value={locForm[k]} onChange={e=>setLocForm(f=>({...f,[k]:e.target.value}))} placeholder={ph} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-blue-500/30"/></div>
          ))}
        </div>
      </Modal>

      {/* ── POD Modal ── */}
      <Modal isOpen={!!podModal} onClose={()=>setPodModal(null)} title="🧾 Proof of Delivery" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setPodModal(null)}>Cancel</Button><Button onClick={submitPOD} loading={acting}>✅ Submit POD & Complete</Button></div>}>
        <div className="space-y-3">
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3 text-xs">
            <p className="font-bold">Get signature or verbal confirmation from receiver before submitting.</p>
          </div>
          {[['receiverName','Receiver Full Name *'],['receiverPhone','Receiver Phone'],['notes','Delivery Notes']].map(([k,l])=>(
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
            <input value={podForm[k]} onChange={e=>setPodForm(f=>({...f,[k]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/></div>
          ))}
        </div>
      </Modal>

      {/* ── Detail Modal ── */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Shipment ${selected?.shipmentNumber}`} size="lg">
        {selected&&(
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Status',selected.status.replace(/_/g,' ')],['Agreed Price',`₦${Number(selected.agreedPrice||0).toLocaleString()}`],['Platform Fee',`₦${Number(selected.platformFee||0).toLocaleString()}`],['Net Pay',`₦${Number(selected.netTransporterPay||0).toLocaleString()}`],['Driver',selected.driverName],['Plate',selected.vehiclePlate],['Order',selected.order?.orderNumber],['Cargo Wt.',`${selected.cargo?.totalWeight} kg`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5 capitalize"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v||'—'}</p></div>
              ))}
            </div>
            {selected.trackingUpdates?.length>0&&(
              <DataCard title="📍 Full Tracking Log">
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {selected.trackingUpdates.map((t,i)=>(
                    <div key={i} className="flex gap-2 text-xs items-start">
                      <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${i===selected.trackingUpdates.length-1?'bg-blue-500 animate-pulse':'bg-gray-300'}`}/>
                      <div><p className="font-bold">{t.address}</p>{t.note&&<p className="text-[rgb(var(--c-muted))]">{t.note}</p>}{t.temperature&&<p className="text-blue-600">🌡️ {t.temperature}°C</p>}<p className="text-[9px] text-[rgb(var(--c-muted))]">{new Date(t.timestamp).toLocaleString()}</p></div>
                    </div>
                  ))}
                </div>
              </DataCard>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
