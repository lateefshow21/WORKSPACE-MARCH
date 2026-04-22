import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const api = (url, m = 'GET', b) => { const t = localStorage.getItem('agri_token'); return fetch(url, { method: m, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: b ? JSON.stringify(b) : undefined }).then(r => r.json()).catch(() => ({})); };

const DEMO_ALERTS = [
  { _id: 'pa1', productName: 'Rice FARO 44', targetPrice: 4500, currentPrice: 4800, priceDiff: 300, status: 'watching', notifyEmail: true, notifySMS: false, createdAt: '2024-10-01', note: 'Watch for price drop after harvest season' },
  { _id: 'pa2', productName: 'Soybeans Export Grade', targetPrice: 1000, currentPrice: 1200, priceDiff: 200, status: 'watching', notifyEmail: true, notifySMS: true, createdAt: '2024-10-05', note: '' },
  { _id: 'pa3', productName: 'Moringa Powder Organic', targetPrice: 3500, currentPrice: 3500, priceDiff: 0, status: 'triggered', notifyEmail: true, notifySMS: false, createdAt: '2024-09-20', triggeredAt: '2024-10-14', note: '' },
];
const DEMO_WISHLIST = [
  { _id: 'wl1', productName: 'Rice FARO 44', pricePerUnit: 4800, unit: '50kg bags', farmerName: 'Agrifuture Farm', rating: 4.9, isOrganic: false, availableQty: 120, addedAt: '2024-10-10', notes: 'Monthly staple supply' },
  { _id: 'wl2', productName: 'Moringa Powder Organic', pricePerUnit: 3800, unit: 'kg', farmerName: 'Agrifuture Farm', rating: 4.8, isOrganic: true, availableQty: 60, addedAt: '2024-10-12', notes: 'Health products line' },
  { _id: 'wl3', productName: 'Soybeans Export Grade', pricePerUnit: 1200, unit: 'kg', farmerName: 'Benue Bean Farm', rating: 4.5, isOrganic: false, availableQty: 800, addedAt: '2024-10-14', notes: 'Protein supplement input' },
];

