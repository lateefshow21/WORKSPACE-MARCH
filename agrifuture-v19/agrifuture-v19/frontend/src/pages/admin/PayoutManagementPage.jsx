import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';

const DEMO_PAYOUTS=[
  {_id:'py1',recipient:'Emeka Obi',          role:'farmer',     amount:1892000,status:'pending',  ordersCount:12,period:'Oct 2024',bankName:'Access Bank',accountNo:'0123456789',accountName:'Emeka Obi',         createdAt:'2024-10-15'},
  {_id:'py2',recipient:'Kola Express Ltd',   role:'transporter',amount:364000, status:'pending',  jobsCount:8,   period:'Oct 2024',bankName:'GTBank',      accountNo:'0987654321',accountName:'Kola Express Ltd',   createdAt:'2024-10-15'},
  {_id:'py3',recipient:'Adamu Sule',          role:'farmer',     amount:642000, status:'processed',ordersCount:6, period:'Oct 2024',bankName:'Zenith Bank', accountNo:'0112233445',accountName:'Adamu Sule',         processedAt:'2024-10-14',reference:'ZPAY-20241014-001',createdAt:'2024-10-01'},
  {_id:'py4',recipient:'SwiftMove Logistics', role:'transporter',amount:168000, status:'on_hold',  jobsCount:4,   period:'Oct 2024',bankName:'First Bank',  accountNo:'0445566778',accountName:'SwiftMove Logistics',holdReason:'Dispute DSP-2024-00041 pending',createdAt:'2024-10-12'},
  {_id:'py5',recipient:'Yakubu Lawan',        role:'farmer',     amount:1056000,status:'pending',  ordersCount:8, period:'Oct 2024',bankName:'UBA',         accountNo:'0334455667',accountName:'Yakubu Lawan',        createdAt:'2024-10-15'},
  {_id:'py6',recipient:'Adeola Fashola',      role:'farmer',     amount:480000, status:'pending',  ordersCount:4, period:'Oct 2024',bankName:'GTBank',       accountNo:'0556677889',accountName:'Adeola Fashola',     createdAt:'2024-10-15'},
];
const STATUS_META={pending:{color:'amber',label:'Pending'},processed:{color:'green',label:'Processed'},on_hold:{color:'red',label:'On Hold'},failed:{color:'red',label:'Failed'}};
const ROLE_COLORS={farmer:'green',transporter:'amber',buyer:'blue'};

