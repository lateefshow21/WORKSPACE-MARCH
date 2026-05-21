import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const DEMO_CROPS=[
  {name:'Rice FARO 44',hectares:3,stage:'grain_filling',healthScore:88,soilMoisture:72,pestRisk:'low',expectedYield:9200,plantedDate:'2024-07-15',harvestDate:'2024-11-01',variety:'FARO 44',irrigation:'supplemental',lastScouting:'2024-10-14'},
  {name:'Dried Chilli',hectares:0.5,stage:'fruiting',   healthScore:82,soilMoisture:58,pestRisk:'medium',expectedYield:480,plantedDate:'2024-08-01',harvestDate:'2024-11-15',variety:'Tatashe',irrigation:'rain_fed',lastScouting:'2024-10-12'},
  {name:'Moringa',     hectares:0.8,stage:'vegetative', healthScore:94,soilMoisture:65,pestRisk:'low',expectedYield:640,plantedDate:'2024-09-01',harvestDate:'2024-12-01',variety:'PKM-1',irrigation:'rain_fed',lastScouting:'2024-10-15'},
  {name:'Irish Potato',hectares:0.4,stage:'maturity',   healthScore:70,soilMoisture:60,pestRisk:'high',expectedYield:1800,plantedDate:'2024-07-20',harvestDate:'2024-10-25',variety:'Nicola',irrigation:'supplemental',lastScouting:'2024-10-10'},
];
const DEMO_RECS=[
  {_id:'r1',type:'irrigation', crop:'Rice FARO 44',   priority:'high',  message:'Grain filling stage requires consistent moisture. Irrigate 25mm within 48h.',dismissed:false,aiScore:92},
  {_id:'r2',type:'pest',       crop:'Irish Potato',   priority:'urgent',message:'Late blight risk HIGH based on weather data. Apply mancozeb fungicide immediately.',dismissed:false,aiScore:97},
  {_id:'r3',type:'fertiliser', crop:'Dried Chilli',   priority:'medium',message:'Apply potassium sulphate 50kg/ha to boost fruit quality and reduce blossom drop.',dismissed:false,aiScore:78},
  {_id:'r4',type:'harvest',    crop:'Irish Potato',   priority:'high',  message:'Harvest window: 5–7 days. Delaying beyond Oct 31 risks 15% yield loss.',dismissed:false,aiScore:95},
  {_id:'r5',type:'scouting',   crop:'Dried Chilli',   priority:'medium',message:'Scout for aphid colonies in southern rows. Medium risk period.',dismissed:false,aiScore:74},
];
const PEST_ALERTS=[
  {pest:'Late Blight',    crop:'Irish Potato',risk:'high',  forecast:'High humidity (>85%) expected Oct 17–19. Spray preventively.',treatment:'Mancozeb 80WP — 2kg/ha'},
  {pest:'Armyworm',       crop:'Rice FARO 44',risk:'medium',forecast:'Adult moth flight observed nearby. Scout fields Oct 20+.',treatment:'Emamectin benzoate 1.9EC'},
  {pest:'Aphid Infestation',crop:'Dried Chilli',risk:'medium',forecast:'Dry conditions favour rapid colony growth.',treatment:'Imidacloprid 200SL — 0.5L/ha'},
];
const WEATHER=[
  {day:'Today',icon:'🌤️',high:32,low:23,rain:0,humidity:68,wind:'NE 12km/h'},
  {day:'Fri',  icon:'⛅',high:30,low:22,rain:10,humidity:74,wind:'S 8km/h'},
  {day:'Sat',  icon:'🌧️',high:27,low:21,rain:65,humidity:88,wind:'SW 15km/h'},
  {day:'Sun',  icon:'🌧️',high:26,low:20,rain:80,humidity:90,wind:'SW 18km/h'},
  {day:'Mon',  icon:'🌦️',high:29,low:22,rain:20,humidity:78,wind:'W 10km/h'},
  {day:'Tue',  icon:'🌤️',high:31,low:23,rain:5, humidity:72,wind:'NE 9km/h'},
  {day:'Wed',  icon:'☀️',high:33,low:24,rain:0, humidity:65,wind:'NE 11km/h'},
];
const STAGE_ICONS={seedling:'🌱',vegetative:'🌿',flowering:'🌸',fruiting:'🍅',grain_filling:'🌾',maturity:'✅'};
const PEST_COLORS={low:'green',medium:'amber',high:'red',urgent:'red'};
const REC_ICONS={irrigation:'💧',pest:'🐛',fertiliser:'🧪',harvest:'✂️',scouting:'🔍',soil:'🌍'};

