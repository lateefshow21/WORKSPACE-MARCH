import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { disputesApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const PC = { low:'gray', medium:'amber', high:'red', critical:'red' };
const SC = { open:'red', under_review:'amber', awaiting_evidence:'blue', resolved:'green', closed:'gray', withdrawn:'gray' };
const RC = { farmer:'green', buyer:'blue', transporter:'amber', admin:'purple' };
const TYPE_ICON = { quality:'🔬', payment:'💳', delivery:'🚛', fraud:'🚨', other:'📋' };
const SLA_LABELS = { critical:'4 hrs', high:'24 hrs', medium:'72 hrs', low:'168 hrs (7d)' };

const DEMO = [
  { _id:'d1', disputeNumber:'DSP-002411', type:'quality', priority:'high', title:'Rice quality below Grade B — 400 bags of FARO 44 with >14% moisture', raisedBy:{name:'FoodMart PLC',role:'buyer'}, against:{name:'Agrifuture Farm',role:'farmer'}, claimedAmount:1920000, status:'under_review', dueBy:'2023-10-17T00:00Z', createdAt:'2023-10-13T00:00Z', order:{orderNumber:'ORD-002411'}, messages:[{sender:{name:'FoodMart Procurement'},senderRole:'buyer',message:'Lab report shows 17% moisture. Not Grade A as specified.',createdAt:'2023-10-13T11:00Z'},{sender:{name:'Admin Charles'},senderRole:'admin',message:'Both parties notified. Lab report requested from farmer.',createdAt:'2023-10-13T14:00Z'}], assignedTo:{name:'Admin Charles'} },
  { _id:'d2', disputeNumber:'DSP-002408', type:'payment', priority:'medium', title:'Invoice overdue — ₦232K unpaid 35 days post-delivery', raisedBy:{name:'Emeka Agrifuture',role:'farmer'}, against:{name:'Kano Wholesale Ltd',role:'buyer'}, claimedAmount:232000, status:'open', dueBy:'2023-10-20T00:00Z', createdAt:'2023-10-08T00:00Z', messages:[], order:{orderNumber:'ORD-002408'} },
  { _id:'d3', disputeNumber:'DSP-002400', type:'delivery', priority:'low', title:'Delivery payment withheld 18 days after confirmed receipt', raisedBy:{name:'ABC Haulage Ltd',role:'transporter'}, against:{name:'FoodMart PLC',role:'buyer'}, claimedAmount:85000, status:'open', dueBy:'2023-10-22T00:00Z', createdAt:'2023-10-05T00:00Z', messages:[] },
  { _id:'d4', disputeNumber:'DSP-002396', type:'quality', priority:'critical', title:'Fraudulent product — received sacks of sand labelled as groundnut', raisedBy:{name:'Kano Wholesale Ltd',role:'buyer'}, against:{name:'Test Farmer',role:'farmer'}, claimedAmount:960000, status:'open', dueBy:'2023-10-15T04:00Z', createdAt:'2023-10-14T00:00Z', messages:[], escalatedAt:'2023-10-15T00:00Z' },
];

export default function DisputesPage({ role }) {
  const { toast } = useToast();
  const isAdmin = role === 'admin';
  const [disputes, setDisputes] = useState(DEMO.filter(d => isAdmin || d.raisedBy?.role===role || d.against?.role===role));
  const [stats, setStats] = useState({});
  const [tab, setTab] = useState('open');
  const [selected, setSelected] = useState(null);
  const [newModal, setNewModal] = useState(false);
  const [resolveModal, setResolveModal] = useState(null);
  const [msg, setMsg] = useState('');
  const [newForm, setNewForm] = useState({ type:'quality', priority:'medium', title:'', description:'', claimedAmount:'' });
  const [resolution, setResolution] = useState({ resolution:'', resolvedAmount:'', resolutionType:'mediated' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    disputesApi.list().then(r=>{ if(r.data?.data?.disputes?.length) setDisputes(r.data.data.disputes.filter(d=>isAdmin||d.raisedBy?.role===role||d.against?.role===role)); });
    disputesApi.stats().then(r=>{ if(r.data?.data) setStats(r.data.data); });
  }, []);

  const open        = disputes.filter(d=>['open','under_review','awaiting_evidence'].includes(d.status));
  const resolved    = disputes.filter(d=>['resolved','closed','withdrawn'].includes(d.status));
  const overdue     = d => new Date(d.dueBy) < new Date() && !['resolved','closed','withdrawn'].includes(d.status);
  const hoursToSLA  = d => Math.max(0,Math.round((new Date(d.dueBy)-new Date())/3600000));

  const sendMsg = async () => {
    if (!selected||!msg.trim()) return;
    setSaving(true);
    const res = await disputesApi.addMsg(selected._id, msg);
    setSaving(false);
    if (res.error) return toast.error(res.error);
    const newM = { sender:{name:role==='admin'?'Admin':'You'}, senderRole:role, message:msg, createdAt:new Date().toISOString() };
    setSelected(d=>({...d,messages:[...(d.messages||[]),newM]}));
    setMsg('');
    toast.success('Message sent to all parties.');
  };

  const escalate = async (d) => {
    const res = await disputesApi.escalate(d._id);
    if (res.error) return toast.error(res.error);
    const next = {low:'medium',medium:'high',high:'critical'}[d.priority]||'critical';
    toast.warning(`Priority escalated to ${next}.`);
    setDisputes(p=>p.map(x=>x._id===d._id?{...x,priority:next}:x));
  };

  const assign = async (d) => {
    if (!isAdmin) return;
    const res = await disputesApi.assign(d._id);
    if (res.error) return toast.error(res.error);
    toast.success('Assigned to you.');
    setDisputes(p=>p.map(x=>x._id===d._id?{...x,status:'under_review',assignedTo:{name:'Admin'}}:x));
  };

  const resolve = async () => {
    if (!resolveModal||!resolution.resolution.trim()) return toast.error('Resolution description required.');
    setSaving(true);
    const res = await disputesApi.resolve(resolveModal._id, {...resolution,resolvedAmount:Number(resolution.resolvedAmount||0)});
    setSaving(false);
    if (res.error) return toast.error(res.error);
    toast.success(`✅ Dispute ${resolveModal.disputeNumber} resolved!`);
    setDisputes(p=>p.map(x=>x._id===resolveModal._id?{...x,status:'resolved'}:x));
    setResolveModal(null); setResolution({resolution:'',resolvedAmount:'',resolutionType:'mediated'});
  };

  const raiseDispute = async () => {
    if (!newForm.title||!newForm.description) return toast.error('Title and description required.');
    setSaving(true);
    const res = await disputesApi.create(newForm);
    setSaving(false);
    if (res.error) return toast.error(res.error);
    toast.success('🔔 Dispute raised! Admin notified.');
    if (res.data?.data?.dispute) setDisputes(p=>[res.data.data.dispute,...p]);
    setNewModal(false); setNewForm({type:'quality',priority:'medium',title:'',description:'',claimedAmount:''});
  };

  const withdraw = async (d) => {
    const res = await disputesApi.withdraw(d._id);
    if (res.error) return toast.error(res.error);
    toast.success('Dispute withdrawn.');
    setDisputes(p=>p.map(x=>x._id===d._id?{...x,status:'withdrawn'}:x));
  };

  const shown = tab==='open'?open:tab==='resolved'?resolved:disputes;

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">⚖️ Disputes{isAdmin?' Management':''}</h1><p className="text-sm text-[rgb(var(--c-muted))]">{isAdmin?'Review, mediate, and resolve all platform disputes · SLA tracked':'Raise and track disputes with full message threading'}</p></div>
        {!isAdmin&&<Button onClick={()=>setNewModal(true)}>🔔 Raise Dispute</Button>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Open" value={stats.open||open.length} icon="🔴" color="red"/>
        <KPICard title="Under Review" value={stats.underReview||disputes.filter(d=>d.status==='under_review').length} icon="🔍" color="amber"/>
        <KPICard title="SLA Breached" value={stats.overdueSLA||disputes.filter(d=>overdue(d)).length} icon="⚠️" color="red" subtitle="Past due"/>
        <KPICard title="Total Claimed" value={`₦${disputes.reduce((s,d)=>s+(d.claimedAmount||0),0).toLocaleString()}`} icon="💰" color="teal"/>
      </div>

      <div className="flex gap-1.5">
        {['open','resolved','all'].map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`px-3 py-1.5 text-xs font-bold rounded-xl capitalize transition ${tab===t?'bg-purple-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{t} ({(t==='open'?open:t==='resolved'?resolved:disputes).length})</button>
        ))}
      </div>

      <div className="space-y-4">
        {shown.map(d=>(
          <div key={d._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 transition ${overdue(d)?'border-red-300 dark:border-red-900/50':d.priority==='high'||d.priority==='critical'?'border-orange-200 dark:border-orange-900/30':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0 pr-2">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <code className="text-[10px] font-mono font-bold text-purple-600">{d.disputeNumber}</code>
                  <Badge color={PC[d.priority]} size="xs">⚠️ {d.priority}</Badge>
                  <span className="text-[9px]">{TYPE_ICON[d.type]}</span>
                  <Badge color={SC[d.status]||'gray'} dot size="xs">{d.status.replace(/_/g,' ')}</Badge>
                  {overdue(d)&&<Badge color="red" pulse size="xs">🚨 SLA OVERDUE</Badge>}
                  {!overdue(d)&&!['resolved','closed','withdrawn'].includes(d.status)&&<span className="text-[9px] text-amber-600 font-semibold">SLA: {hoursToSLA(d)}h left</span>}
                  {d.assignedTo&&<Badge color="purple" size="xs">👤 {d.assignedTo.name}</Badge>}
                </div>
                <p className="font-extrabold text-sm">{d.title}</p>
                <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))] mt-0.5 flex-wrap">
                  <span>By: <strong>{d.raisedBy?.name}</strong> ({d.raisedBy?.role})</span>
                  <span>vs: <strong>{d.against?.name}</strong> ({d.against?.role})</span>
                  {d.claimedAmount>0&&<span>Claim: <strong className="text-amber-600">₦{Number(d.claimedAmount).toLocaleString()}</strong></span>}
                  {d.order&&<span>Order: <code>{d.order.orderNumber}</code></span>}
                </div>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={()=>setSelected(d)} className="px-3 py-1.5 text-[10px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-900/20 rounded-xl hover:bg-purple-100 transition">💬 Thread ({d.messages?.length||0})</button>
              {isAdmin&&d.status==='open'&&<button onClick={()=>assign(d)} className="px-3 py-1.5 text-[10px] font-bold bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition">👤 Assign to Me</button>}
              {!['critical'].includes(d.priority)&&!['resolved','closed','withdrawn'].includes(d.status)&&<button onClick={()=>escalate(d)} className="px-3 py-1.5 text-[10px] font-bold bg-amber-100 text-amber-700 rounded-xl hover:bg-amber-200 transition">⬆️ Escalate</button>}
              {isAdmin&&!['resolved','closed','withdrawn'].includes(d.status)&&<button onClick={()=>{setResolveModal(d);setResolution({resolution:'',resolvedAmount:'',resolutionType:'mediated'});}} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700 transition">✅ Resolve</button>}
              {!isAdmin&&d.raisedBy?.role===role&&['open','under_review'].includes(d.status)&&<button onClick={()=>withdraw(d)} className="px-3 py-1.5 text-[10px] font-bold bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition">Withdraw</button>}
            </div>
          </div>
        ))}
        {shown.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><p className="text-5xl mb-3">✅</p><p>No {tab} disputes.</p></div>}
      </div>

      {/* ── Thread Modal ── */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={`⚖️ ${selected?.disputeNumber}`} size="xl">
        {selected&&(
          <div className="space-y-4">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
              <p className="font-bold text-sm">{selected.title}</p>
              <div className="flex gap-2 mt-1 flex-wrap">
                <Badge color={PC[selected.priority]} size="xs">{selected.priority}</Badge>
                <Badge color={SC[selected.status]||'gray'} dot size="xs">{selected.status.replace(/_/g,' ')}</Badge>
                {selected.claimedAmount>0&&<span className="text-[10px] text-amber-600 font-bold">Claim: ₦{Number(selected.claimedAmount).toLocaleString()}</span>}
              </div>
              <div className="flex gap-4 mt-1 text-[9px] text-[rgb(var(--c-muted))]">
                <span>From: <strong>{selected.raisedBy?.name}</strong></span>
                <span>Against: <strong>{selected.against?.name}</strong></span>
                <span>SLA Due: {selected.dueBy?new Date(selected.dueBy).toLocaleString():'—'}</span>
              </div>
            </div>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {selected.messages?.length===0&&<p className="text-center text-sm text-[rgb(var(--c-muted))] py-6">No messages yet. Start the conversation.</p>}
              {selected.messages?.map((m,i)=>(
                <div key={i} className={`p-3 rounded-2xl border ${m.senderRole==='admin'?'bg-purple-50 dark:bg-purple-900/10 border-purple-100':m.senderRole===role?'bg-blue-50 dark:bg-blue-900/10 border-blue-100':'bg-[rgb(var(--c-bg))] border-[rgb(var(--c-border))]'}`}>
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
              <input value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&sendMsg()} placeholder={`Message as ${role}…`} className="flex-1 px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30"/>
              <Button onClick={sendMsg} loading={saving} size="sm">Send</Button>
              {isAdmin&&!['resolved','closed','withdrawn'].includes(selected.status)&&<Button onClick={()=>{setSelected(null);setResolveModal(selected);}} size="sm" variant="secondary">✅ Resolve</Button>}
            </div>
          </div>
        )}
      </Modal>

      {/* ── Resolve Modal ── */}
      <Modal isOpen={!!resolveModal} onClose={()=>setResolveModal(null)} title={`✅ Resolve ${resolveModal?.disputeNumber}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setResolveModal(null)}>Cancel</Button><Button onClick={resolve} loading={saving}>✅ Resolve Dispute</Button></div>}>
        <div className="space-y-4">
          {resolveModal&&<div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3 text-xs"><p className="font-bold">{resolveModal.title}</p><p className="text-[rgb(var(--c-muted))]">Claim: ₦{Number(resolveModal.claimedAmount||0).toLocaleString()}</p></div>}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Resolution Type</label>
          <select value={resolution.resolutionType} onChange={e=>setResolution(r=>({...r,resolutionType:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none capitalize">
            {['refund','partial_refund','replacement','dismissed','mediated','other'].map(t=><option key={t} value={t} className="capitalize">{t.replace(/_/g,' ')}</option>)}
          </select></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Settlement Amount (₦)</label>
          <input type="number" value={resolution.resolvedAmount} onChange={e=>setResolution(r=>({...r,resolvedAmount:e.target.value}))} placeholder="0 if dismissed" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Resolution Summary *</label>
          <textarea value={resolution.resolution} onChange={e=>setResolution(r=>({...r,resolution:e.target.value}))} rows={4} placeholder="Detailed resolution — sent to both parties…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>

      {/* ── New Dispute Modal ── */}
      <Modal isOpen={newModal} onClose={()=>setNewModal(false)} title="🔔 Raise a Dispute" size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setNewModal(false)}>Cancel</Button><Button onClick={raiseDispute} loading={saving}>🔔 Submit Dispute</Button></div>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Dispute Type</label>
            <select value={newForm.type} onChange={e=>setNewForm(f=>({...f,type:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none capitalize">
              {['quality','payment','delivery','fraud','other'].map(t=><option key={t} value={t} className="capitalize">{t}</option>)}
            </select></div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Priority</label>
            <select value={newForm.priority} onChange={e=>setNewForm(f=>({...f,priority:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none capitalize">
              {['low','medium','high','critical'].map(p=><option key={p} value={p} className="capitalize">{p} (SLA: {SLA_LABELS[p]})</option>)}
            </select></div>
          </div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Title *</label>
          <input value={newForm.title} onChange={e=>setNewForm(f=>({...f,title:e.target.value}))} placeholder="Brief summary of the issue…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Claimed Amount (₦)</label>
          <input type="number" value={newForm.claimedAmount} onChange={e=>setNewForm(f=>({...f,claimedAmount:e.target.value}))} placeholder="0 if no monetary claim" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Detailed Description *</label>
          <textarea value={newForm.description} onChange={e=>setNewForm(f=>({...f,description:e.target.value}))} rows={5} placeholder="Describe the issue in detail. Include dates, order numbers, and any evidence you have…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>
    </div>
  );
}