export default function PriceAlertsPage() {
  const { toast } = useToast();
  const [alerts, setAlerts] = useState(DEMO_ALERTS);
  const [wishlist, setWishlist] = useState(DEMO_WISHLIST);
  const [tab, setTab] = useState('alerts');
  const [addAlertModal, setAddAlertModal] = useState(false);
  const [addWishlistModal, setAddWishlistModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alertForm, setAlertForm] = useState({ productName: '', targetPrice: '', notifyEmail: true, notifySMS: false, note: '' });
  const [wishlistForm, setWishlistForm] = useState({ productName: '', farmerName: '', pricePerUnit: '', unit: 'kg', notes: '' });

  useEffect(() => {
    api('/api/price-alerts').then(r => { if (r.data?.alerts?.length) setAlerts(r.data.alerts); });
    api('/api/wishlist').then(r => { if (r.data?.wishlist?.length) setWishlist(r.data.wishlist); });
  }, []);

  const addAlert = async () => {
    if (!alertForm.productName || !alertForm.targetPrice) return toast.error('Fill all required fields');
    setSaving(true);
    await api('/api/price-alerts', 'POST', alertForm);
    setSaving(false);
    setAlerts(p => [{ _id: `pa${Date.now()}`, ...alertForm, status: 'watching', currentPrice: 0, priceDiff: 0, createdAt: new Date().toISOString() }, ...p]);
    toast.success('🔔 Price alert set!');
    setAddAlertModal(false);
    setAlertForm({ productName: '', targetPrice: '', notifyEmail: true, notifySMS: false, note: '' });
  };

  const deleteAlert = async (id) => {
    await api(`/api/price-alerts/${id}`, 'DELETE');
    setAlerts(p => p.filter(a => a._id !== id));
    toast.success('Alert removed');
  };

  const addWishlistItem = async () => {
    if (!wishlistForm.productName || !wishlistForm.farmerName) return toast.error('Fill all required fields');
    setSaving(true);
    await api('/api/wishlist', 'POST', wishlistForm);
    setSaving(false);
    setWishlist(p => [{ _id: `wl${Date.now()}`, ...wishlistForm, rating: 0, isOrganic: false, availableQty: 0, addedAt: new Date().toISOString() }, ...p]);
    toast.success('❤️ Added to wishlist!');
    setAddWishlistModal(false);
    setWishlistForm({ productName: '', farmerName: '', pricePerUnit: '', unit: 'kg', notes: '' });
  };

  const removeWishlist = async (id) => {
    await api(`/api/wishlist/${id}`, 'DELETE');
    setWishlist(p => p.filter(w => w._id !== id));
    toast.success('Removed from wishlist');
  };

  const triggered = alerts.filter(a => a.status === 'triggered');

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🔔 Price Alerts & Wishlist</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track target prices · Save favourite products · Get notified when prices drop</p></div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Alerts" value={alerts.filter(a => a.status === 'watching').length} icon="🔔" color="blue" />
        <KPICard title="Triggered!" value={triggered.length} icon="🎯" color="green" subtitle={triggered.length > 0 ? 'Price target reached!' : 'None yet'} />
        <KPICard title="Wishlist Items" value={wishlist.length} icon="❤️" color="red" />
        <KPICard title="Avg Price Gap" value={`₦${Math.round(alerts.filter(a => a.priceDiff > 0).reduce((s, a) => s + a.priceDiff, 0) / Math.max(1, alerts.filter(a => a.priceDiff > 0).length)).toLocaleString()}`} icon="📉" color="amber" subtitle="Below target" />
      </div>

      {triggered.length > 0 && (
        <div className="bg-green-50 dark:bg-green-900/10 border-2 border-green-400 rounded-2xl p-4">
          <p className="font-extrabold text-green-800 mb-2">🎯 {triggered.length} price target(s) reached!</p>
          {triggered.map(a => (
            <div key={a._id} className="flex items-center justify-between text-sm py-1 border-t border-green-200 first:border-0">
              <span className="text-green-800"><strong>{a.productName}</strong> reached ₦{a.targetPrice.toLocaleString()}</span>
              <button className="px-3 py-1 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">🛒 Order Now</button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-1.5">
        {[['alerts', `🔔 Price Alerts (${alerts.length})`], ['wishlist', `❤️ Wishlist (${wishlist.length})`]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab === v ? 'bg-blue-600 text-white' : 'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
        <div className="ml-auto">
          <button onClick={() => tab === 'alerts' ? setAddAlertModal(true) : setAddWishlistModal(true)} className="px-3 py-1.5 text-xs font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700">+ Add {tab === 'alerts' ? 'Alert' : 'to Wishlist'}</button>
        </div>
      </div>

      {tab === 'alerts' && (
        <div className="space-y-3">
          {alerts.map(a => (
            <div key={a._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 ${a.status === 'triggered' ? 'border-green-300 dark:border-green-900/40' : 'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="flex gap-2 items-center mb-1"><p className="font-extrabold">{a.productName}</p><Badge color={a.status === 'triggered' ? 'green' : 'blue'} dot size="xs">{a.status}</Badge></div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{a.note || 'No note'} · Set {new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <div className="flex gap-4 text-sm">
                    <div><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase">Target</p><p className="font-extrabold text-green-600">₦{Number(a.targetPrice).toLocaleString()}</p></div>
                    <div><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase">Current</p><p className={`font-extrabold ${a.currentPrice > a.targetPrice ? 'text-red-500' : 'text-green-600'}`}>₦{Number(a.currentPrice || 0).toLocaleString()}</p></div>
                    {a.priceDiff > 0 && <div><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase">Gap</p><p className="font-extrabold text-amber-600">-₦{a.priceDiff.toLocaleString()}</p></div>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-3 text-xs">
                <span className={`flex items-center gap-1 ${a.notifyEmail ? 'text-blue-600' : 'text-[rgb(var(--c-muted))]'}`}>📧 Email</span>
                <span className={`flex items-center gap-1 ${a.notifySMS ? 'text-green-600' : 'text-[rgb(var(--c-muted))]'}`}>📱 SMS</span>
                <div className="ml-auto"><button onClick={() => deleteAlert(a._id)} className="text-red-500 text-[10px] font-bold hover:text-red-700">🗑️ Remove</button></div>
              </div>
            </div>
          ))}
          {alerts.length === 0 && <div className="text-center py-12 text-[rgb(var(--c-muted))]"><p className="text-4xl mb-3">🔔</p><p>No alerts set yet.</p></div>}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {wishlist.map(w => (
            <div key={w._id} className="bg-[rgb(var(--c-surface))] rounded-2xl border-2 border-[rgb(var(--c-border))] hover:border-red-300 p-4 transition">
              <div className="flex items-start justify-between mb-2">
                <div><p className="font-extrabold">{w.productName}</p><p className="text-xs text-[rgb(var(--c-muted))]">{w.farmerName} · Added {new Date(w.addedAt).toLocaleDateString()}</p></div>
                <div className="text-right"><p className="font-extrabold text-green-600">₦{Number(w.pricePerUnit).toLocaleString()}/{w.unit}</p>{w.isOrganic && <Badge color="lime" size="xs">🌿 Organic</Badge>}</div>
              </div>
              <p className="text-xs text-[rgb(var(--c-muted))] italic mb-3">{w.notes || 'No notes'}</p>
              <div className="flex gap-2">
                <button className="flex-1 py-1.5 text-[10px] font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700">🛒 Order Now</button>
                <button onClick={() => removeWishlist(w._id)} className="px-3 py-1.5 text-[10px] font-bold border border-red-200 text-red-500 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20">🗑️</button>
              </div>
            </div>
          ))}
          {wishlist.length === 0 && <div className="col-span-2 text-center py-12 text-[rgb(var(--c-muted))]"><p className="text-4xl mb-3">❤️</p><p>Your wishlist is empty.</p></div>}
        </div>
      )}

      {/* Add Alert Modal */}
      <Modal isOpen={addAlertModal} onClose={() => setAddAlertModal(false)} title="🔔 Set Price Alert" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setAddAlertModal(false)}>Cancel</Button><Button onClick={addAlert} loading={saving}>Set Alert</Button></div>}>
        <div className="space-y-4">
          {[['productName', 'Product Name *', 'text'], ['targetPrice', 'Target Price (₦) *', 'number']].map(([k, l, t]) => (
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">{l}</label><input type={t} value={alertForm[k]} onChange={e => setAlertForm(f => ({ ...f, [k]: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          ))}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Note</label><input value={alertForm.note} onChange={e => setAlertForm(f => ({ ...f, note: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          <div className="flex gap-4">
            {[['notifyEmail', '📧 Email notification'], ['notifySMS', '📱 SMS notification']].map(([k, l]) => (
              <label key={k} className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={alertForm[k]} onChange={e => setAlertForm(f => ({ ...f, [k]: e.target.checked }))} className="rounded" /><span className="text-xs font-medium">{l}</span></label>
            ))}
          </div>
        </div>
      </Modal>

      {/* Add Wishlist Modal */}
      <Modal isOpen={addWishlistModal} onClose={() => setAddWishlistModal(false)} title="❤️ Add to Wishlist" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setAddWishlistModal(false)}>Cancel</Button><Button onClick={addWishlistItem} loading={saving}>Add to Wishlist</Button></div>}>
        <div className="space-y-4">
          {[['productName', 'Product Name *', 'text'], ['farmerName', 'Farmer / Farm Name *', 'text'], ['pricePerUnit', 'Current Price (₦)', 'number']].map(([k, l, t]) => (
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">{l}</label><input type={t} value={wishlistForm[k]} onChange={e => setWishlistForm(f => ({ ...f, [k]: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          ))}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Notes</label><textarea value={wishlistForm.notes} onChange={e => setWishlistForm(f => ({ ...f, notes: e.target.value }))} rows={2} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none" /></div>
        </div>
      </Modal>
    </div>
  );
}