export default function CropInsightsPage() {
  const {toast}=useToast();
  const [tab,setTab]=useState('overview');
  const [crops,setCrops]=useState(DEMO_CROPS);
  const [recs,setRecs]=useState(DEMO_RECS);
  const [pests]=useState(PEST_ALERTS);
  const [selectedCrop,setSelectedCrop]=useState(null);

  useEffect(()=>{
    v19Api.cropOverview().then(r=>{
      if(r.data?.data?.activeCrops?.length) setCrops(r.data.data.activeCrops);
      if(r.data?.data?.aiRecommendations?.length) setRecs(r.data.data.aiRecommendations);
    });
  },[]);

  const dismissRec=async(id)=>{
    setRecs(p=>p.map(r=>r._id===id?{...r,dismissed:true}:r));
    await v19Api.dismissRec(id);
    toast.success('Recommendation dismissed.');
  };

  const activeRecs=recs.filter(r=>!r.dismissed);
  const urgent=activeRecs.filter(r=>r.priority==='urgent');
  const avgHealth=Math.round(crops.reduce((s,c)=>s+c.healthScore,0)/crops.length);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🌱 Crop Insights</h1><p className="text-sm text-[rgb(var(--c-muted))]">AI-powered crop monitoring · Weather · Pest alerts — v20 Ultimate</p></div>

      {urgent.length>0&&(
        <div className="flex items-start gap-3 p-4 bg-red-50 border-2 border-red-300 rounded-2xl dark:bg-red-900/10 dark:border-red-800">
          <span className="text-2xl">🚨</span>
          <div className="flex-1">
            <p className="font-bold text-red-700 dark:text-red-400">Urgent: {urgent.length} action{urgent.length>1?'s':''} required</p>
            <div className="space-y-1 mt-1">
              {urgent.map(r=><p key={r._id} className="text-sm text-red-600 dark:text-red-400">• {r.crop}: {r.message}</p>)}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Crops"  value={crops.length} icon="🌾" color="green"  subtitle={`${crops.reduce((s,c)=>s+c.hectares,0).toFixed(1)} ha planted`}/>
        <KPICard title="Avg Health"    value={`${avgHealth}%`} icon="💚" color={avgHealth>=80?'green':'amber'} subtitle="AI health score"/>
        <KPICard title="AI Recs Pending"value={activeRecs.length} icon="🤖" color="blue" subtitle={`${urgent.length} urgent`}/>
        <KPICard title="Pest Alerts"   value={pests.length} icon="🐛" color="amber" subtitle="Monitor closely"/>
      </div>

      <Tabs tabs={[{value:'overview',label:'🌾 Crops'},{value:'recs',label:`🤖 AI Recs (${activeRecs.length})`},{value:'pests',label:'🐛 Pest Alerts'},{value:'weather',label:'🌤️ Weather'}]} active={tab} onChange={setTab}/>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {crops.map(c=>(
            <div key={c.name} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-md transition cursor-pointer" onClick={()=>setSelectedCrop(selectedCrop?.name===c.name?null:c)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-bold text-base">{c.name}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{c.hectares} ha · {c.variety} · {c.irrigation.replace('_',' ')}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge color={PEST_COLORS[c.pestRisk]} size="xs">🐛 {c.pestRisk} risk</Badge>
                  <span className="text-[10px] text-[rgb(var(--c-muted))]">{STAGE_ICONS[c.stage]} {c.stage.replace(/_/g,' ')}</span>
                </div>
              </div>

              {/* Health bar */}
              <div className="mb-3">
                <div className="flex justify-between text-[10px] mb-1"><span className="text-[rgb(var(--c-muted))]">Health Score</span><span className={`font-bold ${c.healthScore>=80?'text-green-600':c.healthScore>=60?'text-amber-600':'text-red-600'}`}>{c.healthScore}%</span></div>
                <div className="h-2 bg-[rgb(var(--c-bg))] rounded-full"><div className={`h-full rounded-full transition-all ${c.healthScore>=80?'bg-green-500':c.healthScore>=60?'bg-amber-400':'bg-red-500'}`} style={{width:`${c.healthScore}%`}}/></div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center mb-3">
                <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{c.soilMoisture}%</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Soil Moisture</p></div>
                <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{(c.expectedYield/1000).toFixed(1)}t</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Exp. Yield</p></div>
                <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{c.harvestDate?.split('-')[1]}/{c.harvestDate?.split('-')[2]}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Harvest</p></div>
              </div>

              {selectedCrop?.name===c.name&&(
                <div className="mt-3 space-y-2 border-t border-[rgb(var(--c-border))] pt-3">
                  <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase tracking-wider">AI Recommendations</p>
                  {activeRecs.filter(r=>r.crop===c.name).length===0?<p className="text-xs text-[rgb(var(--c-muted))]">No active recommendations.</p>:activeRecs.filter(r=>r.crop===c.name).map(r=>(
                    <div key={r._id} className={`flex items-start gap-2 p-2 rounded-xl text-xs ${r.priority==='urgent'?'bg-red-50 dark:bg-red-900/20':r.priority==='high'?'bg-amber-50 dark:bg-amber-900/20':'bg-blue-50 dark:bg-blue-900/20'}`}>
                      <span>{REC_ICONS[r.type]||'💡'}</span>
                      <p className="flex-1">{r.message}</p>
                      <button onClick={e=>{e.stopPropagation();dismissRec(r._id);}} className="text-[rgb(var(--c-muted))] hover:text-red-500 shrink-0">✕</button>
                    </div>
                  ))}
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">Last scouting: {c.lastScouting}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab==='recs'&&(
        <div className="space-y-3">
          {activeRecs.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">🤖</div><p>All caught up! No pending recommendations.</p></div>}
          {activeRecs.map(r=>(
            <div key={r._id} className={`p-4 rounded-2xl border-2 transition ${r.priority==='urgent'?'border-red-300 bg-red-50 dark:bg-red-900/10':r.priority==='high'?'border-amber-300 bg-amber-50 dark:bg-amber-900/10':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl shrink-0">{REC_ICONS[r.type]||'💡'}</span>
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-bold">{r.crop}</span>
                      <Badge color={PEST_COLORS[r.priority]||'gray'} size="xs">{r.priority}</Badge>
                      <Badge color="purple" size="xs">AI {r.aiScore}%</Badge>
                    </div>
                    <p className="text-sm text-[rgb(var(--c-muted))]">{r.message}</p>
                  </div>
                </div>
                <Button variant="secondary" size="xs" onClick={()=>dismissRec(r._id)}>Dismiss</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab==='pests'&&(
        <div className="space-y-3">
          {pests.map((p,i)=>(
            <div key={i} className={`p-4 rounded-2xl border-2 ${p.risk==='high'?'border-red-300 bg-red-50 dark:bg-red-900/10':p.risk==='medium'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-green-200'}`}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div><p className="font-bold">{p.pest}</p><p className="text-xs text-[rgb(var(--c-muted))]">{p.crop}</p></div>
                <Badge color={PEST_COLORS[p.risk]} size="xs">🐛 {p.risk} risk</Badge>
              </div>
              <p className="text-sm text-[rgb(var(--c-muted))] mb-2">{p.forecast}</p>
              <div className="flex items-center gap-2 text-xs p-2 bg-white dark:bg-[rgb(var(--c-bg))] rounded-xl"><span className="font-bold">Treatment:</span><span className="text-[rgb(var(--c-muted))]">{p.treatment}</span></div>
            </div>
          ))}
        </div>
      )}

      {tab==='weather'&&(
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {WEATHER.map((w,i)=>(
            <div key={i} className={`p-3 rounded-2xl border text-center ${i===0?'border-blue-300 bg-blue-50 dark:bg-blue-900/10':w.rain>50?'border-gray-300 bg-gray-50 dark:bg-gray-900/10':'border-[rgb(var(--c-border))]'}`}>
              <p className="text-xs font-bold mb-1">{w.day}</p>
              <p className="text-2xl mb-1">{w.icon}</p>
              <p className="text-sm font-black">{w.high}°</p>
              <p className="text-[10px] text-[rgb(var(--c-muted))]">{w.low}° low</p>
              {w.rain>0&&<p className="text-[10px] text-blue-600 mt-1">🌧️ {w.rain}mm</p>}
              <p className="text-[10px] text-[rgb(var(--c-muted))]">💧{w.humidity}%</p>
              <p className="text-[10px] text-[rgb(var(--c-muted))]">💨{w.wind.split(' ')[1]}</p>
            </div>
          ))}
          <div className="col-span-full p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-200 text-xs text-amber-800 dark:text-amber-300">
            ⚠️ <strong>Spray Advisory:</strong> Avoid spraying Sat–Sun due to heavy rain forecast. Schedule fungicide application for Monday or Tuesday.
          </div>
        </div>
      )}
    </div>
  );
}
