import { useState, useMemo } from 'react';
import { Cloud, Droplets, Wind, Thermometer, Sun, AlertTriangle, TrendingUp, RefreshCw, Bell, Plus, Trash2, Eye, CloudRain, Zap, Navigation, Calendar, Download, MapPin, Gauge, Leaf, Activity, BarChart2, Clock, CheckCircle, Info, Edit } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ComposedChart, Line, LineChart, Legend, ReferenceLine, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, Toggle, AlertBanner, EmptyState, FilterBar, SearchInput, LiveBadge, GaugeChart, AccordionList } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const ALERT_TYPES = ['heavy_rain','drought','frost','heatwave','strong_wind','hail','flood_risk','pest_outbreak_risk','lightning','fog'];
const SEVERITY = ['low','medium','high','critical'];
const SEVERITY_COLORS = { low:'green', medium:'amber', high:'red', critical:'red' };
const FIELDS = ['All Fields','Field X','Field M','Field Z','Field K','Field E','Field A'];
const ALERT_ICONS = { heavy_rain:'🌧️', drought:'🏜️', frost:'❄️', heatwave:'🌡️', strong_wind:'💨', hail:'🌨️', flood_risk:'🌊', pest_outbreak_risk:'🐛', lightning:'⚡', fog:'🌫️' };

