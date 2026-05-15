import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'py1',payoutId:'PAY-0041',recipient:{name:'Agrifuture Farm',role:'farmer',email:'farmer@demo.ng'},amount:1240000,status:'pending',bankDetails:{bank:'GTBank',accountNo:'***8821',accountName:'Agrifuture Farm'},scheduledDate:'Nov 1, 2024',description:'Oct earnings · 28 orders',ordersCount:28,fees:99200,net:1140800},
  {_id:'py2',payoutId:'PAY-0040',recipient:{name:'SwiftMove Logistics',role:'transporter',email:'swift@move.ng'},amount:364000,status:'pending',bankDetails:{bank:'UBA',accountNo:'***4412',accountName:'SwiftMove Ltd'},scheduledDate:'Nov 1, 2024',description:'Oct earnings · 18 jobs',ordersCount:18,fees:29120,net:334880},
  {_id:'py3',payoutId:'PAY-0039',recipient:{name:'SpiceWorld Farm',role:'farmer',email:'spice@farm.ng'},amount:192000,status:'on_hold',bankDetails:{bank:'Zenith Bank',accountNo:'***7720',accountName:'SpiceWorld Farm'},scheduledDate:'Oct 25, 2024',description:'Oct earnings · 8 orders',ordersCount:8,fees:15360,net:176640,holdReason:'Active dispute on ORD-002408 pending resolution.'},
  {_id:'py4',payoutId:'PAY-0038',recipient:{name:'GreenLeaf Organics',role:'farmer',email:'green@leaf.ng'},amount:84000,status:'processed',bankDetails:{bank:'First Bank',accountNo:'***3301',accountName:'GreenLeaf Farm'},scheduledDate:'Oct 20, 2024',description:'Oct earnings · 6 orders',ordersCount:6,fees:6720,net:77280,processedAt:'Oct 21, 2024',bankRef:'FBN/TXN/202410212204'},
];
const STATUS_META={pending:{color:'amber',label:'Pending'},on_hold:{color:'red',label:'On Hold'},processed:{color:'green',label:'Processed'},failed:{color:'red',label:'Failed'}};
const ROLE_COLORS={farmer:'green',transporter:'amber',buyer:'blue'};

