import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const api = (url, m = 'GET', b) => { const t = localStorage.getItem('agri_token'); return fetch(url, { method: m, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: b ? JSON.stringify(b) : undefined }).then(r => r.json()).catch(() => ({})); };

const TYPE_META = { organic: { color: 'lime', icon: '🌿', label: 'Organic' }, grade_a: { color: 'green', icon: '✅', label: 'Grade A' }, processing: { color: 'blue', icon: '🏭', label: 'Processing' }, export: { color: 'purple', icon: '🌍', label: 'Export' }, halal: { color: 'teal', icon: '☪️', label: 'Halal' }, gap: { color: 'amber', icon: '🌾', label: 'GAP' } };
const STATUS_COLOR = { active: 'green', pending_renewal: 'amber', pending: 'blue', rejected: 'red', expired: 'red' };
const ISSUERS = ['NASC', 'NQIS', 'SON', 'FIIRO', 'NAFDAC', 'NAQS', 'NESREA', 'Other'];

const DEMO = [
  { _id: 'qc1', certNumber: 'NASC-2024-ORG-001', type: 'organic', issuer: 'NASC', status: 'active', issuedDate: '2024-01-15', expiryDate: '2025-01-14', product: 'All Crops', scope: 'Full Farm', nextInspection: '2025-01-10', daysToExpiry: 91 },
  { _id: 'qc2', certNumber: 'NQIS-2024-GRD-44', type: 'grade_a', issuer: 'NQIS', status: 'active', issuedDate: '2024-06-01', expiryDate: '2025-05-31', product: 'Rice FARO 44', scope: 'Specific Crop', nextInspection: '2025-05-28', daysToExpiry: 228 },
  { _id: 'qc3', certNumber: 'SON-2023-PROC-12', type: 'processing', issuer: 'SON', status: 'pending_renewal', issuedDate: '2023-09-01', expiryDate: '2024-08-31', product: 'Moringa Powder', scope: 'Processing Facility', nextInspection: '2024-08-25', daysToExpiry: -45 },
  { _id: 'qc4', certNumber: 'FIIRO-EXP-2024-07', type: 'export', issuer: 'FIIRO', status: 'active', issuedDate: '2024-07-01', expiryDate: '2025-06-30', product: 'Dried Red Chilli', scope: 'Export Grade', nextInspection: '2025-06-28', daysToExpiry: 257 },
];

