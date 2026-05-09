import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const STATUS_META={pending:{color:'amber',label:'Pending'},accepted:{color:'green',label:'Accepted'},countered:{color:'blue',label:'Counter Sent'},rejected:{color:'red',label:'Rejected'}};
const DEMO_OFFERS=[
  {_id:'o1',buyer:{name:'FoodMart PLC',email:'proc@foodmart.ng',phone:'014411000'},product:'Rice FARO 44',requestedQty:200,offerPricePerUnit:4500,listPrice:4800,discountPct:6.25,status:'pending',message:'Monthly order — volume discount?',createdAt:'2024-10-14T09:00Z'},
  {_id:'o2',buyer:{name:'Kano Wholesale',email:'buy@kano.ng'},product:'Dried Chilli',requestedQty:500,offerPricePerUnit:2200,listPrice:2400,discountPct:8.33,status:'accepted',message:'Weekly 500kg, long-term.',createdAt:'2024-10-12T11:00Z',respondedAt:'2024-10-13T09:00Z'},
  {_id:'o3',buyer:{name:'SpiceWorld Export',email:'buy@spice.ng'},product:'Dried Chilli',requestedQty:1000,offerPricePerUnit:2100,listPrice:2400,discountPct:12.5,status:'countered',counterPrice:2250,message:'Export — 1 tonne.',createdAt:'2024-10-15T08:00Z'},
  {_id:'o4',buyer:{name:"Mama's Kitchen",email:'orders@mamas.ng'},product:'Fresh Tomato',requestedQty:80,offerPricePerUnit:950,listPrice:1100,discountPct:13.6,status:'pending',message:'Can we get restaurant pricing?',createdAt:'2024-10-16T10:00Z'},
];
const DEMO_TIERS=[
  {productName:'Rice FARO 44',listPrice:4800,negotiable:true,maxDiscount:10,tiers:[{minQty:10,maxQty:49,pricePerUnit:4800,discountPct:0,label:'Standard'},{minQty:50,maxQty:199,pricePerUnit:4560,discountPct:5,label:'Bulk'},{minQty:200,maxQty:null,pricePerUnit:4320,discountPct:10,label:'Wholesale'}]},
  {productName:'Dried Red Chilli',listPrice:2400,negotiable:true,maxDiscount:12,tiers:[{minQty:5,maxQty:99,pricePerUnit:2400,discountPct:0,label:'Standard'},{minQty:100,maxQty:499,pricePerUnit:2280,discountPct:5,label:'Bulk'},{minQty:500,maxQty:null,pricePerUnit:2112,discountPct:12,label:'Export'}]},
];
const VOLUME_CHART=[{tier:'1–49 kg',orders:18,revenue:86400},{tier:'50–199 kg',orders:12,revenue:273600},{tier:'200+ kg',orders:6,revenue:518400}];

