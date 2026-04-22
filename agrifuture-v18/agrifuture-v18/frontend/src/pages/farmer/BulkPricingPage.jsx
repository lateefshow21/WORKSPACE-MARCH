import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const api = (url, m = 'GET', b) => { const t = localStorage.getItem('agri_token'); return fetch(url, { method: m, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: b ? JSON.stringify(b) : undefined }).then(r => r.json()).catch(() => ({})); };

const DEMO_PRODUCTS = [
  { _id: 'p1', name: 'Rice FARO 44 (Milled)', unit: '50kg bags', pricePerUnit: 4800, bulkPricing: [{ minQty: 10, maxQty: 49, pricePerUnit: 4600 }, { minQty: 50, maxQty: 99, pricePerUnit: 4400 }, { minQty: 100, maxQty: null, pricePerUnit: 4200 }], negotiable: false, availableQty: 120 },
  { _id: 'p2', name: 'Dried Red Chilli (Cayenne)', unit: 'kg', pricePerUnit: 2400, bulkPricing: [{ minQty: 50, maxQty: 199, pricePerUnit: 2300 }, { minQty: 200, maxQty: null, pricePerUnit: 2200 }], negotiable: true, availableQty: 280 },
  { _id: 'p3', name: 'Moringa Powder (Organic)', unit: 'kg', pricePerUnit: 3800, bulkPricing: [], negotiable: false, availableQty: 60 },
];
const DEMO_OFFERS = [
  { _id: 'o1', buyer: { name: 'FoodMart PLC', email: 'buy@foodmart.ng' }, product: 'Rice FARO 44', requestedQty: 200, offerPricePerUnit: 4500, listPrice: 4800, discount: 6.25, status: 'pending', message: 'Monthly buyer — can we get volume discount?', createdAt: '2024-10-14T09:00Z' },
  { _id: 'o2', buyer: { name: 'Kano Wholesale' }, product: 'Dried Red Chilli', requestedQty: 500, offerPricePerUnit: 2200, listPrice: 2400, discount: 8.33, status: 'accepted', message: 'Weekly 500kg — long-term contract.', createdAt: '2024-10-12T11:00Z' },
  { _id: 'o3', buyer: { name: 'SpiceWorld Export' }, product: 'Dried Red Chilli', requestedQty: 1000, offerPricePerUnit: 2100, listPrice: 2400, discount: 12.5, status: 'countered', counterPrice: 2250, message: 'Export order — 1 tonne with lab cert.', createdAt: '2024-10-15T08:00Z' },
];

