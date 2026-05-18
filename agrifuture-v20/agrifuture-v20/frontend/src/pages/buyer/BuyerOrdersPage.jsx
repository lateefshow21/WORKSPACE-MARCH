import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'o1',orderId:'ORD-002412',product:'Rice FARO 44 · 500kg',farmer:{name:'Agrifuture Farm',phone:'0901010101'},totalAmount:2400000,status:'in_transit',paymentStatus:'held_in_escrow',createdAt:'Oct 15, 2024',trackingId:'TRK-0041',canConfirm:false,canDispute:true,canReorder:true,canReview:false},
  {_id:'o2',orderId:'ORD-002408',product:'Dried Red Chilli · 80kg',farmer:{name:'SpiceWorld Farm',phone:'0902020202'},totalAmount:192000,status:'delivered',paymentStatus:'paid',createdAt:'Oct 12, 2024',trackingId:'TRK-0039',canConfirm:true,canDispute:false,canReorder:true,canReview:true},
  {_id:'o3',orderId:'ORD-002401',product:'Moringa Leaf · 100kg',farmer:{name:'Green Leaf Farm',phone:'0903030303'},totalAmount:120000,status:'pending',paymentStatus:'pending',createdAt:'Oct 10, 2024',trackingId:null,canConfirm:false,canDispute:false,canReorder:false,canReview:false},
  {_id:'o4',orderId:'ORD-002395',product:'Irish Potato · 200kg',farmer:{name:'Plateau Veg Farm',phone:'0904040404'},totalAmount:150000,status:'completed',paymentStatus:'paid',createdAt:'Oct 5, 2024',trackingId:'TRK-0035',canConfirm:false,canDispute:false,canReorder:true,canReview:true},
];
const STATUS_COLORS={pending:'amber',confirmed:'blue',in_transit:'blue',delivered:'green',completed:'green',cancelled:'red',disputed:'red'};
const PAY_COLORS={pending:'amber',held_in_escrow:'blue',paid:'green',refunded:'red'};

