import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { disputesApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs, ConfirmDialog } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const PC = { low:'gray', medium:'amber', high:'red', critical:'red' };
const SC = { open:'red', under_review:'amber', awaiting_evidence:'blue', resolved:'green', closed:'gray', withdrawn:'gray' };
const TYPES = ['quality','quantity','payment','delivery','damage','fraud','misrepresentation','contract','other'];

const DEMO_DISPUTES = {
  farmer: [{ _id:'d1', disputeNumber:'DSP-002408', type:'payment', priority:'medium', title:'Invoice overdue — ₦232K unpaid for 35 days', raisedBy:{name:'My Farm',role:'farmer'}, against:{name:'Kano Wholesale Ltd',role:'buyer'}, claimedAmount:232000, status:'open', dueBy:'2023-10-20T00:00Z', createdAt:'2023-10-08T00:00Z', messages:[{sender:{name:'Me'},senderRole:'farmer',message:'Payment is now 35 days overdue. Please remit immediately.',createdAt:'2023-10-08T10:00Z'},{sender:{name:'Admin'},senderRole:'admin',message:"We've contacted the buyer. Expect response in 48h.",createdAt:'2023-10-09T09:00Z'}] }],
  buyer: [{ _id:'d2', disputeNumber:'DSP-002411', type:'quality', priority:'high', title:'Rice quality below Grade B specification — 400 bags', raisedBy:{name:'FoodMart PLC',role:'buyer'}, against:{name:'Agrifuture Farm',role:'farmer'}, claimedAmount:1920000, status:'under_review', dueBy:'2023-10-17T00:00Z', createdAt:'2023-10-13T00:00Z', messages:[{sender:{name:'FoodMart Procurement'},senderRole:'buyer',message:'The rice delivered has moisture content above 14%, clearly not Grade A as advertised.',createdAt:'2023-10-13T11:00Z'},{sender:{name:'Admin'},senderRole:'admin',message:'We have notified the farmer and requested lab certificates from both parties.',createdAt:'2023-10-13T14:00Z'}] }],
  transporter: [{ _id:'d3', disputeNumber:'DSP-002400', type:'payment', priority:'low', title:'Delivery payment held for 18 days without reason', raisedBy:{name:'ABC Haulage',role:'transporter'}, against:{name:'FoodMart PLC',role:'buyer'}, claimedAmount:85000, status:'open', dueBy:'2023-10-22T00:00Z', createdAt:'2023-10-05T00:00Z', messages:[] }],
  admin: [
    { _id:'d2', disputeNumber:'DSP-002411', type:'quality', priority:'high', title:'Rice quality below Grade B specification', raisedBy:{name:'FoodMart PLC',role:'buyer'}, against:{name:'Agrifuture Farm',role:'farmer'}, claimedAmount:1920000, status:'under_review', dueBy:'2023-10-17T00:00Z', createdAt:'2023-10-13T00:00Z', messages:[] },
    { _id:'d1', disputeNumber:'DSP-002408', type:'payment', priority:'medium', title:'Invoice overdue — ₦232K', raisedBy:{name:'Emeka Farm',role:'farmer'}, against:{name:'Kano Wholesale',role:'buyer'}, claimedAmount:232000, status:'open', dueBy:'2023-10-20T00:00Z', createdAt:'2023-10-08T00:00Z', messages:[] },
    { _id:'d3', disputeNumber:'DSP-002400', type:'payment', priority:'low', title:'Delivery payment held', raisedBy:{name:'ABC Haulage',role:'transporter'}, against:{name:'FoodMart PLC',role:'buyer'}, claimedAmount:85000, status:'open', dueBy:'2023-10-22T00:00Z', createdAt:'2023-10-05T00:00Z', messages:[] },
  ]
};

const EMPTY_NEW = { type:'quality', title:'', description:'', claimedAmount:'', against:'', priority:'medium' };

