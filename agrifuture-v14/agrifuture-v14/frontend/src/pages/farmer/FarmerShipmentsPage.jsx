import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { shipmentsApi, ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs, ConfirmDialog } from '../../components/ui/index.jsx';

const STATUS_COLOR = { pending_assignment:'gray', quote_requested:'blue', quote_received:'amber', accepted:'teal', awaiting_pickup:'indigo', picked_up:'cyan', in_transit:'indigo', arrived:'purple', delivered:'green', confirmed:'green', cancelled:'red' };

const DEMO_SHIPMENTS = [
  { _id:'s1', shipmentNumber:'SHIP-002412', status:'quote_received', order:{orderNumber:'ORD-002412'}, buyer:{name:'FoodMart PLC'}, cargo:{description:'Rice FARO 44 — 40 bags (2 tonnes)',totalWeight:2000,requiresCold:false}, pickupAddress:{city:'Karu',state:'Nasarawa'}, deliveryAddress:{city:'Garki',state:'FCT'}, estimatedDistance:85, bids:[{_id:'b1',transporter:{name:'ABC Haulage Ltd',transporterProfile:{companyName:'ABC Haulage',rating:4.8,totalDeliveries:842}},amount:45000,vehicleType:'truck',estimatedDays:1,notes:'Available tomorrow morning',status:'pending',submittedAt:'2023-10-15T11:00:00Z'},{_id:'b2',transporter:{name:'Plateau Logistics',transporterProfile:{companyName:'Plateau Logistics',rating:4.6,totalDeliveries:412}},amount:42000,vehicleType:'truck',estimatedDays:1,notes:'Best price — our truck is nearby',status:'pending',submittedAt:'2023-10-15T12:30:00Z'}], agreedPrice:null, createdAt:'2023-10-15T09:00:00Z' },
  { _id:'s2', shipmentNumber:'SHIP-002411', status:'in_transit', order:{orderNumber:'ORD-002411'}, buyer:{name:'FoodMart PLC'}, cargo:{description:'Dried Red Chilli — 120 kg',totalWeight:120,requiresCold:false}, pickupAddress:{city:'Lafia',state:'Nasarawa'}, deliveryAddress:{city:'Garki',state:'FCT'}, estimatedDistance:90, bids:[], agreedPrice:65000, transporter:{name:'ABC Haulage Ltd'}, driverName:'Musa Ibrahim', driverPhone:'0804411000', vehiclePlate:'ABJ-384-HG', createdAt:'2023-10-14T08:00:00Z' },
  { _id:'s3', shipmentNumber:'SHIP-002408', status:'confirmed', order:{orderNumber:'ORD-002408'}, buyer:{name:"Mama's Kitchen"}, cargo:{description:'Cabbage — 50 crates',totalWeight:600}, pickupAddress:{city:'Karu',state:'Nasarawa'}, deliveryAddress:{city:'Wuse II',state:'FCT'}, estimatedDistance:80, bids:[], agreedPrice:28000, transporter:{name:'Kola Rider'}, createdAt:'2023-10-10T08:00:00Z' },
];

