import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const api = (url,m='GET',b) => { const t=localStorage.getItem('agri_token'); return fetch(url,{method:m,headers:{'Content-Type':'application/json',Authorization:`Bearer ${t}`},body:b?JSON.stringify(b):undefined}).then(r=>r.json()).catch(()=>({})); };

const CHANNEL_COLORS = { email:'blue', sms:'green', push:'purple', in_app:'teal' };
const CHANNEL_ICONS = { email:'📧', sms:'📱', push:'🔔', in_app:'🔵' };
const DEMO = [
  { _id:'b1', title:'Platform Maintenance — Oct 20', message:'Scheduled maintenance Oct 20, 2-6AM WAT. Platform unavailable during this window.', targetRoles:['farmer','buyer','transporter'], channel:'email', status:'sent', sentAt:'2024-10-15T09:00Z', recipients:2419, openRate:68, createdBy:'Admin Charles' },
  { _id:'b2', title:'New Feature: Price Negotiation', message:'Buyers can now negotiate prices! Look for the 💬 button on product listings.', targetRoles:['buyer'], channel:'email', status:'sent', sentAt:'2024-10-01T10:00Z', recipients:842, openRate:72, createdBy:'Admin Charles' },
  { _id:'b3', title:'Q4 Transport Rate Notice', message:'Due to fuel price increases, transport rates have been adjusted. New minimum bid floor: ₦15,000.', targetRoles:['transporter'], channel:'sms', status:'sent', sentAt:'2024-09-28T14:00Z', recipients:317, openRate:91, createdBy:'System' },
  { _id:'b4', title:'Harvest Season: Stock Up Your Listings', message:'Update your product listings and stock levels to capture maximum Q4 sales. Add photos and ensure quantities are current.', targetRoles:['farmer'], channel:'push', status:'draft', sentAt:null, recipients:0, openRate:0, createdBy:'Admin Charles' },
];

