import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { shipmentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const VEHICLE_TYPES = ['truck','van','refrigerated','flatbed','pickup','motorcycle'];
const DEMO = [
  { _id:'j1', shipmentNumber:'SHIP-002412', status:'quote_received', farmer:{name:'Agrifuture Farm',farmerProfile:{farmName:'Agrifuture Farm',rating:4.9,totalReviews:14}}, cargo:{description:'Rice FARO 44 — 40 bags (2 tonnes)',totalWeight:2000,requiresCold:false}, pickupAddress:{city:'Karu',state:'Nasarawa',contactPhone:'0801234'}, deliveryAddress:{city:'Garki',state:'FCT',contactPhone:'014411000'}, estimatedDistance:85, requestedPickupDate:'2023-10-16', requestedDeliveryDate:'2023-10-17', bids:[{transporter:{name:'XY Haulage'},amount:46000,vehicleType:'truck'},{transporter:{name:'Lagos Rider'},amount:43500,vehicleType:'truck'}], createdAt:'2023-10-15T09:00:00Z' },
  { _id:'j2', shipmentNumber:'SHIP-002413', status:'quote_requested', farmer:{name:'Plateau Veg Farm',farmerProfile:{farmName:'Plateau Veg Farm',rating:4.7,totalReviews:9}}, cargo:{description:'Fresh Cabbage — 80 crates (~960 kg)',totalWeight:960,requiresCold:false}, pickupAddress:{city:'Jos',state:'Plateau',contactPhone:'0803456'}, deliveryAddress:{city:'Wuse II',state:'FCT',contactPhone:'014411001'}, estimatedDistance:320, requestedPickupDate:'2023-10-17', requestedDeliveryDate:'2023-10-18', bids:[], createdAt:'2023-10-15T10:00:00Z' },
  { _id:'j3', shipmentNumber:'SHIP-002414', status:'quote_requested', farmer:{name:'Benue Bean Farm',farmerProfile:{farmName:'Benue Bean Farm',rating:4.5,totalReviews:6}}, cargo:{description:'Soybeans Export — 500 kg',totalWeight:500,requiresCold:false}, pickupAddress:{city:'Makurdi',state:'Benue',contactPhone:'0809234'}, deliveryAddress:{city:'Apapa',state:'Lagos',contactPhone:'018001234'}, estimatedDistance:850, requestedPickupDate:'2023-10-18', requestedDeliveryDate:'2023-10-20', bids:[], notes:'Driver must have export documentation.', createdAt:'2023-10-15T11:00:00Z' },
  { _id:'j4', shipmentNumber:'SHIP-002415', status:'quote_received', farmer:{name:'Kano Grain Ltd',farmerProfile:{farmName:'Kano Grain Ltd',rating:4.3}}, cargo:{description:'Groundnut — 200 kg bagged',totalWeight:200,requiresCold:false}, pickupAddress:{city:'Kano',state:'Kano',contactPhone:'064411'}, deliveryAddress:{city:'Ikeja',state:'Lagos',contactPhone:'018001235'}, estimatedDistance:1050, requestedPickupDate:'2023-10-19', requestedDeliveryDate:'2023-10-21', bids:[{transporter:{name:'Kano Express'},amount:95000,vehicleType:'truck'}], createdAt:'2023-10-15T12:00:00Z' },
];

export default function AvailableJobsPage() {
  const { toast } = useToast();
  const [jobs, setJobs]         = useState(DEMO);
  const [bidModal, setBidModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [form, setForm] = useState({ amount:'', vehicleType:'truck', vehiclePlate:'', estimatedDays:'1', notes:'' });
  const [acting, setActing] = useState(false);
  const [filterState, setFilterState] = useState('');
  const [filterCold, setFilterCold] = useState(false);

  useEffect(() => {
    shipmentsApi.getAvailable({ state:filterState, requiresCold:filterCold?'true':'' }).then(r=>{ if(r.data?.data?.shipments?.length) setJobs(r.data.data.shipments); });
  }, [filterState, filterCold]);

  const PLATFORM_FEE = 0.08;
  const net = (amt) => Math.round(Number(amt) * (1-PLATFORM_FEE));
  const perKm = (amt, dist) => dist>0 ? (Number(amt)/dist).toFixed(0) : '—';

  const submitBid = async () => {
    if (!bidModal||!form.amount||!form.vehiclePlate) return toast.error('Amount and vehicle plate required.');
    setActing(true);
    const res = await shipmentsApi.placeBid(bidModal._id, { amount:Number(form.amount), vehicleType:form.vehicleType, vehiclePlate:form.vehiclePlate, estimatedDays:Number(form.estimatedDays||1), notes:form.notes });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`🎉 Bid placed — ₦${Number(form.amount).toLocaleString()}. Farmer will review shortly.`);
    setJobs(p=>p.map(j=>j._id===bidModal._id?{...j,bids:[...(j.bids||[]),{transporter:{name:'You'},amount:Number(form.amount),vehicleType:form.vehicleType,status:'pending'}]}:j));
    setBidModal(null); setForm({amount:'',vehicleType:'truck',vehiclePlate:'',estimatedDays:'1',notes:''});
  };

  const filtered = jobs.filter(j=>{ const ms=!filterState||j.pickupAddress?.state?.toLowerCase().includes(filterState.toLowerCase()); const mc=!filterCold||j.cargo?.requiresCold; return ms&&mc; });

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🔍 Available Jobs</h1><p className="text-sm text-[rgb(var(--c-muted))]">Browse open shipments · Platform fee: 8% of agreed price</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Open Jobs" value={filtered.length} icon="📋" color="blue" subtitle="Available now"/>
        <KPICard title="My Active Bids" value={filtered.reduce((s,j)=>s+(j.bids?.filter(b=>b.transporter?.name==='You').length||0),0)} icon="📊" color="amber"/>
        <KPICard title="New (24h)" value={filtered.filter(j=>new Date()-new Date(j.createdAt)<86400000).length} icon="🆕" color="green"/>
        <KPICard title="Long Haul (>500km)" value={filtered.filter(j=>(j.estimatedDistance||0)>500).length} icon="🛣️" color="teal"/>
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <input value={filterState} onChange={e=>setFilterState(e.target.value)} placeholder="🔍 Filter by pickup state…" className="flex-1 min-w-40 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none"/>
        <button onClick={()=>setFilterCold(x=>!x)} className={`px-3 py-2 text-xs font-bold rounded-xl border-2 transition ${filterCold?'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700':'border-[rgb(var(--c-border))]'}`}>❄️ Cold Chain Only</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(j => {
          const otherBids = (j.bids||[]).filter(b=>b.transporter?.name!=='You');
          const lowestBid = otherBids.length>0?Math.min(...otherBids.map(b=>b.amount)):null;
          const myBid = (j.bids||[]).find(b=>b.transporter?.name==='You');
          return (
          <div key={j._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 hover:shadow-md transition-all p-4 ${myBid?'border-green-300 dark:border-green-700':'border-[rgb(var(--c-border))] hover:border-amber-200'}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <code className="text-[10px] font-mono font-bold text-amber-600">{j.shipmentNumber}</code>
                  {j.cargo?.requiresCold&&<Badge color="blue" size="xs">❄️ Cold Chain</Badge>}
                  {(j.estimatedDistance||0)>500&&<Badge color="purple" size="xs">🛣️ Long Haul</Badge>}
                  {otherBids.length===0&&<Badge color="green" size="xs">🆕 No Bids Yet</Badge>}
                  {myBid&&<Badge color="green" dot size="xs">My Bid Active</Badge>}
                </div>
                <p className="font-extrabold">{j.pickupAddress?.city}, {j.pickupAddress?.state} → {j.deliveryAddress?.city}, {j.deliveryAddress?.state}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">{j.cargo?.description} · {j.estimatedDistance} km</p>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p className="text-[10px] text-[rgb(var(--c-muted))]">Pickup</p>
                <p className="text-xs font-bold">{j.requestedPickupDate?new Date(j.requestedPickupDate).toLocaleDateString():'ASAP'}</p>
              </div>
            </div>

            {/* Cargo details */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[['Weight',`${Number(j.cargo?.totalWeight||0).toLocaleString()} kg`],['Distance',`${j.estimatedDistance||'?'} km`],['Bids',`${(j.bids||[]).length} placed`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2 text-center">
                  <p className="text-[8px] text-[rgb(var(--c-muted))] uppercase">{k}</p>
                  <p className="text-xs font-extrabold">{v}</p>
                </div>
              ))}
            </div>

            {/* Farm info */}
            <div className="flex items-center gap-2 mb-3 text-[10px]">
              <div className="w-6 h-6 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center text-xs">👨‍🌾</div>
              <span className="font-semibold">{j.farmer?.farmerProfile?.farmName||j.farmer?.name}</span>
              {j.farmer?.farmerProfile?.rating>0&&<span className="text-amber-600">⭐ {j.farmer.farmerProfile.rating}</span>}
            </div>

            {/* Bid competition info */}
            {otherBids.length>0&&(
              <div className="p-2 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl mb-3 text-[9px]">
                <p className="font-bold text-amber-700">{otherBids.length} competitor(s) · Lowest: ₦{lowestBid?.toLocaleString()}</p>
                {j.estimatedDistance&&lowestBid&&<p className="text-amber-600">₦{perKm(lowestBid,j.estimatedDistance)}/km</p>}
              </div>
            )}

            {myBid?(
              <div className="p-2 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl text-[10px]">
                <p className="font-bold text-green-700">✅ Your bid: ₦{Number(myBid.amount).toLocaleString()} · Net: ₦{net(myBid.amount).toLocaleString()}</p>
              </div>
            ):(
              <div className="flex gap-2">
                <button onClick={()=>setDetailModal(j)} className="flex-1 py-2 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))] transition">Details</button>
                <button onClick={()=>setBidModal(j)} className="flex-1 py-2 text-[10px] font-bold bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition">📊 Place Bid</button>
              </div>
            )}
          </div>
          );
        })}
      </div>

      {/* ── Place Bid Modal ── */}
      <Modal isOpen={!!bidModal} onClose={()=>setBidModal(null)} title={`📊 Place Bid — ${bidModal?.shipmentNumber}`} size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setBidModal(null)}>Cancel</Button><Button onClick={submitBid} loading={acting}>📊 Submit Bid</Button></div>}>
        {bidModal&&(
          <div className="space-y-4">
            {/* Route summary */}
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))] text-xs">
              <p className="font-extrabold text-sm mb-1">{bidModal.pickupAddress?.city}, {bidModal.pickupAddress?.state} → {bidModal.deliveryAddress?.city}, {bidModal.deliveryAddress?.state}</p>
              <div className="flex gap-3 text-[rgb(var(--c-muted))]">
                <span>📦 {bidModal.cargo?.description}</span>
                <span>⚖️ {bidModal.cargo?.totalWeight} kg</span>
                <span>🛣️ ~{bidModal.estimatedDistance} km</span>
                <span>📅 Pickup: {bidModal.requestedPickupDate?new Date(bidModal.requestedPickupDate).toLocaleDateString():'ASAP'}</span>
              </div>
            </div>
            {/* Competition */}
            {(bidModal.bids||[]).filter(b=>b.transporter?.name!=='You').length>0&&(
              <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl text-xs">
                <p className="font-bold text-amber-700 mb-1">📊 Competition ({(bidModal.bids||[]).length} bids)</p>
                {[...bidModal.bids].sort((a,b)=>a.amount-b.amount).slice(0,3).map((b,i)=>(
                  <div key={i} className="flex justify-between text-amber-600"><span>{b.vehicleType}</span><span className="font-bold">{i===0?'🏆 ':''} ₦{Number(b.amount).toLocaleString()}</span></div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Your Bid Amount (₦) *</label>
                <input type="number" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} placeholder="0" className="w-full px-4 py-3 text-xl font-extrabold rounded-xl border-2 border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:border-amber-500 text-center"/>
                {form.amount>0&&(
                  <div className="mt-2 flex gap-3 text-xs">
                    <span className="text-[rgb(var(--c-muted))]">Platform fee (8%): <strong className="text-red-500">-₦{Math.round(Number(form.amount)*0.08).toLocaleString()}</strong></span>
                    <span className="text-green-600 font-bold">Net to you: ₦{net(form.amount).toLocaleString()}</span>
                    {bidModal.estimatedDistance>0&&<span className="text-[rgb(var(--c-muted))]">₦{perKm(form.amount,bidModal.estimatedDistance)}/km</span>}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Vehicle Type</label>
                <select value={form.vehicleType} onChange={e=>setForm(f=>({...f,vehicleType:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none capitalize">
                  {VEHICLE_TYPES.map(v=><option key={v} value={v} className="capitalize">{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Vehicle Plate Number *</label>
                <input value={form.vehiclePlate} onChange={e=>setForm(f=>({...f,vehiclePlate:e.target.value.toUpperCase()}))} placeholder="ABJ-384-HG" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none font-mono"/>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Estimated Days</label>
                <input type="number" min="1" value={form.estimatedDays} onChange={e=>setForm(f=>({...f,estimatedDays:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Notes to Farmer</label>
                <input value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder="e.g. Covered truck, GPS tracking…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Detail Modal ── */}
      <Modal isOpen={!!detailModal} onClose={()=>setDetailModal(null)} title={`Job ${detailModal?.shipmentNumber}`} size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setDetailModal(null)}>Close</Button><Button onClick={()=>{setDetailModal(null);setBidModal(detailModal);}}>📊 Place Bid</Button></div>}>
        {detailModal&&(
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Cargo',detailModal.cargo?.description],['Weight',`${detailModal.cargo?.totalWeight} kg`],['Distance',`~${detailModal.estimatedDistance} km`],['Cold Chain',detailModal.cargo?.requiresCold?'Yes ❄️':'No'],['Pickup',`${detailModal.pickupAddress?.city}, ${detailModal.pickupAddress?.state}`],['Pickup Phone',detailModal.pickupAddress?.contactPhone||'—'],['Delivery',`${detailModal.deliveryAddress?.city}, ${detailModal.deliveryAddress?.state}`],['Delivery Phone',detailModal.deliveryAddress?.contactPhone||'—'],['Req. Pickup',detailModal.requestedPickupDate?new Date(detailModal.requestedPickupDate).toLocaleDateString():'ASAP'],['Req. Delivery',detailModal.requestedDeliveryDate?new Date(detailModal.requestedDeliveryDate).toLocaleDateString():'ASAP'],['Farm',detailModal.farmer?.farmerProfile?.farmName||detailModal.farmer?.name],['Farm Rating',`${detailModal.farmer?.farmerProfile?.rating||'—'}★`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v||'—'}</p></div>
              ))}
            </div>
            {detailModal.notes&&<div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3 text-sm"><p className="text-[9px] font-bold text-amber-700 uppercase mb-1">Special Instructions</p>{detailModal.notes}</div>}
          </div>
        )}
      </Modal>
    </div>
  );
}