export default function FarmerShipmentsPage() {
  const { toast } = useToast();
  const [shipments, setShipments] = useState(DEMO_SHIPMENTS);
  const [tab, setTab] = useState('active');
  const [selected, setSelected] = useState(null);
  const [acceptBidModal, setAcceptBidModal] = useState(null);
  const [createModal, setCreateModal] = useState(false);
  const [paidOrders, setPaidOrders] = useState([]);
  const [form, setForm] = useState({ order:'', cargoDescription:'', weight:'', requiresCold:false, pickupCity:'', pickupState:'', deliveryCity:'', deliveryState:'', pickupContact:'', deliveryContact:'', requestedPickupDate:'', requestedDeliveryDate:'' });
  const [acting, setActing] = useState(false);

  useEffect(() => {
    shipmentsApi.list().then(r => { if (r.data?.data?.shipments?.length) setShipments(r.data.data.shipments); });
    ordersApi.list({ status:'paid' }).then(r => { if (r.data?.data?.orders) setPaidOrders(r.data.data.orders); });
  }, []);

  const active = shipments.filter(s => !['confirmed','cancelled','failed'].includes(s.status));
  const done = shipments.filter(s => ['confirmed','cancelled'].includes(s.status));

  const acceptBid = async (shipment, bid) => {
    setActing(true);
    const res = await shipmentsApi.acceptBid(shipment._id, bid._id, bid.amount);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`Bid accepted! ${bid.transporter?.name} will handle this delivery.`);
    setShipments(p => p.map(s => s._id === shipment._id ? { ...s, status: 'accepted', transporter: bid.transporter, agreedPrice: bid.amount } : s));
    setAcceptBidModal(null);
  };

  const createShipment = async () => {
    if (!form.order || !form.cargoDescription || !form.weight) return toast.error('Fill in order, cargo, and weight.');
    setActing(true);
    const res = await shipmentsApi.create({
      order: form.order,
      cargo: { description: form.cargoDescription, totalWeight: Number(form.weight), requiresCold: form.requiresCold },
      pickupAddress: { city: form.pickupCity, state: form.pickupState, contactPhone: form.pickupContact },
      deliveryAddress: { city: form.deliveryCity, state: form.deliveryState, contactPhone: form.deliveryContact },
      requestedPickupDate: form.requestedPickupDate,
      requestedDeliveryDate: form.requestedDeliveryDate,
    });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('Shipment posted! Transporters can now bid.');
    if (res.data?.data?.shipment) setShipments(p => [res.data.data.shipment, ...p]);
    setCreateModal(false);
  };

  const ShipCard = ({ s }) => (
    <div className="bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 hover:shadow-md transition-all p-4 cursor-pointer" onClick={() => setSelected(s)}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <code className="text-[10px] font-mono font-bold text-green-700">{s.shipmentNumber}</code>
            <Badge color={STATUS_COLOR[s.status]||'gray'} dot size="xs">{s.status.replace(/_/g,' ')}</Badge>
            {s.bids?.filter(b=>b.status==='pending').length > 0 && <Badge color="amber" size="xs" pulse>🔔 {s.bids.filter(b=>b.status==='pending').length} bid(s)</Badge>}
          </div>
          <p className="font-extrabold text-sm">{s.pickupAddress?.city}, {s.pickupAddress?.state} → {s.deliveryAddress?.city}, {s.deliveryAddress?.state}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.cargo?.description}</p>
        </div>
        <div className="text-right shrink-0 ml-2">
          {s.agreedPrice ? <p className="font-extrabold text-green-600">₦{Number(s.agreedPrice).toLocaleString()}</p> : <p className="text-[10px] text-amber-600 font-bold">Awaiting bids</p>}
          {s.estimatedDistance && <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.estimatedDistance} km</p>}
        </div>
      </div>

      {/* Bids row */}
      {s.bids?.filter(b=>b.status==='pending').length > 0 && (
        <div className="mt-2 p-2 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl">
          <p className="text-[9px] font-bold text-amber-700 mb-1.5">📊 {s.bids.filter(b=>b.status==='pending').length} Bid(s) — Best: ₦{Math.min(...s.bids.map(b=>b.amount)).toLocaleString()}</p>
          <div className="flex gap-2" onClick={e => e.stopPropagation()}>
            <button onClick={() => { setSelected(s); setAcceptBidModal(s); }} className="px-3 py-1.5 text-[10px] font-bold bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition">View & Accept Bids</button>
          </div>
        </div>
      )}

      {s.transporter && <p className="mt-2 text-[10px] text-[rgb(var(--c-muted))]">🚛 {s.transporter?.name || s.transporter} · {s.driverName || 'Driver TBC'} · {s.vehiclePlate || 'Plate TBC'}</p>}
    </div>
  );

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">📦 My Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Request, manage, and track shipments from your farm</p></div>
        <Button onClick={() => setCreateModal(true)}>➕ Request Shipment</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Shipments" value={active.length} icon="🚛" color="blue"/>
        <KPICard title="Bids Waiting" value={shipments.reduce((s,sh)=>s+(sh.bids?.filter(b=>b.status==='pending').length||0),0)} icon="📊" color="amber" subtitle="Review & accept"/>
        <KPICard title="Completed" value={done.filter(s=>s.status==='confirmed').length} icon="✅" color="green"/>
        <KPICard title="Total Shipped" value={`${shipments.filter(s=>s.status==='confirmed').reduce((sum,s)=>sum+(s.cargo?.totalWeight||0),0)} kg`} icon="⚖️" color="teal"/>
      </div>

      <Tabs tabs={[{value:'active',label:`🔄 Active (${active.length})`},{value:'done',label:'✅ Done'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(tab==='active'?active:tab==='done'?done:shipments).map(s=><ShipCard key={s._id} s={s}/>)}
      </div>

      {/* ── Bid Review Modal ── */}
      <Modal isOpen={!!acceptBidModal} onClose={()=>setAcceptBidModal(null)} title="📊 Review Transporter Bids" size="lg">
        {acceptBidModal && (
          <div className="space-y-4">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-xs"><strong>{acceptBidModal.shipmentNumber}</strong> · {acceptBidModal.pickupAddress?.state} → {acceptBidModal.deliveryAddress?.state} · {acceptBidModal.cargo?.description}</div>
            <div className="space-y-3">
              {acceptBidModal.bids?.filter(b=>b.status==='pending').map((bid,i) => (
                <div key={bid._id||i} className={`p-4 rounded-2xl border-2 transition ${i===0?'border-green-300 bg-green-50/30 dark:bg-green-900/5':'border-[rgb(var(--c-border))]'}`}>
                  {i===0 && <p className="text-[9px] font-bold text-green-600 mb-1.5">⭐ BEST BID</p>}
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-extrabold">{bid.transporter?.name || bid.transporter?.transporterProfile?.companyName}</p>
                      <div className="flex gap-2 mt-0.5">
                        {bid.transporter?.transporterProfile?.rating > 0 && <Badge color="amber" size="xs">⭐ {bid.transporter.transporterProfile.rating}</Badge>}
                        {bid.transporter?.transporterProfile?.totalDeliveries > 0 && <Badge color="blue" size="xs">{bid.transporter.transporterProfile.totalDeliveries} deliveries</Badge>}
                        {bid.vehicleType && <Badge color="gray" size="xs" className="capitalize">{bid.vehicleType}</Badge>}
                      </div>
                    </div>
                    <p className="text-xl font-extrabold text-green-600">₦{Number(bid.amount).toLocaleString()}</p>
                  </div>
                  {bid.estimatedDays && <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">Estimated: {bid.estimatedDays} day(s) · Submitted: {new Date(bid.submittedAt).toLocaleString()}</p>}
                  {bid.notes && <p className="text-xs text-[rgb(var(--c-muted))] italic mb-3">"{bid.notes}"</p>}
                  <Button onClick={() => acceptBid(acceptBidModal, bid)} loading={acting} size="sm" fullWidth>✅ Accept This Bid</Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* ── Create Shipment Modal ── */}
      <Modal isOpen={createModal} onClose={()=>setCreateModal(false)} title="📦 Request New Shipment" size="xl"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setCreateModal(false)}>Cancel</Button><Button onClick={createShipment} loading={acting}>Post Shipment Request</Button></div>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Link to Order</label>
            <select value={form.order} onChange={e=>setForm(f=>({...f,order:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30">
              <option value="">Select a paid/confirmed order…</option>
              {paidOrders.map(o=><option key={o._id} value={o._id}>{o.orderNumber} — ₦{Number(o.totalAmount).toLocaleString()}</option>)}
            </select>
          </div>
          {[['Cargo Description','cargoDescription','text'],['Total Weight (kg)','weight','number'],['Pickup City','pickupCity','text'],['Pickup State','pickupState','text'],['Delivery City','deliveryCity','text'],['Delivery State','deliveryState','text'],['Pickup Contact Phone','pickupContact','tel'],['Delivery Contact Phone','deliveryContact','tel'],['Requested Pickup Date','requestedPickupDate','date'],['Requested Delivery Date','requestedDeliveryDate','date']].map(([label,name,type])=>(
            <div key={name}>
              <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>
              <input type={type} value={form[name]||''} onChange={e=>setForm(f=>({...f,[name]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
            </div>
          ))}
          <div className="flex items-center gap-3">
            <button onClick={()=>setForm(f=>({...f,requiresCold:!f.requiresCold}))} className={`w-10 h-5 rounded-full transition-colors ${form.requiresCold?'bg-blue-500':'bg-gray-200 dark:bg-gray-700'} relative`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form.requiresCold?'left-5':'left-0.5'}`}/></button>
            <span className="text-sm font-medium">❄️ Cold Chain Required</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
