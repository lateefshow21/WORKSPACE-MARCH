import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const DEMO_FLEET=[
  {_id:'v1',plate:'ABJ-512-YZ',make:'Mercedes-Benz',model:'Actros',year:2019,type:'truck',capacityKg:15000,status:'active',fuelType:'diesel',mileageKm:124000,lastService:'2024-09-01',nextService:'2025-03-01',insurance:'AIICO Insurance',insuranceExpiry:'2025-06-15',roadworthiness:'2025-01-05',estimatedValue:28000000,fuelEfficiency:3.8,maintenanceCost:{ytd:480000,avg:40000}},
  {_id:'v2',plate:'KD-881-LGA',make:'Isuzu',model:'FRR',year:2021,type:'truck',capacityKg:7000,status:'in_transit',fuelType:'diesel',mileageKm:68000,lastService:'2024-10-01',nextService:'2025-04-01',insurance:'Leadway Assurance',insuranceExpiry:'2025-02-28',roadworthiness:'2025-01-20',estimatedValue:18000000,fuelEfficiency:5.2,maintenanceCost:{ytd:220000,avg:18333}},
  {_id:'v3',plate:'LG-230-FKJ',make:'Toyota',model:'Hilux',year:2022,type:'pickup',capacityKg:1000,status:'maintenance',fuelType:'petrol',mileageKm:42000,lastService:'2024-08-01',nextService:'2024-10-15',insurance:'Cornerstone',insuranceExpiry:'2025-04-30',roadworthiness:'2025-03-14',estimatedValue:12000000,fuelEfficiency:8.5,maintenanceCost:{ytd:145000,avg:12083}},
  {_id:'v4',plate:'EN-420-ABJ',make:'Nissan',model:'Urvan',year:2020,type:'van',capacityKg:2500,status:'active',fuelType:'petrol',mileageKm:87000,lastService:'2024-09-20',nextService:'2025-01-20',insurance:'AIICO Insurance',insuranceExpiry:'2024-12-31',roadworthiness:'2024-12-20',estimatedValue:8500000,fuelEfficiency:7.1,maintenanceCost:{ytd:198000,avg:16500}},
];
const STATUS_META={active:{color:'green',icon:'✅',label:'Active'},in_transit:{color:'blue',icon:'🚛',label:'In Transit'},maintenance:{color:'amber',icon:'🔧',label:'Maintenance'},offline:{color:'gray',icon:'⭕',label:'Offline'}};
const TYPE_ICONS={truck:'🚛',pickup:'🛻',van:'🚐',motorcycle:'🏍️'};
const MAINT_DATA=[{m:'May',cost:62000},{m:'Jun',cost:88000},{m:'Jul',cost:74000},{m:'Aug',cost:116000},{m:'Sep',cost:98000},{m:'Oct',cost:112000}];