export default function NotificationCenterPage() {
  const { toast } = useToast();
  const [broadcasts, setBroadcasts] = useState(DEMO);
  const [tab, setTab] = useState('broadcasts');
  const [composeModal, setComposeModal] = useState(false);
  const [previewModal, setPreviewModal] = useState(null);
  const [sending, setSending] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title:'', message:'', channel:'email', targetRoles:['farmer','buyer','transporter'] });

  useEffect(() => { api('/api/notification-center').then(r=>{ if(r.data?.broadcasts?.length) setBroadcasts(r.data.broadcasts); }); }, []);

  const compose = async () => {
    if (!form.title||!form.message||!form.targetRoles.length) return toast.error('Fill all fields');
    setSaving(true);
    const r = await api('/api/notification-center','POST',form);
    setSaving(false);
    const b = r.data?.broadcast||{ _id:`b${Date.now()}`, ...form, status:'draft', sentAt:null, recipients:0, openRate:0, createdBy:'Admin (You)', createdAt:new Date() };
    setBroadcasts(p=>[b,...p]);
    toast.success('✅ Draft saved!');
    setComposeModal(false);
    setForm({ title:'', message:'', channel:'email', targetRoles:['farmer','buyer','transporter'] });
  };

  const send = async (broadcast) => {
    setSending(broadcast._id);
    const r = await api(`/api/notification-center/${broadcast._id}/send`,'POST',{ targetRoles:broadcast.targetRoles });
    setSending(null);
    const est = r.data?.estimatedRecipients || broadcast.targetRoles.reduce((s,role)=>s+(role==='farmer'?1248:role==='buyer'?842:317),0);
    setBroadcasts(p=>p.map(x=>x._id===broadcast._id?{...x,status:'sent',sentAt:new Date().toISOString(),recipients:est}:x));
    toast.success(`✅ Sent to ~${est.toLocaleString()} users!`);
  };

  const deleteBroadcast = async (id) => {
    await api(`/api/notification-center/${id}`,'DELETE');
    setBroadcasts(p=>p.filter(x=>x._id!==id));
    toast.success('Broadcast deleted');
  };

  const toggleRole = (role) => setForm(f=>({ ...f, targetRoles: f.targetRoles.includes(role)?f.targetRoles.filter(r=>r!==role):[...f.targetRoles,role] }));

  const totalReached = broadcasts.filter(b=>b.status==='sent').reduce((s,b)=>s+b.recipients,0);
  const avgOpenRate = broadcasts.filter(b=>b.status==='sent'&&b.openRate>0).reduce((s,b,_,arr)=>s+b.openRate/arr.length,0).toFixed(0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">📢 Notification Center</h1><p className="text-sm text-[rgb(var(--c-muted))]">Broadcast messages · Email, SMS & push · Manage drafts & campaigns</p></div>
        <Button onClick={()=>setComposeModal(true)}>✍️ Compose Broadcast</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Broadcasts Sent" value={broadcasts.filter(b=>b.status==='sent').length} icon="📤" color="blue"/>
        <KPICard title="Draft Queue" value={broadcasts.filter(b=>b.status==='draft').length} icon="📝" color="amber"/>
        <KPICard title="Total Reached" value={totalReached.toLocaleString()} icon="👥" color="green"/>
        <KPICard title="Avg Open Rate" value={`${avgOpenRate}%`} icon="👁️" color="teal"/>
      </div>

      <div className="flex gap-1.5">
        {[['broadcasts','📢 All Broadcasts'],['drafts','📝 Drafts']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-indigo-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      <div className="space-y-4">
        {broadcasts.filter(b=>tab==='drafts'?b.status==='draft':true).map(b=>(
          <div key={b._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 ${b.status==='draft'?'border-amber-200 dark:border-amber-900/40':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex gap-2 items-center mb-1 flex-wrap">
                  <p className="font-extrabold">{b.title}</p>
                  <Badge color={CHANNEL_COLORS[b.channel]||'gray'} size="xs">{CHANNEL_ICONS[b.channel]} {b.channel}</Badge>
                  <Badge color={b.status==='sent'?'green':'amber'} dot size="xs">{b.status}</Badge>
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-2 line-clamp-2">{b.message}</p>
                <div className="flex gap-2 flex-wrap">
                  {b.targetRoles.map(r=><Badge key={r} color={r==='farmer'?'green':r==='buyer'?'blue':'amber'} size="xs">{r}</Badge>)}
                </div>
                {b.status==='sent'&&(
                  <div className="flex gap-4 mt-2 text-xs">
                    <span className="text-[rgb(var(--c-muted))]">📅 {new Date(b.sentAt).toLocaleDateString()}</span>
                    <span className="font-bold text-green-600">👥 {b.recipients.toLocaleString()} reached</span>
                    {b.openRate>0&&<span className="font-bold text-blue-600">👁️ {b.openRate}% opened</span>}
                    <span className="text-[rgb(var(--c-muted))]">By: {b.createdBy}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={()=>setPreviewModal(b)} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))]">👁️ Preview</button>
                {b.status==='draft'&&<button onClick={()=>send(b)} disabled={sending===b._id} className="px-3 py-1.5 text-[10px] font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-60">{sending===b._id?'Sending…':'📤 Send'}</button>}
                <button onClick={()=>deleteBroadcast(b._id)} className="px-3 py-1.5 text-[10px] font-bold text-red-500 border border-red-200 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20">🗑️</button>
              </div>
            </div>
          </div>
        ))}
        {broadcasts.filter(b=>tab==='drafts'?b.status==='draft':true).length===0&&(
          <div className="text-center py-12 text-[rgb(var(--c-muted))]"><p className="text-4xl mb-3">📢</p><p>No {tab==='drafts'?'draft':'broadcast'}s yet.</p></div>
        )}
      </div>

      {/* Compose Modal */}
      <Modal isOpen={composeModal} onClose={()=>setComposeModal(false)} title="✍️ Compose Broadcast" size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setComposeModal(false)}>Cancel</Button><Button onClick={compose} loading={saving}>💾 Save as Draft</Button></div>}>
        <div className="space-y-4">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Subject / Title *</label><input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Message Body *</label><textarea value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))} rows={5} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Channel *</label><select value={form.channel} onChange={e=>setForm(f=>({...f,channel:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{['email','sms','push','in_app'].map(c=><option key={c} value={c}>{CHANNEL_ICONS[c]} {c}</option>)}</select></div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Target Roles *</label><div className="flex gap-2 mt-1">{['farmer','buyer','transporter'].map(r=><button key={r} onClick={()=>toggleRole(r)} className={`flex-1 py-2 text-[10px] font-bold rounded-xl border-2 transition ${form.targetRoles.includes(r)?'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700':'border-[rgb(var(--c-border))]'}`}>{r}</button>)}</div></div>
          </div>
          <div className="bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs"><p className="font-bold">📊 Estimated reach: ~{form.targetRoles.reduce((s,r)=>s+(r==='farmer'?1248:r==='buyer'?842:317),0).toLocaleString()} users via {form.channel}</p></div>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal isOpen={!!previewModal} onClose={()=>setPreviewModal(null)} title={`👁️ Preview: ${previewModal?.title}`} size="md"
        footer={<div className="flex gap-3 justify-end">{previewModal?.status==='draft'&&<Button onClick={()=>{ send(previewModal); setPreviewModal(null); }}>📤 Send Now</Button>}<Button variant="secondary" onClick={()=>setPreviewModal(null)}>Close</Button></div>}>
        {previewModal&&(
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap"><Badge color={CHANNEL_COLORS[previewModal.channel]} size="xs">{CHANNEL_ICONS[previewModal.channel]} {previewModal.channel}</Badge>{previewModal.targetRoles.map(r=><Badge key={r} color={r==='farmer'?'green':r==='buyer'?'blue':'amber'} size="xs">{r}</Badge>)}</div>
            <div className="bg-[rgb(var(--c-bg))] rounded-2xl p-4 border border-[rgb(var(--c-border))]">
              <p className="font-extrabold text-base mb-2">{previewModal.title}</p>
              <p className="text-sm leading-relaxed">{previewModal.message}</p>
            </div>
            {previewModal.status==='sent'&&(
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[['Sent',new Date(previewModal.sentAt).toLocaleString()],['Recipients',previewModal.recipients.toLocaleString()],['Open Rate',`${previewModal.openRate}%`]].map(([k,v])=>(
                  <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5 text-center"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v}</p></div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
