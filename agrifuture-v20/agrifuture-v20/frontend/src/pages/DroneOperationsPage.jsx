import { useState, useEffect, useRef } from 'react';
import { Plus, Play, CheckCircle, XCircle, Eye, Edit, Trash2, Navigation, Wind, Battery, Camera, Map, BarChart2, AlertTriangle, Clock, Zap, Radio, Settings, Download, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend, LineChart, Line, ComposedChart } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, Timeline, FilterBar, SearchInput, RatingStars } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const OP_TYPES = ['aerial_survey','crop_spraying','ndvi_mapping','irrigation_check','pest_scouting','seeding','thermal_imaging','livestock_monitoring'];
const OP_ICONS = { aerial_survey:'🛰️', crop_spraying:'💧', ndvi_mapping:'🌿', irrigation_check:'💦', pest_scouting:'🐛', seeding:'🌱', thermal_imaging:'🌡️', livestock_monitoring:'🐄' };
const STATUS_COLORS = { planned:'blue', pre_flight:'purple', in_flight:'green', completed:'teal', aborted:'red', maintenance:'amber' };
const DRONES = ['DJI Agras T40','DJI Phantom 4 Multispectral','DJI Matrice 350 RTK','Parrot Bluegrass Fields','senseFly eBee X','AgEagle RX-60'];
const FIELDS = ['Field X','Field Z','Field M','Field K','Field E','Field A','Field B'];
const CHEMICALS = ['Imidacloprid 200SL','Mancozeb 80WP','Chlorpyrifos 48EC','Glyphosate 41%','Urea Foliar (46-0-0)','Emamectin Benzoate'];

const DEFAULT_OP = { droneId:'DRN-001', droneName:'DJI Agras T40', droneModel:'DJI Agras T40', operationType:'aerial_survey', fieldName:'Field X', status:'planned', scheduledDate:'', scheduledTime:'08:00', altitude:30, speed:8, pilotName:'', notes:'' };

const mockOps = [
  { _id:'d1', droneId:'DRN-001', droneName:'Agras T40 Alpha', droneModel:'DJI Agras T40', operationType:'crop_spraying', fieldName:'Field X', fieldArea:4.2, status:'completed', scheduledDate:'2023-10-08', scheduledTime:'07:00', startTime:'2023-10-08T07:05:00Z', endTime:'2023-10-08T08:42:00Z', flightDuration:97, flightDistance:18.4, altitude:2.5, speed:6, coverage:100, batteryStart:98, batteryEnd:12, chemicalUsed:'Imidacloprid 200SL', chemicalVolume:12.6, areaSprayed:4.2, pilotName:'James Okafor', windSpeed:2.4, windDirection:'NE', temperature:28, humidity:65, findings:'Complete coverage achieved. Minor obstacle avoidance near north fence.', recommendations:['Re-spray north fence boundary manually','Monitor aphid population in 5 days'] },
  { _id:'d2', droneId:'DRN-002', droneName:'Phantom 4 Survey', droneModel:'DJI Phantom 4 Multispectral', operationType:'ndvi_mapping', fieldName:'Field Z', fieldArea:3.1, status:'completed', scheduledDate:'2023-10-05', scheduledTime:'09:00', flightDuration:45, coverage:100, batteryStart:100, batteryEnd:38, imagesCapture:284, gsdResolution:5.2, ndviMin:0.28, ndviMax:0.84, ndviAvg:0.62, pilotName:'Sarah Adeyemi', findings:'Two stress patches detected in SW quadrant. NDVI avg 0.62 — good crop health overall.', recommendations:['Investigate SW stress zone — possible N deficiency','Consider extra fertilizer on SW section'] },
  { _id:'d3', droneId:'DRN-001', droneName:'Agras T40 Alpha', droneModel:'DJI Agras T40', operationType:'crop_spraying', fieldName:'Field M', fieldArea:2.8, status:'in_flight', scheduledDate:'2023-10-10', scheduledTime:'07:30', batteryStart:100, pilotName:'James Okafor', windSpeed:3.1, windDirection:'SW', temperature:26 },
  { _id:'d4', droneId:'DRN-002', droneName:'Phantom 4 Survey', droneModel:'DJI Phantom 4 Multispectral', operationType:'thermal_imaging', fieldName:'Field K', fieldArea:1.9, status:'planned', scheduledDate:'2023-10-12', scheduledTime:'06:30', altitude:80, pilotName:'Sarah Adeyemi' },
  { _id:'d5', droneId:'DRN-001', droneName:'Agras T40 Alpha', droneModel:'DJI Agras T40', operationType:'pest_scouting', fieldName:'Field E', fieldArea:5.5, status:'planned', scheduledDate:'2023-10-15', scheduledTime:'08:00', altitude:15, pilotName:'James Okafor' },
  { _id:'d6', droneId:'DRN-003', droneName:'AgEagle Mapping', droneModel:'AgEagle RX-60', operationType:'aerial_survey', fieldName:'Field A', fieldArea:8.2, status:'aborted', scheduledDate:'2023-10-03', scheduledTime:'07:00', batteryStart:100, batteryEnd:78, flightDuration:12, pilotName:'James Okafor', findings:'Aborted due to sudden high winds (>10 m/s). Rescheduled.', windSpeed:11.2 },
];

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p => <p key={p.name} style={{ color: p.color || p.stroke }}>{p.name}: <strong>{p.value}</strong></p>)}</div>;
};

