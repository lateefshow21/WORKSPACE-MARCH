import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs, Timeline, TimelineEvent } from '../../components/ui/index.jsx';

const STATUS_COLOR = { pending:'amber', confirmed:'blue', payment_pending:'orange', paid:'teal', preparing:'indigo', ready_for_pickup:'purple', picked_up:'cyan', in_transit:'indigo', delivered:'green', completed:'green', cancelled:'red', disputed:'red' };
const FARMER_ACTIONS = { pending:['confirm','cancel'], confirmed:[], paid:['preparing'], preparing:['ready_for_pickup'], ready_for_pickup:[] };
const ACTION_LABELS = { confirm:'✅ Confirm Order', preparing:'📦 Start Preparing', ready_for_pickup:'🚜 Mark Ready for Pickup', cancel:'❌ Cancel' };

const DEMO_ORDERS = [
  { _id:'o1', orderNumber:'ORD-002412', status:'pending', paymentStatus:'unpaid', buyer:{name:'FoodMart PLC',email:'proc@foodmart.ng',phone:'014411000'}, items:[{productName:'Rice FARO 44',quantity:40,unit:'50kg bags',pricePerUnit:4800,totalPrice:192000}], subtotal:192000, deliveryFee:8500, totalAmount:200500, createdAt:'2023-10-15T10:22:00Z', deliveryAddress:{city:'Garki',state:'FCT'} },
  { _id:'o2', orderNumber:'ORD-002411', status:'in_transit', paymentStatus:'paid', buyer:{name:'FoodMart PLC',email:'proc@foodmart.ng',phone:'014411000'}, items:[{productName:'Dried Red Chilli',quantity:120,unit:'kg',pricePerUnit:2400,totalPrice:288000}], subtotal:288000, deliveryFee:12000, totalAmount:300000, createdAt:'2023-10-14T09:00:00Z', deliveryAddress:{city:'Garki',state:'FCT'}, timeline:[{status:'pending',updatedAt:'2023-10-14T09:00:00Z'},{status:'confirmed',updatedAt:'2023-10-14T11:30:00Z'},{status:'paid',updatedAt:'2023-10-14T14:00:00Z'},{status:'in_transit',updatedAt:'2023-10-15T08:00:00Z'}] },
  { _id:'o3', orderNumber:'ORD-002408', status:'completed', paymentStatus:'paid', buyer:{name:"Mama's Kitchen",email:'orders@mamas.ng',phone:'0804411000'}, items:[{productName:'Cabbage (Fresh)',quantity:50,unit:'crate',pricePerUnit:1800,totalPrice:90000}], subtotal:90000, deliveryFee:4500, totalAmount:94500, createdAt:'2023-10-10T08:00:00Z', deliveryAddress:{city:'Wuse II',state:'FCT'} },
  { _id:'o4', orderNumber:'ORD-002405', status:'preparing', paymentStatus:'paid', buyer:{name:'Kano Wholesale Ltd',email:'buy@kano.ng',phone:'0644411'}, items:[{productName:'Rice FARO 44',quantity:80,unit:'50kg bags',pricePerUnit:4800,totalPrice:384000},{productName:'Dried Red Chilli',quantity:60,unit:'kg',pricePerUnit:2400,totalPrice:144000}], subtotal:528000, deliveryFee:22000, totalAmount:550000, createdAt:'2023-10-12T14:00:00Z', deliveryAddress:{city:'Kano',state:'Kano'} },
];

