import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Button, DataCard, Tabs } from '../../components/ui/index.jsx';
import { v19Api } from '../../lib/roleApi.js';

const CROPS=['rice','maize','sorghum','cassava','yam','tomato','chilli','soybean','moringa','potato','onion','pepper'];
const STAGES=['seedling','vegetative','flowering','fruiting','grain_filling','maturity'];

export default function AgriToolsPage() {
  const {toast}=useToast();
  const [tab,setTab]=useState('yield');
  const [loading,setLoading]=useState(false);
  const [result,setResult]=useState(null);

  // Forms
  const [yield_,setYield]=useState({crop:'rice',areaHa:'1',irrigationType:'rain_fed',seedVariety:'',soilType:'loamy'});
  const [profit,setProfit]=useState({crop:'rice',areaHa:'1',seedCost:'8000',fertCost:'18000',labourCost:'15000',irrigationCost:'5000',otherCost:'3000',expectedPricePerKg:'4800',expectedYieldKgHa:'3000'});
  const [fert,setFert]=useState({crop:'rice',areaHa:'1',soilNitrogen:'medium',targetYield:'3000'});
  const [irrig,setIrrig]=useState({crop:'rice',areaHa:'1',currentMoisture:'45',cropStage:'vegetative',soilType:'loamy'});
  const [spray,setSpray]=useState({crop:'rice',pests:'armyworm',weatherForecast:'sunny'});

  const run=async(apiCall,form)=>{
    setLoading(true);setResult(null);
    const r=await apiCall(form);
    if(r.error) toast.error(r.error); else setResult(r.data?.data);
    setLoading(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  const ResultPanel=({r})=>{
    if(!r) return null;
    return (
      <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-2xl border border-green-200 dark:border-green-800 space-y-3">
        <p className="text-sm font-bold text-green-700 dark:text-green-300">📊 Results</p>
        {Object.entries(r).filter(([k])=>!['assumptions','applicationSchedule','schedule','recommendations'].includes(k)).map(([k,v])=>(
          <div key={k} className="flex justify-between text-sm">
            <span className="text-[rgb(var(--c-muted))] capitalize">{k.replace(/([A-Z])/g,' $1').replace(/([a-z])([0-9])/g,'$1 $2')}</span>
            <span className="font-bold">{typeof v==='number'?v.toLocaleString():String(v)}</span>
          </div>
        ))}
        {r.assumptions&&<div className="text-xs text-[rgb(var(--c-muted))] border-t border-green-200 pt-2"><strong>Assumptions:</strong> {Object.entries(r.assumptions).map(([k,v])=>`${k}: ${v}`).join(' · ')}</div>}
        {r.applicationSchedule&&<div className="mt-2"><p className="text-xs font-bold text-[rgb(var(--c-muted))] mb-1">APPLICATION SCHEDULE</p>{r.applicationSchedule.map((s,i)=><p key={i} className="text-xs text-[rgb(var(--c-muted))] ml-2">• {s}</p>)}</div>}
        {r.recommendations&&Array.isArray(r.recommendations)&&<div className="mt-2 space-y-2">{r.recommendations.map((rec,i)=>(
          <div key={i} className="p-2 bg-white dark:bg-green-900/20 rounded-xl text-xs">
            <div className="flex justify-between font-bold"><span>{rec.nutrient}</span><span>{rec.product}</span></div>
            <div className="text-[rgb(var(--c-muted))] mt-0.5">{rec.rateKgHa} kg/ha · Total: {rec.totalKg} kg · Est. ₦{rec.costEstimate?.toLocaleString()}</div>
            <div className="text-[rgb(var(--c-muted))]">{rec.timing}</div>
          </div>
        ))}</div>}
        {r.schedule&&Array.isArray(r.schedule)&&<div className="mt-2 space-y-2">{r.schedule.map((s,i)=>(
          <div key={i} className="p-2 bg-white dark:bg-green-900/20 rounded-xl text-xs">
            <div className="font-bold">{s.week} — {s.product}</div>
            <div className="text-[rgb(var(--c-muted))]">{s.target} · {s.rate}</div>
            <div className="text-amber-600">⚠️ {s.caution}</div>
          </div>
        ))}</div>}
      </div>
    );
  };

  return (
    <div className="space-y-5 p-4 max-w-4xl mx-auto">
      <div><h1 className="text-2xl font-black">🧮 Agri Tools Suite</h1><p className="text-sm text-[rgb(var(--c-muted))]">Precision farming calculators &amp; planners — v19 Platinum</p></div>

      <Tabs tabs={[{value:'yield',label:'🌾 Yield Est.'},{value:'profit',label:'💰 Profit Plan'},{value:'fert',label:'🧪 Fertiliser'},{value:'irrig',label:'💧 Irrigation'},{value:'spray',label:'🌿 Spray Calendar'}]} active={tab} onChange={setTab}/>

      {tab==='yield' && (
        <DataCard title="🌾 Yield Estimator">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <F label="Crop"><select className={inp} value={yield_.crop} onChange={e=>setYield(f=>({...f,crop:e.target.value}))}>{CROPS.map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}</select></F>
            <F label="Area (hectares)"><input className={inp} type="number" value={yield_.areaHa} onChange={e=>setYield(f=>({...f,areaHa:e.target.value}))} placeholder="1"/></F>
            <F label="Irrigation"><select className={inp} value={yield_.irrigationType} onChange={e=>setYield(f=>({...f,irrigationType:e.target.value}))}><option value="rain_fed">Rain-fed</option><option value="supplemental">Supplemental</option><option value="full">Full Irrigation</option></select></F>
            <F label="Soil Type"><select className={inp} value={yield_.soilType} onChange={e=>setYield(f=>({...f,soilType:e.target.value}))}><option value="loamy">Loamy</option><option value="sandy_loam">Sandy Loam</option><option value="clay">Clay</option><option value="sandy">Sandy</option></select></F>
            <F label="Seed Variety (optional)"><input className={inp} value={yield_.seedVariety} onChange={e=>setYield(f=>({...f,seedVariety:e.target.value}))} placeholder="e.g. FARO 44"/></F>
          </div>
          <Button loading={loading} onClick={()=>run(v19Api.yieldEstimate,yield_)}>📊 Calculate Yield</Button>
          <ResultPanel r={result}/>
        </DataCard>
      )}

      {tab==='profit' && (
        <DataCard title="💰 Profit Planner">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <F label="Crop"><select className={inp} value={profit.crop} onChange={e=>setProfit(f=>({...f,crop:e.target.value}))}>{CROPS.map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}</select></F>
            <F label="Area (ha)"><input className={inp} type="number" value={profit.areaHa} onChange={e=>setProfit(f=>({...f,areaHa:e.target.value}))}/></F>
            <F label="Seed Cost (₦/ha)"><input className={inp} type="number" value={profit.seedCost} onChange={e=>setProfit(f=>({...f,seedCost:e.target.value}))}/></F>
            <F label="Fertiliser Cost (₦/ha)"><input className={inp} type="number" value={profit.fertCost} onChange={e=>setProfit(f=>({...f,fertCost:e.target.value}))}/></F>
            <F label="Labour Cost (₦/ha)"><input className={inp} type="number" value={profit.labourCost} onChange={e=>setProfit(f=>({...f,labourCost:e.target.value}))}/></F>
            <F label="Irrigation Cost (₦/ha)"><input className={inp} type="number" value={profit.irrigationCost} onChange={e=>setProfit(f=>({...f,irrigationCost:e.target.value}))}/></F>
            <F label="Expected Price (₦/kg)"><input className={inp} type="number" value={profit.expectedPricePerKg} onChange={e=>setProfit(f=>({...f,expectedPricePerKg:e.target.value}))}/></F>
            <F label="Expected Yield (kg/ha)"><input className={inp} type="number" value={profit.expectedYieldKgHa} onChange={e=>setProfit(f=>({...f,expectedYieldKgHa:e.target.value}))}/></F>
          </div>
          <Button loading={loading} onClick={()=>run(v19Api.profitPlanner,profit)}>💰 Calculate Profit</Button>
          <ResultPanel r={result}/>
        </DataCard>
      )}

      {tab==='fert' && (
        <DataCard title="🧪 Fertiliser Calculator">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <F label="Crop"><select className={inp} value={fert.crop} onChange={e=>setFert(f=>({...f,crop:e.target.value}))}>{CROPS.map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}</select></F>
            <F label="Area (ha)"><input className={inp} type="number" value={fert.areaHa} onChange={e=>setFert(f=>({...f,areaHa:e.target.value}))}/></F>
            <F label="Soil Nitrogen Level"><select className={inp} value={fert.soilNitrogen} onChange={e=>setFert(f=>({...f,soilNitrogen:e.target.value}))}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></F>
            <F label="Target Yield (kg/ha)"><input className={inp} type="number" value={fert.targetYield} onChange={e=>setFert(f=>({...f,targetYield:e.target.value}))}/></F>
          </div>
          <Button loading={loading} onClick={()=>run(v19Api.fertiliserCalc,fert)}>🧪 Get Recommendations</Button>
          <ResultPanel r={result}/>
        </DataCard>
      )}

      {tab==='irrig' && (
        <DataCard title="💧 Irrigation Planner">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <F label="Crop"><select className={inp} value={irrig.crop} onChange={e=>setIrrig(f=>({...f,crop:e.target.value}))}>{CROPS.map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}</select></F>
            <F label="Area (ha)"><input className={inp} type="number" value={irrig.areaHa} onChange={e=>setIrrig(f=>({...f,areaHa:e.target.value}))}/></F>
            <F label="Current Soil Moisture (%)"><input className={inp} type="number" value={irrig.currentMoisture} onChange={e=>setIrrig(f=>({...f,currentMoisture:e.target.value}))} placeholder="45"/></F>
            <F label="Crop Stage"><select className={inp} value={irrig.cropStage} onChange={e=>setIrrig(f=>({...f,cropStage:e.target.value}))}>{STAGES.map(s=><option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}</select></F>
          </div>
          <Button loading={loading} onClick={()=>run(v19Api.irrigationPlan,irrig)}>💧 Get Irrigation Plan</Button>
          <ResultPanel r={result}/>
        </DataCard>
      )}

      {tab==='spray' && (
        <DataCard title="🌿 Spray Calendar">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <F label="Crop"><select className={inp} value={spray.crop} onChange={e=>setSpray(f=>({...f,crop:e.target.value}))}>{CROPS.map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}</select></F>
            <F label="Active Pests/Diseases"><input className={inp} value={spray.pests} onChange={e=>setSpray(f=>({...f,pests:e.target.value}))} placeholder="e.g. armyworm, aphids, blast"/></F>
            <F label="Weather Forecast"><select className={inp} value={spray.weatherForecast} onChange={e=>setSpray(f=>({...f,weatherForecast:e.target.value}))}><option value="sunny">Sunny</option><option value="partly_cloudy">Partly Cloudy</option><option value="rainy">Rainy forecast</option></select></F>
          </div>
          <Button loading={loading} onClick={()=>run(v19Api.sprayCalendar,spray)}>🌿 Generate Spray Calendar</Button>
          <ResultPanel r={result}/>
        </DataCard>
      )}
    </div>
  );
}
