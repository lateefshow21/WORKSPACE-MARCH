import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { v19Api } from '../../lib/roleApi.js';

const CERT_META={organic:{icon:'🌿',color:'green',label:'Organic'},grade_a:{icon:'🏆',color:'amber',label:'Grade A'},globalGAP:{icon:'🌍',color:'blue',label:'GlobalGAP'},export:{icon:'✈️',color:'purple',label:'Export'},phytosanitary:{icon:'🔬',color:'indigo',label:'Phytosanitary'},gap:{icon:'📋',color:'teal',label:'Good Agric Practice'}};
const DEMO=[
  {_id:'c1',type:'organic',    issuer:'OFRA Nigeria',   issuedDate:'2024-01-15',expiryDate:'2024-12-31',certNo:'OFRA-2024-0482',status:'active',  coversCrops:['Rice','Chilli','Moringa'],documentUrl:'',renewalCost:85000},
  {_id:'c2',type:'grade_a',    issuer:'NAFDAC',          issuedDate:'2024-03-01',expiryDate:'2025-02-28',certNo:'NAFDAC-GA-2024-0291',status:'active', coversCrops:['Rice FARO 44'],documentUrl:'',renewalCost:45000},
  {_id:'c3',type:'export',     issuer:'NEPC',            issuedDate:'2023-06-01',expiryDate:'2024-11-30',certNo:'NEPC-EXP-0812',status:'expiring', coversCrops:['Dried Chilli','Moringa'],documentUrl:'',renewalCost:120000},
  {_id:'c4',type:'phytosanitary',issuer:'NAQS',          issuedDate:'2024-08-01',expiryDate:'2025-07-31',certNo:'NAQS-PHY-2024-188',status:'active', coversCrops:['All Crops'],documentUrl:'',renewalCost:60000},
];
const STATUS_META={active:{color:'green',label:'Active'},expiring:{color:'amber',label:'Expiring Soon'},expired:{color:'red',label:'Expired'},pending:{color:'blue',label:'Pending Renewal'}};

