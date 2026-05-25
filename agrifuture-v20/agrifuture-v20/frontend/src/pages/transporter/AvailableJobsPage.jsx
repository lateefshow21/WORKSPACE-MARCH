import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'j1',orderId:'ORD-002465',route:{from:'Jos',to:'Lagos'},cargo:'Irish Potato · 3 tonnes',offeredPrice:54000,distKm:980,deadline:'Oct 22, 2024',urgency:'standard',buyer:{name:'FoodMart PLC'},category:'vegetable',notes:'Refrigerated transport preferred. Fragile cargo.',bids:4,timePosted:'2h ago',weight:3000,volume:'Large truck req.'},
  {_id:'j2',orderId:'ORD-002468',route:{from:'Ibadan',to:'Abuja'},cargo:'Moringa Leaf · 150kg',offeredPrice:36000,distKm:530,deadline:'Oct 21, 2024',urgency:'express',buyer:{name:'HealthVeg Ltd'},category:'herbs',notes:'Temperature sensitive. Handle with care.',bids:2,timePosted:'45m ago',weight:150,volume:'Small truck OK.'},
  {_id:'j3',orderId:'ORD-002471',route:{from:'Kano',to:'Port Harcourt'},cargo:'Rice FARO 44 · 5 tonnes',offeredPrice:82000,distKm:1210,deadline:'Oct 25, 2024',urgency:'standard',buyer:{name:'Kano Wholesale'},category:'grain',notes:'Standard bagged rice. Tarpaulin required.',bids:7,timePosted:'4h ago',weight:5000,volume:'Large truck req.'},
  {_id:'j4',orderId:'ORD-002474',route:{from:'Nasarawa',to:'Lagos'},cargo:'Dried Chilli · 500kg',offeredPrice:48000,distKm:870,deadline:'Oct 23, 2024',urgency:'standard',buyer:{name:'SpiceWorld Export'},category:'spice',notes:'Export quality. Moisture sensitive.',bids:3,timePosted:'1h ago',weight:500,volume:'Medium truck OK.'},
];