export default function BulkPricingPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [offers, setOffers] = useState(DEMO_OFFERS);
  const [tab, setTab] = useState('tiers');
  const [editModal, setEditModal] = useState(null);
  const [respondModal, setRespondModal] = useState(null);
  const [tiers, setTiers] = useState([]);
  const [responseForm, setResponseForm] = useState({ action: 'accept', counterPrice: '', message: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/api/bulk-pricing/tiers').then(r => { if (r.data?.products?.length) setProducts(r.data.products); });
    api('/api/bulk-pricing/offers').then(r => { if (r.data?.offers?.length) setOffers(r.data.offers); });
  }, []);

  const openEdit = (p) => { setEditModal(p); setTiers(p.bulkPricing?.length ? [...p.bulkPricing.map(t => ({ ...t }))] : [{ minQty: '', maxQty: '', pricePerUnit: '' }]); };
  const addTier = () => setTiers(t => [...t, { minQty: '', maxQty: '', pricePerUnit: '' }]);
  const updateTier = (i, k, v) => setTiers(t => t.map((ti, j) => j === i ? { ...ti, [k]: v } : ti));
  const removeTier = (i) => setTiers(t => t.filter((_, j) => j !== i));

  const saveTiers = async () => {
    setSaving(true);
    const r = await api(`/api/bulk-pricing/tiers/${editModal._id}`, 'PATCH', { tiers, negotiable: editModal.negotiable });
    setSaving(false);
    setProducts(p => p.map(x => x._id === editModal._id ? { ...x, bulkPricing: tiers } : x));
    toast.success('✅ Bulk pricing updated!');
    setEditModal(null);
  };

  const respondOffer = async () => {
    setSaving(true);
    await api(`/api/bulk-pricing/offers/${respondModal._id}/respond`, 'POST', responseForm);
    setSaving(false);
    const st = responseForm.action === 'accept' ? 'accepted' : responseForm.action === 'counter' ? 'countered' : 'rejected';
    setOffers(p => p.map(x => x._id === respondModal._id ? { ...x, status: st, counterPrice: responseForm.counterPrice } : x));
    toast.success(`Offer ${st}!`);
    setRespondModal(null);
  };

  const pending = offers.filter(o => o.status === 'pending');
  const totalPotentialRevenue = pending.reduce((s, o) => s + o.requestedQty * o.offerPricePerUnit, 0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💲 Bulk Pricing & Offers</h1><p className="text-sm text-[rgb(var(--c-muted))]">Set volume tiers · Manage buyer price offers · Attract large orders</p></div>
        {pending.length > 0 && <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-900/10 border border-amber-300 rounded-xl px-4 py-2"><span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse inline-block" /><span className="text-sm font-bold text-amber-700">{pending.length} offer(s) need response</span></div>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Products with Tiers" value={products.filter(p => p.bulkPricing?.length > 0).length} icon="📊" color="green" subtitle={`of ${products.length} products`} />
        <KPICard title="Pending Offers" value={pending.length} icon="💬" color="amber" subtitle="Awaiting your response" />
        <KPICard title="Accepted Offers" value={offers.filter(o => o.status === 'accepted').length} icon="✅" color="teal" />
        <KPICard title="Potential Revenue" value={`₦${(totalPotentialRevenue / 1000).toFixed(0)}K`} icon="💰" color="blue" subtitle="From pending offers" />
      </div>

      <div className="flex gap-1.5">
        {[['tiers', '📊 Pricing Tiers'], ['offers', `💬 Buyer Offers (${pending.length})`]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab === v ? 'bg-green-600 text-white' : 'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab === 'tiers' && (
        <div className="space-y-4">
          {products.map(p => (
            <DataCard key={p._id} title={<div className="flex items-center justify-between w-full">
              <div><span className="font-extrabold">{p.name}</span><span className="ml-2 text-xs text-[rgb(var(--c-muted))]">Base: ₦{p.pricePerUnit.toLocaleString()}/{p.unit}</span></div>
              <div className="flex gap-2 items-center">{p.negotiable && <Badge color="purple" size="xs">💬 Negotiable</Badge>}<button onClick={() => openEdit(p)} className="px-3 py-1 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">Edit Tiers</button></div>
            </div>}>
              {p.bulkPricing?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-[rgb(var(--c-border))]">{['Min Qty', 'Max Qty', 'Price/Unit', 'Discount', 'Min Order Savings'].map(h => <th key={h} className="text-left py-2 px-3 text-[9px] uppercase text-[rgb(var(--c-muted))] font-bold">{h}</th>)}</tr></thead>
                    <tbody>
                      {p.bulkPricing.map((tier, i) => {
                        const disc = Math.round(((p.pricePerUnit - tier.pricePerUnit) / p.pricePerUnit) * 100);
                        return (
                          <tr key={i} className="border-b border-[rgb(var(--c-border))] last:border-0 hover:bg-[rgb(var(--c-bg))] transition">
                            <td className="py-2.5 px-3 font-bold">{tier.minQty} {p.unit}</td>
                            <td className="py-2.5 px-3 text-[rgb(var(--c-muted))]">{tier.maxQty ? `${tier.maxQty} ${p.unit}` : '∞ (Unlimited)'}</td>
                            <td className="py-2.5 px-3 font-extrabold text-green-600">₦{Number(tier.pricePerUnit).toLocaleString()}</td>
                            <td className="py-2.5 px-3"><Badge color={disc > 10 ? 'green' : 'blue'} size="xs">-{disc}%</Badge></td>
                            <td className="py-2.5 px-3 text-amber-600 font-bold">₦{((p.pricePerUnit - tier.pricePerUnit) * tier.minQty).toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (<div className="text-center py-4 text-[rgb(var(--c-muted))] text-sm">No bulk pricing set — <button onClick={() => openEdit(p)} className="text-green-600 underline font-bold">add tiers</button> to attract larger orders.</div>)}
            </DataCard>
          ))}
        </div>
      )}

      {tab === 'offers' && (
        <div className="space-y-4">
          {offers.map(o => (
            <div key={o._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 ${o.status === 'pending' ? 'border-amber-200 dark:border-amber-900/40' : o.status === 'accepted' ? 'border-green-200 dark:border-green-900/40' : 'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex gap-2 mb-1"><Badge color={o.status === 'accepted' ? 'green' : o.status === 'pending' ? 'amber' : o.status === 'rejected' ? 'red' : 'blue'} dot size="xs">{o.status}</Badge><span className="font-extrabold">{o.buyer?.name}</span></div>
                  <p className="text-sm text-[rgb(var(--c-muted))] mb-2 italic">"{o.message}"</p>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                    {[['Product', o.product], ['Qty', `${o.requestedQty} units`], ['Offered', `₦${Number(o.offerPricePerUnit).toLocaleString()}`], ['vs List', `-${o.discount}%`]].map(([k, v]) => (
                      <div key={k} className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="text-[8px] text-[rgb(var(--c-muted))] uppercase">{k}</p><p className="font-extrabold">{v}</p></div>
                    ))}
                  </div>
                  {o.counterPrice && <p className="mt-2 text-xs text-blue-600 font-bold">Your counter: ₦{Number(o.counterPrice).toLocaleString()}/unit</p>}
                </div>
                {o.status === 'pending' && (
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => { setRespondModal(o); setResponseForm({ action: 'accept', counterPrice: '', message: 'Accepted! We will proceed.' }); }} className="px-3 py-2 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">✅ Accept</button>
                    <button onClick={() => { setRespondModal(o); setResponseForm({ action: 'counter', counterPrice: '', message: '' }); }} className="px-3 py-2 text-[10px] font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700">💬 Counter</button>
                    <button onClick={() => { setRespondModal(o); setResponseForm({ action: 'reject', counterPrice: '', message: 'Thank you for your interest.' }); }} className="px-3 py-2 text-[10px] font-bold border border-red-300 text-red-600 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20">❌ Decline</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Tiers Modal */}
      <Modal isOpen={!!editModal} onClose={() => setEditModal(null)} title={`📊 Bulk Tiers: ${editModal?.name}`} size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setEditModal(null)}>Cancel</Button><Button onClick={saveTiers} loading={saving}>💾 Save Tiers</Button></div>}>
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl p-3 text-xs"><p className="font-bold">Base: ₦{Number(editModal?.pricePerUnit || 0).toLocaleString()}/{editModal?.unit} · Tiers override for qualifying quantities</p></div>
          {tiers.map((tier, i) => (
            <div key={i} className="grid grid-cols-4 gap-2 items-end">
              {[['minQty', 'Min Qty *'], ['maxQty', 'Max Qty (blank=∞)'], ['pricePerUnit', `Price/${editModal?.unit} *`]].map(([k, l]) => (
                <div key={k}><label className="block text-[9px] text-[rgb(var(--c-muted))] mb-0.5">{l}</label><input type="number" value={tier[k] || ''} onChange={e => updateTier(i, k, e.target.value)} className="w-full px-2 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
              ))}
              <button onClick={() => removeTier(i)} className="py-2 px-3 text-xs font-bold text-red-500 border border-red-200 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20">✕</button>
            </div>
          ))}
          <button onClick={addTier} className="w-full py-2 text-xs font-bold border-2 border-dashed border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))]">+ Add Tier</button>
        </div>
      </Modal>

      {/* Respond Modal */}
      <Modal isOpen={!!respondModal} onClose={() => setRespondModal(null)} title="💬 Respond to Offer" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setRespondModal(null)}>Cancel</Button><Button onClick={respondOffer} loading={saving}>Send Response</Button></div>}>
        <div className="space-y-4">
          <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-xs"><p className="font-bold">{respondModal?.buyer?.name}</p><p className="text-[rgb(var(--c-muted))]">{respondModal?.product} · {respondModal?.requestedQty} units @ ₦{Number(respondModal?.offerPricePerUnit || 0).toLocaleString()}</p></div>
          <div className="flex gap-2">
            {[['accept', '✅ Accept'], ['counter', '💬 Counter'], ['reject', '❌ Decline']].map(([v, l]) => (
              <button key={v} onClick={() => setResponseForm(f => ({ ...f, action: v }))} className={`flex-1 py-2 text-[10px] font-bold rounded-xl border-2 transition ${responseForm.action === v ? v === 'accept' ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700' : v === 'reject' ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-700' : 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700' : 'border-[rgb(var(--c-border))]'}`}>{l}</button>
            ))}
          </div>
          {responseForm.action === 'counter' && (
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Counter Price (₦/{respondModal?.unit || 'unit'})</label><input type="number" value={responseForm.counterPrice} onChange={e => setResponseForm(f => ({ ...f, counterPrice: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          )}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Message to Buyer</label><textarea value={responseForm.message} onChange={e => setResponseForm(f => ({ ...f, message: e.target.value }))} rows={3} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none" /></div>
        </div>
      </Modal>
    </div>
  );
}
