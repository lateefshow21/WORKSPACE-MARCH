import { useState, useEffect } from 'react';
import { ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const SC = { pending:'amber', confirmed:'blue', payment_pending:'orange', paid:'teal', preparing:'indigo', ready_for_pickup:'purple', picked_up:'cyan', in_transit:'indigo', delivered:'green', completed:'green', cancelled:'red', disputed:'red' };
const DEMO = [
  { _id:'o1', orderNumber:'ORD-002412', status:'confirmed', paymentStatus:'unpaid', buyer:{name:'FoodMart PLC',role:'buyer'}, farmer:{name:'Agrifuture Farm',role:'farmer'}, items:[{productName:'Rice FARO 44',quantity:40,unit:'50kg bags',totalPrice:192000}], totalAmount:200500, createdAt:'2023-10-15T10:22:00Z' },
  { _id:'o2', orderNumber:'ORD-002411', status:'in_transit', paymentStatus:'paid', buyer:{name:'FoodMart PLC',role:'buyer'}, farmer:{name:'Agrifuture Farm',role:'farmer'}, items:[{productName:'Dried Red Chilli',quantity:120,unit:'kg',totalPrice:288000}], totalAmount:300000, createdAt:'2023-10-14T09:00:00Z' },
  { _id:'o3', orderNumber:'ORD-002408', status:'completed', paymentStatus:'paid', buyer:{name:"Mama's Kitchen",role:'buyer'}, farmer:{name:'Plateau Veg Farm',role:'farmer'}, items:[{productName:'Cabbage',quantity:50,unit:'crate',totalPrice:90000}], totalAmount:94500, createdAt:'2023-10-10T08:00:00Z' },
  { _id:'o4', orderNumber:'ORD-002405', status:'preparing', paymentStatus:'paid', buyer:{name:'Kano Wholesale Ltd',role:'buyer'}, farmer:{name:'Agrifuture Farm',role:'farmer'}, items:[{productName:'Rice + Chilli bulk',quantity:140,unit:'mixed',totalPrice:528000}], totalAmount:550000, createdAt:'2023-10-12T14:00:00Z' },
];

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState(DEMO);
  const [tab, setTab] = useState('active');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    ordersApi.adminAll().then(r => { if (r.data?.data?.orders?.length) setOrders(r.data.data.orders); });
  }, []);

  const active = orders.filter(o => !['completed','cancelled','disputed'].includes(o.status));

  const forceStatus = async (order, status) => {
    const res = await ordersApi.updateStatus(order._id, status, 'Admin override');
    if (res.error) return toast.error(res.error);
    toast.success(`Order ${order.orderNumber} → ${status}`);
    setOrders(p => p.map(o => o._id === order._id ? { ...o, status } : o));
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📋 All Orders</h1><p className="text-sm text-[rgb(var(--c-muted))]">Monitor and manage all platform orders across all roles</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Orders" value={active.length} icon="🔄" color="blue"/>
        <KPICard title="Total GMV" value={`₦${orders.filter(o=>o.paymentStatus==='paid').reduce((s,o)=>s+Number(o.totalAmount),0).toLocaleString()}`} icon="💰" color="green"/>
        <KPICard title="Completed" value={orders.filter(o=>o.status==='completed').length} icon="✅" color="teal"/>
        <KPICard title="Cancelled" value={orders.filter(o=>o.status==='cancelled').length} icon="❌" color="red"/>
      </div>
      <div className="flex gap-1.5">
        {['active','all','completed','cancelled'].map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`px-3 py-1.5 text-xs font-bold rounded-xl capitalize transition ${tab===t?'bg-purple-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{t}</button>
        ))}
      </div>
      <DataCard>
        <div className="space-y-2">
          {(tab==='active'?active:tab==='completed'?orders.filter(o=>o.status==='completed'):tab==='cancelled'?orders.filter(o=>o.status==='cancelled'):orders).map(o => (
            <div key={o._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))] cursor-pointer" onClick={()=>setSelected(o)}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <code className="text-[10px] font-mono font-bold text-blue-600">{o.orderNumber}</code>
                  <Badge color={SC[o.status]||'gray'} dot size="xs">{o.status.replace(/_/g,' ')}</Badge>
                  <Badge color={o.paymentStatus==='paid'?'green':'amber'} size="xs">{o.paymentStatus}</Badge>
                </div>
                <p className="text-sm"><strong>{o.buyer?.name}</strong> <span className="text-[rgb(var(--c-muted))]">from</span> <strong>{o.farmer?.name}</strong></p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">{o.items?.map(i=>i.productName).join(', ')} · {new Date(o.createdAt).toLocaleDateString()}</p>
              </div>
              <p className="font-extrabold text-green-600 shrink-0">₦{Number(o.totalAmount).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </DataCard>

      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`Order ${selected?.orderNumber}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Badge color={SC[selected.status]||'gray'} dot size="sm">{selected.status.replace(/_/g,' ')}</Badge>
              <Badge color={selected.paymentStatus==='paid'?'green':'amber'} size="sm">💳 {selected.paymentStatus}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Buyer',selected.buyer?.name],['Farmer',selected.farmer?.name],['Total',`₦${Number(selected.totalAmount).toLocaleString()}`],['Created',new Date(selected.createdAt).toLocaleString()]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v}</p></div>
              ))}
            </div>
            <div>
              <p className="text-xs font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">Admin Override Status</p>
              <div className="flex gap-2 flex-wrap">
                {['confirmed','paid','preparing','completed','cancelled'].map(s=>(
                  <button key={s} onClick={()=>forceStatus(selected,s)} className={`px-3 py-1.5 text-[10px] font-bold rounded-xl capitalize transition border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] ${selected.status===s?'bg-purple-100 border-purple-300 text-purple-700 dark:bg-purple-900/20':''}`}>{s}</button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
