import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs, ConfirmDialog } from '../../components/ui/index.jsx';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const SC = { pending:'amber', confirmed:'blue', payment_pending:'orange', paid:'teal', preparing:'indigo', ready_for_pickup:'purple', picked_up:'cyan', in_transit:'indigo', delivered:'green', completed:'green', cancelled:'red', disputed:'red' };
const FARMER_ACTIONS = { pending:['confirm','cancel'], paid:['preparing'], preparing:['ready_for_pickup'] };
const ACTION_META = { confirm:{label:'✅ Confirm Order',color:'green'}, preparing:{label:'📦 Start Preparing',color:'indigo'}, ready_for_pickup:{label:'🚜 Mark Ready',color:'purple'}, cancel:{label:'❌ Cancel',color:'red'} };

const DEMO = [
  { _id:'o1', orderNumber:'ORD-002412', status:'pending', paymentStatus:'unpaid', buyer:{name:'FoodMart PLC',email:'proc@foodmart.ng',phone:'014411000',buyerProfile:{companyType:'retailer'}}, items:[{productName:'Rice FARO 44',quantity:40,unit:'50kg bags',pricePerUnit:4800,totalPrice:192000}], subtotal:192000, deliveryFee:8500, tax:14400, totalAmount:200500, createdAt:'2023-10-15T10:22:00Z', deliveryAddress:{city:'Garki',state:'FCT'}, deliveryType:'delivery', timeline:[{status:'pending',updatedAt:'2023-10-15T10:22:00Z',note:'Order placed by buyer'}] },
  { _id:'o2', orderNumber:'ORD-002411', status:'in_transit', paymentStatus:'paid', buyer:{name:'FoodMart PLC',email:'proc@foodmart.ng',phone:'014411000'}, items:[{productName:'Dried Red Chilli',quantity:120,unit:'kg',pricePerUnit:2400,totalPrice:288000}], subtotal:288000, deliveryFee:12000, tax:21600, totalAmount:300000, createdAt:'2023-10-14T09:00:00Z', deliveryAddress:{city:'Garki',state:'FCT'}, timeline:[{status:'pending',updatedAt:'2023-10-14T09:00:00Z',note:'Order placed'},{status:'confirmed',updatedAt:'2023-10-14T11:30:00Z',note:'Confirmed by farmer'},{status:'paid',updatedAt:'2023-10-14T14:00:00Z',note:'Payment confirmed'},{status:'in_transit',updatedAt:'2023-10-15T08:00:00Z',note:'Out for delivery'}] },
  { _id:'o3', orderNumber:'ORD-002408', status:'completed', paymentStatus:'paid', buyer:{name:"Mama's Kitchen",email:'orders@mamas.ng',phone:'0804411000'}, items:[{productName:'Cabbage (Fresh)',quantity:50,unit:'crate',pricePerUnit:1800,totalPrice:90000}], subtotal:90000, deliveryFee:4500, tax:6750, totalAmount:94500, createdAt:'2023-10-10T08:00:00Z', deliveryAddress:{city:'Wuse II',state:'FCT'}, review:{farmerRating:5,farmerReview:'Excellent quality, well packaged.'} },
  { _id:'o4', orderNumber:'ORD-002405', status:'preparing', paymentStatus:'paid', buyer:{name:'Kano Wholesale Ltd',email:'buy@kano.ng',phone:'064411'}, items:[{productName:'Rice FARO 44',quantity:80,unit:'50kg bags',pricePerUnit:4800,totalPrice:384000},{productName:'Dried Red Chilli',quantity:60,unit:'kg',pricePerUnit:2400,totalPrice:144000}], subtotal:528000, deliveryFee:22000, tax:39600, totalAmount:550000, createdAt:'2023-10-12T14:00:00Z', deliveryAddress:{city:'Kano',state:'Kano'} },
  { _id:'o5', orderNumber:'ORD-002402', status:'pending', paymentStatus:'unpaid', buyer:{name:'SpiceWorld Export Ltd',email:'buy@spiceworld.ng',phone:'018001234'}, items:[{productName:'Dried Red Chilli',quantity:300,unit:'kg',pricePerUnit:2300,totalPrice:690000}], subtotal:690000, deliveryFee:0, tax:51750, totalAmount:690000, createdAt:'2023-10-16T07:00:00Z', deliveryAddress:{city:'Lagos',state:'Lagos'}, negotiation:{status:'pending',currentOffer:2300,rounds:[{proposedByRole:'buyer',proposedPrice:2300,message:'We buy 300kg monthly, can we get a better rate?',proposedAt:'2023-10-16T07:10:00Z'}]} },
];
const MONTHLY_REVENUE = [{m:'May',v:1248000},{m:'Jun',v:1680000},{m:'Jul',v:1456000},{m:'Aug',v:2184000},{m:'Sep',v:1920000},{m:'Oct',v:2592000}];