export default function DroneOperationsPage() {
  const [ops, setOps] = useState(mockOps);
  const [tab, setTab] = useState('fleet');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_OP);
  const [saving, setSaving] = useState(false);
  const [detailTab, setDetailTab] = useState('overview');
  const [liveProgress, setLiveProgress] = useState(62);
  const liveRef = useRef(null);
  const { toast } = useToast();

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // Simulate live progress for in-flight drone
  useEffect(() => {
    liveRef.current = setInterval(() => {
      setLiveProgress(p => p >= 99 ? 99 : p + Math.random() * 0.3);
    }, 2000);
    return () => clearInterval(liveRef.current);
  }, []);

  const filtered = ops.filter(o => {
    if (filterStatus && o.status !== filterStatus) return false;
    if (filterType && o.operationType !== filterType) return false;
    if (search && !o.droneName?.toLowerCase().includes(search.toLowerCase()) && !o.fieldName?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleCreate = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    const newOp = { ...form, _id: Date.now().toString() };
    setOps(p => [newOp, ...p]);
    setCreateOpen(false);
    setForm(DEFAULT_OP);
    toast.success('Drone operation scheduled!');
    setSaving(false);
  };

  const handleEdit = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    setOps(p => p.map(o => o._id === selected._id ? { ...o, ...form } : o));
    setEditOpen(false);
    toast.success('Operation updated!');
    setSaving(false);
  };

  const handleDelete = async () => {
    await new Promise(r => setTimeout(r, 400));
    setOps(p => p.filter(o => o._id !== selected._id));
    setDeleteOpen(false);
    toast.success('Operation deleted');
  };

  const handleLaunch = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setOps(p => p.map(o => o._id === selected._id ? { ...o, status: 'in_flight', startTime: new Date().toISOString(), batteryStart: 100 } : o));
    setLaunchOpen(false);
    setLiveProgress(0);
    toast.success('🚁 Drone launched! Flight in progress...');
    setSaving(false);
  };

  const handleComplete = (op) => {
    setOps(p => p.map(o => o._id === op._id ? { ...o, status: 'completed', endTime: new Date().toISOString(), coverage: 100, flightDuration: Math.floor(Math.random() * 60) + 30 } : o));
    toast.success('✅ Operation completed successfully!');
  };

  const openDetail = (op) => { setSelected(op); setDetailTab('overview'); setDetailOpen(true); };
  const openEdit = (op) => { setSelected(op); setForm({ ...op }); setEditOpen(true); };
  const openLaunch = (op) => { setSelected(op); setLaunchOpen(true); };

  const stats = {
    total: ops.length,
    completed: ops.filter(o => o.status === 'completed').length,
    inFlight: ops.filter(o => o.status === 'in_flight').length,
    planned: ops.filter(o => o.status === 'planned').length,
    totalHours: ops.filter(o => o.flightDuration).reduce((s, o) => s + o.flightDuration, 0) / 60,
    totalArea: ops.filter(o => o.areaSprayed).reduce((s, o) => s + (o.areaSprayed || 0), 0),
  };

  const opTypeData = OP_TYPES.map(t => ({ type: t.replace('_', ' '), count: ops.filter(o => o.operationType === t).length })).filter(x => x.count > 0);
  const monthlyData = [
    { month: 'Jul', flights: 4, area: 18.2 }, { month: 'Aug', flights: 6, area: 22.4 },
    { month: 'Sep', flights: 5, area: 19.8 }, { month: 'Oct', flights: 8, area: 31.6 },
  ];

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'];

  const OperationForm = ({ onSave, label }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Drone ID" required><Input value={form.droneId} onChange={e => setF('droneId', e.target.value)} placeholder="DRN-001"/></FormField>
        <FormField label="Drone Name"><Input value={form.droneName} onChange={e => setF('droneName', e.target.value)} placeholder="e.g. Agras T40 Alpha"/></FormField>
        <FormField label="Drone Model"><Select value={form.droneModel} onChange={e => setF('droneModel', e.target.value)}>{DRONES.map(d => <option key={d}>{d}</option>)}</Select></FormField>
        <FormField label="Operation Type" required><Select value={form.operationType} onChange={e => setF('operationType', e.target.value)}>{OP_TYPES.map(t => <option key={t} value={t}>{OP_ICONS[t]} {t.replace(/_/g, ' ')}</option>)}</Select></FormField>
        <FormField label="Target Field" required><Select value={form.fieldName} onChange={e => setF('fieldName', e.target.value)}>{FIELDS.map(f => <option key={f}>{f}</option>)}</Select></FormField>
        <FormField label="Field Area (ha)"><Input type="number" value={form.fieldArea || ''} onChange={e => setF('fieldArea', e.target.value)} min="0" step="0.1" suffix="ha"/></FormField>
        <FormField label="Scheduled Date" required><Input type="date" value={form.scheduledDate} onChange={e => setF('scheduledDate', e.target.value)}/></FormField>
        <FormField label="Scheduled Time"><Input type="time" value={form.scheduledTime} onChange={e => setF('scheduledTime', e.target.value)}/></FormField>
        <FormField label="Altitude (m)"><Input type="number" value={form.altitude} onChange={e => setF('altitude', e.target.value)} min="2" max="400" suffix="m"/></FormField>
        <FormField label="Speed (m/s)"><Input type="number" value={form.speed} onChange={e => setF('speed', e.target.value)} min="1" max="15" suffix="m/s"/></FormField>
        <FormField label="Pilot Name"><Input value={form.pilotName} onChange={e => setF('pilotName', e.target.value)} placeholder="e.g. James Okafor"/></FormField>
        <FormField label="Status"><Select value={form.status} onChange={e => setF('status', e.target.value)}>{['planned','pre_flight','in_flight','completed','aborted','maintenance'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</Select></FormField>
      </div>
      {(form.operationType === 'crop_spraying' || form.operationType === 'seeding') && (
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Chemical/Product"><Select value={form.chemicalUsed || ''} onChange={e => setF('chemicalUsed', e.target.value)}><option value="">Select...</option>{CHEMICALS.map(c => <option key={c}>{c}</option>)}</Select></FormField>
          <FormField label="Volume (L)"><Input type="number" value={form.chemicalVolume || ''} onChange={e => setF('chemicalVolume', e.target.value)} min="0" step="0.1" suffix="L"/></FormField>
        </div>
      )}
      <FormField label="Notes"><Textarea value={form.notes || ''} onChange={e => setF('notes', e.target.value)} rows={2} maxLength={400}/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</Button>
        <Button onClick={onSave} loading={saving} icon={<Navigation className="w-4 h-4"/>}>{label}</Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Drone Operations"
        subtitle="v17.0 · Diamond — Autonomous aerial management, NDVI mapping & precision spraying"
        badge={{ label: 'v9', color: 'purple' }}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon={<Download className="w-4 h-4"/>} onClick={() => toast.success('Exporting flight logs...')}>Export</Button>
            <Button icon={<Plus className="w-4 h-4"/>} onClick={() => { setForm(DEFAULT_OP); setCreateOpen(true); }}>Schedule Flight</Button>
          </div>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {[
          ['Total Ops', ops.length, 'blue'],
          ['Completed', stats.completed, 'green'],
          ['In Flight', stats.inFlight, 'purple'],
          ['Scheduled', stats.planned, 'teal'],
          ['Flight Hours', `${stats.totalHours.toFixed(1)}h`, 'amber'],
          ['Area Covered', `${stats.totalArea.toFixed(1)} ha`, 'green'],
        ].map(([l, v, c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
      </div>

      {/* Live Alert for In-Flight */}
      {ops.some(o => o.status === 'in_flight') && (
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Radio className="w-4 h-4 animate-pulse"/>
              </div>
              <div>
                <p className="font-extrabold text-sm">🚁 DRONE IN FLIGHT — Field M · Agras T40 Alpha</p>
                <p className="text-green-100 text-xs">Crop spraying operation · Est. completion: 42 min · Pilot: James Okafor</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black">{Math.round(liveProgress)}%</p>
              <p className="text-green-200 text-xs">coverage</p>
            </div>
          </div>
          <ProgressBar value={liveProgress} max={100} color="green" height="h-2" animated/>
          <div className="flex gap-4 mt-2 text-xs text-green-100">
            <span>🌡️ 26°C</span><span>💨 3.1 m/s SW</span><span>🔋 {Math.max(15, 100 - Math.round(liveProgress * 0.85))}% battery</span><span>⚡ 6 m/s speed</span>
          </div>
        </div>
      )}

      <Tabs
        tabs={[
          { value: 'fleet', label: 'Operations', count: filtered.length },
          { value: 'live', label: '🔴 Live Tracking' },
          { value: 'analytics', label: 'Analytics' },
          { value: 'mission', label: '🗺️ Mission Planner' },
          { value: 'maintenance', label: '🔧 Maintenance' },
          { value: 'library', label: '📚 Mission Library' },
          { value: 'ndvi', label: '🛰️ NDVI Analysis' },
          { value: 'payload', label: '💊 Payload Manager' },
        ]}
        active={tab} onChange={setTab} variant="underline"
      />

      {/* FILTER BAR */}
      {tab === 'fleet' && (
        <div className="flex flex-wrap gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search drone, field..."/>
          <Select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-40">
            <option value="">All Statuses</option>
            {['planned','pre_flight','in_flight','completed','aborted','maintenance'].map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
          </Select>
          <Select value={filterType} onChange={e => setFilterType(e.target.value)} className="w-48">
            <option value="">All Types</option>
            {OP_TYPES.map(t => <option key={t} value={t}>{OP_ICONS[t]} {t.replace(/_/g,' ')}</option>)}
          </Select>
          {(filterStatus || filterType || search) && <Button variant="ghost" size="sm" onClick={() => { setFilterStatus(''); setFilterType(''); setSearch(''); }}>Clear</Button>}
        </div>
      )}

      {/* FLEET / OPERATIONS LIST */}
      {tab === 'fleet' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map(op => (
            <div key={op._id} className={`bg-[rgb(var(--c-surface))] border rounded-2xl p-5 hover:shadow-lg transition group ${op.status === 'in_flight' ? 'border-green-300 ring-1 ring-green-200' : 'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{OP_ICONS[op.operationType]}</span>
                  <div>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{op.droneName}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{op.operationType.replace(/_/g,' ')} · {op.fieldName}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">📅 {op.scheduledDate} at {op.scheduledTime}</p>
                  </div>
                </div>
                <Badge color={STATUS_COLORS[op.status] || 'gray'} dot pulse={op.status === 'in_flight'} size="sm">{op.status.replace('_', ' ')}</Badge>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-4 gap-2 mb-3 text-[9px]">
                {[
                  ['⬆️', `${op.altitude || 30}m`, 'Alt'],
                  ['⚡', `${op.speed || 8}m/s`, 'Speed'],
                  ['🌐', `${op.fieldArea || '—'} ha`, 'Area'],
                  ['🔋', `${op.batteryStart || '—'}%`, 'Battery'],
                ].map(([ic, val, lbl]) => (
                  <div key={lbl} className="text-center bg-[rgb(var(--c-bg))] rounded-xl p-1.5">
                    <p>{ic}</p>
                    <p className="font-extrabold text-[10px] text-[rgb(var(--c-text))]">{val}</p>
                    <p className="text-[rgb(var(--c-muted))]">{lbl}</p>
                  </div>
                ))}
              </div>

              {/* In-flight progress */}
              {op.status === 'in_flight' && (
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1"><span className="text-green-600 font-bold">In Progress</span><span className="font-bold">{Math.round(liveProgress)}%</span></div>
                  <ProgressBar value={liveProgress} max={100} color="green" height="h-2" animated/>
                </div>
              )}

              {/* Results summary for completed */}
              {op.status === 'completed' && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {op.flightDuration && <span className="text-[10px] font-bold bg-teal-50 dark:bg-teal-900/20 text-teal-700 px-2 py-0.5 rounded-full">⏱ {op.flightDuration} min</span>}
                  {op.areaSprayed && <span className="text-[10px] font-bold bg-blue-50 dark:bg-blue-900/20 text-blue-700 px-2 py-0.5 rounded-full">💧 {op.areaSprayed} ha sprayed</span>}
                  {op.ndviAvg && <span className="text-[10px] font-bold bg-green-50 dark:bg-green-900/20 text-green-700 px-2 py-0.5 rounded-full">🌿 NDVI {op.ndviAvg}</span>}
                  {op.imagesCapture && <span className="text-[10px] font-bold bg-purple-50 dark:bg-purple-900/20 text-purple-700 px-2 py-0.5 rounded-full">📸 {op.imagesCapture} images</span>}
                </div>
              )}

              <div className="flex items-center justify-between">
                <p className="text-[10px] text-[rgb(var(--c-muted))]">👤 {op.pilotName || 'Unassigned'}</p>
                <div className="flex gap-1">
                  {op.status === 'planned' && <Button size="xs" onClick={() => openLaunch(op)} icon={<Play className="w-3 h-3"/>}>Launch</Button>}
                  {op.status === 'in_flight' && <Button size="xs" variant="secondary" onClick={() => handleComplete(op)} icon={<CheckCircle className="w-3 h-3"/>}>Complete</Button>}
                  <button onClick={() => openDetail(op)} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
                  <button onClick={() => openEdit(op)} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5"/></button>
                  <button onClick={() => { setSelected(op); setDeleteOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="col-span-2"><EmptyState icon="🚁" title="No drone operations" message="Schedule your first drone flight for surveying or spraying." action={() => setCreateOpen(true)} actionLabel="Schedule Flight"/></div>}
        </div>
      )}

      {/* LIVE TRACKING */}
      {tab === 'live' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Live Map Simulation */}
            <div className="lg:col-span-2">
              <DataCard title="🗺️ Live Flight Map — Field M" headerRight={<Badge color="green" dot pulse>LIVE</Badge>}>
                <div className="relative bg-gradient-to-br from-green-800 via-green-700 to-emerald-600 rounded-xl overflow-hidden" style={{ height: 320 }}>
                  {/* Field grid */}
                  <div className="absolute inset-0 grid grid-cols-8 grid-rows-6 gap-px p-2 opacity-30">
                    {Array.from({ length: 48 }).map((_, i) => <div key={i} className="border border-green-400/40 rounded-sm"/>)}
                  </div>
                  {/* Flight path dots */}
                  {[
                    { left: '15%', top: '20%' }, { left: '35%', top: '20%' }, { left: '55%', top: '20%' },
                    { left: '55%', top: '40%' }, { left: '35%', top: '40%' }, { left: '15%', top: '40%' },
                    { left: '15%', top: '60%' }, { left: '35%', top: '60%' },
                  ].map((pos, i) => (
                    <div key={i} className="absolute w-1.5 h-1.5 bg-white/60 rounded-full" style={pos}/>
                  ))}
                  {/* Spray coverage - done rows */}
                  <div className="absolute bg-blue-400/30 rounded border border-blue-300/40" style={{ left: '8%', top: '12%', width: '55%', height: '38%' }}/>
                  {/* Current drone position */}
                  <div className="absolute transition-all duration-1000" style={{ left: `${15 + liveProgress * 0.25}%`, top: `${55 + Math.sin(liveProgress * 0.1) * 5}%` }}>
                    <div className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center ring-2 ring-green-400 ring-offset-2">
                      <span className="text-base">🚁</span>
                    </div>
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {Math.round(liveProgress)}% coverage
                    </div>
                  </div>
                  {/* Labels */}
                  <div className="absolute bottom-2 left-2 text-white/80 text-[9px] font-bold">Field M — 2.8 ha</div>
                  <div className="absolute bottom-2 right-2">
                    <div className="flex items-center gap-1.5 text-[9px]">
                      <div className="w-3 h-3 bg-blue-400/60 border border-blue-300 rounded-sm"/>
                      <span className="text-white/80">Sprayed</span>
                      <div className="w-3 h-3 bg-transparent border border-green-300/60 rounded-sm ml-1"/>
                      <span className="text-white/80">Remaining</span>
                    </div>
                  </div>
                </div>
              </DataCard>
            </div>
            {/* Live Telemetry */}
            <DataCard title="📡 Live Telemetry">
              <div className="space-y-3">
                {[
                  { label: 'Altitude', value: '2.5 m', icon: '⬆️', color: 'blue' },
                  { label: 'Speed', value: '6.0 m/s', icon: '⚡', color: 'green' },
                  { label: 'Coverage', value: `${Math.round(liveProgress)}%`, icon: '🌐', color: 'purple' },
                  { label: 'Battery', value: `${Math.max(15, 100 - Math.round(liveProgress * 0.85))}%`, icon: '🔋', color: liveProgress > 80 ? 'red' : 'green' },
                  { label: 'Wind Speed', value: '3.1 m/s SW', icon: '💨', color: 'teal' },
                  { label: 'Temperature', value: '26°C', icon: '🌡️', color: 'amber' },
                  { label: 'Signal', value: '98% Strong', icon: '📶', color: 'green' },
                  { label: 'Est. Time Left', value: '42 min', icon: '⏱', color: 'blue' },
                ].map(t => (
                  <div key={t.label} className="flex items-center justify-between p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{t.icon}</span>
                      <span className="text-xs text-[rgb(var(--c-muted))]">{t.label}</span>
                    </div>
                    <span className={`text-xs font-extrabold text-${t.color}-600`}>{t.value}</span>
                  </div>
                ))}
                <Button size="sm" variant="danger" fullWidth onClick={() => toast.error('Emergency return triggered! Drone returning to home.')}>🚨 Emergency Return</Button>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Monthly Flight Activity">
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={monthlyData}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                  <YAxis yAxisId="left" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                  <Tooltip content={CT}/>
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }}/>
                  <Bar yAxisId="left" dataKey="flights" name="Flights" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={18}/>
                  <Line yAxisId="right" type="monotone" dataKey="area" name="Area (ha)" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }}/>
                </ComposedChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Operations by Type">
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="60%" height={180}>
                  <PieChart>
                    <Pie data={opTypeData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="count" paddingAngle={2}>
                      {opTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                    </Pie>
                    <Tooltip/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {opTypeData.map((d, i) => (
                    <div key={d.type} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }}/>
                      <span className="text-[rgb(var(--c-muted))] capitalize truncate">{d.type}</span>
                      <span className="font-extrabold text-[rgb(var(--c-text))] ml-auto">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Avg Flight Duration', value: `${Math.round(ops.filter(o => o.flightDuration).reduce((s, o) => s + o.flightDuration, 0) / Math.max(1, ops.filter(o => o.flightDuration).length))} min`, icon: '⏱' },
              { label: 'Success Rate', value: `${Math.round((stats.completed / Math.max(1, ops.filter(o => o.status !== 'planned').length)) * 100)}%`, icon: '✅' },
              { label: 'Avg NDVI Score', value: '0.67', icon: '🌿' },
              { label: 'Cost per Hectare', value: '$12.40', icon: '💰' },
            ].map(s => (
              <div key={s.label} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 text-center">
                <p className="text-3xl mb-1">{s.icon}</p>
                <p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{s.value}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))] uppercase font-bold mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MISSION PLANNER */}
      {tab === 'mission' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="Mission Planner" message="Design automated flight paths, spray patterns, and survey grids for your fields. Upload KML/GeoJSON for precise boundaries." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <DataCard title="🗺️ Flight Path Designer">
                <div className="relative bg-gradient-to-br from-slate-700 to-slate-900 rounded-xl overflow-hidden" style={{ height: 340 }}>
                  {/* Grid overlay */}
                  <div className="absolute inset-0 grid grid-cols-10 grid-rows-8 gap-px p-3 opacity-20">
                    {Array.from({ length: 80 }).map((_, i) => <div key={i} className="border border-slate-400"/>)}
                  </div>
                  {/* Field boundary */}
                  <div className="absolute bg-green-500/10 border-2 border-green-400 rounded-lg" style={{ left: '10%', top: '15%', width: '65%', height: '70%' }}>
                    <span className="absolute top-1 left-2 text-[9px] text-green-300 font-bold">Field X — 4.2 ha</span>
                  </div>
                  {/* Waypoints */}
                  {[
                    { x: '12%', y: '22%', n: 1 }, { x: '30%', y: '22%', n: 2 }, { x: '48%', y: '22%', n: 3 }, { x: '66%', y: '22%', n: 4 },
                    { x: '66%', y: '42%', n: 5 }, { x: '48%', y: '42%', n: 6 }, { x: '30%', y: '42%', n: 7 }, { x: '12%', y: '42%', n: 8 },
                    { x: '12%', y: '62%', n: 9 }, { x: '30%', y: '62%', n: 10 }, { x: '48%', y: '62%', n: 11 }, { x: '66%', y: '62%', n: 12 },
                  ].map(wp => (
                    <div key={wp.n} className="absolute w-4 h-4 bg-blue-500 border-2 border-white rounded-full flex items-center justify-center cursor-pointer hover:scale-125 transition" style={{ left: wp.x, top: wp.y, transform: 'translate(-50%,-50%)' }}>
                      <span className="text-[7px] font-black text-white">{wp.n}</span>
                    </div>
                  ))}
                  {/* Labels */}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <div className="flex items-center gap-1 text-[9px] text-white/70"><div className="w-2 h-2 bg-blue-500 rounded-full"/><span>Waypoint</span></div>
                    <div className="flex items-center gap-1 text-[9px] text-white/70"><div className="w-2 h-2 bg-green-400 rounded-sm"/><span>Field boundary</span></div>
                  </div>
                  <div className="absolute bottom-2 left-2 text-[9px] text-white/50">Click waypoints to edit · Drag to reorder · Double-click to remove</div>
                </div>
              </DataCard>
            </div>
            <DataCard title="⚙️ Mission Parameters">
              <div className="space-y-4">
                <FormField label="Pattern Type">
                  <Select><option>Boustrophedon (Lawnmower)</option><option>Spiral</option><option>Crosshatch</option><option>Perimeter</option><option>Waypoint</option></Select>
                </FormField>
                <FormField label="Altitude (m)">
                  <Input type="number" defaultValue={30} min={2} max={400} suffix="m"/>
                </FormField>
                <FormField label="Overlap">
                  <Select><option>70% (Standard)</option><option>80% (High Detail)</option><option>60% (Fast)</option><option>50% (Survey)</option></Select>
                </FormField>
                <FormField label="Speed (m/s)">
                  <Input type="number" defaultValue={8} min={1} max={15} suffix="m/s"/>
                </FormField>
                <FormField label="Camera Trigger">
                  <Select><option>Every 2m</option><option>Every 5m</option><option>Time-based (1/s)</option><option>Manual</option></Select>
                </FormField>
                <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl text-xs">
                  <p className="font-extrabold text-green-700 mb-1.5">📊 Mission Estimate</p>
                  <p className="text-green-600">⏱ Est. duration: <strong>38 min</strong></p>
                  <p className="text-green-600">📸 ~284 images captured</p>
                  <p className="text-green-600">🔋 ~62% battery used</p>
                  <p className="text-green-600">📍 12 waypoints</p>
                </div>
                <Button fullWidth onClick={() => toast.success('Mission plan saved!')}>💾 Save Mission Plan</Button>
                <Button fullWidth variant="secondary" onClick={() => toast.success('Mission exported as KML')}>📥 Export KML</Button>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* MAINTENANCE */}
      {tab === 'maintenance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              { id: 'DRN-001', name: 'Agras T40 Alpha', model: 'DJI Agras T40', status: 'operational', hours: 124.5, nextMaint: '2023-10-25', batteryHealth: 87, motorHealth: 96, gpsStatus: 'excellent' },
              { id: 'DRN-002', name: 'Phantom 4 Survey', model: 'DJI Phantom 4 Multispectral', status: 'operational', hours: 88.2, nextMaint: '2023-11-10', batteryHealth: 92, motorHealth: 99, gpsStatus: 'excellent' },
              { id: 'DRN-003', name: 'AgEagle Mapping', model: 'AgEagle RX-60', status: 'maintenance', hours: 201.8, nextMaint: '2023-10-11', batteryHealth: 64, motorHealth: 88, gpsStatus: 'good' },
            ].map(drone => (
              <div key={drone.id} className={`bg-[rgb(var(--c-surface))] border rounded-2xl p-5 ${drone.status === 'maintenance' ? 'border-amber-300' : 'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-2xl mb-1">🚁</p>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{drone.name}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{drone.id} · {drone.model}</p>
                  </div>
                  <Badge color={drone.status === 'operational' ? 'green' : 'amber'} dot size="sm">{drone.status}</Badge>
                </div>
                <div className="space-y-2.5 mb-4">
                  {[
                    ['Battery Health', drone.batteryHealth],
                    ['Motor Health', drone.motorHealth],
                    ['Total Hours', Math.min(100, drone.hours / 3), `${drone.hours}h`],
                  ].map(([l, v, display]) => (
                    <div key={l}>
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-[rgb(var(--c-muted))]">{l}</span>
                        <span className="font-bold text-[rgb(var(--c-text))]">{display || `${v}%`}</span>
                      </div>
                      <ProgressBar value={v} max={100} color={v < 70 ? 'red' : v < 85 ? 'amber' : 'green'} height="h-1.5"/>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-[rgb(var(--c-muted))] space-y-0.5 mb-3">
                  <p>📅 Next maintenance: <strong className={drone.status === 'maintenance' ? 'text-amber-600' : ''}>{drone.nextMaint}</strong></p>
                  <p>📶 GPS: <strong>{drone.gpsStatus}</strong></p>
                </div>
                <Button size="xs" fullWidth onClick={() => toast.success(`Maintenance log for ${drone.name} opened`)}>Log Maintenance</Button>
              </div>
            ))}
          </div>
          <DataCard title="📋 Maintenance Schedule">
            <div className="space-y-2">
              {[
                { drone: 'Agras T40 Alpha', task: 'Nozzle cleaning & calibration', due: '2023-10-15', priority: 'high', type: 'routine' },
                { drone: 'AgEagle Mapping', task: 'Motor bearing replacement', due: '2023-10-11', priority: 'critical', type: 'repair' },
                { drone: 'Phantom 4 Survey', task: 'Firmware update — v7.2.1', due: '2023-10-20', priority: 'medium', type: 'software' },
                { drone: 'Agras T40 Alpha', task: 'Battery cell balance check', due: '2023-10-25', priority: 'medium', type: 'routine' },
                { drone: 'AgEagle Mapping', task: 'GPS module recalibration', due: '2023-10-28', priority: 'low', type: 'calibration' },
              ].map((m, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${m.priority === 'critical' ? 'border-red-200 bg-red-50 dark:bg-red-900/10' : m.priority === 'high' ? 'border-amber-200 bg-amber-50 dark:bg-amber-900/10' : 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                  <span className="text-base">{m.type === 'repair' ? '🔧' : m.type === 'software' ? '💻' : m.type === 'calibration' ? '🎯' : '🔩'}</span>
                  <div className="flex-1">
                    <p className="text-xs font-extrabold text-[rgb(var(--c-text))]">{m.drone} — {m.task}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">📅 Due: {m.due}</p>
                  </div>
                  <Badge color={m.priority === 'critical' ? 'red' : m.priority === 'high' ? 'amber' : 'blue'} size="xs">{m.priority}</Badge>
                  <button onClick={() => toast.success('Task marked complete!')} className="text-[10px] font-bold text-green-600 hover:underline">Done</button>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* MISSION LIBRARY */}
      {tab === 'library' && (
        <div className="space-y-4">
          <DataCard title="📚 Saved Mission Templates" headerRight={<Button size="xs" onClick={() => toast.success('New template started!')}>+ New Template</Button>}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[
                { name: 'Full Farm NDVI Survey', type: 'ndvi_mapping', fields: 6, duration: '3.5h', altitude: 80, overlap: '80%', images: 1240, usedTimes: 8, lastUsed: '2023-10-05' },
                { name: 'Weekly Pest Scout — Rice Fields', type: 'pest_scouting', fields: 3, duration: '1.2h', altitude: 15, overlap: 'N/A', usedTimes: 12, lastUsed: '2023-10-08' },
                { name: 'Post-Rain Fungicide Spray', type: 'crop_spraying', fields: 4, duration: '2.8h', altitude: 3, overlap: 'N/A', usedTimes: 5, lastUsed: '2023-09-22' },
                { name: 'Thermal Stress Mapping', type: 'thermal_imaging', fields: 6, duration: '4.1h', altitude: 100, overlap: '75%', usedTimes: 3, lastUsed: '2023-08-15' },
              ].map(t => (
                <div key={t.name} className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-300 transition cursor-pointer">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{OP_ICONS[t.type]} {t.name}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))] capitalize">{t.type.replace(/_/g, ' ')} · {t.fields} fields</p>
                    </div>
                    <Badge color="green" size="xs">Template</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[9px] mb-3">
                    {[['Duration', t.duration], ['Altitude', `${t.altitude}m`], ['Overlap', t.overlap]].map(([l, v]) => (
                      <div key={l} className="text-center bg-white/60 dark:bg-black/10 rounded-lg p-1.5">
                        <p className="text-[rgb(var(--c-muted))]">{l}</p>
                        <p className="font-bold text-[rgb(var(--c-text))]">{v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[rgb(var(--c-muted))]">
                    <span>Used {t.usedTimes}× · Last: {t.lastUsed}</span>
                    <button onClick={() => toast.success(`${t.name} scheduled!`)} className="text-green-600 font-bold hover:underline">Use Template →</button>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* MODALS */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Schedule Drone Operation" size="xl">
        <OperationForm onSave={handleCreate} label="Schedule Flight"/>
      </Modal>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Operation" subtitle={selected?.droneName} size="xl">
        <OperationForm onSave={handleEdit} label="Save Changes"/>
      </Modal>

      <Modal isOpen={launchOpen} onClose={() => setLaunchOpen(false)} title="🚁 Pre-Flight Checklist" subtitle={`${selected?.droneName} → ${selected?.fieldName}`} size="md">
        <div className="space-y-4">
          <AlertBanner type="warning" title="Pre-Flight Safety Check" message="Confirm all checks before launching. Once launched, the drone will follow the programmed flight path automatically."/>
          <div className="space-y-2">
            {['Battery charged ≥ 90%', 'GPS signal locked (≥8 satellites)', 'Wind speed < 8 m/s', 'No people/obstacles in flight zone', 'Spray tank filled and secured', 'Nozzles unclogged and calibrated', 'Return-to-home set correctly', 'Emergency frequency on radio'].map((check, i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                <div className="w-5 h-5 rounded-full bg-green-100 border-2 border-green-500 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-3 h-3 text-green-600"/>
                </div>
                <span className="text-xs text-[rgb(var(--c-text))]">{check}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setLaunchOpen(false)}>Cancel</Button>
            <Button onClick={handleLaunch} loading={saving} icon={<Play className="w-4 h-4"/>}>🚁 Launch Drone</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.droneName} subtitle={`${selected?.operationType?.replace(/_/g,' ')} · ${selected?.fieldName}`} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status] || 'gray'} dot size="sm">{selected.status.replace('_',' ')}</Badge>
              <Badge color="blue" size="sm">{OP_ICONS[selected.operationType]} {selected.operationType.replace(/_/g,' ')}</Badge>
              {selected.pilotName && <Badge color="purple" size="sm">👤 {selected.pilotName}</Badge>}
            </div>
            <Tabs tabs={[{ value:'overview', label:'Overview' }, { value:'results', label:'Results' }, { value:'weather', label:'Weather' }]} active={detailTab} onChange={setDetailTab} variant="pills"/>
            {detailTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[['Date', selected.scheduledDate, 'blue'], ['Altitude', `${selected.altitude || 30}m`, 'green'], ['Speed', `${selected.speed || 8} m/s`, 'amber'], ['Area', `${selected.fieldArea || '—'} ha`, 'purple']].map(([l, v, c]) => (
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p>
                      <p className={`text-xl font-extrabold text-${c}-600`}>{v}</p>
                    </div>
                  ))}
                </div>
                {selected.notes && <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1">NOTES</p><p className="text-sm text-[rgb(var(--c-text))]">{selected.notes}</p></div>}
              </div>
            )}
            {detailTab === 'results' && (
              <div className="space-y-3">
                {selected.flightDuration && <div className="grid grid-cols-3 gap-3">
                  {[['Duration', `${selected.flightDuration} min`], ['Coverage', `${selected.coverage || 100}%`], ['Distance', `${selected.flightDistance || '—'} km`]].map(([l, v]) => (
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p>
                      <p className="text-lg font-extrabold text-[rgb(var(--c-text))]">{v}</p>
                    </div>
                  ))}
                </div>}
                {selected.ndviAvg && <div className="grid grid-cols-3 gap-3">
                  {[['NDVI Min', selected.ndviMin], ['NDVI Avg', selected.ndviAvg], ['NDVI Max', selected.ndviMax]].map(([l, v]) => (
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p>
                      <p className="text-lg font-extrabold text-green-600">{v}</p>
                    </div>
                  ))}
                </div>}
                {selected.findings && <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1">FINDINGS</p><p className="text-sm text-[rgb(var(--c-text))]">{selected.findings}</p></div>}
                {selected.recommendations?.length > 0 && <div className="space-y-1">{selected.recommendations.map((r, i) => <div key={i} className="flex gap-2 text-xs p-2 bg-green-50 dark:bg-green-900/10 rounded-lg"><span className="text-green-600">✅</span><span>{r}</span></div>)}</div>}
              </div>
            )}
            {detailTab === 'weather' && (
              <div className="grid grid-cols-2 gap-3">
                {[['Wind Speed', `${selected.windSpeed || '—'} m/s`], ['Wind Direction', selected.windDirection || '—'], ['Temperature', `${selected.temperature || '—'}°C`], ['Humidity', `${selected.humidity || '—'}%`]].map(([l, v]) => (
                  <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p>
                    <p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{v}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Operation" message={`Delete operation for ${selected?.droneName}? This cannot be undone.`} confirmLabel="Delete" variant="danger"/>
      {tab === 'ndvi' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🛰️ NDVI Analysis Dashboard" message="Normalized Difference Vegetation Index maps from drone multispectral imagery. Identifies crop stress zones before they are visible to the naked eye." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Fields Mapped','4 of 6','green'],['Latest Scan','Oct 13, 2023','teal'],['Stress Zones Detected','3 areas','amber'],['Map Resolution','2.8 cm/pixel','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[
              { field:'Field X', date:'Oct 13', avgNDVI:0.72, min:0.48, max:0.86, coverage:4.2, stressZones:1, crops:'Rice — ripening' },
              { field:'Field M', date:'Oct 13', avgNDVI:0.58, min:0.28, max:0.74, coverage:3.1, stressZones:2, crops:'Potato — tuber stage' },
              { field:'Field Z', date:'Oct 10', avgNDVI:0.81, min:0.64, max:0.88, coverage:2.8, stressZones:0, crops:'Cabbage — head formation' },
              { field:'Field K', date:'Oct 10', avgNDVI:0.68, min:0.42, max:0.78, coverage:3.9, stressZones:1, crops:'Chilli — fruiting' },
            ].map(f => (
              <DataCard key={f.field} title={`🛰️ ${f.field} — NDVI Map`} headerRight={<span className="text-[9px] text-[rgb(var(--c-muted))]">Scanned {f.date}</span>}>
                <div className="space-y-3">
                  {/* NDVI Color Scale Map Visualization */}
                  <div className="rounded-2xl overflow-hidden border border-[rgb(var(--c-border))] h-28 flex">
                    {Array.from({length:20},(_,i) => {
                      const val = f.min + (f.max - f.min) * (i / 19) + (Math.sin(i * 1.2) * 0.08);
                      const pct = (val - 0.2) / 0.7;
                      const r = Math.round(255 * (1 - pct));
                      const g = Math.round(200 * pct);
                      return <div key={i} className="flex-1 h-full" style={{ backgroundColor: `rgb(${r},${g},40)` }}/>;
                    })}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px]">
                    <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Avg NDVI</p><p className={`font-extrabold text-lg ${f.avgNDVI >= 0.7 ? 'text-green-600' : f.avgNDVI >= 0.55 ? 'text-amber-500' : 'text-red-500'}`}>{f.avgNDVI}</p></div>
                    <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Range</p><p className="font-bold">{f.min}–{f.max}</p></div>
                    <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Stress Zones</p><p className={`font-extrabold ${f.stressZones > 0 ? 'text-amber-500' : 'text-green-600'}`}>{f.stressZones}</p></div>
                  </div>
                  <div className="flex gap-2 text-[8px]">
                    {[['#c00000','< 0.2 Bare/Water'],['#e36c09','0.2–0.4 Sparse/Stressed'],['#ffff00','0.4–0.6 Moderate'],['#70ad47','0.6–0.75 Good'],['#375623','> 0.75 Excellent']].map(([c,l]) => (
                      <div key={l} className="flex items-center gap-0.5"><div className="w-3 h-3 rounded-sm shrink-0" style={{backgroundColor:c}}/><span className="text-[7px] text-[rgb(var(--c-muted))]">{l}</span></div>
                    ))}
                  </div>
                  {f.stressZones > 0 && <div className="p-2 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl text-[10px]"><p className="font-bold text-amber-700">⚠️ {f.stressZones} stress zone(s) detected — schedule scout visit + possible irrigation/fertilizer adjustment</p></div>}
                </div>
              </DataCard>
            ))}
          </div>
          <DataCard title="📈 NDVI Trend — Field X (12 weeks)">
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={[
                {week:'W1',ndvi:0.54},{week:'W2',ndvi:0.58},{week:'W3',ndvi:0.62},{week:'W4',ndvi:0.67},
                {week:'W5',ndvi:0.70},{week:'W6',ndvi:0.73},{week:'W7',ndvi:0.71},{week:'W8',ndvi:0.72},
                {week:'W9',ndvi:0.74},{week:'W10',ndvi:0.73},{week:'W11',ndvi:0.72},{week:'W12',ndvi:0.70},
              ]}>
                <XAxis dataKey="week" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis domain={[0.4,0.9]} tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip/>
                <defs><linearGradient id="ndviGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
                <Area type="monotone" dataKey="ndvi" name="NDVI" stroke="#22c55e" fill="url(#ndviGrad)" strokeWidth={2.5}/>
              </LineChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab === 'payload' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💊 Drone Payload Manager" message="Track pesticide, fertilizer, and water payloads for each drone spraying mission. Ensure correct mixing and accurate application rates." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Payload Types','4','green'],['Total Sprayed (30d)','2,840L','teal'],['Avg Application Rate','12 L/ha','blue'],['Spray Accuracy','± 0.3m','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🧪 Spray Mix Library">
              <div className="space-y-3">
                {[
                  { name:'Rice Fungicide Mix', active:'Tricyclazole 75% WP', conc:'1g/L', total:40, water:40, target:'Rice blast prevention', fields:'Field X', approved:true },
                  { name:'Chilli Pest Control', active:'Emamectin Benzoate', conc:'0.5mL/L', total:48, water:47.5, target:'Aphid, whitefly', fields:'Field K', approved:true },
                  { name:'Maize Herbicide', active:'Atrazine 50% WP', conc:'3g/L', total:60, water:59, target:'Broadleaf weeds', fields:'Field E', approved:true },
                  { name:'Foliar Fertilizer', active:'Urea (5%) + Zinc (0.5%)', conc:'50g+5g/L', total:80, water:80, target:'N + Zn top-up', fields:'All fields', approved:true },
                ].map(mix => (
                  <div key={mix.name} className="p-3.5 rounded-xl border border-[rgb(var(--c-border))]">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-extrabold text-xs">{mix.name}</p>
                      <Badge color="green" size="xs">✓ NAFDAC approved</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[9px]">
                      <div><span className="text-[rgb(var(--c-muted))]">Active: </span><span className="font-bold">{mix.active}</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Conc: </span><span className="font-bold">{mix.conc}</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Tank vol: </span><span className="font-bold">{mix.total}L ({mix.water}L water)</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Target: </span><span className="font-bold">{mix.target}</span></div>
                    </div>
                  </div>
                ))}
                <Button size="sm" fullWidth icon={<Plus className="w-3 h-3"/>} onClick={() => toast.success('New spray mix created')}>Create New Mix</Button>
              </div>
            </DataCard>
            <DataCard title="📋 Payload Usage Log">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-[rgb(var(--c-border))]">
                    {['Date','Mission','Mix','Vol. Used','Area','Rate','Operator'].map(h => <th key={h} className="px-1.5 py-1.5 text-left font-extrabold text-[8px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                  </tr></thead>
                  <tbody className="divide-y divide-[rgb(var(--c-border))]">
                    {[
                      { date:'Oct 13', mission:'OP-2411', mix:'Rice Fungicide Mix', vol:'32L', area:'2.8ha', rate:'11.4L/ha', op:'Emeka Eze' },
                      { date:'Oct 10', mission:'OP-2409', mix:'Chilli Pest Control', vol:'38L', area:'3.2ha', rate:'11.9L/ha', op:'Emeka Eze' },
                      { date:'Oct 8', mission:'OP-2408', mix:'Foliar Fertilizer', vol:'82L', area:'6.4ha', rate:'12.8L/ha', op:'Mike Obi' },
                      { date:'Oct 5', mission:'OP-2406', mix:'Maize Herbicide', vol:'58L', area:'2.0ha', rate:'29L/ha', op:'Emeka Eze' },
                    ].map(r => (
                      <tr key={r.mission} className="hover:bg-[rgb(var(--c-bg))]">
                        <td className="px-1.5 py-2 text-[rgb(var(--c-muted))]">{r.date}</td>
                        <td className="px-1.5 py-2 font-mono font-bold text-blue-600 text-[9px]">{r.mission}</td>
                        <td className="px-1.5 py-2 text-[9px]">{r.mix}</td>
                        <td className="px-1.5 py-2 font-bold">{r.vol}</td>
                        <td className="px-1.5 py-2">{r.area}</td>
                        <td className="px-1.5 py-2">{r.rate}</td>
                        <td className="px-1.5 py-2 text-[rgb(var(--c-muted))]">{r.op}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DataCard>
          </div>
        </div>
      )}


      {tab === 'mission_planner' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🗺️ Advanced Mission Planner" message="Plan, simulate, and schedule drone missions with waypoint mapping, altitude profiles, and overlap settings for optimal data collection." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Missions This Month','18','green'],['Area Covered','142 ha total','teal'],['Avg Mission Time','24 min','blue'],['Data Collected','48.4 GB','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📅 Upcoming Missions">
              <div className="space-y-3">
                {[
                  {id:'MSN-2023-042',name:'Post-spray NDVI — Field M, K',type:'NDVI Survey',drone:'DJI T40 (Multispectral)',field:'Field M + Field K (7.8ha)',date:'Today 14:00',pilot:'Adebayo Oke',weather:'Wind 8km/h ✓ · Humidity 64% ✓',payload:'Micasense RedEdge-P',est_time:'22 min',overlap:'80% sidelap, 75% fwd',status:'ready'},
                  {id:'MSN-2023-043',name:'Full-farm mapping — Pre harvest',type:'Orthophoto',drone:'DJI Mavic 3M',field:'All 6 fields (17.5ha)',date:'Oct 18 07:00',pilot:'Adebayo Oke',weather:'Forecast: Wind 6km/h ✓',payload:'RGB + Thermal',est_time:'52 min',overlap:'85% all',status:'planned'},
                  {id:'MSN-2023-044',name:'Field E soil variability mapping',type:'Thermal + Multispectral',drone:'DJI T40',field:'Field E (2.0ha)',date:'Oct 20 06:30',pilot:'Adebayo Oke',weather:'Post-rain for good thermal contrast',payload:'Zenmuse H20T',est_time:'18 min',overlap:'90% all',status:'planned'},
                ].map(m => (
                  <div key={m.id} className={`p-3.5 rounded-2xl border ${m.status==='ready'?'border-green-200 bg-green-50/10':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <code className="text-[9px] font-mono">{m.id}</code>
                        <Badge color={m.status==='ready'?'green':'blue'} size="xs">{m.status}</Badge>
                      </div>
                      <span className="text-[9px] font-bold text-amber-600">{m.date}</span>
                    </div>
                    <p className="font-extrabold text-sm">{m.name}</p>
                    <div className="grid grid-cols-2 gap-1 text-[9px] mt-1">
                      <span>{m.drone}</span>
                      <span>{m.field}</span>
                      <span>⏱ {m.est_time}</span>
                      <span>Overlap: {m.overlap}</span>
                      <span>👤 {m.pilot}</span>
                      <span>🌤 {m.weather}</span>
                    </div>
                    {m.status==='ready' && <Button size="xs" className="mt-2" onClick={() => toast.success('Mission launched')}>Launch Mission</Button>}
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🛰️ Flight Path Simulator">
              <div className="bg-gradient-to-br from-green-900 to-emerald-950 rounded-2xl h-64 relative overflow-hidden p-4">
                {/* Field grid */}
                <div className="absolute inset-4 grid grid-cols-12 gap-0.5 opacity-30">
                  {Array.from({length:96}).map((_,i) => <div key={i} className="bg-green-400/20 rounded-sm"/>)}
                </div>
                {/* Flight path lines */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 256">
                  {Array.from({length:8}).map((_,i) => (
                    <line key={i} x1={40+i*2} y1={30+i*26} x2={360-i*2} y2={30+i*26} stroke={i%2===0?'#4ade80':'#22c55e'} strokeWidth="1.5" opacity="0.8"/>
                  ))}
                  <circle cx={60} cy={30} r={6} fill="#22c55e" opacity="0.9"/>
                  <text x={68} y={34} fill="#86efac" fontSize="10">Home Point</text>
                  <circle cx={120} cy={108} r={5} fill="#facc15" className="animate-pulse"/>
                  <text x={128} y={112} fill="#fef08a" fontSize="10">Current: wp 18</text>
                </svg>
                <div className="absolute bottom-3 left-4 right-4 flex justify-between text-[9px]">
                  <span className="text-green-400 font-bold">Area: 7.8ha · 96 waypoints</span>
                  <span className="text-green-300">Alt: 80m · Speed: 8m/s</span>
                  <span className="text-yellow-300">ETA: 14:22 (18min remaining)</span>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'image_analysis' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔬 AI Image Analysis Engine" message="Automated processing of multispectral and RGB drone imagery using computer vision to detect crop stress, pests, disease, and yield estimates." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Images Processed (Oct)','2,840','green'],['AI Detections','18 anomalies','amber'],['Disease Detections','4 flagged','red'],['Avg Processing Time','2.4 min/ha','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔬 Latest Analysis Results">
            <div className="space-y-4">
              {[
                {mission:'MSN-2023-040 — Field M NDVI',date:'Oct 13',findings:[
                  {type:'detection',severity:'critical',text:'22% of canopy showing severe chlorosis — aphid feeding damage confirmed',zone:'NW quadrant'},
                  {type:'detection',severity:'medium',text:'Patchy NDVI deficit along irrigation channels — possible root waterlogging',zone:'S border'},
                ],ndvi_avg:0.58,ndvi_min:0.24,coverage:'100%',resolution:'4cm/pixel'},
                {mission:'MSN-2023-038 — Full Farm NDVI',date:'Oct 10',findings:[
                  {type:'detection',severity:'high',text:'Field E showing widespread low NDVI (0.38–0.52) — severe stress',zone:'Entire field'},
                  {type:'detection',severity:'low',text:'Field X: Small (~0.2ha) low-NDVI area near drain — monitor',zone:'SE corner'},
                ],ndvi_avg:0.68,ndvi_min:0.38,coverage:'100%',resolution:'5cm/pixel'},
              ].map(r => (
                <div key={r.mission} className="rounded-2xl border border-[rgb(var(--c-border))] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                    <div>
                      <p className="font-extrabold text-sm">{r.mission}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{r.date} · Coverage {r.coverage} · Resolution {r.resolution}</p>
                    </div>
                    <div className="flex gap-3 text-[10px]">
                      <span>NDVI avg: <b className={r.ndvi_avg>0.65?'text-green-600':'text-amber-500'}>{r.ndvi_avg}</b></span>
                      <span>Min: <b className="text-red-500">{r.ndvi_min}</b></span>
                    </div>
                  </div>
                  <div className="p-3 space-y-2">
                    {r.findings.map((f,i) => (
                      <div key={i} className={`flex gap-2 p-2.5 rounded-xl text-xs ${f.severity==='critical'?'bg-red-50/30 border border-red-200':f.severity==='high'?'bg-amber-50/30 border border-amber-200':f.severity==='medium'?'bg-yellow-50/30':'bg-blue-50/20'}`}>
                        <Badge color={f.severity==='critical'?'red':f.severity==='high'?'amber':f.severity==='medium'?'yellow':'blue'} size="xs">{f.severity}</Badge>
                        <span className="flex-1">{f.text}</span>
                        <span className="text-[rgb(var(--c-muted))] shrink-0">{f.zone}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'ai_analysis' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤖 AI Drone Image Analysis" message="Machine learning models automatically detect crop stress, pest damage, waterlogging, and weed patches from drone imagery." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Images Analyzed (30d)','2,840','green'],['Detections Made','18 anomalies','amber'],['Avg Processing Time','4.2 min/flight','teal'],['Model Accuracy','91.4%','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔍 AI Detection Results — Latest Flights">
            <div className="space-y-3">
              {[
                {flight:'FLT-20231013-002',field:'Field M',area:'3.1 ha',date:'Oct 13, 2023',detections:[
                  {type:'Aphid damage (leaf curl)',severity:'High',area_pct:22,confidence:88,coord:'N8.4821 E7.0384',action:'Immediate spray required'},
                  {type:'Potato late blight (early signs)',severity:'Medium',area_pct:8,confidence:74,coord:'N8.4819 E7.0381',action:'Monitor + fungicide application'},
                  {type:'Irrigation channeling gap',severity:'Low',area_pct:3,confidence:96,coord:'N8.4823 E7.0387',action:'Physical repair needed'},
                ]},
                {flight:'FLT-20231010-001',field:'Field E',area:'2.0 ha',date:'Oct 10, 2023',detections:[
                  {type:'Water stress (wilting canopy)',severity:'High',area_pct:38,confidence:92,coord:'N8.4815 E7.0392',action:'URGENT: Irrigation today'},
                  {type:'Stunted growth zone',severity:'Medium',area_pct:14,confidence:81,coord:'N8.4812 E7.0394',action:'Soil pH correction + fertilizer'},
                ]},
              ].map(f => (
                <div key={f.flight} className="bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[rgb(var(--c-border))]">
                    <div className="flex items-center gap-2">
                      <code className="text-[9px] font-mono">{f.flight}</code>
                      <p className="font-extrabold text-sm">{f.field} — {f.area}</p>
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{f.date}</p>
                  </div>
                  <div className="divide-y divide-[rgb(var(--c-border))]">
                    {f.detections.map(d => (
                      <div key={d.type} className={`px-4 py-3 ${d.severity==='High'?'bg-red-50/20':d.severity==='Medium'?'bg-amber-50/10':''}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-bold text-xs">{d.type}</p>
                              <Badge color={d.severity==='High'?'red':d.severity==='Medium'?'amber':'gray'} size="xs">{d.severity}</Badge>
                              <Badge color="blue" size="xs">{d.confidence}% confidence</Badge>
                            </div>
                            <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                              <span>Area affected: <span className="font-bold text-[rgb(var(--c-text))]">{d.area_pct}% of field</span></span>
                              <span>GPS: {d.coord}</span>
                            </div>
                          </div>
                          <p className={`text-[9px] font-bold shrink-0 ${d.severity==='High'?'text-red-600':d.severity==='Medium'?'text-amber-600':'text-green-600'}`}>{d.action}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'mission_planner' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🗺️ Drone Mission Planner" message="Plan automated drone missions with coverage paths, spray rates, speed, and altitude settings. Sync directly to DJI FlightHub 2." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📋 Upcoming Missions">
              {[
                {id:'MSN-2023-044',name:'Field M Post-Spray NDVI Survey',drone:'DJI Agras T40',field:'Field M',type:'survey',date:'Oct 18, 2023 08:00',alt:30,speed:6,overlap:80,est_time:'18 min',area:'3.1 ha',status:'planned'},
                {id:'MSN-2023-043',name:'Field K Chilli Precision Spray',drone:'DJI Agras T40',field:'Field K',type:'spray',date:'Oct 15, 2023 09:00',alt:3,speed:4,overlap:40,est_time:'42 min',area:'3.9 ha',volume:'40L',status:'approved'},
                {id:'MSN-2023-045',name:'All Fields Weekly NDVI',drone:'DJI Mavic 3 Multispectral',field:'All fields',type:'survey',date:'Oct 16, 2023 07:00',alt:80,speed:12,overlap:75,est_time:'94 min',area:'17.5 ha',status:'planned'},
              ].map(m => (
                <div key={m.id} className="p-3.5 mb-3 rounded-2xl border border-[rgb(var(--c-border))]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <code className="text-[9px] font-mono text-[rgb(var(--c-muted))]">{m.id}</code>
                      <Badge color={m.type==='spray'?'amber':'blue'} size="xs">{m.type}</Badge>
                      <Badge color={m.status==='approved'?'green':'teal'} size="xs">{m.status}</Badge>
                    </div>
                    <button onClick={() => toast.success(`Mission ${m.id} synced to DJI FlightHub 2`)} className="text-[9px] font-bold text-green-600 hover:underline">Sync to DJI</button>
                  </div>
                  <p className="font-extrabold text-sm">{m.name}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))] mb-2">{m.drone} · {m.date}</p>
                  <div className="grid grid-cols-4 gap-2 text-[9px]">
                    <div><p className="text-[rgb(var(--c-muted))]">Altitude</p><p className="font-bold">{m.alt}m</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Speed</p><p className="font-bold">{m.speed} m/s</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Area</p><p className="font-bold">{m.area}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Est. Time</p><p className="font-bold">{m.est_time}</p></div>
                  </div>
                </div>
              ))}
              <Button size="sm" onClick={() => toast.success('New mission created')}>Create Mission</Button>
            </DataCard>
            <DataCard title="⚡ DJI Agras T40 — Pre-Flight Checklist">
              <div className="space-y-2">
                {[
                  {item:'Battery level (min 80%)',status:'pass',value:'92%'},
                  {item:'GPS signal strength',status:'pass',value:'18 satellites'},
                  {item:'RTK precision calibration',status:'pass',value:'±2cm accuracy'},
                  {item:'Obstacle avoidance sensors',status:'pass',value:'All 6 sensors active'},
                  {item:'Spray nozzles check (4 nozzles)',status:'pass',value:'All clear'},
                  {item:'Tank sealed + volume correct',status:'pass',value:'40L loaded'},
                  {item:'Weather conditions',status:'pass',value:'Wind 8 km/h ✓ No rain ✓'},
                  {item:'Airspace clearance (NCAA)',status:'pass',value:'Class G approved'},
                  {item:'Pilot certification valid',status:'pass',value:'NCAA cert. valid until Dec 2024'},
                  {item:'Emergency landing zones identified',status:'pass',value:'3 zones marked'},
                  {item:'Communication check (RC + FlightHub)',status:'pass',value:'Connected'},
                  {item:'Firmware version',status:'pass',value:'v07.00.06.05 (latest)'},
                ].map(c => (
                  <div key={c.item} className="flex items-center justify-between py-1.5 border-b border-[rgb(var(--c-border))] last:border-0 text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${c.status==='pass'?'bg-green-500':'bg-red-500'}`}><span className="text-white text-[8px]">✓</span></div>
                      <span>{c.item}</span>
                    </div>
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">{c.value}</span>
                  </div>
                ))}
                <div className="pt-2"><Badge color="green" size="sm">✅ All systems GO — Ready for flight</Badge></div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

    </div>
  );
}
