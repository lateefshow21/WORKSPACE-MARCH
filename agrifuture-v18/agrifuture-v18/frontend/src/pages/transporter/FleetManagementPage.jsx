import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const api = (url, m='GET', b) => { const t=localStorage.getItem('agri_token'); return fetch(url,{method:m,headers:{'Content-Type':'application/json',Authorization:`Bearer ${t}`},body:b?JSON.stringify(b):undefined}).then(r=>r.json()).catch(()=>({})); };
const TYPE_ICONS = { truck:'🚛', van:'🚐', heavy_truck:'🚚', bike:'🏍️', pickup:'🛻' };
const STATUS_COLORS = { active:'green', maintenance:'amber', idle:'blue', inactive:'gray' };
const DEMO = [
  { _id:'v1', plateNumber:'ABJ-384-HG', make:'Isuzu', model:'NPR', year:2019, type:'truck', capacityKg:5000, status:'active', driver:{name:'Musa Ibrahim',phone:'0804411000'}, lastService:'2024-09-15', nextService:'2025-03-15', mileageKm:184200, fuelType:'diesel', insurance:{expiry:'2025-06-30',provider:'AIICO'}, roadworthiness:{expiry:'2025-01-15'}, activeShipment:null, totalEarnings:1840000, totalJobs:42 },
  { _id:'v2', plateNumber:'FCT-123-KL', make:'Toyota', model:'Hiace', year:2021, type:'van', capacityKg:1200, status:'active', driver:{name:'Kola Adebisi',phone:'0805678000'}, lastService:'2024-10-01', nextService:'2025-04-01', mileageKm:62400, fuelType:'petrol', insurance:{expiry:'2025-08-15',provider:'Leadway'}, roadworthiness:{expiry:'2025-03-01'}, activeShipment:'SHIP-002411', totalEarnings:620000, totalJobs:18 },
  { _id:'v3', plateNumber:'ABJ-512-YZ', make:'MAN', model:'TGM 18.240', year:2018, type:'heavy_truck', capacityKg:8000, status:'maintenance', driver:{name:'Haruna Sule',phone:'0806789000'}, lastService:'2024-10-10', nextService:'2024-10-17', mileageKm:312800, fuelType:'diesel', insurance:{expiry:'2025-02-28',provider:'AIICO'}, roadworthiness:{expiry:'2025-05-20'}, activeShipment:null, totalEarnings:2890000, totalJobs:67, maintenanceNote:'Brake pad + oil change. ETA 2 days.' },
];
const MAINT = [
  {vehicle:'ABJ-512-YZ',type:'Brake + Oil Change',due:'2024-10-17',estimatedCost:45000,priority:'urgent'},
  {vehicle:'ABJ-384-HG',type:'Full Service + Tyres',due:'2025-03-15',estimatedCost:65000,priority:'planned'},
  {vehicle:'FCT-123-KL',type:'Air Filter + Spark Plugs',due:'2025-04-01',estimatedCost:18000,priority:'planned'},
];