export default function FarmerOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState(DEMO);
  const [stats, setStats]   = useState({});
  const [tab, setTab]       = useState('active');
  const [selected, setSelected] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [confirmNotes, setConfirmNotes] = useState('');
  const [confirmETA, setConfirmETA] = useState('');
  const [counterModal, setCounterModal] = useState(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [counterMsg, setCounterMsg] = useState('');
  const [acting, setActing] = useState(false);

  useEffect(() => {
    ordersApi.list().then(r=>{ if(r.data?.data?.orders?.length) setOrders(r.data.data.orders); });
    ordersApi.stats().then(r=>{ if(r.data?.data) setStats(r.data.data); });
  }, []);

  const active    = orders.filter(o=>!['completed','cancelled','disputed'].includes(o.status));
  const pending   = orders.filter(o=>o.status==='pending');
  const completed = orders.filter(o=>['completed','cancelled'].includes(o.status));
  const negotiate = orders.filter(o=>o.negotiation?.status==='pending');

  const doAction = async (order, action) => {
    if (action==='confirm') { setConfirmModal(order); return; }
    setActing(true);
    let res, nextStatus;
    if (action==='cancel')   { res = await ordersApi.cancel(order._id,'Cancelled by farmer'); nextStatus='cancelled'; }
    else if (action==='preparing')        { res = await ordersApi.updateStatus(order._id,'preparing','Started preparing'); nextStatus='preparing'; }
    else if (action==='ready_for_pickup') { res = await ordersApi.updateStatus(order._id,'ready_for_pickup','Ready for pickup'); nextStatus='ready_for_pickup'; }
    setActing(false);
    if (res?.error) return toast.error(res.error);
    toast.success(`Order ${action==='cancel'?'cancelled':action.replace(/_/g,' ')}!`);
    setOrders(p=>p.map(o=>o._id===order._id?{...o,status:nextStatus}:o));
    if(selected?._id===order._id) setSelected(s=>({...s,status:nextStatus}));
  };

  const confirmOrder = async () => {
    setActing(true);
    const res = await ordersApi.confirm(confirmModal._id, confirmNotes, confirmETA);
    setActing(false);
    if (res?.error) return toast.error(res.error);
    toast.success('✅ Order confirmed! Buyer notified.');
    setOrders(p=>p.map(o=>o._id===confirmModal._id?{...o,status:'confirmed'}:o));
    setConfirmModal(null); setConfirmNotes(''); setConfirmETA('');
  };

  const respondNegotiation = async (order, accept) => {
    setActing(true);
    const res = await ordersApi.negotiateRespond(order._id, { accept, counterPrice: accept?0:Number(counterPrice), message: counterMsg });
    setActing(false);
    if (res?.error) return toast.error(res.error);
    toast.success(accept ? 'Negotiation accepted! Price updated.' : 'Counter-offer sent to buyer.');
    setOrders(p=>p.map(o=>o._id===order._id?{...o,negotiation:{...o.negotiation,status:accept?'accepted':'counter_offered'}}:o));
    setCounterModal(null); setCounterPrice(''); setCounterMsg('');
  };

  const OrderCard = ({ o }) => {
    const hasNegotiation = o.negotiation?.status==='pending';
    return (
    <div className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 hover:shadow-md transition-all p-4 cursor-pointer ${hasNegotiation?'border-amber-300 dark:border-amber-700':'border-[rgb(var(--c-border))] hover:border-blue-200'}`} onClick={()=>setSelected(o)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <code className="text-[10px] font-mono font-bold text-blue-600">{o.orderNumber}</code>
            <Badge color={SC[o.status]||'gray'} dot size="xs">{o.status.replace(/_/g,' ')}</Badge>
            <Badge color={o.paymentStatus==='paid'?'green':'amber'} size="xs">💳 {o.paymentStatus}</Badge>
            {hasNegotiation&&<Badge color="amber" pulse size="xs">💬 Negotiation Pending</Badge>}
          </div>
          <p className="font-extrabold">{o.buyer?.name}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{new Date(o.createdAt).toLocaleDateString()} · {o.deliveryAddress?.city}, {o.deliveryAddress?.state}</p>
        </div>
        <div className="text-right shrink-0 ml-2">
          <p className="text-xl font-extrabold text-green-600">₦{Number(o.totalAmount).toLocaleString()}</p>
          <p className="text-[9px] text-[rgb(var(--c-muted))]">{o.items?.length} item(s)</p>
        </div>
      </div>
      <div className="space-y-1 mb-3">
        {o.items?.slice(0,2).map((item,i)=>(
          <div key={i} className="flex justify-between text-[10px] bg-[rgb(var(--c-bg))] px-3 py-1.5 rounded-lg">
            <span className="font-medium">{item.productName}</span>
            <span className="text-[rgb(var(--c-muted))]">{item.quantity} {item.unit} <strong className="text-[rgb(var(--c-text))]">= ₦{Number(item.totalPrice).toLocaleString()}</strong></span>
          </div>
        ))}
      </div>
      {/* Negotiation alert */}
      {hasNegotiation && o.negotiation?.rounds?.length>0 && (
        <div className="mb-3 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl" onClick={e=>e.stopPropagation()}>
          <p className="text-[10px] font-bold text-amber-700 mb-1">💬 Buyer Offer: ₦{Number(o.negotiation.currentOffer).toLocaleString()}/{o.items?.[0]?.unit}</p>
          <p className="text-[10px] text-amber-600 italic mb-2">"{o.negotiation.rounds.slice(-1)[0]?.message}"</p>
          <div className="flex gap-2">
            <button onClick={()=>respondNegotiation(o,true)} className="px-3 py-1 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">✅ Accept Offer</button>
            <button onClick={()=>{setCounterModal(o);setCounterPrice('');}} className="px-3 py-1 text-[10px] font-bold bg-amber-600 text-white rounded-xl hover:bg-amber-700">↩️ Counter</button>
          </div>
        </div>
      )}
      <div className="flex gap-2 flex-wrap" onClick={e=>e.stopPropagation()}>
        {FARMER_ACTIONS[o.status]?.map(action=>(
          <button key={action} disabled={acting} onClick={()=>doAction(o,action)} className={`px-3 py-1.5 text-[10px] font-bold rounded-xl transition ${action==='cancel'?'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20':'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20'}`}>{ACTION_META[action]?.label||action}</button>
        ))}
      </div>
    </div>
    );
  };

  const totalRevenue = orders.filter(o=>o.paymentStatus==='paid').reduce((s,o)=>s+Number(o.totalAmount),0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📋 My Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage incoming orders · Confirm, prepare, and dispatch</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPICard title="Pending Confirm" value={pending.length} icon="🔔" color="amber" subtitle="Action needed"/>
        <KPICard title="Active Orders" value={active.length} icon="🔄" color="blue"/>
        <KPICard title="Negotiations" value={negotiate.length} icon="💬" color="orange"/>
        <KPICard title="Revenue (Oct)" value={`₦${totalRevenue.toLocaleString()}`} icon="💰" color="green" trendValue="+35%" trend="up"/>
        <KPICard title="Completed" value={orders.filter(o=>o.status==='completed').length} icon="✅" color="teal"/>
      </div>

      {/* Revenue mini-chart */}
      <DataCard title="📈 Monthly Revenue Trend">
        <ResponsiveContainer width="100%" height={100}>
          <AreaChart data={MONTHLY_REVENUE}>
            <defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
            <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
            <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Revenue']} contentStyle={{borderRadius:'10px',fontSize:'10px'}}/>
            <Area type="monotone" dataKey="v" stroke="#10b981" strokeWidth={2} fill="url(#rg)"/>
          </AreaChart>
        </ResponsiveContainer>
      </DataCard>

      <div className="flex gap-1.5 flex-wrap">
        {[['active',`🔄 Active (${active.length})`],['pending',`🔔 Pending (${pending.length})`],['negotiate',`💬 Negotiating (${negotiate.length})`],['completed','✅ Completed']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-blue-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(tab==='active'?active:tab==='pending'?pending:tab==='negotiate'?negotiate:completed).map(o=><OrderCard key={o._id} o={o}/>)}
      </div>

      {/* ── Order Detail Modal ── */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Order ${selected?.orderNumber}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap"><Badge color={SC[selected.status]||'gray'} dot>{selected.status.replace(/_/g,' ')}</Badge><Badge color={selected.paymentStatus==='paid'?'green':'amber'}>💳 {selected.paymentStatus}</Badge></div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Buyer',selected.buyer?.name],['Phone',selected.buyer?.phone],['Email',selected.buyer?.email],['Delivery',`${selected.deliveryAddress?.city}, ${selected.deliveryAddress?.state}`],['Subtotal',`₦${Number(selected.subtotal||0).toLocaleString()}`],['Delivery Fee',`₦${Number(selected.deliveryFee||0).toLocaleString()}`],['Tax (7.5%)',`₦${Number(selected.tax||0).toLocaleString()}`],['Total',`₦${Number(selected.totalAmount).toLocaleString()}`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            <DataCard title="📦 Line Items">
              {selected.items?.map((item,i)=>(
                <div key={i} className="flex justify-between py-2 border-b border-[rgb(var(--c-border))] last:border-0 text-sm">
                  <div><p className="font-semibold">{item.productName}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{item.quantity} {item.unit} × ₦{Number(item.pricePerUnit||0).toLocaleString()}</p></div>
                  <span className="font-extrabold text-green-600">₦{Number(item.totalPrice).toLocaleString()}</span>
                </div>
              ))}
            </DataCard>
            {selected.timeline?.length>0 && (
              <DataCard title="🕐 Order Timeline">
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selected.timeline.map((t,i)=>(
                    <div key={i} className="flex gap-3 text-xs">
                      <div className={`w-2.5 h-2.5 rounded-full mt-0.5 shrink-0 ${i===selected.timeline.length-1?'bg-blue-500':'bg-gray-300'}`}/>
                      <div><span className="font-bold capitalize">{t.status?.replace(/_/g,' ')}</span>{t.note&&<span className="text-[rgb(var(--c-muted))] ml-2">{t.note}</span>}<p className="text-[rgb(var(--c-muted))] text-[9px]">{new Date(t.updatedAt).toLocaleString()}</p></div>
                    </div>
                  ))}
                </div>
              </DataCard>
            )}
            {selected.review && (
              <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3">
                <p className="text-xs font-bold text-amber-700 mb-1">⭐ Buyer Review</p>
                <div className="flex gap-1 mb-1">{[1,2,3,4,5].map(s=><span key={s} className={`text-sm ${(selected.review.farmerRating||0)>=s?'text-amber-400':'text-gray-200'}`}>★</span>)}</div>
                {selected.review.farmerReview&&<p className="text-xs italic">"{selected.review.farmerReview}"</p>}
              </div>
            )}
            <div className="flex gap-2 flex-wrap">
              {FARMER_ACTIONS[selected.status]?.map(action=>(
                <Button key={action} variant={action==='cancel'?'danger':'primary'} size="sm" loading={acting} onClick={()=>doAction(selected,action)}>{ACTION_META[action]?.label}</Button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* ── Confirm Order Modal ── */}
      <Modal isOpen={!!confirmModal} onClose={()=>setConfirmModal(null)} title={`Confirm Order ${confirmModal?.orderNumber}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setConfirmModal(null)}>Cancel</Button><Button onClick={confirmOrder} loading={acting}>✅ Confirm Order</Button></div>}>
        <div className="space-y-4">
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3">
            <p className="text-sm font-extrabold text-green-700">₦{Number(confirmModal?.totalAmount||0).toLocaleString()}</p>
            <p className="text-[10px] text-green-600">{confirmModal?.items?.length} item(s) to {confirmModal?.buyer?.name}</p>
          </div>
          {[['Estimated Ready Date','confirmETA','date'],['Notes to Buyer (optional)','confirmNotes','text']].map(([l,k,t])=>(
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
            {t==='date'?<input type="date" value={confirmETA} onChange={e=>setConfirmETA(e.target.value)} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/>:<textarea value={confirmNotes} onChange={e=>setConfirmNotes(e.target.value)} rows={3} placeholder="e.g. Grade A certified, ready by Thursday morning…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/>}</div>
          ))}
        </div>
      </Modal>

      {/* ── Counter Offer Modal ── */}
      <Modal isOpen={!!counterModal} onClose={()=>setCounterModal(null)} title="💬 Send Counter Offer" size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setCounterModal(null)}>Cancel</Button><Button onClick={()=>respondNegotiation(counterModal,false)} loading={acting}>Send Counter</Button></div>}>
        <div className="space-y-3">
          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3 text-xs">
            Buyer offered: <strong>₦{Number(counterModal?.negotiation?.currentOffer||0).toLocaleString()}</strong>/{counterModal?.items?.[0]?.unit}
          </div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Your Counter Price (₦)</label>
          <input type="number" value={counterPrice} onChange={e=>setCounterPrice(e.target.value)} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Message</label>
          <textarea value={counterMsg} onChange={e=>setCounterMsg(e.target.value)} rows={2} placeholder="Explain your pricing…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>
    </div>
  );
}