export default function BuyerOrdersPage() {
  const {toast}=useToast();
  const [orders,setOrders]=useState(DEMO);
  const [tab,setTab]=useState('all');
  const [confirmModal,setConfirmModal]=useState(null);
  const [disputeModal,setDisputeModal]=useState(null);
  const [reviewModal,setReviewModal]=useState(null);
  const [disputeForm,setDisputeForm]=useState({reason:'',description:''});
  const [reviewForm,setReviewForm]=useState({rating:5,comment:'',tags:[]});
  const [saving,setSaving]=useState(false);

  const confirmDelivery=async()=>{
    setSaving(true);
    await v20Api.confirmDelivery(confirmModal._id);
    setOrders(p=>p.map(o=>o._id===confirmModal._id?{...o,status:'completed',paymentStatus:'paid',canConfirm:false,canReview:true}:o));
    toast.success('Delivery confirmed! Payment released to farmer.'); setConfirmModal(null); setSaving(false);
  };
  const raiseDispute=async()=>{
    if(!disputeForm.reason||!disputeForm.description) return toast.error('All fields required.');
    setSaving(true);
    await v20Api.raiseDispute(disputeModal._id,disputeForm);
    setOrders(p=>p.map(o=>o._id===disputeModal._id?{...o,status:'disputed',canDispute:false}:o));
    toast.success('Dispute raised. Our team will review within 24h.'); setDisputeModal(null); setSaving(false);
  };
  const submitReview=async()=>{
    if(!reviewForm.comment) return toast.error('Please write a review.');
    setSaving(true);
    await v20Api.reviewOrder(reviewModal._id,reviewForm);
    setOrders(p=>p.map(o=>o._id===reviewModal._id?{...o,canReview:false,reviewed:true}:o));
    toast.success('Review submitted! Thank you.'); setReviewModal(null); setSaving(false);
  };
  const reorder=async(id)=>{ await v20Api.reorder(id); toast.success('Reorder created from this order!'); };

  const displayed=tab==='all'?orders:orders.filter(o=>o.status===tab);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition";
  const REVIEW_TAGS=['On-time delivery','Great quality','Good packaging','Responsive farmer','Will buy again'];

  return (
    <div className="space-y-5 p-4 max-w-6xl mx-auto">
      <div><h1 className="text-2xl font-black">📋 My Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track · Confirm delivery · Dispute · Review — v20 Ultimate</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Orders"   value={orders.length} icon="📋" color="blue"/>
        <KPICard title="In Transit"     value={orders.filter(o=>o.status==='in_transit').length} icon="🚛" color="teal" subtitle="En route to you"/>
        <KPICard title="Pending Payment"value={orders.filter(o=>o.paymentStatus==='pending').length} icon="💳" color="amber"/>
        <KPICard title="Total Spend"    value={`₦${(orders.reduce((s,o)=>s+o.totalAmount,0)/1000000).toFixed(1)}M`} icon="💰" color="green"/>
      </div>

      <Tabs tabs={[{value:'all',label:'All Orders'},{value:'pending',label:'Pending'},{value:'in_transit',label:'In Transit'},{value:'delivered',label:'Delivered'},{value:'completed',label:'Completed'}]} active={tab} onChange={setTab}/>

      <div className="space-y-3">
        {displayed.map(o=>(
          <div key={o._id} className={`p-4 rounded-2xl border-2 transition ${o.status==='pending'?'border-amber-200':o.status==='disputed'?'border-red-200':o.status==='in_transit'?'border-blue-200':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap"><code className="text-[10px] font-mono text-blue-600">{o.orderId}</code><Badge color={STATUS_COLORS[o.status]||'gray'} size="xs">{o.status.replace('_',' ')}</Badge><Badge color={PAY_COLORS[o.paymentStatus]||'gray'} size="xs">{o.paymentStatus.replace(/_/g,' ')}</Badge></div>
                <p className="font-bold">{o.product}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">Seller: {o.farmer?.name} · {o.createdAt}</p>
                {o.trackingId&&<p className="text-xs text-blue-600 mt-0.5">Tracking: {o.trackingId}</p>}
              </div>
              <div className="text-right"><p className="text-xl font-black text-green-600">₦{o.totalAmount.toLocaleString()}</p>{o.reviewed&&<p className="text-[10px] text-green-600">✅ Reviewed</p>}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {o.canConfirm&&<Button size="xs" onClick={()=>setConfirmModal(o)}>✅ Confirm Delivery</Button>}
              {o.canDispute&&<Button variant="danger" size="xs" onClick={()=>{setDisputeModal(o);setDisputeForm({reason:'',description:''});}}>⚖️ Raise Dispute</Button>}
              {o.canReview&&!o.reviewed&&<Button variant="secondary" size="xs" onClick={()=>{setReviewModal(o);setReviewForm({rating:5,comment:'',tags:[]});}}>⭐ Leave Review</Button>}
              {o.canReorder&&<Button variant="secondary" size="xs" onClick={()=>reorder(o._id)}>🔄 Reorder</Button>}
              {o.trackingId&&<Button variant="secondary" size="xs">📍 Track</Button>}
            </div>
          </div>
        ))}
        {displayed.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">📋</div><p>No orders here yet.</p></div>}
      </div>

      {/* Confirm Delivery */}
      <Modal isOpen={!!confirmModal} onClose={()=>setConfirmModal(null)} title="✅ Confirm Delivery" size="sm">
        {confirmModal&&(<div className="space-y-3">
          <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl text-sm"><p className="font-bold text-green-700">{confirmModal.product}</p><p className="text-[rgb(var(--c-muted))]">By confirming, you release ₦{confirmModal.totalAmount.toLocaleString()} from escrow to the farmer. This cannot be undone.</p></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setConfirmModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={confirmDelivery}>✅ Confirm & Release Payment</Button></div>
        </div>)}
      </Modal>

      {/* Dispute Modal */}
      <Modal isOpen={!!disputeModal} onClose={()=>setDisputeModal(null)} title="⚖️ Raise Dispute" size="sm">
        <div className="space-y-3">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Dispute Reason *</label><select className={inp} value={disputeForm.reason} onChange={e=>setDisputeForm(f=>({...f,reason:e.target.value}))}><option value="">Select…</option><option value="quality">Quality not as described</option><option value="quantity">Wrong quantity received</option><option value="not_delivered">Item not delivered</option><option value="damaged">Item arrived damaged</option><option value="other">Other</option></select></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Description *</label><textarea className={inp} rows={3} value={disputeForm.description} onChange={e=>setDisputeForm(f=>({...f,description:e.target.value}))} placeholder="Describe the issue in detail. Admin will review within 24h."/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setDisputeModal(null)}>Cancel</Button><Button variant="danger" size="sm" loading={saving} onClick={raiseDispute}>⚖️ Submit Dispute</Button></div>
        </div>
      </Modal>

      {/* Review Modal */}
      <Modal isOpen={!!reviewModal} onClose={()=>setReviewModal(null)} title={`⭐ Review — ${reviewModal?.farmer?.name}`} size="sm">
        <div className="space-y-3">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-2 uppercase">Your Rating *</label><div className="flex gap-2">{[1,2,3,4,5].map(n=><button key={n} onClick={()=>setReviewForm(f=>({...f,rating:n}))} className={`text-2xl transition ${reviewForm.rating>=n?'text-amber-400':'text-gray-300 dark:text-gray-600'}`}>★</button>)}</div></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Tags</label><div className="flex flex-wrap gap-1">{REVIEW_TAGS.map(t=><button key={t} onClick={()=>setReviewForm(f=>({...f,tags:f.tags.includes(t)?f.tags.filter(x=>x!==t):[...f.tags,t]}))} className={`text-xs px-2 py-1 rounded-full border transition ${reviewForm.tags.includes(t)?'bg-amber-500 text-white border-amber-500':'border-[rgb(var(--c-border))] hover:border-amber-300'}`}>{t}</button>)}</div></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Review *</label><textarea className={inp} rows={3} value={reviewForm.comment} onChange={e=>setReviewForm(f=>({...f,comment:e.target.value}))} placeholder="Share your experience with this supplier…"/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setReviewModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={submitReview}>⭐ Submit Review</Button></div>
        </div>
      </Modal>
    </div>
  );
}
