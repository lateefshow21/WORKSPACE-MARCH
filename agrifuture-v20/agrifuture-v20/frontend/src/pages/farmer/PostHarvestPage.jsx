import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const TYPE_META={warehouse:{icon:'🏚️',color:'blue'},cold_room:{icon:'❄️',color:'cyan'},drying:{icon:'☀️',color:'amber'},silo:{icon:'⬡',color:'purple'}};
const DEMO_STORAGE=[
  {_id:'st1',name:'Main Barn',    type:'warehouse',capacityKg:5000,usedKg:3200,tempC:'ambient',humidity:65,location:'Karu Farm, Nasarawa',contents:[{crop:'Rice FARO 44',qty:2000,harvestDate:'2024-09-01',shelfLife:'12mo',condition:'good',estimatedValue:9600000},{crop:'Dried Chilli',qty:1200,harvestDate:'2024-09-15',shelfLife:'18mo',condition:'good',estimatedValue:2880000}],alerts:[],lastInspection:'2024-10-01',insurance:{provider:'AIICO',policyNo:'AGR-2024-0142',expiresAt:'2025-01-31'}},
  {_id:'st2',name:'Cold Room A',  type:'cold_room', capacityKg:1000,usedKg:620, tempC:8,humidity:80,location:'Karu Farm, Nasarawa',contents:[{crop:'Irish Potato',qty:400,harvestDate:'2024-09-25',shelfLife:'3mo',condition:'good',estimatedValue:300000},{crop:'Fresh Pepper',qty:220,harvestDate:'2024-10-05',shelfLife:'2wk',condition:'good',estimatedValue:110000}],alerts:[{type:'humidity',message:'Humidity 80% — ventilate',severity:'warning'}],lastInspection:'2024-10-14'},
  {_id:'st3',name:'Drying Yard',  type:'drying',    capacityKg:2000,usedKg:800, tempC:'ambient',humidity:55,location:'Field 2',contents:[{crop:'Moringa (drying)',qty:800,harvestDate:'2024-10-10',shelfLife:'24mo',condition:'processing',estimatedValue:960000}],alerts:[],lastInspection:'2024-10-15'},
];
const DEMO_LOSSES=[
  {_id:'l1',month:'Sep',crop:'Rice FARO 44',    lossQty:45, lossValue:216000,cause:'Moisture damage',    stage:'storage',   preventable:true},
  {_id:'l2',month:'Oct',crop:'Fresh Tomato',    lossQty:120,lossValue:84000, cause:'Market delay',       stage:'transport', preventable:true},
  {_id:'l3',month:'Aug',crop:'Irish Potato',    lossQty:80, lossValue:60000, cause:'Pest infestation',   stage:'field',     preventable:false},
  {_id:'l4',month:'Oct',crop:'Dried Red Chilli',lossQty:20, lossValue:48000, cause:'Overheating',        stage:'transport', preventable:true},
];
const LOSS_BY_MONTH=[{m:'Jul',v:58000},{m:'Aug',v:72000},{m:'Sep',v:240000},{m:'Oct',v:148000}];
const COND_COLORS={good:'green',warning:'amber',critical:'red',processing:'indigo'};
const SEV_COLORS={warning:'amber',error:'red',info:'blue'};

