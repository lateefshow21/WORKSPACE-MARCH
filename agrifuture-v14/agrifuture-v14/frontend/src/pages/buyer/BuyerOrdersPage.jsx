import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { ordersApi, paymentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs, ConfirmDialog } from '../../components/ui/index.jsx';

const SC = { pending:'amber', confirmed:'blue', payment_pending:'orange', paid:'teal', preparing:'indigo', ready_for_pickup:'purple', in_transit:'indigo', delivered:'green', completed:'green', cancelled:'red', disputed:'red' };
const DEMO = [
  { _id:'o1', orderNumber:'ORD-002412', status:'confirmed', paymentStatus:'unpaid', farmer:{name:'Agrifuture Farm',farmerProfile:{farmName:'Agrifuture Farm'}}, items:[{productName:'Rice FARO 44',quantity:40,unit:'50kg bags',pricePerUnit:4800,totalPrice:192000}], subtotal:192000, deliveryFee:8500, totalAmount:200500, createdAt:'2023-10-15T10:22:00Z', deliveryAddress:{city:'Garki',state:'FCT'} },
  { _id:'o2', orderNumber:'ORD-002411', status:'in_transit', paymentStatus:'paid', farmer:{name:'Agrifuture Farm'}, items:[{productName:'Dried Red Chilli',quantity:120,unit:'kg',pricePerUnit:2400,totalPrice:288000}], subtotal:288000, deliveryFee:12000, totalAmount:300000, createdAt:'2023-10-14T09:00:00Z', deliveryAddress:{city:'Garki',state:'FCT'}, timeline:[{status:'pending',updatedAt:'2023-10-14T09:00:00Z'},{status:'confirmed',updatedAt:'2023-10-14T11:30:00Z'},{status:'paid',updatedAt:'2023-10-14T14:00:00Z'},{status:'in_transit',updatedAt:'2023-10-15T08:00:00Z'}] },
  { _id:'o3', orderNumber:'ORD-002408', status:'delivered', paymentStatus:'paid', farmer:{name:'Plateau Veg Farm'}, items:[{productName:'Cabbage',quantity:50,unit:'crate',pricePerUnit:1800,totalPrice:90000}], subtotal:90000, deliveryFee:4500, totalAmount:94500, createdAt:'2023-10-10T08:00:00Z', deliveryAddress:{city:'Garki',state:'FCT'} },
  { _id:'o4', orderNumber:'ORD-002405', status:'completed', paymentStatus:'paid', farmer:{name:'Agrifuture Farm'}, items:[{productName:'Rice FARO 44',quantity:80,unit:'50kg bags',pricePerUnit:4800,totalPrice:384000},{productName:'Chilli',quantity:60,unit:'kg',pricePerUnit:2400,totalPrice:144000}], subtotal:528000, deliveryFee:22000, totalAmount:550000, createdAt:'2023-10-12T14:00:00Z', deliveryAddress:{city:'Kano',state:'Kano'} },
];