export default function DisputesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [disputes, setDisputes] = useState(DEMO_DISPUTES[user?.role] || []);
  const [stats, setStats] = useState({ open:0, underReview:0, resolved:0, total:0 });
  const [tab, setTab] = useState('open');
  const [threadModal, setThreadModal] = useState(null);
  const [newModal, setNewModal] = useState(false);
  const [resolveModal, setResolveModal] = useState(null);
  const [newD, setNewD] = useState(EMPTY_NEW);
  const [resolution, setResolution] = useState({ resolution:'', resolvedAmount:'', resolutionType:'mediated' });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    disputesApi.list().then(r => { if (r.data?.data?.disputes?.length) setDisputes(r.data.data.disputes); });
    disputesApi.stats().then(r => { if (r.data?.data) setStats(r.data.data); });
  }, []);

  const filtered = tab === 'all' ? disputes : tab === 'open' ? disputes.filter(d => ['open','under_review','awaiting_evidence'].includes(d.status)) : disputes.filter(d => ['resolved','closed','withdrawn'].includes(d.status));

  const submitDispute = async () => {
    if (!newD.title || !newD.description || !newD.against) return toast.error('Fill in all required fields.');
    setSaving(true);
    const res = await disputesApi.create(newD);
    setSaving(false);
    if (res.error) return toast.error(res.error);
    toast.success('Dispute submitted! Our team will review within 24 hours.');
    setDisputes(p => [res.data.data.dispute, ...p]);
    setNewModal(false); setNewD(EMPTY_NEW);
  };

  const sendMessage = async () => {
    if (!threadModal || !msg.trim()) return;
    setSaving(true);
    const res = await disputesApi.addMsg(threadModal._id, msg);
    setSaving(false);
    if (res.error) return toast.error(res.error);
    const newMsg = { sender:{name: user?.name, role: user?.role}, senderRole: user?.role, message: msg, createdAt: new Date().toISOString() };
    setThreadModal(d => ({ ...d, messages: [...(d.messages||[]), newMsg] }));
    setDisputes(p => p.map(d => d._id === threadModal._id ? { ...d, messages: [...(d.messages||[]), newMsg] } : d));
    setMsg('');
  };

  const resolveDispute = async () => {
    if (!resolveModal) return;
    setSaving(true);
    const res = await disputesApi.resolve(resolveModal._id, { ...resolution, resolvedAmount: Number(resolution.resolvedAmount) });
    setSaving(false);
    if (res.error) return toast.error(res.error);
    toast.success('Dispute resolved!');
    setDisputes(p => p.map(d => d._id === resolveModal._id ? { ...d, status: 'resolved' } : d));
    setResolveModal(null);
  };

  const escalate = async (id) => {
    const res = await disputesApi.escalate(id);
    if (res.error) return toast.error(res.error);
    toast.success('Dispute escalated — priority increased.');
  };

  const roleColor = { farmer:'green', buyer:'blue', transporter:'amber', admin:'purple' };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">⚖️ Disputes</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">{user?.role === 'admin' ? 'Manage all platform disputes · SLA tracked' : 'Raise and track disputes with other parties'}</p>
        </div>
        {user?.role !== 'admin' && <Button onClick={()=>{setNewD(EMPTY_NEW);setNewModal(true);}}>+ Raise Dispute</Button>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Open" value={stats.open || disputes.filter(d=>d.status==='open').length} icon="🔴" color="red"/>
        <KPICard title="Under Review" value={stats.underReview || disputes.filter(d=>d.status==='under_review').length} icon="🔍" color="amber"/>
        <KPICard title="Resolved" value={stats.resolved || disputes.filter(d=>d.status==='resolved').length} icon="✅" color="green"/>
        <KPICard title="Total Claimed" value={`₦${disputes.reduce((s,d)=>s+(d.claimedAmount||0),0).toLocaleString()}`} icon="💰" color="teal"/>
      </div>

      <Tabs tabs={[{value:'open',label:`🔴 Open (${disputes.filter(d=>['open','under_review'].includes(d.status)).length})`},{value:'resolved',label:'✅ Resolved'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>

      <div className="space-y-4">
        {filtered.map(d => (
          <div key={d._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 transition-all p-4 ${d.priority==='high'||d.priority==='critical'?'border-red-200 dark:border-red-900/40':'border-[rgb(var(--c-border))] hover:border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <code className="text-[10px] font-mono font-bold text-purple-600">{d.disputeNumber}</code>
                  <Badge color={PC[d.priority]} size="xs">⚠️ {d.priority}</Badge>
                  <Badge color="gray" size="xs" className="capitalize">{d.type}</Badge>
                  <Badge color={SC[d.status]||'gray'} dot size="xs">{d.status.replace(/_/g,' ')}</Badge>
                  {d.messages?.length > 0 && <Badge color="blue" size="xs">💬 {d.messages.length} message{d.messages.length>1?'s':''}</Badge>}
                </div>
                <p className="font-extrabold">{d.title}</p>
                <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))] mt-0.5 flex-wrap">
                  <span>By: <Badge color={roleColor[d.raisedBy?.role]||'gray'} size="xs">{d.raisedBy?.name}</Badge></span>
                  <span>vs: <Badge color={roleColor[d.against?.role]||'gray'} size="xs">{d.against?.name}</Badge></span>
                  {d.claimedAmount > 0 && <span>Claim: <strong className="text-amber-600">₦{Number(d.claimedAmount).toLocaleString()}</strong></span>}
                  {d.dueBy && <span>SLA: {new Date(d.dueBy) < new Date() ? <span className="text-red-500 font-bold">⚠️ OVERDUE</span> : new Date(d.dueBy).toLocaleDateString()}</span>}
                </div>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={()=>setThreadModal(d)} className="px-3 py-1.5 text-[10px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400 rounded-xl hover:bg-purple-100 transition">💬 View Thread ({d.messages?.length||0})</button>
              {user?.role === 'admin' && d.status !== 'resolved' && (
                <>
                  <button onClick={()=>escalate(d._id)} className="px-3 py-1.5 text-[10px] font-bold bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition">⬆️ Escalate</button>
                  <button onClick={()=>setResolveModal(d)} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700 transition">✅ Resolve</button>
                </>
              )}
              {user?.role !== 'admin' && d.status === 'open' && (
                <button onClick={async()=>{const r=await disputesApi.withdraw(d._id);if(!r.error){toast.success('Dispute withdrawn.');setDisputes(p=>p.map(x=>x._id===d._id?{...x,status:'withdrawn'}:x))}}} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))] transition">Withdraw</button>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center py-16"><span className="text-5xl">✅</span><p className="font-bold mt-3">No {tab} disputes</p><p className="text-sm text-[rgb(var(--c-muted))]">{tab === 'open' ? 'No active disputes — great!' : 'No resolved disputes yet.'}</p></div>}
      </div>

      {/* ── Thread Modal ── */}
      <Modal isOpen={!!threadModal} onClose={()=>setThreadModal(null)} title={`💬 ${threadModal?.disputeNumber} — Thread`} size="lg">
        {threadModal && (
          <div className="space-y-4">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-xs">
              <p className="font-bold">{threadModal.title}</p>
              <div className="flex gap-2 mt-1"><Badge color={PC[threadModal.priority]} size="xs">{threadModal.priority}</Badge><Badge color="gray" size="xs">{threadModal.type}</Badge><Badge color={SC[threadModal.status]||'gray'} dot size="xs">{threadModal.status?.replace(/_/g,' ')}</Badge></div>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {threadModal.messages?.length === 0 && <p className="text-center text-sm text-[rgb(var(--c-muted))] py-8">No messages yet. Be the first to add context.</p>}
              {threadModal.messages?.map((m,i) => (
                <div key={i} className={`p-3 rounded-2xl ${m.senderRole==='admin'?'bg-purple-50 dark:bg-purple-900/10 border border-purple-100':m.senderRole==='farmer'?'bg-green-50 dark:bg-green-900/10':m.senderRole==='buyer'?'bg-blue-50 dark:bg-blue-900/10':'bg-amber-50 dark:bg-amber-900/10'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color={roleColor[m.senderRole]||'gray'} size="xs">{m.senderRole}</Badge>
                    <span className="text-[10px] font-bold">{m.sender?.name}</span>
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">{new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-sm">{m.message}</p>
                </div>
              ))}
            </div>
            {['open','under_review','awaiting_evidence'].includes(threadModal.status) && (
              <div className="flex gap-2 border-t border-[rgb(var(--c-border))] pt-3">
                <input value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&sendMessage()} placeholder="Add message to thread…" className="flex-1 px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30"/>
                <Button onClick={sendMessage} loading={saving} size="sm">Send</Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ── New Dispute Modal ── */}
      <Modal isOpen={newModal} onClose={()=>setNewModal(false)} title="⚖️ Raise New Dispute" size="xl"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setNewModal(false)}>Cancel</Button><Button onClick={submitDispute} loading={saving}>Submit Dispute</Button></div>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[['Dispute Type','type','select',TYPES],['Priority','priority','select',['low','medium','high']],['Against (Name/Email)','against','text',null]].map(([l,k,t,opts])=>(
            <div key={k}>
              <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
              {t==='select' ? <select value={newD[k]} onChange={e=>setNewD(d=>({...d,[k]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none capitalize">{opts.map(o=><option key={o} value={o} className="capitalize">{o}</option>)}</select>
              : <input type={t} value={newD[k]} onChange={e=>setNewD(d=>({...d,[k]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30"/>}
            </div>
          ))}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Claimed Amount (₦)</label><input type="number" value={newD.claimedAmount} onChange={e=>setNewD(d=>({...d,claimedAmount:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30"/></div>
          <div className="md:col-span-2"><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Title *</label><input value={newD.title} onChange={e=>setNewD(d=>({...d,title:e.target.value}))} placeholder="Brief one-line title for the dispute" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30"/></div>
          <div className="md:col-span-2"><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Full Description * (include order IDs, dates, evidence)</label><textarea value={newD.description} onChange={e=>setNewD(d=>({...d,description:e.target.value}))} rows={4} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none"/></div>
        </div>
      </Modal>

      {/* ── Admin Resolve Modal ── */}
      <Modal isOpen={!!resolveModal} onClose={()=>setResolveModal(null)} title={`✅ Resolve ${resolveModal?.disputeNumber}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setResolveModal(null)}>Cancel</Button><Button onClick={resolveDispute} loading={saving}>✅ Mark Resolved</Button></div>}>
        <div className="space-y-3">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Resolution Type</label>
          <select value={resolution.resolutionType} onChange={e=>setResolution(r=>({...r,resolutionType:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">
            {['refund','partial_refund','replacement','dismissed','mediated','other'].map(t=><option key={t} value={t} className="capitalize">{t}</option>)}
          </select></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Resolved Amount (₦)</label>
          <input type="number" value={resolution.resolvedAmount} onChange={e=>setResolution(r=>({...r,resolvedAmount:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Resolution Notes *</label>
          <textarea value={resolution.resolution} onChange={e=>setResolution(r=>({...r,resolution:e.target.value}))} rows={4} placeholder="Describe how this dispute was resolved…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 resize-none"/></div>
        </div>
      </Modal>
    </div>
  );
}
