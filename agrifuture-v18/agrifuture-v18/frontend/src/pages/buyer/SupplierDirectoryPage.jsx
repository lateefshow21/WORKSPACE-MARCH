import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const api = (url, m = 'GET', b) => { const t = localStorage.getItem('agri_token'); return fetch(url, { method: m, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: b ? JSON.stringify(b) : undefined }).then(r => r.json()).catch(() => ({})); };

const DEMO_FARMERS = [
  { _id: 'f1', name: 'Emeka Obi', farmerProfile: { farmName: 'Agrifuture Farm', farmLocation: 'Karu, Nasarawa', rating: 4.9, totalOrders: 124, crops: ['grain', 'spice', 'herbs'], verified: true, farmSizeHa: 45, certifications: ['organic', 'grade_a'] }, phone: '0801234001', email: 'emeka@agrifuture.ng', createdAt: '2022-01-01' },
  { _id: 'f2', name: 'Adamu Sule', farmerProfile: { farmName: 'Plateau Veg Farm', farmLocation: 'Jos, Plateau', rating: 4.7, totalOrders: 68, crops: ['vegetable', 'fruit'], verified: true, farmSizeHa: 12, certifications: ['gap'] }, phone: '0802234002', email: 'adamu@plateauveg.ng', createdAt: '2022-06-01' },
  { _id: 'f3', name: 'Chinwe Obiora', farmerProfile: { farmName: 'Benue Bean Farm', farmLocation: 'Makurdi, Benue', rating: 4.5, totalOrders: 42, crops: ['legume', 'grain'], verified: false, farmSizeHa: 28, certifications: [] }, phone: '0803234003', email: 'chinwe@benuefarm.ng', createdAt: '2023-01-01' },
  { _id: 'f4', name: 'Yakubu Lawan', farmerProfile: { farmName: 'Kano Grain Ltd', farmLocation: 'Kano, Kano', rating: 4.8, totalOrders: 96, crops: ['grain', 'oilseed'], verified: true, farmSizeHa: 80, certifications: ['export', 'grade_a'] }, phone: '0804234004', email: 'yakubu@kanograin.ng', createdAt: '2021-08-01' },
  { _id: 'f5', name: 'Adeola Fashola', farmerProfile: { farmName: 'SpiceWorld Supply', farmLocation: 'Ibadan, Oyo', rating: 4.6, totalOrders: 54, crops: ['spice', 'herbs'], verified: true, farmSizeHa: 18, certifications: ['organic'] }, phone: '0805234005', email: 'adeola@spiceworld.ng', createdAt: '2022-09-01' },
];

