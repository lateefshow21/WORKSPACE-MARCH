import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { v19Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'bc1',title:'Platform Maintenance Notice',  body:'Scheduled 2hr maintenance Oct 20 02:00–04:00 WAT.',channels:['push','email'],targetRoles:['all'],status:'sent',sentAt:'2024-10-15T09:00Z',stats:{sent:2419,opened:1840,clicked:412,ctr:22.4},priority:'high'},
  {_id:'bc2',title:'v19 Platinum Features Live!',  body:'40+ new features including AI crop insights, route optimizer and demand planner.',channels:['push','email','sms'],targetRoles:['all'],status:'sent',sentAt:'2024-10-12T10:00Z',stats:{sent:2419,opened:1920,clicked:680,ctr:35.4},priority:'medium'},
  {_id:'bc3',title:'Payment Gateway Upgrade',      body:'Faster, more reliable transactions.',channels:['email'],targetRoles:['buyer','farmer'],status:'draft',createdAt:'2024-10-16',stats:null,priority:'low'},
  {_id:'bc4',title:'New Escrow Feature',           body:'Secure your transactions with platform-held escrow.',channels:['push','email'],targetRoles:['buyer','farmer'],status:'scheduled',scheduledFor:'2024-10-20T08:00Z',stats:null,priority:'medium'},
];
const STATUS_META={sent:{color:'green',label:'Sent'},draft:{color:'gray',label:'Draft'},scheduled:{color:'blue',label:'Scheduled'}};
const PRIORITY_META={high:{color:'red'},medium:{color:'amber'},low:{color:'gray'}};
const CH_ICONS={email:'📧',push:'🔔',sms:'📱'};

