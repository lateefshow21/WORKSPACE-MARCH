import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const api = (url,m='GET',b) => { const t=localStorage.getItem('agri_token'); return fetch(url,{method:m,headers:{'Content-Type':'application/json',Authorization:`Bearer ${t}`},body:b?JSON.stringify(b):undefined}).then(r=>r.json()).catch(()=>({})); };

const STATUS_COLOR = { pending:'amber', processed:'green', on_hold:'red' };
const DEMO = [
  { _id:'py1', type:'farmer_payout', recipient:{name:'Emeka Agrifuture',role:'farmer',bank:'Access Bank',accountNo:'0123456789',accountName:'Agrifuture Farm Enterprise'}, grossAmount:1988000, platformFee:96000, netAmount:1892000, status:'pending', dueDate:'2024-10-17', currency:'NGN', createdAt:'2024-10-15' },
  { _id:'py2', type:'transporter_payout', recipient:{name:'ABC Haulage Ltd',role:'transporter',bank:'GTBank',accountNo:'0234567890',accountName:'ABC Haulage Nigeria Ltd'}, grossAmount:350000, platformFee:28000, netAmount:322000, status:'processed', dueDate:'2024-10-14', processedAt:'2024-10-14T14:00Z', txRef:'TXN-2024-10-14-0042', currency:'NGN', createdAt:'2024-10-14' },
  { _id:'py3', type:'farmer_payout', recipient:{name:'Plateau Veg Farm',role:'farmer',bank:'First Bank',accountNo:'2012345678',accountName:'Plateau Vegetable Farm'}, grossAmount:425000, platformFee:20250, netAmount:404750, status:'pending', dueDate:'2024-10-18', currency:'NGN', createdAt:'2024-10-15' },
  { _id:'py4', type:'transporter_payout', recipient:{name:'Kola Express',role:'transporter',bank:'Zenith Bank',accountNo:'1023456789',accountName:'Kola Express Logistics'}, grossAmount:100000, platformFee:8000, netAmount:92000, status:'on_hold', holdReason:'Dispute DSP-002400 pending', dueDate:'2024-10-16', currency:'NGN', createdAt:'2024-10-13' },
];
const MONTHLY_PAYOUTS = [
  {m:'May',paid:1840000,fee:148000},{m:'Jun',paid:2480000,fee:198400},{m:'Jul',paid:2190000,fee:175200},
  {m:'Aug',paid:3180000,fee:254400},{m:'Sep',paid:2940000,fee:235200},{m:'Oct',paid:3720000,fee:297600},
];