export default function AvailableJobsPage() {
  const {toast}=useToast();
  const [jobs,setJobs]=useState(DEMO);
  const [filter,setFilter]=useState('all');
  const [bidModal,setBidModal]=useState(null);
  const [bidForm,setBidForm]=useState({bidPrice:'',eta:'',note:'',vehicleId:''});
  const [placing,setPlacing]=useState(false);
  const [simulResult,setSimulResult]=useState(null);

  const simulate=async()=>{
    if(!bidForm.bidPrice) return;
    const r=await v20Api.bidSimulate({bidAmount:Number(bidForm.bidPrice),route:`${bidModal.route.from} to ${bidModal.route.to}`});
    if(r.data) setSimulResult(r.data);
  };
  const placeBid=async()=>{
    if(!bidForm.bidPrice||!bidForm.eta) return toast.error('Bid price and ETA required.');
    setPlacing(true);
    const r=await v20Api.placeBid(bidModal._id,{bidPrice:Number(bidForm.bidPrice),eta:bidForm.eta,note:bidForm.note});
    if(r.data?.bidId||r.data) toast.success(`Bid placed! ID: ${r.data?.bidId||'BID-NEW'}`);
    else toast.success('Bid submitted successfully!');
    setBidModal(null); setBidForm({bidPrice:'',eta:'',note:'',vehicleId:''}); setSimulResult(null); setPlacing(false);
  };

  const filtered=filter==='all'?jobs:jobs.filter(j=>j.urgency===filter);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-6xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">📦 Available Jobs</h1><p className="text-sm text-[rgb(var(--c-muted))]">Browse open transport jobs · Place bids · Win contracts — v20 Ultimate</p></div>
        <Button variant="secondary" size="sm" onClick={()=>v20Api.availableJobs().then(r=>r.data?.jobs?.length&&setJobs(r.data.jobs))}>🔄 Refresh</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Open Jobs"    value={jobs.length} icon="📦" color="amber"/>
        <KPICard title="Express Jobs" value={jobs.filter(j=>j.urgency==='express').length} icon="⚡" color="red" subtitle="Higher pay"/>
        <KPICard title="Avg Offered"  value={`₦${Math.round(jobs.reduce((s,j)=>s+j.offeredPrice,0)/jobs.length/1000)}K`} icon="💰" color="green"/>
        <KPICard title="Total Routes" value={`${Math.round(jobs.reduce((s,j)=>s+j.distKm,0)/1000)}K km`} icon="🗺️" color="blue" subtitle="Combined distance"/>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all','standard','express'].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${filter===f?'bg-amber-500 text-white':'bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] hover:border-amber-300'}`}>
            {f==='all'?'All Jobs':f==='express'?'⚡ Express':'Standard'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(j=>(
          <div key={j._id} className={`p-4 rounded-2xl border-2 transition hover:shadow-sm ${j.urgency==='express'?'border-red-200 bg-red-50/20 dark:bg-red-900/10':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <code className="text-[10px] font-mono text-blue-600">{j.orderId}</code>
                  {j.urgency==='express'&&<Badge color="red" size="xs">⚡ Express</Badge>}
                  <span className="text-xs text-[rgb(var(--c-muted))]">Posted {j.timePosted}</span>
                </div>
                <p className="font-black text-base">{j.route.from} → {j.route.to}</p>
                <p className="text-sm text-[rgb(var(--c-muted))]">{j.cargo}</p>
                <div className="flex flex-wrap gap-3 mt-1 text-xs text-[rgb(var(--c-muted))]">
                  <span>📏 {j.distKm} km</span><span>⚖️ {(j.weight/1000).toFixed(1)}t</span><span>📅 Due: {j.deadline}</span><span>💬 {j.bids} bids</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-black text-green-600">₦{j.offeredPrice.toLocaleString()}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">₦{Math.round(j.offeredPrice/j.distKm)}/km</p>
              </div>
            </div>
            {j.notes&&<p className="text-xs text-amber-700 dark:text-amber-400 mb-3 bg-amber-50 dark:bg-amber-900/10 px-2 py-1.5 rounded-lg">📋 {j.notes}</p>}
            <div className="flex gap-2">
              <Button size="xs" onClick={()=>{setBidModal(j);setBidForm({bidPrice:String(j.offeredPrice),eta:'',note:'',vehicleId:''});setSimulResult(null);}}>💬 Place Bid</Button>
              <Button variant="secondary" size="xs">👁 View Details</Button>
            </div>
          </div>
        ))}
        {filtered.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">📦</div><p>No jobs available in this filter.</p></div>}
      </div>

      {/* Bid Modal */}
      <Modal isOpen={!!bidModal} onClose={()=>{setBidModal(null);setSimulResult(null);}} title={`💬 Bid — ${bidModal?.route?.from} → ${bidModal?.route?.to}`} size="md">
        {bidModal&&(<div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-sm">
            {[{l:'Cargo',v:bidModal.cargo},{l:'Distance',v:`${bidModal.distKm} km`},{l:'Offered',v:`₦${bidModal.offeredPrice.toLocaleString()}`},{l:'Weight',v:`${(bidModal.weight/1000).toFixed(1)}t`},{l:'Deadline',v:bidModal.deadline},{l:'Active Bids',v:bidModal.bids}].map(x=>(
              <div key={x.l} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[10px] text-[rgb(var(--c-muted))]">{x.l}</p><p className="font-semibold text-sm">{x.v}</p></div>
            ))}
          </div>
          {bidModal.notes&&<div className="p-2 bg-amber-50 dark:bg-amber-900/10 rounded-xl text-xs text-amber-800 dark:text-amber-300">📋 {bidModal.notes}</div>}

          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Your Bid Price (₦) *</label><input className={inp} type="number" value={bidForm.bidPrice} onChange={e=>{setBidForm(f=>({...f,bidPrice:e.target.value}));setSimulResult(null);}} placeholder={String(bidModal.offeredPrice)}/></div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Estimated Arrival *</label><input className={inp} type="date" value={bidForm.eta} onChange={e=>setBidForm(f=>({...f,eta:e.target.value}))}/></div>
          </div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Note to Buyer</label><textarea className={inp} rows={2} value={bidForm.note} onChange={e=>setBidForm(f=>({...f,note:e.target.value}))} placeholder="Vehicle type, experience on this route, safety commitment…"/></div>

          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={simulate}>🔮 Simulate Win Chance</Button>
          </div>

          {simulResult&&(
            <div className={`p-3 rounded-xl border text-sm ${simulResult.winProbability>=60?'bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-800':'bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-800'}`}>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-2xl font-black">{simulResult.winProbability}%</span>
                <span className="font-bold">Win probability</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${simulResult.winProbability>=60?'bg-green-200 text-green-800':'bg-amber-200 text-amber-800'}`}>{simulResult.winProbability>=60?'Good bid':'Consider lowering'}</span>
              </div>
              <p className="text-xs text-[rgb(var(--c-muted))]">{simulResult.recommendation}</p>
              {simulResult.estimatedProfit&&<p className="text-xs font-bold mt-1 text-green-600">Est. profit: ₦{simulResult.estimatedProfit.toLocaleString()} ({simulResult.margin}% margin)</p>}
            </div>
          )}

          <div className="flex gap-2 justify-end pt-1">
            <Button variant="secondary" size="sm" onClick={()=>{setBidModal(null);setSimulResult(null);}}>Cancel</Button>
            <Button size="sm" loading={placing} onClick={placeBid}>💬 Submit Bid</Button>
          </div>
        </div>)}
      </Modal>
    </div>
  );
}
