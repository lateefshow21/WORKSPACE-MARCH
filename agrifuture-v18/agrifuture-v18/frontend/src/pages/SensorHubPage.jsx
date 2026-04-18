import { useState, useMemo, useEffect } from 'react';
import { Cpu, Plus, Edit, Trash2, Eye, RefreshCw, Wifi, WifiOff, Battery, Thermometer, Droplets, Activity, AlertTriangle, CheckCircle, Download, Settings, BarChart2, MapPin, Clock, Zap } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, ComposedChart, ReferenceLine, Legend } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput, LiveBadge, GaugeChart, Pagination } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const SENSOR_TYPES = ['soil_moisture','soil_temperature','soil_ph','air_temperature','humidity','rainfall','wind_speed','solar_radiation','leaf_wetness','co2','water_level','npk'];
const SENSOR_STATUS = ['online','offline','low_battery','calibration_needed','error'];
const PROTOCOLS = ['WiFi','LoRa','Zigbee','Bluetooth','4G','NB-IoT'];
const FIELDS = ['Field X','Field M','Field Z','Field K','Field E','Field A'];
const TYPE_ICONS = { soil_moisture:'💧', soil_temperature:'🌡️', soil_ph:'🧪', air_temperature:'🌡️', humidity:'💦', rainfall:'🌧️', wind_speed:'💨', solar_radiation:'☀️', leaf_wetness:'🌿', co2:'💨', water_level:'🌊', npk:'⚗️' };
const TYPE_UNITS = { soil_moisture:'%', soil_temperature:'°C', soil_ph:'pH', air_temperature:'°C', humidity:'%', rainfall:'mm', wind_speed:'km/h', solar_radiation:'W/m²', leaf_wetness:'%', co2:'ppm', water_level:'cm', npk:'ppm' };
const STATUS_COLORS = { online:'green', offline:'red', low_battery:'amber', calibration_needed:'blue', error:'red' };
const STATUS_ICONS = { online:'🟢', offline:'🔴', low_battery:'🟡', calibration_needed:'🔵', error:'🔴' };

const DEFAULT_SENSOR = { name:'', type:'soil_moisture', fieldName:'Field X', zone:'A', lat:'', lng:'', protocol:'WiFi', batteryLevel:100, calibrationOffset:0, alertMin:'', alertMax:'', notes:'', active:true };

