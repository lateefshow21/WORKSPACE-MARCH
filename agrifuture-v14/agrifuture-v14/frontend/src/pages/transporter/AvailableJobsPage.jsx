import { useState, useEffect } from 'react';
import { shipmentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const DEMO_JOBS = [
  { _id:'j1', shipmentNumber:'SHIP-002415', status:'quote_requested', farmer:{name:'Kaduna Farms Ltd',farmerProfile:{farmName:'Kaduna Farms',rating:4.7}}, cargo:{description:'Soybean — 5 tonnes',totalWeight:5000,requiresCold:false}, pickupAddress:{city:'Kaduna',state:'Kaduna'}, deliveryAddress:{city:'Abuja',state:'FCT'}, estimatedDistance:190, order:{orderNumber:'ORD-002415',totalAmount:480000}, createdAt:'2023-10-15T10:00Z', requestedPickupDate:'2023-10-17', requestedDeliveryDate:'2023-10-18', bids:[] },
  { _id:'j2', shipmentNumber:'SHIP-002416', status:'quote_requested', farmer:{name:'Benue Harvest Co.',farmerProfile:{farmName:'Benue Harvest',rating:4.5}}, cargo:{description:'Cassava — 8 tonnes',totalWeight:8000,requiresCold:false}, pickupAddress:{city:'Makurdi',state:'Benue'}, deliveryAddress:{city:'Port Harcourt',state:'Rivers'}, estimatedDistance:420, order:{orderNumber:'ORD-002416',totalAmount:960000}, createdAt:'2023-10-15T09:00Z', requestedPickupDate:'2023-10-18', requestedDeliveryDate:'2023-10-20', bids:[{transporter:{name:'FastTrack Logistics'},amount:95000,submittedAt:'2023-10-15T11:00Z'}] },
  { _id:'j3', shipmentNumber:'SHIP-002417', status:'quote_requested', farmer:{name:'Plateau Veg Farm',farmerProfile:{farmName:'Plateau Veg',rating:4.6}}, cargo:{description:'Tomato — 3 tonnes',totalWeight:3000,requiresCold:true}, pickupAddress:{city:'Jos',state:'Plateau'}, deliveryAddress:{city:'Kano',state:'Kano'}, estimatedDistance:280, order:{orderNumber:'ORD-002417',totalAmount:360000}, createdAt:'2023-10-14T14:00Z', requestedPickupDate:'2023-10-17', requestedDeliveryDate:'2023-10-18', bids:[] },
  { _id:'j4', shipmentNumber:'SHIP-002418', status:'quote_requested', farmer:{name:'Nasarawa Spice Farm',farmerProfile:{farmName:'Nasarawa Spice',rating:4.8}}, cargo:{description:'Dried Chilli — 500 kg',totalWeight:500,requiresCold:false}, pickupAddress:{city:'Lafia',state:'Nasarawa'}, deliveryAddress:{city:'Lagos',state:'Lagos'}, estimatedDistance:800, order:{orderNumber:'ORD-002418',totalAmount:720000}, createdAt:'2023-10-14T08:00Z', requestedPickupDate:'2023-10-20', requestedDeliveryDate:'2023-10-22', bids:[] },
];

export default function AvailableJobsPage() {
  const { toast } = useToast();
  const [jobs, setJobs] = useState(DEMO_JOBS);
  const [filter, setFilter] = useState('all');
  const [bidModal, setBidModal] = useState(null);
  const [bid, setBid] = useState({ amount:'', vehicleType:'truck', vehiclePlate:'', estimatedDays:'1', notes:'' });
  const [submitting, setSubmitting] = useState(false);
  const [myBids, setMyBids] = useState({});

  useEffect(() => {
    shipmentsApi.available().then(r => { if (r.data?.data?.shipments?.length) setJobs(r.data.data.shipments); });
  }, []);

  const filtered = filter === 'all' ? jobs : filter === 'cold' ? jobs.filter(j=>j.cargo?.requiresCold) : jobs.filter(j=>!j.cargo?.requiresCold);

  const submitBid = async () => {
    if (!bidModal || !bid.amount) return toast.error('Enter your bid amount.');
    if (Number(bid.amount) <= 0) return toast.error('Bid must be greater than ₦0.');
    setSubmitting(true);
    const res = await shipmentsApi.placeBid(bidModal._id, { amount: Number(bid.amount), vehicleType: bid.vehicleType, vehiclePlate: bid.vehiclePlate, estimatedDays: Number(bid.estimatedDays), notes: bid.notes });
    setSubmitting(false);
    if (res.error) return toast.error(res.error);
    toast.success(`Bid of ₦${Number(bid.amount).toLocaleString()} placed for ${bidModal.shipmentNumber}!`);
    setMyBids(b => ({ ...b, [bidModal._id]: Number(bid.amount) }));
    setBidModal(null); setBid({ amount:'', vehicleType:'truck', vehiclePlate:'', estimatedDays:'1', notes:'' });
  };

  const estimatedRevenue = bid.amount ? Number(bid.amount) * 0.92 : 0;

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">🔍 Available Jobs</h1><p className="text-sm text-[rgb(var(--c-muted))]">Bid on open shipment requests · Bids expire in 24h</p></div>
        <div className="flex gap-1.5">
          {['all','standard','cold'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition capitalize ${filter===f?'bg-amber-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{f==='cold'?'❄️ Cold Chain':f}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Available Jobs" value={filtered.length} icon="📦" color="amber"/>
        <KPICard title="My Active Bids" value={Object.keys(myBids).length} icon="📊" color="blue"/>
        <KPICard title="Cold Chain Jobs" value={jobs.filter(j=>j.cargo?.requiresCold).length} icon="❄️" color="teal"/>
        <KPICard title="Avg Bid Value" value={Object.keys(myBids).length ? `₦${Math.round(Object.values(myBids).reduce((s,v)=>s+v,0)/Object.keys(myBids).length).toLocaleString()}` : '—'} icon="💰" color="green"/>
      </div>

      <div className="space-y-4">
        {filtered.map(job => (
          <div key={job._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 transition-all hover:shadow-md p-4 ${job.cargo?.requiresCold?'border-blue-200 dark:border-blue-900':'border-[rgb(var(--c-border))] hover:border-amber-200'}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <code className="text-[10px] font-mono font-bold text-amber-700">{job.shipmentNumber}</code>
                  {job.cargo?.requiresCold && <Badge color="blue" size="xs">❄️ Cold Chain Required</Badge>}
                  {myBids[job._id] && <Badge color="green" size="xs" dot>✓ Bid: ₦{myBids[job._id].toLocaleString()}</Badge>}
                  {job.bids?.length > 0 && <Badge color="gray" size="xs">{job.bids.length} competing bid(s)</Badge>}
                </div>
                <p className="font-extrabold text-lg">{job.pickupAddress?.city}, {job.pickupAddress?.state} → {job.deliveryAddress?.city}, {job.deliveryAddress?.state}</p>
                <p className="text-sm text-[rgb(var(--c-muted))]">{job.cargo?.description}</p>
              </div>
              <div className="text-right shrink-0 ml-4">
                <p className="text-[10px] text-[rgb(var(--c-muted))]">Order Value</p>
                <p className="font-extrabold text-green-600">₦{Number(job.order?.totalAmount||0).toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
              {[['Distance',`${job.estimatedDistance||'?'} km`],['Cargo Weight',`${(job.cargo?.totalWeight||0).toLocaleString()} kg`],['Pickup Date',job.requestedPickupDate?new Date(job.requestedPickupDate).toLocaleDateString():'Flexible'],['Delivery Date',job.requestedDeliveryDate?new Date(job.requestedDeliveryDate).toLocaleDateString():'Flexible']].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2 text-center">
                  <p className="text-[8px] text-[rgb(var(--c-muted))] uppercase tracking-wider">{k}</p>
                  <p className="text-xs font-bold">{v}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <p className="text-[10px] text-[rgb(var(--c-muted))]">Posted by: <strong>{job.farmer?.name}</strong> · ⭐ {job.farmer?.farmerProfile?.rating || '—'}</p>
              <div className="flex-1"/>
              {myBids[job._id]
                ? <Badge color="green" size="sm">✅ Bid Submitted — ₦{myBids[job._id].toLocaleString()}</Badge>
                : <Button size="sm" onClick={()=>{setBidModal(job);setBid({amount:'',vehicleType:'truck',vehiclePlate:'',estimatedDays:'1',notes:''});}}>Place Bid</Button>
              }
            </div>
          </div>
        ))}
      </div>

      {/* ── Bid Modal ── */}
      <Modal isOpen={!!bidModal} onClose={()=>setBidModal(null)} title={`📊 Place Bid — ${bidModal?.shipmentNumber}`} size="lg"
        footer={<div className="flex items-center justify-between w-full"><div>{bid.amount&&<><p className="text-sm font-extrabold text-green-600">Your net: ₦{estimatedRevenue.toLocaleString()}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">After 8% platform fee</p></>}</div><div className="flex gap-3"><Button variant="secondary" onClick={()=>setBidModal(null)}>Cancel</Button><Button onClick={submitBid} loading={submitting}>🚛 Submit Bid</Button></div></div>}>
        {bidModal && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl">
              <p className="font-bold text-sm">{bidModal.pickupAddress?.state} → {bidModal.deliveryAddress?.state}</p>
              <p className="text-[10px] text-[rgb(var(--c-muted))]">{bidModal.cargo?.description} · {bidModal.estimatedDistance} km · {bidModal.cargo?.totalWeight} kg</p>
              {bidModal.bids?.length > 0 && <p className="text-[10px] text-amber-700 mt-1 font-bold">📊 Current lowest bid: ₦{Math.min(...bidModal.bids.map(b=>b.amount)).toLocaleString()}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Your Bid Amount (₦) *</label>
                <input type="number" value={bid.amount} onChange={e=>setBid(b=>({...b,amount:e.target.value}))} placeholder="e.g. 45000" className="w-full px-4 py-3 text-xl font-extrabold rounded-xl border-2 border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:border-amber-500"/>
              </div>
              {[['vehicleType','Vehicle Type','text','e.g. truck, van, refrigerated'],['vehiclePlate','Vehicle Plate','text','e.g. ABJ-384-HG'],['estimatedDays','Estimated Days','number','1']].map(([k,l,t,ph])=>(
                <div key={k}>
                  <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
                  <input type={t} value={bid[k]} onChange={e=>setBid(b=>({...b,[k]:e.target.value}))} placeholder={ph} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30"/>
                </div>
              ))}
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Notes to Farmer (Optional)</label>
                <textarea value={bid.notes} onChange={e=>setBid(b=>({...b,notes:e.target.value}))} rows={2} placeholder="Why should the farmer pick you? Mention any special conditions…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 resize-none"/>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