export default function BulkPricingPage() {
  const {toast}=useToast();
  const [tab,setTab]=useState('offers');
  const [offers,setOffers]=useState(DEMO_OFFERS);
  const [tiers,setTiers]=useState(DEMO_TIERS);
  const [respondModal,setRespondModal]=useState(null);
  const [viewModal,setViewModal]=useState(null);
  const [action,setAction]=useState('accept');
  const [counterPrice,setCounterPrice]=useState('');
  const [counterNote,setCounterNote]=useState('');
  const [saving,setSaving]=useState(false);
  const [tierEditModal,setTierEditModal]=useState(null);

  useEffect(()=>{
    fetch('/api/bulk-pricing/offers',{credentials:'include'}).then(r=>r.json()).then(d=>{if(d.data?.offers?.length)setOffers(d.data.offers);}).catch(()=>{});
  },[]);

  const pending=offers.filter(o=>o.status==='pending');
  const accepted=offers.filter(o=>o.status==='accepted');
  const potentialRevenue=pending.reduce((s,o)=>s+(o.requestedQty*o.offerPricePerUnit),0);

  const respond=async()=>{
    if(!respondModal) return;
    setSaving(true);
    try{
      await fetch(`/api/bulk-pricing/offers/${respondModal._id}/respond`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({action,counterPrice:Number(counterPrice),message:counterNote})});
      const newStatus=action==='accept'?'accepted':action==='counter'?'countered':'rejected';
      setOffers(p=>p.map(o=>o._id===respondModal._id?{...o,status:newStatus,counterPrice:Number(counterPrice)||undefined}:o));
      toast.success(action==='accept'?'✅ Offer accepted — buyer notified!':action==='counter'?'💬 Counter-offer sent to buyer!':'Offer rejected.');
      setRespondModal(null);setCounterPrice('');setCounterNote('');setAction('accept');
    }catch{toast.error('Failed to respond.');}
    setSaving(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💲 Bulk Pricing & Offers</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage volume tiers, buyer offers &amp; negotiations</p></div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Pending Offers" value={pending.length} icon="📩" color="amber" subtitle="Awaiting your response"/>
        <KPICard title="Accepted Deals" value={accepted.length} icon="✅" color="green" subtitle="This month"/>
        <KPICard title="Potential Revenue" value={`₦${(potentialRevenue/1000).toFixed(0)}K`} icon="💰" color="blue" subtitle="From pending offers"/>
        <KPICard title="Avg Discount Given" value="7.4%" icon="🏷️" color="purple" subtitle="Across accepted deals"/>
      </div>

      <Tabs tabs={[{value:'offers',label:'📩 Buyer Offers'},{value:'tiers',label:'📊 Pricing Tiers'},{value:'analytics',label:'📈 Volume Analytics'}]} active={tab} onChange={setTab}/>

      {tab==='offers' && (
        <div className="space-y-3">
          {offers.map(o=>{
            const sm=STATUS_META[o.status]||{color:'gray',label:o.status};
            const totalOffer=o.requestedQty*o.offerPricePerUnit;
            const totalList=o.requestedQty*o.listPrice;
            return (
              <div key={o._id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-sm transition">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold">{o.buyer.name}</span>
                      <Badge color={sm.color} size="xs">{sm.label}</Badge>
                      {o.status==='pending'&&<Badge color="amber" pulse dot size="xs">Action needed</Badge>}
                    </div>
                    <p className="text-sm text-[rgb(var(--c-muted))]">{o.product} · {o.requestedQty} kg requested</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-green-600">₦{(o.offerPricePerUnit).toLocaleString()}<span className="text-xs font-normal text-[rgb(var(--c-muted))] ml-1">/kg</span></p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">List: ₦{o.listPrice.toLocaleString()}/kg · {o.discountPct.toFixed(1)}% off</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs mb-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                  <span>📦 Total offer value: <strong>₦{totalOffer.toLocaleString()}</strong></span>
                  <span className="text-[rgb(var(--c-muted))]">List value: ₦{totalList.toLocaleString()}</span>
                  {o.status==='countered'&&o.counterPrice&&<span className="text-blue-600">Your counter: ₦{Number(o.counterPrice).toLocaleString()}/kg</span>}
                </div>
                {o.message&&<div className="text-xs text-[rgb(var(--c-muted))] italic mb-3 px-2">"{o.message}"</div>}
                <div className="flex gap-2">
                  <Button variant="secondary" size="xs" onClick={()=>setViewModal(o)}>👁 Details</Button>
                  {o.status==='pending'&&<><Button variant="success" size="xs" onClick={()=>{setRespondModal(o);setAction('accept');}}>✅ Accept</Button><Button variant="secondary" size="xs" onClick={()=>{setRespondModal(o);setAction('counter');}}>💬 Counter</Button><Button variant="danger" size="xs" onClick={()=>{setRespondModal(o);setAction('reject');}}>❌ Reject</Button></>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab==='tiers' && (
        <div className="space-y-4">
          {tiers.map((t,idx)=>(
            <DataCard key={idx} title={`🌾 ${t.productName}`} action={<Button variant="secondary" size="xs" onClick={()=>setTierEditModal(t)}>✏️ Edit Tiers</Button>}>
              <div className="flex items-center gap-4 text-xs mb-3">
                <span>List: <strong>₦{t.listPrice.toLocaleString()}/kg</strong></span>
                <Badge color="purple" size="xs">Max discount: {t.maxDiscount}%</Badge>
                <Badge color={t.negotiable?'green':'gray'} size="xs">{t.negotiable?'Negotiable':'Fixed price'}</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {t.tiers.map((tier,i)=>(
                  <div key={i} className={`p-3 rounded-xl border-2 ${i===1?'border-green-400 bg-green-50 dark:bg-green-900/20':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold">{tier.label}</span>
                      {i===1&&<Badge color="green" size="xs">Most popular</Badge>}
                    </div>
                    <p className="text-lg font-black">₦{tier.pricePerUnit.toLocaleString()}<span className="text-xs font-normal">/kg</span></p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{tier.minQty}–{tier.maxQty||'∞'} kg</p>
                    {tier.discountPct>0&&<Badge color="amber" size="xs" className="mt-1">{tier.discountPct}% off</Badge>}
                  </div>
                ))}
              </div>
            </DataCard>
          ))}
        </div>
      )}

      {tab==='analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📦 Orders by Volume Tier">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={VOLUME_CHART}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="tier" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip/><Bar dataKey="orders" fill="#10b981" radius={[4,4,0,0]} name="Orders"/></BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="💰 Revenue by Volume Tier">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={VOLUME_CHART}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="tier" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:9}} width={50}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Bar dataKey="revenue" fill="#6366f1" radius={[4,4,0,0]} name="Revenue"/></BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {/* RESPOND MODAL */}
      <Modal isOpen={!!respondModal} onClose={()=>{setRespondModal(null);setCounterPrice('');setCounterNote('');setAction('accept');}} title="💬 Respond to Bulk Offer" size="sm">
        {respondModal&&(
          <div className="space-y-4">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-sm">
              <p><strong>{respondModal.buyer.name}</strong> — {respondModal.product}</p>
              <p className="text-[rgb(var(--c-muted))] mt-1">{respondModal.requestedQty} kg @ ₦{respondModal.offerPricePerUnit.toLocaleString()}/kg = <strong>₦{(respondModal.requestedQty*respondModal.offerPricePerUnit).toLocaleString()}</strong></p>
            </div>
            <div className="flex gap-2">
              {['accept','counter','reject'].map(a=>(
                <button key={a} onClick={()=>setAction(a)} className={`flex-1 py-2 text-xs font-bold rounded-xl border-2 transition ${action===a?(a==='accept'?'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/30':a==='counter'?'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30':'border-red-500 bg-red-50 text-red-700 dark:bg-red-900/30'):'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>
                  {a==='accept'?'✅ Accept':a==='counter'?'💬 Counter':'❌ Reject'}
                </button>
              ))}
            </div>
            {action==='counter'&&(
              <div className="space-y-3">
                <F label="Your Counter Price (₦/kg) *"><input className={inp} type="number" value={counterPrice} onChange={e=>setCounterPrice(e.target.value)} placeholder={String(Math.round(respondModal.listPrice*0.95))}/></F>
                {counterPrice&&<p className="text-xs text-[rgb(var(--c-muted))]">Total: ₦{(respondModal.requestedQty*Number(counterPrice)).toLocaleString()} · Discount: {Math.round((respondModal.listPrice-Number(counterPrice))/respondModal.listPrice*100)}%</p>}
              </div>
            )}
            <F label="Message to Buyer"><textarea className={inp} rows={2} value={counterNote} onChange={e=>setCounterNote(e.target.value)} placeholder={action==='accept'?'Thank you! We confirm your order...':action==='counter'?'We can offer you...':'We cannot accommodate this offer because...'}/></F>
            <div className="flex gap-2 justify-end pt-1">
              <Button variant="secondary" size="sm" onClick={()=>setRespondModal(null)}>Cancel</Button>
              <Button size="sm" variant={action==='accept'?'success':action==='reject'?'danger':'primary'} loading={saving} onClick={respond}>
                {action==='accept'?'Accept Offer':action==='counter'?'Send Counter':'Reject Offer'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
