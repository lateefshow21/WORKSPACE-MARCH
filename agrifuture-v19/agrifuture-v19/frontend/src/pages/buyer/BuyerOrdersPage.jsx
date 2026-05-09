import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { ordersApi, paymentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';

const SC = { pending:'amber', confirmed:'blue', payment_pending:'orange', paid:'teal', preparing:'indigo', ready_for_pickup:'purple', picked_up:'cyan', in_transit:'indigo', delivered:'green', completed:'green', cancelled:'red', disputed:'red' };
const PROGRESS_STEPS = ['pending','confirmed','paid','preparing','ready_for_pickup','in_transit','delivered','completed'];

const DEMO = [
  { _id:'o1', orderNumber:'ORD-002412', status:'confirmed', paymentStatus:'unpaid', farmer:{name:'Agrifuture Farm',email:'farm@agri.ng',phone:'0801234'}, items:[{productName:'Rice FARO 44',quantity:40,unit:'50kg bags',pricePerUnit:4800,totalPrice:192000}], subtotal:192000, deliveryFee:8500, tax:14400, totalAmount:200500, createdAt:'2023-10-15T10:22:00Z', deliveryAddress:{city:'Garki',state:'FCT',street:'12 Yakubu Gowon Way'}, deliveryType:'delivery', timeline:[{status:'pending',updatedAt:'2023-10-15T10:22Z',note:'Order placed'},{status:'confirmed',updatedAt:'2023-10-15T11:30Z',note:'Confirmed by farmer. Ready by Oct 17.'}] },
  { _id:'o2', orderNumber:'ORD-002411', status:'in_transit', paymentStatus:'paid', farmer:{name:'Agrifuture Farm',email:'farm@agri.ng',phone:'0801234'}, items:[{productName:'Dried Red Chilli',quantity:120,unit:'kg',pricePerUnit:2400,totalPrice:288000}], subtotal:288000, deliveryFee:12000, tax:21600, totalAmount:300000, createdAt:'2023-10-14T09:00:00Z', deliveryAddress:{city:'Garki',state:'FCT'}, review:null, timeline:[{status:'pending',updatedAt:'2023-10-14T09:00Z'},{status:'confirmed',updatedAt:'2023-10-14T11:30Z'},{status:'paid',updatedAt:'2023-10-14T14:00Z'},{status:'in_transit',updatedAt:'2023-10-15T08:00Z',note:'Out for delivery — ABC Haulage'}] },
  { _id:'o3', orderNumber:'ORD-002408', status:'completed', paymentStatus:'paid', farmer:{name:'Plateau Veg Farm',email:'veg@plateau.ng',phone:'0803456'}, items:[{productName:'Cabbage (Fresh)',quantity:50,unit:'crate',pricePerUnit:1800,totalPrice:90000}], subtotal:90000, deliveryFee:4500, tax:6750, totalAmount:94500, createdAt:'2023-10-10T08:00:00Z', deliveryAddress:{city:'Wuse II',state:'FCT'}, review:{farmerRating:5,farmerReview:'Excellent quality!',reviewedAt:'2023-10-11T09:00Z'} },
  { _id:'o4', orderNumber:'ORD-002405', status:'delivered', paymentStatus:'paid', farmer:{name:'Agrifuture Farm',email:'farm@agri.ng',phone:'0801234'}, items:[{productName:'Rice FARO 44',quantity:80,unit:'50kg bags',pricePerUnit:4800,totalPrice:384000},{productName:'Dried Red Chilli',quantity:60,unit:'kg',pricePerUnit:2400,totalPrice:144000}], subtotal:528000, deliveryFee:22000, tax:39600, totalAmount:550000, createdAt:'2023-10-12T14:00:00Z', deliveryAddress:{city:'Kano',state:'Kano'}, review:null },
];

export default function BuyerOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders]     = useState(DEMO);
  const [tab, setTab]           = useState('active');
  const [selected, setSelected] = useState(null);
  const [payModal, setPayModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [cancelModal, setCancelModal] = useState(null);
  const [payMethod, setPayMethod] = useState('bank_transfer');
  const [review, setReview]     = useState({farmerRating:5,farmerReview:'',transporterRating:5});
  const [acting, setActing]     = useState(false);

  useEffect(() => {
    ordersApi.list().then(r=>{ if(r.data?.data?.orders?.length) setOrders(r.data.data.orders); });
  }, []);

  const active    = orders.filter(o=>!['completed','cancelled','disputed'].includes(o.status));
  const completed = orders.filter(o=>['completed','cancelled'].includes(o.status));

  const initiatePayment = async () => {
    if (!payModal) return;
    setActing(true);
    const res = await paymentsApi.initiate(payModal._id, payMethod);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`💳 Payment initiated! Ref: ${res.data?.data?.ref}`);
    setOrders(p=>p.map(o=>o._id===payModal._id?{...o,paymentStatus:'pending',status:'payment_pending'}:o));
    setPayModal(null);
    // Simulate payment confirmation after 2s
    setTimeout(async () => {
      const vRes = await paymentsApi.verify(payModal._id, res.data?.data?.ref);
      if (!vRes.error) {
        toast.success('✅ Payment confirmed!');
        setOrders(p=>p.map(o=>o._id===payModal._id?{...o,paymentStatus:'paid',status:'paid'}:o));
      }
    }, 2000);
  };

  const confirmReceipt = async (o) => {
    setActing(true);
    const res = await ordersApi.updateStatus(o._id, 'completed', 'Delivery confirmed by buyer');
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('✅ Delivery confirmed! Order completed.');
    setOrders(p=>p.map(x=>x._id===o._id?{...x,status:'completed'}:x));
    setReviewModal(o);
  };

  const submitReview = async () => {
    if (!reviewModal) return;
    setActing(true);
    const res = await ordersApi.review(reviewModal._id, review);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('⭐ Review submitted! Thank you.');
    setOrders(p=>p.map(o=>o._id===reviewModal._id?{...o,review:{...review,reviewedAt:new Date().toISOString()}}:o));
    setReviewModal(null);
  };

  const cancelOrder = async () => {
    if (!cancelModal) return;
    setActing(true);
    const res = await ordersApi.cancel(cancelModal._id, 'Cancelled by buyer');
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('Order cancelled.');
    setOrders(p=>p.map(o=>o._id===cancelModal._id?{...o,status:'cancelled'}:o));
    setCancelModal(null);
  };

  const stepIdx = (status) => PROGRESS_STEPS.indexOf(status);

  const OrderCard = ({o}) => {
    const idx = stepIdx(o.status);
    return (
    <div className="bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-md hover:border-blue-200 transition-all p-4 cursor-pointer" onClick={()=>setSelected(o)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <code className="text-[10px] font-mono font-bold text-blue-600">{o.orderNumber}</code>
            <Badge color={SC[o.status]||'gray'} dot size="xs">{o.status.replace(/_/g,' ')}</Badge>
            <Badge color={o.paymentStatus==='paid'?'green':o.paymentStatus==='pending'?'amber':'red'} size="xs">💳 {o.paymentStatus}</Badge>
          </div>
          <p className="font-extrabold">👨‍🌾 {o.farmer?.name}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{new Date(o.createdAt).toLocaleDateString()} · {o.deliveryAddress?.city}, {o.deliveryAddress?.state}</p>
        </div>
        <p className="text-xl font-extrabold text-green-600 shrink-0 ml-2">₦{Number(o.totalAmount).toLocaleString()}</p>
      </div>
      {/* Progress bar */}
      {idx>=0&&!['cancelled','disputed'].includes(o.status)&&(
        <div className="mb-3">
          <div className="flex justify-between text-[8px] text-[rgb(var(--c-muted))] mb-1">
            {['Placed','Confirmed','Paid','Preparing','Ready','Transit','Delivered','Done'].map((s,i)=>(
              <span key={i} className={`${i<=idx?'text-blue-600 font-bold':''}`}>{i===idx?s:''}</span>
            ))}
          </div>
          <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-1.5">
            <div className="h-1.5 rounded-full bg-blue-500 transition-all" style={{width:`${(idx/(PROGRESS_STEPS.length-1))*100}%`}}/>
          </div>
        </div>
      )}
      <div className="text-[10px] text-[rgb(var(--c-muted))] mb-3">{o.items?.map(i=>`${i.productName} ×${i.quantity}`).join(' · ')}</div>
      <div className="flex gap-2 flex-wrap" onClick={e=>e.stopPropagation()}>
        {o.paymentStatus==='unpaid'&&o.status!=='cancelled'&&(
          <button onClick={()=>setPayModal(o)} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700 transition">💳 Pay Now</button>
        )}
        {o.status==='delivered'&&!o.review&&(
          <button onClick={()=>confirmReceipt(o)} disabled={acting} className="px-3 py-1.5 text-[10px] font-bold bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition">✅ Confirm Delivery</button>
        )}
        {o.status==='completed'&&!o.review&&(
          <button onClick={e=>{e.stopPropagation();setReviewModal(o);}} className="px-3 py-1.5 text-[10px] font-bold bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition">⭐ Leave Review</button>
        )}
        {['pending','confirmed'].includes(o.status)&&(
          <button onClick={e=>{e.stopPropagation();setCancelModal(o);}} className="px-3 py-1.5 text-[10px] font-bold bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 rounded-xl transition">Cancel</button>
        )}
        {o.review&&<Badge color="green" size="xs">⭐ Reviewed</Badge>}
      </div>
    </div>
    );
  };

  const totalSpent    = orders.filter(o=>o.paymentStatus==='paid').reduce((s,o)=>s+Number(o.totalAmount),0);
  const pendingPayment= orders.filter(o=>o.paymentStatus==='unpaid'&&o.status!=='cancelled').reduce((s,o)=>s+Number(o.totalAmount),0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📋 My Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track, pay, confirm, and review your orders</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Orders" value={active.length} icon="🔄" color="blue"/>
        <KPICard title="Pending Payment" value={`₦${pendingPayment.toLocaleString()}`} icon="💳" color="amber" subtitle="Action needed"/>
        <KPICard title="Total Spent" value={`₦${(totalSpent/1000000).toFixed(1)}M`} icon="💰" color="green"/>
        <KPICard title="Completed" value={completed.filter(o=>o.status==='completed').length} icon="✅" color="teal"/>
      </div>

      <div className="flex gap-1.5">
        {[['active',`🔄 Active (${active.length})`],['completed',`✅ History (${completed.length})`],['all','All']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-blue-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(tab==='active'?active:tab==='completed'?completed:orders).map(o=><OrderCard key={o._id} o={o}/>)}
      </div>

      {/* ── Order Detail Modal ── */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Order ${selected?.orderNumber}`} size="lg">
        {selected&&(
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap"><Badge color={SC[selected.status]||'gray'} dot>{selected.status.replace(/_/g,' ')}</Badge><Badge color={selected.paymentStatus==='paid'?'green':'amber'}>💳 {selected.paymentStatus}</Badge></div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Farmer',selected.farmer?.name],['Phone',selected.farmer?.phone],['Delivery',`${selected.deliveryAddress?.city}, ${selected.deliveryAddress?.state}`],['Total',`₦${Number(selected.totalAmount).toLocaleString()}`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            <DataCard title="📦 Items">
              {selected.items?.map((item,i)=>(
                <div key={i} className="flex justify-between py-2 border-b border-[rgb(var(--c-border))] last:border-0 text-sm">
                  <div><p className="font-semibold">{item.productName}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{item.quantity} {item.unit} × ₦{Number(item.pricePerUnit||0).toLocaleString()}</p></div>
                  <span className="font-extrabold text-green-600">₦{Number(item.totalPrice).toLocaleString()}</span>
                </div>
              ))}
              <div className="pt-2 space-y-1 text-xs">
                <div className="flex justify-between text-[rgb(var(--c-muted))]"><span>Subtotal</span><span>₦{Number(selected.subtotal||0).toLocaleString()}</span></div>
                <div className="flex justify-between text-[rgb(var(--c-muted))]"><span>Delivery</span><span>₦{Number(selected.deliveryFee||0).toLocaleString()}</span></div>
                <div className="flex justify-between text-[rgb(var(--c-muted))]"><span>VAT</span><span>₦{Number(selected.tax||0).toLocaleString()}</span></div>
                <div className="flex justify-between font-extrabold text-sm border-t border-[rgb(var(--c-border))] pt-1"><span>Total</span><span className="text-green-600">₦{Number(selected.totalAmount).toLocaleString()}</span></div>
              </div>
            </DataCard>
            {selected.timeline?.length>0&&(
              <DataCard title="🕐 Timeline">
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selected.timeline.map((t,i)=>(
                    <div key={i} className="flex gap-2 text-xs items-start">
                      <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${i===selected.timeline.length-1?'bg-blue-500':'bg-gray-300'}`}/>
                      <div><span className="font-bold capitalize">{t.status?.replace(/_/g,' ')}</span>{t.note&&<span className="text-[rgb(var(--c-muted))] ml-2">{t.note}</span>}<p className="text-[9px] text-[rgb(var(--c-muted))]">{t.updatedAt?new Date(t.updatedAt).toLocaleString():''}</p></div>
                    </div>
                  ))}
                </div>
              </DataCard>
            )}
            {selected.review&&(
              <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3">
                <p className="text-xs font-bold text-amber-700 mb-1">⭐ Your Review</p>
                <div className="flex gap-0.5 mb-1">{[1,2,3,4,5].map(s=><span key={s} className={`${(selected.review.farmerRating||0)>=s?'text-amber-400':'text-gray-200'}`}>★</span>)}</div>
                {selected.review.farmerReview&&<p className="text-xs">"{selected.review.farmerReview}"</p>}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ── Pay Modal ── */}
      <Modal isOpen={!!payModal} onClose={()=>setPayModal(null)} title="💳 Complete Payment" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setPayModal(null)}>Cancel</Button><Button onClick={initiatePayment} loading={acting}>Pay ₦{Number(payModal?.totalAmount||0).toLocaleString()}</Button></div>}>
        <div className="space-y-4">
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3 text-center">
            <p className="text-sm text-green-700 mb-1">Order {payModal?.orderNumber}</p>
            <p className="text-3xl font-extrabold text-green-600">₦{Number(payModal?.totalAmount||0).toLocaleString()}</p>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">Payment Method</label>
            <div className="grid grid-cols-2 gap-2">
              {[['bank_transfer','🏦 Bank Transfer'],['paystack','💳 Paystack'],['flutterwave','🌊 Flutterwave'],['ussd','📱 USSD']].map(([v,l])=>(
                <button key={v} onClick={()=>setPayMethod(v)} className={`p-3 text-xs font-bold rounded-xl border-2 transition text-left ${payMethod===v?'border-green-500 bg-green-50 dark:bg-green-900/20':'border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
              ))}
            </div>
          </div>
          {payMethod==='bank_transfer'&&(
            <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-xs space-y-1.5 border border-[rgb(var(--c-border))]">
              <p className="font-bold text-sm mb-2">Bank Transfer Details</p>
              {[['Bank','Access Bank'],['Account Name','Agrifuture Escrow'],['Account No','0123456789'],['Amount',`₦${Number(payModal?.totalAmount||0).toLocaleString()}`],['Reference',payModal?.orderNumber]].map(([k,v])=>(
                <div key={k} className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">{k}</span><strong className={k==='Reference'?'text-blue-600':''}>{v}</strong></div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* ── Review Modal ── */}
      <Modal isOpen={!!reviewModal} onClose={()=>setReviewModal(null)} title="⭐ Leave a Review" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setReviewModal(null)}>Skip</Button><Button onClick={submitReview} loading={acting}>Submit Review</Button></div>}>
        <div className="space-y-4">
          <p className="text-sm text-[rgb(var(--c-muted))]">How was your experience with order {reviewModal?.orderNumber}?</p>
          {[['Farmer / Product Quality','farmerRating'],['Delivery / Transporter','transporterRating']].map(([label,key])=>(
            <div key={key}>
              <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">{label}</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(s=>(
                  <button key={s} onClick={()=>setReview(r=>({...r,[key]:s}))} className={`w-10 h-10 text-xl rounded-xl border-2 transition ${review[key]>=s?'border-amber-400 bg-amber-50 dark:bg-amber-900/20':'border-[rgb(var(--c-border))] hover:border-amber-300'}`}>{'★'}</button>
                ))}
              </div>
            </div>
          ))}
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Written Review (optional)</label>
            <textarea value={review.farmerReview} onChange={e=>setReview(r=>({...r,farmerReview:e.target.value}))} rows={3} placeholder="Share your experience…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/>
          </div>
        </div>
      </Modal>

      {/* Cancel Confirm */}
      <Modal isOpen={!!cancelModal} onClose={()=>setCancelModal(null)} title="Cancel Order?" size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setCancelModal(null)}>Keep Order</Button><Button variant="danger" onClick={cancelOrder} loading={acting}>Cancel Order</Button></div>}>
        <p className="text-sm">Cancel order <strong>{cancelModal?.orderNumber}</strong> from <strong>{cancelModal?.farmer?.name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  );
}
