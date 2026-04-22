import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { shipmentsApi, ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';

const SC = { quote_requested:'gray', quote_received:'amber', accepted:'blue', awaiting_pickup:'indigo', picked_up:'cyan', in_transit:'indigo', arrived:'purple', delivered:'green', confirmed:'green', cancelled:'red' };

const DEMO_SHIPMENTS = [
  { _id:'s1', shipmentNumber:'SHIP-002412', status:'quote_received', order:{orderNumber:'ORD-002412'}, buyer:{name:'FoodMart PLC'}, cargo:{description:'Rice FARO 44 — 40 bags (2 tonnes)',totalWeight:2000,requiresCold:false}, pickupAddress:{city:'Karu',state:'Nasarawa'}, deliveryAddress:{city:'Garki',state:'FCT'}, estimatedDistance:85, bids:[{_id:'b1',transporter:{name:'ABC Haulage Ltd',transporterProfile:{companyName:'ABC Haulage',rating:4.8,totalDeliveries:842}},amount:45000,vehicleType:'truck',estimatedDays:1,notes:'Available tomorrow morning. Covered truck.',status:'pending',submittedAt:'2023-10-15T11:00:00Z'},{_id:'b2',transporter:{name:'Plateau Logistics',transporterProfile:{companyName:'Plateau Logistics',rating:4.6,totalDeliveries:412}},amount:42000,vehicleType:'truck',estimatedDays:1,notes:'Best price guarantee — our truck is 30km away.',status:'pending',submittedAt:'2023-10-15T12:30:00Z'},{_id:'b3',transporter:{name:'Swift Cargo NG',transporterProfile:{companyName:'Swift Cargo',rating:4.9,totalDeliveries:1203}},amount:48000,vehicleType:'refrigerated',estimatedDays:1,notes:'Premium covered transport with GPS tracking.',status:'pending',submittedAt:'2023-10-15T13:00:00Z'}], agreedPrice:null, createdAt:'2023-10-15T09:00:00Z' },
  { _id:'s2', shipmentNumber:'SHIP-002411', status:'in_transit', order:{orderNumber:'ORD-002411'}, buyer:{name:'FoodMart PLC'}, cargo:{description:'Dried Red Chilli — 120 kg',totalWeight:120,requiresCold:false}, pickupAddress:{city:'Lafia',state:'Nasarawa'}, deliveryAddress:{city:'Garki',state:'FCT'}, estimatedDistance:90, bids:[], agreedPrice:65000, platformFee:5200, netTransporterPay:59800, transporter:{name:'ABC Haulage Ltd',transporterProfile:{rating:4.8}}, driverName:'Musa Ibrahim', driverPhone:'0804411000', vehiclePlate:'ABJ-384-HG', trackingUpdates:[{address:'Lafia, Nasarawa',note:'Picked up from farm',timestamp:'2023-10-15T08:00Z'},{address:'Nyanya, Abuja',note:'Approaching destination',timestamp:'2023-10-15T11:15Z'}], createdAt:'2023-10-14T08:00:00Z' },
  { _id:'s3', shipmentNumber:'SHIP-002408', status:'confirmed', order:{orderNumber:'ORD-002408'}, buyer:{name:"Mama's Kitchen"}, cargo:{description:'Cabbage — 50 crates',totalWeight:600}, pickupAddress:{city:'Karu',state:'Nasarawa'}, deliveryAddress:{city:'Wuse II',state:'FCT'}, estimatedDistance:80, bids:[], agreedPrice:28000, transporter:{name:'Kola Rider'}, createdAt:'2023-10-10T08:00:00Z', buyerRating:5, buyerReview:'On time, handled carefully.' },
];

const EMPTY_FORM = { order:'', cargoDescription:'', weight:'', requiresCold:false, pickupCity:'', pickupState:'', pickupContact:'', deliveryCity:'', deliveryState:'', deliveryContact:'', requestedPickupDate:'', requestedDeliveryDate:'', notes:'' };

export default function FarmerShipmentsPage() {
  const { toast } = useToast();
  const [shipments, setShipments] = useState(DEMO_SHIPMENTS);
  const [tab, setTab] = useState('active');
  const [bidModal, setBidModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [createModal, setCreateModal] = useState(false);
  const [paidOrders, setPaidOrders] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    shipmentsApi.list().then(r=>{ if(r.data?.data?.shipments?.length) setShipments(r.data.data.shipments); });
    ordersApi.list({status:'paid,confirmed'}).then(r=>{ if(r.data?.data?.orders) setPaidOrders(r.data.data.orders); });
  }, []);

  const active = shipments.filter(s=>!['confirmed','cancelled','failed'].includes(s.status));
  const done   = shipments.filter(s=>['confirmed','cancelled'].includes(s.status));

  const acceptBid = async (shipment, bid) => {
    setActing(true);
    const res = await shipmentsApi.acceptBid(shipment._id, bid._id, bid.amount);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`🚛 Bid accepted! ${bid.transporter?.name} will handle this delivery.`);
    setShipments(p=>p.map(s=>s._id===shipment._id?{...s,status:'accepted',transporter:bid.transporter,agreedPrice:bid.amount,platformFee:Math.round(bid.amount*0.08),netTransporterPay:bid.amount-Math.round(bid.amount*0.08)}:s));
    setBidModal(null);
  };

  const createShipment = async () => {
    if (!form.cargoDescription||!form.weight||!form.pickupState||!form.deliveryState) return toast.error('Fill in cargo, weight, and both locations.');
    setActing(true);
    const res = await shipmentsApi.create({ order:form.order||undefined, cargo:{description:form.cargoDescription,totalWeight:Number(form.weight),requiresCold:form.requiresCold}, pickupAddress:{city:form.pickupCity,state:form.pickupState,contactPhone:form.pickupContact}, deliveryAddress:{city:form.deliveryCity,state:form.deliveryState,contactPhone:form.deliveryContact}, requestedPickupDate:form.requestedPickupDate, requestedDeliveryDate:form.requestedDeliveryDate, notes:form.notes });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('📦 Shipment posted! Transporters can now bid.');
    if (res.data?.data?.shipment) setShipments(p=>[res.data.data.shipment,...p]);
    setCreateModal(false); setForm(EMPTY_FORM);
  };

  const ShipCard = ({ s }) => {
    const pendingBids = s.bids?.filter(b=>b.status==='pending')||[];
    return (
      <div className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 hover:shadow-md transition-all p-4 ${pendingBids.length>0?'border-amber-200 dark:border-amber-900/40':'border-[rgb(var(--c-border))] hover:border-green-200'}`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <code className="text-[10px] font-mono font-bold text-green-700">{s.shipmentNumber}</code>
              <Badge color={SC[s.status]||'gray'} dot size="xs">{s.status.replace(/_/g,' ')}</Badge>
              {pendingBids.length>0&&<Badge color="amber" pulse size="xs">📊 {pendingBids.length} bid(s)</Badge>}
            </div>
            <p className="font-extrabold">{s.pickupAddress?.city||'—'}, {s.pickupAddress?.state} → {s.deliveryAddress?.city||'—'}, {s.deliveryAddress?.state}</p>
            <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.cargo?.description} · {s.cargo?.totalWeight} kg{s.cargo?.requiresCold?' · ❄️ Cold Chain':''}</p>
          </div>
          <div className="text-right shrink-0 ml-2">
            {s.agreedPrice?<p className="font-extrabold text-green-600">₦{Number(s.agreedPrice).toLocaleString()}</p>:<p className="text-[10px] text-amber-600 font-bold">Awaiting bids</p>}
            {s.estimatedDistance&&<p className="text-[9px] text-[rgb(var(--c-muted))]">{s.estimatedDistance} km</p>}
          </div>
        </div>
        {pendingBids.length>0&&(
          <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl mb-3">
            <p className="text-[9px] font-bold text-amber-700 mb-2">Best bid: ₦{Math.min(...pendingBids.map(b=>b.amount)).toLocaleString()} · {pendingBids.length} competing</p>
            <button onClick={()=>setBidModal(s)} className="px-3 py-1.5 text-[10px] font-bold bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition">📊 Review All Bids</button>
          </div>
        )}
        {s.transporter&&<p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">🚛 {s.transporter?.name||s.transporter} · {s.driverName||'Driver TBC'}</p>}
        {s.trackingUpdates?.length>0&&(
          <div className="text-[10px] text-blue-600 mb-2">📍 Last: {s.trackingUpdates.slice(-1)[0]?.address} — {new Date(s.trackingUpdates.slice(-1)[0]?.timestamp).toLocaleTimeString()}</div>
        )}
        {s.buyerRating>0&&<div className="text-[10px] text-amber-600 mb-2">⭐ Buyer rated: {s.buyerRating}/5 {s.buyerReview&&`— "${s.buyerReview}"`}</div>}
        <div className="flex gap-2">
          <button onClick={()=>setDetailModal(s)} className="flex-1 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))] transition">Full Details</button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">📦 My Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Post requests, review bids, and track deliveries</p></div>
        <Button onClick={()=>setCreateModal(true)}>➕ New Shipment</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active" value={active.length} icon="🚛" color="blue"/>
        <KPICard title="Bids Waiting" value={shipments.reduce((s,sh)=>s+(sh.bids?.filter(b=>b.status==='pending').length||0),0)} icon="📊" color="amber" subtitle="Review & accept"/>
        <KPICard title="Completed" value={done.filter(s=>s.status==='confirmed').length} icon="✅" color="green"/>
        <KPICard title="Total Shipped" value={`${shipments.filter(s=>s.status==='confirmed').reduce((s,sh)=>s+(sh.cargo?.totalWeight||0),0).toLocaleString()} kg`} icon="⚖️" color="teal"/>
      </div>

      <div className="flex gap-1.5">
        {[['active',`🔄 Active (${active.length})`],['done','✅ Done'],['all','All']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-green-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(tab==='active'?active:tab==='done'?done:shipments).map(s=><ShipCard key={s._id} s={s}/>)}
      </div>

      {/* ── Bid Review Modal ── */}
      <Modal isOpen={!!bidModal} onClose={()=>setBidModal(null)} title="📊 Review Transporter Bids" size="xl">
        {bidModal && (
          <div className="space-y-4">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-xs font-mono"><strong>{bidModal.shipmentNumber}</strong> · {bidModal.pickupAddress?.state} → {bidModal.deliveryAddress?.state} · {bidModal.cargo?.description}</div>
            <div className="space-y-3">
              {bidModal.bids?.filter(b=>b.status==='pending').sort((a,b)=>a.amount-b.amount).map((bid,i)=>(
                <div key={bid._id||i} className={`p-4 rounded-2xl border-2 transition ${i===0?'border-green-300 bg-green-50/30 dark:bg-green-900/5':'border-[rgb(var(--c-border))]'}`}>
                  {i===0&&<p className="text-[9px] font-bold text-green-600 mb-1.5">🏆 LOWEST BID</p>}
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-extrabold">{bid.transporter?.name||bid.transporter?.transporterProfile?.companyName}</p>
                      <div className="flex gap-1.5 mt-0.5 flex-wrap">
                        {bid.transporter?.transporterProfile?.rating>0&&<Badge color="amber" size="xs">⭐ {bid.transporter.transporterProfile.rating}</Badge>}
                        {bid.transporter?.transporterProfile?.totalDeliveries>0&&<Badge color="blue" size="xs">{bid.transporter.transporterProfile.totalDeliveries} deliveries</Badge>}
                        {bid.vehicleType&&<Badge color="gray" size="xs" className="capitalize">🚛 {bid.vehicleType}</Badge>}
                        {bid.vehiclePlate&&<Badge color="gray" size="xs">{bid.vehiclePlate}</Badge>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-extrabold text-green-600">₦{Number(bid.amount).toLocaleString()}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Est. {bid.estimatedDays} day(s)</p>
                      <p className="text-[9px] text-amber-600">Net to transporter: ₦{Math.round(bid.amount*0.92).toLocaleString()}</p>
                    </div>
                  </div>
                  {bid.notes&&<p className="text-[10px] text-[rgb(var(--c-muted))] italic mb-3">"{bid.notes}"</p>}
                  <Button onClick={()=>acceptBid(bidModal,bid)} loading={acting} size="sm" fullWidth variant={i===0?'primary':'secondary'}>✅ Accept This Bid — ₦{Number(bid.amount).toLocaleString()}</Button>
                </div>
              ))}
              {bidModal.bids?.filter(b=>b.status==='pending').length===0&&<p className="text-center py-8 text-[rgb(var(--c-muted))]">No pending bids yet.</p>}
            </div>
          </div>
        )}
      </Modal>

      {/* ── Detail Modal ── */}
      <Modal isOpen={!!detailModal} onClose={()=>setDetailModal(null)} title={`Shipment ${detailModal?.shipmentNumber}`} size="lg">
        {detailModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Status',detailModal.status.replace(/_/g,' ')],['Transporter',detailModal.transporter?.name||'—'],['Cargo',detailModal.cargo?.description],['Weight',`${detailModal.cargo?.totalWeight} kg`],['Agreed Price',detailModal.agreedPrice?`₦${Number(detailModal.agreedPrice).toLocaleString()}`:'—'],['Platform Fee',detailModal.platformFee?`₦${Number(detailModal.platformFee).toLocaleString()}`:'—'],['Driver',detailModal.driverName||'TBC'],['Plate',detailModal.vehiclePlate||'TBC']].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5 capitalize"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            {detailModal.trackingUpdates?.length>0&&(
              <DataCard title="📍 Live Tracking">
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {detailModal.trackingUpdates.map((t,i)=>(
                    <div key={i} className="flex gap-2 text-xs">
                      <div className={`w-2 h-2 rounded-full mt-0.5 shrink-0 ${i===detailModal.trackingUpdates.length-1?'bg-blue-500 animate-pulse':'bg-gray-300'}`}/>
                      <div><p className="font-semibold">{t.address}</p>{t.note&&<p className="text-[rgb(var(--c-muted))]">{t.note}</p>}<p className="text-[9px] text-[rgb(var(--c-muted))]">{new Date(t.timestamp).toLocaleString()}</p></div>
                    </div>
                  ))}
                </div>
              </DataCard>
            )}
          </div>
        )}
      </Modal>

      {/* ── Create Shipment Modal ── */}
      <Modal isOpen={createModal} onClose={()=>setCreateModal(false)} title="📦 Post Shipment Request" size="xl"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setCreateModal(false)}>Cancel</Button><Button onClick={createShipment} loading={acting}>🚛 Post for Bids</Button></div>}>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Link to Paid Order (Optional)</label>
            <select value={form.order} onChange={e=>setForm(f=>({...f,order:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">
              <option value="">No order link (standalone shipment)</option>
              {paidOrders.map(o=><option key={o._id} value={o._id}>{o.orderNumber} — ₦{Number(o.totalAmount).toLocaleString()}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Cargo Description *</label>
            <input value={form.cargoDescription} onChange={e=>setForm(f=>({...f,cargoDescription:e.target.value}))} placeholder="e.g. Rice FARO 44 — 40 bags (2 tonnes)" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Total Weight (kg) *</label>
            <input type="number" value={form.weight} onChange={e=>setForm(f=>({...f,weight:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/>
          </div>
          <div className="flex items-end pb-1">
            <div className="flex items-center gap-2">
              <button onClick={()=>setForm(f=>({...f,requiresCold:!f.requiresCold}))} className={`w-10 h-5 rounded-full transition-colors relative ${form.requiresCold?'bg-blue-500':'bg-gray-200 dark:bg-gray-700'}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form.requiresCold?'left-5':'left-0.5'}`}/></button>
              <span className="text-sm font-medium">❄️ Cold Chain Required</span>
            </div>
          </div>
          {[['pickupCity','Pickup City'],['pickupState','Pickup State'],['deliveryCity','Delivery City'],['deliveryState','Delivery State'],['pickupContact','Pickup Phone'],['deliveryContact','Delivery Phone'],['requestedPickupDate','Requested Pickup Date'],['requestedDeliveryDate','Requested Delivery Date']].map(([k,l])=>(
            <div key={k}>
              <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
              <input type={k.includes('Date')?'date':'text'} value={form[k]||''} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/>
            </div>
          ))}
          <div className="col-span-2">
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Special Instructions</label>
            <textarea value={form.notes||''} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} rows={2} placeholder="Any special handling, access instructions, etc." className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/>
          </div>
        </div>
      </Modal>
    </div>
  );
}