export default function SensorHubPage() {
  const toast = useToast();
  const [sensors, setSensors] = useState(mockSensors);
  const [readings, setReadings] = useState(mockReadings);
  const [tab, setTab] = useState('dashboard');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [calibOpen, setCalibOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_SENSOR);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterField, setFilterField] = useState('');
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const sf = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // Simulate live readings update
  useEffect(() => {
    const t = setInterval(() => {
      setSensors(prev => prev.map(s => s.status === 'online' ? { ...s, currentValue: parseFloat((s.currentValue + (Math.random() - 0.5) * 0.8).toFixed(1)) } : s));
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => sensors.filter(s => {
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.fieldName?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && s.status !== filterStatus) return false;
    if (filterField && s.fieldName !== filterField) return false;
    if (filterType && s.type !== filterType) return false;
    return true;
  }), [sensors, search, filterStatus, filterField, filterType]);

  const stats = useMemo(() => ({
    total: sensors.length,
    online: sensors.filter(s => s.status === 'online').length,
    offline: sensors.filter(s => s.status === 'offline').length,
    alerts: sensors.filter(s => s.status === 'low_battery' || s.status === 'error' || s.status === 'calibration_needed').length,
    avgBattery: Math.round(sensors.reduce((a, s) => a + (s.batteryLevel || 0), 0) / sensors.length),
    coverage: [...new Set(sensors.map(s => s.fieldName))].length,
  }), [sensors]);

  const handleCreate = async () => {
    if (!form.name) return toast.error('Sensor name required.');
    setSaving(true);
    try {
      await new Promise(r => setTimeout(r, 600));
      const newSensor = { ...form, _id: String(Date.now()), status: 'online', currentValue: 45 + Math.random() * 30, lastReading: new Date().toISOString(), createdAt: new Date().toISOString() };
      setSensors(p => [newSensor, ...p]);
      setCreateOpen(false); setForm(DEFAULT_SENSOR);
      toast.success('Sensor registered!');
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      await new Promise(r => setTimeout(r, 600));
      setSensors(p => p.map(s => s._id === selected._id ? { ...s, ...form } : s));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Sensor updated!');
    } finally { setSaving(false); }
  };

  const handleCalibrate = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSensors(p => p.map(s => s._id === selected._id ? { ...s, status: 'online', lastCalibrated: new Date().toISOString() } : s));
    setCalibOpen(false);
    toast.success('Sensor calibrated!');
    setSaving(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1000));
    setLastRefresh(new Date());
    setRefreshing(false);
    toast.success('Sensor readings refreshed!');
  };

  const CT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p => <p key={p.name} style={{ color: p.color || p.stroke }}>{p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</strong></p>)}</div>;
  };

  const getBatteryColor = (level) => level > 60 ? 'text-green-600' : level > 30 ? 'text-amber-600' : 'text-red-600';
  const getBatteryBg = (level) => level > 60 ? 'bg-green-500' : level > 30 ? 'bg-amber-500' : 'bg-red-500';

  const SensorForm = ({ onSave, label }) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">📡 Sensor Identity</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Sensor Name" required className="col-span-2"><Input value={form.name} onChange={e => sf('name', e.target.value)} placeholder="e.g. SM-FX-01"/></FormField>
          <FormField label="Sensor Type"><Select value={form.type} onChange={e => sf('type', e.target.value)}>{SENSOR_TYPES.map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {t.replace(/_/g, ' ')}</option>)}</Select></FormField>
          <FormField label="Protocol"><Select value={form.protocol} onChange={e => sf('protocol', e.target.value)}>{PROTOCOLS.map(p => <option key={p}>{p}</option>)}</Select></FormField>
          <FormField label="Field"><Select value={form.fieldName} onChange={e => sf('fieldName', e.target.value)}>{FIELDS.map(f => <option key={f}>{f}</option>)}</Select></FormField>
          <FormField label="Zone/Location"><Input value={form.zone} onChange={e => sf('zone', e.target.value)} placeholder="e.g. A, North, Zone 1"/></FormField>
          <FormField label="Latitude"><Input type="number" value={form.lat} onChange={e => sf('lat', e.target.value)} placeholder="7.3775"/></FormField>
          <FormField label="Longitude"><Input type="number" value={form.lng} onChange={e => sf('lng', e.target.value)} placeholder="3.9470"/></FormField>
          <FormField label="Alert Min"><Input type="number" value={form.alertMin} onChange={e => sf('alertMin', e.target.value)} placeholder="Minimum threshold"/></FormField>
          <FormField label="Alert Max"><Input type="number" value={form.alertMax} onChange={e => sf('alertMax', e.target.value)} placeholder="Maximum threshold"/></FormField>
        </div>
      </div>
      <FormField label="Notes"><Input value={form.notes} onChange={e => sf('notes', e.target.value)} placeholder="Installation notes..."/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Sensor Hub"
        subtitle="IoT sensor network — real-time soil, weather, and environmental monitoring across all fields"
        actions={<>
          <LiveBadge label={`${stats.online} Online`} color="green" />
          <Button variant="secondary" size="sm" icon={<RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />} onClick={handleRefresh} loading={refreshing}>Refresh</Button>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => toast.success('Sensor data exported!')}>Export</Button>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setForm(DEFAULT_SENSOR); setCreateOpen(true); }}>Add Sensor</Button>
        </>}
      />

      {stats.alerts > 0 && <div className="mb-4"><AlertBanner type="warning" title={`${stats.alerts} sensor${stats.alerts > 1 ? 's' : ''} need attention`} message="Check battery levels, calibration status, and connectivity." dismissible /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Sensors" value={stats.total} color="blue" />
        <StatCard label="Online" value={stats.online} color="green" />
        <StatCard label="Offline" value={stats.offline} color={stats.offline > 0 ? 'red' : 'green'} />
        <StatCard label="Need Attention" value={stats.alerts} color={stats.alerts > 0 ? 'amber' : 'green'} />
        <StatCard label="Avg Battery" value={`${stats.avgBattery}%`} color={stats.avgBattery > 60 ? 'green' : 'amber'} />
        <StatCard label="Fields Covered" value={stats.coverage} color="teal" />
      </div>

      <div className="mb-4">
        <Tabs tabs={[
          { value: 'dashboard', label: 'Live Dashboard' },
          { value: 'sensors', label: 'All Sensors', count: sensors.length },
          { value: 'analytics', label: 'Analytics' },
          { value: 'alerts', label: 'Alerts', count: stats.alerts },
          { value: 'iot_network', label: '🌐 IoT Network' },
          { value: 'data_export', label: '📤 Data Export' },
          { value: 'anomalies', label: '🔬 Anomaly Detection' },
          { value: 'digital_twin', label: '🌐 Digital Twin' },
          { value: 'calibration', label: '🔧 Calibration' },
          { value: 'network_map', label: '🗺️ Network Map' },
        ]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* LIVE DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[rgb(var(--c-muted))]">Last updated: {lastRefresh.toLocaleTimeString()}</p>
          </div>

          {/* Live sensor cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sensors.filter(s => s.status === 'online').map(s => {
              const unit = TYPE_UNITS[s.type] || '';
              const isAlert = s.alertMin && s.currentValue < parseFloat(s.alertMin) || s.alertMax && s.currentValue > parseFloat(s.alertMax);
              return (
                <div key={s._id} onClick={() => { setSelected(s); setDetailOpen(true); }}
                  className={`bg-[rgb(var(--c-surface))] border-2 rounded-2xl p-4 cursor-pointer hover:shadow-lg transition-all ${isAlert ? 'border-red-300 bg-red-50/30 dark:bg-red-900/10' : 'border-[rgb(var(--c-border))] hover:border-green-200'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="text-[10px] font-extrabold text-[rgb(var(--c-muted))] uppercase">{s.type.replace(/_/g, ' ')}</p>
                      <p className="font-bold text-sm text-[rgb(var(--c-text))]">{s.name}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.fieldName} · Zone {s.zone}</p>
                    </div>
                    <span className="text-2xl">{TYPE_ICONS[s.type] || '📡'}</span>
                  </div>
                  <div className="text-center my-3">
                    <p className={`text-4xl font-black ${isAlert ? 'text-red-600' : 'text-green-600'}`}>{s.currentValue?.toFixed(1)}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{unit}</p>
                  </div>
                  {(s.alertMin || s.alertMax) && (
                    <ProgressBar
                      value={s.currentValue}
                      max={parseFloat(s.alertMax) || 100}
                      color={isAlert ? 'red' : 'green'}
                      height="h-1.5"
                    />
                  )}
                  <div className="flex items-center justify-between mt-2 text-[10px]">
                    <span className={`font-bold ${getBatteryColor(s.batteryLevel)}`}>🔋 {s.batteryLevel}%</span>
                    <span className="text-[rgb(var(--c-muted))]">{s.lastReading ? new Date(s.lastReading).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</span>
                    {isAlert && <span className="text-red-600 font-bold">⚠ ALERT</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Realtime charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Soil Moisture Trend — Last 24h">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={readings.filter(r => r.type === 'soil_moisture')}>
                  <defs>
                    <linearGradient id="gSM" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} interval={3} />
                  <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <ReferenceLine y={40} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Min', fontSize: 9, fill: '#ef4444' }} />
                  <ReferenceLine y={75} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Max', fontSize: 9, fill: '#f59e0b' }} />
                  <Area type="monotone" dataKey="fieldX" name="Field X" stroke="#3b82f6" fill="url(#gSM)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="fieldM" name="Field M" stroke="#22c55e" fill="#dcfce7" fillOpacity={0.3} strokeWidth={1.5} dot={false} />
                  <Area type="monotone" dataKey="fieldZ" name="Field Z" stroke="#f97316" fill="#fff7ed" fillOpacity={0.3} strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Soil Temperature — All Fields">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={readings.filter(r => r.type === 'soil_temperature')}>
                  <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} interval={3} />
                  <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}°C`} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="fieldX" name="Field X" stroke="#f97316" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="fieldM" name="Field M" stroke="#8b5cf6" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                  <Line type="monotone" dataKey="fieldK" name="Field K" stroke="#14b8a6" strokeWidth={1.5} dot={false} strokeDasharray="2 3" />
                </LineChart>
              </ResponsiveContainer>
            </DataCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="pH Levels by Field">
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={sensors.filter(s => s.type === 'soil_ph')} barSize={28}>
                  <XAxis dataKey="fieldName" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 14]} tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CT />} />
                  <ReferenceLine y={6.5} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'Optimal', fontSize: 9, fill: '#22c55e' }} />
                  <Bar dataKey="currentValue" name="pH" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Battery Health Status">
              <div className="space-y-2.5">
                {sensors.sort((a, b) => (a.batteryLevel || 0) - (b.batteryLevel || 0)).slice(0, 7).map(s => (
                  <div key={s._id} className="flex items-center gap-3">
                    <p className="text-xs font-bold text-[rgb(var(--c-text))] w-24 truncate">{s.name}</p>
                    <div className="flex-1">
                      <div className="flex justify-between text-[10px] mb-0.5">
                        <span className="text-[rgb(var(--c-muted))]">{s.fieldName}</span>
                        <span className={`font-bold ${getBatteryColor(s.batteryLevel)}`}>{s.batteryLevel}%</span>
                      </div>
                      <div className="w-full bg-[rgb(var(--c-border))] rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full transition-all ${getBatteryBg(s.batteryLevel)}`} style={{ width: `${s.batteryLevel}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* SENSORS LIST */}
      {tab === 'sensors' && (<>
        <FilterBar filters={[search, filterStatus, filterField, filterType]} onClear={() => { setSearch(''); setFilterStatus(''); setFilterField(''); setFilterType(''); }} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search sensors..." className="flex-1 min-w-44" />
          <Select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-36"><option value="">All Status</option>{SENSOR_STATUS.map(s => <option key={s} value={s}>{STATUS_ICONS[s]} {s.replace(/_/g, ' ')}</option>)}</Select>
          <Select value={filterField} onChange={e => setFilterField(e.target.value)} className="w-32"><option value="">All Fields</option>{FIELDS.map(f => <option key={f}>{f}</option>)}</Select>
          <Select value={filterType} onChange={e => setFilterType(e.target.value)} className="w-40"><option value="">All Types</option>{SENSOR_TYPES.map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {t.replace(/_/g, ' ')}</option>)}</Select>
        </FilterBar>

        <div className="mt-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
              {['Sensor', 'Type', 'Field / Zone', 'Current Value', 'Battery', 'Protocol', 'Status', 'Last Reading', 'Actions'].map(h => <th key={h} className="px-3 py-2.5 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase whitespace-nowrap">{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-[rgb(var(--c-border))]">
              {filtered.slice((page - 1) * 15, page * 15).map(s => (
                <tr key={s._id} className="hover:bg-[rgb(var(--c-bg))] transition cursor-pointer" onClick={() => { setSelected(s); setDetailOpen(true); }}>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{TYPE_ICONS[s.type] || '📡'}</span>
                      <div>
                        <p className="font-extrabold text-[rgb(var(--c-text))]">{s.name}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))] font-mono">{s._id.slice(-8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 capitalize text-[rgb(var(--c-muted))]">{s.type.replace(/_/g, ' ')}</td>
                  <td className="px-3 py-3"><p className="font-semibold text-[rgb(var(--c-text))]">{s.fieldName}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Zone {s.zone}</p></td>
                  <td className="px-3 py-3 font-extrabold text-green-600">{s.currentValue?.toFixed(1)} {TYPE_UNITS[s.type]}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-12 bg-[rgb(var(--c-border))] rounded-full h-1.5"><div className={`h-1.5 rounded-full ${getBatteryBg(s.batteryLevel)}`} style={{ width: `${s.batteryLevel}%` }} /></div>
                      <span className={`text-[10px] font-bold ${getBatteryColor(s.batteryLevel)}`}>{s.batteryLevel}%</span>
                    </div>
                  </td>
                  <td className="px-3 py-3"><Badge color="blue" size="xs">{s.protocol}</Badge></td>
                  <td className="px-3 py-3"><Badge color={STATUS_COLORS[s.status] || 'gray'} dot size="xs">{STATUS_ICONS[s.status]} {s.status.replace(/_/g, ' ')}</Badge></td>
                  <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{s.lastReading ? new Date(s.lastReading).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td className="px-3 py-3" onClick={e => e.stopPropagation()}>
                    <div className="flex gap-1">
                      <button onClick={() => { setSelected(s); setDetailOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5" /></button>
                      <button onClick={() => { setSelected(s); setForm({ ...s }); setEditOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5" /></button>
                      <button onClick={() => { setSelected(s); setCalibOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-purple-500 hover:bg-purple-50 transition"><Settings className="w-3.5 h-3.5" /></button>
                      <button onClick={() => { setSelected(s); setDeleteOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="p-8"><EmptyState icon="📡" title="No sensors found" message="Add your first IoT sensor to monitor field conditions." action={() => { setForm(DEFAULT_SENSOR); setCreateOpen(true); }} actionLabel="Add Sensor" /></div>}
          <div className="px-4 border-t border-[rgb(var(--c-border))]"><Pagination page={page} pages={Math.ceil(filtered.length / 15)} total={filtered.length} limit={15} onChange={setPage} /></div>
        </div>
      </>)}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <DataCard title="24-Hour Sensor Readings Heatmap">
            <div className="grid grid-cols-6 gap-2">
              {['Field X', 'Field M', 'Field Z', 'Field K', 'Field E', 'Field A'].map(field => (
                <div key={field} className="text-center">
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] mb-2">{field}</p>
                  <div className="grid grid-cols-3 gap-0.5">
                    {Array.from({ length: 12 }, (_, h) => {
                      const val = 30 + Math.random() * 50;
                      const color = val > 70 ? 'bg-red-400' : val > 55 ? 'bg-amber-400' : val > 40 ? 'bg-green-400' : 'bg-blue-300';
                      return <div key={h} className={`h-4 rounded-sm ${color} opacity-${70 + Math.floor(Math.random() * 30)}`} title={`${h * 2}:00 - ${val.toFixed(0)}%`} />;
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 mt-3 text-[10px] text-[rgb(var(--c-muted))]">
              <div className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-300 rounded-sm inline-block" /> Low</div>
              <div className="flex items-center gap-1"><span className="w-3 h-3 bg-green-400 rounded-sm inline-block" /> Optimal</div>
              <div className="flex items-center gap-1"><span className="w-3 h-3 bg-amber-400 rounded-sm inline-block" /> High</div>
              <div className="flex items-center gap-1"><span className="w-3 h-3 bg-red-400 rounded-sm inline-block" /> Critical</div>
            </div>
          </DataCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Sensor Uptime Rate (Last 30 Days)">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={sensors.slice(0, 6).map(s => ({ name: s.name.slice(0, 8), uptime: 75 + Math.random() * 25 }))} barSize={20}>
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v.toFixed(0)}%`} domain={[60, 100]} />
                  <Tooltip content={<CT />} />
                  <Bar dataKey="uptime" name="Uptime %" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Sensor Types Distribution">
              <div className="space-y-2">
                {SENSOR_TYPES.filter(t => sensors.some(s => s.type === t)).map(t => {
                  const count = sensors.filter(s => s.type === t).length;
                  return (
                    <div key={t} className="flex items-center gap-3">
                      <span className="text-base w-6 text-center shrink-0">{TYPE_ICONS[t]}</span>
                      <p className="text-xs font-semibold text-[rgb(var(--c-text))] flex-1 capitalize">{t.replace(/_/g, ' ')}</p>
                      <div className="w-24"><ProgressBar value={count} max={sensors.length} color="blue" height="h-1.5" /></div>
                      <span className="text-xs font-extrabold text-[rgb(var(--c-text))] w-4">{count}</span>
                    </div>
                  );
                })}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* ALERTS */}
      {tab === 'alerts' && (
        <div className="space-y-3">
          {sensors.filter(s => s.status !== 'online').map(s => (
            <div key={s._id} className={`flex items-center gap-4 p-4 rounded-2xl border ${s.status === 'error' || s.status === 'offline' ? 'border-red-200 bg-red-50 dark:bg-red-900/10' : 'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
              <span className="text-3xl">{STATUS_ICONS[s.status]}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{s.name}</p>
                  <Badge color={STATUS_COLORS[s.status]} size="xs">{s.status.replace(/_/g, ' ')}</Badge>
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))]">{s.fieldName} · Zone {s.zone} · {s.type.replace(/_/g, ' ')}</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">
                  {s.status === 'low_battery' && `Battery at ${s.batteryLevel}% — replace or recharge within 7 days`}
                  {s.status === 'offline' && 'Sensor not responding — check power and connectivity'}
                  {s.status === 'calibration_needed' && 'Drift detected — recalibration required for accuracy'}
                  {s.status === 'error' && 'Hardware error detected — sensor requires inspection'}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="xs" variant="secondary" onClick={() => { setSelected(s); setCalibOpen(true); }}>Calibrate</Button>
                <Button size="xs" onClick={() => { setSensors(p => p.map(x => x._id === s._id ? { ...x, status: 'online' } : x)); toast.success(`${s.name} status reset!`); }}>Reset</Button>
              </div>
            </div>
          ))}
          {sensors.filter(s => s.status !== 'online').length === 0 && (
            <div className="text-center py-12 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl">
              <p className="text-4xl">✅</p>
              <p className="text-lg font-extrabold text-green-600 mt-2">All sensors healthy!</p>
              <p className="text-sm text-[rgb(var(--c-muted))] mt-1">No alerts at this time</p>
            </div>
          )}
        </div>
      )}

      {/* IOT NETWORK TAB - v10 */}
      {tab === 'iot_network' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Connected Gateways','3 / 3','green'],['Network Coverage','92% of fields','teal'],['Data Throughput','1.2 MB/hr','blue'],['Avg Latency','420ms','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🔌 Gateway & Mesh Topology" headerRight={<Button size="xs" onClick={() => toast.success('Network scan started')}>Scan Network</Button>}>
              <div className="space-y-3">
                {[
                  { name:'Gateway-A (Field X)', ip:'192.168.1.101', protocol:'WiFi 5GHz', sensors:4, signal:94, uptime:'99.8%', status:'online' },
                  { name:'Gateway-B (Field M/K)', ip:'192.168.1.102', protocol:'LoRa 868MHz', sensors:3, signal:81, uptime:'98.2%', status:'online' },
                  { name:'Gateway-C (Farm Hub)', ip:'192.168.1.100', protocol:'4G LTE', sensors:1, signal:76, uptime:'97.4%', status:'online' },
                  { name:'Repeater-01 (Field E)', ip:'192.168.1.120', protocol:'Zigbee Mesh', sensors:0, signal:52, uptime:'94.1%', status:'degraded' },
                ].map(gw => (
                  <div key={gw.name} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${gw.status==='online'?'bg-green-500 animate-pulse':gw.status==='degraded'?'bg-amber-500':'bg-red-500'}`}/>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-xs">{gw.name}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{gw.ip} · {gw.protocol} · {gw.sensors} sensors · Uptime: {gw.uptime}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <ProgressBar value={gw.signal} max={100} color={gw.signal>80?'green':gw.signal>60?'amber':'red'} height="h-1.5" className="w-16 mb-1"/>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Signal: {gw.signal}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📡 Protocol Distribution & Stats">
              <div className="space-y-4">
                {[
                  { protocol:'WiFi (802.11ac)', count:4, bandwidth:'High', range:'100m', power:'High', color:'green' },
                  { protocol:'LoRa (868MHz)', count:2, bandwidth:'Low', range:'5km', power:'Low', color:'blue' },
                  { protocol:'Zigbee (2.4GHz)', count:1, bandwidth:'Med', range:'300m', power:'Low', color:'purple' },
                  { protocol:'4G/LTE', count:1, bandwidth:'Very High', range:'Unlimited', power:'High', color:'amber' },
                ].map(p => (
                  <div key={p.protocol} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <Badge color={p.color} size="xs">{p.count}</Badge>
                    <div className="flex-1">
                      <p className="text-xs font-bold">{p.protocol}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">BW: {p.bandwidth} · Range: {p.range} · Power: {p.power}</p>
                    </div>
                  </div>
                ))}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-xs">
                  <p className="font-bold mb-1">🔐 Network Security</p>
                  <p className="text-[rgb(var(--c-muted))]">WPA3 encryption · TLS 1.3 data transit · AES-256 at rest · Certificates valid until Dec 2024</p>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* DATA EXPORT TAB - v10 */}
      {tab === 'data_export' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📤 Sensor Data Export & API Access" message="Export raw sensor readings, time-series data, and aggregated reports in CSV, JSON, or PDF formats. Connect via REST API for real-time streaming." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Export Data">
              <div className="space-y-4">
                <FormField label="Select Sensors">
                  <Select><option value="">All Sensors</option>{mockSensors.map(s => <option key={s._id} value={s._id}>{s.name} — {s.fieldName}</option>)}</Select>
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="From Date"><Input type="date" defaultValue="2023-10-01"/></FormField>
                  <FormField label="To Date"><Input type="date" defaultValue="2023-10-31"/></FormField>
                </div>
                <FormField label="Data Interval">
                  <Select><option>Raw (every reading)</option><option>5-minute avg</option><option>Hourly avg</option><option>Daily avg</option></Select>
                </FormField>
                <FormField label="Export Format">
                  <div className="flex gap-2">
                    {['CSV','JSON','Excel','PDF Report'].map(f => (
                      <button key={f} onClick={() => toast.success(`Exporting as ${f}...`)} className="flex-1 p-2.5 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl text-xs font-bold hover:border-green-400 hover:text-green-600 transition">{f}</button>
                    ))}
                  </div>
                </FormField>
                <Button fullWidth onClick={() => toast.success('Export started — will be ready in ~30 seconds')}>Generate Export</Button>
              </div>
            </DataCard>
            <DataCard title="🔌 API Access">
              <div className="space-y-4">
                <div className="bg-gray-900 rounded-2xl p-4 font-mono text-xs text-green-400">
                  <p className="text-gray-500 mb-2"># REST API endpoint</p>
                  <p className="text-white">GET /api/sensors/readings</p>
                  <p className="text-gray-400 mt-2 text-[10px]">Authorization: Bearer YOUR_API_KEY</p>
                  <p className="text-gray-400 text-[10px]">X-Farm-ID: farm_abc123</p>
                  <p className="text-gray-500 mt-2 text-[10px]"># Query params</p>
                  <p className="text-yellow-400 text-[10px]">?from=2023-10-01&to=2023-10-31</p>
                  <p className="text-yellow-400 text-[10px]">&interval=hourly&fields=FX,FM</p>
                </div>
                <div className="space-y-2">
                  {[
                    { endpoint:'GET /api/sensors', desc:'List all sensors', method:'GET' },
                    { endpoint:'GET /api/sensors/:id/readings', desc:'Time-series data', method:'GET' },
                    { endpoint:'POST /api/sensors/:id/calibrate', desc:'Trigger calibration', method:'POST' },
                    { endpoint:'GET /api/sensors/aggregated', desc:'Field-level averages', method:'GET' },
                    { endpoint:'WS /ws/sensors/live', desc:'Real-time stream', method:'WS' },
                  ].map(ep => (
                    <div key={ep.endpoint} className="flex items-center gap-2 text-xs p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                      <Badge color={ep.method==='GET'?'blue':ep.method==='POST'?'green':'purple'} size="xs">{ep.method}</Badge>
                      <code className="font-mono text-[10px] flex-1">{ep.endpoint}</code>
                      <span className="text-[rgb(var(--c-muted))]">{ep.desc}</span>
                    </div>
                  ))}
                </div>
                <Button variant="secondary" size="sm" fullWidth onClick={() => toast.success('API docs opened')}>View Full API Documentation</Button>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* ANOMALY DETECTION TAB - v10 */}
      {tab === 'anomalies' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔬 AI Anomaly Detection Engine" message="Machine learning models continuously monitor sensor data patterns. Anomalies are flagged when readings deviate >2σ from rolling 30-day baseline." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Anomalies Detected','7 this week','red'],['Auto-Resolved','4','green'],['Pending Review','3','amber'],['False Positive Rate','4.2%','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🚨 Detected Anomalies — Last 7 Days">
            <div className="space-y-3">
              {[
                { sensor:'SM-FX-01 (Field X)', type:'Soil Moisture', anomaly:'Sudden drop: 68% → 24% in 2 hours', detected:'Oct 14, 09:22', severity:'critical', cause:'Irrigation pipe blockage suspected', status:'confirmed' },
                { sensor:'TMP-FM-01 (Field M)', type:'Soil Temp', anomaly:'Spike: 24.2°C → 41.8°C in 45 min', detected:'Oct 13, 14:55', severity:'high', cause:'Possible sensor malfunction or surface heat', status:'investigating' },
                { sensor:'PH-FZ-02 (Field Z)', type:'Soil pH', anomaly:'Gradual decline: 6.8 → 5.2 over 3 days', detected:'Oct 12, 08:00', severity:'medium', cause:'Heavy rainfall leaching. Lime application recommended.', status:'confirmed' },
                { sensor:'CO2-FA-01 (Field A)', type:'CO₂ Level', anomaly:'Elevated: 2,400 ppm baseline vs 1,800 typical', detected:'Oct 11, 06:30', severity:'medium', cause:'Adjacent field burning activity. Monitor duration.', status:'resolved' },
                { sensor:'LUX-FX-03 (Field X)', type:'Light Intensity', anomaly:'Zero reading during peak sun hours', detected:'Oct 10, 11:15', severity:'low', cause:'Sensor obstruction confirmed — cleaned', status:'resolved' },
              ].map(a => (
                <div key={a.sensor} className={`p-4 rounded-2xl border ${a.status==='resolved'?'border-green-200 bg-green-50/20 dark:bg-green-900/5':a.severity==='critical'?'border-red-200 bg-red-50/20 dark:bg-red-900/5':'border-amber-200 bg-amber-50/20 dark:bg-amber-900/5'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-xs">{a.sensor}</span>
                        <Badge color={a.severity==='critical'?'red':a.severity==='high'?'orange':a.severity==='medium'?'amber':'gray'} size="xs">{a.severity}</Badge>
                        <Badge color={a.status==='resolved'?'green':a.status==='confirmed'?'blue':'amber'} size="xs">{a.status}</Badge>
                      </div>
                      <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{a.type} · {a.detected}</p>
                    </div>
                    {a.status !== 'resolved' && <button onClick={() => toast.success(`Marked as resolved`)} className="text-[10px] text-green-600 font-bold hover:underline shrink-0">Resolve</button>}
                  </div>
                  <p className="text-xs font-bold text-[rgb(var(--c-text))] mb-1">📊 {a.anomaly}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">💡 Likely cause: {a.cause}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* DIGITAL TWIN TAB - v10 */}
      {tab === 'digital_twin' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌐 Farm Digital Twin" message="A real-time virtual model of your farm, synchronized with all IoT sensors. Simulate interventions before applying them physically." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Twin Sync Rate','Real-time (2s)','green'],['Fields Modeled','6 of 6','teal'],['Sensors Linked','24 active','blue'],['Simulation Runs','18 this month','purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌱 Field Twin Status" headerRight={<LiveBadge label="Synced" color="green"/>}>
              <div className="space-y-2">
                {[
                  { field:'Field X', crop:'Rice', health:88, moisture:62, temp:26.2, ph:6.8, synced:'2s ago', status:'optimal' },
                  { field:'Field M', crop:'Potato', health:72, moisture:38, temp:28.4, ph:6.4, synced:'2s ago', status:'needs_water' },
                  { field:'Field Z', crop:'Cabbage', health:91, moisture:71, temp:24.8, ph:7.1, synced:'3s ago', status:'optimal' },
                  { field:'Field K', crop:'Chilli', health:84, moisture:55, temp:27.1, ph:6.6, synced:'2s ago', status:'optimal' },
                  { field:'Field E', crop:'—', health:45, moisture:24, temp:32.1, ph:5.8, synced:'5s ago', status:'critical' },
                  { field:'Field A', crop:'Preparing', health:60, moisture:36, temp:29.5, ph:6.2, synced:'2s ago', status:'watch' },
                ].map(f => (
                  <div key={f.field} className={`flex items-center gap-3 p-3 rounded-xl border ${f.status==='critical'?'border-red-200 bg-red-50/20':f.status==='needs_water'?'border-amber-200 bg-amber-50/20':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${f.status==='optimal'?'bg-green-500':f.status==='critical'?'bg-red-500 animate-pulse':'bg-amber-500'}`}/>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5"><span className="font-extrabold text-xs">{f.field}</span>{f.crop !== '—' && <Badge color="green" size="xs">{f.crop}</Badge>}</div>
                      <div className="grid grid-cols-4 gap-2 mt-0.5 text-[9px] text-[rgb(var(--c-muted))]">
                        <span>💧{f.moisture}%</span><span>🌡{f.temp}°C</span><span>pH {f.ph}</span><span>❤{f.health}%</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{f.synced}</p>
                      <button onClick={() => toast.success(`Simulation mode: ${f.field}`)} className="text-[10px] text-blue-600 font-bold hover:underline">Simulate</button>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🧪 Intervention Simulator">
              <div className="space-y-4">
                <p className="text-xs text-[rgb(var(--c-muted))]">Test how field conditions will change with different interventions before applying them physically.</p>
                <FormField label="Select Field"><Select><option>Field E (Critical)</option><option>Field M (Needs Water)</option><option>Field X</option></Select></FormField>
                <FormField label="Intervention Type">
                  <Select><option>Irrigation (5,000 L)</option><option>Fertilizer Application</option><option>Pesticide Spray</option><option>Cover Crop Planting</option><option>Mulching</option></Select>
                </FormField>
                <FormField label="Simulate Timeframe"><Select><option>24 hours</option><option>3 days</option><option>7 days</option><option>30 days</option></Select></FormField>
                <Button fullWidth onClick={() => toast.success('🧪 Simulation running... Results in 3s')}>Run Simulation</Button>
                <div className="bg-[rgb(var(--c-bg))] rounded-2xl p-4 border border-[rgb(var(--c-border))]">
                  <p className="text-xs font-extrabold mb-3">📊 Last Simulation Result — Field E + Irrigation 5,000L:</p>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {[['Soil Moisture','24% → 58%','green','↑ +141%'],['Plant Stress','Critical → Low','green','↓ -82%'],['Estimated Cost','$28.40','blue','5,000L'],['Expected Benefit','$340 yield gain','green','+12x ROI']].map(([l,v,c,d]) => (
                      <div key={l} className="bg-[rgb(var(--c-surface))] rounded-xl p-2.5">
                        <p className="text-[9px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p>
                        <p className={`font-extrabold text-xs ${c==='green'?'text-green-600':c==='red'?'text-red-500':'text-blue-600'}`}>{v}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{d}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Register New Sensor" size="xl"><SensorForm onSave={handleCreate} label="Register Sensor" /></Modal>
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Sensor" subtitle={selected?.name} size="xl"><SensorForm onSave={handleEdit} label="Save Changes" /></Modal>

      <Modal isOpen={calibOpen} onClose={() => setCalibOpen(false)} title="Calibrate Sensor" subtitle={`${selected?.name} — ${selected?.type?.replace(/_/g, ' ')}`} size="md">
        <div className="space-y-4">
          <AlertBanner type="info" title="Calibration Process" message="Place the sensor in a known-value reference environment before calibrating. This process takes 2–3 minutes." />
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] text-[rgb(var(--c-muted))]">Current Reading</p><p className="text-2xl font-extrabold text-green-600">{selected?.currentValue?.toFixed(1)} {TYPE_UNITS[selected?.type] || ''}</p></div>
            <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] text-[rgb(var(--c-muted))]">Last Calibrated</p><p className="text-sm font-bold text-[rgb(var(--c-text))]">{selected?.lastCalibrated ? new Date(selected.lastCalibrated).toLocaleDateString() : 'Never'}</p></div>
          </div>
          <FormField label="Reference Value"><Input type="number" placeholder="Enter known reference value" /></FormField>
          <FormField label="Calibration Notes"><Input placeholder="e.g. Used distilled water reference at 25°C" /></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCalibOpen(false)}>Cancel</Button>
            <Button onClick={handleCalibrate} loading={saving} icon={<Settings className="w-4 h-4" />}>Run Calibration</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.name} subtitle={`${selected?.fieldName} · Zone ${selected?.zone}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status] || 'gray'} dot size="sm">{selected.status?.replace(/_/g, ' ')}</Badge>
              <Badge color="blue" size="sm">{selected.protocol}</Badge>
              <span className="text-2xl">{TYPE_ICONS[selected.type]}</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
              <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3"><p className="text-[10px] text-[rgb(var(--c-muted))]">Current Value</p><p className="text-3xl font-black text-green-600">{selected.currentValue?.toFixed(1)}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{TYPE_UNITS[selected.type]}</p></div>
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] text-[rgb(var(--c-muted))]">Battery</p><p className={`text-2xl font-extrabold ${getBatteryColor(selected.batteryLevel)}`}>{selected.batteryLevel}%</p></div>
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] text-[rgb(var(--c-muted))]">Alert Min</p><p className="text-2xl font-extrabold text-blue-600">{selected.alertMin || '—'}</p></div>
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] text-[rgb(var(--c-muted))]">Alert Max</p><p className="text-2xl font-extrabold text-red-600">{selected.alertMax || '—'}</p></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Type', selected.type?.replace(/_/g, ' ')], ['Protocol', selected.protocol], ['Zone', selected.zone], ['Coordinates', `${selected.lat || '—'}, ${selected.lng || '—'}`], ['Last Reading', selected.lastReading ? new Date(selected.lastReading).toLocaleString() : '—'], ['Calibration Offset', selected.calibrationOffset || 0]].map(([l, v]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))] capitalize">{v}</p></div>
              ))}
            </div>
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button onClick={() => { setDetailOpen(false); setForm({ ...selected }); setEditOpen(true); }} icon={<Edit className="w-4 h-4" />}>Edit</Button>
              <Button variant="secondary" onClick={() => { setDetailOpen(false); setCalibOpen(true); }} icon={<Settings className="w-4 h-4" />}>Calibrate</Button>
              <Button variant="danger" onClick={() => { setDetailOpen(false); setDeleteOpen(true); }} icon={<Trash2 className="w-4 h-4" />}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={() => { setSensors(p => p.filter(s => s._id !== selected?._id)); setDeleteOpen(false); toast.success('Sensor removed.'); }} title="Delete Sensor" message={`Delete "${selected?.name}"? All historical readings will be lost.`} icon="🗑" />
      {tab === 'calibration' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔧 Sensor Calibration Manager" message="Keep all sensors calibrated for accurate readings. Poorly calibrated sensors can lead to incorrect irrigation, fertilizer, and pest management decisions." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Due for Calibration','3 sensors','amber'],['Overdue','1 sensor','red'],['Last Calibrated (avg)','18 days ago','blue'],['Calibration Compliance','78%','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔧 Sensor Calibration Status">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Sensor','Type','Location','Last Cal.','Next Due','Drift','Method','Status','Action'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[8px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { sensor:'SM-FX-01', type:'Soil moisture', loc:'Field X', lastCal:'Oct 1', nextDue:'Nov 1', drift:'±1.8%', method:'Gravimetric', status:'ok' },
                    { sensor:'SM-FM-01', type:'Soil moisture', loc:'Field M', lastCal:'Sep 15', nextDue:'Oct 15', drift:'±3.2%', method:'Gravimetric', status:'overdue' },
                    { sensor:'TEMP-FX-01', type:'Soil temp', loc:'Field X', lastCal:'Oct 1', nextDue:'Jan 1', drift:'±0.2°C', method:'Reference sensor', status:'ok' },
                    { sensor:'EC-FX-01', type:'Soil EC', loc:'Field X', lastCal:'Sep 10', nextDue:'Oct 10', drift:'±4.1%', method:'KCl reference', status:'due' },
                    { sensor:'WX-MAIN', type:'Weather station', loc:'Farm center', lastCal:'Aug 1', nextDue:'Nov 1', drift:'±2.8%', method:'WMO standard', status:'due' },
                    { sensor:'FLOW-FX', type:'Flow meter', loc:'Field X irrigation', lastCal:'Oct 3', nextDue:'Jan 3', drift:'±0.8%', method:'Volumetric', status:'ok' },
                    { sensor:'PH-PROBE-01', type:'Soil pH', loc:'Lab + field use', lastCal:'Oct 10', nextDue:'Oct 17', drift:'±0.05 pH', method:'Buffer solution', status:'due' },
                  ].map(r => (
                    <tr key={r.sensor} className={`hover:bg-[rgb(var(--c-bg))] ${r.status === 'overdue' ? 'bg-red-50/20' : r.status === 'due' ? 'bg-amber-50/10' : ''}`}>
                      <td className="px-2 py-2.5 font-bold font-mono">{r.sensor}</td>
                      <td className="px-2 py-2.5">{r.type}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.loc}</td>
                      <td className="px-2 py-2.5">{r.lastCal}</td>
                      <td className={`px-2 py-2.5 font-bold ${r.status === 'overdue' ? 'text-red-500' : r.status === 'due' ? 'text-amber-500' : 'text-green-600'}`}>{r.nextDue}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.drift}</td>
                      <td className="px-2 py-2.5 text-[9px]">{r.method}</td>
                      <td className="px-2 py-2.5"><Badge color={r.status === 'ok' ? 'green' : r.status === 'due' ? 'amber' : 'red'} size="xs">{r.status}</Badge></td>
                      <td className="px-2 py-2.5">
                        {r.status !== 'ok' && <button onClick={() => toast?.success(`Cal task created: ${r.sensor}`)} className="text-[9px] font-bold text-blue-600 hover:underline">Schedule</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'network_map' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🗺️ Sensor Network Topology" message="Visualize how all sensors connect through LoRa, WiFi, and cellular networks to the central data hub." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Nodes','18','green'],['LoRa Devices','12','teal'],['WiFi Devices','4','blue'],['Gateway Uptime','99.8%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📡 Network Topology Overview">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-950 dark:to-slate-900 rounded-2xl p-6 relative overflow-hidden min-h-[280px]">
              {/* Central Hub */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/50">
                  <span className="text-2xl">🖥</span>
                </div>
                <p className="text-[8px] text-white text-center mt-1 font-bold">CLOUD HUB</p>
              </div>
              {/* Gateway */}
              <div className="absolute top-1/2 left-[25%] -translate-y-1/2">
                <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/50">
                  <span className="text-xl">📡</span>
                </div>
                <p className="text-[8px] text-white text-center mt-1 font-bold">LORA GW</p>
              </div>
              {/* WiFi Router */}
              <div className="absolute top-[25%] left-[65%]">
                <div className="w-12 h-12 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/50">
                  <span className="text-xl">📶</span>
                </div>
                <p className="text-[8px] text-white text-center mt-1 font-bold">WIFI AP</p>
              </div>
              {/* Field nodes scattered */}
              {[
                {label:'SM-FX-01',top:'12%',left:'12%',type:'lora',icon:'🌱'},
                {label:'SM-FM-01',top:'70%',left:'8%',type:'lora',icon:'🌱'},
                {label:'SM-FZ-01',top:'82%',left:'18%',type:'lora',icon:'🌱'},
                {label:'SM-FK-01',top:'30%',left:'4%',type:'lora',icon:'🌱'},
                {label:'WX-MAIN',top:'15%',left:'72%',type:'wifi',icon:'🌤'},
                {label:'IRRIG-FX',top:'60%',left:'75%',type:'wifi',icon:'💧'},
                {label:'CAM-FX',top:'78%',left:'62%',type:'wifi',icon:'📷'},
              ].map(n => (
                <div key={n.label} className="absolute" style={{top:n.top,left:n.left}}>
                  <div className={`w-9 h-9 ${n.type === 'lora' ? 'bg-green-600' : 'bg-teal-600'} rounded-lg flex items-center justify-center text-base shadow-md`}>
                    {n.icon}
                  </div>
                  <p className="text-[6px] text-white text-center font-mono mt-0.5">{n.label}</p>
                </div>
              ))}
              <div className="absolute bottom-3 right-3 flex gap-2">
                {[['bg-green-500','LoRa'],['bg-teal-500','WiFi'],['bg-purple-500','Gateway'],['bg-blue-500','Cloud']].map(([c,l]) => (
                  <div key={l} className="flex items-center gap-1"><div className={`w-2 h-2 ${c} rounded-full`}/><span className="text-[7px] text-white">{l}</span></div>
                ))}
              </div>
            </div>
          </DataCard>
        </div>
      )}


    </div>
  );
}

const mockSensors = [
  { _id: 's1', name: 'SM-FX-01', type: 'soil_moisture', fieldName: 'Field X', zone: 'A', protocol: 'WiFi', batteryLevel: 85, currentValue: 62.4, alertMin: '35', alertMax: '80', status: 'online', lastReading: new Date(Date.now() - 300000).toISOString(), lastCalibrated: '2023-08-15', lat: '7.3775', lng: '3.9470', calibrationOffset: 0, notes: 'Main rice field sensor' },
  { _id: 's2', name: 'SM-FM-01', type: 'soil_moisture', fieldName: 'Field M', zone: 'B', protocol: 'LoRa', batteryLevel: 22, currentValue: 45.1, alertMin: '35', alertMax: '80', status: 'low_battery', lastReading: new Date(Date.now() - 600000).toISOString(), lastCalibrated: '2023-09-01', lat: '7.3800', lng: '3.9480', calibrationOffset: 0, notes: '' },
  { _id: 's3', name: 'TMP-FZ-01', type: 'soil_temperature', fieldName: 'Field Z', zone: 'A', protocol: 'WiFi', batteryLevel: 91, currentValue: 24.8, alertMin: '15', alertMax: '35', status: 'online', lastReading: new Date(Date.now() - 180000).toISOString(), lastCalibrated: '2023-09-10', lat: '7.3760', lng: '3.9455', calibrationOffset: 0, notes: '' },
  { _id: 's4', name: 'PH-FK-01', type: 'soil_ph', fieldName: 'Field K', zone: 'A', protocol: 'Zigbee', batteryLevel: 78, currentValue: 6.8, alertMin: '5.5', alertMax: '7.5', status: 'online', lastReading: new Date(Date.now() - 900000).toISOString(), lastCalibrated: '2023-08-20', lat: '7.3790', lng: '3.9460', calibrationOffset: 0.1, notes: '' },
  { _id: 's5', name: 'HUM-FA-01', type: 'humidity', fieldName: 'Field A', zone: 'A', protocol: 'WiFi', batteryLevel: 65, currentValue: 71.2, alertMin: '40', alertMax: '90', status: 'online', lastReading: new Date(Date.now() - 240000).toISOString(), lastCalibrated: '2023-07-30', lat: '7.3770', lng: '3.9490', calibrationOffset: 0, notes: '' },
  { _id: 's6', name: 'RAIN-00-01', type: 'rainfall', fieldName: 'Field X', zone: 'Main', protocol: 'WiFi', batteryLevel: 95, currentValue: 0, alertMin: '0', alertMax: '50', status: 'online', lastReading: new Date(Date.now() - 3600000).toISOString(), lastCalibrated: '2023-09-15', lat: '7.3780', lng: '3.9465', calibrationOffset: 0, notes: 'Farm weather station' },
  { _id: 's7', name: 'NPK-FE-01', type: 'npk', fieldName: 'Field E', zone: 'B', protocol: 'LoRa', batteryLevel: 44, currentValue: 82.5, alertMin: '50', alertMax: '150', status: 'calibration_needed', lastReading: new Date(Date.now() - 7200000).toISOString(), lastCalibrated: '2023-06-01', lat: '7.3765', lng: '3.9475', calibrationOffset: 2.5, notes: 'Requires recalibration' },
  { _id: 's8', name: 'TMP-FM-02', type: 'air_temperature', fieldName: 'Field M', zone: 'C', protocol: '4G', batteryLevel: 12, currentValue: 31.4, alertMin: '15', alertMax: '38', status: 'offline', lastReading: new Date(Date.now() - 86400000).toISOString(), lastCalibrated: '2023-09-05', lat: '7.3805', lng: '3.9485', calibrationOffset: 0, notes: 'Check power supply' },
];

const mockReadings = Array.from({ length: 24 }, (_, h) => ({
  time: `${String(h).padStart(2, '0')}:00`,
  type: h % 2 === 0 ? 'soil_moisture' : 'soil_temperature',
  fieldX: h % 2 === 0 ? (55 + Math.sin(h / 4) * 10 + Math.random() * 3) : (22 + Math.sin(h / 6) * 4 + Math.random() * 1),
  fieldM: h % 2 === 0 ? (42 + Math.sin(h / 4 + 1) * 8 + Math.random() * 3) : (21 + Math.sin(h / 6 + 0.5) * 3 + Math.random() * 1),
  fieldZ: h % 2 === 0 ? (68 + Math.sin(h / 3) * 5 + Math.random() * 2) : null,
  fieldK: h % 2 !== 0 ? (23 + Math.sin(h / 5) * 4 + Math.random() * 1) : null,
}));
