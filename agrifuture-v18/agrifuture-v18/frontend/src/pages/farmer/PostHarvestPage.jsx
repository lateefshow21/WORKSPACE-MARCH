import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const api = (url, m = 'GET', b) => {
  const t = localStorage.getItem('agri_token');
  return fetch(url, { method: m, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: b ? JSON.stringify(b) : undefined }).then(r => r.json()).catch(() => ({}));
};

const TYPE_COLORS = { warehouse: '#10b981', cold_room: '#3b82f6', drying: '#f59e0b', silo: '#8b5cf6' };
const TYPE_ICONS = { warehouse: '🏚️', cold_room: '❄️', drying: '☀️', silo: '🏛️' };

const DEMO_STORAGE = [
  { _id: 'st1', name: 'Main Barn', type: 'warehouse', capacityKg: 5000, usedKg: 3200, tempC: 'Ambient', humidity: 65, location: 'Karu Farm, Nasarawa', contents: [{ crop: 'Rice FARO 44', qty: 2000, harvestDate: '2024-09-01', shelfLife: '12 months', condition: 'good' }, { crop: 'Dried Chilli', qty: 1200, harvestDate: '2024-09-15', shelfLife: '18 months', condition: 'good' }], alerts: [], lastInspection: '2024-10-01' },
  { _id: 'st2', name: 'Cold Room A', type: 'cold_room', capacityKg: 1000, usedKg: 620, tempC: 8, humidity: 80, location: 'Karu Farm, Nasarawa', contents: [{ crop: 'Irish Potato', qty: 400, harvestDate: '2024-09-25', shelfLife: '3 months', condition: 'good' }, { crop: 'Fresh Pepper', qty: 220, harvestDate: '2024-10-05', shelfLife: '2 weeks', condition: 'good' }], alerts: [{ type: 'humidity', message: 'Humidity at 80% — consider ventilation.', severity: 'warning' }], lastInspection: '2024-10-14' },
  { _id: 'st3', name: 'Drying Yard', type: 'drying', capacityKg: 2000, usedKg: 800, tempC: 'Ambient', humidity: 55, location: 'Field 2', contents: [{ crop: 'Moringa (drying)', qty: 800, harvestDate: '2024-10-10', shelfLife: '24 months post-dry', condition: 'processing' }], alerts: [], lastInspection: '2024-10-15' },
];
const DEMO_LOSSES = [
  { month: 'Aug', crop: 'Irish Potato', lossQty: 80, lossValue: 60000, cause: 'Pest infestation', preventable: false },
  { month: 'Sep', crop: 'Rice FARO 44', lossQty: 45, lossValue: 216000, cause: 'Moisture damage', preventable: true },
  { month: 'Oct', crop: 'Fresh Tomato', lossQty: 120, lossValue: 84000, cause: 'Market delay', preventable: true },
];

