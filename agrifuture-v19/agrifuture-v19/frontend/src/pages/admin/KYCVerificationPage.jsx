import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';

const DEMO_KYC=[
  {_id:'kyc1',userId:'u1',userName:'Bello Haruna',   role:'farmer',     submittedAt:'2024-10-14',priority:'high',  riskScore:28,status:'pending',     docsSubmitted:['cac','nin','farm_photo','land_doc'],phone:'0811000001',email:'bello@farm.ng',  state:'Sokoto', note:''},
  {_id:'kyc2',userId:'u2',userName:'Precious Foods', role:'buyer',      submittedAt:'2024-10-13',priority:'medium',riskScore:42,status:'under_review',docsSubmitted:['cac','tax_id','bank_statement'],    phone:'0822000002',email:'precious@foods.ng',state:'Anambra',note:'Director ID unclear — request clearer scan'},
  {_id:'kyc3',userId:'u3',userName:'Fastlane Cargo', role:'transporter',submittedAt:'2024-10-12',priority:'medium',riskScore:35,status:'pending',     docsSubmitted:['cac','license','vehicle_papers'],   phone:'0833000003',email:'fastlane@cargo.ng',state:'Lagos', note:''},
  {_id:'kyc4',userId:'u4',userName:'AgriPlus Ltd',   role:'buyer',      submittedAt:'2024-10-10',priority:'low',   riskScore:18,status:'awaiting_docs',docsSubmitted:['cac'],                              phone:'0844000004',email:'agriplus@ltd.ng',  state:'Ogun',  note:'Missing: tax_id, bank_statement'},
  {_id:'kyc5',userId:'u5',userName:'Sunrise Farms',  role:'farmer',     submittedAt:'2024-10-15',priority:'high',  riskScore:15,status:'pending',     docsSubmitted:['cac','nin','farm_photo','land_doc','organic_cert'],phone:'0855000005',email:'sunrise@farms.ng',state:'Oyo',note:''},
];
const ROLE_COLORS={farmer:'green',buyer:'blue',transporter:'amber',admin:'purple'};
const STATUS_META={pending:{color:'amber',label:'Pending'},under_review:{color:'blue',label:'Under Review'},awaiting_docs:{color:'orange',label:'Awaiting Docs'},approved:{color:'green',label:'Approved'},rejected:{color:'red',label:'Rejected'}};
const PRIORITY_META={high:{color:'red',label:'High'},medium:{color:'amber',label:'Medium'},low:{color:'gray',label:'Low'}};
const DOC_LABELS={cac:'CAC Certificate',nin:'NIN Slip',farm_photo:'Farm Photos',land_doc:'Land Document',tax_id:'Tax ID',bank_statement:'Bank Statement',license:"Driver's Licence",vehicle_papers:'Vehicle Reg.',organic_cert:'Organic Cert'};
const RISK_COLOR=s=>s<=25?'green':s<=40?'amber':'red';

