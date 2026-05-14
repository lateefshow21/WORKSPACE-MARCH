import { useState } from 'react';
import { StatCard, Badge, Button, DataCard, Tabs, AlertBanner, ProgressBar, KPICard, DataTable } from '../components/ui/index.jsx';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function PrecisionAgPage() {
  const [tab, setTab] = useState('vra');

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">🎯 Precision Agriculture</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Variable rate application, prescription maps, site-specific management zones, and precision input analytics</p>
        </div>
        <Badge color="green" size="sm">v12 Horizon — Precision Ag Module</Badge>
      </div>

      <Tabs tabs={[
        {value:'vra',label:'🗺️ VRA Maps'},
        {value:'zones',label:'🌾 Mgmt Zones'},
        {value:'yield_mapping',label:'📊 Yield Mapping'},
        {value:'input_analytics',label:'🧪 Input Analytics'},
        {value:'precision_roi',label:'💰 Precision ROI'},
      ]} active={tab} onChange={setTab} variant="underline"/>

      {tab === 'vra' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🗺️ Variable Rate Application Maps" message="AI-generated prescription maps tell your spreader/sprayer/drone exactly how much input to apply in each part of the field based on soil variability data." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active VRA Maps','3','green'],['Input Savings vs Uniform','18–22%','teal'],['GPS Coverage','DGPS ±10cm accuracy','blue'],['Yield Uniformity Improvement','14% less CV','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[
              {field:'Field X',crop:'Rice',input:'Urea (N)',uniform_rate:'120 kg/ha',vra_zones:[
                {zone:'Zone A (high fertility)',area:'1.2 ha',rate:'90 kg/ha',saving:'25% less'},
                {zone:'Zone B (medium)',area:'1.8 ha',rate:'120 kg/ha',saving:'Uniform'},
                {zone:'Zone C (low fertility)',area:'1.2 ha',rate:'155 kg/ha',saving:'+29% more'},
              ],total_saving:'12 kg N saved (₦11,400)',cv_before:48,cv_after:22},
              {field:'Field M',crop:'Potato',input:'NPK 20:10:10',uniform_rate:'300 kg/ha',vra_zones:[
                {zone:'Zone A (good soil)',area:'0.8 ha',rate:'240 kg/ha',saving:'20% less'},
                {zone:'Zone B (average)',area:'1.4 ha',rate:'300 kg/ha',saving:'Uniform'},
                {zone:'Zone C (depleted)',area:'0.9 ha',rate:'380 kg/ha',saving:'+27% more'},
              ],total_saving:'16 kg NPK saved (₦12,800)',cv_before:52,cv_after:24},
            ].map(m => (
              <DataCard key={m.field} title={`🗺️ ${m.field} — ${m.input} VRA Map`}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span>Crop: <span className="font-bold">{m.crop}</span></span>
                    <span>Uniform rate: <span className="font-bold">{m.uniform_rate}</span></span>
                    <Badge color="green" size="xs">{m.total_saving}</Badge>
                  </div>
                  <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-3 h-32 grid grid-cols-3 gap-1">
                    {m.vra_zones.map((z,i) => (
                      <div key={z.zone} className={`rounded-xl flex flex-col items-center justify-center ${i===0?'bg-blue-400/60':i===1?'bg-green-500/60':'bg-orange-500/70'}`}>
                        <p className="text-white text-[8px] font-bold text-center px-1">{z.zone.split(' ')[0]+' '+z.zone.split(' ')[1]}</p>
                        <p className="text-white font-black">{z.rate.split(' ')[0]}</p>
                        <p className="text-white/70 text-[7px]">{z.rate.split(' ').slice(1).join(' ')}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {m.vra_zones.map(z => (
                      <div key={z.zone} className="flex items-center justify-between text-xs">
                        <span>{z.zone}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{z.rate}</span>
                          <Badge color={z.saving.includes('less')?'teal':z.saving.includes('more')?'amber':'gray'} size="xs">{z.saving}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl text-center">
                      <p className="text-[rgb(var(--c-muted))]">Yield CV (before)</p>
                      <p className="font-black text-red-500">{m.cv_before}%</p>
                    </div>
                    <div className="p-2 bg-green-50 dark:bg-green-900/10 rounded-xl text-center">
                      <p className="text-[rgb(var(--c-muted))]">Yield CV (projected)</p>
                      <p className="font-black text-green-600">{m.cv_after}%</p>
                    </div>
                  </div>
                </div>
                <Button size="sm" className="mt-3 w-full" onClick={() => toast.success(`${m.field} VRA map synced to spreader controller`)}>Sync to Field Equipment</Button>
              </DataCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'zones' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌾 Management Zone Delineation" message="Cluster field areas with similar soil fertility, topography, and historical yield into management zones for site-specific treatment." dismissible/>
          <DataCard title="🌾 Management Zone Analysis — All Fields">
            <DataTable
              columns={[
                {key:'field',label:'Field'},
                {key:'zones',label:'# Zones'},
                {key:'delineation_method',label:'Method'},
                {key:'soil_ec',label:'Soil EC Range',render:v=><span>{v} dS/m</span>},
                {key:'ph_range',label:'pH Range'},
                {key:'om_range',label:'OM %'},
                {key:'yield_gap',label:'Yield Gap (zones)',render:v=><span className={`font-bold ${v>20?'text-amber-500':v>10?'text-blue-500':'text-green-600'}`}>{v}%</span>},
                {key:'vra_potential',label:'VRA Savings',render:v=><span className="font-bold text-green-600">{v}%</span>},
              ]}
              rows={[
                {field:'Field X (4.2ha)',zones:3,delineation_method:'EC + Yield map + Satellite',soil_ec:'0.2–1.4',ph_range:'5.8–6.8',om_range:'1.4–3.2',yield_gap:35,vra_potential:18},
                {field:'Field M (3.1ha)',zones:3,delineation_method:'EC + Topography',soil_ec:'0.1–0.9',ph_range:'5.2–6.4',om_range:'1.2–2.4',yield_gap:42,vra_potential:22},
                {field:'Field Z (2.8ha)',zones:2,delineation_method:'Yield map + NDVI history',soil_ec:'0.3–0.8',ph_range:'6.0–6.8',om_range:'2.0–3.4',yield_gap:18,vra_potential:12},
                {field:'Field K (3.9ha)',zones:3,delineation_method:'EC + Satellite NDVI',soil_ec:'0.2–1.1',ph_range:'5.6–6.6',om_range:'1.6–2.8',yield_gap:28,vra_potential:16},
                {field:'Field E (2.0ha)',zones:2,delineation_method:'Soil test grid + NDVI',soil_ec:'0.1–0.6',ph_range:'5.0–5.8',om_range:'0.8–1.6',yield_gap:52,vra_potential:24},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'yield_mapping' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 Historical Yield Maps" message="Build spatial yield maps from harvest data to identify high and low productivity zones within each field." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Avg Farm Yield','5.2 t/ha (rice avg)','green'],['Best Zone Yield','7.1 t/ha (Field X Zone A)','teal'],['Worst Zone Yield','2.8 t/ha (Field E Zone 2)','red'],['Farm Yield CV','31% (high variability)','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 3-Year Yield Map Summary">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={[
                {zone:'FX Zone A (high)',y21:6.2,y22:6.8,y23:7.1},{zone:'FX Zone B (med)',y21:5.0,y22:5.4,y23:5.6},
                {zone:'FX Zone C (low)',y21:3.4,y22:3.8,y23:4.2},{zone:'FM Zone A (good)',y21:21,y22:22,y23:24},
                {zone:'FM Zone B (poor)',y21:14,y22:15,y23:16},{zone:'FE Zone 1',y21:3.8,y22:4.0,y23:4.2},
                {zone:'FE Zone 2 (poor)',y21:2.4,y22:2.6,y23:2.8},
              ]}>
                <XAxis dataKey="zone" tick={{fontSize:7,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip/>
                <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                <Bar dataKey="y21" name="2020/21" fill="#94a3b8" radius={[2,2,0,0]}/>
                <Bar dataKey="y22" name="2021/22" fill="#3b82f6" radius={[2,2,0,0]}/>
                <Bar dataKey="y23" name="2022/23" fill="#22c55e" radius={[2,2,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab === 'input_analytics' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧪 Precision Input Analytics" message="Measure the return on every input — which fertilizers, pesticides, and biologicals are delivering the best yield response." dismissible/>
          <DataCard title="🧪 Input Response Analysis — Rice (Field X)">
            <DataTable
              columns={[
                {key:'input',label:'Input'},
                {key:'rate_applied',label:'Rate Applied'},
                {key:'cost_ha',label:'Cost/ha',render:v=><span className="font-mono">₦{v?.toLocaleString()}</span>},
                {key:'yield_response',label:'Yield Response'},
                {key:'revenue_increase',label:'Revenue Inc.',render:v=><span className="font-bold text-green-600">₦{v?.toLocaleString()}</span>},
                {key:'roi',label:'ROI',render:v=><span className={`font-extrabold text-xl ${v>300?'text-green-600':v>150?'text-blue-500':v>50?'text-amber-500':'text-red-500'}`}>{v}%</span>},
              ]}
              rows={[
                {input:'Urea (N fertilizer)',rate_applied:'120 kg/ha (split)',cost_ha:24000,yield_response:'+1.8 t/ha vs unfert.',revenue_increase:172800,roi:620},
                {input:'SSP (Phosphorus)',rate_applied:'333 kg/ha (basal)',cost_ha:26640,yield_response:'+0.6 t/ha yield bump',revenue_increase:57600,roi:116},
                {input:'MOP (Potassium)',rate_applied:'67 kg/ha',cost_ha:8040,yield_response:'+0.3 t/ha',revenue_increase:28800,roi:258},
                {input:'Zinc Sulphate',rate_applied:'15 kg/ha (basal)',cost_ha:3600,yield_response:'+0.2 t/ha on Zn-def soils',revenue_increase:19200,roi:433},
                {input:'Tricyclazole (Fungicide)',rate_applied:'1g/L foliar',cost_ha:8400,yield_response:'+0.4 t/ha (blast prevent.)',revenue_increase:38400,roi:357},
                {input:'Bacillus thuringiensis (Bt)',rate_applied:'Fortnightly spray',cost_ha:6000,yield_response:'+0.2 t/ha (borer prevent.)',revenue_increase:19200,roi:220},
                {input:'Irrigation (drip)',rate_applied:'268mm season total',cost_ha:18000,yield_response:'+1.2 t/ha vs rainfed',revenue_increase:115200,roi:540},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'precision_roi' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💰 Precision Agriculture ROI" message="Measure the financial return from investing in precision technology — GPS, sensors, drones, VRA, and AI advisory." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPICard title="Total Precision Ag Investment" value="₦2.84M" color="blue" icon="🏗️" subtitle="Cumulative (3 years)"/>
            <KPICard title="Annual Savings from PA" value="₦840K" trend="up" trendValue="+28%" color="green" icon="💰" subtitle="Input + labour savings"/>
            <KPICard title="Yield Improvement" value="+24%" trend="up" trendValue="vs 2020 baseline" color="teal" icon="🌾" subtitle="From precision management"/>
            <KPICard title="Payback Period" value="3.4 years" color="amber" icon="⏱️" subtitle="Full ROI by 2025"/>
          </div>
          <DataCard title="💰 ROI by Precision Technology">
            {[
              {tech:'Drip Irrigation System',investment:1240000,annual_saving:384000,annual_yield_gain:248000,total_benefit:632000,payback_yrs:1.96,roi_pct:51,status:'fully_paid'},
              {tech:'Soil Sensor Network (12 nodes)',investment:480000,annual_saving:168000,annual_yield_gain:124000,total_benefit:292000,payback_yrs:1.64,roi_pct:61,status:'fully_paid'},
              {tech:'DJI Agras T40 Drone',investment:840000,annual_saving:84000,annual_yield_gain:168000,total_benefit:252000,payback_yrs:3.33,roi_pct:30,status:'1yr remaining'},
              {tech:'VRA Application System',investment:180000,annual_saving:96000,annual_yield_gain:48000,total_benefit:144000,payback_yrs:1.25,roi_pct:80,status:'fully_paid'},
              {tech:'Weather Station (NiMet API)',investment:84000,annual_saving:48000,annual_yield_gain:24000,total_benefit:72000,payback_yrs:1.17,roi_pct:86,status:'fully_paid'},
            ].map(t => (
              <div key={t.tech} className="flex items-center gap-4 p-3.5 mb-2 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-sm">{t.tech}</p>
                    <Badge color={t.status==='fully_paid'?'green':'amber'} size="xs">{t.status.replace(/_/g,' ')}</Badge>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-[9px]">
                    <div><p className="text-[rgb(var(--c-muted))]">Investment</p><p className="font-bold">₦{t.investment.toLocaleString()}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Annual benefit</p><p className="font-bold text-green-600">₦{t.total_benefit.toLocaleString()}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Payback</p><p className="font-bold">{t.payback_yrs} yrs</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Annual ROI</p><p className={`font-extrabold text-lg ${t.roi_pct>60?'text-green-600':t.roi_pct>40?'text-blue-500':'text-amber-500'}`}>{t.roi_pct}%</p></div>
                  </div>
                </div>
              </div>
            ))}
          </DataCard>
        </div>
      )}
    </div>
  );
}