export default function PostHarvestPage() {
  const { toast } = useToast();
  const [storage, setStorage] = useState(DEMO_STORAGE);
  const [losses, setLosses] = useState(DEMO_LOSSES);
  const [tab, setTab] = useState('storage');
  const [addModal, setAddModal] = useState(false);
  const [logModal, setLogModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'warehouse', capacityKg: '', location: '', tempC: 'Ambient', humidity: '' });
  const [logForm, setLogForm] = useState({ action: 'add', crop: '', qty: '', notes: '' });

  useEffect(() => {
    api('/api/post-harvest/storage').then(r => { if (r.data?.storage?.length) setStorage(r.data.storage); });
    api('/api/post-harvest/losses').then(r => { if (r.data?.losses?.length) setLosses(r.data.losses); });
  }, []);

  const totalCapacity = storage.reduce((s, st) => s + st.capacityKg, 0);
  const totalUsed = storage.reduce((s, st) => s + st.usedKg, 0);
  const totalAlerts = storage.reduce((s, st) => s + st.alerts.length, 0);
  const totalLossValue = losses.reduce((s, l) => s + l.lossValue, 0);

  const addStorage = async () => {
    if (!form.name || !form.capacityKg || !form.location) return toast.error('Fill required fields');
    setSaving(true);
    const r = await api('/api/post-harvest/storage', 'POST', form);
    setSaving(false);
    const newStore = r.data?.storage || { _id: `st${Date.now()}`, ...form, usedKg: 0, contents: [], alerts: [], lastInspection: new Date().toISOString().split('T')[0] };
    setStorage(p => [...p, newStore]);
    toast.success('✅ Storage facility added!');
    setAddModal(false);
    setForm({ name: '', type: 'warehouse', capacityKg: '', location: '', tempC: 'Ambient', humidity: '' });
  };

  const logInventory = async () => {
    if (!logModal || !logForm.crop || !logForm.qty) return toast.error('Fill all fields');
    setSaving(true);
    await api(`/api/post-harvest/storage/${logModal._id}/log`, 'PATCH', logForm);
    setSaving(false);
    const qty = Number(logForm.qty);
    setStorage(p => p.map(st => {
      if (st._id !== logModal._id) return st;
      const newUsed = logForm.action === 'add' ? st.usedKg + qty : Math.max(0, st.usedKg - qty);
      const contentIdx = st.contents.findIndex(c => c.crop === logForm.crop);
      let contents = [...st.contents];
      if (logForm.action === 'add') {
        if (contentIdx >= 0) contents[contentIdx] = { ...contents[contentIdx], qty: contents[contentIdx].qty + qty };
        else contents.push({ crop: logForm.crop, qty, harvestDate: new Date().toISOString().split('T')[0], shelfLife: '—', condition: 'good' });
      } else {
        if (contentIdx >= 0) { contents[contentIdx] = { ...contents[contentIdx], qty: Math.max(0, contents[contentIdx].qty - qty) }; contents = contents.filter(c => c.qty > 0); }
      }
      return { ...st, usedKg: newUsed, contents };
    }));
    toast.success(`✅ Inventory ${logForm.action === 'add' ? 'added' : 'removed'}!`);
    setLogModal(null);
    setLogForm({ action: 'add', crop: '', qty: '', notes: '' });
  };

  const pieData = storage.map(st => ({ name: st.name, value: st.usedKg, color: TYPE_COLORS[st.type] || '#6b7280' }));

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black">🌽 Post-Harvest Storage</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Manage storage facilities · Track inventory movements · Monitor losses</p>
        </div>
        <Button onClick={() => setAddModal(true)}>+ Add Facility</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Capacity" value={`${totalCapacity.toLocaleString()} kg`} icon="🏚️" color="green" />
        <KPICard title="Currently Stored" value={`${totalUsed.toLocaleString()} kg`} icon="📦" color="blue" subtitle={`${Math.round((totalUsed / totalCapacity) * 100)}% utilization`} />
        <KPICard title="Active Alerts" value={totalAlerts} icon="⚠️" color={totalAlerts > 0 ? 'amber' : 'green'} subtitle={totalAlerts === 0 ? 'All clear' : 'Needs attention'} />
        <KPICard title="Loss This Quarter" value={`₦${(totalLossValue / 1000).toFixed(0)}K`} icon="📉" color="red" subtitle={`${losses.filter(l => l.preventable).length} preventable`} />
      </div>

      {totalAlerts > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-300 rounded-2xl p-4 space-y-2">
          <p className="font-extrabold text-amber-800">⚠️ Storage Alerts Requiring Attention</p>
          {storage.filter(st => st.alerts.length > 0).map(st => st.alerts.map((al, i) => (
            <div key={`${st._id}-${i}`} className="flex items-center gap-3 text-sm">
              <span className="text-lg">{al.severity === 'warning' ? '🟡' : '🔴'}</span>
              <span><strong>{st.name}:</strong> {al.message}</span>
            </div>
          )))}
        </div>
      )}

      <div className="flex gap-1.5">
        {[['storage', '🏚️ Facilities'], ['inventory', '📦 Inventory'], ['losses', '📉 Loss Tracker']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab === v ? 'bg-green-600 text-white' : 'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab === 'storage' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            {storage.map(st => {
              const utilPct = Math.round((st.usedKg / st.capacityKg) * 100);
              return (
                <div key={st._id} onClick={() => setDetailModal(st)} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 cursor-pointer hover:shadow-md transition ${st.alerts.length > 0 ? 'border-amber-200 dark:border-amber-900/40' : 'border-[rgb(var(--c-border))] hover:border-green-300'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl" style={{ backgroundColor: `${TYPE_COLORS[st.type]}20` }}>{TYPE_ICONS[st.type]}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-extrabold">{st.name}</p>
                          <Badge color={st.type === 'cold_room' ? 'blue' : st.type === 'drying' ? 'amber' : 'green'} size="xs">{st.type.replace('_', ' ')}</Badge>
                          {st.alerts.length > 0 && <Badge color="amber" pulse size="xs">⚠️ Alert</Badge>}
                        </div>
                        <p className="text-xs text-[rgb(var(--c-muted))]">📍 {st.location} · Last inspection: {st.lastInspection}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <p className="font-extrabold text-green-600">{st.usedKg.toLocaleString()} kg</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">of {st.capacityKg.toLocaleString()} kg capacity</p>
                    </div>
                  </div>
                  <div className="mb-3">
                    <div className="flex justify-between text-[9px] text-[rgb(var(--c-muted))] mb-1">
                      <span>Utilization</span>
                      <span className={`font-bold ${utilPct > 90 ? 'text-red-600' : utilPct > 70 ? 'text-amber-600' : 'text-green-600'}`}>{utilPct}%</span>
                    </div>
                    <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2.5">
                      <div className={`h-2.5 rounded-full transition-all ${utilPct > 90 ? 'bg-red-500' : utilPct > 70 ? 'bg-amber-500' : 'bg-green-500'}`} style={{ width: `${utilPct}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[rgb(var(--c-muted))] mb-3">
                    <span>🌡️ {st.tempC}{typeof st.tempC === 'number' ? '°C' : ''}</span>
                    <span>💧 {st.humidity}% humidity</span>
                    <span>📦 {st.contents.length} crop(s)</span>
                  </div>
                  <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setLogModal(st)} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700 transition">+ Log Inventory</button>
                    <button onClick={() => setDetailModal(st)} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))] transition">View Details</button>
                  </div>
                </div>
              );
            })}
          </div>
          <DataCard title="📊 Storage Distribution">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>{pieData.map((d, i) => <Cell key={i} fill={d.color} />)}</Pie><Tooltip formatter={v => [`${Number(v).toLocaleString()} kg`, 'Stored']} /></PieChart>
            </ResponsiveContainer>
            <div className="mt-3 space-y-2">
              {storage.map(st => (
                <div key={st._id} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: TYPE_COLORS[st.type] }} />
                  <span className="flex-1 font-medium">{st.name}</span>
                  <span className="font-bold">{st.usedKg.toLocaleString()} kg</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'inventory' && (
        <DataCard title="📦 Current Inventory by Crop">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[rgb(var(--c-border))]">{['Storage', 'Crop', 'Quantity', 'Harvest Date', 'Shelf Life', 'Condition'].map(h => <th key={h} className="text-left py-2 px-3 text-[9px] uppercase text-[rgb(var(--c-muted))] font-bold">{h}</th>)}</tr></thead>
              <tbody>
                {storage.flatMap(st => st.contents.map((c, i) => (
                  <tr key={`${st._id}-${i}`} className="border-b border-[rgb(var(--c-border))] last:border-0 hover:bg-[rgb(var(--c-bg))] transition">
                    <td className="py-2.5 px-3"><div className="flex items-center gap-2"><span>{TYPE_ICONS[st.type]}</span><span className="font-medium text-xs">{st.name}</span></div></td>
                    <td className="py-2.5 px-3 font-extrabold">{c.crop}</td>
                    <td className="py-2.5 px-3 font-bold text-green-600">{c.qty.toLocaleString()} kg</td>
                    <td className="py-2.5 px-3 text-xs text-[rgb(var(--c-muted))]">{c.harvestDate ? new Date(c.harvestDate).toLocaleDateString() : '—'}</td>
                    <td className="py-2.5 px-3 text-xs">{c.shelfLife}</td>
                    <td className="py-2.5 px-3"><Badge color={c.condition === 'good' ? 'green' : c.condition === 'processing' ? 'blue' : 'amber'} size="xs">{c.condition}</Badge></td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </DataCard>
      )}

      {tab === 'losses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📉 Post-Harvest Loss Tracker">
            <div className="space-y-3">
              {losses.map((l, i) => (
                <div key={i} className={`p-3 rounded-xl border-2 ${l.preventable ? 'border-amber-200 dark:border-amber-900/30 bg-amber-50 dark:bg-amber-900/10' : 'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between">
                    <div><p className="font-extrabold">{l.crop}</p><p className="text-xs text-[rgb(var(--c-muted))]">{l.month} · Cause: {l.cause}</p></div>
                    <div className="text-right">
                      <p className="font-extrabold text-red-600">₦{l.lossValue.toLocaleString()}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{l.lossQty} kg lost</p>
                    </div>
                  </div>
                  {l.preventable && <div className="mt-2 text-[10px] text-amber-700 font-bold">💡 Preventable — Review storage protocol</div>}
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-[rgb(var(--c-border))] flex justify-between text-sm font-extrabold">
              <span>Total Loss Value</span><span className="text-red-600">₦{totalLossValue.toLocaleString()}</span>
            </div>
          </DataCard>
          <DataCard title="📊 Loss by Crop">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={losses}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="crop" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={v => `₦${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={v => [`₦${Number(v).toLocaleString()}`, 'Loss Value']} contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                <Bar dataKey="lossValue" fill="#ef4444" radius={[6, 6, 0, 0]} name="Loss Value" />
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {/* Add Facility Modal */}
      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="🏚️ Add Storage Facility" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setAddModal(false)}>Cancel</Button><Button onClick={addStorage} loading={saving}>Add Facility</Button></div>}>
        <div className="space-y-4">
          {[['name', 'Facility Name *', 'text'], ['location', 'Location *', 'text'], ['capacityKg', 'Capacity (kg) *', 'number'], ['humidity', 'Current Humidity (%)', 'number']].map(([k, l, t]) => (
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
              <input type={t} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          ))}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Storage Type *</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">
              {[['warehouse', '🏚️ Warehouse'], ['cold_room', '❄️ Cold Room'], ['drying', '☀️ Drying Area'], ['silo', '🏛️ Silo']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select></div>
        </div>
      </Modal>

      {/* Log Inventory Modal */}
      <Modal isOpen={!!logModal} onClose={() => setLogModal(null)} title={`📦 Log Inventory — ${logModal?.name}`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setLogModal(null)}>Cancel</Button><Button onClick={logInventory} loading={saving}>Log Movement</Button></div>}>
        <div className="space-y-4">
          <div className="flex gap-2">
            {[['add', '📥 Add Stock'], ['remove', '📤 Remove Stock']].map(([v, l]) => (
              <button key={v} onClick={() => setLogForm(f => ({ ...f, action: v }))} className={`flex-1 py-2 text-xs font-bold rounded-xl border-2 transition ${logForm.action === v ? v === 'add' ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700' : 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-700' : 'border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
            ))}
          </div>
          {[['crop', 'Crop Name *', 'text'], ['qty', 'Quantity (kg) *', 'number'], ['notes', 'Notes', 'text']].map(([k, l, t]) => (
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
              <input type={t} value={logForm[k]} onChange={e => setLogForm(f => ({ ...f, [k]: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          ))}
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title={detailModal?.name || ''} size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setDetailModal(null)}>Close</Button><Button onClick={() => { setLogModal(detailModal); setDetailModal(null); }}>+ Log Inventory</Button></div>}>
        {detailModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-xs">
              {[['Type', detailModal.type.replace('_', ' ')], ['Capacity', `${detailModal.capacityKg.toLocaleString()} kg`], ['Used', `${detailModal.usedKg.toLocaleString()} kg`], ['Temperature', `${detailModal.tempC}${typeof detailModal.tempC === 'number' ? '°C' : ''}`], ['Humidity', `${detailModal.humidity}%`], ['Last Inspection', detailModal.lastInspection]].map(([k, v]) => (
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[8px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-extrabold capitalize">{v}</p></div>
              ))}
            </div>
            <DataCard title="📦 Contents">
              <div className="space-y-2">
                {detailModal.contents.map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-[rgb(var(--c-bg))]">
                    <div><p className="font-bold text-sm">{c.crop}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Harvested: {c.harvestDate} · {c.shelfLife}</p></div>
                    <div className="text-right"><p className="font-extrabold text-green-600">{c.qty.toLocaleString()} kg</p><Badge color={c.condition === 'good' ? 'green' : 'blue'} size="xs">{c.condition}</Badge></div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        )}
      </Modal>
    </div>
  );
}
