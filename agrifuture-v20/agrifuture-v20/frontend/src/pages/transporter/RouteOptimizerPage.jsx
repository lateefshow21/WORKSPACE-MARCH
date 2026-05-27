import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { v19Api } from '../../lib/roleApi.js';

const DEMO_JOBS=[
  {_id:'j1',orderId:'ORD-002412',pickup:{city:'Nasarawa',state:'Nasarawa',address:'Karu Farm Road'},dropoff:{city:'Lagos',state:'Lagos',address:'Mile 12 Market'},cargo:'Rice FARO 44 — 40 bags',weightKg:4000,offeredPrice:58000,distance:930,urgency:'standard',deadline:'2024-10-20'},
  {_id:'j2',orderId:'ORD-002415',pickup:{city:'Kano',state:'Kano',address:'Dawanau Market'},dropoff:{city:'Abuja',state:'FCT',address:'Kaura Market'},cargo:'Dried Chilli — 200kg',weightKg:200,offeredPrice:24000,distance:340,urgency:'express',deadline:'2024-10-18'},
  {_id:'j3',orderId:'ORD-002418',pickup:{city:'Jos',state:'Plateau',address:'Plateau Veg Farm'},dropoff:{city:'Lagos',state:'Lagos',address:'Oyingbo Market'},cargo:'Fresh Potato — 3 tons',weightKg:3000,offeredPrice:54000,distance:780,urgency:'standard',deadline:'2024-10-22'},
];
const DEMO_ROUTES=[
  {route:'Nasarawa → Lagos',pricePerKm:62,fuelCostPerKm:35,tollCosts:8400,estimatedHours:14,risk:'low',recommended:true,notes:'Avoid Ore expressway on weekends.'},
  {route:'Kano → Abuja',    pricePerKm:82,fuelCostPerKm:40,tollCosts:2800,estimatedHours:5, risk:'low',recommended:true,notes:'Fast route. Minor road works near Kaduna.'},
  {route:'Jos → Lagos',     pricePerKm:69,fuelCostPerKm:37,tollCosts:9600,estimatedHours:13,risk:'medium',recommended:false,notes:'Heavy traffic past Ibadan. Leave early.'},
];

