import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { invoicesApi, paymentsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const STATUS_META = { paid:{color:'green',icon:'✅'}, unpaid:{color:'amber',icon:'⏳'}, overdue:{color:'red',icon:'🚨'}, pending:{color:'amber',icon:'⏳'} };
const MONTHLY_SPEND = [{m:'May',v:712000},{m:'Jun',v:980000},{m:'Jul',v:856000},{m:'Aug',v:1340000},{m:'Sep',v:1248000},{m:'Oct',v:1650000}];
const DEMO = [
  { invoiceNumber:'INV-ORD-002411', orderNumber:'ORD-002411', farmer:{name:'Agrifuture Farm',email:'farm@agri.ng',phone:'0801234'}, items:[{productName:'Dried Red Chilli',quantity:120,unit:'kg',pricePerUnit:2400,totalPrice:288000}], subtotal:288000, deliveryFee:12000, taxRate:0.075, taxAmount:21600, totalAmount:300000, status:'paid', paymentMethod:'bank_transfer', issuedAt:'2023-10-14', dueDate:'2023-10-28', paidAt:'2023-10-14T14:00Z' },
  { invoiceNumber:'INV-ORD-002408', orderNumber:'ORD-002408', farmer:{name:'Plateau Veg Farm',email:'veg@plateau.ng'}, items:[{productName:'Cabbage (Fresh)',quantity:50,unit:'crate',pricePerUnit:1800,totalPrice:90000}], subtotal:90000, deliveryFee:4500, taxRate:0.075, taxAmount:6750, totalAmount:94500, status:'paid', paymentMethod:'paystack', issuedAt:'2023-10-10', dueDate:'2023-10-24', paidAt:'2023-10-10T10:00Z' },
  { invoiceNumber:'INV-ORD-002412', orderNumber:'ORD-002412', farmer:{name:'Agrifuture Farm',email:'farm@agri.ng'}, items:[{productName:'Rice FARO 44 (Milled)',quantity:40,unit:'50kg bags',pricePerUnit:4800,totalPrice:192000}], subtotal:192000, deliveryFee:8500, taxRate:0.075, taxAmount:14400, totalAmount:200500, status:'unpaid', paymentMethod:null, issuedAt:'2023-10-15', dueDate:'2023-10-29', paidAt:null },
  { invoiceNumber:'INV-ORD-002405', orderNumber:'ORD-002405', farmer:{name:'Agrifuture Farm',email:'farm@agri.ng'}, items:[{productName:'Rice FARO 44',quantity:80,unit:'50kg bags',pricePerUnit:4800,totalPrice:384000},{productName:'Dried Red Chilli',quantity:60,unit:'kg',pricePerUnit:2400,totalPrice:144000}], subtotal:528000, deliveryFee:22000, taxRate:0.075, taxAmount:39600, totalAmount:550000, status:'paid', paymentMethod:'bank_transfer', issuedAt:'2023-10-12', dueDate:'2023-10-26', paidAt:'2023-10-12T16:00Z' },
];

export default function BuyerInvoicesPage() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState(DEMO);
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    invoicesApi.list().then(r => { if (r.data?.data?.invoices?.length) setInvoices(r.data.data.invoices); });
  }, []);

  const totalPaid   = invoices.filter(i=>i.status==='paid').reduce((s,i)=>s+Number(i.totalAmount),0);
  const totalUnpaid = invoices.filter(i=>['unpaid','pending'].includes(i.status)).reduce((s,i)=>s+Number(i.totalAmount),0);

  const filtered = invoices.filter(inv => {
    const mt = tab==='all' || inv.status===tab;
    const ms = !search || inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) || inv.orderNumber?.toLowerCase().includes(search.toLowerCase()) || inv.farmer?.name.toLowerCase().includes(search.toLowerCase());
    return mt && ms;
  });

  const printInvoice = (inv) => {
    const pw = window.open('', '_blank');
    const rows = inv.items.map(it => `<tr><td>${it.productName}</td><td>${it.quantity} ${it.unit}</td><td>₦${Number(it.pricePerUnit).toLocaleString()}</td><td style="font-weight:700">₦${Number(it.totalPrice).toLocaleString()}</td></tr>`).join('');
    pw.document.write(`<!DOCTYPE html><html><head><title>${inv.invoiceNumber}</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:sans-serif;padding:40px;max-width:680px;margin:0 auto;color:#111}
.logo{font-size:22px;font-weight:900;color:#10b981;margin-bottom:4px}.meta{color:#666;font-size:11px;margin-bottom:24px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px}.box{background:#f9fafb;border-radius:8px;padding:12px}
.box label{font-size:9px;text-transform:uppercase;letter-spacing:.05em;color:#666;display:block;margin-bottom:2px}
.box p{font-size:13px;font-weight:700}table{width:100%;border-collapse:collapse;margin:16px 0}
th{background:#f3f4f6;padding:9px;text-align:left;font-size:10px;text-transform:uppercase;border-bottom:2px solid #e5e7eb}
td{padding:9px;font-size:12px;border-bottom:1px solid #f3f4f6}
.total-row{display:flex;justify-content:space-between;padding:7px 0;font-size:13px;border-bottom:1px solid #e5e7eb}
.grand{font-size:18px;font-weight:900;color:#10b981;padding-top:10px;border-top:2px solid #10b981}
.badge{display:inline-block;padding:3px 12px;border-radius:20px;font-size:10px;font-weight:700;
background:${inv.status==='paid'?'#d1fae5':'#fef3c7'};color:${inv.status==='paid'?'#065f46':'#92400e'}}</style></head>
<body>
<div class="logo">🌾 Agrifuture</div>
<div class="meta">v15.0 Apex Platform · Tax Invoice</div>
<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px">
  <div><h2 style="font-size:20px;font-weight:900">${inv.invoiceNumber}</h2><p style="color:#666;font-size:11px">Order: ${inv.orderNumber} · Issued: ${inv.issuedAt} · Due: ${inv.dueDate}</p></div>
  <div><span class="badge">${inv.status.toUpperCase()}</span></div>
</div>
<div class="grid">
  <div class="box"><label>From (Farmer)</label><p>${inv.farmer?.name}</p><p style="font-size:11px;color:#666">${inv.farmer?.email||''}</p></div>
  <div class="box"><label>Bill To (Buyer)</label><p>FoodMart PLC</p></div>
</div>
<table><thead><tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>
<div style="max-width:280px;margin-left:auto">
  <div class="total-row"><span>Subtotal</span><span>₦${Number(inv.subtotal).toLocaleString()}</span></div>
  <div class="total-row"><span>Delivery Fee</span><span>₦${Number(inv.deliveryFee||0).toLocaleString()}</span></div>
  <div class="total-row"><span>VAT (7.5%)</span><span>₦${Number(inv.taxAmount||0).toLocaleString()}</span></div>
  <div class="total-row grand"><span>Total Due</span><span>₦${Number(inv.totalAmount).toLocaleString()}</span></div>
</div>
${inv.status==='paid'?`<p style="margin-top:20px;font-size:11px;color:#10b981">✅ PAID via ${inv.paymentMethod?.replace(/_/g,' ')||'—'} on ${inv.paidAt?new Date(inv.paidAt).toLocaleDateString():'—'}</p>`:''}
</body></html>`);
    pw.document.close(); setTimeout(()=>pw.print(),400);
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🧾 Invoices</h1><p className="text-sm text-[rgb(var(--c-muted))]">View and print all purchase invoices · VAT included</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Invoices" value={invoices.length} icon="🧾" color="blue"/>
        <KPICard title="Total Paid" value={`₦${(totalPaid/1000000).toFixed(1)}M`} icon="✅" color="green"/>
        <KPICard title="Unpaid" value={`₦${totalUnpaid.toLocaleString()}`} icon="⏳" color="amber" subtitle="Action needed"/>
        <KPICard title="This Month" value={`₦${(1650000/1000).toFixed(0)}K`} icon="📅" color="teal"/>
      </div>

      <DataCard title="📊 Monthly Spend">
        <ResponsiveContainer width="100%" height={100}>
          <BarChart data={MONTHLY_SPEND}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
            <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
            <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Spend']} contentStyle={{borderRadius:'10px',fontSize:'11px'}}/>
            <Bar dataKey="v" fill="#3b82f6" radius={[5,5,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </DataCard>

      <div className="flex gap-3 flex-wrap items-center">
        <div className="flex gap-1.5">
          {[['all','All'],['paid','✅ Paid'],['unpaid','⏳ Unpaid'],['overdue','🚨 Overdue']].map(([v,l])=>(
            <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-blue-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
          ))}
        </div>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search invoice, order, or farm…" className="flex-1 min-w-40 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none"/>
      </div>

      <div className="space-y-3">
        {filtered.map(inv=>{
          const sm = STATUS_META[inv.status]||STATUS_META.pending;
          const isOverdue = !inv.paidAt && new Date(inv.dueDate) < new Date();
          return (
          <div key={inv.invoiceNumber} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 hover:shadow-md transition-all cursor-pointer ${isOverdue?'border-red-200 dark:border-red-900/30':inv.status==='unpaid'?'border-amber-200 dark:border-amber-900/30':'border-[rgb(var(--c-border))]'}`} onClick={()=>setSelected(inv)}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <code className="text-[11px] font-mono font-bold text-blue-600">{inv.invoiceNumber}</code>
                  <Badge color={sm.color} dot size="xs">{sm.icon} {inv.status}</Badge>
                  {isOverdue&&<Badge color="red" pulse size="xs">🚨 OVERDUE</Badge>}
                </div>
                <p className="font-extrabold">{inv.farmer?.name}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">Order: {inv.orderNumber} · Issued: {inv.issuedAt} · Due: {inv.dueDate}</p>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p className="text-xl font-extrabold text-green-600">₦{Number(inv.totalAmount).toLocaleString()}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{inv.items?.length} item(s)</p>
                {inv.paidAt&&<p className="text-[9px] text-green-600">Paid {new Date(inv.paidAt).toLocaleDateString()}</p>}
              </div>
            </div>
            <div className="text-[10px] text-[rgb(var(--c-muted))] mb-3">
              {inv.items?.map(i=>`${i.productName} ×${i.quantity} ${i.unit}`).join(' · ')}
            </div>
            <div className="flex gap-2" onClick={e=>e.stopPropagation()}>
              <button onClick={()=>printInvoice(inv)} className="px-4 py-1.5 text-[10px] font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 rounded-xl transition">🖨️ Print / PDF</button>
              {inv.status==='unpaid'&&<button className="px-4 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700 transition">💳 Pay Now</button>}
            </div>
          </div>
          );
        })}
        {filtered.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><p className="text-5xl mb-3">🧾</p><p>No invoices found.</p></div>}
      </div>

      {/* Invoice Detail Modal */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={selected?.invoiceNumber||''} size="xl"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setSelected(null)}>Close</Button>{selected&&<Button onClick={()=>printInvoice(selected)}>🖨️ Print / Download PDF</Button>}</div>}>
        {selected&&(
          <div className="space-y-5">
            <div className="flex justify-between items-start flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge color={STATUS_META[selected.status]?.color||'gray'} dot>{STATUS_META[selected.status]?.icon} {selected.status}</Badge>
                </div>
                <p className="text-sm text-[rgb(var(--c-muted))]">Order: {selected.orderNumber}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">Issued: {selected.issuedAt} · Due: {selected.dueDate}</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-extrabold text-green-600">₦{Number(selected.totalAmount).toLocaleString()}</p>
                {selected.paidAt&&<p className="text-xs text-green-600">✅ Paid {new Date(selected.paidAt).toLocaleDateString()} via {selected.paymentMethod?.replace(/_/g,' ')}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-1">From (Farmer)</p><p className="font-extrabold">{selected.farmer?.name}</p><p className="text-xs text-[rgb(var(--c-muted))]">{selected.farmer?.email}</p></div>
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-1">Bill To (Buyer)</p><p className="font-extrabold">FoodMart PLC</p><p className="text-xs text-[rgb(var(--c-muted))]">procurement@foodmart.ng</p></div>
            </div>
            <DataCard title="📦 Line Items">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[rgb(var(--c-border))]">{['Product','Qty','Unit Price','Total'].map(h=><th key={h} className="text-left py-2 px-2 text-[9px] uppercase text-[rgb(var(--c-muted))] font-bold">{h}</th>)}</tr></thead>
                  <tbody>
                    {selected.items?.map((it,i)=>(
                      <tr key={i} className="border-b border-[rgb(var(--c-border))] last:border-0">
                        <td className="py-2.5 px-2 font-semibold">{it.productName}</td>
                        <td className="py-2.5 px-2">{it.quantity} {it.unit}</td>
                        <td className="py-2.5 px-2">₦{Number(it.pricePerUnit).toLocaleString()}</td>
                        <td className="py-2.5 px-2 font-extrabold text-green-600">₦{Number(it.totalPrice).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 pt-3 border-t border-[rgb(var(--c-border))] space-y-1.5 text-sm max-w-xs ml-auto">
                {[['Subtotal',`₦${Number(selected.subtotal).toLocaleString()}`],['Delivery Fee',`₦${Number(selected.deliveryFee||0).toLocaleString()}`],['VAT (7.5%)',`₦${Number(selected.taxAmount||0).toLocaleString()}`]].map(([k,v])=>(
                  <div key={k} className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">{k}</span><span>{v}</span></div>
                ))}
                <div className="flex justify-between text-lg font-extrabold border-t border-[rgb(var(--c-border))] pt-2">
                  <span>Total</span><span className="text-green-600">₦{Number(selected.totalAmount).toLocaleString()}</span>
                </div>
              </div>
            </DataCard>
          </div>
        )}
      </Modal>
    </div>
  );
}