export default function FleetManagementPage() {
  const { toast } = useToast();
  const [fleet, setFleet] = useState(DEMO);
  const [maintenance] = useState(MAINT);
  const [tab, setTab] = useState('fleet');
  const [addModal, setAddModal] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [maintModal, setMaintModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [maintNote, setMaintNote] = useState('');
  const [form, setForm] = useState({ plateNumber:'', make:'', model:'', year:2024, type:'truck', capacityKg:'', fuelType:'diesel', driverName:'', driverPhone:'' });

  useEffect(() => { api('/api/fleet').then(r => { if(r.data?.fleet?.length) setFleet(r.data.fleet); }); }, []);

  const addVehicle = async () => {
    if (!form.plateNumber||!form.make||!form.capacityKg) return toast.error('Fill required fields');
    setSaving(true);
    const r = await api('/api/fleet','POST',{ ...form, driver:{name:form.driverName,phone:form.driverPhone} });
    setSaving(false);
    const v = r.data?.vehicle||{ _id:`v${Date.now()}`, ...form, driver:{name:form.driverName,phone:form.driverPhone}, status:'idle', totalEarnings:0, totalJobs:0, mileageKm:0, insurance:{expiry:'',provider:''}, roadworthiness:{expiry:''} };
    setFleet(p=>[...p,v]);
    toast.success('✅ Vehicle added!');
    setAddModal(false);
  };

  const setMaintStatus = async (v) => {
    setSaving(true);
    await api(`/api/fleet/${v._id}/status`,'PATCH',{status:'maintenance',maintenanceNote:maintNote});
    setSaving(false);
    setFleet(p=>p.map(x=>x._id===v._id?{...x,status:'maintenance',maintenanceNote:maintNote}:x));
    toast.success('Vehicle set to maintenance');
    setMaintModal(null); setMaintNote('');
  };

  const earningsData = fleet.map(v=>({plate:v.plateNumber.split('-').join(' '), earnings:v.totalEarnings, jobs:v.totalJobs}));
  const inMaint = fleet.filter(v=>v.status==='maintenance');
  const totalCap = fleet.reduce((s,v)=>s+v.capacityKg,0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🚛 Fleet Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Vehicles · Compliance docs · Maintenance schedule · Performance</p></div>
        <Button onClick={()=>setAddModal(true)}>+ Add Vehicle</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Vehicles" value={fleet.length} icon="🚛" color="amber"/>
        <KPICard title="Active" value={fleet.filter(v=>v.status==='active').length} icon="✅" color="green"/>
        <KPICard title="In Maintenance" value={inMaint.length} icon="🔧" color={inMaint.length>0?'red':'teal'} subtitle={inMaint.length>0?'Needs attention':'All clear'}/>
        <KPICard title="Total Capacity" value={`${(totalCap/1000).toFixed(1)}T`} icon="📦" color="blue"/>
      </div>

      {inMaint.length>0 && (
        <div className="bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-300 rounded-2xl p-4">
          <p className="font-extrabold text-amber-800 mb-2">🔧 {inMaint.length} vehicle(s) in maintenance</p>
          {inMaint.map(v=><p key={v._id} className="text-sm text-amber-700"><strong>{v.plateNumber}</strong> — {v.maintenanceNote}</p>)}
        </div>
      )}

      <div className="flex gap-1.5">
        {[['fleet','🚛 Fleet'],['maintenance','🔧 Maintenance'],['performance','📊 Performance']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-amber-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab==='fleet' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {fleet.map(v=>(
            <div key={v._id} onClick={()=>setDetailModal(v)} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 cursor-pointer hover:shadow-md transition ${v.status==='maintenance'?'border-amber-200 dark:border-amber-900/40':v.activeShipment?'border-green-200 dark:border-green-900/40':'border-[rgb(var(--c-border))] hover:border-amber-300'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-2xl shrink-0">{TYPE_ICONS[v.type]||'🚛'}</div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap"><code className="font-mono font-extrabold">{v.plateNumber}</code><Badge color={STATUS_COLORS[v.status]||'gray'} dot size="xs">{v.status}</Badge></div>
                    <p className="text-xs font-semibold">{v.make} {v.model} ({v.year})</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">Driver: {v.driver?.name} · {v.driver?.phone}</p>
                  </div>
                </div>
                <div className="text-right shrink-0"><p className="font-extrabold text-green-600">₦{(v.totalEarnings/1000000).toFixed(2)}M</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{v.totalJobs} jobs</p></div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] mb-3">
                {[['Capacity',`${v.capacityKg.toLocaleString()} kg`],['Mileage',`${(v.mileageKm/1000).toFixed(0)}K km`],['Fuel',v.fuelType]].map(([k,val])=>(
                  <div key={k} className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5"><p className="text-[rgb(var(--c-muted))] uppercase text-[8px] mb-0.5">{k}</p><p className="font-extrabold">{val}</p></div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className={`font-bold ${new Date(v.insurance?.expiry)>new Date()?'text-green-600':'text-red-500'}`}>🛡️ Insurance: {v.insurance?.expiry}</span>
                <span className={`font-bold ${new Date(v.roadworthiness?.expiry)>new Date()?'text-green-600':'text-red-500'}`}>📋 RW: {v.roadworthiness?.expiry}</span>
              </div>
              {v.activeShipment && <div className="mt-2 text-xs bg-green-50 dark:bg-green-900/20 rounded-lg px-3 py-1.5 text-green-700 font-bold">🚛 On job: {v.activeShipment}</div>}
              {v.status==='maintenance' && <div className="mt-2 text-xs bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-1.5 text-amber-700">🔧 {v.maintenanceNote}</div>}
              <div className="mt-3 flex gap-2" onClick={e=>e.stopPropagation()}>
                {v.status!=='maintenance'&&<button onClick={()=>setMaintModal(v)} className="px-3 py-1.5 text-[10px] font-bold border border-amber-300 text-amber-700 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-900/20">🔧 Set Maintenance</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab==='maintenance' && (
        <div className="space-y-3">
          {maintenance.map((m,i)=>(
            <div key={i} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 ${m.priority==='urgent'?'border-red-200 dark:border-red-900/40':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div><div className="flex gap-2 mb-1"><p className="font-extrabold">{m.vehicle}</p><Badge color={m.priority==='urgent'?'red':'blue'} size="xs">{m.priority}</Badge></div><p className="text-sm text-[rgb(var(--c-muted))]">{m.type}</p></div>
                <div className="text-right"><p className="font-extrabold text-amber-600">₦{Number(m.estimatedCost).toLocaleString()}</p><p className="text-xs text-[rgb(var(--c-muted))]">Due: {m.due}</p></div>
              </div>
            </div>
          ))}
          <div className="bg-[rgb(var(--c-bg))] rounded-xl p-4 border border-[rgb(var(--c-border))] flex justify-between items-center font-extrabold"><span>Total Estimated Cost</span><span className="text-amber-600">₦{maintenance.reduce((s,m)=>s+m.estimatedCost,0).toLocaleString()}</span></div>
        </div>
      )}

      {tab==='performance' && (
        <DataCard title="📊 Fleet Earnings by Vehicle">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={earningsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
              <XAxis dataKey="plate" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
              <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Earnings']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
              <Bar dataKey="earnings" fill="#f59e0b" radius={[8,8,0,0]} name="Earnings"/>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {fleet.map(v=>(
              <div key={v._id} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-xs">
                <code className="font-bold text-[10px]">{v.plateNumber}</code>
                <p className="font-extrabold text-green-600 mt-1">₦{(v.totalEarnings/1000000).toFixed(2)}M</p>
                <p className="text-[rgb(var(--c-muted))]">{v.totalJobs} jobs</p>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {/* Add Vehicle Modal */}
      <Modal isOpen={addModal} onClose={()=>setAddModal(false)} title="🚛 Add Vehicle" size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setAddModal(false)}>Cancel</Button><Button onClick={addVehicle} loading={saving}>Add Vehicle</Button></div>}>
        <div className="grid grid-cols-2 gap-4">
          {[['plateNumber','Plate Number *'],['make','Make *'],['model','Model *'],['capacityKg','Capacity (kg) *'],['driverName','Driver Name'],['driverPhone','Driver Phone']].map(([k,l])=>(
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">{l}</label><input value={form[k]||''} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          ))}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Type</label><select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{['truck','van','heavy_truck','pickup','bike'].map(v=><option key={v} value={v}>{v.replace('_',' ')}</option>)}</select></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Fuel</label><select value={form.fuelType} onChange={e=>setForm(f=>({...f,fuelType:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{['diesel','petrol','gas'].map(v=><option key={v}>{v}</option>)}</select></div>
        </div>
      </Modal>

      {/* Maintenance Modal */}
      <Modal isOpen={!!maintModal} onClose={()=>setMaintModal(null)} title={`🔧 Set Maintenance — ${maintModal?.plateNumber}`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setMaintModal(null)}>Cancel</Button><Button onClick={()=>setMaintStatus(maintModal)} loading={saving}>Confirm</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm">This will mark the vehicle as unavailable for new jobs.</p>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Maintenance Note *</label><textarea value={maintNote} onChange={e=>setMaintNote(e.target.value)} rows={3} placeholder="e.g. Brake pad replacement + oil change. ETA 2 days." className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={()=>setDetailModal(null)} title={detailModal?.plateNumber||''} size="md"
        footer={<div className="flex justify-end"><Button variant="secondary" onClick={()=>setDetailModal(null)}>Close</Button></div>}>
        {detailModal&&(
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[['Make & Model',`${detailModal.make} ${detailModal.model}`],['Year',detailModal.year],['Type',detailModal.type],['Capacity',`${detailModal.capacityKg.toLocaleString()} kg`],['Fuel',detailModal.fuelType],['Mileage',`${detailModal.mileageKm.toLocaleString()} km`],['Insurance Expiry',detailModal.insurance?.expiry],['RW Expiry',detailModal.roadworthiness?.expiry],['Driver',detailModal.driver?.name],['Driver Phone',detailModal.driver?.phone],['Total Earnings',`₦${detailModal.totalEarnings.toLocaleString()}`],['Total Jobs',detailModal.totalJobs]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold text-xs">{v||'—'}</p></div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
