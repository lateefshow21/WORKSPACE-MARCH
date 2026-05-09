import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal } from '../../components/ui/index.jsx';
import { v19Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'pa1',product:'Rice (FARO 44)',category:'grain',targetPrice:4500,direction:'below',currentPrice:4800,triggered:false,active:true,channels:['email','push'],createdAt:'2024-10-01',notes:'Buy 500kg if drops below target'},
  {_id:'pa2',product:'Dried Chilli',category:'spice',targetPrice:2600,direction:'above',currentPrice:2400,triggered:false,active:true,channels:['email'],createdAt:'2024-10-05',notes:'Sell indicator'},
  {_id:'pa3',product:'Irish Potato',category:'vegetable',targetPrice:700,direction:'below',currentPrice:750,triggered:true,active:false,channels:['sms','email'],createdAt:'2024-09-20',triggeredAt:'2024-10-10',notes:''},
];
const CATS=['grain','spice','vegetable','fruit','legume','tuber','herbs','oilseed','other'];

export default function PriceAlertsPage() {
  const {toast}=useToast();
  const [alerts,setAlerts]=useState(DEMO);
  const [addModal,setAddModal]=useState(false);
  const [editModal,setEditModal]=useState(null);
  const [form,setForm]=useState({product:'',category:'grain',targetPrice:'',direction:'below',channels:['email'],notes:''});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{v19Api.alertList().then(r=>{if(r.data?.data?.alerts?.length)setAlerts(r.data.data.alerts);});} ,[]);

  const active=alerts.filter(a=>a.active&&!a.triggered).length;
  const triggered=alerts.filter(a=>a.triggered).length;

  const save=async()=>{
    if(!form.product||!form.targetPrice) return toast.error('Product and price required.');
    setSaving(true);
    const r=editModal?await v19Api.alertUpdate(editModal._id,form):await v19Api.alertAdd(form);
    if(r.error) return toast.error(r.error);
    const item=r.data?.data?.alert||{_id:`pa${Date.now()}`,...form,triggered:false,active:true,createdAt:new Date()};
    if(editModal) setAlerts(p=>p.map(a=>a._id===editModal._id?{...a,...form}:a)); else setAlerts(p=>[item,...p]);
    toast.success(editModal?'Alert updated!':'Alert created!');
    setAddModal(false);setEditModal(null);setForm({product:'',category:'grain',targetPrice:'',direction:'below',channels:['email'],notes:''});
    setSaving(false);
  };
  const del=async(id)=>{
    await v19Api.alertDelete(id);
    setAlerts(p=>p.filter(a=>a._id!==id));
    toast.success('Alert deleted.');
  };
  const toggleChannel=(ch)=>setForm(f=>({...f,channels:f.channels.includes(ch)?f.channels.filter(x=>x!==ch):[...f.channels,ch]}));

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🔔 Price Alerts</h1><p className="text-sm text-[rgb(var(--c-muted))]">Get notified when crop prices hit your targets</p></div>
        <Button size="sm" onClick={()=>{setForm({product:'',category:'grain',targetPrice:'',direction:'below',channels:['email'],notes:''});setAddModal(true);}}>➕ New Alert</Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <KPICard title="Active Alerts"   value={active}   icon="🔔" color="blue"  subtitle="Monitoring now"/>
        <KPICard title="Triggered"       value={triggered}icon="⚡" color="amber" subtitle="Price target hit"/>
        <KPICard title="Total Alerts"    value={alerts.length} icon="📊" color="purple"/>
      </div>

      <div className="space-y-3">
        {alerts.map(a=>{
          const diff=Math.abs(a.currentPrice-a.targetPrice);
          const pct=Math.round(diff/a.targetPrice*100);
          const near=pct<=5&&!a.triggered;
          return (
            <div key={a._id} className={`p-4 rounded-2xl border-2 transition ${a.triggered?'border-amber-300 bg-amber-50 dark:bg-amber-900/10':a.active?'border-[rgb(var(--c-border))] hover:border-blue-200':'border-gray-200 opacity-60'}`}>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold">{a.product}</span>
                    <Badge color="blue" size="xs">{a.category}</Badge>
                    {a.triggered&&<Badge color="amber" size="xs" pulse dot>⚡ Triggered</Badge>}
                    {!a.active&&!a.triggered&&<Badge color="gray" size="xs">Paused</Badge>}
                    {near&&<Badge color="green" size="xs">🎯 Getting close</Badge>}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-[rgb(var(--c-muted))]">Alert when price goes</span>
                    <span className={`font-bold ${a.direction==='below'?'text-green-600':'text-red-600'}`}>{a.direction==='below'?'📉 below':'📈 above'} ₦{Number(a.targetPrice).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs mt-1 text-[rgb(var(--c-muted))]">
                    <span>Current: ₦{a.currentPrice.toLocaleString()}</span>
                    <span>Gap: ₦{diff.toLocaleString()} ({pct}%)</span>
                    <span>{(a.channels||[]).map(c=>c==='email'?'📧':c==='sms'?'📱':c==='push'?'🔔':'?').join(' ')}</span>
                  </div>
                  {a.notes&&<p className="text-xs text-[rgb(var(--c-muted))] mt-1 italic">{a.notes}</p>}
                  {a.triggeredAt&&<p className="text-xs text-amber-600 mt-1">⚡ Triggered on {a.triggeredAt}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="secondary" size="xs" onClick={()=>{setEditModal(a);setForm({product:a.product,category:a.category,targetPrice:String(a.targetPrice),direction:a.direction,channels:a.channels||['email'],notes:a.notes||''});}}>✏️ Edit</Button>
                  <Button variant="danger" size="xs" onClick={()=>del(a._id)}>🗑️</Button>
                </div>
              </div>
            </div>
          );
        })}
        {alerts.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">🔔</div><p>No alerts set. Create one to track prices.</p></div>}
      </div>

      <Modal isOpen={addModal||!!editModal} onClose={()=>{setAddModal(false);setEditModal(null);}} title={editModal?'✏️ Edit Price Alert':'➕ New Price Alert'} size="sm">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <F label="Product *"><input className={inp} value={form.product} onChange={e=>setForm(f=>({...f,product:e.target.value}))} placeholder="Rice FARO 44"/></F>
            <F label="Category"><select className={inp} value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{CATS.map(c=><option key={c}>{c}</option>)}</select></F>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <F label="Target Price (₦/kg) *"><input className={inp} type="number" value={form.targetPrice} onChange={e=>setForm(f=>({...f,targetPrice:e.target.value}))} placeholder="4500"/></F>
            <F label="Alert When Price Goes"><select className={inp} value={form.direction} onChange={e=>setForm(f=>({...f,direction:e.target.value}))}><option value="below">📉 Below target</option><option value="above">📈 Above target</option></select></F>
          </div>
          <F label="Notification Channels">
            <div className="flex gap-2 mt-1">
              {['email','sms','push'].map(ch=>(
                <button key={ch} onClick={()=>toggleChannel(ch)} className={`flex-1 py-2 text-xs font-semibold rounded-xl border-2 transition ${form.channels.includes(ch)?'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>
                  {ch==='email'?'📧 Email':ch==='sms'?'📱 SMS':'🔔 Push'}
                </button>
              ))}
            </div>
          </F>
          <F label="Notes (optional)"><input className={inp} value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder="e.g. Buy 500kg if drops below target"/></F>
          <div className="flex gap-2 justify-end pt-1"><Button variant="secondary" size="sm" onClick={()=>{setAddModal(false);setEditModal(null);}}>Cancel</Button><Button size="sm" loading={saving} onClick={save}>{editModal?'Save Changes':'Create Alert'}</Button></div>
        </div>
      </Modal>
    </div>
  );
}