export default function PayoutManagementPage() {
  const {toast}=useToast();
  const [payouts,setPayouts]=useState(DEMO);
  const [tab,setTab]=useState('all');
  const [selected,setSelected]=useState(new Set());
  const [processModal,setProcessModal]=useState(null);
  const [holdModal,setHoldModal]=useState(null);
  const [bulkModal,setBulkModal]=useState(false);
  const [processForm,setProcessForm]=useState({bankRef:''});
  const [holdForm,setHoldForm]=useState({reason:''});
  const [saving,setSaving]=useState(false);

  const toggleSelect=(id)=>setSelected(s=>{const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n;});
  const toggleAll=()=>{ const pending=displayed.filter(p=>p.status==='pending').map(p=>p._id); setSelected(s=>s.size===pending.length?new Set():new Set(pending)); };

  const process=async()=>{
    if(!processForm.bankRef) return toast.error('Bank reference required.');
    setSaving(true);
    await v20Api.payoutProcess(processModal._id,{bankRef:processForm.bankRef});
    setPayouts(p=>p.map(x=>x._id===processModal._id?{...x,status:'processed',bankRef:processForm.bankRef,processedAt:'Now'}:x));
    toast.success(`₦${processModal.net.toLocaleString()} processed to ${processModal.recipient.name}!`);
    setProcessModal(null); setProcessForm({bankRef:''}); setSaving(false);
  };
  const hold=async()=>{
    if(!holdForm.reason) return toast.error('Hold reason required.');
    setSaving(true);
    await v20Api.payoutHold(holdModal._id,{reason:holdForm.reason});
    setPayouts(p=>p.map(x=>x._id===holdModal._id?{...x,status:'on_hold',holdReason:holdForm.reason}:x));
    toast.success('Payout placed on hold.'); setHoldModal(null); setHoldForm({reason:''}); setSaving(false);
  };
  const release=async(id)=>{
    await v20Api.payoutRelease(id);
    setPayouts(p=>p.map(x=>x._id===id?{...x,status:'pending',holdReason:null}:x));
    toast.success('Payout released from hold.');
  };
  const bulkProcess=async()=>{
    setSaving(true);
    await v20Api.payoutBulk({payoutIds:[...selected]});
    setPayouts(p=>p.map(x=>selected.has(x._id)?{...x,status:'processed',processedAt:'Now'}:x));
    toast.success(`${selected.size} payouts processed!`); setSelected(new Set()); setBulkModal(false); setSaving(false);
  };

  const displayed=tab==='all'?payouts:payouts.filter(p=>p.status===tab);
  const pendingTotal=payouts.filter(p=>p.status==='pending').reduce((s,p)=>s+p.net,0);
  const processedTotal=payouts.filter(p=>p.status==='processed').reduce((s,p)=>s+p.net,0);
  const holdTotal=payouts.filter(p=>p.status==='on_hold').reduce((s,p)=>s+p.net,0);
  const selectedPayouts=payouts.filter(p=>selected.has(p._id));
  const selectedTotal=selectedPayouts.reduce((s,p)=>s+p.net,0);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💸 Payout Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Process · Hold · Release · Bulk actions — v20 Ultimate</p></div>
        {selected.size>0&&<Button onClick={()=>setBulkModal(true)}>💸 Bulk Process ({selected.size}) · ₦{(selectedTotal/1000).toFixed(0)}K</Button>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">Pending Payouts</p><p className="text-2xl font-extrabold">₦{(pendingTotal/1000000).toFixed(2)}M</p><p className="text-xs text-amber-100 mt-0.5">{payouts.filter(p=>p.status==='pending').length} recipients</p></div>
        <KPICard title="Processed"  value={`₦${(processedTotal/1000).toFixed(0)}K`} icon="✅" color="green" subtitle="This cycle"/>
        <KPICard title="On Hold"    value={`₦${(holdTotal/1000).toFixed(0)}K`} icon="⏸️" color="red" subtitle={`${payouts.filter(p=>p.status==='on_hold').length} payouts`}/>
        <KPICard title="Total Fees" value={`₦${(payouts.reduce((s,p)=>s+p.fees,0)/1000).toFixed(0)}K`} icon="📊" color="blue" subtitle="Platform revenue"/>
      </div>

      <Tabs tabs={[{value:'all',label:'All'},{value:'pending',label:'Pending'},{value:'on_hold',label:'On Hold'},{value:'processed',label:'Processed'}]} active={tab} onChange={setTab}/>

      {displayed.some(p=>p.status==='pending')&&(
        <div className="flex items-center gap-2">
          <button onClick={toggleAll} className="text-xs text-blue-600 underline">
            {selected.size===displayed.filter(p=>p.status==='pending').length?'Deselect all':'Select all pending'}
          </button>
          {selected.size>0&&<span className="text-xs text-[rgb(var(--c-muted))]">· {selected.size} selected · ₦{(selectedTotal/1000).toFixed(0)}K</span>}
        </div>
      )}

      <div className="space-y-3">
        {displayed.map(p=>{
          const sm=STATUS_META[p.status]||{color:'gray',label:p.status};
          const isSelected=selected.has(p._id);
          return (
            <div key={p._id} className={`p-4 rounded-2xl border-2 transition ${isSelected?'border-blue-400 bg-blue-50/20 dark:bg-blue-900/10':p.status==='on_hold'?'border-red-200 bg-red-50/10 dark:bg-red-900/10':p.status==='pending'?'border-amber-200':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div className="flex items-start gap-3">
                  {p.status==='pending'&&<input type="checkbox" checked={isSelected} onChange={()=>toggleSelect(p._id)} className="mt-1 accent-blue-500"/>}
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <code className="text-[10px] font-mono text-blue-600">{p.payoutId}</code>
                      <Badge color={sm.color} size="xs">{sm.label}</Badge>
                      <Badge color={ROLE_COLORS[p.recipient?.role]||'gray'} size="xs">{p.recipient?.role}</Badge>
                    </div>
                    <p className="font-bold">{p.recipient?.name}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{p.bankDetails?.bank} · {p.bankDetails?.accountNo}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{p.description} · Due: {p.scheduledDate}</p>
                    {p.holdReason&&<p className="text-xs text-red-600 mt-1 bg-red-50 dark:bg-red-900/10 px-2 py-1 rounded-lg">Hold: {p.holdReason}</p>}
                    {p.bankRef&&<p className="text-xs text-green-600 mt-1">Ref: {p.bankRef} · {p.processedAt}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-green-600">₦{p.net.toLocaleString()}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">Gross: ₦{p.amount.toLocaleString()}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">Fees: ₦{p.fees.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status==='pending'&&<Button size="xs" onClick={()=>{setProcessModal(p);setProcessForm({bankRef:''}); }}>💸 Process</Button>}
                {p.status==='pending'&&<Button variant="secondary" size="xs" onClick={()=>{setHoldModal(p);setHoldForm({reason:''});}}>⏸️ Hold</Button>}
                {p.status==='on_hold'&&<Button size="xs" onClick={()=>release(p._id)}>▶️ Release</Button>}
              </div>
            </div>
          );
        })}
        {displayed.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">💸</div><p>No payouts in this view.</p></div>}
      </div>

      {/* Process Modal */}
      <Modal isOpen={!!processModal} onClose={()=>setProcessModal(null)} title="💸 Process Payout" size="sm">
        {processModal&&(<div className="space-y-3">
          <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl text-sm">
            <p className="font-bold text-green-700">₦{processModal.net.toLocaleString()} to {processModal.recipient?.name}</p>
            <p className="text-xs mt-0.5">{processModal.bankDetails?.bank} · {processModal.bankDetails?.accountNo}</p>
          </div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Bank Reference *</label><input className={inp} value={processForm.bankRef} onChange={e=>setProcessForm(f=>({...f,bankRef:e.target.value}))} placeholder="e.g. GTB/TXN/20241101xxx"/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setProcessModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={process}>💸 Confirm & Process</Button></div>
        </div>)}
      </Modal>

      {/* Hold Modal */}
      <Modal isOpen={!!holdModal} onClose={()=>setHoldModal(null)} title="⏸️ Place on Hold" size="sm">
        <div className="space-y-3">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Reason *</label><textarea className={inp} rows={3} value={holdForm.reason} onChange={e=>setHoldForm(f=>({...f,reason:e.target.value}))} placeholder="Reason for holding this payout…"/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setHoldModal(null)}>Cancel</Button><Button variant="danger" size="sm" loading={saving} onClick={hold}>⏸️ Place on Hold</Button></div>
        </div>
      </Modal>

      {/* Bulk Process Modal */}
      <Modal isOpen={bulkModal} onClose={()=>setBulkModal(false)} title="💸 Bulk Process Payouts" size="sm">
        <div className="space-y-3">
          <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl text-sm">
            <p className="font-bold text-green-700">Processing {selected.size} payouts</p>
            <p className="text-xl font-black mt-1">₦{selectedTotal.toLocaleString()} total</p>
            <div className="mt-2 space-y-1">{selectedPayouts.map(p=><p key={p._id} className="text-xs">{p.recipient?.name} — ₦{p.net.toLocaleString()}</p>)}</div>
          </div>
          <p className="text-xs text-[rgb(var(--c-muted))]">This will mark all selected payouts as processed. Ensure bank transfers have been initiated before confirming.</p>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setBulkModal(false)}>Cancel</Button><Button size="sm" loading={saving} onClick={bulkProcess}>💸 Process All {selected.size}</Button></div>
        </div>
      </Modal>
    </div>
  );
}
