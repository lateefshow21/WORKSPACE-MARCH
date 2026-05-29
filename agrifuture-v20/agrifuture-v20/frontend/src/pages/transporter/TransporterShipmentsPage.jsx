import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'s1',shipmentId:'SHP-0041',order:{orderId:'ORD-002412',product:'Rice FARO 44 · 500kg'},route:{from:'Nasarawa',to:'Lagos'},buyer:{name:'FoodMart PLC',phone:'08021000001'},driver:'Aminu Bello',vehicle:'ABJ-512-YZ',status:'in_transit',distKm:930,earned:58000,departedAt:'Oct 16 08:00',estimatedDelivery:'Oct 20',currentLocation:'Lokoja, Kogi State',pct:65},
  {_id:'s2',shipmentId:'SHP-0039',order:{orderId:'ORD-002408',product:'Dried Chilli · 80kg'},route:{from:'Kano',to:'Abuja'},buyer:{name:"Mama's Kitchen",phone:'08022000002'},driver:'Garba Musa',vehicle:'KD-881-LGA',status:'delivered',distKm:340,earned:22000,departedAt:'Oct 14 07:00',deliveredAt:'Oct 15 16:00',pct:100},
  {_id:'s3',shipmentId:'SHP-0038',order:{orderId:'ORD-002401',product:'Moringa Leaf · 100kg'},route:{from:'Abuja',to:'Lagos'},buyer:{name:'HealthVeg Stores',phone:'08023000003'},driver:'Chukwu Eze',vehicle:'ABJ-731-FC',status:'pending',distKm:780,earned:48000,estimatedDelivery:'Oct 24',pct:0},
];
const STATUS_COLORS={pending:'amber',in_transit:'blue',delivered:'green',cancelled:'red',failed:'red'};

