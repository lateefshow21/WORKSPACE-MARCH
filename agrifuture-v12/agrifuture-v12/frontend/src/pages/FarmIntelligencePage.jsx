import { useState } from 'react';
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Lightbulb, RefreshCw } from 'lucide-react';
import { StatCard, Badge, Button, DataCard, Tabs, AlertBanner, ProgressBar, LiveBadge , KPICard} from '../components/ui/index.jsx';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, ComposedChart, Area, AreaChart } from 'recharts';

export default function FarmIntelligencePage() {
  const [tab, setTab] = useState('farm_score');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1800);
  };

  const farmScore = 78;

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">🧠 Farm Intelligence Centre</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">AI-powered farm health score, decision intelligence, and strategic insights</p>
        </div>
        <div className="flex items-center gap-2">
          <LiveBadge label="v12 Horizon" color="green"/>
          <Button variant="secondary" size="sm" icon={<RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}/>} onClick={handleRefresh}>
            Refresh Intelligence
          </Button>
        </div>
      </div>

      <Tabs tabs={[
        {value:'farm_score',label:'🏆 Farm Score'},
        {value:'decisions',label:'🎯 Decision Hub'},
        {value:'predictions',label:'🔮 Predictions'},
        {value:'opportunities',label:'💡 Opportunities'},
        {value:'risks',label:'⚠️ Risk Radar'},
        {value:'performance_report',label:'📊 Performance Report'},{value:'benchmarking',label:'🏆 Benchmarking'},{value:'strategic_plan',label:'🗺️ Strategic Plan'},{value:'investor_view',label:'💼 Investor View'},
      ]} active={tab} onChange={setTab} variant="underline"/>

      {tab === 'farm_score' && (
        <div className="space-y-5">
          {/* Big Score Hero */}
          <div className="bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"/>
            <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              <div className="col-span-2">
                <p className="text-green-200 text-sm font-semibold uppercase tracking-wider mb-1">Overall Farm Intelligence Score</p>
                <div className="flex items-baseline gap-3">
                  <p className="text-7xl font-black">{farmScore}</p>
                  <div>
                    <p className="text-2xl font-bold opacity-60">/ 100</p>
                    <Badge color="green" size="sm">Grade B+ · Good</Badge>
                  </div>
                </div>
                <p className="text-green-100 text-sm mt-2 max-w-lg">Your farm is performing above the regional average. Key opportunities: irrigation efficiency, biocontrol expansion, and chilli export strategy.</p>
                <div className="flex gap-6 mt-4 text-sm">
                  {[['Rank in Nigeria','Top 22%'],['Trend','↑ +4 pts this quarter'],['Peer avg','62 / 100']].map(([l,v]) => (
                    <div key={l}><p className="text-green-300 text-xs">{l}</p><p className="font-extrabold">{v}</p></div>
                  ))}
                </div>
              </div>
              <div className="hidden lg:block">
                <RadarChart width={200} height={180} data={[
                  {subject:'Yield',A:82},{subject:'Finance',A:74},{subject:'Water',A:86},{subject:'Soil',A:72},{subject:'Sustainability',A:78},{subject:'Compliance',A:88},{subject:'Efficiency',A:76},
                ]}>
                  <PolarGrid stroke="rgba(255,255,255,0.2)"/>
                  <PolarAngleAxis dataKey="subject" tick={{fill:'rgba(255,255,255,0.8)',fontSize:9}}/>
                  <Radar dataKey="A" fill="rgba(255,255,255,0.2)" stroke="white" strokeWidth={2}/>
                </RadarChart>
              </div>
            </div>
          </div>

          {/* Score breakdown */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {label:'Yield Performance',score:82,trend:'+3',color:'green',icon:'🌾'},
              {label:'Financial Health',score:74,trend:'+6',color:'blue',icon:'💰'},
              {label:'Water Efficiency',score:86,trend:'+8',color:'teal',icon:'💧'},
              {label:'Soil Health',score:72,trend:'+2',color:'amber',icon:'🌱'},
              {label:'Sustainability',score:78,trend:'+4',color:'green',icon:'🌍'},
              {label:'Compliance',score:88,trend:'0',color:'teal',icon:'✅'},
              {label:'Input Efficiency',score:76,trend:'+5',color:'blue',icon:'🧪'},
              {label:'Market Positioning',score:64,trend:'+2',color:'amber',icon:'📈'},
            ].map(s => (
              <div key={s.label} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{s.icon}</span>
                  <div className="text-right">
                    <p className={`text-2xl font-black ${s.score >= 80 ? 'text-green-600' : s.score >= 70 ? 'text-blue-500' : 'text-amber-500'}`}>{s.score}</p>
                    <p className={`text-[9px] font-bold ${parseFloat(s.trend) > 0 ? 'text-green-500' : 'text-[rgb(var(--c-muted))]'}`}>{s.trend !== '0' ? (parseFloat(s.trend) > 0 ? '↑' : '↓') + s.trend + ' pts' : 'No change'}</p>
                  </div>
                </div>
                <p className="text-xs font-semibold">{s.label}</p>
                <ProgressBar value={s.score} max={100} color={s.color} height="h-1.5" className="mt-2"/>
              </div>
            ))}
          </div>

          <DataCard title="📈 Farm Intelligence Score — 12-Month Trend">
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={[
                {m:'Nov',score:62},{m:'Dec',score:64},{m:'Jan',score:65},{m:'Feb',score:66},{m:'Mar',score:68},{m:'Apr',score:70},
                {m:'May',score:71},{m:'Jun',score:72},{m:'Jul',score:73},{m:'Aug',score:74},{m:'Sep',score:76},{m:'Oct',score:78},
              ]}>
                <XAxis dataKey="m" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis domain={[55,100]} tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip/>
                <defs><linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
                <Line type="monotone" dataKey="score" name="Farm Score" stroke="#22c55e" strokeWidth={3} dot={{r:3}} fill="url(#scoreGrad)"/>
              </LineChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab === 'decisions' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🎯 AI Decision Hub" message="Priority decisions recommended by the AI based on real-time farm data. Each decision includes supporting data, expected impact, and implementation steps." dismissible/>
          <div className="space-y-4">
            {[
              {
                id:'DEC-001', priority:1, title:'Spray Field M for aphid outbreak — Economic threshold exceeded',
                urgency:'critical', impact:'Prevent 15–25% yield loss (₦124,000 risk)', deadline:'Today — Oct 15',
                evidence:['Aphid count: 38/leaf (ET: 25/leaf — exceeded by 52%)','NDVI decline detected in potato canopy from Oct 10 scan','Weather window: dry conditions Oct 15–17 optimal for spraying'],
                steps:['Prepare spray mix: Imidacloprid 200SL 0.5mL/L + Emamectin 0.5mL/L in 200L','Load DJI T40 drone with 40L mix','Schedule morning spray Oct 15 — wind < 15 km/h predicted','Record spray in compliance log','Scout Oct 18 to confirm knockdown'],
                confirmed:false
              },
              {
                id:'DEC-002', priority:2, title:'Lock in Urea price with AgroMart before surge hits Q4',
                urgency:'high', impact:'Potential ₦184,000 savings vs spot price in Nov–Dec',
                deadline:'This week — before Oct 20',
                evidence:['Global urea price up 28% in 3 weeks','AgroMart current price: ₦7,500/bag (Nov estimate: ₦9,200)','Need: 188 bags Q4 across all fields'],
                steps:['Contact AgroMart rep: 0802-XXX-XXXX','Request 6-month price contract at ₦7,500 for 200 bags','Pay 30% deposit (₦450,000) from operating account','Schedule deliveries: Nov 1, Dec 15, Jan 15'],
                confirmed:false
              },
              {
                id:'DEC-003', priority:3, title:'Register with NSITF within 30 days to avoid penalty',
                urgency:'high', impact:'Avoid up to ₦480,000 in fines + liability exposure',
                deadline:'Nov 14, 2023',
                evidence:['Farm not registered with NSITF Social Insurance Fund','NSITF Act 2010 requires all employers with 1+ employees','Inspection risk if NAFDAC auditor flags during next compliance review'],
                steps:['Gather: CAC certificate, staff list (24 employees), 3-month payroll','Visit NSITF Abuja branch (Plot 496, Constitution Ave)','Register online at nsitf.gov.ng as alternative','Monthly contribution: 1% of payroll (est. ₦48,000/month)'],
                confirmed:false
              },
            ].map(d => (
              <div key={d.id} className={`rounded-2xl border overflow-hidden ${d.urgency === 'critical' ? 'border-red-300' : 'border-amber-200'}`}>
                <div className={`flex items-center justify-between p-4 ${d.urgency === 'critical' ? 'bg-red-50/20' : 'bg-amber-50/10'}`}>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-5 h-5 rounded-full bg-[rgb(var(--c-muted))] text-white text-xs flex items-center justify-center font-bold">{d.priority}</span>
                      <Badge color={d.urgency === 'critical' ? 'red' : 'amber'} dot size="xs">{d.urgency}</Badge>
                      <code className="text-[9px] text-[rgb(var(--c-muted))] font-mono">{d.id}</code>
                    </div>
                    <p className="font-extrabold text-sm">{d.title}</p>
                    <div className="flex gap-3 text-[10px] mt-1">
                      <span className="text-green-600 font-bold">💰 {d.impact}</span>
                      <span className="text-red-500 font-bold">⏰ {d.deadline}</span>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => {}} className="shrink-0">Mark Done</Button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4">
                  <div>
                    <p className="font-bold text-xs mb-2">📊 Supporting Evidence</p>
                    <ul className="space-y-1">
                      {d.evidence.map(e => <li key={e} className="flex gap-2 text-[10px]"><span className="text-blue-500 shrink-0">•</span><span>{e}</span></li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="font-bold text-xs mb-2">📋 Implementation Steps</p>
                    <ol className="space-y-1">
                      {d.steps.map((s, i) => <li key={s} className="flex gap-2 text-[10px]"><span className="text-green-500 shrink-0 font-bold">{i+1}.</span><span>{s}</span></li>)}
                    </ol>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'predictions' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔮 AI Farm Predictions" message="Machine learning predictions for yield, revenue, pest outbreaks, and weather impacts based on 3 years of farm data." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Season Revenue Forecast','$14,840','green'],['Oct Yield Forecast (Rice)','560 kg','teal'],['Pest Risk Next 14 Days','Medium — Field K','amber'],['Best Next Crop (Field E)','Cowpea (cover crop)','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🌾 Crop Yield Predictions — Rest of Season">
            <div className="space-y-3">
              {[
                {crop:'Rice — Field X',harvest_est:'Oct 14–18',predicted:'560 kg',range:'520–600 kg',confidence:88,factors:['Soil moisture optimal (62%)','NDVI trajectory strong','No major pest risk identified']},
                {crop:'Potato — Field M',harvest_est:'Nov 15–20',predicted:'18.8 t/ha',range:'16–22 t/ha',confidence:72,factors:['Aphid outbreak risk','Irrigation deficit identified','Tuber sizing on track']},
                {crop:'Cabbage — Field Z',harvest_est:'Oct 20–25',predicted:'22.4 t/ha',range:'21–24 t/ha',confidence:91,factors:['Excellent NDVI (0.81)','Head formation 85% complete','Low pest risk']},
                {crop:'Chilli — Field K',harvest_est:'Nov 25–Dec 5',predicted:'3.8 t/ha',range:'3.4–4.2 t/ha',confidence:79,factors:['Fruiting stage active','Thrips near threshold — monitor','Good irrigation regime']},
              ].map(p => (
                <div key={p.crop} className="p-3.5 rounded-2xl border border-[rgb(var(--c-border))]">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-extrabold text-sm">{p.crop}</p>
                    <div className="flex gap-2">
                      <Badge color="blue" size="xs">{p.confidence}% confidence</Badge>
                      <Badge color="teal" size="xs">Harvest: {p.harvest_est}</Badge>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-3 mb-2">
                    <p className="text-2xl font-black text-green-600">{p.predicted}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">Range: {p.range}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {p.factors.map(f => <span key={f} className="text-[8px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded-full">{f}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'opportunities' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💡 Farm Opportunity Analysis" message="AI-identified opportunities to increase revenue, reduce costs, and improve farm sustainability based on your data and market conditions." dismissible/>
          <div className="space-y-3">
            {[
              {title:'Add moringa processing — ₦280,000 additional annual revenue',category:'New Revenue',effort:'Low',timeframe:'3 months to first harvest',roi:'+₦280,000/yr',detail:'Field A currently low-value. Moringa grows in marginal soils. Powder sells at ₦8,000/kg. 1ha = 2,500kg powder/yr. Market: Lagos health food retailers, export to UK.'},
              {title:'Drip conversion for Field E — saves ₦84,000 water + inputs',category:'Cost Reduction',effort:'Medium',timeframe:'2 weeks installation',roi:'+₦84,000/season',detail:'Field E flood irrigated. Drip conversion reduces water by 40%, fertilizer leaching by 35%. Payback period: 14 months at ₦248,000 installation cost.'},
              {title:'Bulk grain storage — avoid low-price post-harvest selling',category:'Price Optimization',effort:'Low',timeframe:'Build during Oct–Nov',roi:'+₦124,000/season',detail:'Selling rice in Sep–Oct yields ₦3,800/bag. Jan–Feb price: ₦5,600/bag. Storage for 400 bags = +₦720,000 revenue. Silo cost: ₦480,000. Payback: 4 months.'},
              {title:'NIRSAL AgriSMEIS — access ₦5M loan at 5% interest',category:'Finance',effort:'Medium',timeframe:'4–6 weeks application',roi:'Fund expansion at 5% vs 25%+',detail:'Eligible for NIRSAL AgriSMEIS agricultural loan at 5% single digit. Farm profile qualifies: GlobalG.A.P. certified, BOA active client, 3yr farm history. Possible loan: ₦3–8M for irrigation + equipment expansion.'},
              {title:'Carbon credit programme — potential ₦180,000/yr additional income',category:'Sustainability',effort:'Low (already MRV active)',timeframe:'Register Q4 2023',roi:'+₦180,000/yr passive income',detail:'Farm already has MRV data. Register with Verra/Gold Standard for soil carbon credits. Estimated 9 tCO₂e/year at $20/tCO₂e = $180. No additional field work needed.'},
            ].map(opp => (
              <div key={opp.title} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">💡</span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="font-extrabold text-sm">{opp.title}</p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Badge color="blue" size="xs">{opp.category}</Badge>
                        <Badge color={opp.effort === 'Low' ? 'green' : 'amber'} size="xs">Effort: {opp.effort}</Badge>
                        <Badge color="teal" size="xs">{opp.timeframe}</Badge>
                      </div>
                    </div>
                  </div>
                  <p className="text-green-600 font-extrabold text-sm shrink-0 ml-2">{opp.roi}</p>
                </div>
                <p className="text-[10px] text-[rgb(var(--c-muted))] ml-9">{opp.detail}</p>
                <div className="ml-9 mt-2">
                  <button onClick={() => {}} className="text-[9px] font-bold text-green-600 hover:underline">Create Action Plan →</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'risks' && (
        <div className="space-y-5">
          <AlertBanner type="warning" title="⚠️ Farm Risk Radar" message="Comprehensive risk assessment across operational, financial, environmental, and strategic dimensions." dismissible/>
          <DataCard title="🔴 Risk Matrix — Current Season">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {risk:'Aphid outbreak — Field M',impact:'High',probability:'Very High',score:9,status:'active',category:'Agronomy',mitigation:'Spray today — threshold exceeded'},
                {risk:'Urea price surge',impact:'High',probability:'High',score:8,status:'active',category:'Finance',mitigation:'Lock in price this week'},
                {risk:'NSITF non-compliance',impact:'High',probability:'Medium',score:6,status:'active',category:'Compliance',mitigation:'Register within 30 days'},
                {risk:'Field E water stress',impact:'Medium',probability:'High',score:6,status:'active',category:'Agronomy',mitigation:'Install drip irrigation urgently'},
                {risk:'Heavy rains Oct 19–20',impact:'Medium',probability:'High',score:6,status:'active',category:'Weather',mitigation:'Advance FoodMart delivery to Oct 16'},
                {risk:'SM-FE-01 sensor offline',impact:'Medium',probability:'High',score:5,status:'active',category:'Technology',mitigation:'Replace battery — dispatched'},
                {risk:'FoodMart contract renewal Dec',impact:'High',probability:'Low',score:4,status:'monitoring',category:'Commercial',mitigation:'Begin renewal negotiation Oct 25'},
                {risk:'DJI T40 drone maintenance',impact:'Low',probability:'Medium',score:3,status:'monitoring',category:'Equipment',mitigation:'Schedule 100hr service in Nov'},
              ].map(r => (
                <div key={r.risk} className={`p-3 rounded-2xl border text-xs ${r.score >= 8 ? 'border-red-200 bg-red-50/20' : r.score >= 6 ? 'border-amber-200 bg-amber-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <Badge color={r.category === 'Agronomy' ? 'green' : r.category === 'Finance' ? 'blue' : r.category === 'Compliance' ? 'amber' : 'gray'} size="xs">{r.category}</Badge>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-sm ${r.score >= 8 ? 'bg-red-500 text-white' : r.score >= 6 ? 'bg-amber-400 text-white' : 'bg-green-100 text-green-700'}`}>{r.score}</div>
                  </div>
                  <p className="font-extrabold text-xs leading-tight mb-1">{r.risk}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">Impact: {r.impact} · Prob: {r.probability}</p>
                  <p className="text-[9px] text-green-600">→ {r.mitigation}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'performance_report' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 AI-Generated Performance Report" message="Automated narrative performance summary for the current season, generated from all farm data modules." dismissible/>
          <DataCard title="📝 Season Performance Report — Q4 2023 (AI-Generated)">
            <div className="prose dark:prose-invert max-w-none text-sm space-y-4">
              <div className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))]">
                <p className="font-extrabold text-base mb-2">Executive Summary</p>
                <p className="text-[rgb(var(--c-muted))] leading-relaxed">Agrifuture Farm enters Q4 2023 in a strong position with Farm Intelligence Score of <strong className="text-green-600">78/100</strong>, ranking in the top 22% of Nigerian farms. Revenue forecast for the full season is <strong className="text-green-600">$14,840</strong>, ahead of the $12,500 target by 18.7%. The farm has excelled in water management (86/100), compliance (88/100), and sustainability (78/100).</p>
              </div>
              <div className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))]">
                <p className="font-extrabold text-base mb-2">Key Achievements — This Season</p>
                <ul className="space-y-1.5 text-[rgb(var(--c-muted))]">
                  <li>✅ GlobalG.A.P. IFA v6 certification renewed — Score 88/100</li>
                  <li>✅ Water use efficiency improved 28% through drip system expansion to 4 fields</li>
                  <li>✅ First chilli export consignment (400kg) to SpiceWorld UK — FOB value $4,840</li>
                  <li>✅ Carbon credits: 1.4 tCO₂e sold at average $18.50/tCO₂e</li>
                  <li>✅ Drone NDVI monitoring implemented — early stress detection in Field M</li>
                </ul>
              </div>
              <div className="p-4 bg-amber-50/30 dark:bg-amber-900/10 rounded-2xl border border-amber-200">
                <p className="font-extrabold text-base mb-2">Priority Challenges</p>
                <ul className="space-y-1.5 text-[rgb(var(--c-muted))]">
                  <li>⚠️ Aphid outbreak in Field M requires immediate treatment (Oct 15)</li>
                  <li>⚠️ Field E soil health declining (SHI 48) — rehabilitation plan needed</li>
                  <li>⚠️ NSITF registration overdue — compliance risk</li>
                  <li>⚠️ Rice yield gap 35% below variety potential — irrigation and fertilization optimization required</li>
                </ul>
              </div>
              <div className="p-4 bg-blue-50/30 dark:bg-blue-900/10 rounded-2xl border border-blue-200">
                <p className="font-extrabold text-base mb-2">Recommended Focus — Q1 2024</p>
                <ol className="space-y-1.5 text-[rgb(var(--c-muted))]">
                  <li><strong>1.</strong> Field E rehabilitation — cover crop + lime + biochar programme</li>
                  <li><strong>2.</strong> Drip irrigation conversion for Field E to reduce water stress</li>
                  <li><strong>3.</strong> SAMMAZ 55 trial on Field E to replace underperforming SAMMAZ 15</li>
                  <li><strong>4.</strong> Moringa establishment on Field A for high-value diversification</li>
                  <li><strong>5.</strong> NIRSAL AgriSMEIS loan application for infrastructure expansion</li>
                </ol>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button size="sm" onClick={() => {}}>Download PDF Report</Button>
              <Button size="sm" variant="secondary" onClick={() => {}}>Email to Farm Owner</Button>
              <Button size="sm" variant="secondary" onClick={() => {}}>Share with Bank</Button>
            </div>
          </DataCard>
        </div>
      )}
      {tab === 'benchmarking' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏆 Farm Benchmarking vs Peers" message="Compare your farm against 1,200+ Nigerian farms across yield, efficiency, finance, and sustainability KPIs." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 KPI Rankings vs Nigerian Farms">
              <div className="space-y-4">
                {[
                  {kpi:'Rice Yield (t/ha)',yours:5.2,avg:3.8,top10:7.1,pct:78,unit:'t/ha'},
                  {kpi:'Water Use Efficiency',yours:1.82,avg:1.24,top10:2.4,pct:82,unit:'kg/L'},
                  {kpi:'Net Margin',yours:49,avg:28,top10:62,pct:71,unit:'%'},
                  {kpi:'Input Cost/kg',yours:0.48,avg:0.62,top10:0.31,pct:64,unit:'₦/kg'},
                  {kpi:'Carbon Intensity',yours:1.24,avg:1.86,top10:0.84,pct:85,unit:'tCO₂/ha'},
                  {kpi:'Compliance Score',yours:88,avg:62,top10:98,pct:80,unit:'/100'},
                  {kpi:'Labour Productivity',yours:284,avg:210,top10:380,pct:74,unit:'kg/worker/d'},
                  {kpi:'Crop Diversification',yours:0.72,avg:0.48,top10:0.88,pct:77,unit:'index'},
                ].map(b => (
                  <div key={b.kpi}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold">{b.kpi}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold text-green-600">{b.yours} {b.unit}</span>
                        <span className="text-[rgb(var(--c-muted))] text-[9px]">Avg: {b.avg} · Top10%: {b.top10}</span>
                        <Badge color={b.pct>=80?'green':b.pct>=65?'blue':'amber'} size="xs">Top {100-b.pct}%</Badge>
                      </div>
                    </div>
                    <div className="relative h-3 bg-[rgb(var(--c-border))] rounded-full overflow-hidden">
                      <div className="absolute h-full bg-blue-200 dark:bg-blue-800 rounded-full" style={{width:`${(b.avg/b.top10)*100}%`}}/>
                      <div className="absolute h-full bg-green-500 rounded-full" style={{width:`${(b.yours/b.top10)*100}%`}}/>
                      <div className="absolute h-full w-0.5 bg-white/60" style={{left:`${(b.avg/b.top10)*100}%`}}/>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-4">
              <DataCard title="🥇 Peer Farm Leaderboard (Abuja Region)">
                <div className="space-y-2">
                  {[
                    {rank:1,farm:'Sunrise Farms Ltd',score:92,revenue:'$22.4K',ha:28,verified:true},
                    {rank:2,farm:'GreenFields Agri',score:89,revenue:'$18.8K',ha:22,verified:true},
                    {rank:3,farm:'THIS FARM',score:78,revenue:'$12.8K',ha:17.5,verified:true,highlight:true},
                    {rank:4,farm:'Nairobi Farms',score:74,revenue:'$11.2K',ha:15,verified:false},
                    {rank:5,farm:'Horizon Agriculture',score:71,revenue:'$9.6K',ha:14,verified:true},
                    {rank:6,farm:'Emeka Farms',score:68,revenue:'$8.4K',ha:12,verified:false},
                    {rank:7,farm:'BioFarm Nigeria',score:65,revenue:'$7.2K',ha:10,verified:true},
                    {rank:8,farm:'AgriStar Plateau',score:61,revenue:'$6.1K',ha:9,verified:false},
                  ].map(p => (
                    <div key={p.rank} className={`flex items-center gap-3 p-2.5 rounded-xl ${p.highlight ? 'bg-green-50 dark:bg-green-900/10 border-2 border-green-400' : 'hover:bg-[rgb(var(--c-bg))]'}`}>
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${p.rank===1?'bg-amber-400 text-white':p.rank===2?'bg-gray-300 text-gray-800':p.rank===3?'bg-amber-600 text-white':'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))]'}`}>{p.rank}</span>
                      <div className="flex-1">
                        <p className={`font-bold text-xs ${p.highlight?'text-green-600':''}`}>{p.farm} {p.highlight && '← You'} {p.verified && <span className="text-[8px] text-blue-500">✓</span>}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{p.ha} ha · {p.revenue}/season</p>
                      </div>
                      <span className={`text-lg font-black ${p.score>=80?'text-green-600':p.score>=70?'text-blue-500':'text-amber-500'}`}>{p.score}</span>
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="🎯 What to Do to Reach Top 10%">
                {[
                  {action:'Achieve rice yield 7+ t/ha via drip + VRA + FARO 57', impact:'+8 score pts', effort:'High'},
                  {action:'Add moringa + sesame to increase diversification index', impact:'+4 score pts', effort:'Low'},
                  {action:'Complete export certification (SON, NAFDAC)', impact:'+3 score pts', effort:'Medium'},
                  {action:'Register carbon credits & sell Q1 2024', impact:'+2 score pts', effort:'Low'},
                ].map(a => (
                  <div key={a.action} className="flex items-start gap-2 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl mb-2">
                    <span className="text-green-500 shrink-0 mt-0.5">→</span>
                    <div className="flex-1">
                      <p className="text-xs font-semibold">{a.action}</p>
                      <div className="flex gap-2 mt-0.5">
                        <Badge color="green" size="xs">{a.impact}</Badge>
                        <Badge color={a.effort==='Low'?'teal':a.effort==='Medium'?'amber':'red'} size="xs">Effort: {a.effort}</Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </DataCard>
            </div>
          </div>
        </div>
      )}

      {tab === 'strategic_plan' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🗺️ 3-Year Strategic Farm Plan" message="AI-generated strategic roadmap based on your farm's data, market opportunities, and financial capacity." dismissible/>
          <div className="space-y-5">
            {[
              {
                year:'Year 1 (2024)',title:'Consolidate & Optimise',icon:'🌱',color:'green',
                focus:'Maximise productivity on existing 17.5ha. Fill yield gaps. Eliminate compliance risks.',
                targets:[
                  {metric:'Revenue target','2024':'$16,000',current:'$12,840',gap:'+25%'},
                  {metric:'Farm score target','2024':'88/100',current:'78/100',gap:'+10pts'},
                  {metric:'Export shipments','2024':'4 per year',current:'1',gap:'+3'},
                  {metric:'Carbon credits sold','2024':'3 tCO₂e',current:'1.4 tCO₂e',gap:'+1.6'},
                ],
                initiatives:[
                  'Switch to FARO 57 rice variety — +15% yield potential',
                  'Complete full drip irrigation conversion all 6 fields',
                  'Register NSITF + all outstanding compliance items',
                  'First moringa crop on Field A (1.5ha)',
                  'Apply for NIRSAL AgriSMEIS loan (₦5M at 5%)',
                ]
              },
              {
                year:'Year 2 (2025)',title:'Scale & Diversify',icon:'🚀',color:'blue',
                focus:'Expand farm area, add value-addition, develop export business.',
                targets:[
                  {metric:'Revenue target','2024':'$24,000',current:'$16,000 (Y1)',gap:'+50%'},
                  {metric:'Farm area','2024':'28 ha (+10 ha lease)',current:'17.5 ha',gap:'+60%'},
                  {metric:'Value-added products','2024':'5 product lines',current:'2',gap:'+3'},
                  {metric:'Export revenue share','2024':'30%',current:'8%',gap:'+22%'},
                ],
                initiatives:[
                  'Lease 10ha additional land (target: adjacent plot)',
                  'Build grain storage silo (400 tonne capacity)',
                  'Launch moringa powder + chilli sauce processing',
                  'Obtain SON/NAFDAC product registration for 3 branded products',
                  'Hire dedicated agronomist (reduce consultant costs)',
                ]
              },
              {
                year:'Year 3 (2026)',title:'Market Leader',icon:'🏆',color:'amber',
                focus:'Establish as top-10 farm in Abuja region. Launch contract farming program.',
                targets:[
                  {metric:'Revenue target','2024':'$40,000',current:'$24,000 (Y2)',gap:'+67%'},
                  {metric:'Farm score target','2024':'95/100',current:'88 (Y1)',gap:'+7pts'},
                  {metric:'Contract farmer network','2024':'20 out-growers',current:'0',gap:'+20'},
                  {metric:'EU/UK export certification','2024':'2 markets',current:'0',gap:'+2'},
                ],
                initiatives:[
                  'Launch out-grower scheme for 20 smallholder farmers',
                  'Obtain GlobalG.A.P. Group certification for out-growers',
                  'Direct UK/EU buyer relationship (bypass brokers)',
                  'Install solar-powered cold chain (10 tonne capacity)',
                  'Explore Series A investment round for expansion',
                ]
              },
            ].map(yr => (
              <div key={yr.year} className={`bg-[rgb(var(--c-surface))] border-l-4 rounded-2xl overflow-hidden ${yr.color === 'green' ? 'border-green-500' : yr.color === 'blue' ? 'border-blue-500' : 'border-amber-500'}`}>
                <div className="flex items-center gap-3 p-4 border-b border-[rgb(var(--c-border))]">
                  <span className="text-3xl">{yr.icon}</span>
                  <div>
                    <p className="font-extrabold text-base">{yr.year} — {yr.title}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{yr.focus}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 p-4">
                  <div>
                    <p className="font-bold text-xs mb-3 uppercase tracking-wider text-[rgb(var(--c-muted))]">Key Targets</p>
                    <div className="space-y-2">
                      {yr.targets.map(t => (
                        <div key={t.metric} className="flex items-center justify-between text-xs">
                          <span className="text-[rgb(var(--c-muted))]">{t.metric}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[rgb(var(--c-muted))] text-[9px]">{t.current}</span>
                            <span className="text-[rgb(var(--c-muted))]">→</span>
                            <span className="font-extrabold text-green-600">{t['2024']}</span>
                            <Badge color={yr.color === 'green' ? 'green' : yr.color === 'blue' ? 'blue' : 'amber'} size="xs">{t.gap}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-xs mb-3 uppercase tracking-wider text-[rgb(var(--c-muted))]">Key Initiatives</p>
                    <div className="space-y-1.5">
                      {yr.initiatives.map((init, i) => (
                        <div key={i} className="flex gap-2 text-xs">
                          <span className={`font-bold shrink-0 ${yr.color === 'green' ? 'text-green-500' : yr.color === 'blue' ? 'text-blue-500' : 'text-amber-500'}`}>{i+1}.</span>
                          <span>{init}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'investor_view' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💼 Investor & Lender Dashboard" message="One-page view of the farm as a business — for bank presentations, investor meetings, and development finance applications." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPICard title="Farm Valuation (est.)" value="$84K" trend="up" trendValue="+12% YoY" color="green" icon="🏡" subtitle="Land + assets + brand"/>
            <KPICard title="EBITDA" value="$7,840" trend="up" trendValue="+28%" color="blue" icon="📊" subtitle="Current season"/>
            <KPICard title="Debt/Equity Ratio" value="0.42" trend="up" trendValue="Improving" color="teal" icon="⚖️" subtitle="Healthy (<1.0)"/>
            <KPICard title="Return on Assets" value="18.2%" trend="up" trendValue="+3.1%" color="amber" icon="💹" subtitle="vs 12% sector avg"/>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Farm Financial Summary — Banker/Investor View">
              <div className="space-y-2">
                <div className="p-3.5 bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))] space-y-2 text-xs">
                  <p className="font-extrabold text-base border-b pb-2 mb-2">Agrifuture Farm — Business Overview</p>
                  {[
                    ['Farm Type','Mixed arable + livestock, commercial'],
                    ['Location','Nasarawa State / Abuja, Nigeria'],
                    ['Total Area','17.5 hectares (owned + leased)'],
                    ['Years in Operation','4 years'],
                    ['Certifications','GlobalG.A.P. IFA v6, NAFDAC registered'],
                    ['Primary Crops','Rice, Chilli, Cabbage, Potato, Maize'],
                    ['Annual Revenue (latest)','$12,840 (₦19.3M)'],
                    ['Net Farm Income','$6,284 (49% margin)'],
                    ['Revenue Growth (3yr CAGR)','24% per annum'],
                    ['Current Loan Exposure','₦5M (BOA AgriSMEIS, 5%)'],
                    ['Debt Service Coverage','3.8x (strong)'],
                    ['Collateral Available','Farm land title + equipment (₦12M)'],
                    ['Export Markets','UK (SpiceWorld), UAE (in progress)'],
                  ].map(([k,v]) => (
                    <div key={k} className="flex justify-between border-b border-[rgb(var(--c-border))]/50 pb-1.5 last:border-0">
                      <span className="text-[rgb(var(--c-muted))] w-40 shrink-0">{k}</span>
                      <span className="font-semibold text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Button size="sm" onClick={() => toast.success('Investor summary PDF generated')}>Export as PDF</Button>
                <Button size="sm" variant="secondary" onClick={() => toast.success('Email sent to lender')}>Send to Lender</Button>
              </div>
            </DataCard>
            <div className="space-y-4">
              <DataCard title="📈 Revenue & Profit Trajectory">
                <ResponsiveContainer width="100%" height={180}>
                  <ComposedChart data={[
                    {yr:'2020/21',rev:4200,profit:1400},{yr:'2021/22',rev:6800,profit:2600},{yr:'2022/23',rev:10200,profit:4600},{yr:'2023/24',rev:12840,profit:6284},
                  ]}>
                    <XAxis dataKey="yr" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <Tooltip formatter={(v) => '$'+v.toLocaleString()}/>
                    <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                    <Bar dataKey="rev" name="Revenue ($)" fill="#3b82f6" radius={[4,4,0,0]} opacity={0.8}/>
                    <Line type="monotone" dataKey="profit" name="Net Profit ($)" stroke="#22c55e" strokeWidth={2.5} dot={{r:4}}/>
                  </ComposedChart>
                </ResponsiveContainer>
              </DataCard>
              <DataCard title="⭐ Investment Highlights">
                {[
                  {point:'Strong 24% CAGR revenue growth over 3 years',icon:'📈'},
                  {point:'GlobalG.A.P. certified — eligible for premium markets',icon:'✅'},
                  {point:'Active export business (UK) with UAE pipeline',icon:'🌍'},
                  {point:'Carbon credit programme generating passive income',icon:'🌿'},
                  {point:'Proven management team, 4-year track record',icon:'👥'},
                  {point:'Strong 3.8x debt service coverage — low credit risk',icon:'🛡️'},
                ].map(h => (
                  <div key={h.point} className="flex gap-2 text-xs mb-2">
                    <span className="shrink-0">{h.icon}</span>
                    <span>{h.point}</span>
                  </div>
                ))}
              </DataCard>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
