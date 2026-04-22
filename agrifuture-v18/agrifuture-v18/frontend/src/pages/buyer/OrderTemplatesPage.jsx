import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const api = (url, m = 'GET', b) => { const t = localStorage.getItem('agri_token'); return fetch(url, { method: m, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: b ? JSON.stringify(b) : undefined }).then(r => r.json()).catch(() => ({})); };

const FREQ_COLORS = { monthly: 'green', quarterly: 'blue', 'bi-monthly': 'teal', weekly: 'amber', 'one-off': 'gray' };
const DEMO = [
  { _id: 't1', name: 'Monthly Rice Supply', description: 'Standard monthly rice from Agrifuture', farmerName: 'Agrifuture Farm', items: [{ productName: 'Rice FARO 44', quantity: 40, unit: '50kg bags', pricePerUnit: 4800, totalPrice: 192000 }], estimatedTotal: 220800, frequency: 'monthly', nextScheduled: '2024-11-01', autoOrder: false, usageCount: 8, lastUsed: '2024-10-15' },
  { _id: 't2', name: 'Spice Bundle Q4', description: 'Quarterly spice procurement', farmerName: 'SpiceWorld Supply', items: [{ productName: 'Dried Red Chilli', quantity: 60, unit: 'kg', pricePerUnit: 2400, totalPrice: 144000 }, { productName: 'Scotch Bonnet', quantity: 20, unit: 'kg', pricePerUnit: 950, totalPrice: 19000 }], estimatedTotal: 188000, frequency: 'quarterly', nextScheduled: '2025-01-01', autoOrder: false, usageCount: 3, lastUsed: '2024-10-01' },
  { _id: 't3', name: 'Health Products Line', description: 'Moringa for health manufacturing', farmerName: 'Agrifuture Farm', items: [{ productName: 'Moringa Powder Organic', quantity: 50, unit: 'kg', pricePerUnit: 3800, totalPrice: 190000 }], estimatedTotal: 214750, frequency: 'bi-monthly', nextScheduled: '2024-12-01', autoOrder: true, usageCount: 5, lastUsed: '2024-10-08' },
];