export default function NotificationCenterPage() {
  const {toast}=useToast();
  const [broadcasts,setBroadcasts]=useState(DEMO);
  const [tab,setTab]=useState('all');
  const [composeModal,setComposeModal]=useState(false);
  const [previewModal,setPreviewModal]=useState(null);
  const [form,setForm]=useState({title:'',body:'',channels:['push','email'],targetRoles:['all'],priority:'medium',scheduledFor:''});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{ v19Api.broadcasts().then(r=>{if(r.data?.data?.broadcasts?.length)setBroadcasts(r.data.data.broadcasts);});},[]);

  const filtered=broadcasts.filter(b=>tab==='all'?true:b.status===tab);
  const sent=broadcasts.filter(b=>b.status==='sent');
  const totalReach=sent.reduce((s,b)=>s+(b.stats?.sent||0),0);
  const avgCTR=sent.length?Math.round(sent.reduce((s,b)=>s+(b.stats?.ctr||0),0)/sent.length*10)/10:0;

  const send=async(id)=>{
    await v19Api.broadcastSend(id);
    setBroadcasts(p=>p.map(b=>b._id===id?{...b,status:'sent',sentAt:new Date().toISOString(),stats:{sent:2419,opened:0,clicked:0,ctr:0}}:b));
    toast.success('📢 Broadcast sent to all users!');
  };
  const compose=async(schedule)=>{
    if(!form.title||!form.body) return toast.error('Title and body required.');
    setSaving(true);
    const r=await v19Api.broadcastCreate(form);
    const bc={_id:`bc${Date.now()}`,...form,status:schedule?'scheduled':'draft',createdAt:new Date()};
    setBroadcasts(p=>[bc,...p]);
    toast.success(schedule?'Notification scheduled!':'Notification saved as draft');
    setComposeModal(false); setForm({title:'',body:'',channels:['push','email'],targetRoles:['all'],priority:'medium',scheduledFor:''}); setSaving(false);
  };
  const del=id=>{ setBroadcasts(p=>p.filter(b=>b._id!==id)); toast.success('Deleted.'); };
  const toggleCh=ch=>setForm(f=>({...f,channels:f.channels.includes(ch)?f.channels.filter(x=>x!==ch):[...f.channels,ch]}));
  const toggleRole=role=>setForm(f=>({...f,targetRoles:f.targetRoles.includes(role)?f.targetRoles.filter(x=>x!==role):[...f.targetRoles,role]}));

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">📢 Notification Center</h1><p className="text-sm text-[rgb(var(--c-muted))]">Broadcast messages · Alerts · Platform communications</p></div>
        <Button size="sm" onClick={()=>setComposeModal(true)}>✍️ Compose</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Reach"     value={(totalReach/1000).toFixed(1)+'K'} icon="📡" color="blue"   subtitle="Users reached"/>
        <KPICard title="Avg Open Rate"   value={`${Math.round(sent.reduce((s,b)=>s+(b.stats?.opened||0),0)/Math.max(1,totalReach)*100)}%`} icon="👁️" color="green" subtitle="Across sent"/>
        <KPICard title="Avg CTR"         value={`${avgCTR}%`} icon="👆" color="purple"/>
        <KPICard title="Scheduled"       value={broadcasts.filter(b=>b.status==='scheduled').length} icon="📅" color="amber" subtitle="Queued to send"/>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <Tabs tabs={[{value:'all',label:'All'},{value:'sent',label:'✅ Sent'},{value:'draft',label:'📝 Draft'},{value:'scheduled',label:'📅 Scheduled'}]} active={tab} onChange={setTab}/>
      </div>

      <div className="space-y-3">
        {filtered.map(b=>{
          const sm=STATUS_META[b.status]||{color:'gray',label:b.status};
          const pm=PRIORITY_META[b.priority]||{color:'gray'};
          return (
            <div key={b._id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-sm transition">
              <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-bold truncate">{b.title}</span>
                    <Badge color={sm.color} size="xs">{sm.label}</Badge>
                    <Badge color={pm.color} size="xs">{b.priority}</Badge>
                  </div>
                  <p className="text-sm text-[rgb(var(--c-muted))] line-clamp-2">{b.body}</p>
                </div>
                {b.stats&&(
                  <div className="text-right text-xs shrink-0 space-y-0.5">
                    <p>📤 Sent: <strong>{b.stats.sent?.toLocaleString()}</strong></p>
                    <p>👁️ Opened: <strong>{b.stats.opened?.toLocaleString()}</strong></p>
                    <p>👆 CTR: <strong>{b.stats.ctr}%</strong></p>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs mb-3 flex-wrap">
                {(b.channels||[]).map(ch=><span key={ch} className="px-1.5 py-0.5 bg-[rgb(var(--c-bg))] rounded-md">{CH_ICONS[ch]} {ch}</span>)}
                <span className="text-[rgb(var(--c-muted))]">To: {(b.targetRoles||[]).join(', ')}</span>
                {b.sentAt&&<span className="text-[rgb(var(--c-muted))]">Sent: {new Date(b.sentAt).toLocaleDateString()}</span>}
                {b.scheduledFor&&<span className="text-blue-600">📅 Scheduled: {new Date(b.scheduledFor).toLocaleString()}</span>}
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="xs" onClick={()=>setPreviewModal(b)}>👁 Preview</Button>
                {b.status==='draft'&&<Button variant="success" size="xs" onClick={()=>send(b._id)}>📤 Send Now</Button>}
                {b.status!=='sent'&&<Button variant="danger" size="xs" onClick={()=>del(b._id)}>🗑️ Delete</Button>}
              </div>
            </div>
          );
        })}
        {filtered.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">📢</div><p>No broadcasts in this view.</p></div>}
      </div>

      {/* COMPOSE */}
      <Modal isOpen={composeModal} onClose={()=>setComposeModal(false)} title="✍️ Compose Broadcast" size="md">
        <div className="space-y-4">
          <F label="Title *"><input className={inp} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. New feature announcement"/></F>
          <F label="Message Body *"><textarea className={inp} rows={4} value={form.body} onChange={e=>setForm(f=>({...f,body:e.target.value}))} placeholder="Write your announcement here…"/></F>
          <div className="grid grid-cols-2 gap-4">
            <F label="Channels">
              <div className="flex gap-2 mt-1">{['email','push','sms'].map(ch=><button key={ch} onClick={()=>toggleCh(ch)} className={`flex-1 py-2 text-xs font-semibold rounded-xl border-2 transition ${form.channels.includes(ch)?'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-900/30':'border-[rgb(var(--c-border))]'}`}>{CH_ICONS[ch]}</button>)}</div>
            </F>
            <F label="Target Roles">
              <div className="flex flex-wrap gap-1 mt-1">{['all','farmer','buyer','transporter'].map(r=><button key={r} onClick={()=>toggleRole(r)} className={`px-2 py-1 text-xs font-semibold rounded-xl border-2 transition ${form.targetRoles.includes(r)?'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-900/30':'border-[rgb(var(--c-border))]'}`}>{r}</button>)}</div>
            </F>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <F label="Priority"><select className={inp} value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}><option value="high">🔴 High</option><option value="medium">🟡 Medium</option><option value="low">⚪ Low</option></select></F>
            <F label="Schedule (optional)"><input className={inp} type="datetime-local" value={form.scheduledFor} onChange={e=>setForm(f=>({...f,scheduledFor:e.target.value}))}/></F>
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button variant="secondary" size="sm" onClick={()=>setComposeModal(false)}>Cancel</Button>
            <Button variant="secondary" size="sm" loading={saving} onClick={()=>compose(false)}>Save Draft</Button>
            <Button size="sm" loading={saving} onClick={()=>compose(!!form.scheduledFor)}>📤 {form.scheduledFor?'Schedule':'Send Now'}</Button>
          </div>
        </div>
      </Modal>

      {/* PREVIEW */}
      <Modal isOpen={!!previewModal} onClose={()=>setPreviewModal(null)} title="👁 Broadcast Preview" size="sm">
        {previewModal&&<div className="space-y-3">
          <div className="p-4 rounded-2xl border-2 border-blue-200 bg-blue-50 dark:bg-blue-900/10">
            <p className="font-bold text-base mb-1">{previewModal.title}</p>
            <p className="text-sm text-[rgb(var(--c-muted))]">{previewModal.body}</p>
          </div>
          <div className="text-xs text-[rgb(var(--c-muted))] space-y-1">
            <p>Channels: {(previewModal.channels||[]).map(c=>`${CH_ICONS[c]} ${c}`).join(', ')}</p>
            <p>Audience: {(previewModal.targetRoles||[]).join(', ')} — Est. ~2,419 users</p>
          </div>
          <Button fullWidth variant="secondary" onClick={()=>setPreviewModal(null)}>Close</Button>
        </div>}
      </Modal>
    </div>
  );
}
