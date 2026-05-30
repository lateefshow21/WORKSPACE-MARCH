import { useState } from 'react';
import { StatCard, Badge, Button, DataCard, Tabs, AlertBanner, ProgressBar, LiveBadge, KPICard , DataTable } from '../components/ui/index.jsx';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function SatelliteMonitoringPage() {
  const [tab, setTab] = useState('overview');

  const ndviHistory = [
    {date:'Sep 1',fx:0.48,fm:0.54,fz:0.62,fk:0.58,fe:0.42},
    {date:'Sep 8',fx:0.54,fm:0.58,fz:0.68,fk:0.62,fe:0.44},
    {date:'Sep 15',fx:0.60,fm:0.62,fz:0.72,fk:0.65,fe:0.46},
    {date:'Sep 22',fx:0.65,fm:0.64,fz:0.76,fk:0.67,fe:0.46},
    {date:'Sep 29',fx:0.69,fm:0.64,fz:0.79,fk:0.67,fe:0.47},
    {date:'Oct 6',fx:0.71,fm:0.62,fz:0.80,fk:0.68,fe:0.48},
    {date:'Oct 13',fx:0.72,fm:0.58,fz:0.81,fk:0.68,fe:0.48},
  ];

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">🛰️ Satellite Monitoring Centre</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Sentinel-2 + Landsat-9 multispectral imagery analysis — 10m resolution, 5-day revisit</p>
        </div>
        <LiveBadge label="Sentinel-2 Live Feed" color="blue"/>
      </div>

      <Tabs tabs={[
        {value:'overview',label:'🌍 Overview'},
        {value:'ndvi_trends',label:'📈 NDVI Trends'},
        {value:'indices',label:'🔬 Spectral Indices'},
        {value:'change_detection',label:'🔄 Change Detection'},
        {value:'alerts',label:'🚨 Satellite Alerts'},
      ]} active={tab} onChange={setTab} variant="underline"/>

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPICard title="Farm NDVI Average" value="0.66" trendValue="+0.04" trend="up" color="green" icon="🌿" subtitle="Healthy vegetation"/>
            <KPICard title="Green Area Coverage" value="84%" trendValue="+3%" trend="up" color="teal" icon="🌾" subtitle="vs 81% last month"/>
            <KPICard title="Stress Detection" value="Field M, E" color="amber" icon="⚠️" subtitle="Attention needed"/>
            <KPICard title="Last Satellite Pass" value="Today 09:42" color="blue" icon="🛰️" subtitle="Sentinel-2 pass"/>
          </div>
          <DataCard title="🌍 Farm NDVI Composite Map — Oct 13, 2023">
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-4 relative min-h-[320px] overflow-hidden">
              <div className="absolute inset-4 grid grid-cols-3 grid-rows-2 gap-3">
                {[
                  {name:'Field X (Rice)',ndvi:0.72,color:'bg-green-500',opacity:'opacity-80'},
                  {name:'Field M (Potato)',ndvi:0.58,color:'bg-yellow-400',opacity:'opacity-70'},
                  {name:'Field Z (Cabbage)',ndvi:0.81,color:'bg-green-600',opacity:'opacity-90'},
                  {name:'Field K (Chilli)',ndvi:0.68,color:'bg-green-400',opacity:'opacity-75'},
                  {name:'Field E (Maize)',ndvi:0.48,color:'bg-amber-500',opacity:'opacity-60'},
                  {name:'Field A (Prep)',ndvi:0.22,color:'bg-red-800',opacity:'opacity-40'},
                ].map(f => (
                  <div key={f.name} className={`${f.color} ${f.opacity} rounded-2xl flex flex-col items-center justify-center p-3 relative cursor-pointer hover:opacity-100 transition`}>
                    <p className="text-white font-black text-xl">{f.ndvi}</p>
                    <p className="text-white/90 text-[9px] font-semibold text-center leading-tight">{f.name}</p>
                    <div className="absolute top-2 right-2">
                      <Badge color={f.ndvi>=0.7?'green':f.ndvi>=0.55?'amber':'red'} size="xs">{f.ndvi>=0.7?'Good':f.ndvi>=0.55?'Moderate':'Poor'}</Badge>
                    </div>
                  </div>
                ))}
              </div>
              <div className="absolute bottom-3 left-3 flex gap-2">
                {[['bg-green-600','0.7+ (Excellent)'],['bg-green-400','0.55–0.7 (Good)'],['bg-yellow-400','0.4–0.55 (Moderate)'],['bg-red-700','<0.4 (Poor)']].map(([c,l]) => (
                  <div key={l} className="flex items-center gap-1"><div className={`w-3 h-3 ${c} rounded`}/><span className="text-[7px] text-white">{l}</span></div>
                ))}
              </div>
            </div>
          </DataCard>
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              {field:'Field X',ndvi:0.72,crop:'Rice',status:'Ripening',trend:'stable'},
              {field:'Field M',ndvi:0.58,crop:'Potato',status:'Stressed',trend:'declining'},
              {field:'Field Z',ndvi:0.81,crop:'Cabbage',status:'Excellent',trend:'improving'},
              {field:'Field K',ndvi:0.68,crop:'Chilli',status:'Good',trend:'stable'},
              {field:'Field E',ndvi:0.48,crop:'Maize',status:'Stressed',trend:'stable_low'},
              {field:'Field A',ndvi:0.22,crop:'Bare soil',status:'Fallow',trend:'n/a'},
            ].map(f => (
              <div key={f.field} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-3 text-center">
                <p className="font-extrabold text-xs">{f.field}</p>
                <p className={`text-2xl font-black my-1 ${f.ndvi>=0.7?'text-green-600':f.ndvi>=0.55?'text-amber-500':'text-red-500'}`}>{f.ndvi}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{f.crop}</p>
                <Badge color={f.status==='Excellent'||f.status==='Good'?'green':f.status==='Stressed'?'red':f.status==='Ripening'?'teal':'gray'} size="xs" className="mt-1">{f.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'ndvi_trends' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📈 NDVI Historical Trends" message="6-week NDVI trajectory for all fields from Sentinel-2 satellite imagery. Declining NDVI indicates stress, disease, or crop maturity." dismissible/>
          <DataCard title="📈 NDVI Trends — All Fields (6 Weeks)">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={ndviHistory}>
                <XAxis dataKey="date" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis domain={[0.2,0.9]} tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip/>
                <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                <Line type="monotone" dataKey="fx" name="Field X (Rice)" stroke="#22c55e" strokeWidth={2.5} dot={{r:3}}/>
                <Line type="monotone" dataKey="fm" name="Field M (Potato)" stroke="#ef4444" strokeWidth={2} dot={{r:3}}/>
                <Line type="monotone" dataKey="fz" name="Field Z (Cabbage)" stroke="#06b6d4" strokeWidth={2.5} dot={{r:3}}/>
                <Line type="monotone" dataKey="fk" name="Field K (Chilli)" stroke="#f59e0b" strokeWidth={2} dot={{r:3}}/>
                <Line type="monotone" dataKey="fe" name="Field E (Maize)" stroke="#8b5cf6" strokeWidth={2} dot={{r:3}} strokeDasharray="4 2"/>
              </LineChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <DataCard title="⚠️ NDVI Anomaly Analysis">
              {[
                {field:'Field M',trend:'Declining (−0.06 in 3 weeks)',interpretation:'Aphid stress + possible late blight onset. Immediate intervention required.',action:'Spray today — see pest module',color:'red'},
                {field:'Field X',trend:'Stable/plateau (0.71–0.72)',interpretation:'Normal — rice at ripening stage. NDVI plateau expected as plant senescence begins.',action:'Harvest preparation on schedule',color:'teal'},
                {field:'Field Z',trend:'Improving (+0.19 in 6 weeks)',interpretation:'Excellent head formation. Cabbage canopy developing well.',action:'Continue current management',color:'green'},
              ].map(a => (
                <div key={a.field} className={`p-3 mb-2 rounded-xl border ${a.color==='red'?'border-red-200 bg-red-50/20':a.color==='green'?'border-green-200 bg-green-50/10':'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-sm">{a.field}</p>
                    <Badge color={a.color==='red'?'red':a.color==='green'?'green':'teal'} size="xs">{a.trend}</Badge>
                  </div>
                  <p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">{a.interpretation}</p>
                  <p className="text-[9px] font-bold text-green-600">→ {a.action}</p>
                </div>
              ))}
            </DataCard>
            <DataCard title="🔬 NDVI vs Yield Correlation">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={[
                  {season:'2020/21',ndvi_peak:0.72,yield_tha:4.2},{season:'2021/22',ndvi_peak:0.74,yield_tha:4.8},
                  {season:'2022/23',ndvi_peak:0.78,yield_tha:5.0},{season:'2023/24',ndvi_peak:0.80,yield_tha:5.4},
                ]}>
                  <XAxis dataKey="season" tick={{fontSize:8,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis yAxisId="ndvi" tick={{fontSize:8,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} domain={[0,1]}/>
                  <YAxis yAxisId="yield" orientation="right" tick={{fontSize:8,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                  <Bar yAxisId="yield" dataKey="yield_tha" name="Yield (t/ha)" fill="#3b82f6" radius={[4,4,0,0]}/>
                  <Line yAxisId="ndvi" type="monotone" dataKey="ndvi_peak" name="Peak NDVI" stroke="#22c55e" strokeWidth={2} dot={{r:3}}/>
                </BarChart>
              </ResponsiveContainer>
              <p className="text-[9px] text-[rgb(var(--c-muted))] mt-2">Strong correlation (r=0.96) between peak NDVI and season yield confirms satellite data as reliable yield predictor.</p>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'indices' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔬 Multispectral Indices" message="Beyond NDVI — analyze water stress (NDWI), soil-adjusted vegetation (SAVI), chlorophyll content (NDRE), and more for precision farm management." dismissible/>
          <DataCard title="🔬 Spectral Index Dashboard — Field Level">
            <DataTable
              columns={[
                {key:'field',label:'Field',render:(v,r)=><div><p className="font-bold">{v}</p><p className="text-[8px] text-[rgb(var(--c-muted))]">{r.crop}</p></div>},
                {key:'ndvi',label:'NDVI',render:v=><span className={`font-extrabold ${v>=0.7?'text-green-600':v>=0.55?'text-amber-500':'text-red-500'}`}>{v}</span>},
                {key:'ndwi',label:'NDWI (Water)',render:v=><span className={`font-bold ${v>0.2?'text-blue-600':v>0?'text-teal-500':'text-red-500'}`}>{v}</span>},
                {key:'savi',label:'SAVI (Soil Adj.)',render:v=><span className="font-bold">{v}</span>},
                {key:'ndre',label:'NDRE (Chlorophyll)',render:v=><span className={`font-bold ${v>0.45?'text-green-600':v>0.3?'text-amber-500':'text-red-500'}`}>{v}</span>},
                {key:'evi',label:'EVI',render:v=><span className="font-bold">{v}</span>},
                {key:'water_status',label:'Water Status',render:v=><Badge color={v==='adequate'?'green':v==='stressed'?'red':'amber'} size="xs">{v}</Badge>},
                {key:'n_status',label:'N Status',render:v=><Badge color={v==='adequate'?'green':v==='deficient'?'red':'amber'} size="xs">{v}</Badge>},
              ]}
              rows={[
                {field:'Field X',crop:'Rice',ndvi:0.72,ndwi:0.24,savi:0.68,ndre:0.48,evi:0.62,water_status:'adequate',n_status:'adequate'},
                {field:'Field M',crop:'Potato',ndvi:0.58,ndwi:-0.08,savi:0.54,ndre:0.32,evi:0.48,water_status:'stressed',n_status:'deficient'},
                {field:'Field Z',crop:'Cabbage',ndvi:0.81,ndwi:0.32,savi:0.76,ndre:0.52,evi:0.72,water_status:'adequate',n_status:'adequate'},
                {field:'Field K',crop:'Chilli',ndvi:0.68,ndwi:0.18,savi:0.64,ndre:0.44,evi:0.58,water_status:'slight',n_status:'adequate'},
                {field:'Field E',crop:'Maize',ndvi:0.48,ndwi:-0.14,savi:0.44,ndre:0.28,evi:0.38,water_status:'stressed',n_status:'deficient'},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'change_detection' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔄 Change Detection Analysis" message="Automated detection of significant land use, vegetation, and anomaly changes between satellite passes." dismissible/>
          <DataCard title="🔄 Change Detection — Sep 1 vs Oct 13, 2023">
            <div className="space-y-3">
              {[
                {field:'Field M (Potato)',change_type:'Vegetation decline',magnitude:'−0.06 NDVI (−9.4%)',area_affected:'22% of field (0.68 ha)',cause:'Aphid infestation + water stress',alert:'CRITICAL — immediate intervention',color:'red'},
                {field:'Field X (Rice)',change_type:'Crop maturity (expected)',magnitude:'Plateau at 0.72 NDVI',area_affected:'100% (expected senescence)',cause:'Rice reaching harvest maturity',alert:'Normal — harvest ready Oct 14–18',color:'teal'},
                {field:'Field Z (Cabbage)',change_type:'Vigorous growth',magnitude:'+0.19 NDVI (+30.6%)',area_affected:'100% of field',cause:'Head formation and canopy closure',alert:'Excellent — harvest on track Oct 20',color:'green'},
                {field:'Field A (Fallow)',change_type:'Cover crop emergence (positive)',magnitude:'+0.08 NDVI from bare soil',area_affected:'100%',cause:'Cowpea cover crop establishing well',alert:'On track — soil rehabilitation proceeding',color:'green'},
              ].map(c => (
                <div key={c.field} className={`p-4 rounded-2xl border ${c.color==='red'?'border-red-300 bg-red-50/20':c.color==='green'?'border-green-200 bg-green-50/10':'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-extrabold text-sm">{c.field}</p>
                      <Badge color={c.color} size="xs">{c.change_type}</Badge>
                    </div>
                    <p className={`font-extrabold text-sm shrink-0 ml-2 ${c.color==='red'?'text-red-500':c.color==='green'?'text-green-600':'text-blue-500'}`}>{c.magnitude}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[9px] mb-2">
                    <div><p className="text-[rgb(var(--c-muted))]">Affected area</p><p className="font-semibold">{c.area_affected}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Cause</p><p className="font-semibold">{c.cause}</p></div>
                    <div className="col-span-1"><p className="text-[rgb(var(--c-muted))]">Alert</p><p className={`font-bold ${c.color==='red'?'text-red-600':c.color==='green'?'text-green-600':'text-teal-600'}`}>{c.alert}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'alerts' && (
        <div className="space-y-5">
          <AlertBanner type="warning" title="🚨 Satellite-Triggered Alerts" message="AI-powered alerts generated automatically when satellite imagery detects anomalies in your fields." dismissible/>
          <div className="space-y-3">
            {[
              {id:'SAT-2023-014',severity:'critical',title:'Severe vegetation stress — Field M (0.68 ha affected)',detail:'NDVI declined from 0.64 to 0.58 in 7 days. Area: N8.4820 E7.0382. Likely cause: aphid infestation (matches scouting data). Risk: 15–25% yield loss if untreated.',date:'Oct 13 10:18',action_taken:true,action:'Spray order created (SO-2023-042)'},
              {id:'SAT-2023-013',severity:'high',title:'Water stress signature — Field E (38% canopy wilting)',detail:'NDWI dropped to −0.14, indicating severe water deficit. ET-based calculation: 8.2mm irrigation deficit. Maize V4 stage — critical period.',date:'Oct 10 09:55',action_taken:false,action:'Irrigation scheduled Oct 15'},
              {id:'SAT-2023-012',severity:'medium',title:'Irregular NDVI patch — Field K northeast corner',detail:'250m² low-NDVI zone detected (NDVI 0.48 vs field avg 0.68). Possible cause: soil compaction, waterlogging, or localized pest damage. Recommend physical scouting.',date:'Oct 6 11:20',action_taken:false,action:'Scout report assigned to Chukwudi A.'},
            ].map(a => (
              <div key={a.id} className={`p-4 rounded-2xl border ${a.severity==='critical'?'border-red-300':a.severity==='high'?'border-amber-200':'border-[rgb(var(--c-border))]'} ${a.severity==='critical'?'bg-red-50/20':''}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-start gap-2">
                    <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${a.severity==='critical'?'bg-red-500 animate-pulse':a.severity==='high'?'bg-amber-500':'bg-blue-500'}`}/>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <code className="text-[9px] font-mono text-[rgb(var(--c-muted))]">{a.id}</code>
                        <Badge color={a.severity==='critical'?'red':a.severity==='high'?'amber':'blue'} size="xs">{a.severity}</Badge>
                        {a.action_taken && <Badge color="green" size="xs">✓ Action taken</Badge>}
                      </div>
                      <p className="font-extrabold text-sm">{a.title}</p>
                    </div>
                  </div>
                  <p className="text-[9px] text-[rgb(var(--c-muted))] shrink-0 ml-2">{a.date}</p>
                </div>
                <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2 ml-4">{a.detail}</p>
                <div className="ml-4 p-2 bg-[rgb(var(--c-bg))] rounded-xl border text-[9px]">
                  <span className="font-bold text-green-600">Action: </span>{a.action}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
