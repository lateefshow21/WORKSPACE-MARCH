import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'u1',name:'Emeka Obi',email:'emeka@farm.ng',role:'farmer',state:'Nasarawa',createdAt:'Oct 14, 2024',kyc:{status:'pending',documents:['NIN Card','CAC Certificate','Farm Photo'],riskScore:18,riskLevel:'low',submittedAt:'Oct 14, 2024'},phone:'08031000001'},
  {_id:'u2',name:'SwiftMove Logistics',email:'ops@swiftmove.ng',role:'transporter',state:'Lagos',createdAt:'Oct 13, 2024',kyc:{status:'under_review',documents:['RC Number','Driver Licences (3)','Vehicle Registrations','Insurance Cert'],riskScore:42,riskLevel:'medium',submittedAt:'Oct 13, 2024'},phone:'08032000002'},
  {_id:'u3',name:'BulkBuyers Ltd',email:'procurement@bulkbuyers.ng',role:'buyer',state:'Abuja',createdAt:'Oct 12, 2024',kyc:{status:'pending',documents:['CAC Cert','TIN Number','Director BVN'],riskScore:31,riskLevel:'medium',submittedAt:'Oct 12, 2024'},phone:'08033000003'},
  {_id:'u4',name:'Ada Farms',email:'ada@adafarms.ng',role:'farmer',state:'Enugu',createdAt:'Oct 10, 2024',kyc:{status:'approved',documents:['NIN Card','Farm Photo'],riskScore:12,riskLevel:'low',submittedAt:'Oct 10, 2024',approvedAt:'Oct 11, 2024'},phone:'08034000004'},
  {_id:'u5',name:'QuickDeliver Express',email:'info@quickdeliver.ng',role:'transporter',state:'Kano',createdAt:'Oct 9, 2024',kyc:{status:'rejected',documents:['RC Number (expired)'],riskScore:78,riskLevel:'high',submittedAt:'Oct 9, 2024',rejectionReason:'Expired CAC certificate. Please resubmit with valid documents.'},phone:'08035000005'},
];
const RISK_META={low:{color:'green',label:'Low Risk'},medium:{color:'amber',label:'Med. Risk'},high:{color:'red',label:'High Risk'}};
const STATUS_META={pending:{color:'amber',label:'Pending'},under_review:{color:'blue',label:'In Review'},approved:{color:'green',label:'Approved'},rejected:{color:'red',label:'Rejected'},awaiting_docs:{color:'purple',label:'Docs Needed'}};