export default function FarmerOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState(DEMO_ORDERS);
  const [tab, setTab] = useState('active');
  const [selected, setSelected] = useState(null);
  const [confirmNotesModal, setConfirmNotesModal] = useState(null);
  const [notes, setNotes] = useState('');
  const [acting, setActing] = useState(false);

  useEffect(() => {
    ordersApi.list().then(r => { if (r.data?.data?.orders?.length) setOrders(r.data.data.orders); });
  }, []);

  const groups = {
    active: orders.filter(o => !['completed','cancelled','disputed'].includes(o.status)),
    pending: orders.filter(o => o.status === 'pending'),
    completed: orders.filter(o => ['completed','cancelled'].includes(o.status)),
  };

  const performAction = async (order, action) => {
    if (action === 'confirm') { setConfirmNotesModal(order); return; }
    setActing(true);
    let res;
    if (action === 'cancel') res = await ordersApi.cancel(order._id, 'Cancelled by farmer');
    else res = await ordersApi.updateStatus(order._id, action, `Status updated to ${action}`);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`Order ${action === 'cancel' ? 'cancelled' : 'updated'}!`);
    const next = action === 'cancel' ? 'cancelled' : action === 'preparing' ? 'preparing' : 'ready_for_pickup';
    setOrders(p => p.map(o => o._id === order._id ? { ...o, status: next } : o));
    if (selected?._id === order._id) setSelected(s => ({ ...s, status: next }));
  };

  const confirmOrder = async () => {
    if (!confirmNotesModal) return;
    setActing(true);
    const res = await ordersApi.confirm(confirmNotesModal._id, notes);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('Order confirmed! Buyer has been notified.');
    setOrders(p => p.map(o => o._id === confirmNotesModal._id ? { ...o, status: 'confirmed' } : o));
    setConfirmNotesModal(null); setNotes('');
  };

  const OrderCard = ({ order }) => (
    <div className="group bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-blue-200 hover:shadow-md transition-all p-4 cursor-pointer" onClick={() => setSelected(order)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <code className="text-[10px] font-mono font-bold text-blue-600">{order.orderNumber}</code>
            <Badge color={STATUS_COLOR[order.status]||'gray'} dot size="xs">{order.status.replace(/_/g,' ')}</Badge>
            <Badge color={order.paymentStatus==='paid'?'green':'amber'} size="xs">{order.paymentStatus}</Badge>
          </div>
          <p className="font-extrabold">{order.buyer?.name}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{new Date(order.createdAt).toLocaleDateString()} · {order.deliveryAddress?.city}, {order.deliveryAddress?.state}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-extrabold text-green-600">₦{Number(order.totalAmount).toLocaleString()}</p>
          <p className="text-[9px] text-[rgb(var(--c-muted))]">{order.items?.length} item{order.items?.length>1?'s':''}</p>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-1 mb-3">
        {order.items?.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-[10px] bg-[rgb(var(--c-bg))] px-3 py-1.5 rounded-lg">
            <span className="font-medium">{item.productName}</span>
            <span className="text-[rgb(var(--c-muted))]">{item.quantity} {item.unit} × ₦{Number(item.pricePerUnit).toLocaleString()} = <strong className="text-[rgb(var(--c-text))]">₦{Number(item.totalPrice).toLocaleString()}</strong></span>
          </div>
        ))}
      </div>

      {/* Farmer action buttons */}
      {FARMER_ACTIONS[order.status]?.length > 0 && (
        <div className="flex gap-2 flex-wrap" onClick={e => e.stopPropagation()}>
          {FARMER_ACTIONS[order.status].map(action => (
            <button key={action} disabled={acting} onClick={() => performAction(order, action)}
              className={`px-3 py-1.5 text-[10px] font-bold rounded-xl transition ${action==='cancel'?'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20':'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20'}`}>
              {ACTION_LABELS[action]}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">📋 My Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage incoming orders from buyers</p></div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Pending Confirm" value={groups.pending.length} icon="🔔" color="amber" subtitle="Needs your action"/>
        <KPICard title="Active Orders" value={groups.active.length} icon="🔄" color="blue"/>
        <KPICard title="Revenue (Oct)" value={`₦${orders.filter(o=>o.paymentStatus==='paid').reduce((s,o)=>s+Number(o.totalAmount),0).toLocaleString()}`} icon="💰" color="green" trendValue="+18%" trend="up"/>
        <KPICard title="Completed" value={groups.completed.filter(o=>o.status==='completed').length} icon="✅" color="teal"/>
      </div>

      <Tabs tabs={[{value:'active',label:`🔄 Active (${groups.active.length})`},{value:'pending',label:`🔔 Pending (${groups.pending.length})`},{value:'completed',label:'✅ Completed'}]} active={tab} onChange={setTab}/>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(tab==='active'?groups.active:tab==='pending'?groups.pending:groups.completed).map(o => <OrderCard key={o._id} order={o}/>)}
      </div>

      {/* ── Order Detail Drawer ── */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Order ${selected?.orderNumber}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Badge color={STATUS_COLOR[selected.status]||'gray'} dot size="sm">{selected.status.replace(/_/g,' ')}</Badge>
              <Badge color={selected.paymentStatus==='paid'?'green':'amber'} size="sm">💳 {selected.paymentStatus}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Buyer',selected.buyer?.name],['Phone',selected.buyer?.phone],['Deliver to',`${selected.deliveryAddress?.city}, ${selected.deliveryAddress?.state}`],['Total',`₦${Number(selected.totalAmount).toLocaleString()}`],['Delivery Fee',`₦${Number(selected.deliveryFee||0).toLocaleString()}`],['Placed',new Date(selected.createdAt).toLocaleString()]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] mb-0.5 uppercase tracking-wider">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>

            <DataCard title="📦 Items">
              {selected.items?.map((item, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-[rgb(var(--c-border))] last:border-0 text-sm">
                  <span className="font-semibold">{item.productName}</span>
                  <span className="text-[rgb(var(--c-muted))]">{item.quantity} {item.unit}</span>
                  <span className="font-extrabold text-green-600">₦{Number(item.totalPrice).toLocaleString()}</span>
                </div>
              ))}
            </DataCard>

            {selected.timeline?.length > 0 && (
              <DataCard title="🕐 Order Timeline">
                <div className="space-y-2">
                  {selected.timeline.map((t,i)=>(
                    <div key={i} className="flex items-center gap-3 text-xs">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${i===selected.timeline.length-1?'bg-blue-500':'bg-[rgb(var(--c-border))]'}`}/>
                      <span className="capitalize font-semibold">{t.status.replace(/_/g,' ')}</span>
                      <span className="text-[rgb(var(--c-muted))]">{new Date(t.updatedAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </DataCard>
            )}

            <div className="flex gap-2 pt-2" onClick={e=>e.stopPropagation()}>
              {FARMER_ACTIONS[selected.status]?.map(action => (
                <Button key={action} variant={action==='cancel'?'danger':'primary'} size="sm" loading={acting} onClick={()=>performAction(selected, action)}>
                  {ACTION_LABELS[action]}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* ── Confirm Order Modal ── */}
      <Modal isOpen={!!confirmNotesModal} onClose={()=>setConfirmNotesModal(null)} title={`Confirm Order ${confirmNotesModal?.orderNumber}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setConfirmNotesModal(null)}>Cancel</Button><Button onClick={confirmOrder} loading={acting}>✅ Confirm Order</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm text-[rgb(var(--c-muted))]">Confirming this order notifies the buyer and initiates the payment flow. Add any notes for the buyer below.</p>
          <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3} placeholder="Optional notes to buyer (e.g. estimated delivery timeline, quality details…)" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 resize-none"/>
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3 text-xs text-green-700 dark:text-green-400">
            <strong>Total:</strong> ₦{Number(confirmNotesModal?.totalAmount||0).toLocaleString()} · <strong>Items:</strong> {confirmNotesModal?.items?.length}
          </div>
        </div>
      </Modal>
    </div>
  );
}
