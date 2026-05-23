import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'o1',orderId:'ORD-002412',product:'Rice FARO 44',buyer:{name:'FoodMart PLC',phone:'08021000001'},quantityKg:500,pricePerKg:4800,totalAmount:2400000,status:'in_transit',paymentStatus:'held_in_escrow',deliveryMethod:'transport',address:'Mile 12 Market, Lagos',createdAt:'2024-10-15',notes:'Requires Grade A certified bags.',timeline:[{event:'Order Placed',at:'Oct 15 09:00',done:true},{event:'Confirmed',at:'Oct 15 10:30',done:true},{event:'Dispatched',at:'Oct 16 08:00',done:true},{event:'Delivered',at:'Expected Oct 20',done:false}]},
  {_id:'o2',orderId:'ORD-002408',product:'Dried Red Chilli',buyer:{name:"Mama's Kitchen",phone:'08022000002'},quantityKg:80,pricePerKg:2400,totalAmount:192000,status:'delivered',paymentStatus:'paid',deliveryMethod:'pickup',address:'',createdAt:'2024-10-12',notes:'',timeline:[{event:'Order Placed',at:'Oct 12',done:true},{event:'Confirmed',at:'Oct 12',done:true},{event:'Picked Up',at:'Oct 13',done:true},{event:'Delivered',at:'Oct 14',done:true}]},
  {_id:'o3',orderId:'ORD-002401',product:'Moringa Leaf',buyer:{name:'HealthVeg Stores',phone:'08023000003'},quantityKg:100,pricePerKg:1200,totalAmount:120000,status:'pending',paymentStatus:'pending',deliveryMethod:'transport',address:'Wuse Market, Abuja',createdAt:'2024-10-10',notes:'Certified organic packaging required.',timeline:[{event:'Order Placed',at:'Oct 10',done:true},{event:'Confirmed',at:'',done:false},{event:'Dispatched',at:'',done:false},{event:'Delivered',at:'',done:false}]},
];
const STATUS_COLORS={pending:'amber',confirmed:'blue',in_transit:'blue',delivered:'green',completed:'green',cancelled:'red',disputed:'red'};
const PAY_COLORS={pending:'amber',held_in_escrow:'blue',paid:'green',refunded:'red'};

