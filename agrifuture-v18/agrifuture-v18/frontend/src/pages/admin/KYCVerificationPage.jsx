import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const api = (url,m='GET',b) => { const t=localStorage.getItem('agri_token'); return fetch(url,{method:m,headers:{'Content-Type':'application/json',Authorization:`Bearer ${t}`},body:b?JSON.stringify(b):undefined}).then(r=>r.json()).catch(()=>({})); };

const STATUS_COLOR = { pending:'amber', under_review:'blue', approved:'green', rejected:'red' };
const DEMO = [
  { _id:'k1', userId:'u10', userName:'Emeka Obi (New Farmer)', userEmail:'emeka.new@gmail.com', userRole:'farmer', userPhone:'0811234000', joinedAt:'2024-10-14', docs:[{type:'NIN',number:'12345678901',status:'submitted'},{type:'CAC',number:'RC-1234567',status:'submitted'},{type:'farm_photo',status:'submitted'}], riskScore:12, status:'pending', priority:'normal', notes:'' },
  { _id:'k2', userId:'u11', userName:'SpiceWorld Export Ltd', userEmail:'kyc@spiceworld.ng', userRole:'buyer', joinedAt:'2024-10-13', docs:[{type:'CAC',number:'RC-9876543',status:'submitted'},{type:'TIN',number:'TIN-4481',status:'submitted'},{type:'bank_statement',status:'submitted'}], riskScore:8, status:'under_review', priority:'high', notes:'Export buyer — may need NEPC cert', assignedTo:'Admin Charles' },
  { _id:'k3', userId:'u12', userName:'Swift Cargo Nigeria', userEmail:'ops@swiftcargo.ng', userRole:'transporter', joinedAt:'2024-10-15', docs:[{type:'vehicle_reg',status:'submitted'},{type:'driver_license',status:'submitted'},{type:'insurance',status:'submitted'}], riskScore:15, status:'pending', priority:'normal', notes:'' },
  { _id:'k4', userId:'u13', userName:'Amina Hassan', userEmail:'amina@farmng.com', userRole:'farmer', joinedAt:'2024-10-11', docs:[{type:'NIN',status:'submitted'},{type:'farm_photo',status:'submitted'}], riskScore:5, status:'approved', priority:'normal', approvedAt:'2024-10-13', approvedBy:'Admin Charles' },
];