export default function QualityCertPage() {
  const { toast } = useToast();
  const [certs, setCerts] = useState(DEMO);
  const [addModal, setAddModal] = useState(false);
  const [renewModal, setRenewModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ type: 'organic', issuer: 'NASC', certNumber: '', product: '', scope: '', issuedDate: '', expiryDate: '', nextInspection: '' });

  useEffect(() => { api('/api/quality-certs').then(r => { if (r.data?.certifications?.length) setCerts(r.data.certifications); }); }, []);

  const addCert = async () => {
    if (!form.certNumber || !form.product || !form.issuedDate || !form.expiryDate) return toast.error('Fill all required fields');
    setSaving(true);
    const r = await api('/api/quality-certs', 'POST', form);
    setSaving(false);
    const c = r.data?.certification || { _id: `qc${Date.now()}`, ...form, status: 'pending', daysToExpiry: Math.round((new Date(form.expiryDate) - new Date()) / 86400000) };
    setCerts(p => [c, ...p]);
    toast.success('✅ Certification added!');
    setAddModal(false);
    setForm({ type: 'organic', issuer: 'NASC', certNumber: '', product: '', scope: '', issuedDate: '', expiryDate: '', nextInspection: '' });
  };

  const renew = async () => {
    setSaving(true);
    await api(`/api/quality-certs/${renewModal._id}/renew`, 'PATCH');
    setSaving(false);
    setCerts(p => p.map(c => c._id === renewModal._id ? { ...c, status: 'pending_renewal' } : c));
    toast.success('Renewal submitted! Inspector will be in touch within 5 business days.');
    setRenewModal(null);
  };

  const expiringSoon = certs.filter(c => c.daysToExpiry >= 0 && c.daysToExpiry < 90);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🏅 Quality Certifications</h1><p className="text-sm text-[rgb(var(--c-muted))]">Organic, Grade A, Export, Processing & more — manage all certs in one place</p></div>
        <Button onClick={() => setAddModal(true)}>+ Add Certification</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Certs" value={certs.filter(c => c.status === 'active').length} icon="✅" color="green" />
        <KPICard title="Expiring ≤90 days" value={expiringSoon.length} icon="⚠️" color="amber" />
        <KPICard title="Pending Renewal" value={certs.filter(c => c.status === 'pending_renewal').length} icon="🔄" color="blue" />
        <KPICard title="Expired" value={certs.filter(c => c.daysToExpiry < 0 && c.status !== 'pending_renewal').length} icon="❌" color="red" subtitle="Action needed" />
      </div>

      {expiringSoon.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-300 rounded-2xl p-4">
          <p className="font-extrabold text-amber-800 mb-2">⚠️ {expiringSoon.length} cert(s) expiring within 90 days</p>
          {expiringSoon.map(c => (
            <div key={c._id} className="flex items-center justify-between flex-wrap gap-2 text-sm py-1 border-t border-amber-200 first:border-0">
              <span className="text-amber-800"><strong>{c.certNumber}</strong> — {c.product} expires in {c.daysToExpiry} days</span>
              <button onClick={() => setRenewModal(c)} className="px-3 py-1 text-[10px] font-bold bg-amber-600 text-white rounded-xl hover:bg-amber-700">🔄 Renew</button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {certs.map(c => {
          const tm = TYPE_META[c.type] || { color: 'gray', icon: '📜', label: c.type };
          const days = c.daysToExpiry ?? Math.round((new Date(c.expiryDate) - new Date()) / 86400000);
          return (
            <div key={c._id} onClick={() => setDetailModal(c)} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 cursor-pointer hover:shadow-md transition ${days < 0 ? 'border-red-200 dark:border-red-900/40' : days < 60 ? 'border-amber-200 dark:border-amber-900/40' : 'border-[rgb(var(--c-border))] hover:border-green-300'}`}>
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-[rgb(var(--c-bg))] shrink-0">{tm.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5"><code className="text-[10px] font-mono font-bold text-green-700">{c.certNumber}</code><Badge color={STATUS_COLOR[c.status] || 'gray'} dot size="xs">{c.status?.replace(/_/g, ' ')}</Badge><Badge color={tm.color} size="xs">{tm.label}</Badge></div>
                  <p className="font-extrabold">{c.product}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">Issued by {c.issuer} · {c.scope}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] mb-3">
                {[['Issued', c.issuedDate ? new Date(c.issuedDate).toLocaleDateString() : '—'], ['Expires', c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : '—'], ['Next Inspection', c.nextInspection ? new Date(c.nextInspection).toLocaleDateString() : '—']].map(([k, v]) => (
                  <div key={k} className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="text-[8px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v}</p></div>
                ))}
              </div>
              {days >= 0 && (
                <div className="mb-3">
                  <div className="flex justify-between text-[9px] mb-1"><span className="text-[rgb(var(--c-muted))]">Time remaining</span><span className={`font-bold ${days < 30 ? 'text-red-600' : days < 60 ? 'text-amber-600' : 'text-green-600'}`}>{days} days</span></div>
                  <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2"><div className={`h-2 rounded-full ${days < 30 ? 'bg-red-500' : days < 60 ? 'bg-amber-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, (days / 365) * 100)}%` }} /></div>
                </div>
              )}
              <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                {(c.status === 'active' && days < 90) || c.status === 'pending_renewal' ? <button onClick={() => setRenewModal(c)} className="px-3 py-1.5 text-[10px] font-bold bg-amber-600 text-white rounded-xl hover:bg-amber-700">🔄 Renew</button> : null}
                <button onClick={() => setDetailModal(c)} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))]">View Details</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="🏅 Add New Certification" size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setAddModal(false)}>Cancel</Button><Button onClick={addCert} loading={saving}>✅ Add Certification</Button></div>}>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Type *</label><select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{Object.entries(TYPE_META).map(([v, { label }]) => <option key={v} value={v}>{label}</option>)}</select></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Issuing Body *</label><select value={form.issuer} onChange={e => setForm(f => ({ ...f, issuer: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{ISSUERS.map(i => <option key={i}>{i}</option>)}</select></div>
          <div className="col-span-2"><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Certificate Number *</label><input value={form.certNumber} onChange={e => setForm(f => ({ ...f, certNumber: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          <div className="col-span-2"><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Product / Scope *</label><input value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          {[['issuedDate', 'Issue Date *'], ['expiryDate', 'Expiry Date *'], ['nextInspection', 'Next Inspection']].map(([k, l]) => (
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">{l}</label><input type="date" value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none" /></div>
          ))}
        </div>
      </Modal>

      {/* Renew Modal */}
      <Modal isOpen={!!renewModal} onClose={() => setRenewModal(null)} title={`🔄 Renew ${renewModal?.certNumber}`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setRenewModal(null)}>Cancel</Button><Button onClick={renew} loading={saving}>Submit Renewal</Button></div>}>
        <div className="space-y-3 text-sm">
          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3"><p className="font-bold">{renewModal?.product} — {renewModal?.issuer}</p><p className="text-xs text-[rgb(var(--c-muted))]">Expires: {renewModal?.expiryDate ? new Date(renewModal.expiryDate).toLocaleDateString() : '—'}</p></div>
          <p>Submitting this request will notify <strong>{renewModal?.issuer}</strong> to schedule an inspection. Renewal typically takes 2–4 weeks.</p>
          <p className="text-xs text-[rgb(var(--c-muted))]">Prepare: previous certificate, farm audit report, and any payment receipt.</p>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title={detailModal?.certNumber || ''} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={() => setDetailModal(null)}>Close</Button></div>}>
        {detailModal && (
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap"><Badge color={STATUS_COLOR[detailModal.status] || 'gray'} dot>{detailModal.status?.replace(/_/g, ' ')}</Badge><Badge color={TYPE_META[detailModal.type]?.color || 'gray'}>{TYPE_META[detailModal.type]?.label}</Badge></div>
            <div className="grid grid-cols-2 gap-3">
              {[['Product', detailModal.product], ['Scope', detailModal.scope], ['Issuing Body', detailModal.issuer], ['Issue Date', detailModal.issuedDate ? new Date(detailModal.issuedDate).toLocaleDateString() : '—'], ['Expiry Date', detailModal.expiryDate ? new Date(detailModal.expiryDate).toLocaleDateString() : '—'], ['Next Inspection', detailModal.nextInspection ? new Date(detailModal.nextInspection).toLocaleDateString() : '—'], ['Days Remaining', (detailModal.daysToExpiry || 0) > 0 ? `${detailModal.daysToExpiry} days` : 'Expired']].map(([k, v]) => (
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v || '—'}</p></div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
