import { useState, useEffect } from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
const API = import.meta.env.VITE_API_URL || '/api';

export default function CropInsightsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const token = localStorage.getItem('agri_token') || sessionStorage.getItem('agri_token');
    fetch(`${API}/crop-insights/overview`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => { setData(d.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const DEMO = {
    activeCrops:[
      { crop:'Rice FARO 44',     stage:'Grain filling', daysToHarvest:18, healthScore:92, hectares:12, forecastYield:'4.2 t/ha', risk:'low' },
      { crop:'Dried Red Chilli', stage:'Maturity',      daysToHarvest:7,  healthScore:88, hectares:3,  forecastYield:'1.8 t/ha', risk:'low' },
      { crop:'Moringa',          stage:'Vegetative',    daysToHarvest:45, healthScore:95, hectares:5,  forecastYield:'2.1 t/ha', risk:'very_low' },
    ],
    soilHealth:{ nitrogen:72, phosphorus:64, potassium:81, ph:6.8, organicMatter:3.4, moisture:58 },
    weather7Day:[
      { day:'Mon',high:34,low:24,icon:'☀️',rain:0 },{ day:'Tue',high:32,low:23,icon:'⛅',rain:0 },
      { day:'Wed',high:29,low:22,icon:'🌧️',rain:14 },{ day:'Thu',high:31,low:23,icon:'⛅',rain:4 },
      { day:'Fri',high:33,low:24,icon:'☀️',rain:0 },{ day:'Sat',high:35,low:25,icon:'☀️',rain:0 },
      { day:'Sun',high:30,low:22,icon:'🌧️',rain:22 },
    ],
    aiRecommendations:[
      { priority:'high',   category:'Irrigation', msg:'Rice field F1 moisture at 42% — irrigate 25mm within 48hrs.', icon:'💧' },
      { priority:'medium', category:'Fertiliser', msg:'Apply 40kg/ha NPK to chilli plot before maturity.', icon:'🌿' },
      { priority:'low',    category:'Market',     msg:'Rice prices +6% in Abuja — consider harvest timing.', icon:'📈' },
    ],
  };
  const d = data || DEMO;
  const soilRadar = Object.entries(d.soilHealth||{}).map(([k,v]) => ({ subject:k.charAt(0).toUpperCase()+k.slice(1), value:typeof v==='number'?v:0 }));
  const healthColor = (s) => s >= 90 ? 'text-green-600' : s >= 75 ? 'text-yellow-500' : 'text-red-500';
  const riskColor   = (r) => ({ very_low:'bg-green-100 text-green-700', low:'bg-blue-100 text-blue-700', medium:'bg-yellow-100 text-yellow-700', high:'bg-red-100 text-red-700' }[r] || 'bg-gray-100 text-gray-700');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Crop Insights <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v18</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">AI-powered monitoring, soil analysis and weather forecasts</p>
        </div>
        <div className="flex gap-2">
          {['overview','soil','weather','ai'].map(t => (
            <button key={t} onClick={() => setActiveTab(t)} className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${activeTab===t ? 'bg-[rgb(var(--c-accent))] text-white' : 'bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))]'}`}>{t}</button>
          ))}
        </div>
      </div>

      {/* Active Crops Grid */}
      {(activeTab==='overview') && (
        <>
          <div className="grid sm:grid-cols-3 gap-4">
            {d.activeCrops.map((c,i) => (
              <div key={i} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-2xl">🌾</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${riskColor(c.risk)}`}>{c.risk?.replace('_',' ')} risk</span>
                </div>
                <div className="font-semibold text-[rgb(var(--c-text))] mb-1">{c.crop}</div>
                <div className="text-xs text-[rgb(var(--c-muted))] mb-3">{c.stage} · {c.hectares} ha · Harvest in {c.daysToHarvest} days</div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-[rgb(var(--c-muted))]">Health</div>
                    <div className={`text-lg font-bold ${healthColor(c.healthScore)}`}>{c.healthScore}%</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[rgb(var(--c-muted))]">Forecast Yield</div>
                    <div className="text-sm font-semibold text-[rgb(var(--c-text))]">{c.forecastYield}</div>
                  </div>
                </div>
                <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[rgb(var(--c-accent))] rounded-full" style={{width:`${c.healthScore}%`}}/>
                </div>
              </div>
            ))}
          </div>

          {/* AI Recommendations */}
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
            <h3 className="font-semibold mb-3 text-[rgb(var(--c-text))]">🤖 AI Recommendations</h3>
            <div className="space-y-3">
              {d.aiRecommendations.map((r,i) => (
                <div key={i} className={`border-l-4 p-3 rounded-r-xl ${r.priority==='high'?'border-l-red-500 bg-red-50':r.priority==='medium'?'border-l-yellow-500 bg-yellow-50':'border-l-blue-500 bg-blue-50'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span>{r.icon}</span>
                    <span className="text-xs font-semibold uppercase text-[rgb(var(--c-muted))]">{r.priority} priority · {r.category}</span>
                  </div>
                  <div className="text-sm text-[rgb(var(--c-text))]">{r.msg}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Soil Health */}
      {activeTab==='soil' && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
            <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Soil Nutrient Profile</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={soilRadar}>
                <PolarGrid/>
                <PolarAngleAxis dataKey="subject" tick={{fontSize:11}}/>
                <Radar dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.3}/>
                <Tooltip/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
            <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Soil Metrics</h3>
            {Object.entries(d.soilHealth).map(([k,v]) => (
              <div key={k} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize font-medium text-[rgb(var(--c-text))]">{k}</span>
                  <span className="text-[rgb(var(--c-muted))]">{v}{k==='ph'?'':k==='moisture'?'%':' mg/kg'}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[rgb(var(--c-accent))] rounded-full" style={{width:`${Math.min(100,typeof v==='number'?v:50)}%`}}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weather */}
      {activeTab==='weather' && (
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">7-Day Forecast — Karu, Nasarawa</h3>
          <div className="grid grid-cols-7 gap-2">
            {d.weather7Day.map((w,i) => (
              <div key={i} className="text-center p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                <div className="text-xs font-medium text-[rgb(var(--c-muted))] mb-2">{w.day}</div>
                <div className="text-2xl mb-2">{w.icon}</div>
                <div className="text-sm font-bold text-[rgb(var(--c-text))]">{w.high}°</div>
                <div className="text-xs text-[rgb(var(--c-muted))]">{w.low}°</div>
                {w.rain > 0 && <div className="text-xs text-blue-500 mt-1">💧{w.rain}mm</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Details */}
      {activeTab==='ai' && (
        <div className="space-y-4">
          {d.aiRecommendations.map((r,i) => (
            <div key={i} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="text-3xl">{r.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-[rgb(var(--c-text))]">{r.category}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${r.priority==='high'?'bg-red-100 text-red-700':r.priority==='medium'?'bg-yellow-100 text-yellow-700':'bg-blue-100 text-blue-700'}`}>{r.priority}</span>
                  </div>
                  <p className="text-sm text-[rgb(var(--c-text))]">{r.msg}</p>
                  <button className="mt-3 text-sm font-medium text-[rgb(var(--c-accent))]">Mark as actioned →</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