export default function FleetManagementPage() {
  const {toast}=useToast();
  const [fleet,setFleet]=useState(DEMO_FLEET);
  const [tab,setTab]=useState('fleet');
  const [addModal,setAddModal]=useState(false);
  const [logModal,setLogModal]=useState(null);
  const [detailModal,setDetailModal]=useState(null);
  const [statusModal,setStatusModal]=useState(null);
  const [form,setForm]=useState({plate:'',make:'',model:'',year:'',type:'truck',capacityKg:'',fuelType:'diesel',mileageKm:'',insurance:'',insuranceExpiry:'',roadworthiness:'',estimatedValue:''});
  const [logForm,setLogForm]=useState({type:'routine_service',description:'',cost:'',workshop:'',odometerKm:'',nextDue:'',parts:''});
  const [newStatus,setNewStatus]=useState('active');
  const [saving,setSaving]=useState(false);

  useEffect(()=>{
    fetch('/api/fleet',{credentials:'include'}).then(r=>r.json()).then(d=>{if(d.data?.fleet?.length)setFleet(d.data.fleet);}).catch(()=>{});
  },[]);

  const addVehicle=async()=>{
    if(!form.plate||!form.make||!form.capacityKg) return toast.error('Plate, make and capacity required.');
    setSaving(true);
    try{
      const r=await fetch('/api/fleet',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({...form,year:Number(form.year),capacityKg:Number(form.capacityKg),mileageKm:Number(form.mileageKm),estimatedValue:Number(form.estimatedValue)})});
      const d=await r.json();
      if(d.data?.vehicle)setFleet(p=>[...p,d.data.vehicle]);
      toast.success('Vehicle added!'); setAddModal(false);
    }catch{toast.error('Failed.');}
    setSaving(false);
  };
  const logMaintenance=async()=>{
    if(!logModal) return; setSaving(true);
    await fetch(`/api/fleet/${logModal._id}/maintenance-log`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({...logForm,cost:Number(logForm.cost),odometerKm:Number(logForm.odometerKm)})});
    setFleet(p=>p.map(v=>v._id===logModal._id?{...v,lastService:new Date().toISOString().split('T')[0],maintenanceCost:{...v.maintenanceCost,ytd:(v.maintenanceCost?.ytd||0)+Number(logForm.cost)}}:v));
    toast.success('Maintenance logged!'); setLogModal(null); setLogForm({type:'routine_service',description:'',cost:'',workshop:'',odometerKm:'',nextDue:'',parts:''}); setSaving(false);
  };
  const changeStatus=async()=>{
    if(!statusModal) return;
    await fetch(`/api/fleet/${statusModal._id}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({status:newStatus})});
    setFleet(p=>p.map(v=>v._id===statusModal._id?{...v,status:newStatus}:v));
    toast.success('Status updated.'); setStatusModal(null);
  };

  const active=fleet.filter(v=>v.status==='active').length;
  const inTransit=fleet.filter(v=>v.status==='in_transit').length;
  const maintenance=fleet.filter(v=>v.status==='maintenance').length;
  const totalCap=fleet.reduce((s,v)=>s+v.capacityKg,0);
  const totalMaint=fleet.reduce((s,v)=>s+(v.maintenanceCost?.ytd||0),0);
  const expiring=fleet.filter(v=>v.insuranceExpiry&&new Date(v.insuranceExpiry)<new Date(Date.now()+7776000000)).length;

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🚛 Fleet Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Vehicles · Maintenance · Insurance — v20 Ultimate</p></div>
        <Button size="sm" onClick={()=>setAddModal(true)}>➕ Add Vehicle</Button>
      </div>

      {expiring>0&&<div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm font-medium dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300"><span>⚠️</span><span>{expiring} vehicle insurance expiring within 90 days</span></div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Vehicles"   value={active}     icon="✅" color="green" subtitle={`${fleet.length} total in fleet`}/>
        <KPICard title="In Transit"         value={inTransit}  icon="🚛" color="blue"  subtitle="Currently delivering"/>
        <KPICard title="In Maintenance"     value={maintenance}icon="🔧" color="amber" subtitle="Under service"/>
        <KPICard title="Total Capacity"    value={`${(totalCap/1000).toFixed(1)}t`} icon="⚖️" color="purple" subtitle="Fleet payload capacity"/>
      </div>

      <Tabs tabs={[{value:'fleet',label:'🚛 Fleet'},{value:'maintenance',label:'🔧 Maintenance'},{value:'analytics',label:'📊 Analytics'}]} active={tab} onChange={setTab}/>

      {tab==='fleet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fleet.map(v=>{
            const sm=STATUS_META[v.status]||{color:'gray',icon:'⭕',label:v.status};
            const insExpiring=v.insuranceExpiry&&new Date(v.insuranceExpiry)<new Date(Date.now()+7776000000);
            const rwExpiring=v.roadworthiness&&new Date(v.roadworthiness)<new Date(Date.now()+2592000000);
            return (
              <div key={v._id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-sm transition">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{TYPE_ICONS[v.type]||'🚛'}</span>
                    <div><p className="font-bold">{v.plate}</p><p className="text-xs text-[rgb(var(--c-muted))]">{v.make} {v.model} · {v.year}</p></div>
                  </div>
                  <Badge color={sm.color} dot size="xs">{sm.label}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center mb-3">
                  <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{(v.capacityKg/1000).toFixed(1)}t</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Capacity</p></div>
                  <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{v.mileageKm.toLocaleString()}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">km</p></div>
                  <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">₦{((v.maintenanceCost?.ytd||0)/1000).toFixed(0)}K</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Maint. YTD</p></div>
                </div>
                <div className="flex gap-1 flex-wrap mb-3">
                  <span className="text-[10px] px-2 py-0.5 bg-[rgb(var(--c-bg))] rounded-full">⛽ {v.fuelType}</span>
                  <span className="text-[10px] px-2 py-0.5 bg-[rgb(var(--c-bg))] rounded-full">🔧 Service: {v.lastService}</span>
                  {insExpiring&&<Badge color="amber" size="xs">⚠️ Ins. expiring {v.insuranceExpiry}</Badge>}
                  {rwExpiring&&<Badge color="red" size="xs">⚠️ RW due {v.roadworthiness}</Badge>}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="xs" onClick={()=>setDetailModal(v)}>📋 Details</Button>
                  <Button variant="secondary" size="xs" onClick={()=>setLogModal(v)}>🔧 Log Maint.</Button>
                  <Button variant="secondary" size="xs" onClick={()=>{setStatusModal(v);setNewStatus(v.status);}}>🔄 Status</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab==='maintenance' && (
        <div className="space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
                {['Vehicle','Make/Model','Last Service','Next Due','YTD Cost','Status'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
              </tr></thead>
              <tbody>
                {fleet.map(v=>(
                  <tr key={v._id} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                    <td className="py-2.5 pr-4 font-bold">{v.plate}</td>
                    <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">{v.make} {v.model}</td>
                    <td className="py-2.5 pr-4">{v.lastService}</td>
                    <td className="py-2.5 pr-4"><span className={new Date(v.nextService)<new Date()?'text-red-600 font-semibold':''}>{v.nextService}</span></td>
                    <td className="py-2.5 pr-4 font-semibold">₦{(v.maintenanceCost?.ytd||0).toLocaleString()}</td>
                    <td className="py-2.5"><Button variant="secondary" size="xs" onClick={()=>setLogModal(v)}>🔧 Log</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-sm flex gap-6">
            <span>Total Maintenance YTD: <strong>₦{totalMaint.toLocaleString()}</strong></span>
            <span className="text-[rgb(var(--c-muted))]">Avg per vehicle: ₦{Math.round(totalMaint/fleet.length).toLocaleString()}</span>
          </div>
        </div>
      )}

      {tab==='analytics' && (
        <DataCard title="🔧 Monthly Maintenance Cost">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MAINT_DATA}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:9}} width={50}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Bar dataKey="cost" fill="#f59e0b" radius={[4,4,0,0]} name="Maint. Cost"/></BarChart>
          </ResponsiveContainer>
        </DataCard>
      )}

      {/* ADD VEHICLE */}
      <Modal isOpen={addModal} onClose={()=>setAddModal(false)} title="➕ Add Vehicle" size="md">
        <div className="grid grid-cols-2 gap-3">
          <F label="Plate Number *"><input className={inp} value={form.plate} onChange={e=>setForm(f=>({...f,plate:e.target.value.toUpperCase()}))} placeholder="ABJ-512-YZ"/></F>
          <F label="Type"><select className={inp} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}><option value="truck">Truck</option><option value="van">Van</option><option value="pickup">Pickup</option><option value="motorcycle">Motorcycle</option></select></F>
          <F label="Make *"><input className={inp} value={form.make} onChange={e=>setForm(f=>({...f,make:e.target.value}))} placeholder="e.g. Isuzu"/></F>
          <F label="Model"><input className={inp} value={form.model} onChange={e=>setForm(f=>({...f,model:e.target.value}))} placeholder="e.g. FRR"/></F>
          <F label="Year"><input className={inp} type="number" value={form.year} onChange={e=>setForm(f=>({...f,year:e.target.value}))} placeholder="2021"/></F>
          <F label="Capacity (kg) *"><input className={inp} type="number" value={form.capacityKg} onChange={e=>setForm(f=>({...f,capacityKg:e.target.value}))} placeholder="7000"/></F>
          <F label="Fuel Type"><select className={inp} value={form.fuelType} onChange={e=>setForm(f=>({...f,fuelType:e.target.value}))}><option value="diesel">Diesel</option><option value="petrol">Petrol</option><option value="CNG">CNG</option></select></F>
          <F label="Current Mileage (km)"><input className={inp} type="number" value={form.mileageKm} onChange={e=>setForm(f=>({...f,mileageKm:e.target.value}))} placeholder="0"/></F>
          <F label="Insurance Provider"><input className={inp} value={form.insurance} onChange={e=>setForm(f=>({...f,insurance:e.target.value}))} placeholder="AIICO Insurance"/></F>
          <F label="Insurance Expiry"><input className={inp} type="date" value={form.insuranceExpiry} onChange={e=>setForm(f=>({...f,insuranceExpiry:e.target.value}))}/></F>
        </div>
        <div className="flex gap-2 justify-end mt-4"><Button variant="secondary" size="sm" onClick={()=>setAddModal(false)}>Cancel</Button><Button size="sm" loading={saving} onClick={addVehicle}>Add Vehicle</Button></div>
      </Modal>

      {/* LOG MAINTENANCE */}
      <Modal isOpen={!!logModal} onClose={()=>setLogModal(null)} title={`🔧 Log Maintenance — ${logModal?.plate}`} size="md">
        <div className="grid grid-cols-2 gap-3">
          <F label="Service Type"><select className={inp} value={logForm.type} onChange={e=>setLogForm(f=>({...f,type:e.target.value}))}><option value="routine_service">Routine Service</option><option value="repair">Repair</option><option value="tyre">Tyre</option><option value="brake">Brake</option><option value="engine">Engine</option><option value="electrical">Electrical</option><option value="inspection">Inspection</option></select></F>
          <F label="Workshop"><input className={inp} value={logForm.workshop} onChange={e=>setLogForm(f=>({...f,workshop:e.target.value}))} placeholder="QuickFix Garage"/></F>
          <F label="Cost (₦) *"><input className={inp} type="number" value={logForm.cost} onChange={e=>setLogForm(f=>({...f,cost:e.target.value}))} placeholder="35000"/></F>
          <F label="Odometer (km)"><input className={inp} type="number" value={logForm.odometerKm} onChange={e=>setLogForm(f=>({...f,odometerKm:e.target.value}))} placeholder="124500"/></F>
          <F label="Next Service Due"><input className={inp} type="date" value={logForm.nextDue} onChange={e=>setLogForm(f=>({...f,nextDue:e.target.value}))}/></F>
          <F label="Parts Replaced"><input className={inp} value={logForm.parts} onChange={e=>setLogForm(f=>({...f,parts:e.target.value}))} placeholder="e.g. Brake pad, oil filter"/></F>
        </div>
        <F label="Description"><textarea className={`${inp} mt-3`} rows={2} value={logForm.description} onChange={e=>setLogForm(f=>({...f,description:e.target.value}))} placeholder="Brief description of work done…"/></F>
        <div className="flex gap-2 justify-end mt-4"><Button variant="secondary" size="sm" onClick={()=>setLogModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={logMaintenance}>Log Maintenance</Button></div>
      </Modal>

      {/* STATUS MODAL */}
      <Modal isOpen={!!statusModal} onClose={()=>setStatusModal(null)} title={`🔄 Change Status — ${statusModal?.plate}`} size="xs">
        <div className="space-y-3">
          <select className={inp} value={newStatus} onChange={e=>setNewStatus(e.target.value)}><option value="active">Active</option><option value="in_transit">In Transit</option><option value="maintenance">In Maintenance</option><option value="offline">Offline</option></select>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setStatusModal(null)}>Cancel</Button><Button size="sm" onClick={changeStatus}>Update Status</Button></div>
        </div>
      </Modal>
    </div>
  );
}