export default function PayoutManagementPage() {
  const { toast } = useToast();
  const [payouts, setPayouts] = useState(DEMO);
  const [selected, setSelected] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [tab, setTab] = useState('payouts');
  const [processModal, setProcessModal] = useState(null);
  const [holdModal, setHoldModal] = useState(null);
  const [bulkModal, setBulkModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [holdReason, setHoldReason] = useState('');
  const [processMethod, setProcessMethod] = useState('bank_transfer');

  useEffect(() => { api('/api/payouts').then(r=>{ if(r.data?.payouts?.length) setPayouts(r.data.payouts); }); }, []);

  const processPayout = async (payout) => {
    setSaving(true);
    const r = await api(`/api/payouts/${payout._id}/process`,'POST',{method:processMethod});
    setSaving(false);
    setPayouts(p=>p.map(x=>x._id===payout._id?{...x,status:'processed',txRef:`TXN-${Date.now()}`,processedAt:new Date().toISOString()}:x));
    toast.success(`✅ ₦${payout.netAmount.toLocaleString()} sent to ${payout.recipient.name}`);
    setProcessModal(null);
  };

  const holdPayout = async (payout) => {
    if (!holdReason) return toast.error('Provide hold reason');
    setSaving(true);
    await api(`/api/payouts/${payout._id}/hold`,'PATCH',{reason:holdReason});
    setSaving(false);
    setPayouts(p=>p.map(x=>x._id===payout._id?{...x,status:'on_hold',holdReason}:x));
    toast.success('Payout placed on hold');
    setHoldModal(null); setHoldReason('');
  };

  const bulkProcess = async () => {
    if (!selected.length) return toast.error('Select payouts to process');
    setSaving(true);
    await api('/api/payouts/bulk-process','POST',{ids:selected,method:processMethod});
    setSaving(false);
    setPayouts(p=>p.map(x=>selected.includes(x._id)?{...x,status:'processed',txRef:`TXN-${Date.now()}`}:x));
    toast.success(`✅ ${selected.length} payouts processed!`);
    setSelected([]); setBulkModal(false);
  };

  const toggleSelect = (id) => setSelected(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);

  const filtered = filterStatus==='all'?payouts:payouts.filter(p=>p.status===filterStatus);
  const pending = payouts.filter(p=>p.status==='pending');
  const totalPending = pending.reduce((s,p)=>s+p.netAmount,0);
  const platformRevenue = MONTHLY_PAYOUTS.reduce((s,m)=>s+m.fee,0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💸 Payout Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Process farmer & transporter payouts · Revenue tracking · Hold management</p></div>
        <div className="flex gap-2">
          {selected.length>0&&<button onClick={()=>setBulkModal(true)} className="px-3 py-2 text-xs font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">⚡ Process {selected.length} Selected</button>}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Pending Payouts" value={pending.length} icon="⏳" color="amber" subtitle={`₦${(totalPending/1000000).toFixed(2)}M due`}/>
        <KPICard title="Processed Today" value={payouts.filter(p=>p.status==='processed').length} icon="✅" color="green"/>
        <KPICard title="On Hold" value={payouts.filter(p=>p.status==='on_hold').length} icon="🔒" color="red"/>
        <KPICard title="Platform Revenue (6mo)" value={`₦${(platformRevenue/1000000).toFixed(2)}M`} icon="💰" color="blue"/>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {[['payouts','💸 Payouts'],['revenue','📊 Platform Revenue']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-indigo-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
        {tab==='payouts'&&<div className="ml-auto flex gap-1.5">
          {['all','pending','processed','on_hold'].map(s=>(
            <button key={s} onClick={()=>setFilterStatus(s)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${filterStatus===s?'bg-indigo-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{s.replace('_',' ')}</button>
          ))}
        </div>}
      </div>

      {tab==='payouts' && (
        <div className="space-y-3">
          {filtered.map(p=>(
            <div key={p._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 ${p.status==='on_hold'?'border-red-200 dark:border-red-900/40':p.status==='pending'?'border-amber-200 dark:border-amber-900/40':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-start gap-3">
                {p.status==='pending'&&<input type="checkbox" checked={selected.includes(p._id)} onChange={()=>toggleSelect(p._id)} className="mt-1 rounded shrink-0"/>}
                <div className="flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-extrabold">{p.recipient.name}</p>
                        <Badge color={p.recipient.role==='farmer'?'green':'amber'} size="xs">{p.recipient.role}</Badge>
                        <Badge color={STATUS_COLOR[p.status]||'gray'} dot size="xs">{p.status.replace('_',' ')}</Badge>
                      </div>
                      <p className="text-xs text-[rgb(var(--c-muted))]">{p.recipient.bank} · {p.recipient.accountNo} · {p.recipient.accountName}</p>
                      {p.holdReason&&<p className="text-xs text-red-500 font-medium mt-0.5">Hold: {p.holdReason}</p>}
                      {p.txRef&&<p className="text-xs text-green-600 font-mono mt-0.5">{p.txRef}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xl font-extrabold text-green-600">₦{p.netAmount.toLocaleString()}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">Gross: ₦{p.grossAmount.toLocaleString()} · Fee: ₦{p.platformFee.toLocaleString()}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">Due: {p.dueDate}</p>
                    </div>
                  </div>
                  {p.status==='pending'&&(
                    <div className="flex gap-2 mt-3">
                      <button onClick={()=>setProcessModal(p)} className="px-4 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">✅ Process</button>
                      <button onClick={()=>setHoldModal(p)} className="px-4 py-1.5 text-[10px] font-bold border border-red-300 text-red-600 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20">🔒 Hold</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab==='revenue' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📊 Monthly Platform Revenue">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={MONTHLY_PAYOUTS}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
                <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`]} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Bar dataKey="paid" fill="#6366f1" radius={[4,4,0,0]} name="Paid Out"/>
                <Bar dataKey="fee" fill="#10b981" radius={[4,4,0,0]} name="Platform Fee"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="💰 Revenue Breakdown">
            <div className="space-y-4 pt-2">
              {[['Farmer Commission (3%)',`₦${(MONTHLY_PAYOUTS.reduce((s,m)=>s+m.fee,0)*0.55/1000).toFixed(0)}K`,'green'],['Transporter Fee (8%)',`₦${(MONTHLY_PAYOUTS.reduce((s,m)=>s+m.fee,0)*0.45/1000).toFixed(0)}K`,'amber'],['Total Platform Revenue',`₦${(platformRevenue/1000000).toFixed(2)}M`,'blue']].map(([k,v,c])=>(
                <div key={k} className="flex justify-between items-center p-3 rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))]">
                  <span className="text-sm font-semibold">{k}</span>
                  <span className={`font-extrabold text-${c}-600`}>{v}</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* Process Modal */}
      <Modal isOpen={!!processModal} onClose={()=>setProcessModal(null)} title="✅ Process Payout" size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setProcessModal(null)}>Cancel</Button><Button onClick={()=>processPayout(processModal)} loading={saving}>Send ₦{processModal?.netAmount?.toLocaleString()}</Button></div>}>
        <div className="space-y-3">
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3"><p className="font-bold">{processModal?.recipient?.name}</p><p className="text-xs text-[rgb(var(--c-muted))]">{processModal?.recipient?.bank} · {processModal?.recipient?.accountNo}</p><p className="text-lg font-extrabold text-green-600 mt-1">₦{processModal?.netAmount?.toLocaleString()}</p></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Payment Method</label><select value={processMethod} onChange={e=>setProcessMethod(e.target.value)} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{['bank_transfer','paystack','flutterwave'].map(m=><option key={m} value={m}>{m.replace('_',' ')}</option>)}</select></div>
        </div>
      </Modal>

      {/* Bulk Process Modal */}
      <Modal isOpen={bulkModal} onClose={()=>setBulkModal(false)} title={`⚡ Bulk Process ${selected.length} Payouts`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setBulkModal(false)}>Cancel</Button><Button onClick={bulkProcess} loading={saving}>Process All</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm">Processing <strong>{selected.length}</strong> payouts totalling <strong className="text-green-600">₦{payouts.filter(p=>selected.includes(p._id)).reduce((s,p)=>s+p.netAmount,0).toLocaleString()}</strong></p>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Payment Method</label><select value={processMethod} onChange={e=>setProcessMethod(e.target.value)} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{['bank_transfer','paystack','flutterwave'].map(m=><option key={m} value={m}>{m.replace('_',' ')}</option>)}</select></div>
        </div>
      </Modal>

      {/* Hold Modal */}
      <Modal isOpen={!!holdModal} onClose={()=>setHoldModal(null)} title="🔒 Place Payout on Hold" size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setHoldModal(null)}>Cancel</Button><Button onClick={()=>holdPayout(holdModal)} loading={saving}>Place on Hold</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm">This will pause the payout for <strong>{holdModal?.recipient?.name}</strong> and notify them.</p>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Hold Reason *</label><textarea value={holdReason} onChange={e=>setHoldReason(e.target.value)} rows={3} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>
    </div>
  );
}