export default function WeatherPage() {
  const toast = useToast();
  const [tab, setTab] = useState('current');
  const [alertCreateOpen, setAlertCreateOpen] = useState(false);
  const [alerts, setAlerts] = useState(mockAlerts);
  const [alertForm, setAlertForm] = useState({ type:'heavy_rain', severity:'medium', field:'All Fields', message:'', threshold:'', notifyMethod:'sms', active:true });
  const [saving, setSaving] = useState(false);
  const [delAlertOpen, setDelAlertOpen] = useState(false);
  const [selAlert, setSelAlert] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [histMetric, setHistMetric] = useState('rainfall');

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1200));
    setRefreshing(false);
    toast.success('Weather data refreshed!');
  };

  const handleCreateAlert = async () => {
    if (!alertForm.message) return toast.error('Alert message required.');
    setSaving(true);
    try {
      await new Promise(r => setTimeout(r, 600));
      setAlerts(p => [{ ...alertForm, _id: String(Date.now()), createdAt: new Date().toISOString(), triggered: 0 }, ...p]);
      setAlertCreateOpen(false);
      setAlertForm({ type:'heavy_rain', severity:'medium', field:'All Fields', message:'', threshold:'', notifyMethod:'sms', active:true });
      toast.success('Weather alert created!');
    } finally { setSaving(false); }
  };

  const CT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs">
        <p className="font-bold text-[rgb(var(--c-text))] mb-1.5">{label}</p>
        {payload.map(p => (
          <p key={p.name} className="flex items-center gap-1.5" style={{ color: p.color || p.stroke }}>
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color || p.stroke }} />
            {p.name}: <span className="font-bold ml-auto pl-3">{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</span>
          </p>
        ))}
      </div>
    );
  };

  const w = mockWeather;

  const sprayChecks = [
    { label: 'Wind Speed', value: `${w.current.wind} km/h`, pass: w.current.wind < 15, icon: '💨', ideal: '< 15 km/h' },
    { label: 'Temperature', value: `${w.current.temp}°C`, pass: w.current.temp >= 15 && w.current.temp <= 30, icon: '🌡️', ideal: '15–30°C' },
    { label: 'Humidity', value: `${w.current.humidity}%`, pass: w.current.humidity < 80, icon: '💧', ideal: '< 80%' },
    { label: 'Rain Risk', value: `${w.forecast[0].rain}%`, pass: w.forecast[0].rain < 30, icon: '🌧️', ideal: '< 30%' },
    { label: 'UV Index', value: w.current.uvIndex, pass: w.current.uvIndex < 7, icon: '☀️', ideal: '< 7' },
    { label: 'Dew Point', value: `${w.current.dewPoint}°C`, pass: w.current.dewPoint < 18, icon: '🌫️', ideal: '< 18°C' },
  ];
  const sprayOk = sprayChecks.filter(c => c.pass).length;
  const sprayReady = sprayOk >= 5;

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Weather Intelligence"
        subtitle="Real-time conditions, 7-day forecast, agri-metrics, disease risk and smart spray window advisor"
        actions={<>
          <LiveBadge label="Live · Updated 5min ago" color="green" />
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => toast.success('Weather report exported!')}>Export</Button>
          <Button variant="secondary" size="sm" icon={<RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />} onClick={handleRefresh} loading={refreshing}>Refresh</Button>
          <Button icon={<Bell className="w-4 h-4" />} onClick={() => setAlertCreateOpen(true)}>Set Alert</Button>
        </>}
      />

      {alerts.some(a => a.active && a.severity === 'critical') && (
        <div className="mb-4">
          <AlertBanner type="error" title="⚡ Critical Weather Alert Active" message={alerts.find(a => a.active && a.severity === 'critical')?.message} dismissible />
        </div>
      )}

      {/* Current Conditions Hero */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 rounded-3xl p-6 mb-5 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 0%, transparent 50%), radial-gradient(circle at 80% 20%, white 0%, transparent 40%)' }} />
        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 opacity-80" />
              <span className="text-blue-100 text-sm">{w.location}</span>
            </div>
            <div className="flex items-end gap-3">
              <span className="text-7xl font-black">{w.current.temp}°</span>
              <div className="mb-3">
                <p className="text-2xl">{w.current.icon}</p>
                <p className="text-blue-100 font-semibold">{w.current.condition}</p>
                <p className="text-blue-200 text-sm">Feels like {w.current.feelsLike}°C</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              ['💧', 'Humidity', `${w.current.humidity}%`],
              ['💨', 'Wind', `${w.current.wind} km/h ${w.current.windDir}`],
              ['☀️', 'UV Index', w.current.uvIndex],
              ['🌡️', 'Dew Point', `${w.current.dewPoint}°C`],
              ['👁️', 'Visibility', `${w.current.visibility} km`],
              ['🔽', 'Pressure', `${w.current.pressure} hPa`],
            ].map(([icon, label, val]) => (
              <div key={label} className="bg-white/20 backdrop-blur-sm rounded-2xl p-3">
                <p className="text-xl mb-1">{icon}</p>
                <p className="text-white/70 text-[10px] font-semibold uppercase">{label}</p>
                <p className="text-white font-extrabold text-sm">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-5">
        <Tabs
          tabs={[
            { value: 'current', label: 'Current' },
            { value: 'forecast', label: '7-Day Forecast' },
            { value: 'historical', label: 'Historical' },
            { value: 'agri', label: 'Agri-Metrics' },
            { value: 'spray', label: 'Spray Window' },
            { value: 'alerts', label: 'Alerts', count: alerts.filter(a => a.active).length },
            { value: 'climate', label: '🌍 Climate Risk' },
            { value: 'irrigation', label: '💧 Irrigation Calc' },
            { value: 'phenology', label: '🌱 Phenology' },
            { value: 'carbon_weather', label: '🌬 Carbon Weather' },
            { value: 'et_forecast', label: '💧 ET Forecast' },
            { value: 'frost_alert', label: '🥶 Frost & Extremes' },
          ]}
          active={tab} onChange={setTab} variant="underline"
        />
      </div>

      {tab === 'current' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Sunrise" value={w.current.sunrise} color="amber" subtitle="Today" />
            <StatCard label="Sunset" value={w.current.sunset} color="orange" subtitle="Today" />
            <StatCard label="Rainfall Today" value={`${w.current.rainfallToday}mm`} color="blue" />
            <StatCard label="Solar Radiation" value={`${w.current.solarRad} W/m²`} color="yellow" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Hourly Temperature & Humidity Today">
              <ResponsiveContainer width="100%" height={200}>
                <ComposedChart data={w.hourly}>
                  <defs>
                    <linearGradient id="gTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="hour" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} interval={3} />
                  <YAxis yAxisId="temp" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}°`} />
                  <YAxis yAxisId="hum" orientation="right" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Area yAxisId="temp" type="monotone" dataKey="temp" name="Temp (°C)" stroke="#f97316" fill="url(#gTemp)" strokeWidth={2} dot={false} />
                  <Line yAxisId="hum" type="monotone" dataKey="humidity" name="Humidity (%)" stroke="#3b82f6" strokeWidth={1.5} dot={false} strokeDasharray="3 3" />
                </ComposedChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Wind Direction (km/h)">
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={w.windRose}>
                  <PolarGrid stroke="rgb(var(--c-border))" />
                  <PolarAngleAxis dataKey="direction" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} />
                  <PolarRadiusAxis tick={{ fontSize: 8, fill: 'rgb(var(--c-muted))' }} />
                  <Radar dataKey="speed" name="Wind Speed (km/h)" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} strokeWidth={1.5} />
                </RadarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
          <DataCard title="Hourly Rainfall Forecast">
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={w.hourly} barSize={14}>
                <XAxis dataKey="hour" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} interval={3} />
                <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}mm`} />
                <Tooltip content={<CT />} />
                <Bar dataKey="rain" name="Rain (mm)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab === 'forecast' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {w.forecast.map((day, i) => (
              <div key={i} onClick={() => { setSelectedDay(day); setDayDetailOpen(true); }}
                className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 text-center hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer group">
                <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase mb-2">{day.day}</p>
                <p className="text-3xl mb-2 group-hover:scale-110 transition-transform">{day.icon}</p>
                <p className="text-sm font-bold text-[rgb(var(--c-text))]">{day.condition}</p>
                <div className="flex justify-between text-xs mt-2">
                  <span className="font-extrabold text-orange-500">{day.high}°</span>
                  <span className="text-blue-400">{day.low}°</span>
                </div>
                {day.rain > 0 && <p className="text-[10px] text-blue-500 font-bold mt-1">🌧 {day.rain}%</p>}
                <div className="mt-2 flex gap-2 justify-center text-[9px] text-[rgb(var(--c-muted))]">
                  <span>💨 {day.wind}</span>
                  <span>💧 {day.humidity}%</span>
                </div>
              </div>
            ))}
          </div>
          <DataCard title="7-Day Temperature Range & Rain Chance">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={w.forecast}>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="temp" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}°`} />
                <YAxis yAxisId="rain" orientation="right" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Area yAxisId="temp" type="monotone" dataKey="high" name="High (°C)" stroke="#f97316" fill="#fff7ed" strokeWidth={2} />
                <Area yAxisId="temp" type="monotone" dataKey="low" name="Low (°C)" stroke="#3b82f6" fill="#eff6ff" strokeWidth={2} />
                <Bar yAxisId="rain" dataKey="rain" name="Rain Chance (%)" fill="#93c5fd" opacity={0.7} radius={[3, 3, 0, 0]} barSize={18} />
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="Farming Suitability Forecast">
            <div className="space-y-2">
              {w.forecast.map((day, i) => {
                const score = Math.max(0, 100 - day.rain - (day.wind > 20 ? 20 : 0) - (day.high > 35 ? 15 : 0));
                return (
                  <div key={i} className="flex items-center gap-4">
                    <p className="text-xs font-bold w-10 text-[rgb(var(--c-muted))]">{day.day}</p>
                    <p className="text-xl w-8">{day.icon}</p>
                    <div className="flex-1">
                      <ProgressBar value={score} max={100} color={score >= 70 ? 'green' : score >= 40 ? 'amber' : 'red'} height="h-2" />
                    </div>
                    <div className="w-40 text-right">
                      {score >= 70 ? <Badge color="green" size="xs">✅ Good farming</Badge> : score >= 40 ? <Badge color="amber" size="xs">⚠️ Moderate</Badge> : <Badge color="red" size="xs">❌ Poor conditions</Badge>}
                    </div>
                  </div>
                );
              })}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'historical' && (
        <div className="space-y-5">
          <div className="flex gap-3 items-center">
            <Select value={histMetric} onChange={e => setHistMetric(e.target.value)} className="w-44">
              {[['rainfall','Rainfall (mm)'],['avgTemp','Temperature (°C)'],['avgHumidity','Humidity (%)'],['et','Evapotranspiration'],['gdd','Growing Degree Days']].map(([v,l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </Select>
          </div>
          <DataCard title="Historical Data — Last 12 Months">
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={w.historical}>
                <defs>
                  <linearGradient id="gHist" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Area type="monotone" dataKey={histMetric} name={histMetric} stroke="#3b82f6" fill="url(#gHist)" strokeWidth={2} dot={{ r: 3 }} />
                {histMetric === 'rainfall' && <Bar dataKey="avgRainfall" name="10yr Average" fill="#93c5fd" radius={[4,4,0,0]} barSize={14} opacity={0.5} />}
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ['Total Rainfall', `${w.historical.reduce((s,d)=>s+(d.rainfall||0),0).toFixed(0)}mm`, 'blue', '12-month total'],
              ['Avg Temperature', `${(w.historical.reduce((s,d)=>s+(d.avgTemp||0),0)/w.historical.length).toFixed(1)}°C`, 'orange', '12-month avg'],
              ['Driest Month', w.historical.reduce((a,b)=>(a.rainfall||0)<(b.rainfall||0)?a:b).month, 'amber', `${Math.min(...w.historical.map(d=>d.rainfall||0))}mm`],
              ['Wettest Month', w.historical.reduce((a,b)=>(a.rainfall||0)>(b.rainfall||0)?a:b).month, 'teal', `${Math.max(...w.historical.map(d=>d.rainfall||0))}mm`],
            ].map(([label, value, color, subtitle]) => (
              <StatCard key={label} label={label} value={value} color={color} subtitle={subtitle} />
            ))}
          </div>
        </div>
      )}

      {tab === 'agri' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ['ET Rate', `${w.agriMetrics.et}mm/day`, 'Evapotranspiration', 'blue'],
              ['GDD Today', `${w.agriMetrics.gdd}`, `Season: ${w.agriMetrics.gddSeason}`, 'green'],
              ['Chill Hours', `${w.agriMetrics.chillSeason}h`, 'Season total', 'cyan'],
              ['Heat Stress', w.agriMetrics.heatStress, 'For crops', w.agriMetrics.heatStress === 'Low' ? 'green' : 'red'],
            ].map(([label, value, subtitle, color]) => (
              <StatCard key={label} label={label} value={value} subtitle={subtitle} color={color} />
            ))}
          </div>
          <DataCard title="Disease Risk by Pathogen">
            <div className="space-y-3">
              {w.agriMetrics.diseaseRisk.map(d => (
                <div key={d.disease} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[rgb(var(--c-bg))] flex items-center justify-center text-base shrink-0">{d.icon}</div>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-bold text-[rgb(var(--c-text))]">{d.disease}</span>
                      <span className={`font-extrabold ${d.risk >= 70 ? 'text-red-600' : d.risk >= 40 ? 'text-amber-600' : 'text-green-600'}`}>{d.risk}%</span>
                    </div>
                    <ProgressBar value={d.risk} max={100} color={d.risk >= 70 ? 'red' : d.risk >= 40 ? 'amber' : 'green'} height="h-2" />
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{d.conditions}</p>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
          <DataCard title="ET vs Rainfall Balance — Last 14 Days">
            <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={w.agriMetrics.etTrend}>
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => v.slice(5)} />
                <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="rainfall" name="Rainfall (mm)" fill="#3b82f6" radius={[3,3,0,0]} barSize={14} />
                <Line type="monotone" dataKey="et" name="ET (mm/day)" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="Crop Stage Guidance">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {w.agriMetrics.cropGuidance.map(c => (
                <div key={c.crop} className="bg-[rgb(var(--c-bg))] rounded-xl p-4 border border-[rgb(var(--c-border))]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{c.icon}</span>
                    <div>
                      <p className="text-sm font-extrabold text-[rgb(var(--c-text))]">{c.crop}</p>
                      <Badge color="green" size="xs">{c.stage}</Badge>
                    </div>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))] leading-relaxed">{c.advice}</p>
                  {c.alert && <p className="text-[10px] text-amber-600 font-bold mt-2">⚠️ {c.alert}</p>}
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'spray' && (
        <div className="space-y-5">
          <div className={`rounded-2xl p-5 border-2 ${sprayReady ? 'border-green-400 bg-green-50 dark:bg-green-900/20' : 'border-red-300 bg-red-50 dark:bg-red-900/20'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${sprayReady ? 'bg-green-100' : 'bg-red-100'}`}>
                {sprayReady ? '✅' : '⛔'}
              </div>
              <div className="flex-1">
                <p className={`text-xl font-extrabold ${sprayReady ? 'text-green-700' : 'text-red-700'}`}>
                  {sprayReady ? 'Spray Window OPEN' : 'Spray Window CLOSED'}
                </p>
                <p className="text-sm text-[rgb(var(--c-muted))] mt-0.5">
                  {sprayOk} of {sprayChecks.length} conditions met · {sprayReady ? 'Safe to spray within 2 hours' : 'Wait for better conditions'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className={`text-3xl font-extrabold ${sprayReady ? 'text-green-600' : 'text-red-600'}`}>{Math.round(sprayOk / sprayChecks.length * 100)}%</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">ready</p>
              </div>
            </div>
          </div>
          <DataCard title="Spray Condition Checklist">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sprayChecks.map(check => (
                <div key={check.label} className={`p-4 rounded-xl border-2 ${check.pass ? 'border-green-200 bg-green-50 dark:bg-green-900/20' : 'border-red-200 bg-red-50 dark:bg-red-900/20'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{check.icon}</span>
                      <p className="text-xs font-bold text-[rgb(var(--c-text))]">{check.label}</p>
                    </div>
                    <span className={`text-lg font-bold ${check.pass ? 'text-green-600' : 'text-red-500'}`}>{check.pass ? '✓' : '✗'}</span>
                  </div>
                  <p className={`text-xl font-extrabold ${check.pass ? 'text-green-700' : 'text-red-600'}`}>{check.value}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">Ideal: {check.ideal}</p>
                </div>
              ))}
            </div>
          </DataCard>
          <DataCard title="Best Spray Windows — Next 7 Days">
            <div className="space-y-2">
              {w.forecast.map((day, i) => {
                const score = Math.max(0, 100 - day.rain - (day.wind > 20 ? 30 : 0) - (day.high > 35 ? 20 : 0));
                const windows = score >= 70 ? '6:00–9:00 AM · 5:00–7:00 PM' : score >= 40 ? 'Marginal: early morning only' : 'Not recommended';
                return (
                  <div key={i} className={`flex items-center gap-4 p-3 rounded-xl ${score >= 70 ? 'bg-green-50 dark:bg-green-900/20' : score >= 40 ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                    <p className="text-xl">{day.icon}</p>
                    <p className="text-xs font-extrabold text-[rgb(var(--c-text))] w-10">{day.day}</p>
                    <div className="flex-1">
                      <ProgressBar value={score} max={100} color={score >= 70 ? 'green' : score >= 40 ? 'amber' : 'red'} height="h-1.5" />
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] shrink-0 text-right w-52">{windows}</p>
                  </div>
                );
              })}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'alerts' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm font-bold text-[rgb(var(--c-text))]">{alerts.length} weather alerts configured</p>
            <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setAlertCreateOpen(true)}>Create Alert</Button>
          </div>
          {alerts.map(alert => (
            <div key={alert._id} className={`bg-[rgb(var(--c-surface))] border-2 rounded-2xl p-4 ${alert.active ? 'border-' + (SEVERITY_COLORS[alert.severity] || 'gray') + '-300' : 'border-[rgb(var(--c-border))] opacity-60'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{ALERT_ICONS[alert.type] || '🌤️'}</span>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))] capitalize">{alert.type.replace(/_/g, ' ')}</p>
                      <Badge color={SEVERITY_COLORS[alert.severity] || 'gray'} dot size="xs">{alert.severity}</Badge>
                      {alert.active && <LiveBadge label="Active" color="green" />}
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{alert.message}</p>
                    <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))] mt-0.5">
                      <span>📍 {alert.field}</span>
                      {alert.threshold && <span>⚡ {alert.threshold}</span>}
                      <span>📲 {alert.notifyMethod}</span>
                      <span>🔔 Triggered {alert.triggered || 0}x</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Toggle checked={alert.active} onChange={v => setAlerts(p => p.map(a => a._id === alert._id ? { ...a, active: v } : a))} size="sm" />
                  <button onClick={() => { setSelAlert(alert); setDelAlertOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {alerts.length === 0 && <EmptyState icon="🔔" title="No weather alerts" message="Create alerts for critical conditions." action={() => setAlertCreateOpen(true)} actionLabel="Create Alert" />}
        </div>
      )}

      {/* CLIMATE RISK TAB */}
      {tab === 'climate' && (
        <div className="space-y-5">
          <AlertBanner type="warning" title="Climate Risk Assessment" message="Based on 20-year historical data and seasonal forecasts. Risks assessed for current growing season (Oct–Feb)." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Flood Risk','Medium','amber'],['Drought Risk','Low','green'],['Frost Risk','None','teal'],['Extreme Heat','Medium','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌍 Seasonal Climate Outlook">
              <div className="space-y-3">
                {[
                  { period:'Oct–Nov 2023', rainfall:'Above normal (+15–20%)', temp:'Near normal', wind:'Moderate SW', risk:'low' },
                  { period:'Dec–Jan 2024', rainfall:'Below normal (-10–15%)', temp:'Below normal (-1–2°C)', wind:'Harmattan (NE)', risk:'medium' },
                  { period:'Feb–Mar 2024', rainfall:'Near normal', temp:'Increasing', wind:'Variable', risk:'low' },
                ].map(s => (
                  <div key={s.period} className={`p-3.5 rounded-xl border ${s.risk==='medium'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-green-200 bg-green-50 dark:bg-green-900/10'}`}>
                    <p className="font-extrabold text-xs mb-2">{s.period}</p>
                    <div className="grid grid-cols-3 gap-2 text-[9px]">
                      {[['🌧 Rainfall',s.rainfall],['🌡 Temp',s.temp],['💨 Wind',s.wind]].map(([ic,v]) => (
                        <div key={ic} className="bg-white/60 dark:bg-black/10 rounded-lg p-1.5"><p className="font-bold">{ic}</p><p className="text-[rgb(var(--c-muted))]">{v}</p></div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="⚠️ Crop-Specific Climate Risks">
              <div className="space-y-3">
                {[
                  { crop:'Rice (Field X)', risks:['Flooding risk if Oct rainfall >200mm','Temperature drop in Dec may slow filling'], mitigation:'Ensure drainage channels clear; apply potassium to harden stems', level:'medium' },
                  { crop:'Tomato (Field Z)', risks:['Blight pressure increases with wet weather','Harmattan dryness causes blossom drop'], mitigation:'Pre-emptive fungicide spray; irrigate during dry periods', level:'high' },
                  { crop:'Maize (Field M)', risks:['Current conditions optimal'], mitigation:'No immediate action required', level:'low' },
                ].map(c => (
                  <div key={c.crop} className={`p-4 rounded-xl border ${c.level==='high'?'border-red-200 bg-red-50 dark:bg-red-900/10':c.level==='medium'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-green-200 bg-green-50 dark:bg-green-900/10'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-extrabold text-xs">{c.crop}</p>
                      <Badge color={c.level==='high'?'red':c.level==='medium'?'amber':'green'} size="xs">{c.level} risk</Badge>
                    </div>
                    <ul className="text-[10px] text-[rgb(var(--c-muted))] space-y-0.5 mb-2">{c.risks.map(r => <li key={r}>• {r}</li>)}</ul>
                    <p className="text-[10px] font-bold text-green-700">✅ {c.mitigation}</p>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* IRRIGATION CALCULATOR TAB */}
      {tab === 'irrigation' && (
        <div className="space-y-5">
          <DataCard title="💧 Crop Water Requirement Calculator (FAO-56 Method)">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <FormField label="Crop"><Select><option>Rice</option><option>Maize</option><option>Tomato</option><option>Chilli</option><option>Cassava</option></Select></FormField>
                <FormField label="Growth Stage"><Select><option>Initial (Kc=0.3)</option><option>Development (Kc=0.7)</option><option>Mid-season (Kc=1.2)</option><option>Late season (Kc=0.6)</option></Select></FormField>
                <FormField label="Field Area (ha)"><Input type="number" defaultValue="4.2" min="0" step="0.1" suffix="ha"/></FormField>
                <FormField label="Reference ET₀ (mm/day)"><Input type="number" defaultValue="5.2" min="0" step="0.1" suffix="mm/day"/></FormField>
                <FormField label="Effective Rainfall (mm/day)"><Input type="number" defaultValue="2.1" min="0" step="0.1" suffix="mm/day"/></FormField>
                <FormField label="Irrigation Efficiency (%)"><Select><option value="90">Drip (90%)</option><option value="75">Sprinkler (75%)</option><option value="60">Furrow (60%)</option></Select></FormField>
                <Button fullWidth onClick={() => toast.success('Calculation updated!')}>Calculate Requirements</Button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[['ET₀','5.2 mm/day','blue'],['Kc','1.2 (Mid)','purple'],['ETc','6.24 mm/day','green'],['Net IR','4.14 mm/day','amber'],['Gross IR','4.60 mm/day','red'],['Volume/ha','46 m³/ha/day','teal']].map(([l,v,c]) => (
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                      <p className="text-[9px] text-[rgb(var(--c-muted))] uppercase">{l}</p>
                      <p className={`text-lg font-extrabold text-${c}-600`}>{v}</p>
                    </div>
                  ))}
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-2xl">
                  <p className="font-extrabold text-blue-700 mb-2">📋 Irrigation Schedule Recommendation</p>
                  <div className="space-y-1 text-xs text-blue-700">
                    <p>• Apply <strong>46 m³/ha</strong> per irrigation event</p>
                    <p>• Irrigate every <strong>2–3 days</strong> at current ET₀</p>
                    <p>• Total daily volume for 4.2 ha: <strong>193 m³</strong></p>
                    <p>• Pump runtime at 10 m³/h: <strong>19.3 hours</strong></p>
                    <p>• Weekly water cost est.: <strong>$28–45</strong></p>
                  </div>
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl">
                  <p className="text-xs font-extrabold text-green-700 mb-1">💡 Water-Saving Tip</p>
                  <p className="text-xs text-green-700">Switching from furrow to drip irrigation for this field would save <strong>~30% water</strong> — approx. 58 m³/day, reducing weekly irrigation costs by ~$18.</p>
                </div>
              </div>
            </div>
          </DataCard>
        </div>
      )}
      {/* PHENOLOGY TAB - v10 */}
      {tab === 'phenology' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌱 Crop Phenology Tracking" message="Monitor crop growth stages using Growing Degree Days (GDD) and phenological models. Accurate stage prediction improves input timing." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['GDD Today','14.2','amber'],['Season GDD','186 total','green'],['Base Temp','10°C','blue'],['Predicted Harvest','Oct 22 ±3d','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📅 Crop Stage Calendar">
            <div className="space-y-3">
              {[
                { crop:'Rice (Field X)', stage:'Heading', pct:82, days_left:12, color:'green' },
                { crop:'Maize (Field M)', stage:'V6 Vegetative', pct:60, days_left:22, color:'blue' },
                { crop:'Cabbage (Field Z)', stage:'Head Fill', pct:90, days_left:5, color:'teal' },
              ].map(c => (
                <div key={c.crop} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <div><p className="font-bold text-xs">{c.crop}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Stage: {c.stage} · {c.days_left} days to harvest</p></div>
                    <Badge color={c.color} size="xs">{c.pct}% complete</Badge>
                  </div>
                  <ProgressBar value={c.pct} max={100} color={c.color} height="h-2"/>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* CARBON WEATHER TAB - v10 */}
      {tab === 'carbon_weather' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌬 Weather-Driven Carbon Accounting" message="Weather conditions directly impact farm carbon emissions and sequestration. Track how rainfall, temperature and drought events affect your carbon balance." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Rainfall (Oct)','142mm','blue'],['Soil Carbon Loss Risk','Low','green'],['N₂O Index','0.82 Good','teal'],['Carbon Seq Rate','+0.42 tCO₂/ha/yr','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 Weather-Carbon Correlation">
            <div className="space-y-3">
              {[
                { factor:'Heavy Rainfall Events', impact:'Can accelerate soil carbon loss via runoff. Oct storm caused est. -0.08 tCO₂/ha.', color:'amber' },
                { factor:'Drought Stress', impact:'Field E dry spell increased decomposition — reduced sequestration by ~0.12 tCO₂/ha.', color:'red' },
                { factor:'Cover Cropping + Rain', impact:'Field Z cover crops capturing rainfall — +0.21 tCO₂/ha this month.', color:'green' },
                { factor:'High Temperature Days (>30°C)', impact:'8 days above 30°C accelerated organic matter decomposition — -0.04 tCO₂/ha.', color:'blue' },
              ].map(f => (
                <div key={f.factor} className={`p-3 rounded-xl border ${f.color==='red'?'border-red-200 bg-red-50/30':f.color==='amber'?'border-amber-200 bg-amber-50/30':f.color==='green'?'border-green-200 bg-green-50/30':'border-blue-200 bg-blue-50/30'}`}>
                  <p className="font-bold text-xs mb-0.5">{f.factor}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{f.impact}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      <Modal isOpen={dayDetailOpen} onClose={() => setDayDetailOpen(false)} title={selectedDay?.day} subtitle={`${selectedDay?.condition} · High ${selectedDay?.high}° / Low ${selectedDay?.low}°`} size="md">
        {selectedDay && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <p className="text-6xl mb-2">{selectedDay.icon}</p>
              <p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{selectedDay.condition}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['🌡️ High', `${selectedDay.high}°C`], ['❄️ Low', `${selectedDay.low}°C`], ['💧 Rain', `${selectedDay.rain}%`], ['💨 Wind', `${selectedDay.wind} km/h`], ['💦 Humidity', `${selectedDay.humidity}%`], ['☀️ UV', selectedDay.uv || 'N/A']].map(([l, v]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p>
                  <p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{v}</p>
                </div>
              ))}
            </div>
            <div className={`p-3 rounded-xl ${selectedDay.rain < 30 && selectedDay.wind < 15 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
              <p className="text-xs font-bold mb-1">Farming Recommendation</p>
              <p className="text-xs text-[rgb(var(--c-muted))]">
                {selectedDay.rain < 30 && selectedDay.wind < 15 ? '✅ Good day for field operations, spraying and harvesting.' : '⚠️ Rain or wind may affect operations. Check before spraying.'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Alert */}
      <Modal isOpen={alertCreateOpen} onClose={() => setAlertCreateOpen(false)} title="Create Weather Alert" subtitle="Get notified when conditions reach critical thresholds" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Alert Type">
              <Select value={alertForm.type} onChange={e => setAlertForm(p => ({ ...p, type: e.target.value }))}>
                {ALERT_TYPES.map(t => <option key={t} value={t}>{ALERT_ICONS[t]} {t.replace(/_/g, ' ')}</option>)}
              </Select>
            </FormField>
            <FormField label="Severity">
              <Select value={alertForm.severity} onChange={e => setAlertForm(p => ({ ...p, severity: e.target.value }))}>
                {SEVERITY.map(s => <option key={s} className="capitalize">{s}</option>)}
              </Select>
            </FormField>
            <FormField label="Field">
              <Select value={alertForm.field} onChange={e => setAlertForm(p => ({ ...p, field: e.target.value }))}>
                {FIELDS.map(f => <option key={f}>{f}</option>)}
              </Select>
            </FormField>
            <FormField label="Notify Via">
              <Select value={alertForm.notifyMethod} onChange={e => setAlertForm(p => ({ ...p, notifyMethod: e.target.value }))}>
                {['sms', 'email', 'push', 'all'].map(m => <option key={m}>{m}</option>)}
              </Select>
            </FormField>
            <FormField label="Threshold (optional)" className="col-span-2">
              <Input value={alertForm.threshold} onChange={e => setAlertForm(p => ({ ...p, threshold: e.target.value }))} placeholder="e.g. rainfall > 50mm, wind > 30 km/h" />
            </FormField>
          </div>
          <FormField label="Alert Message" required>
            <Input value={alertForm.message} onChange={e => setAlertForm(p => ({ ...p, message: e.target.value }))} placeholder="e.g. Heavy rain expected — suspend field operations" autoFocus />
          </FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setAlertCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateAlert} loading={saving} icon={<Bell className="w-4 h-4" />}>Create Alert</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={delAlertOpen} onClose={() => setDelAlertOpen(false)} onConfirm={() => { setAlerts(p => p.filter(a => a._id !== selAlert?._id)); setDelAlertOpen(false); toast.success('Alert deleted.'); }} title="Delete Alert" message={`Delete this ${selAlert?.type?.replace(/_/g, ' ')} alert?`} icon="🗑" />
      {tab === 'et_forecast' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💧 Evapotranspiration Forecast" message="FAO Penman-Monteith ETo forecast based on local weather data. Use to calculate precise daily irrigation requirements for each field and crop." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Today ETo','6.4 mm/day','blue'],['7-Day Avg ETo','5.8 mm/day','teal'],['Peak Day (Wed)','8.2 mm/day','amber'],['vs Previous Week','+0.6 mm','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📈 ETo Forecast — Next 14 Days">
            <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={[
                {day:'Mon',eto:6.4,rain:0},{day:'Tue',eto:6.8,rain:0},{day:'Wed',eto:8.2,rain:0},{day:'Thu',eto:7.4,rain:0},
                {day:'Fri',eto:5.8,rain:8.2},{day:'Sat',eto:4.2,rain:14.8},{day:'Sun',eto:3.8,rain:6.4},{day:'Mon2',eto:5.4,rain:0},
                {day:'Tue2',eto:6.2,rain:0},{day:'Wed2',eto:7.0,rain:0},{day:'Thu2',eto:6.8,rain:0},{day:'Fri2',eto:5.2,rain:4.4},
                {day:'Sat2',eto:4.8,rain:0},{day:'Sun2',eto:5.6,rain:0},
              ]}>
                <XAxis dataKey="day" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis yAxisId="eto" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} label={{value:'ETo (mm)',angle:-90,position:'insideLeft',style:{fontSize:8,fill:'rgb(var(--c-muted))'}}}/>
                <YAxis yAxisId="rain" orientation="right" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} label={{value:'Rain (mm)',angle:90,position:'insideRight',style:{fontSize:8,fill:'rgb(var(--c-muted))'}}}/>
                <Tooltip/>
                <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                <Bar yAxisId="rain" dataKey="rain" name="Rainfall (mm)" fill="#3b82f6" opacity={0.6} radius={[2,2,0,0]}/>
                <Line yAxisId="eto" type="monotone" dataKey="eto" name="ETo (mm/day)" stroke="#f59e0b" strokeWidth={2.5} dot={{r:3}}/>
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🌱 Crop Water Requirement by Field">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Field','Crop','Growth Stage','Kc Factor','ETc Today (mm)','Irrigation Need','Rainfall Today','Net Deficit','Recommendation'].map(h => <th key={h} className="px-2 py-1.5 text-left font-extrabold text-[8px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { field:'Field X', crop:'Rice', stage:'Ripening', kc:1.05, etc:6.7, need:'6.7mm/day', rain:'0mm', deficit:6.7, rec:'Irrigate 6.7mm today' },
                    { field:'Field M', crop:'Potato', stage:'Tuber bulking', kc:1.15, etc:7.4, need:'7.4mm/day', rain:'0mm', deficit:7.4, rec:'⚠️ URGENT: Irrigate 7.4mm' },
                    { field:'Field Z', crop:'Cabbage', stage:'Head formation', kc:1.05, etc:6.7, need:'6.7mm/day', rain:'0mm', deficit:6.7, rec:'Irrigate 6.7mm today' },
                    { field:'Field K', crop:'Chilli', stage:'Fruiting', kc:1.05, etc:6.7, need:'6.7mm/day', rain:'0mm', deficit:6.7, rec:'Irrigate 6.7mm today' },
                    { field:'Field E', crop:'Maize', stage:'Vegetative', kc:0.60, etc:3.8, need:'3.8mm/day', rain:'0mm', deficit:3.8, rec:'Irrigate 3.8mm' },
                  ].map(r => (
                    <tr key={r.field} className={`hover:bg-[rgb(var(--c-bg))] ${r.deficit > 7 ? 'bg-red-50/10' : ''}`}>
                      <td className="px-2 py-2.5 font-extrabold">{r.field}</td>
                      <td className="px-2 py-2.5">{r.crop}</td>
                      <td className="px-2 py-2.5 text-[9px]">{r.stage}</td>
                      <td className="px-2 py-2.5 font-bold">{r.kc}</td>
                      <td className="px-2 py-2.5 text-blue-600 font-bold">{r.etc}mm</td>
                      <td className="px-2 py-2.5">{r.need}</td>
                      <td className="px-2 py-2.5">{r.rain}</td>
                      <td className={`px-2 py-2.5 font-extrabold ${r.deficit > 5 ? 'text-red-500' : 'text-amber-500'}`}>{r.deficit}mm</td>
                      <td className={`px-2 py-2.5 text-[9px] ${r.deficit > 7 ? 'text-red-600 font-bold' : 'text-green-600'}`}>{r.rec}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'frost_alert' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🥶 Extreme Weather & Frost Alert System" message="Automated monitoring for frost events, heatwaves, and extreme rainfall that can damage crops. Early warning triggers 48+ hours in advance." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Frost Risk (7 days)','None','green'],['Heatwave Risk','Low','teal'],['Heavy Rain Risk','Oct 19–20 (moderate)','amber'],['Wind Alert','None','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌡️ Temperature Extremes Forecast">
              <div className="space-y-3">
                {[
                  {day:'Monday Oct 16',tmin:21.4,tmax:34.2,frost:false,heat:false,remark:'Ideal conditions'},
                  {day:'Tuesday Oct 17',tmin:22.1,tmax:36.8,frost:false,heat:true,remark:'⚠️ Heat stress possible for leafy veg'},
                  {day:'Wednesday Oct 18',tmin:23.0,tmax:38.4,frost:false,heat:true,remark:'⚠️ High heat — check irrigation'},
                  {day:'Thursday Oct 19',tmin:20.8,tmax:29.4,frost:false,heat:false,remark:'Front approaching'},
                  {day:'Friday Oct 20',tmin:18.2,tmax:24.8,frost:false,heat:false,remark:'Rain likely — suspend spraying'},
                  {day:'Saturday Oct 21',tmin:17.6,tmax:26.4,frost:false,heat:false,remark:'Clearing'},
                  {day:'Sunday Oct 22',tmin:19.8,tmax:31.2,frost:false,heat:false,remark:'Normal conditions resuming'},
                ].map(d => (
                  <div key={d.day} className={`flex items-center gap-3 p-2.5 rounded-xl ${d.heat ? 'bg-red-50/20 border border-red-100' : 'bg-[rgb(var(--c-bg))]'}`}>
                    <div className="flex-1">
                      <p className="font-semibold text-xs">{d.day}</p>
                      <p className={`text-[9px] ${d.heat ? 'text-red-500 font-bold' : 'text-[rgb(var(--c-muted))]'}`}>{d.remark}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-blue-500 font-bold">{d.tmin}°</span>
                      <span className="text-[rgb(var(--c-muted))]">—</span>
                      <span className={`font-bold ${d.tmax > 37 ? 'text-red-500' : d.tmax > 35 ? 'text-amber-500' : 'text-gray-600'}`}>{d.tmax}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-4">
              <DataCard title="📋 Extreme Weather Alert History">
                {[
                  { event:'Heatwave (38.4°C peak)', date:'Aug 2–5, 2023', duration:'4 days', impact:'Chilli flower drop — 8% yield loss', actions:'Emergency irrigation, shade nets' },
                  { event:'Heavy rain event (84mm in 48h)', date:'Sep 12–13, 2023', duration:'2 days', impact:'Field M flooding — delayed planting 1 week', actions:'Improved drainage channels installed' },
                  { event:'Dry spell (14 days no rain)', date:'Jul 20 – Aug 2', duration:'14 days', impact:'Maize stress — irrigation dependence +40%', actions:'Activated full drip system, VRA irrigation' },
                ].map(e => (
                  <div key={e.event} className="p-3 mb-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                    <p className="font-extrabold text-xs mb-1">{e.event}</p>
                    <div className="text-[9px] space-y-0.5">
                      <p><span className="text-[rgb(var(--c-muted))]">Date: </span>{e.date} · {e.duration}</p>
                      <p><span className="text-[rgb(var(--c-muted))]">Impact: </span><span className="text-red-500">{e.impact}</span></p>
                      <p><span className="text-[rgb(var(--c-muted))]">Actions taken: </span><span className="text-green-600">{e.actions}</span></p>
                    </div>
                  </div>
                ))}
              </DataCard>
              <DataCard title="⚙️ Alert Configuration">
                <div className="space-y-2 text-xs">
                  {[
                    { trigger:'Temperature > 38°C', alert:'SMS + App push', crop:'All crops' },
                    { trigger:'Temperature < 12°C', alert:'SMS + App push', crop:'Tropical crops' },
                    { trigger:'Rainfall > 30mm in 3h', alert:'WhatsApp + App', crop:'All fields' },
                    { trigger:'Wind > 50 km/h', alert:'App notification', crop:'Drone ops' },
                    { trigger:'ET deficit > 8mm', alert:'App notification', crop:'All irrigated' },
                  ].map(a => (
                    <div key={a.trigger} className="flex items-center justify-between p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                      <div>
                        <p className="font-semibold">{a.trigger}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{a.crop}</p>
                      </div>
                      <Badge color="green" size="xs">{a.alert}</Badge>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}

const mockWeather = {
  location: 'Ibadan, Oyo State, Nigeria',
  current: { temp: 29, feelsLike: 33, condition: 'Partly Cloudy', icon: '⛅', humidity: 68, wind: 12, windDir: 'SW', uvIndex: 6, dewPoint: 22, visibility: 12, pressure: 1012, sunrise: '6:22 AM', sunset: '6:41 PM', rainfallToday: 0, solarRad: 680 },
  forecast: [
    { day: 'Mon', icon: '☀️', condition: 'Sunny', high: 32, low: 22, rain: 5, wind: 10, humidity: 58, uv: 8 },
    { day: 'Tue', icon: '🌧️', condition: 'Rainy', high: 26, low: 21, rain: 85, wind: 18, humidity: 88, uv: 3 },
    { day: 'Wed', icon: '⛅', condition: 'Cloudy', high: 28, low: 21, rain: 25, wind: 14, humidity: 72, uv: 5 },
    { day: 'Thu', icon: '☀️', condition: 'Sunny', high: 33, low: 23, rain: 5, wind: 8, humidity: 55, uv: 9 },
    { day: 'Fri', icon: '🌩️', condition: 'Thunderstorm', high: 25, low: 20, rain: 90, wind: 22, humidity: 92, uv: 2 },
    { day: 'Sat', icon: '⛅', condition: 'Overcast', high: 27, low: 20, rain: 30, wind: 12, humidity: 74, uv: 4 },
    { day: 'Sun', icon: '☀️', condition: 'Sunny', high: 31, low: 22, rain: 8, wind: 9, humidity: 60, uv: 7 },
  ],
  hourly: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    temp: 22 + Math.round(Math.sin((i - 6) * Math.PI / 12) * 8),
    humidity: 65 + Math.round(Math.cos(i * Math.PI / 12) * 15),
    rain: (i >= 14 && i <= 17) ? Math.round(Math.random() * 3) : 0,
  })),
  windRose: [
    { direction: 'N', speed: 8 }, { direction: 'NE', speed: 12 }, { direction: 'E', speed: 10 },
    { direction: 'SE', speed: 6 }, { direction: 'S', speed: 14 }, { direction: 'SW', speed: 18 },
    { direction: 'W', speed: 9 }, { direction: 'NW', speed: 7 },
  ],
  historical: [
    { month: 'Nov', rainfall: 28, avgRainfall: 35, avgTemp: 27, avgHumidity: 65, et: 4.2, gdd: 12 },
    { month: 'Dec', rainfall: 8, avgRainfall: 15, avgTemp: 26, avgHumidity: 62, et: 3.8, gdd: 10 },
    { month: 'Jan', rainfall: 5, avgRainfall: 8, avgTemp: 28, avgHumidity: 55, et: 4.5, gdd: 14 },
    { month: 'Feb', rainfall: 12, avgRainfall: 18, avgTemp: 30, avgHumidity: 52, et: 4.8, gdd: 16 },
    { month: 'Mar', rainfall: 58, avgRainfall: 62, avgTemp: 31, avgHumidity: 64, et: 5.1, gdd: 18 },
    { month: 'Apr', rainfall: 125, avgRainfall: 118, avgTemp: 29, avgHumidity: 78, et: 4.4, gdd: 15 },
    { month: 'May', rainfall: 168, avgRainfall: 155, avgTemp: 27, avgHumidity: 84, et: 3.9, gdd: 12 },
    { month: 'Jun', rainfall: 198, avgRainfall: 182, avgTemp: 25, avgHumidity: 88, et: 3.5, gdd: 10 },
    { month: 'Jul', rainfall: 145, avgRainfall: 160, avgTemp: 24, avgHumidity: 90, et: 3.2, gdd: 9 },
    { month: 'Aug', rainfall: 132, avgRainfall: 148, avgTemp: 24, avgHumidity: 92, et: 3.1, gdd: 9 },
    { month: 'Sep', rainfall: 218, avgRainfall: 198, avgTemp: 25, avgHumidity: 88, et: 3.4, gdd: 11 },
    { month: 'Oct', rainfall: 88, avgRainfall: 95, avgTemp: 27, avgHumidity: 78, et: 4.0, gdd: 13 },
  ],
  agriMetrics: {
    et: 4.2, irrigationRec: '18mm/day', gdd: 14, gddSeason: 186, chillHours: 0, chillSeason: 12, heatStress: 'Low',
    diseaseRisk: [
      { disease: 'Late Blight (Tomato)', icon: '🍅', risk: 72, conditions: 'High humidity + warm nights' },
      { disease: 'Leaf Rust (Maize)', icon: '🌽', risk: 45, conditions: 'Moderate — watch moisture' },
      { disease: 'Downy Mildew', icon: '🥬', risk: 38, conditions: 'Temps below threshold' },
      { disease: 'Pythium Root Rot', icon: '🌱', risk: 28, conditions: 'Soil drainage adequate' },
      { disease: 'Fusarium Wilt', icon: '🥕', risk: 15, conditions: 'Low risk — dry conditions' },
    ],
    etTrend: Array.from({ length: 14 }, (_, i) => ({
      date: new Date(Date.now() - (13 - i) * 86400000).toISOString().split('T')[0],
      et: 3 + Math.random() * 2.5,
      rainfall: Math.random() > 0.7 ? Math.round(Math.random() * 25) : 0,
    })),
    cropGuidance: [
      { crop: 'Rice', icon: '🌾', stage: 'Tillering', advice: 'Maintain 5cm standing water. GDD on track. Watch for blast disease given current humidity.', alert: 'Blast risk elevated — humidity 68%' },
      { crop: 'Maize', icon: '🌽', stage: 'V6 Vegetative', advice: 'Good growing conditions. Side-dress nitrogen now. Monitor for stemborers.', alert: null },
      { crop: 'Tomato', icon: '🍅', stage: 'Flowering', advice: 'Critical stage — avoid water stress. Apply preventive fungicide given humidity.', alert: 'Late blight risk HIGH — spray immediately' },
      { crop: 'Cabbage', icon: '🥬', stage: 'Head Formation', advice: 'Adequate soil moisture. Forecast rain Tuesday is beneficial. Check aphid pressure.', alert: null },
    ],
  },
};

const mockAlerts = [
  { _id: 'a1', type: 'heavy_rain', severity: 'high', field: 'All Fields', message: 'Heavy rain forecast Tuesday — suspend all spraying and harvesting', threshold: 'rainfall > 50mm', notifyMethod: 'sms', active: true, triggered: 2, createdAt: '2023-09-01T10:00:00Z' },
  { _id: 'a2', type: 'heatwave', severity: 'medium', field: 'Field X', message: 'High temp alert — increase irrigation for rice crop', threshold: 'temp > 35°C', notifyMethod: 'email', active: true, triggered: 0, createdAt: '2023-09-15T10:00:00Z' },
  { _id: 'a3', type: 'strong_wind', severity: 'high', field: 'All Fields', message: 'Strong wind advisory — do not spray pesticides', threshold: 'wind > 25 km/h', notifyMethod: 'all', active: false, triggered: 1, createdAt: '2023-10-01T10:00:00Z' },
  { _id: 'a4', type: 'drought', severity: 'critical', field: 'Field M', message: 'Drought stress risk — activate emergency irrigation protocol', threshold: 'no rain > 14 days', notifyMethod: 'all', active: true, triggered: 0, createdAt: '2023-10-03T10:00:00Z' },
];