export default function PostHarvestPage() {
  const { toast }=useToast();
  const [tab,setTab]=useState('storage');
  const [storage,setStorage]=useState(DEMO_STORAGE);
  const [losses,setLosses]=useState(DEMO_LOSSES);
  const [selected,setSelected]=useState(null);
  const [addModal,setAddModal]=useState(false);
  const [logModal,setLogModal]=useState(null);
  const [inspectModal,setInspectModal]=useState(null);
  const [lossModal,setLossModal]=useState(false);
  const [form,setForm]=useState({name:'',type:'warehouse',capacityKg:'',location:'',tempC:'ambient',humidity:''});
  const [logForm,setLogForm]=useState({action:'in',crop:'',qty:'',weightKg:'',notes:''});
  const [inspForm,setInspForm]=useState({temperature:'',humidity:'',condition:'good',issues:'',inspector:''});
  const [lossForm,setLossForm]=useState({crop:'',lossQty:'',lossValue:'',cause:'',stage:'storage',preventable:true,month:new Date().toLocaleString('default',{month:'short'})});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{
    fetch('/api/post-harvest/storage',{credentials:'include'}).then(r=>r.json()).then(d=>{ if(d.data?.storage?.length) setStorage(d.data.storage); }).catch(()=>{});
    fetch('/api/post-harvest/losses',{credentials:'include'}).then(r=>r.json()).then(d=>{ if(d.data?.losses?.length) setLosses(d.data.losses); }).catch(()=>{});
  },[]);

  const totalCapacity=storage.reduce((s,st)=>s+st.capacityKg,0);
  const totalUsed=storage.reduce((s,st)=>s+st.usedKg,0);
  const totalValue=storage.reduce((s,st)=>s+st.contents.reduce((x,c)=>x+(c.estimatedValue||0),0),0);
  const totalAlerts=storage.reduce((s,st)=>s+(st.alerts?.length||0),0);
  const totalLossValue=losses.reduce((s,l)=>s+l.lossValue,0);
  const preventable=losses.filter(l=>l.preventable).reduce((s,l)=>s+l.lossValue,0);

  const addStorage=async()=>{
    setSaving(true);
    try{
      const r=await fetch('/api/post-harvest/storage',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({...form,capacityKg:Number(form.capacityKg),humidity:Number(form.humidity),contents:[],alerts:[]})});
      const d=await r.json();
      if(d.data?.storage) setStorage(p=>[...p,d.data.storage]);
      toast.success('Storage facility added!');setAddModal(false);setForm({name:'',type:'warehouse',capacityKg:'',location:'',tempC:'ambient',humidity:''});
    }catch(e){toast.error('Failed to add storage');}
    setSaving(false);
  };

  const logEntry=async()=>{
    if(!logModal) return; setSaving(true);
    try{
      await fetch(`/api/post-harvest/storage/${logModal._id}/log-entry`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(logForm)});
      toast.success('Entry logged!'); setLogModal(null); setLogForm({action:'in',crop:'',qty:'',weightKg:'',notes:''});
    }catch{ toast.error('Failed to log'); }
    setSaving(false);
  };

  const submitInspect=async()=>{
    if(!inspectModal) return; setSaving(true);
    try{
      await fetch(`/api/post-harvest/storage/${inspectModal._id}/inspect`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(inspForm)});
      setStorage(p=>p.map(s=>s._id===inspectModal._id?{...s,lastInspection:new Date().toISOString().split('T')[0]}:s));
      toast.success('Inspection logged!'); setInspectModal(null); setInspForm({temperature:'',humidity:'',condition:'good',issues:'',inspector:''});
    }catch{ toast.error('Failed.'); }
    setSaving(false);
  };

  const addLoss=async()=>{
    setSaving(true);
    try{
      const r=await fetch('/api/post-harvest/losses',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({...lossForm,lossQty:Number(lossForm.lossQty),lossValue:Number(lossForm.lossValue)})});
      const d=await r.json();
      if(d.data?.loss) setLosses(p=>[d.data.loss,...p]);
      toast.success('Loss recorded.');setLossModal(false);setLossForm({crop:'',lossQty:'',lossValue:'',cause:'',stage:'storage',preventable:true,month:new Date().toLocaleString('default',{month:'short'})});
    }catch{ toast.error('Failed'); }
    setSaving(false);
  };

  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🌽 Post-Harvest Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Storage, loss tracking &amp; quality monitoring — v20 Ultimate</p></div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={()=>setLossModal(true)}>📉 Record Loss</Button>
          <Button size="sm" onClick={()=>setAddModal(true)}>➕ Add Storage</Button>
        </div>
      </div>

      {totalAlerts>0&&<div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm font-medium dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300"><span>⚠️</span><span>{totalAlerts} storage alert{totalAlerts>1?'s':''} require attention</span></div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Storage Utilisation" value={`${Math.round(totalUsed/totalCapacity*100)}%`} icon="🏚️" color="blue"  subtitle={`${(totalUsed/1000).toFixed(1)}t of ${(totalCapacity/1000).toFixed(1)}t`}/>
        <KPICard title="Stock Value" value={`₦${(totalValue/1000000).toFixed(1)}M`} icon="💰" color="green" subtitle="Estimated market value"/>
        <KPICard title="Total Losses (Oct)" value={`₦${(totalLossValue/1000).toFixed(0)}K`} icon="📉" color="red"   subtitle={`${Math.round(preventable/totalLossValue*100)}% preventable`}/>
        <KPICard title="Storage Units" value={storage.length} icon="🏗️" color="purple" subtitle={`${totalAlerts} alerts`}/>
      </div>

      <Tabs tabs={[{value:'storage',label:'🏚️ Storage'},{value:'losses',label:'📉 Losses'},{value:'analytics',label:'📊 Analytics'}]} active={tab} onChange={setTab}/>

      {tab==='storage' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {storage.map(st=>{
            const pct=Math.round(st.usedKg/st.capacityKg*100);
            const meta=TYPE_META[st.type]||{icon:'🏚️',color:'gray'};
            return (
              <div key={st._id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] space-y-3 hover:shadow-md transition cursor-pointer" onClick={()=>setSelected(st)}>
                <div className="flex items-start justify-between">
                  <div><span className="text-xl mr-1">{meta.icon}</span><span className="font-bold">{st.name}</span></div>
                  <Badge color={st.alerts?.length>0?'amber':'green'} dot size="xs">{st.alerts?.length>0?`${st.alerts.length} alert`:'OK'}</Badge>
                </div>
                <div className="text-xs text-[rgb(var(--c-muted))]">📍 {st.location}</div>
                {/* utilisation bar */}
                <div>
                  <div className="flex justify-between text-[10px] mb-1"><span className="text-[rgb(var(--c-muted))]">Utilisation</span><span className="font-bold">{pct}%</span></div>
                  <div className="h-2 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${pct>85?'bg-red-500':pct>60?'bg-amber-400':'bg-green-500'}`} style={{width:`${pct}%`}}/>
                  </div>
                  <div className="flex justify-between text-[9px] mt-1 text-[rgb(var(--c-muted))]"><span>{st.usedKg.toLocaleString()} kg used</span><span>{(st.capacityKg-st.usedKg).toLocaleString()} kg free</span></div>
                </div>
                {/* env */}
                <div className="flex gap-2 text-[10px]">
                  <span className="px-2 py-1 bg-[rgb(var(--c-bg))] rounded-lg">🌡️ {st.tempC==='ambient'?'Ambient':`${st.tempC}°C`}</span>
                  <span className="px-2 py-1 bg-[rgb(var(--c-bg))] rounded-lg">💧 {st.humidity}% RH</span>
                </div>
                {/* contents */}
                <div className="space-y-1">
                  {st.contents.slice(0,2).map((c,i)=>(
                    <div key={i} className="flex items-center justify-between text-xs px-2 py-1.5 bg-[rgb(var(--c-bg))] rounded-lg">
                      <span className="font-medium truncate">{c.crop}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[rgb(var(--c-muted))]">{c.qty} kg</span>
                        <Badge color={COND_COLORS[c.condition]||'gray'} size="xs">{c.condition}</Badge>
                      </div>
                    </div>
                  ))}
                  {st.contents.length>2&&<p className="text-[10px] text-[rgb(var(--c-muted))] text-center">+{st.contents.length-2} more items</p>}
                </div>
                {/* alerts */}
                {st.alerts?.map((a,i)=>(
                  <div key={i} className="flex items-center gap-2 px-2 py-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-xs text-amber-700 dark:text-amber-400">
                    <span>⚠️</span><span>{a.message}</span>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <Button variant="secondary" size="xs" onClick={e=>{e.stopPropagation();setLogModal(st);}}>📝 Log Entry</Button>
                  <Button variant="secondary" size="xs" onClick={e=>{e.stopPropagation();setInspectModal(st);}}>🔍 Inspect</Button>
                </div>
              </div>
            );
          })}
          {storage.length===0&&<div className="col-span-3 text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-3">🏚️</div><p>No storage facilities added yet.</p><Button className="mt-3" size="sm" onClick={()=>setAddModal(true)}>Add First Storage</Button></div>}
        </div>
      )}

      {tab==='losses' && (
        <div className="space-y-4">
          <div className="flex justify-end"><Button size="sm" onClick={()=>setLossModal(true)}>📉 Record Loss</Button></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
                {['Month','Crop','Loss Qty','Loss Value','Cause','Stage','Preventable'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
              </tr></thead>
              <tbody>
                {losses.map(l=>(
                  <tr key={l._id} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">
                    <td className="py-2.5 pr-4 font-medium">{l.month}</td>
                    <td className="py-2.5 pr-4">{l.crop}</td>
                    <td className="py-2.5 pr-4">{l.lossQty} kg</td>
                    <td className="py-2.5 pr-4 font-semibold text-red-600">₦{l.lossValue.toLocaleString()}</td>
                    <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">{l.cause}</td>
                    <td className="py-2.5 pr-4"><Badge color={l.stage==='storage'?'blue':l.stage==='transport'?'amber':'red'} size="xs">{l.stage}</Badge></td>
                    <td className="py-2.5"><Badge color={l.preventable?'green':'gray'} size="xs">{l.preventable?'Yes':'No'}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 bg-red-50 dark:bg-red-900/10 rounded-xl text-sm">
            <span className="font-bold text-red-700 dark:text-red-400">Total Loss: ₦{totalLossValue.toLocaleString()}</span>
            <span className="text-[rgb(var(--c-muted))] ml-4">Preventable: ₦{preventable.toLocaleString()} ({Math.round(preventable/totalLossValue*100)}%)</span>
          </div>
        </div>
      )}

      {tab==='analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📉 Monthly Loss Value">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={LOSS_BY_MONTH}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:9}} width={50}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Bar dataKey="v" fill="#f87171" radius={[4,4,0,0]} name="Loss Value"/></BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📦 Storage Utilisation">
            <div className="space-y-3 pt-2">
              {storage.map(st=>(
                <div key={st._id} className="flex items-center gap-3">
                  <span className="text-xs w-28 shrink-0 truncate">{st.name}</span>
                  <div className="flex-1 h-3 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${Math.round(st.usedKg/st.capacityKg*100)>85?'bg-red-500':'bg-green-500'}`} style={{width:`${Math.round(st.usedKg/st.capacityKg*100)}%`}}/>
                  </div>
                  <span className="text-xs font-bold w-10 text-right">{Math.round(st.usedKg/st.capacityKg*100)}%</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* ADD STORAGE MODAL */}
      <Modal isOpen={addModal} onClose={()=>setAddModal(false)} title="➕ Add Storage Facility" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <F label="Facility Name *"><input className={inp} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. Cold Store B"/></F>
            <F label="Type"><select className={inp} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}><option value="warehouse">Warehouse</option><option value="cold_room">Cold Room</option><option value="drying">Drying Yard</option><option value="silo">Silo</option></select></F>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <F label="Capacity (kg) *"><input className={inp} type="number" value={form.capacityKg} onChange={e=>setForm(f=>({...f,capacityKg:e.target.value}))} placeholder="5000"/></F>
            <F label="Humidity (%)"><input className={inp} type="number" value={form.humidity} onChange={e=>setForm(f=>({...f,humidity:e.target.value}))} placeholder="65"/></F>
          </div>
          <F label="Location"><input className={inp} value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))} placeholder="e.g. Karu Farm, Nasarawa"/></F>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="secondary" size="sm" onClick={()=>setAddModal(false)}>Cancel</Button>
            <Button size="sm" loading={saving} onClick={addStorage}>Add Facility</Button>
          </div>
        </div>
      </Modal>

      {/* LOG ENTRY MODAL */}
      <Modal isOpen={!!logModal} onClose={()=>setLogModal(null)} title={`📝 Log Entry — ${logModal?.name}`} size="sm">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <F label="Action"><select className={inp} value={logForm.action} onChange={e=>setLogForm(f=>({...f,action:e.target.value}))}><option value="in">Stock In</option><option value="out">Stock Out</option><option value="moved">Moved</option><option value="disposed">Disposed</option></select></F>
            <F label="Crop"><input className={inp} value={logForm.crop} onChange={e=>setLogForm(f=>({...f,crop:e.target.value}))} placeholder="Rice FARO 44"/></F>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <F label="Qty (units)"><input className={inp} type="number" value={logForm.qty} onChange={e=>setLogForm(f=>({...f,qty:e.target.value}))} placeholder="50"/></F>
            <F label="Weight (kg)"><input className={inp} type="number" value={logForm.weightKg} onChange={e=>setLogForm(f=>({...f,weightKg:e.target.value}))} placeholder="2500"/></F>
          </div>
          <F label="Notes (optional)"><textarea className={inp} rows={2} value={logForm.notes} onChange={e=>setLogForm(f=>({...f,notes:e.target.value}))} placeholder="e.g. Batch from field F1"/></F>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" size="sm" onClick={()=>setLogModal(null)}>Cancel</Button>
            <Button size="sm" loading={saving} onClick={logEntry}>Log Entry</Button>
          </div>
        </div>
      </Modal>

      {/* INSPECT MODAL */}
      <Modal isOpen={!!inspectModal} onClose={()=>setInspectModal(null)} title={`🔍 Inspection — ${inspectModal?.name}`} size="sm">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <F label="Temperature (°C)"><input className={inp} type="number" value={inspForm.temperature} onChange={e=>setInspForm(f=>({...f,temperature:e.target.value}))} placeholder="e.g. 8"/></F>
            <F label="Humidity (%)"><input className={inp} type="number" value={inspForm.humidity} onChange={e=>setInspForm(f=>({...f,humidity:e.target.value}))} placeholder="e.g. 70"/></F>
          </div>
          <F label="Overall Condition"><select className={inp} value={inspForm.condition} onChange={e=>setInspForm(f=>({...f,condition:e.target.value}))}><option value="good">Good</option><option value="warning">Warning — minor issues</option><option value="critical">Critical — needs action</option></select></F>
          <F label="Issues Found"><textarea className={inp} rows={2} value={inspForm.issues} onChange={e=>setInspForm(f=>({...f,issues:e.target.value}))} placeholder="e.g. Small pest presence in south corner"/></F>
          <F label="Inspector Name"><input className={inp} value={inspForm.inspector} onChange={e=>setInspForm(f=>({...f,inspector:e.target.value}))} placeholder="Your name"/></F>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" size="sm" onClick={()=>setInspectModal(null)}>Cancel</Button>
            <Button size="sm" loading={saving} onClick={submitInspect}>Submit Inspection</Button>
          </div>
        </div>
      </Modal>

      {/* LOSS MODAL */}
      <Modal isOpen={lossModal} onClose={()=>setLossModal(false)} title="📉 Record Post-Harvest Loss" size="md">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <F label="Crop *"><input className={inp} value={lossForm.crop} onChange={e=>setLossForm(f=>({...f,crop:e.target.value}))} placeholder="Rice FARO 44"/></F>
            <F label="Month"><input className={inp} value={lossForm.month} onChange={e=>setLossForm(f=>({...f,month:e.target.value}))} placeholder="Oct"/></F>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <F label="Loss Qty (kg)"><input className={inp} type="number" value={lossForm.lossQty} onChange={e=>setLossForm(f=>({...f,lossQty:e.target.value}))} placeholder="50"/></F>
            <F label="Est. Loss Value (₦)"><input className={inp} type="number" value={lossForm.lossValue} onChange={e=>setLossForm(f=>({...f,lossValue:e.target.value}))} placeholder="120000"/></F>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <F label="Stage"><select className={inp} value={lossForm.stage} onChange={e=>setLossForm(f=>({...f,stage:e.target.value}))}><option value="field">Field</option><option value="storage">Storage</option><option value="transport">Transport</option><option value="market">Market</option></select></F>
            <F label="Preventable?"><select className={inp} value={lossForm.preventable} onChange={e=>setLossForm(f=>({...f,preventable:e.target.value==='true'}))}><option value="true">Yes</option><option value="false">No</option></select></F>
          </div>
          <F label="Cause / Root Reason"><input className={inp} value={lossForm.cause} onChange={e=>setLossForm(f=>({...f,cause:e.target.value}))} placeholder="e.g. Moisture damage in transit"/></F>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="secondary" size="sm" onClick={()=>setLossModal(false)}>Cancel</Button>
            <Button size="sm" loading={saving} onClick={addLoss}>Record Loss</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