export default function KYCVerificationPage() {
  const {toast}=useToast();
  const [queue,setQueue]=useState(DEMO);
  const [tab,setTab]=useState('all');
  const [detailModal,setDetailModal]=useState(null);
  const [actionModal,setActionModal]=useState(null);
  const [actionType,setActionType]=useState('');
  const [actionForm,setActionForm]=useState({reason:'',docs:[],note:'',assignTo:''});
  const [saving,setSaving]=useState(false);

  const openAction=(user,type)=>{ setDetailModal(null); setActionModal(user); setActionType(type); setActionForm({reason:'',docs:[],note:'',assignTo:''}); };

  const runAction=async()=>{
    setSaving(true);
    await new Promise(r=>setTimeout(r,700));
    if(actionType==='approve'){
      setQueue(q=>q.map(u=>u._id===actionModal._id?{...u,kyc:{...u.kyc,status:'approved',approvedAt:'Now'}}:u));
      toast.success(`${actionModal.name} approved!`);
    } else if(actionType==='reject'){
      if(!actionForm.reason) { setSaving(false); return toast.error('Rejection reason required.'); }
      setQueue(q=>q.map(u=>u._id===actionModal._id?{...u,kyc:{...u.kyc,status:'rejected',rejectionReason:actionForm.reason}}:u));
      toast.success('Application rejected. User notified.');
    } else if(actionType==='request_docs'){
      if(!actionForm.docs.length) { setSaving(false); return toast.error('Select at least one document.'); }
      setQueue(q=>q.map(u=>u._id===actionModal._id?{...u,kyc:{...u.kyc,status:'awaiting_docs'}}:u));
      toast.success('Document request sent to user.');
    } else if(actionType==='note'){
      if(!actionForm.note) { setSaving(false); return toast.error('Note cannot be empty.'); }
      toast.success('Note added to KYC record.');
    } else if(actionType==='assign'){
      setQueue(q=>q.map(u=>u._id===actionModal._id?{...u,kyc:{...u.kyc,status:'under_review'}}:u));
      toast.success('Application assigned for review.');
    }
    setActionModal(null); setSaving(false);
  };

  const displayed=tab==='all'?queue:queue.filter(u=>u.kyc?.status===tab);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";
  const DOC_OPTIONS=['NIN Card','BVN','CAC Certificate','TIN Number','RC Number','Driver\'s Licence','Vehicle Registration','Insurance Certificate','Farm Photo','Bank Statement'];

  const actionTitles={approve:'✅ Approve KYC',reject:'❌ Reject KYC',request_docs:'📋 Request Documents',note:'📝 Add Note',assign:'👤 Assign for Review'};

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🪪 KYC Verification</h1><p className="text-sm text-[rgb(var(--c-muted))]">Review · Approve · Reject · Request docs — v20 Ultimate</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Queue"    value={queue.length} icon="🪪" color="blue"/>
        <KPICard title="Pending"        value={queue.filter(u=>u.kyc?.status==='pending').length} icon="⏳" color="amber" subtitle="Needs review"/>
        <KPICard title="Approved"       value={queue.filter(u=>u.kyc?.status==='approved').length} icon="✅" color="green"/>
        <KPICard title="High Risk"      value={queue.filter(u=>u.kyc?.riskLevel==='high').length} icon="⚠️" color="red" subtitle="Manual review needed"/>
      </div>

      <Tabs tabs={[{value:'all',label:'All'},{value:'pending',label:'Pending'},{value:'under_review',label:'In Review'},{value:'awaiting_docs',label:'Awaiting Docs'},{value:'approved',label:'Approved'},{value:'rejected',label:'Rejected'}]} active={tab} onChange={setTab}/>

      <div className="space-y-3">
        {displayed.map(u=>{
          const rm=RISK_META[u.kyc?.riskLevel]||{color:'gray',label:'Unknown'};
          const sm=STATUS_META[u.kyc?.status]||{color:'gray',label:u.kyc?.status};
          const canAct=!['approved'].includes(u.kyc?.status);
          return (
            <div key={u._id} className={`p-4 rounded-2xl border-2 transition ${u.kyc?.riskLevel==='high'?'border-red-200 bg-red-50/20 dark:bg-red-900/10':u.kyc?.status==='pending'?'border-amber-200':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-bold">{u.name}</span>
                    <Badge color={sm.color} size="xs">{sm.label}</Badge>
                    <Badge color={rm.color} size="xs">🎯 {rm.label}</Badge>
                    <Badge color="gray" size="xs">{u.role}</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{u.email} · {u.phone} · {u.state}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">Submitted: {u.kyc?.submittedAt}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {u.kyc?.documents?.map(d=><span key={d} className="text-[9px] px-1.5 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded border border-blue-100 dark:border-blue-800">📄 {d}</span>)}
                  </div>
                  {u.kyc?.rejectionReason&&<p className="text-xs text-red-600 mt-1.5 bg-red-50 dark:bg-red-900/10 px-2 py-1 rounded-lg">Rejected: {u.kyc.rejectionReason}</p>}
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-black mb-1 ${u.kyc?.riskScore<30?'text-green-600':u.kyc?.riskScore<60?'text-amber-600':'text-red-600'}`}>{u.kyc?.riskScore}</div>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">Risk Score</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="xs" onClick={()=>setDetailModal(u)}>👁 Full Profile</Button>
                {canAct&&<Button size="xs" onClick={()=>openAction(u,'approve')}>✅ Approve</Button>}
                {canAct&&<Button variant="danger" size="xs" onClick={()=>openAction(u,'reject')}>❌ Reject</Button>}
                {canAct&&<Button variant="secondary" size="xs" onClick={()=>openAction(u,'request_docs')}>📋 Request Docs</Button>}
                <Button variant="secondary" size="xs" onClick={()=>openAction(u,'note')}>📝 Add Note</Button>
                {u.kyc?.status==='pending'&&<Button variant="secondary" size="xs" onClick={()=>openAction(u,'assign')}>👤 Assign</Button>}
              </div>
            </div>
          );
        })}
        {displayed.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">🪪</div><p>No applications in this category.</p></div>}
      </div>

      {/* Profile Modal */}
      <Modal isOpen={!!detailModal} onClose={()=>setDetailModal(null)} title={`👤 ${detailModal?.name}`} size="md">
        {detailModal&&(<div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[{l:'Role',v:detailModal.role},{l:'Email',v:detailModal.email},{l:'Phone',v:detailModal.phone},{l:'State',v:detailModal.state},{l:'KYC Status',v:detailModal.kyc?.status},{l:'Risk Score',v:`${detailModal.kyc?.riskScore} (${detailModal.kyc?.riskLevel})`},{l:'Submitted',v:detailModal.kyc?.submittedAt},{l:'Joined',v:detailModal.createdAt}].map(x=>(
              <div key={x.l} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[10px] text-[rgb(var(--c-muted))]">{x.l}</p><p className="font-semibold">{x.v}</p></div>
            ))}
          </div>
          <div><p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Documents Submitted</p><div className="flex flex-wrap gap-1">{detailModal.kyc?.documents?.map(d=><span key={d} className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg border border-blue-100 dark:border-blue-800">📄 {d}</span>)}</div></div>
          <div className="flex gap-2 flex-wrap">
            {!['approved'].includes(detailModal.kyc?.status)&&<Button size="sm" onClick={()=>openAction(detailModal,'approve')}>✅ Approve</Button>}
            {!['approved'].includes(detailModal.kyc?.status)&&<Button variant="danger" size="sm" onClick={()=>openAction(detailModal,'reject')}>❌ Reject</Button>}
          </div>
        </div>)}
      </Modal>

      {/* Action Modal */}
      <Modal isOpen={!!actionModal} onClose={()=>setActionModal(null)} title={actionTitles[actionType]||'Action'} size="sm">
        {actionModal&&(<div className="space-y-3">
          <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl text-sm"><p className="font-bold">{actionModal.name}</p><p className="text-[rgb(var(--c-muted))] text-xs">{actionModal.role} · {actionModal.email}</p></div>
          {actionType==='reject'&&(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Rejection Reason *</label><textarea className={inp} rows={3} value={actionForm.reason} onChange={e=>setActionForm(f=>({...f,reason:e.target.value}))} placeholder="Explain reason — will be sent to the user…"/></div>)}
          {actionType==='request_docs'&&(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-2 uppercase">Documents Needed *</label><div className="flex flex-wrap gap-1">{DOC_OPTIONS.map(d=><button key={d} onClick={()=>setActionForm(f=>({...f,docs:f.docs.includes(d)?f.docs.filter(x=>x!==d):[...f.docs,d]}))} className={`text-xs px-2 py-1 rounded-full border transition ${actionForm.docs.includes(d)?'bg-blue-500 text-white border-blue-500':'border-[rgb(var(--c-border))] hover:border-blue-300'}`}>{d}</button>)}</div></div>)}
          {actionType==='note'&&(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Note *</label><textarea className={inp} rows={3} value={actionForm.note} onChange={e=>setActionForm(f=>({...f,note:e.target.value}))} placeholder="Internal note about this application…"/></div>)}
          {actionType==='approve'&&<p className="text-sm text-[rgb(var(--c-muted))]">This will verify the user and grant them full platform access. A welcome email will be sent.</p>}
          {actionType==='assign'&&<p className="text-sm text-[rgb(var(--c-muted))]">Assign this application to yourself for review. Status will change to In Review.</p>}
          <div className="flex gap-2 justify-end pt-1">
            <Button variant="secondary" size="sm" onClick={()=>setActionModal(null)}>Cancel</Button>
            <Button size="sm" loading={saving} onClick={runAction}>{actionTitles[actionType]}</Button>
          </div>
        </div>)}
      </Modal>
    </div>
  );
}