export default function QualityCertPage() {
  const {toast}=useToast();
  const [certs,setCerts]=useState(DEMO);
  const [addModal,setAddModal]=useState(false);
  const [renewModal,setRenewModal]=useState(null);
  const [form,setForm]=useState({type:'organic',issuer:'',issuedDate:'',expiryDate:'',certNo:'',coversCrops:'',renewalCost:''});
  const [renewForm,setRenewForm]=useState({newExpiryDate:'',cost:'',reference:''});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{ v19Api.certList().then(r=>{if(r.data?.data?.certs?.length)setCerts(r.data.data.certs);}); },[]);

  const daysLeft=expiry=>{
    const d=Math.ceil((new Date(expiry)-new Date())/(1000*60*60*24));
    return d;
  };

  const add=async()=>{
    if(!form.type||!form.issuer||!form.expiryDate) return toast.error('Type, issuer and expiry required.');
    setSaving(true);
    const r=await v19Api.certAdd({...form,coversCrops:form.coversCrops.split(',').map(s=>s.trim()).filter(Boolean),renewalCost:Number(form.renewalCost)});
    const item=r.data?.data?.cert||{_id:`c${Date.now()}`,...form,status:'active',coversCrops:form.coversCrops.split(',').map(s=>s.trim())};
    setCerts(p=>[...p,item]);
    toast.success('Certificate added!'); setAddModal(false); setForm({type:'organic',issuer:'',issuedDate:'',expiryDate:'',certNo:'',coversCrops:'',renewalCost:''}); setSaving(false);
  };
  const renew=async()=>{
    if(!renewModal||!renewForm.newExpiryDate) return toast.error('New expiry date required.');
    setSaving(true);
    await v19Api.certRenew(renewModal._id,renewForm);
    setCerts(p=>p.map(c=>c._id===renewModal._id?{...c,expiryDate:renewForm.newExpiryDate,status:'active'}:c));
    toast.success('Certificate renewed!'); setRenewModal(null); setRenewForm({newExpiryDate:'',cost:'',reference:''}); setSaving(false);
  };

  const active=certs.filter(c=>c.status==='active').length;
  const expiring=certs.filter(c=>c.status==='expiring'||daysLeft(c.expiryDate)<=90).length;

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🏅 Quality Certificates</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage certifications · Track expiry · Renew on time</p></div>
        <Button size="sm" onClick={()=>setAddModal(true)}>➕ Add Certificate</Button>
      </div>

      {expiring>0&&<div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300"><span>⚠️</span><span>{expiring} certificate{expiring>1?'s':''} expiring within 90 days — renew soon to avoid disruption</span></div>}

      <div className="grid grid-cols-3 gap-3">
        <KPICard title="Active Certs"   value={active}   icon="✅" color="green"  subtitle="Valid and current"/>
        <KPICard title="Expiring Soon"  value={expiring} icon="⚠️" color="amber"  subtitle="Within 90 days"/>
        <KPICard title="Total Certs"    value={certs.length} icon="🏅" color="blue"/>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {certs.map(c=>{
          const meta=CERT_META[c.type]||{icon:'🏅',color:'gray',label:c.type};
          const sm=STATUS_META[c.status]||{color:'gray',label:c.status};
          const dl=daysLeft(c.expiryDate);
          return (
            <div key={c._id} className={`p-4 rounded-2xl border-2 transition ${dl<=30?'border-red-300 bg-red-50/20 dark:border-red-800':dl<=90?'border-amber-300 bg-amber-50/20 dark:border-amber-800':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{meta.icon}</span>
                  <div><p className="font-bold">{meta.label} Certification</p><p className="text-xs text-[rgb(var(--c-muted))]">Issued by {c.issuer}</p></div>
                </div>
                <Badge color={dl<=30?'red':dl<=90?'amber':sm.color} size="xs">{dl<=30?`Expires in ${dl}d`:dl<=90?`${dl} days left`:sm.label}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[rgb(var(--c-muted))]">Cert No.</p><p className="font-mono font-semibold">{c.certNo||'—'}</p></div>
                <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[rgb(var(--c-muted))]">Expires</p><p className={`font-bold ${dl<=90?'text-amber-600':''}`}>{c.expiryDate}</p></div>
              </div>
              {c.coversCrops?.length>0&&<div className="flex flex-wrap gap-1 mb-3">{c.coversCrops.map(cr=><span key={cr} className="text-[10px] px-2 py-0.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full">🌾 {cr}</span>)}</div>}
              {c.renewalCost&&<p className="text-xs text-[rgb(var(--c-muted))] mb-3">Renewal cost: ₦{Number(c.renewalCost).toLocaleString()}</p>}
              <Button variant={dl<=90?'warning':'secondary'} size="xs" onClick={()=>{setRenewModal(c);setRenewForm({newExpiryDate:'',cost:String(c.renewalCost||''),reference:''});}}>🔄 Renew Certificate</Button>
            </div>
          );
        })}
        {certs.length===0&&<div className="col-span-2 text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">🏅</div><p>No certificates added yet.</p></div>}
      </div>

      <Modal isOpen={addModal} onClose={()=>setAddModal(false)} title="➕ Add Certificate" size="md">
        <div className="grid grid-cols-2 gap-3">
          <F label="Certificate Type *"><select className={inp} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>{Object.entries(CERT_META).map(([k,v])=><option key={k} value={k}>{v.icon} {v.label}</option>)}</select></F>
          <F label="Issuing Authority *"><input className={inp} value={form.issuer} onChange={e=>setForm(f=>({...f,issuer:e.target.value}))} placeholder="e.g. NAFDAC"/></F>
          <F label="Certificate Number"><input className={inp} value={form.certNo} onChange={e=>setForm(f=>({...f,certNo:e.target.value}))} placeholder="e.g. OFRA-2024-XXXX"/></F>
          <F label="Renewal Cost (₦)"><input className={inp} type="number" value={form.renewalCost} onChange={e=>setForm(f=>({...f,renewalCost:e.target.value}))} placeholder="85000"/></F>
          <F label="Issue Date"><input className={inp} type="date" value={form.issuedDate} onChange={e=>setForm(f=>({...f,issuedDate:e.target.value}))}/></F>
          <F label="Expiry Date *"><input className={inp} type="date" value={form.expiryDate} onChange={e=>setForm(f=>({...f,expiryDate:e.target.value}))}/></F>
        </div>
        <div className="mt-3"><F label="Covers Crops (comma separated)"><input className={inp} value={form.coversCrops} onChange={e=>setForm(f=>({...f,coversCrops:e.target.value}))} placeholder="Rice FARO 44, Dried Chilli, Moringa"/></F></div>
        <div className="flex gap-2 justify-end mt-4"><Button variant="secondary" size="sm" onClick={()=>setAddModal(false)}>Cancel</Button><Button size="sm" loading={saving} onClick={add}>Add Certificate</Button></div>
      </Modal>

      <Modal isOpen={!!renewModal} onClose={()=>setRenewModal(null)} title={`🔄 Renew — ${renewModal?CERT_META[renewModal.type]?.label:''} Certificate`} size="sm">
        <div className="space-y-3">
          <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-sm"><p>Current expiry: <strong className="text-red-600">{renewModal?.expiryDate}</strong></p><p className="text-[rgb(var(--c-muted))]">Issuer: {renewModal?.issuer}</p></div>
          <F label="New Expiry Date *"><input className={inp} type="date" value={renewForm.newExpiryDate} onChange={e=>setRenewForm(f=>({...f,newExpiryDate:e.target.value}))}/></F>
          <div className="grid grid-cols-2 gap-3">
            <F label="Renewal Cost Paid (₦)"><input className={inp} type="number" value={renewForm.cost} onChange={e=>setRenewForm(f=>({...f,cost:e.target.value}))}/></F>
            <F label="Payment Reference"><input className={inp} value={renewForm.reference} onChange={e=>setRenewForm(f=>({...f,reference:e.target.value}))} placeholder="REF-XXXX"/></F>
          </div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setRenewModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={renew}>🔄 Confirm Renewal</Button></div>
        </div>
      </Modal>
    </div>
  );
}