export default function TransporterShipmentsPage() {
  const {toast}=useToast();
  const [shipments,setShipments]=useState(DEMO);
  const [tab,setTab]=useState('all');
  const [statusModal,setStatusModal]=useState(null);
  const [locationModal,setLocationModal]=useState(null);
  const [podModal,setPodModal]=useState(null);
  const [newStatus,setNewStatus]=useState('');
  const [location,setLocation]=useState('');
  const [podSignatory,setPodSignatory]=useState('');
  const [saving,setSaving]=useState(false);

  const updateStatus=async()=>{
    if(!newStatus) return toast.error('Select a status.');
    setSaving(true);
    await v20Api.shipmentStatus(statusModal._id,{status:newStatus});
    setShipments(p=>p.map(s=>s._id===statusModal._id?{...s,status:newStatus,pct:newStatus==='delivered'?100:newStatus==='in_transit'?50:s.pct}:s));
    toast.success(`Status updated to ${newStatus.replace('_',' ')}`); setStatusModal(null); setNewStatus(''); setSaving(false);
  };
  const updateLocation=async()=>{
    if(!location) return toast.error('Enter current location.');
    setSaving(true);
    await v20Api.locationUpdate(locationModal._id,{location,timestamp:new Date()});
    setShipments(p=>p.map(s=>s._id===locationModal._id?{...s,currentLocation:location}:s));
    toast.success('Location updated!'); setLocationModal(null); setLocation(''); setSaving(false);
  };
  const uploadPod=async()=>{
    if(!podSignatory) return toast.error('Enter signatory name.');
    setSaving(true);
    await v20Api.podUpload(podModal._id,{signatory:podSignatory});
    setShipments(p=>p.map(s=>s._id===podModal._id?{...s,status:'delivered',pct:100,pod:{signatory:podSignatory,at:'Now'}}:s));
    toast.success('Proof of delivery recorded!'); setPodModal(null); setPodSignatory(''); setSaving(false);
  };

  const displayed=tab==='all'?shipments:shipments.filter(s=>s.status===tab);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-6xl mx-auto">
      <div><h1 className="text-2xl font-black">🚛 My Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track · Update status · Log location · POD — v20 Ultimate</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Shipments" value={shipments.length} icon="🚛" color="amber"/>
        <KPICard title="In Transit"      value={shipments.filter(s=>s.status==='in_transit').length} icon="📍" color="blue"/>
        <KPICard title="Delivered"       value={shipments.filter(s=>s.status==='delivered').length} icon="✅" color="green"/>
        <KPICard title="Total Earned"    value={`₦${(shipments.reduce((s,x)=>s+x.earned,0)/1000).toFixed(0)}K`} icon="💰" color="teal"/>
      </div>
      <Tabs tabs={[{value:'all',label:'All'},{value:'pending',label:'Pending'},{value:'in_transit',label:'In Transit'},{value:'delivered',label:'Delivered'}]} active={tab} onChange={setTab}/>
      <div className="space-y-3">
        {displayed.map(s=>(
          <div key={s._id} className={`p-4 rounded-2xl border-2 ${s.status==='in_transit'?'border-blue-200':s.status==='delivered'?'border-green-200':s.status==='pending'?'border-amber-200':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap"><code className="text-[10px] font-mono text-blue-600">{s.shipmentId}</code><Badge color={STATUS_COLORS[s.status]||'gray'} size="xs">{s.status.replace('_',' ')}</Badge></div>
                <p className="font-bold">{s.route.from} → {s.route.to}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">{s.order?.product}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">Driver: {s.driver} · {s.vehicle} · {s.distKm} km</p>
                {s.currentLocation&&<p className="text-xs text-blue-600 mt-0.5">📍 Now: {s.currentLocation}</p>}
              </div>
              <div className="text-right"><p className="font-black text-xl text-green-600">₦{s.earned.toLocaleString()}</p><p className="text-xs text-[rgb(var(--c-muted))]">{s.estimatedDelivery||s.deliveredAt}</p></div>
            </div>
            <div className="mb-3">
              <div className="flex justify-between text-[10px] mb-1"><span className="text-[rgb(var(--c-muted))]">Progress</span><span className="font-bold">{s.pct}%</span></div>
              <div className="h-2 bg-[rgb(var(--c-bg))] rounded-full"><div className={`h-full rounded-full transition-all ${s.pct===100?'bg-green-500':'bg-blue-500'}`} style={{width:`${s.pct}%`}}/></div>
            </div>
            <div className="flex flex-wrap gap-2">
              {s.status!=='delivered'&&<Button size="xs" onClick={()=>{setStatusModal(s);setNewStatus('');}}>🔄 Update Status</Button>}
              {s.status==='in_transit'&&<Button variant="secondary" size="xs" onClick={()=>{setLocationModal(s);setLocation('');}}>📍 Log Location</Button>}
              {s.status==='in_transit'&&<Button variant="secondary" size="xs" onClick={()=>{setPodModal(s);setPodSignatory('');}}>📋 Upload POD</Button>}
            </div>
          </div>
        ))}
        {displayed.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">🚛</div><p>No shipments here.</p></div>}
      </div>

      <Modal isOpen={!!statusModal} onClose={()=>setStatusModal(null)} title="🔄 Update Shipment Status" size="sm">
        {statusModal&&<div className="space-y-3"><div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl text-sm"><p className="font-bold">{statusModal.route.from} → {statusModal.route.to}</p><p className="text-[rgb(var(--c-muted))] text-xs">{statusModal.order?.product}</p></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">New Status</label><select className={inp} value={newStatus} onChange={e=>setNewStatus(e.target.value)}><option value="">Select…</option><option value="in_transit">In Transit</option><option value="delivered">Delivered</option><option value="failed">Failed</option></select></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setStatusModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={updateStatus}>Update</Button></div>
        </div>}
      </Modal>
      <Modal isOpen={!!locationModal} onClose={()=>setLocationModal(null)} title="📍 Log Current Location" size="sm">
        <div className="space-y-3"><div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Current Location *</label><input className={inp} value={location} onChange={e=>setLocation(e.target.value)} placeholder="e.g. Lokoja, Kogi State"/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setLocationModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={updateLocation}>📍 Log Location</Button></div>
        </div>
      </Modal>
      <Modal isOpen={!!podModal} onClose={()=>setPodModal(null)} title="📋 Proof of Delivery" size="sm">
        <div className="space-y-3"><p className="text-sm text-[rgb(var(--c-muted))]">Record the name of the person who signed for this delivery.</p>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Signatory Name *</label><input className={inp} value={podSignatory} onChange={e=>setPodSignatory(e.target.value)} placeholder="e.g. Emeka at FoodMart Warehouse"/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setPodModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={uploadPod}>📋 Confirm Delivery</Button></div>
        </div>
      </Modal>
    </div>
  );
}