export default function RouteOptimizerPage() {
  const {toast}=useToast();
  const [jobs,setJobs]=useState(DEMO_JOBS);
  const [planForm,setPlanForm]=useState({origin:'',destination:'',cargoWeightKg:'',preferFuel:'',avoidTolls:false});
  const [planResult,setPlanResult]=useState(null);
  const [planning,setPlanning]=useState(false);

  useEffect(()=>{ v19Api.routeAvailable().then(r=>{if(r.data?.data?.jobs?.length)setJobs(r.data.data.jobs);}); },[]);

  const plan=async()=>{
    if(!planForm.origin||!planForm.destination) return toast.error('Origin and destination required.');
    setPlanning(true);
    const r=await v19Api.routePlan(planForm);
    if(r.data?.data) setPlanResult(r.data.data); else {
      setPlanResult({bestRoute:`${planForm.origin} → ${planForm.destination}`,distanceKm:400,estimatedHours:7,fuelCostEstimate:14000,tollEstimate:3200,totalCostEstimate:17200,profitMargin:24,recommendation:'Good route — moderate traffic expected. Start before 6AM for best time.',alternativeRoutes:[]});
    }
    setPlanning(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);
  const STATES=['FCT','Lagos','Kano','Nasarawa','Plateau','Oyo','Katsina','Kaduna','Rivers','Anambra','Ogun','Benue','Niger','Kebbi','Sokoto'];

  return (
    <div className="space-y-5 p-4 max-w-6xl mx-auto">
      <div><h1 className="text-2xl font-black">🗺️ Route Optimizer</h1><p className="text-sm text-[rgb(var(--c-muted))]">Available jobs · Route planning · Cost estimation — v20 Ultimate</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Available Jobs" value={jobs.length} icon="📦" color="blue" subtitle="Ready to bid"/>
        <KPICard title="Express Jobs"   value={jobs.filter(j=>j.urgency==='express').length} icon="⚡" color="amber" subtitle="Higher pay"/>
        <KPICard title="Total Payload"  value={`${(jobs.reduce((s,j)=>s+j.weightKg,0)/1000).toFixed(1)}t`} icon="⚖️" color="purple"/>
        <KPICard title="Avg Offered"    value={`₦${Math.round(jobs.reduce((s,j)=>s+j.offeredPrice,0)/jobs.length).toLocaleString()}`} icon="💰" color="green"/>
      </div>

      {/* Available Jobs */}
      <div className="space-y-3">
        <h2 className="font-bold text-base">📦 Available Jobs</h2>
        {jobs.map(j=>(
          <div key={j._id} className={`p-4 rounded-2xl border-2 transition ${j.urgency==='express'?'border-amber-300 bg-amber-50/20 dark:bg-amber-900/10':'border-[rgb(var(--c-border))] hover:border-amber-200'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <code className="text-[10px] font-mono text-blue-600">{j.orderId}</code>
                  {j.urgency==='express'&&<Badge color="amber" pulse dot size="xs">⚡ Express</Badge>}
                </div>
                <p className="font-bold text-sm">{j.pickup.city}, {j.pickup.state} → {j.dropoff.city}, {j.dropoff.state}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">{j.cargo} · {(j.weightKg/1000).toFixed(1)}t · {j.distance} km · Deadline: {j.deadline}</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-black text-green-600">₦{j.offeredPrice.toLocaleString()}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">₦{Math.round(j.offeredPrice/j.distance)}/km</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="xs" onClick={()=>{ setPlanForm(f=>({...f,origin:j.pickup.city,destination:j.dropoff.city,cargoWeightKg:String(j.weightKg)})); window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'}); }}>🗺️ Plan Route</Button>
              <Button variant="secondary" size="xs">💬 Bid Now</Button>
            </div>
          </div>
        ))}
      </div>

      {/* Route Planner */}
      <DataCard title="🗺️ Route Planner">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <F label="Origin *"><select className={inp} value={planForm.origin} onChange={e=>setPlanForm(f=>({...f,origin:e.target.value}))}><option value="">Select state…</option>{STATES.map(s=><option key={s}>{s}</option>)}</select></F>
          <F label="Destination *"><select className={inp} value={planForm.destination} onChange={e=>setPlanForm(f=>({...f,destination:e.target.value}))}><option value="">Select state…</option>{STATES.map(s=><option key={s}>{s}</option>)}</select></F>
          <F label="Cargo Weight (kg)"><input className={inp} type="number" value={planForm.cargoWeightKg} onChange={e=>setPlanForm(f=>({...f,cargoWeightKg:e.target.value}))} placeholder="5000"/></F>
          <F label="Prefer Fuel Price"><select className={inp} value={planForm.preferFuel} onChange={e=>setPlanForm(f=>({...f,preferFuel:e.target.value}))}><option value="">Standard</option><option value="shortest">Shortest Distance</option><option value="cheapest">Cheapest Route</option></select></F>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={planForm.avoidTolls} onChange={e=>setPlanForm(f=>({...f,avoidTolls:e.target.checked}))} className="accent-amber-500"/> Avoid toll roads</label>
        </div>
        <Button loading={planning} onClick={plan}>🗺️ Plan Optimal Route</Button>

        {planResult&&(
          <div className="mt-5 p-4 bg-green-50 dark:bg-green-900/20 rounded-2xl border border-green-200 dark:border-green-800 space-y-3">
            <p className="font-bold text-green-700 dark:text-green-300">🗺️ Optimal Route: {planResult.bestRoute}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[{label:'Distance',value:`${planResult.distanceKm} km`},{label:'Est. Time',value:`${planResult.estimatedHours}h`},{label:'Fuel Cost',value:`₦${(planResult.fuelCostEstimate||0).toLocaleString()}`},{label:'Tolls',value:`₦${(planResult.tollEstimate||0).toLocaleString()}`}].map(s=>(
                <div key={s.label} className="p-2 bg-white dark:bg-green-900/10 rounded-xl"><p className="text-sm font-black">{s.value}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{s.label}</p></div>
              ))}
            </div>
            <div className="p-3 bg-white dark:bg-green-900/10 rounded-xl text-sm">
              <p className="font-bold mb-1">💡 Recommendation</p>
              <p className="text-[rgb(var(--c-muted))]">{planResult.recommendation}</p>
            </div>
            <p className="text-xs text-green-700 dark:text-green-400 font-bold">Total estimated cost: ₦{(planResult.totalCostEstimate||0).toLocaleString()} · Margin: {planResult.profitMargin}%</p>
          </div>
        )}
      </DataCard>

      {/* Market reference */}
      <div className="overflow-x-auto">
        <h2 className="font-bold text-sm mb-2">📊 Route Reference Data</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
            {['Route','₦/km','Fuel/km','Tolls','Est. Hours','Risk','Notes'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
          </tr></thead>
          <tbody>
            {DEMO_ROUTES.map(r=>(
              <tr key={r.route} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                <td className="py-2.5 pr-4 font-bold whitespace-nowrap">{r.route}</td>
                <td className="py-2.5 pr-4 font-semibold text-green-600">₦{r.pricePerKm}</td>
                <td className="py-2.5 pr-4 text-red-500">₦{r.fuelCostPerKm}</td>
                <td className="py-2.5 pr-4">₦{r.tollCosts.toLocaleString()}</td>
                <td className="py-2.5 pr-4">{r.estimatedHours}h</td>
                <td className="py-2.5 pr-4"><Badge color={r.risk==='low'?'green':'amber'} size="xs">{r.risk}</Badge></td>
                <td className="py-2.5 text-xs text-[rgb(var(--c-muted))]">{r.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