export default function KYCVerificationPage() {
  const {toast}=useToast();
  const [queue,setQueue]=useState(DEMO_KYC);
  const [tab,setTab]=useState('pending');
  const [selected,setSelected]=useState(null);
  const [approveModal,setApproveModal]=useState(null);
  const [rejectModal,setRejectModal]=useState(null);
  const [noteModal,setNoteModal]=useState(null);
  const [docsModal,setDocsModal]=useState(null);
  const [rejectReason,setRejectReason]=useState('');
  const [noteText,setNoteText]=useState('');
  const [missingDocs,setMissingDocs]=useState('');
  const [saving,setSaving]=useState(false);

  useEffect(()=>{
    fetch('/api/kyc/queue',{credentials:'include'}).then(r=>r.json()).then(d=>{if(d.data?.queue?.length)setQueue(d.data.queue);}).catch(()=>{});
  },[]);

  const filtered=queue.filter(k=>tab==='all'?true:k.status===tab);
  const stats={pending:queue.filter(k=>k.status==='pending').length,underReview:queue.filter(k=>k.status==='under_review').length,awaitingDocs:queue.filter(k=>k.status==='awaiting_docs').length};

  const doApprove=async()=>{
    if(!approveModal) return; setSaving(true);
    await fetch(`/api/kyc/${approveModal._id}/approve`,{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({note:'Approved'})});
    setQueue(p=>p.map(k=>k._id===approveModal._id?{...k,status:'approved'}:k));
    toast.success(`✅ ${approveModal.userName} approved!`); setApproveModal(null); setSaving(false);
  };
  const doReject=async()=>{
    if(!rejectModal||!rejectReason) return toast.error('Reason required.'); setSaving(true);
    await fetch(`/api/kyc/${rejectModal._id}/reject`,{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({reason:rejectReason})});
    setQueue(p=>p.map(k=>k._id===rejectModal._id?{...k,status:'rejected',note:rejectReason}:k));
    toast.success(`Rejected — ${rejectModal.userName} notified.`); setRejectModal(null); setRejectReason(''); setSaving(false);
  };
  const doAssign=async(item)=>{
    await fetch(`/api/kyc/${item._id}/assign`,{method:'PATCH',credentials:'include'});
    setQueue(p=>p.map(k=>k._id===item._id?{...k,status:'under_review',assignedTo:'Me (Admin)'}:k));
    toast.success('Assigned to you — status set to Under Review');
  };
  const saveNote=async()=>{
    if(!noteModal) return; setSaving(true);
    await fetch(`/api/kyc/${noteModal._id}/notes`,{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({note:noteText})});
    setQueue(p=>p.map(k=>k._id===noteModal._id?{...k,note:noteText}:k));
    toast.success('Note saved.'); setNoteModal(null); setNoteText(''); setSaving(false);
  };
  const requestDocs=async()=>{
    if(!docsModal||!missingDocs) return; setSaving(true);
    await fetch(`/api/kyc/${docsModal._id}/request-docs`,{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({docs:missingDocs.split(',').map(s=>s.trim()).filter(Boolean)})});
    setQueue(p=>p.map(k=>k._id===docsModal._id?{...k,status:'awaiting_docs',note:`Missing: ${missingDocs}`}:k));
    toast.success('Document request sent.'); setDocsModal(null); setMissingDocs(''); setSaving(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🔍 KYC Verification</h1><p className="text-sm text-[rgb(var(--c-muted))]">Review and approve user identity documents</p></div>
        <Button variant="secondary" size="sm" onClick={()=>window.location.reload()}>🔄 Refresh Queue</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Pending Review"  value={stats.pending}      icon="⏳" color="amber"  subtitle="Need action today"/>
        <KPICard title="Under Review"    value={stats.underReview}  icon="🔍" color="blue"   subtitle="Assigned to admin"/>
        <KPICard title="Awaiting Docs"   value={stats.awaitingDocs} icon="📄" color="orange" subtitle="User must upload"/>
        <KPICard title="Approved (Oct)"  value={queue.filter(k=>k.status==='approved').length} icon="✅" color="green" subtitle="This month"/>
      </div>

      <Tabs tabs={[{value:'pending',label:'⏳ Pending'},{value:'under_review',label:'🔍 In Review'},{value:'awaiting_docs',label:'📄 Awaiting Docs'},{value:'all',label:'📋 All'}]} active={tab} onChange={setTab}/>

      <div className="space-y-3">
        {filtered.map(k=>{
          const sm=STATUS_META[k.status]||{color:'gray',label:k.status};
          const pm=PRIORITY_META[k.priority]||{color:'gray',label:k.priority};
          return (
            <div key={k._id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-sm transition">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-lg shrink-0 ${k.role==='farmer'?'bg-green-500':k.role==='buyer'?'bg-blue-500':'bg-amber-500'}`}>{k.userName[0]}</div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="font-bold">{k.userName}</span>
                      <Badge color={ROLE_COLORS[k.role]||'gray'} size="xs">🔸 {k.role}</Badge>
                      <Badge color={sm.color} size="xs">{sm.label}</Badge>
                      <Badge color={pm.color} size="xs">{pm.label} priority</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{k.email} · {k.phone} · 📍 {k.state}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">Submitted: {k.submittedAt}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${k.riskScore<=25?'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400':k.riskScore<=40?'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400':'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>Risk Score: {k.riskScore}/100</div>
                </div>
              </div>

              {/* Docs */}
              <div className="flex flex-wrap gap-1 mt-3">
                {k.docsSubmitted.map(d=><span key={d} className="text-[10px] px-2 py-0.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full">✓ {DOC_LABELS[d]||d}</span>)}
              </div>

              {k.note&&<div className="mt-2 text-xs text-[rgb(var(--c-muted))] italic px-2">📝 {k.note}</div>}
              {k.assignedTo&&<div className="mt-1 text-[10px] text-[rgb(var(--c-muted))]">Assigned to: {k.assignedTo}</div>}

              <div className="flex flex-wrap gap-2 mt-3">
                {k.status==='pending'&&<Button variant="secondary" size="xs" onClick={()=>doAssign(k)}>👤 Assign to Me</Button>}
                {['pending','under_review'].includes(k.status)&&<><Button variant="success" size="xs" onClick={()=>setApproveModal(k)}>✅ Approve</Button><Button variant="danger" size="xs" onClick={()=>{setRejectModal(k);setRejectReason('');}}>❌ Reject</Button><Button variant="secondary" size="xs" onClick={()=>{setDocsModal(k);setMissingDocs('');}}>📄 Request Docs</Button></>}
                <Button variant="secondary" size="xs" onClick={()=>{setNoteModal(k);setNoteText(k.note||'');}}>📝 Note</Button>
              </div>
            </div>
          );
        })}
        {filtered.length===0&&<div className="text-center py-16 text-[rgb(var(--c-muted))]"><div className="text-5xl mb-3">✅</div><p>No items in this queue.</p></div>}
      </div>

      {/* APPROVE MODAL */}
      <Modal isOpen={!!approveModal} onClose={()=>setApproveModal(null)} title="✅ Confirm Approval" size="sm">
        {approveModal&&<div className="space-y-4">
          <p className="text-sm">Are you sure you want to approve <strong>{approveModal.userName}</strong> as a verified <strong>{approveModal.role}</strong>?</p>
          <p className="text-xs text-[rgb(var(--c-muted))] p-3 bg-green-50 dark:bg-green-900/10 rounded-xl">✅ This will: unlock full platform access, mark account as verified, and notify the user by email.</p>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setApproveModal(null)}>Cancel</Button><Button variant="success" size="sm" loading={saving} onClick={doApprove}>✅ Confirm Approve</Button></div>
        </div>}
      </Modal>

      {/* REJECT MODAL */}
      <Modal isOpen={!!rejectModal} onClose={()=>setRejectModal(null)} title="❌ Reject Verification" size="sm">
        {rejectModal&&<div className="space-y-3">
          <p className="text-sm">Rejecting <strong>{rejectModal.userName}</strong>. Please provide a reason (sent to user):</p>
          <select className={inp} value={rejectReason} onChange={e=>setRejectReason(e.target.value)}>
            <option value="">Select reason…</option>
            <option value="Documents incomplete — please resubmit missing items.">Incomplete documents</option>
            <option value="ID documents are expired. Please submit valid, current documents.">Expired ID</option>
            <option value="Document quality too poor — please resubmit clear, high-resolution scans.">Poor document quality</option>
            <option value="Business name on documents does not match registration. Resubmit corrected documents.">Name mismatch</option>
            <option value="Suspicious activity detected. Account under security review.">Suspicious activity</option>
          </select>
          {rejectReason==='custom'&&<textarea className={inp} rows={3} placeholder="Enter reason…" onChange={e=>setRejectReason(e.target.value)}/>}
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setRejectModal(null)}>Cancel</Button><Button variant="danger" size="sm" loading={saving} onClick={doReject} disabled={!rejectReason}>❌ Reject</Button></div>
        </div>}
      </Modal>

      {/* NOTE MODAL */}
      <Modal isOpen={!!noteModal} onClose={()=>setNoteModal(null)} title="📝 Add Admin Note" size="sm">
        <div className="space-y-3">
          <textarea className={inp} rows={4} value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Internal note (not visible to user)…"/>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setNoteModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={saveNote}>Save Note</Button></div>
        </div>
      </Modal>

      {/* REQUEST DOCS MODAL */}
      <Modal isOpen={!!docsModal} onClose={()=>setDocsModal(null)} title="📄 Request Additional Documents" size="sm">
        {docsModal&&<div className="space-y-3">
          <p className="text-sm">Request specific documents from <strong>{docsModal.userName}</strong>:</p>
          <textarea className={inp} rows={3} value={missingDocs} onChange={e=>setMissingDocs(e.target.value)} placeholder="e.g. tax_id, bank_statement, passport (comma separated)"/>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setDocsModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={requestDocs} disabled={!missingDocs}>Send Request</Button></div>
        </div>}
      </Modal>
    </div>
  );
}
