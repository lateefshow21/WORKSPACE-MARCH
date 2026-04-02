import { useState, useEffect } from 'react';
import { disputesApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs, ConfirmDialog } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const PC = { low:'gray', medium:'amber', high:'red', critical:'red' };
const SC = { open:'red', under_review:'amber', awaiting_evidence:'blue', resolved:'green', closed:'gray', withdrawn:'gray' };
const RC = { farmer:'green', buyer:'blue', transporter:'amber', admin:'purple' };

const DEMO = [
  { _id:'d2', disputeNumber:'DSP-002411', type:'quality', priority:'high', title:'Rice quality below Grade B — 400 bags of FARO 44 delivered with >14% moisture', raisedBy:{name:'FoodMart PLC',role:'buyer'}, against:{name:'Agrifuture Farm',role:'farmer'}, claimedAmount:1920000, status:'under_review', dueBy:'2023-10-17T00:00Z', createdAt:'2023-10-13T00:00Z', order:{orderNumber:'ORD-002411'}, messages:[{sender:{name:'FoodMart Procurement'},senderRole:'buyer',message:'The moisture content is 17%, clearly not Grade A.',createdAt:'2023-10-13T11:00Z'},{sender:{name:'Admin: Charles'},senderRole:'admin',message:'Both parties notified. Awaiting lab report from farmer.',createdAt:'2023-10-13T14:00Z'}] },
  { _id:'d1', disputeNumber:'DSP-002408', type:'payment', priority:'medium', title:'Invoice overdue — ₦232K unpaid 35 days post delivery', raisedBy:{name:'Emeka Farm',role:'farmer'}, against:{name:'Kano Wholesale Ltd',role:'buyer'}, claimedAmount:232000, status:'open', dueBy:'2023-10-20T00:00Z', createdAt:'2023-10-08T00:00Z', messages:[] },
  { _id:'d3', disputeNumber:'DSP-002400', type:'payment', priority:'low', title:'Delivery payment withheld for 18 days after confirmed receipt', raisedBy:{name:'ABC Haulage',role:'transporter'}, against:{name:'FoodMart PLC',role:'buyer'}, claimedAmount:85000, status:'open', dueBy:'2023-10-22T00:00Z', createdAt:'2023-10-05T00:00Z', messages:[] },
];