export default function OrderTemplatesPage() {
  const { toast } = useToast();
  const [templates, setTemplates] = useState(DEMO);
  const [createModal, setCreateModal] = useState(false);
  const [executeModal, setExecuteModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', farmerName: '', frequency: 'monthly', nextScheduled: '', autoOrder: false });
  const [items, setItems] = useState([{ productName: '', quantity: '', unit: 'kg', pricePerUnit: '' }]);

  useEffect(() => { api('/api/order-templates').then(r => { if (r.data?.templates?.length) setTemplates(r.data.templates); }); }, []);

  const updateItem = (i, k, v) => setItems(t => t.map((ti, j) => j === i ? { ...ti, [k]: v } : ti));
  const addItem = () => setItems(t => [...t, { productName: '', quantity: '', unit: 'kg', pricePerUnit: '' }]);
  const removeItem = (i) => setItems(t => t.filter((_, j) => j !== i));

  const createTemplate = async () => {
    if (!form.name || !form.farmerName || items.some(i => !i.productName || !i.quantity)) return toast.error('Fill all required fields');
    setSaving(true);
    const itemsWithTotals = items.map(i => ({ ...i, quantity: Number(i.quantity), pricePerUnit: Number(i.pricePerUnit || 0), totalPrice: Number(i.quantity) * Number(i.pricePerUnit || 0) }));
    const subtotal = itemsWithTotals.reduce((s, i) => s + i.totalPrice, 0);
    const r = await api('/api/order-templates', 'POST', { ...form, items: itemsWithTotals, estimatedTotal: Math.round(subtotal * 1.15) });
    setSaving(false);
    const t = r.data?.template || { _id: `t${Date.now()}`, ...form, items: itemsWithTotals, estimatedTotal: Math.round(subtotal * 1.15), usageCount: 0, lastUsed: null };
    setTemplates(p => [t, ...p]);
    toast.success('✅ Template created!');
    setCreateModal(false);
  };

  const executeTemplate = async (template) => {
    setExecuting(true);
    const r = await api(`/api/order-templates/${template._id}/execute`, 'POST', {});
    setExecuting(false);
    if (r.data?.orderNumber) {
      setTemplates(p => p.map(t => t._id === template._id ? { ...t, usageCount: t.usageCount + 1, lastUsed: new Date().toISOString() } : t));
      toast.success(`✅ Order ${r.data.orderNumber} placed from template!`);
    } else {
      toast.error('Order placement failed. Try again.');
    }
    setExecuteModal(null);
  };

  const deleteTemplate = async (id) => {
    await api(`/api/order-templates/${id}`, 'DELETE');
    setTemplates(p => p.filter(t => t._id !== id));
    toast.success('Template deleted');
  };

  const totalTemplateValue = templates.reduce((s, t) => s + t.estimatedTotal, 0);
  const autoOrderCount = templates.filter(t => t.autoOrder).length;

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">📋 Order Templates</h1><p className="text-sm text-[rgb(var(--c-muted))]">Save recurring orders · One-click reorder · Auto-order scheduling</p></div>
        <Button onClick={() => setCreateModal(true)}>+ Create Template</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Templates" value={templates.length} icon="📋" color="blue" />
        <KPICard title="Auto-Order Active" value={autoOrderCount} icon="🔄" color="green" subtitle="Automatic" />
        <KPICard title="Total Reorders" value={templates.reduce((s, t) => s + t.usageCount, 0)} icon="✅" color="teal" />
        <KPICard title="Combined Value" value={`₦${(totalTemplateValue / 1000000).toFixed(2)}M`} icon="💰" color="amber" subtitle="All templates" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {templates.map(t => (
          <div key={t._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-5 hover:shadow-md transition ${t.autoOrder ? 'border-green-200 dark:border-green-900/40' : 'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex gap-2 items-center mb-0.5">
                  <p className="font-extrabold text-lg">{t.name}</p>
                  <Badge color={FREQ_COLORS[t.frequency] || 'gray'} size="xs">{t.frequency}</Badge>
                  {t.autoOrder && <Badge color="green" pulse size="xs">🔄 Auto</Badge>}
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))]">{t.description} · {t.farmerName}</p>
              </div>
              <div className="text-right shrink-0 ml-2"><p className="text-xl font-extrabold text-green-600">₦{Number(t.estimatedTotal).toLocaleString()}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{t.items.length} product(s)</p></div>
            </div>
            <div className="space-y-1 mb-3">
              {t.items.map((item, i) => (
                <div key={i} className="flex justify-between text-xs bg-[rgb(var(--c-bg))] rounded-lg px-3 py-2">
                  <span className="font-medium">{item.productName}</span>
                  <span className="text-[rgb(var(--c-muted))]">{item.quantity} {item.unit}</span>
                  <span className="font-bold text-green-600">₦{Number(item.totalPrice || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs text-[rgb(var(--c-muted))] mb-3">
              <span>📅 Next: {t.nextScheduled ? new Date(t.nextScheduled).toLocaleDateString() : '—'}</span>
              <span>✅ Used {t.usageCount}×</span>
              {t.lastUsed && <span>Last: {new Date(t.lastUsed).toLocaleDateString()}</span>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setExecuteModal(t)} className="flex-1 py-2 text-xs font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition">⚡ Place Order Now</button>
              <button onClick={() => setDetailModal(t)} className="px-3 py-2 text-xs font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))] transition">View</button>
              <button onClick={() => deleteTemplate(t._id)} className="px-3 py-2 text-xs font-bold text-red-500 border border-red-200 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition">🗑️</button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Template Modal */}
      <Modal isOpen={createModal} onClose={() => setCreateModal(false)} title="📋 Create Order Template" size="xl"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setCreateModal(false)}>Cancel</Button><Button onClick={createTemplate} loading={saving}>✅ Create Template</Button></div>}>
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Template Name *</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Farmer / Supplier *</label><input value={form.farmerName} onChange={e => setForm(f => ({ ...f, farmerName: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Frequency</label><select value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{['weekly', 'monthly', 'bi-monthly', 'quarterly', 'one-off'].map(v => <option key={v} value={v}>{v}</option>)}</select></div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Next Order Date</label><input type="date" value={form.nextScheduled} onChange={e => setForm(f => ({ ...f, nextScheduled: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
            <div className="flex items-center gap-2 pt-4"><input type="checkbox" id="auto" checked={form.autoOrder} onChange={e => setForm(f => ({ ...f, autoOrder: e.target.checked }))} className="rounded" /><label htmlFor="auto" className="text-sm font-medium cursor-pointer">🔄 Enable auto-order on schedule</label></div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2"><p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase">Order Items *</p><button onClick={addItem} className="text-xs font-bold text-blue-600 hover:underline">+ Add Item</button></div>
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 items-end">
                  {[['productName', 'Product *'], ['quantity', 'Qty *'], ['unit', 'Unit'], ['pricePerUnit', '₦/unit']].map(([k, l]) => (
                    <div key={k}><label className="block text-[8px] text-[rgb(var(--c-muted))] mb-0.5">{l}</label><input type={k === 'quantity' || k === 'pricePerUnit' ? 'number' : 'text'} value={item[k] || ''} onChange={e => updateItem(i, k, e.target.value)} className="w-full px-2 py-2 text-xs rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
                  ))}
                  <button onClick={() => removeItem(i)} className="py-2 px-2 text-xs text-red-500 border border-red-200 rounded-xl hover:bg-red-50">✕</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Execute Confirmation Modal */}
      <Modal isOpen={!!executeModal} onClose={() => setExecuteModal(null)} title="⚡ Place Order from Template" size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setExecuteModal(null)}>Cancel</Button><Button onClick={() => executeTemplate(executeModal)} loading={executing}>✅ Place Order Now</Button></div>}>
        <div className="space-y-3">
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl p-3">
            <p className="font-bold">{executeModal?.name}</p>
            <p className="text-xs text-[rgb(var(--c-muted))]">{executeModal?.farmerName} · {executeModal?.items?.length} item(s)</p>
          </div>
          <div className="space-y-1">
            {executeModal?.items?.map((item, i) => (<div key={i} className="flex justify-between text-sm"><span>{item.productName} × {item.quantity} {item.unit}</span><span className="font-bold">₦{Number(item.totalPrice || 0).toLocaleString()}</span></div>))}
          </div>
          <div className="flex justify-between text-base font-extrabold pt-2 border-t border-[rgb(var(--c-border))]"><span>Estimated Total</span><span className="text-green-600">₦{Number(executeModal?.estimatedTotal || 0).toLocaleString()}</span></div>
        </div>
      </Modal>
    </div>
  );
}