export default function BuyerOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState(DEMO);
  const [tab, setTab] = useState('active');
  const [selected, setSelected] = useState(null);
  const [payModal, setPayModal] = useState(null);
  const [confirmReceiptModal, setConfirmReceiptModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [review, setReview] = useState({ farmerRating:5, farmerReview:'', transporterRating:5, transporterReview:'' });
  const [paying, setPayying] = useState(false);
  const [payMethod, setPayMethod] = useState('bank_transfer');

  useEffect(() => { ordersApi.list().then(r => { if (r.data?.data?.orders?.length) setOrders(r.data.data.orders); }); }, []);

  const active = orders.filter(o => !['completed','cancelled'].includes(o.status));
  const pending = orders.filter(o => ['confirmed','payment_pending'].includes(o.status));

  const initiatePayment = async () => {
    if (!payModal) return;
    setPayying(true);
    const res = await paymentsApi.initiate(payModal._id, payMethod);
    setPayying(false);
    if (res.error) return toast.error(res.error);
    toast.success('Payment initiated! Reference: ' + res.data?.data?.ref);
    setOrders(p => p.map(o => o._id === payModal._id ? { ...o, status: 'payment_pending', paymentStatus: 'pending' } : o));
    setPayModal(null);
  };

  const confirmReceipt = async () => {
    if (!confirmReceiptModal) return;
    setPayying(true);
    const res = await ordersApi.updateStatus(confirmReceiptModal._id, 'completed', 'Confirmed by buyer');
    setPayying(false);
    if (res.error) return toast.error(res.error);
    toast.success('Receipt confirmed! You can now leave a review.');
    setOrders(p => p.map(o => o._id === confirmReceiptModal._id ? { ...o, status: 'completed' } : o));
    setConfirmReceiptModal(null);
    setReviewModal(orders.find(o => o._id === confirmReceiptModal._id));
  };

  const submitReview = async () => {
    if (!reviewModal) return;
    const res = await ordersApi.review(reviewModal._id, review);
    if (res.error) return toast.error(res.error);
    toast.success('Thank you for your review!');
    setReviewModal(null);
  };

  const OrderRow = ({ o }) => (
    <div className="bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-blue-200 hover:shadow-md transition-all p-4 cursor-pointer" onClick={()=>setSelected(o)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <code className="text-[10px] font-mono font-bold text-blue-600">{o.orderNumber}</code>
            <Badge color={SC[o.status]||'gray'} dot size="xs">{o.status.replace(/_/g,' ')}</Badge>
            <Badge color={o.paymentStatus==='paid'?'green':'amber'} size="xs">💳 {o.paymentStatus}</Badge>
          </div>
          <p className="font-extrabold">{o.farmer?.name}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{new Date(o.createdAt).toLocaleDateString()} · {o.deliveryAddress?.city}</p>
        </div>
        <p className="text-xl font-extrabold text-blue-600 shrink-0">₦{Number(o.totalAmount).toLocaleString()}</p>
      </div>
      <div className="space-y-1 mb-3">
        {o.items?.slice(0,2).map((item, i) => (
          <div key={i} className="flex justify-between text-[10px] bg-[rgb(var(--c-bg))] px-3 py-1.5 rounded-lg">
            <span>{item.productName} × {item.quantity} {item.unit}</span>
            <span className="font-bold">₦{Number(item.totalPrice).toLocaleString()}</span>
          </div>
        ))}
        {o.items?.length > 2 && <p className="text-[9px] text-[rgb(var(--c-muted))] text-right">+{o.items.length-2} more items</p>}
      </div>
      <div className="flex gap-2 flex-wrap" onClick={e=>e.stopPropagation()}>
        {o.status==='confirmed' && o.paymentStatus==='unpaid' && <button onClick={()=>setPayModal(o)} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">💳 Pay Now</button>}
        {o.status==='delivered' && <button onClick={()=>setConfirmReceiptModal(o)} className="px-3 py-1.5 text-[10px] font-bold bg-teal-600 text-white rounded-xl hover:bg-teal-700">✅ Confirm Receipt</button>}
        {o.status==='completed' && <button onClick={()=>{setReviewModal(o);setReview({farmerRating:5,farmerReview:'',transporterRating:5,transporterReview:''})}} className="px-3 py-1.5 text-[10px] font-bold bg-amber-500 text-white rounded-xl hover:bg-amber-600">⭐ Leave Review</button>}
      </div>
    </div>
  );

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📋 My Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track and manage your purchase orders</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Orders" value={active.length} icon="🔄" color="blue"/>
        <KPICard title="Awaiting Payment" value={pending.length} icon="💳" color="amber" subtitle="Action needed"/>
        <KPICard title="Total Spent (Oct)" value={`₦${orders.filter(o=>o.paymentStatus==='paid').reduce((s,o)=>s+Number(o.totalAmount),0).toLocaleString()}`} icon="💰" color="green"/>
        <KPICard title="Completed" value={orders.filter(o=>o.status==='completed').length} icon="✅" color="teal"/>
      </div>
      <Tabs tabs={[{value:'active',label:`🔄 Active (${active.length})`},{value:'pending',label:`💳 Pay Now (${pending.length})`},{value:'completed',label:'✅ Completed'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(tab==='active'?active:tab==='pending'?pending:tab==='completed'?orders.filter(o=>o.status==='completed'):orders).map(o=><OrderRow key={o._id} o={o}/>)}
      </div>

      {/* Order Detail Modal */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Order ${selected?.orderNumber}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap"><Badge color={SC[selected.status]||'gray'} dot size="sm">{selected.status.replace(/_/g,' ')}</Badge><Badge color={selected.paymentStatus==='paid'?'green':'amber'} size="sm">💳 {selected.paymentStatus}</Badge></div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Farmer',selected.farmer?.name],['Deliver to',`${selected.deliveryAddress?.city}, ${selected.deliveryAddress?.state}`],['Subtotal',`₦${Number(selected.subtotal||0).toLocaleString()}`],['Delivery',`₦${Number(selected.deliveryFee||0).toLocaleString()}`],['Total',`₦${Number(selected.totalAmount).toLocaleString()}`],['Placed',new Date(selected.createdAt).toLocaleString()]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] mb-0.5 uppercase tracking-wider">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            {selected.timeline?.length > 0 && (
              <div className="space-y-2">
                {selected.timeline.map((t,i)=>(
                  <div key={i} className="flex items-center gap-3 text-xs">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${i===selected.timeline.length-1?'bg-blue-500':'bg-[rgb(var(--c-border))]' }`}/>
                    <span className="capitalize font-semibold">{t.status?.replace(/_/g,' ')}</span>
                    <span className="text-[rgb(var(--c-muted))]">{new Date(t.updatedAt).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Pay Modal */}
      <Modal isOpen={!!payModal} onClose={()=>setPayModal(null)} title={`Pay Order ${payModal?.orderNumber}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setPayModal(null)}>Cancel</Button><Button onClick={initiatePayment} loading={paying}>💳 Initiate Payment</Button></div>}>
        {payModal && (
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl p-4">
              <p className="font-extrabold text-xl text-blue-700">₦{Number(payModal.totalAmount).toLocaleString()}</p>
              <p className="text-[10px] text-[rgb(var(--c-muted))]">to {payModal.farmer?.name} for {payModal.items?.length} item(s)</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {[['bank_transfer','🏦 Bank Transfer'],['paystack','💳 Paystack'],['flutterwave','💸 Flutterwave'],['card','💳 Card']].map(([v,l])=>(
                  <button key={v} onClick={()=>setPayMethod(v)} className={`p-3 rounded-xl border-2 text-sm font-bold transition ${payMethod===v?'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700':'border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]' }`}>{l}</button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Receipt */}
      <ConfirmDialog isOpen={!!confirmReceiptModal} onClose={()=>setConfirmReceiptModal(null)} onConfirm={confirmReceipt} title="Confirm Delivery Receipt?" message="By confirming, you acknowledge you have received this order in good condition. The seller will be paid." confirmLabel="✅ Confirm Receipt"/>

      {/* Review Modal */}
      <Modal isOpen={!!reviewModal} onClose={()=>setReviewModal(null)} title="⭐ Leave a Review" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setReviewModal(null)}>Skip</Button><Button onClick={submitReview}>Submit Review</Button></div>}>
        <div className="space-y-4">
          {[{key:'farmerRating',reviewKey:'farmerReview',label:'Farmer Rating',who:reviewModal?.farmer?.name},{key:'transporterRating',reviewKey:'transporterReview',label:'Delivery Rating',who:'Transporter'}].map(({key,reviewKey,label,who})=>(
            <div key={key}>
              <p className="text-sm font-bold mb-2">{label} — {who}</p>
              <div className="flex gap-1 mb-2">{[1,2,3,4,5].map(s=><button key={s} onClick={()=>setReview(r=>({...r,[key]:s}))} className={`text-2xl transition ${review[key]>=s?'text-amber-400':'text-gray-300'}`}>★</button>)}</div>
              <textarea value={review[reviewKey]||''} onChange={e=>setReview(r=>({...r,[reviewKey]:e.target.value}))} rows={2} placeholder="Optional comments…" className="w-full px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