export default function AdminDisputesPage() {
  const { toast } = useToast();
  const [disputes, setDisputes] = useState(DEMO);
  const [tab, setTab] = useState('open');
  const [selected, setSelected] = useState(null);
  const [resolveModal, setResolveModal] = useState(null);
  const [msg, setMsg] = useState('');
  const [resolution, setResolution] = useState({ resolution:'', resolvedAmount:'', resolutionType:'mediated' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    disputesApi.list().then(r => { if (r.data?.data?.disputes?.length) setDisputes(r.data.data.disputes); });
  }, []);

  const filtered = tab === 'all' ? disputes : tab === 'open' ? disputes.filter(d => ['open','under_review','awaiting_evidence'].includes(d.status)) : disputes.filter(d => ['resolved','closed'].includes(d.status));

  const assign = async (d) => {
    const res = await disputesApi.assign(d._id);
    if (res.error) return toast.error(res.error);
    toast.success('Dispute assigned to you for review.');
    setDisputes(p => p.map(x => x._id === d._id ? { ...x, status: 'under_review' } : x));
  };

  const escalate = async (d) => {
    const res = await disputesApi.escalate(d._id);
    if (res.error) return toast.error(res.error);
    const next = {low:'medium',medium:'high',high:'critical'}[d.priority] || 'critical';
    toast.warning(`Priority escalated to ${next}.`);
    setDisputes(p => p.map(x => x._id === d._id ? { ...x, priority: next } : x));
  };

  const sendMsg = async () => {
    if (!selected || !msg.trim()) return;
    setSaving(true);
    const res = await disputesApi.addMsg(selected._id, msg);
    setSaving(false);
    if (res.error) return toast.error(res.error);
    const newM = { sender:{name:'Admin'}, senderRole:'admin', message: msg, createdAt: new Date().toISOString() };
    setSelected(d => ({ ...d, messages: [...(d.messages||[]), newM] }));
    setMsg('');
    toast.success('Message sent.');
  };

  const resolve = async () => {
    if (!resolveModal || !resolution.resolution.trim()) return toast.error('Enter a resolution description.');
    setSaving(true);
    const res = await disputesApi.resolve(resolveModal._id, { ...resolution, resolvedAmount: Number(resolution.resolvedAmount||0) });
    setSaving(false);
    if (res.error) return toast.error(res.error);
    toast.success(`Dispute ${resolveModal.disputeNumber} resolved!`);
    setDisputes(p => p.map(x => x._id === resolveModal._id ? { ...x, status: 'resolved' } : x));
    setResolveModal(null); setResolution({ resolution:'', resolvedAmount:'', resolutionType:'mediated' });
  };

  const overdue = (d) => new Date(d.dueBy) < new Date() && !['resolved','closed','withdrawn'].includes(d.status);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">⚖️ Disputes Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Review, mediate, and resolve all platform disputes · SLA tracked</p></div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Open" value={disputes.filter(d=>d.status==='open').length} icon="🔴" color="red"/>
        <KPICard title="Under Review" value={disputes.filter(d=>d.status==='under_review').length} icon="🔍" color="amber"/>
        <KPICard title="SLA Breached" value={disputes.filter(d=>overdue(d)).length} icon="⚠️" color="red" subtitle="Past due"/>
        <KPICard title="Total Claimed" value={`₦${disputes.reduce((s,d)=>s+(d.claimedAmount||0),0).toLocaleString()}`} icon="💰" color="teal"/>
      </div>

      <div className="flex gap-1.5">
        {['open','resolved','all'].map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`px-3 py-1.5 text-xs font-bold rounded-xl capitalize transition ${tab===t?'bg-purple-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{t}</button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map(d => (
          <div key={d._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 transition ${overdue(d)?'border-red-300 dark:border-red-900/50':d.priority==='high'?'border-orange-200 dark:border-orange-900/30':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <code className="text-[10px] font-mono font-bold text-purple-600">{d.disputeNumber}</code>
                  <Badge color={PC[d.priority]} size="xs">⚠️ {d.priority}</Badge>
                  <Badge color="gray" size="xs" className="capitalize">{d.type}</Badge>
                  <Badge color={SC[d.status]||'gray'} dot size="xs">{d.status.replace(/_/g,' ')}</Badge>
                  {overdue(d) && <Badge color="red" pulse size="xs">🚨 SLA OVERDUE</Badge>}
                </div>
                <p className="font-extrabold">{d.title}</p>
                <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))] mt-0.5 flex-wrap">
                  <span>By: <strong>{d.raisedBy?.name}</strong> ({d.raisedBy?.role})</span>
                  <span>vs: <strong>{d.against?.name}</strong> ({d.against?.role})</span>
                  {d.claimedAmount > 0 && <span>Claim: <strong className="text-amber-600">₦{Number(d.claimedAmount).toLocaleString()}</strong></span>}
                  {d.order && <span>Order: <code>{d.order.orderNumber}</code></span>}
                  <span>SLA: {d.dueBy ? new Date(d.dueBy).toLocaleDateString() : '—'}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={()=>setSelected(d)} className="px-3 py-1.5 text-[10px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400 rounded-xl hover:bg-purple-100 transition">💬 Thread ({d.messages?.length||0})</button>
              {d.status === 'open' && <button onClick={()=>assign(d)} className="px-3 py-1.5 text-[10px] font-bold bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition">👤 Assign to Me</button>}
              {!['critical'].includes(d.priority) && !['resolved','closed'].includes(d.status) && <button onClick={()=>escalate(d)} className="px-3 py-1.5 text-[10px] font-bold bg-amber-100 text-amber-700 rounded-xl hover:bg-amber-200 transition">⬆️ Escalate</button>}
              {!['resolved','closed','withdrawn'].includes(d.status) && <button onClick={()=>{setResolveModal(d);setResolution({resolution:'',resolvedAmount:'',resolutionType:'mediated'});}} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700 transition">✅ Resolve</button>}
              {d.status === 'resolved' && <Badge color="green" size="sm">✅ Resolved</Badge>}
            </div>
          </div>
        ))}
        {filtered.length===0 && <div className="text-center py-12"><span className="text-5xl">✅</span><p className="font-bold mt-3">No {tab} disputes</p></div>}
      </div>

      {/* Thread Modal */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`⚖️ ${selected?.disputeNumber} — Admin Thread`} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
              <p className="font-bold text-sm">{selected.title}</p>
              <div className="flex gap-2 mt-1 flex-wrap">
                <Badge color={PC[selected.priority]} size="xs">{selected.priority}</Badge>
                <Badge color="gray" size="xs">{selected.type}</Badge>
                <Badge color={SC[selected.status]||'gray'} dot size="xs">{selected.status.replace(/_/g,' ')}</Badge>
                <span className="text-[10px] text-amber-600 font-bold">Claim: ₦{Number(selected.claimedAmount||0).toLocaleString()}</span>
              </div>
              <div className="flex gap-4 mt-2 text-[10px] text-[rgb(var(--c-muted))]">
                <span>Raised by: <strong>{selected.raisedBy?.name}</strong> ({selected.raisedBy?.role})</span>
                <span>Against: <strong>{selected.against?.name}</strong> ({selected.against?.role})</span>
              </div>
            </div>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {selected.messages?.length === 0 && <p className="text-center text-sm text-[rgb(var(--c-muted))] py-6">No messages yet.</p>}
              {selected.messages?.map((m, i) => (
                <div key={i} className={`p-3 rounded-2xl border ${m.senderRole==='admin'?'bg-purple-50 dark:bg-purple-900/10 border-purple-100':'bg-[rgb(var(--c-bg))] border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color={RC[m.senderRole]||'gray'} size="xs">{m.senderRole}</Badge>
                    <span className="text-[10px] font-bold">{m.sender?.name}</span>
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">{new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-sm">{m.message}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2 border-t border-[rgb(var(--c-border))] pt-3">
              <input value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&sendMsg()} placeholder="Admin message (visible to all parties)…" className="flex-1 px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30"/>
              <Button onClick={sendMsg} loading={saving} size="sm">Send</Button>
              {!['resolved','closed','withdrawn'].includes(selected.status) && <Button onClick={()=>setResolveModal(selected)} size="sm" variant="secondary">✅ Resolve</Button>}
            </div>
          </div>
        )}
      </Modal>

      {/* Resolve Modal */}
      <Modal isOpen={!!resolveModal} onClose={()=>setResolveModal(null)} title={`✅ Resolve Dispute ${resolveModal?.disputeNumber}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setResolveModal(null)}>Cancel</Button><Button onClick={resolve} loading={saving}>✅ Mark Resolved</Button></div>}>
        <div className="space-y-4">
          {resolveModal && (
            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3 text-xs">
              <p className="font-bold">{resolveModal.title}</p>
              <p className="text-[rgb(var(--c-muted))]">Claim: ₦{Number(resolveModal.claimedAmount||0).toLocaleString()} · {resolveModal.type} dispute</p>
            </div>
          )}
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Resolution Type</label>
            <select value={resolution.resolutionType} onChange={e=>setResolution(r=>({...r,resolutionType:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30">
              {['refund','partial_refund','replacement','dismissed','mediated','other'].map(t=><option key={t} value={t} className="capitalize">{t.replace(/_/g,' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Amount to Resolve (₦)</label>
            <input type="number" value={resolution.resolvedAmount} onChange={e=>setResolution(r=>({...r,resolvedAmount:e.target.value}))} placeholder="Enter refund / settlement amount (0 if dismissed)" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Resolution Summary *</label>
            <textarea value={resolution.resolution} onChange={e=>setResolution(r=>({...r,resolution:e.target.value}))} rows={4} placeholder="Describe the resolution clearly — this is sent to both parties…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 resize-none"/>
          </div>
        </div>
      </Modal>
    </div>
  );
}