export default function KYCVerificationPage() {
  const { toast } = useToast();
  const [queue, setQueue] = useState(DEMO);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  const [reviewModal, setReviewModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { api('/api/kyc/queue').then(r=>{ if(r.data?.queue?.length) setQueue(r.data.queue); }); }, []);

  const approve = async (item) => {
    setSaving(true);
    await api(`/api/kyc/${item._id}/approve`,'PATCH');
    setSaving(false);
    setQueue(p=>p.map(x=>x._id===item._id?{...x,status:'approved',approvedAt:new Date().toISOString()}:x));
    toast.success(`✅ ${item.userName} approved!`);
    setReviewModal(null);
  };

  const assignToMe = async (item) => {
    await api(`/api/kyc/${item._id}/assign`,'PATCH');
    setQueue(p=>p.map(x=>x._id===item._id?{...x,status:'under_review',assignedTo:'Admin (You)'}:x));
    toast.success('Assigned to you — marked as Under Review');
  };

  const reject = async (item) => {
    if (!rejectReason) return toast.error('Provide rejection reason');
    setSaving(true);
    await api(`/api/kyc/${item._id}/reject`,'PATCH',{reason:rejectReason});
    setSaving(false);
    setQueue(p=>p.map(x=>x._id===item._id?{...x,status:'rejected',rejectionReason:rejectReason}:x));
    toast.success('Application rejected');
    setRejectModal(null); setRejectReason('');
  };

  const filtered = queue
    .filter(k=>filterStatus==='all'||k.status===filterStatus)
    .filter(k=>filterRole==='all'||k.userRole===filterRole);

  const stats = { pending:queue.filter(k=>k.status==='pending').length, underReview:queue.filter(k=>k.status==='under_review').length, approved:queue.filter(k=>k.status==='approved').length, rejected:queue.filter(k=>k.status==='rejected').length };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🔍 KYC Verification Queue</h1><p className="text-sm text-[rgb(var(--c-muted))]">Review user documents · Approve or reject applications · Risk scoring</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Pending" value={stats.pending} icon="⏳" color="amber" subtitle="Awaiting review"/>
        <KPICard title="Under Review" value={stats.underReview} icon="🔍" color="blue"/>
        <KPICard title="Approved" value={stats.approved} icon="✅" color="green"/>
        <KPICard title="Rejected" value={stats.rejected} icon="❌" color="red"/>
      </div>

      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex gap-1.5">
          {['all','pending','under_review','approved','rejected'].map(s=>(
            <button key={s} onClick={()=>setFilterStatus(s)} className={`px-2.5 py-1.5 text-[10px] font-bold rounded-xl transition ${filterStatus===s?'bg-indigo-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{s.replace('_',' ')}</button>
          ))}
        </div>
        <div className="flex gap-1.5 ml-2">
          {['all','farmer','buyer','transporter'].map(r=>(
            <button key={r} onClick={()=>setFilterRole(r)} className={`px-2.5 py-1.5 text-[10px] font-bold rounded-xl transition ${filterRole===r?'bg-purple-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{r}</button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map(item=>(
          <div key={item._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 ${item.status==='pending'?'border-amber-200 dark:border-amber-900/40':item.status==='under_review'?'border-blue-200 dark:border-blue-900/40':item.status==='approved'?'border-green-200 dark:border-green-900/40':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-extrabold">{item.userName}</p>
                  <Badge color={item.userRole==='farmer'?'green':item.userRole==='buyer'?'blue':'amber'} size="xs">{item.userRole}</Badge>
                  <Badge color={STATUS_COLOR[item.status]||'gray'} dot size="xs">{item.status.replace('_',' ')}</Badge>
                  {item.priority==='high'&&<Badge color="red" size="xs">🔥 High Priority</Badge>}
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))]">{item.userEmail} · {item.userPhone||'—'}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">Joined: {item.joinedAt}{item.assignedTo&&` · Assigned: ${item.assignedTo}`}</p>
                {item.notes&&<p className="text-xs text-blue-600 mt-1 italic">{item.notes}</p>}
                {item.rejectionReason&&<p className="text-xs text-red-500 mt-1">Rejected: {item.rejectionReason}</p>}
              </div>
              <div className="flex items-start gap-4">
                <div className="text-center"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">Risk Score</p><div className={`w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm ${item.riskScore<10?'bg-green-100 text-green-700':item.riskScore<20?'bg-amber-100 text-amber-700':'bg-red-100 text-red-700'}`}>{item.riskScore}</div></div>
                <div><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-1">Docs ({item.docs.length})</p><div className="flex flex-wrap gap-1">{item.docs.map((d,i)=><Badge key={i} color="blue" size="xs">{d.type.replace('_',' ')}</Badge>)}</div></div>
              </div>
            </div>
            {(item.status==='pending'||item.status==='under_review')&&(
              <div className="flex gap-2 mt-3">
                <button onClick={()=>setReviewModal(item)} className="px-4 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">✅ Review & Approve</button>
                {item.status==='pending'&&<button onClick={()=>assignToMe(item)} className="px-4 py-1.5 text-[10px] font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700">🙋 Assign to Me</button>}
                <button onClick={()=>setRejectModal(item)} className="px-4 py-1.5 text-[10px] font-bold border border-red-300 text-red-600 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20">❌ Reject</button>
              </div>
            )}
          </div>
        ))}
        {filtered.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><p className="text-4xl mb-3">✅</p><p>No applications match this filter.</p></div>}
      </div>

      {/* Review Modal */}
      <Modal isOpen={!!reviewModal} onClose={()=>setReviewModal(null)} title={`🔍 Review: ${reviewModal?.userName}`} size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setReviewModal(null)}>Cancel</Button><Button onClick={()=>approve(reviewModal)} loading={saving}>✅ Approve Application</Button></div>}>
        {reviewModal&&(
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[['Role',reviewModal.userRole],['Email',reviewModal.userEmail],['Phone',reviewModal.userPhone||'—'],['Joined',reviewModal.joinedAt],['Risk Score',reviewModal.riskScore],['Priority',reviewModal.priority]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold capitalize">{v}</p></div>
              ))}
            </div>
            <DataCard title="📁 Submitted Documents">
              <div className="space-y-2">
                {reviewModal.docs.map((d,i)=>(
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-[rgb(var(--c-bg))]">
                    <div><p className="font-bold text-xs capitalize">{d.type.replace('_',' ')}</p>{d.number&&<p className="text-[10px] text-[rgb(var(--c-muted))]">{d.number}</p>}</div>
                    <Badge color="teal" size="xs">📎 {d.status}</Badge>
                  </div>
                ))}
              </div>
            </DataCard>
            {reviewModal.notes&&<div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl p-3 text-xs"><p className="font-bold text-blue-700">Reviewer Notes:</p><p>{reviewModal.notes}</p></div>}
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal isOpen={!!rejectModal} onClose={()=>setRejectModal(null)} title={`❌ Reject: ${rejectModal?.userName}`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setRejectModal(null)}>Cancel</Button><Button onClick={()=>reject(rejectModal)} loading={saving}>Reject Application</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm">The applicant will be notified with your reason and can resubmit after corrections.</p>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Rejection Reason *</label><textarea value={rejectReason} onChange={e=>setRejectReason(e.target.value)} rows={3} placeholder="e.g. NIN photo is blurry — please resubmit a clear scan" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>
    </div>
  );
}