export default function SupplierDirectoryPage() {
  const { toast } = useToast();
  const [farmers, setFarmers] = useState(DEMO_FARMERS);
  const [search, setSearch] = useState('');
  const [filterVerified, setFilterVerified] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [profileModal, setProfileModal] = useState(null);
  const [enquireModal, setEnquireModal] = useState(null);
  const [quoteModal, setQuoteModal] = useState(null);
  const [enquireForm, setEnquireForm] = useState({ subject: '', message: '' });
  const [quoteForm, setQuoteForm] = useState({ products: '', quantity: '', deliveryDate: '', notes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { api('/api/supplier-directory').then(r => { if (r.data?.farmers?.length) setFarmers(r.data.farmers); }); }, []);

  const filtered = farmers
    .filter(f => !filterVerified || f.farmerProfile?.verified)
    .filter(f => !search || f.farmerProfile?.farmName.toLowerCase().includes(search.toLowerCase()) || f.name.toLowerCase().includes(search.toLowerCase()) || (f.farmerProfile?.farmLocation || '').toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortBy === 'rating' ? (b.farmerProfile?.rating || 0) - (a.farmerProfile?.rating || 0) : (b.farmerProfile?.totalOrders || 0) - (a.farmerProfile?.totalOrders || 0));

  const sendEnquiry = async () => {
    if (!enquireForm.subject || !enquireForm.message) return toast.error('Fill all fields');
    setSaving(true);
    await api(`/api/supplier-directory/${enquireModal._id}/enquire`, 'POST', enquireForm);
    setSaving(false);
    toast.success(`✅ Message sent to ${enquireModal.farmerProfile?.farmName}!`);
    setEnquireModal(null);
    setEnquireForm({ subject: '', message: '' });
  };

  const requestQuote = async () => {
    if (!quoteForm.products || !quoteForm.quantity) return toast.error('Fill all fields');
    setSaving(true);
    await api(`/api/supplier-directory/${quoteModal._id}/request-quote`, 'POST', quoteForm);
    setSaving(false);
    toast.success(`✅ Quote request sent to ${quoteModal.farmerProfile?.farmName}!`);
    setQuoteModal(null);
    setQuoteForm({ products: '', quantity: '', deliveryDate: '', notes: '' });
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🌾 Supplier Directory</h1><p className="text-sm text-[rgb(var(--c-muted))]">Discover verified farmers · Request quotes · Direct messaging</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Farmers" value={farmers.length} icon="👨‍🌾" color="green" />
        <KPICard title="Verified" value={farmers.filter(f => f.farmerProfile?.verified).length} icon="✅" color="teal" />
        <KPICard title="Avg Rating" value={`⭐ ${(farmers.reduce((s, f) => s + (f.farmerProfile?.rating || 0), 0) / farmers.length).toFixed(1)}`} icon="⭐" color="amber" />
        <KPICard title="Certified Organic" value={farmers.filter(f => f.farmerProfile?.certifications?.includes('organic')).length} icon="🌿" color="lime" />
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search farm name, location, crop..." className="flex-1 min-w-48 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none" />
        <button onClick={() => setFilterVerified(f => !f)} className={`px-3 py-2 text-xs font-bold rounded-xl border-2 transition ${filterVerified ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700' : 'border-[rgb(var(--c-border))]'}`}>✅ Verified Only</button>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="px-3 py-2 text-xs font-bold rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none">
          <option value="rating">Sort: Best Rated</option><option value="orders">Sort: Most Orders</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(f => {
          const fp = f.farmerProfile || {};
          return (
            <div key={f._id} className="bg-[rgb(var(--c-surface))] rounded-2xl border-2 border-[rgb(var(--c-border))] hover:border-blue-300 hover:shadow-md p-4 transition cursor-pointer" onClick={() => setProfileModal(f)}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-extrabold text-lg shrink-0">{fp.farmName?.[0] || f.name[0]}</div>
                  <div>
                    <div className="flex items-center gap-2"><p className="font-extrabold">{fp.farmName}</p>{fp.verified && <Badge color="teal" size="xs">✅ Verified</Badge>}</div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">📍 {fp.farmLocation} · {fp.farmSizeHa}ha farm</p>
                  </div>
                </div>
                <div className="text-right shrink-0"><p className="font-extrabold text-amber-500">⭐ {fp.rating}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{fp.totalOrders} orders</p></div>
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {fp.crops?.map(c => <Badge key={c} color="green" size="xs">{c}</Badge>)}
                {fp.certifications?.map(c => <Badge key={c} color="blue" size="xs">🏅 {c.replace('_', ' ')}</Badge>)}
              </div>
              <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                <button onClick={() => setEnquireModal(f)} className="flex-1 py-1.5 text-[10px] font-bold border border-blue-300 text-blue-600 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition">✉️ Message</button>
                <button onClick={() => setQuoteModal(f)} className="flex-1 py-1.5 text-[10px] font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition">📋 Request Quote</button>
                <button onClick={() => setProfileModal(f)} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))] transition">Profile</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Profile Modal */}
      <Modal isOpen={!!profileModal} onClose={() => setProfileModal(null)} title={profileModal?.farmerProfile?.farmName || ''} size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setProfileModal(null)}>Close</Button><Button onClick={() => { setEnquireModal(profileModal); setProfileModal(null); }}>✉️ Message Farmer</Button></div>}>
        {profileModal && (() => { const fp = profileModal.farmerProfile || {}; return (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-extrabold text-2xl">{fp.farmName?.[0]}</div>
              <div><p className="text-xl font-extrabold">{fp.farmName}</p><p className="text-[rgb(var(--c-muted))] text-sm">{profileModal.name} · {fp.farmLocation}</p><div className="flex gap-2 mt-1">{fp.verified && <Badge color="teal" size="xs">✅ Verified Farmer</Badge>}{fp.certifications?.map(c => <Badge key={c} color="blue" size="xs">🏅 {c}</Badge>)}</div></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[['Rating', `⭐ ${fp.rating}`], ['Total Orders', fp.totalOrders], ['Farm Size', `${fp.farmSizeHa} ha`], ['Phone', profileModal.phone], ['Email', profileModal.email], ['Member Since', new Date(profileModal.createdAt).getFullYear()]].map(([k, v]) => (
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold text-xs">{v}</p></div>
              ))}
            </div>
            <div><p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Crops & Produce</p><div className="flex flex-wrap gap-1">{fp.crops?.map(c => <Badge key={c} color="green">{c}</Badge>)}</div></div>
          </div>
        ); })()}
      </Modal>

      {/* Enquire Modal */}
      <Modal isOpen={!!enquireModal} onClose={() => setEnquireModal(null)} title={`✉️ Message ${enquireModal?.farmerProfile?.farmName}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setEnquireModal(null)}>Cancel</Button><Button onClick={sendEnquiry} loading={saving}>Send Message</Button></div>}>
        <div className="space-y-4">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Subject *</label><input value={enquireForm.subject} onChange={e => setEnquireForm(f => ({ ...f, subject: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Message *</label><textarea value={enquireForm.message} onChange={e => setEnquireForm(f => ({ ...f, message: e.target.value }))} rows={4} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none" /></div>
        </div>
      </Modal>

      {/* Quote Modal */}
      <Modal isOpen={!!quoteModal} onClose={() => setQuoteModal(null)} title={`📋 Request Quote — ${quoteModal?.farmerProfile?.farmName}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setQuoteModal(null)}>Cancel</Button><Button onClick={requestQuote} loading={saving}>📋 Send Quote Request</Button></div>}>
        <div className="space-y-4">
          {[['products', 'Products Required *', 'text'], ['quantity', 'Quantity (kg / bags / crates) *', 'text'], ['deliveryDate', 'Required Delivery Date', 'date'], ['notes', 'Additional Notes', 'text']].map(([k, l, t]) => (
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">{l}</label>
              {k === 'notes' ? <textarea value={quoteForm[k]} onChange={e => setQuoteForm(f => ({ ...f, [k]: e.target.value }))} rows={3} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none" /> : <input type={t} value={quoteForm[k]} onChange={e => setQuoteForm(f => ({ ...f, [k]: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" />}
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