export default function FarmerOrdersPage() {
  const {toast}=useToast();
  const [orders,setOrders]=useState(DEMO);
  const [tab,setTab]=useState('all');
  const [detailModal,setDetailModal]=useState(null);
  const [confirmModal,setConfirmModal]=useState(null);
  const [disputeModal,setDisputeModal]=useState(null);
  const [disputeForm,setDisputeForm]=useState({reason:'',description:''});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{ /* v20Api.farmerOrders() */ },[]);

  const confirm=async(order)=>{
    setSaving(true);
    await new Promise(r=>setTimeout(r,600));
    setOrders(p=>p.map(o=>o._id===order._id?{...o,status:'confirmed',timeline:o.timeline.map((t,i)=>i===1?{...t,done:true,at:'Now'}:t)}:o));
    toast.success('Order confirmed! Prepare for dispatch.'); setConfirmModal(null); setSaving(false);
  };
  const markDispatched=(id)=>{ setOrders(p=>p.map(o=>o._id===id?{...o,status:'in_transit',timeline:o.timeline.map((t,i)=>i===2?{...t,done:true,at:'Now'}:t)}:o)); toast.success('Marked as dispatched!'); };
  const raiseDispute=async()=>{
    if(!disputeForm.reason||!disputeForm.description) return toast.error('Reason and description required.');
    setSaving(true);
    await new Promise(r=>setTimeout(r,600));
    setOrders(p=>p.map(o=>o._id===disputeModal._id?{...o,status:'disputed'}:o));
    toast.success('Dispute raised. Admin will review.'); setDisputeModal(null); setDisputeForm({reason:'',description:''}); setSaving(false);
  };

  const displayed=tab==='all'?orders:orders.filter(o=>o.status===tab);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-6xl mx-auto">
      <div><h1 className="text-2xl font-black">📋 My Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage incoming orders · Track payments · Dispatch — v20 Ultimate</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Orders"    value={orders.length} icon="📋" color="blue"/>
        <KPICard title="Pending"         value={orders.filter(o=>o.status==='pending').length} icon="⏳" color="amber" subtitle="Needs confirmation"/>
        <KPICard title="In Transit"      value={orders.filter(o=>o.status==='in_transit').length} icon="🚛" color="blue"/>
        <KPICard title="Revenue (Active)"value={`₦${(orders.filter(o=>!['cancelled'].includes(o.status)).reduce((s,o)=>s+o.totalAmount,0)/1000000).toFixed(1)}M`} icon="💰" color="green"/>
      </div>

      <Tabs tabs={[{value:'all',label:'All'},{value:'pending',label:'Pending'},{value:'in_transit',label:'In Transit'},{value:'delivered',label:'Delivered'}]} active={tab} onChange={setTab}/>

      <div className="space-y-3">
        {displayed.map(o=>(
          <div key={o._id} className={`p-4 rounded-2xl border-2 transition ${o.status==='pending'?'border-amber-200 bg-amber-50/20 dark:bg-amber-900/10':o.status==='disputed'?'border-red-200 bg-red-50/20 dark:bg-red-900/10':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap"><code className="text-[10px] font-mono text-blue-600">{o.orderId}</code><Badge color={STATUS_COLORS[o.status]||'gray'} size="xs">{o.status.replace('_',' ')}</Badge><Badge color={PAY_COLORS[o.paymentStatus]||'gray'} size="xs">💰 {o.paymentStatus.replace(/_/g,' ')}</Badge></div>
                <p className="font-bold">{o.product} · {o.quantityKg} kg</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">From {o.buyer?.name} · ₦{o.pricePerKg.toLocaleString()}/kg · {o.createdAt}</p>
              </div>
              <div className="text-right"><p className="text-xl font-black text-green-600">₦{o.totalAmount.toLocaleString()}</p><p className="text-xs text-[rgb(var(--c-muted))]">{o.deliveryMethod==='pickup'?'📦 Pickup':'🚛 Transport'}</p></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="xs" onClick={()=>setDetailModal(o)}>👁 Details & Timeline</Button>
              {o.status==='pending'&&<Button size="xs" onClick={()=>setConfirmModal(o)}>✅ Confirm Order</Button>}
              {o.status==='confirmed'&&<Button size="xs" onClick={()=>markDispatched(o._id)}>🚛 Mark Dispatched</Button>}
              {!['cancelled','completed','disputed'].includes(o.status)&&<Button variant="danger" size="xs" onClick={()=>{setDisputeModal(o);setDisputeForm({reason:'',description:''});}}>⚖️ Raise Dispute</Button>}
            </div>
          </div>
        ))}
        {displayed.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">📋</div><p>No orders in this view.</p></div>}
      </div>

      {/* Detail Modal with timeline */}
      <Modal isOpen={!!detailModal} onClose={()=>setDetailModal(null)} title={`📋 ${detailModal?.orderId}`} size="md">
        {detailModal&&(
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[{l:'Product',v:detailModal.product},{l:'Buyer',v:detailModal.buyer?.name},{l:'Qty',v:`${detailModal.quantityKg} kg`},{l:'Price',v:`₦${detailModal.pricePerKg.toLocaleString()}/kg`},{l:'Total',v:`₦${detailModal.totalAmount.toLocaleString()}`},{l:'Delivery',v:detailModal.deliveryMethod},{l:'Payment',v:detailModal.paymentStatus.replace(/_/g,' ')},{l:'Address',v:detailModal.address||'Pickup'}].map(x=>(
                <div key={x.l} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[10px] text-[rgb(var(--c-muted))]">{x.l}</p><p className="font-semibold">{x.v}</p></div>
              ))}
            </div>
            {detailModal.notes&&<div className="p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl text-xs"><p className="font-bold mb-1">📝 Buyer Notes</p><p>{detailModal.notes}</p></div>}
            <div>
              <p className="font-bold text-sm mb-3">📅 Order Timeline</p>
              <div className="space-y-2">
                {detailModal.timeline.map((t,i)=>(
                  <div key={i} className={`flex items-center gap-3 p-2 rounded-xl ${t.done?'bg-green-50 dark:bg-green-900/10':'bg-[rgb(var(--c-bg))] opacity-50'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${t.done?'bg-green-500 text-white':'border-2 border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>{t.done?'✓':i+1}</div>
                    <div><p className="text-sm font-semibold">{t.event}</p>{t.at&&<p className="text-[10px] text-[rgb(var(--c-muted))]">{t.at}</p>}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Modal */}
      <Modal isOpen={!!confirmModal} onClose={()=>setConfirmModal(null)} title="✅ Confirm Order" size="sm">
        {confirmModal&&(
          <div className="space-y-3">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-sm"><p className="font-bold mb-1">{confirmModal.product} · {confirmModal.quantityKg} kg</p><p className="text-[rgb(var(--c-muted))]">Buyer: {confirmModal.buyer?.name} · ₦{confirmModal.totalAmount.toLocaleString()}</p></div>
            <p className="text-sm text-[rgb(var(--c-muted))]">Confirming this order means you agree to fulfil it at the agreed price and quantity. Buyer will be notified to arrange shipping.</p>
            <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setConfirmModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={()=>confirm(confirmModal)}>✅ Confirm Order</Button></div>
          </div>
        )}
      </Modal>

      {/* Dispute Modal */}
      <Modal isOpen={!!disputeModal} onClose={()=>setDisputeModal(null)} title="⚖️ Raise Dispute" size="sm">
        <div className="space-y-3">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Reason *</label><select className={inp} value={disputeForm.reason} onChange={e=>setDisputeForm(f=>({...f,reason:e.target.value}))}>
            <option value="">Select reason…</option><option value="payment_issue">Payment issue</option><option value="quality_dispute">Quality dispute</option><option value="non_delivery">Buyer non-collection</option><option value="price_disagreement">Price disagreement</option><option value="other">Other</option>
          </select></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Description *</label><textarea className={inp} rows={3} value={disputeForm.description} onChange={e=>setDisputeForm(f=>({...f,description:e.target.value}))} placeholder="Describe the issue in detail…"/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setDisputeModal(null)}>Cancel</Button><Button variant="danger" size="sm" loading={saving} onClick={raiseDispute}>⚖️ Submit Dispute</Button></div>
        </div>
      </Modal>
    </div>
  );
}