export default function PayoutManagementPage() {
  const {toast}=useToast();
  const [payouts,setPayouts]=useState(DEMO_PAYOUTS);
  const [tab,setTab]=useState('pending');
  const [selected,setSelected]=useState([]);
  const [processModal,setProcessModal]=useState(null);
  const [bulkModal,setBulkModal]=useState(false);
  const [holdModal,setHoldModal]=useState(null);
  const [reference,setReference]=useState(`PAY-${Date.now()}`);
  const [holdReason,setHoldReason]=useState('');
  const [saving,setSaving]=useState(false);
  const [searchTerm,setSearchTerm]=useState('');

  useEffect(()=>{
    fetch('/api/payouts',{credentials:'include'}).then(r=>r.json()).then(d=>{if(d.data?.payouts?.length)setPayouts(d.data.payouts);}).catch(()=>{});
  },[]);

  const filtered=payouts.filter(p=>{
    const matchTab=tab==='all'?true:p.status===tab;
    const matchSearch=!searchTerm||p.recipient.toLowerCase().includes(searchTerm.toLowerCase());
    return matchTab&&matchSearch;
  });
  const pendingPayouts=payouts.filter(p=>p.status==='pending');
  const pendingAmount=pendingPayouts.reduce((s,p)=>s+p.amount,0);
  const processedAmount=payouts.filter(p=>p.status==='processed').reduce((s,p)=>s+p.amount,0);

  const processSingle=async()=>{
    if(!processModal) return; setSaving(true);
    await fetch(`/api/payouts/${processModal._id}/process`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({reference})});
    setPayouts(p=>p.map(x=>x._id===processModal._id?{...x,status:'processed',processedAt:new Date().toISOString(),reference}:x));
    toast.success(`✅ Payout to ${processModal.recipient} processed!`); setProcessModal(null); setSaving(false);
  };
  const processBulk=async()=>{
    if(selected.length===0) return; setSaving(true);
    await fetch('/api/payouts/bulk-process',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({ids:selected,reference:`BULK-${Date.now()}`,})});
    setPayouts(p=>p.map(x=>selected.includes(x._id)?{...x,status:'processed',processedAt:new Date().toISOString()}:x));
    toast.success(`✅ ${selected.length} payouts processed!`); setBulkModal(false); setSelected([]); setSaving(false);
  };
  const putOnHold=async()=>{
    if(!holdModal||!holdReason) return; setSaving(true);
    await fetch(`/api/payouts/${holdModal._id}/hold`,{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({reason:holdReason})});
    setPayouts(p=>p.map(x=>x._id===holdModal._id?{...x,status:'on_hold',holdReason}:x));
    toast.success('Payout placed on hold.'); setHoldModal(null); setHoldReason(''); setSaving(false);
  };
  const release=async(id)=>{
    await fetch(`/api/payouts/${id}/release`,{method:'PATCH',credentials:'include'});
    setPayouts(p=>p.map(x=>x._id===id?{...x,status:'pending',holdReason:undefined}:x));
    toast.success('Payout released — back to pending.');
  };

  const toggleSelect=id=>setSelected(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);
  const selectAll=()=>setSelected(filtered.filter(p=>p.status==='pending').map(p=>p._id));
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💸 Payout Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Process farmer &amp; transporter payouts securely</p></div>
        <div className="flex gap-2">
          {selected.length>0&&<Button variant="success" size="sm" onClick={()=>setBulkModal(true)}>✅ Process {selected.length} Selected</Button>}
          <Button variant="secondary" size="sm" onClick={selectAll}>Select All Pending</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">Pending Payouts</p><p className="text-2xl font-extrabold">₦{(pendingAmount/1000000).toFixed(2)}M</p><p className="text-xs mt-1 text-amber-100">{pendingPayouts.length} recipients</p></div>
        <KPICard title="Processed (Oct)"  value={`₦${(processedAmount/1000).toFixed(0)}K`} icon="✅" color="green"  subtitle="1 processed this cycle"/>
        <KPICard title="On Hold"          value={payouts.filter(p=>p.status==='on_hold').length} icon="⏸️" color="red" subtitle="Disputes or review"/>
        <KPICard title="Total Payouts"    value={payouts.length}  icon="📊" color="purple" subtitle="This period"/>
      </div>

      <div className="flex gap-3 items-center flex-wrap">
        <Tabs tabs={[{value:'pending',label:'⏳ Pending'},{value:'processed',label:'✅ Processed'},{value:'on_hold',label:'⏸️ On Hold'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>
        <input className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 w-44 ml-auto" placeholder="🔍 Search recipient…" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/>
      </div>

      <div className="space-y-2">
        {filtered.map(p=>{
          const sm=STATUS_META[p.status]||{color:'gray',label:p.status};
          const isSel=selected.includes(p._id);
          return (
            <div key={p._id} className={`p-4 rounded-2xl border-2 transition ${isSel?'border-green-400 bg-green-50 dark:bg-green-900/10':'border-[rgb(var(--c-border))]'} hover:shadow-sm`}>
              <div className="flex items-center gap-3 flex-wrap">
                {p.status==='pending'&&<input type="checkbox" checked={isSel} onChange={()=>toggleSelect(p._id)} className="w-4 h-4 accent-green-500 shrink-0"/>}
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white shrink-0 ${p.role==='farmer'?'bg-green-500':'bg-amber-500'}`}>{p.recipient[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold">{p.recipient}</span>
                    <Badge color={ROLE_COLORS[p.role]||'gray'} size="xs">{p.role}</Badge>
                    <Badge color={sm.color} size="xs">{sm.label}</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{p.bankName} · {p.accountNo} · {p.period}</p>
                  {p.holdReason&&<p className="text-xs text-red-600 mt-0.5">⏸️ Hold: {p.holdReason}</p>}
                  {p.reference&&<p className="text-[10px] text-green-600 mt-0.5">Ref: {p.reference}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-black">₦{p.amount.toLocaleString()}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{p.ordersCount||p.jobsCount||0} {p.role==='farmer'?'orders':'jobs'}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {p.status==='pending'&&<><Button variant="success" size="xs" onClick={()=>{setProcessModal(p);setReference(`PAY-${Date.now()}`);}}>✅ Process</Button><Button variant="secondary" size="xs" onClick={()=>{setHoldModal(p);setHoldReason('');}}>⏸️ Hold</Button></>}
                  {p.status==='on_hold'&&<Button variant="warning" size="xs" onClick={()=>release(p._id)}>▶️ Release</Button>}
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">💸</div><p>No payouts in this view.</p></div>}
      </div>

      {/* PROCESS SINGLE */}
      <Modal isOpen={!!processModal} onClose={()=>setProcessModal(null)} title="✅ Process Payout" size="sm">
        {processModal&&<div className="space-y-4">
          <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl text-sm">
            <p><strong>{processModal.recipient}</strong> · {processModal.bankName}</p>
            <p className="text-[rgb(var(--c-muted))]">{processModal.accountName} · {processModal.accountNo}</p>
            <p className="text-lg font-black text-green-600 mt-1">₦{processModal.amount.toLocaleString()}</p>
          </div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Payment Reference</label><input className={inp} value={reference} onChange={e=>setReference(e.target.value)} placeholder="PAY-2024-XXXX"/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setProcessModal(null)}>Cancel</Button><Button variant="success" size="sm" loading={saving} onClick={processSingle}>Confirm &amp; Process</Button></div>
        </div>}
      </Modal>

      {/* BULK PROCESS */}
      <Modal isOpen={bulkModal} onClose={()=>setBulkModal(false)} title={`✅ Bulk Process ${selected.length} Payouts`} size="sm">
        <div className="space-y-4">
          <p className="text-sm">Processing <strong>{selected.length}</strong> payouts totalling <strong>₦{payouts.filter(p=>selected.includes(p._id)).reduce((s,p)=>s+p.amount,0).toLocaleString()}</strong></p>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setBulkModal(false)}>Cancel</Button><Button variant="success" size="sm" loading={saving} onClick={processBulk}>Process All</Button></div>
        </div>
      </Modal>

      {/* HOLD */}
      <Modal isOpen={!!holdModal} onClose={()=>setHoldModal(null)} title="⏸️ Put Payout On Hold" size="sm">
        {holdModal&&<div className="space-y-3">
          <p className="text-sm">Hold reason for <strong>{holdModal.recipient}</strong>:</p>
          <textarea className={inp} rows={3} value={holdReason} onChange={e=>setHoldReason(e.target.value)} placeholder="e.g. Dispute pending, compliance review, account verification needed…"/>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setHoldModal(null)}>Cancel</Button><Button variant="warning" size="sm" loading={saving} onClick={putOnHold} disabled={!holdReason}>⏸️ Place on Hold</Button></div>
        </div>}
      </Modal>
    </div>
  );
}
