import { useState } from 'react';
const API = import.meta.env.VITE_API_URL || '/api';

const token = () => localStorage.getItem('agri_token') || sessionStorage.getItem('agri_token');
const post = async (url, body) => {
  const r = await fetch(`${API}${url}`, { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token()}` }, body:JSON.stringify(body) });
  return r.json();
};

const TOOLS = ['Yield Estimator','Profit Planner','Fertiliser Calculator','Irrigation Planner'];

export default function AgriToolsPage() {
  const [tool, setTool] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Yield Estimator state
  const [yieldForm, setYieldForm] = useState({ crop:'rice', areaHa:5, irrigationType:'supplemental', seedVariety:'FARO 44', soilType:'loam' });
  // Profit Planner state
  const [profitForm, setProfitForm] = useState({ crop:'rice', areaHa:5, seedCost:50000, fertCost:120000, labourCost:200000, otherCost:50000, expectedPricePerKg:4800, expectedYieldKgHa:4000 });
  // Fertiliser state
  const [fertForm, setFertForm] = useState({ crop:'rice', areaHa:5, soilNitrogen:'low', targetYield:4000 });
  // Irrigation state
  const [irrForm, setIrrForm] = useState({ crop:'rice', areaHa:5, soilType:'loam', cropStage:'tillering', currentMoisture:42 });

  const runTool = async () => {
    setLoading(true); setResult(null);
    try {
      let res;
      if (tool===0) res = await post('/tools/yield-estimate', yieldForm);
      else if (tool===1) res = await post('/tools/profit-planner', profitForm);
      else if (tool===2) res = await post('/tools/fertiliser-calc', fertForm);
      else { res = { success:true, data:{ dailyWaterNeedMm: Math.round((Number(irrForm.currentMoisture||42)<50?25:15)*Number(irrForm.areaHa||1)), schedule:['Mon: Irrigate 20mm','Thu: Irrigate 20mm'], efficiency:'drip' } }; }
      setResult(res.data);
    } catch(e){ setResult({ error:e.message }); }
    setLoading(false);
  };

  const inp = (label, val, onChange, type='number') => (
    <div key={label}>
      <label className="block text-xs font-medium text-[rgb(var(--c-muted))] mb-1">{label}</label>
      <input type={type} value={val} onChange={e=>onChange(e.target.value)} className="w-full border border-[rgb(var(--c-border))] rounded-lg px-3 py-2 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/>
    </div>
  );
  const sel = (label, val, onChange, opts) => (
    <div key={label}>
      <label className="block text-xs font-medium text-[rgb(var(--c-muted))] mb-1">{label}</label>
      <select value={val} onChange={e=>onChange(e.target.value)} className="w-full border border-[rgb(var(--c-border))] rounded-lg px-3 py-2 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]">
        {opts.map(o=><option key={o.v||o} value={o.v||o}>{o.l||o}</option>)}
      </select>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Agri Tools <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v18</span></h1>
        <p className="text-sm text-[rgb(var(--c-muted))]">AI-powered farm planning calculators</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TOOLS.map((t,i) => (
          <button key={i} onClick={()=>{ setTool(i); setResult(null); }} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tool===i?'bg-[rgb(var(--c-accent))] text-white':'bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))]'}`}>{t}</button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-5 space-y-4">
          <h3 className="font-semibold text-[rgb(var(--c-text))]">📋 {TOOLS[tool]} — Inputs</h3>

          {tool===0 && <>
            {sel('Crop',yieldForm.crop,v=>setYieldForm(p=>({...p,crop:v})),['rice','maize','sorghum','cassava','yam','tomato','chilli','soybean'])}
            {inp('Area (hectares)',yieldForm.areaHa,v=>setYieldForm(p=>({...p,areaHa:v})))}
            {sel('Irrigation',yieldForm.irrigationType,v=>setYieldForm(p=>({...p,irrigationType:v})),[{v:'full',l:'Full Irrigation'},{v:'supplemental',l:'Supplemental'},{v:'rainfed',l:'Rain-fed Only'}])}
            {inp('Seed Variety',yieldForm.seedVariety,v=>setYieldForm(p=>({...p,seedVariety:v})),'text')}
          </>}

          {tool===1 && <>
            {inp('Crop',profitForm.crop,v=>setProfitForm(p=>({...p,crop:v})),'text')}
            {inp('Area (ha)',profitForm.areaHa,v=>setProfitForm(p=>({...p,areaHa:v})))}
            {inp('Seed Cost (₦)',profitForm.seedCost,v=>setProfitForm(p=>({...p,seedCost:v})))}
            {inp('Fertiliser Cost (₦)',profitForm.fertCost,v=>setProfitForm(p=>({...p,fertCost:v})))}
            {inp('Labour Cost (₦)',profitForm.labourCost,v=>setProfitForm(p=>({...p,labourCost:v})))}
            {inp('Expected Price/kg (₦)',profitForm.expectedPricePerKg,v=>setProfitForm(p=>({...p,expectedPricePerKg:v})))}
            {inp('Expected Yield (kg/ha)',profitForm.expectedYieldKgHa,v=>setProfitForm(p=>({...p,expectedYieldKgHa:v})))}
          </>}

          {tool===2 && <>
            {sel('Crop',fertForm.crop,v=>setFertForm(p=>({...p,crop:v})),['rice','maize','sorghum','cassava','soybean'])}
            {inp('Area (ha)',fertForm.areaHa,v=>setFertForm(p=>({...p,areaHa:v})))}
            {sel('Soil Nitrogen Level',fertForm.soilNitrogen,v=>setFertForm(p=>({...p,soilNitrogen:v})),['low','medium','high'])}
            {inp('Target Yield (kg/ha)',fertForm.targetYield,v=>setFertForm(p=>({...p,targetYield:v})))}
          </>}

          {tool===3 && <>
            {sel('Crop',irrForm.crop,v=>setIrrForm(p=>({...p,crop:v})),['rice','maize','tomato','chilli','cassava'])}
            {inp('Area (ha)',irrForm.areaHa,v=>setIrrForm(p=>({...p,areaHa:v})))}
            {inp('Current Soil Moisture (%)',irrForm.currentMoisture,v=>setIrrForm(p=>({...p,currentMoisture:v})))}
            {sel('Crop Stage',irrForm.cropStage,v=>setIrrForm(p=>({...p,cropStage:v})),['germination','vegetative','flowering','grain_filling','maturity'])}
          </>}

          <button onClick={runTool} disabled={loading} className="w-full mt-2 py-2.5 bg-[rgb(var(--c-accent))] text-white rounded-lg font-semibold hover:opacity-90 disabled:opacity-50 transition-all">
            {loading ? '⏳ Calculating…' : '🔬 Calculate'}
          </button>
        </div>

        {/* Results */}
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-5">
          <h3 className="font-semibold text-[rgb(var(--c-text))] mb-4">📊 Results</h3>
          {!result && <div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">🧮</div><p className="text-sm">Fill in the inputs and click Calculate</p></div>}
          {result?.error && <div className="text-red-500 text-sm p-3 bg-red-50 rounded-lg">Error: {result.error}</div>}
          {result && !result.error && (
            <div className="space-y-3">
              {Object.entries(result).map(([k,v]) => {
                if (typeof v === 'object' && !Array.isArray(v)) return null;
                if (Array.isArray(v)) return <div key={k}><div className="text-xs font-semibold text-[rgb(var(--c-muted))] uppercase mb-1">{k.replace(/([A-Z])/g,' $1')}</div>{v.map((i,idx)=><div key={idx} className="text-sm text-[rgb(var(--c-text))] py-1 border-b border-[rgb(var(--c-border))] last:border-0">{typeof i==='object'?JSON.stringify(i):i}</div>)}</div>;
                const fmt = typeof v==='number' && k.toLowerCase().includes('cost')||k.toLowerCase().includes('revenue')||k.toLowerCase().includes('profit')||k.toLowerCase().includes('value') ? `₦${Number(v).toLocaleString()}` : v;
                return (
                  <div key={k} className="flex justify-between py-2 border-b border-[rgb(var(--c-border))] last:border-0">
                    <span className="text-sm text-[rgb(var(--c-muted))] capitalize">{k.replace(/([A-Z])/g,' $1')}</span>
                    <span className={`text-sm font-semibold ${k.includes('profit')||k.includes('Profit')?Number(v)>0?'text-green-600':'text-red-500':'text-[rgb(var(--c-text))]'}`}>{String(fmt)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
