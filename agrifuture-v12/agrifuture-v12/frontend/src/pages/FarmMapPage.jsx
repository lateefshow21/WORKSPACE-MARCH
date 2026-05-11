import { useState, useMemo } from 'react';
import { Map, Plus, Edit, Trash2, Eye, Layers, MapPin, Ruler, ZoomIn, ZoomOut, Download, RefreshCw, Filter, Navigation, Target, Activity, Droplets, Bug, Thermometer, Sun } from 'lucide-react';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Button, Badge, ConfirmDialog, Tabs, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput, LiveBadge , DataTable} from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const CROPS = ['Rice','Maize','Tomato','Cassava','Chilli','Soybean','Yam','Cowpea','Sorghum','Vacant'];
const SOIL_TYPES = ['Loam','Clay Loam','Sandy Loam','Sandy Clay','Silty Clay','Clay','Silty Loam'];
const STATUSES = ['active','fallow','harvested','preparing','flooded','drought_stress'];
const CROP_COLORS = { Rice:'#22c55e', Maize:'#f59e0b', Tomato:'#ef4444', Cassava:'#8b5cf6', Chilli:'#f97316', Soybean:'#14b8a6', Yam:'#84cc16', Cowpea:'#06b6d4', Sorghum:'#a78bfa', Vacant:'#94a3b8' };
const STATUS_COLORS = { active:'green', fallow:'gray', harvested:'blue', preparing:'amber', flooded:'blue', drought_stress:'red' };
const OVERLAY_MODES = ['crop','moisture','health','temperature','zone'];

const MOCK_FIELDS = [
  { _id:'f1', name:'Field X', crop:'Rice', size:4.2, soilType:'Clay Loam', status:'active', healthScore:87, moistureLevel:62, soilPh:6.2, lat:7.378, lng:3.947, color:'#22c55e', gridX:1, gridY:1, gridW:3, gridH:2, zone:'North', lastActivity:'Irrigation 2 days ago', notes:'Main rice field — Swarna sub-1 variety' },
  { _id:'f2', name:'Field M', crop:'Maize', size:3.1, soilType:'Loam', status:'active', healthScore:74, moistureLevel:45, soilPh:5.8, lat:7.381, lng:3.948, color:'#f59e0b', gridX:4, gridY:1, gridW:2, gridH:2, zone:'North', lastActivity:'Fertilizer 4 days ago', notes:'Nitrogen deficiency detected' },
  { _id:'f3', name:'Field Z', crop:'Tomato', size:2.8, soilType:'Sandy Loam', status:'active', healthScore:91, moistureLevel:71, soilPh:6.7, lat:7.376, lng:3.945, color:'#ef4444', gridX:1, gridY:3, gridW:2, gridH:2, zone:'South', lastActivity:'Pruning 1 day ago', notes:'Drip irrigation — cherry tomato' },
  { _id:'f4', name:'Field K', crop:'Chilli', size:1.9, soilType:'Loam', status:'active', healthScore:68, moistureLevel:38, soilPh:6.4, lat:7.380, lng:3.949, color:'#f97316', gridX:3, gridY:3, gridW:2, gridH:1, zone:'East', lastActivity:'Spray 3 days ago', notes:'Aphid pressure — monitor daily' },
  { _id:'f5', name:'Field E', crop:'Cassava', size:5.5, soilType:'Sandy Clay', status:'active', healthScore:82, moistureLevel:54, soilPh:5.9, lat:7.375, lng:3.946, color:'#8b5cf6', gridX:5, gridY:3, gridW:2, gridH:2, zone:'West', lastActivity:'Planted 45 days ago', notes:'TMEB 6 variety — 12 months cycle' },
  { _id:'f6', name:'Field A', crop:'Soybean', size:3.8, soilType:'Silty Loam', status:'preparing', healthScore:55, moistureLevel:29, soilPh:7.1, lat:7.382, lng:3.950, color:'#14b8a6', gridX:1, gridY:5, gridW:3, gridH:1, zone:'North', lastActivity:'Soil prep 1 week ago', notes:'Preparing for next season' },
  { _id:'f7', name:'Field B', crop:'Vacant', size:2.2, soilType:'Clay', status:'fallow', healthScore:40, moistureLevel:33, soilPh:6.0, lat:7.374, lng:3.944, color:'#94a3b8', gridX:4, gridY:5, gridW:2, gridH:1, zone:'South', lastActivity:'Harvested 3 weeks ago', notes:'Fallow rest period — 6 weeks' },
];

const GRID_COLS = 7;
const GRID_ROWS = 6;

export default function FarmMapPage() {
  const toast = useToast();
  const [fields, setFields] = useState(MOCK_FIELDS);
  const [tab, setTab] = useState('map');
  const [overlay, setOverlay] = useState('crop');
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [filterCrop, setFilterCrop] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showSensors, setShowSensors] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [form, setForm] = useState({ name:'', crop:'Rice', size:'', soilType:'Loam', status:'active', zone:'North', lat:'', lng:'', notes:'', soilPh:'', gridX:1, gridY:1, gridW:2, gridH:2 });
  const sf = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const zones = [...new Set(fields.map(f => f.zone))];

  const filtered = useMemo(() => fields.filter(f => {
    if (search && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterZone && f.zone !== filterZone) return false;
    if (filterCrop && f.crop !== filterCrop) return false;
    if (filterStatus && f.status !== filterStatus) return false;
    return true;
  }), [fields, search, filterZone, filterCrop, filterStatus]);

  const stats = useMemo(() => ({
    totalArea: fields.reduce((a, f) => a + f.size, 0).toFixed(1),
    activeFields: fields.filter(f => f.status === 'active').length,
    avgHealth: Math.round(fields.reduce((a, f) => a + f.healthScore, 0) / fields.length),
    avgMoisture: Math.round(fields.reduce((a, f) => a + f.moistureLevel, 0) / fields.length),
    alerts: fields.filter(f => f.healthScore < 60 || f.moistureLevel < 35).length,
  }), [fields]);

  const getOverlayColor = (field) => {
    if (overlay === 'crop') return CROP_COLORS[field.crop] || '#94a3b8';
    if (overlay === 'moisture') {
      const m = field.moistureLevel;
      return m < 35 ? '#ef4444' : m < 50 ? '#f59e0b' : m < 70 ? '#22c55e' : '#3b82f6';
    }
    if (overlay === 'health') {
      const h = field.healthScore;
      return h < 50 ? '#ef4444' : h < 70 ? '#f59e0b' : h < 85 ? '#22c55e' : '#10b981';
    }
    if (overlay === 'temperature') return ['#3b82f6','#22c55e','#f59e0b','#f97316','#ef4444'][Math.floor(Math.random() * 5)];
    if (overlay === 'zone') {
      const zoneColors = { North:'#3b82f6', South:'#22c55e', East:'#f59e0b', West:'#8b5cf6' };
      return zoneColors[field.zone] || '#94a3b8';
    }
    return '#22c55e';
  };

  const handleCreate = async () => {
    if (!form.name || !form.size) return toast.error('Name and size required.');
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setFields(p => [...p, { ...form, _id: String(Date.now()), size: parseFloat(form.size), healthScore: 75, moistureLevel: 55, soilPh: parseFloat(form.soilPh) || 6.5, color: CROP_COLORS[form.crop] || '#94a3b8', lastActivity: 'Just created', lat: parseFloat(form.lat) || 7.378, lng: parseFloat(form.lng) || 3.947 }]);
    setCreateOpen(false);
    toast.success(`${form.name} added to farm map!`);
    setSaving(false);
  };

  const handleEdit = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setFields(p => p.map(f => f._id === selected._id ? { ...f, ...form, size: parseFloat(form.size), soilPh: parseFloat(form.soilPh) } : f));
    setEditOpen(false); setDetailOpen(false);
    toast.success('Field updated!');
    setSaving(false);
  };

  const handleDelete = () => {
    setFields(p => p.filter(f => f._id !== selected._id));
    setDeleteOpen(false); setDetailOpen(false);
    toast.success(`${selected.name} removed.`);
  };

  const FieldForm = ({ onSave, label }) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">📍 Field Identity</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Field Name" required className="col-span-2"><Input value={form.name} onChange={e => sf('name', e.target.value)} placeholder="e.g. Field X, North Paddock" /></FormField>
          <FormField label="Current Crop"><Select value={form.crop} onChange={e => sf('crop', e.target.value)}>{CROPS.map(c => <option key={c}>{c}</option>)}</Select></FormField>
          <FormField label="Size (ha)" required><Input type="number" value={form.size} onChange={e => sf('size', e.target.value)} placeholder="3.5" /></FormField>
          <FormField label="Soil Type"><Select value={form.soilType} onChange={e => sf('soilType', e.target.value)}>{SOIL_TYPES.map(s => <option key={s}>{s}</option>)}</Select></FormField>
          <FormField label="Soil pH"><Input type="number" step="0.1" value={form.soilPh} onChange={e => sf('soilPh', e.target.value)} placeholder="6.5" /></FormField>
          <FormField label="Zone"><Select value={form.zone} onChange={e => sf('zone', e.target.value)}>{['North','South','East','West','Central'].map(z => <option key={z}>{z}</option>)}</Select></FormField>
          <FormField label="Status"><Select value={form.status} onChange={e => sf('status', e.target.value)}>{STATUSES.map(s => <option key={s}>{s.replace('_', ' ')}</option>)}</Select></FormField>
          <FormField label="GPS Latitude"><Input type="number" step="0.0001" value={form.lat} onChange={e => sf('lat', e.target.value)} placeholder="7.3775" /></FormField>
          <FormField label="GPS Longitude"><Input type="number" step="0.0001" value={form.lng} onChange={e => sf('lng', e.target.value)} placeholder="3.9470" /></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🗺️ Map Grid Position</p>
        <div className="grid grid-cols-4 gap-3">
          <FormField label="Grid X"><Input type="number" min="1" max={GRID_COLS} value={form.gridX} onChange={e => sf('gridX', parseInt(e.target.value))} /></FormField>
          <FormField label="Grid Y"><Input type="number" min="1" max={GRID_ROWS} value={form.gridY} onChange={e => sf('gridY', parseInt(e.target.value))} /></FormField>
          <FormField label="Width (cols)"><Input type="number" min="1" max="4" value={form.gridW} onChange={e => sf('gridW', parseInt(e.target.value))} /></FormField>
          <FormField label="Height (rows)"><Input type="number" min="1" max="3" value={form.gridH} onChange={e => sf('gridH', parseInt(e.target.value))} /></FormField>
        </div>
      </div>
      <FormField label="Notes"><Input value={form.notes} onChange={e => sf('notes', e.target.value)} placeholder="Crop variety, issues, history..." /></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  const healthColor = (s) => s >= 85 ? 'text-green-600' : s >= 70 ? 'text-amber-600' : 'text-red-600';
  const moistureColor = (m) => m >= 50 ? 'text-blue-600' : m >= 35 ? 'text-amber-600' : 'text-red-600';

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Farm Map"
        subtitle="Visual field layout, GPS coordinates, crop status, and real-time overlay intelligence"
        actions={<>
          <LiveBadge label="Live Data" color="green" />
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => toast.success('Map exported as PNG!')}>Export Map</Button>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setForm({ name:'', crop:'Rice', size:'', soilType:'Loam', status:'active', zone:'North', lat:'', lng:'', notes:'', soilPh:'', gridX:1, gridY:1, gridW:2, gridH:2 }); setCreateOpen(true); }}>Add Field</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        <StatCard label="Total Farm Area" value={`${stats.totalArea} ha`} color="green" />
        <StatCard label="Active Fields" value={stats.activeFields} color="blue" />
        <StatCard label="Total Fields" value={fields.length} color="teal" />
        <StatCard label="Avg Health" value={`${stats.avgHealth}%`} color={stats.avgHealth >= 75 ? 'green' : 'amber'} />
        <StatCard label="Alerts" value={stats.alerts} color={stats.alerts > 0 ? 'red' : 'green'} />
      </div>

      <div className="mb-4">
        <Tabs tabs={[{ value: 'map', label: '🗺️ Visual Map' }, { value: 'list', label: '📋 Field List', count: fields.length }, { value: 'satellite', label: '🛰️ Zone View' }, { value: 'metrics', label: '📊 Field Metrics' }]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* VISUAL MAP */}
      {tab === 'map' && (
        <div className="space-y-4">
          {/* Map controls */}
          <div className="flex flex-wrap items-center gap-3 p-3 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-[rgb(var(--c-muted))] mr-1">Overlay:</span>
              {OVERLAY_MODES.map(m => (
                <button key={m} onClick={() => setOverlay(m)}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg capitalize transition ${overlay === m ? 'bg-green-600 text-white' : 'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))] hover:text-green-600'}`}>{m}</button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button onClick={() => setShowLabels(p => !p)} className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition ${showLabels ? 'bg-blue-100 text-blue-700' : 'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))]'}`}>Labels</button>
              <button onClick={() => setShowSensors(p => !p)} className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition ${showSensors ? 'bg-purple-100 text-purple-700' : 'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))]'}`}>Sensors</button>
              <button onClick={() => setZoom(z => Math.min(z + 0.1, 1.6))} className="p-1.5 rounded-lg bg-[rgb(var(--c-bg))] hover:bg-green-50 transition"><ZoomIn className="w-3.5 h-3.5 text-[rgb(var(--c-muted))]" /></button>
              <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.6))} className="p-1.5 rounded-lg bg-[rgb(var(--c-bg))] hover:bg-green-50 transition"><ZoomOut className="w-3.5 h-3.5 text-[rgb(var(--c-muted))]" /></button>
            </div>
          </div>

          {/* MAP GRID */}
          <div className="relative bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-950/30 dark:to-emerald-900/20 border-2 border-green-200 rounded-2xl p-4 overflow-auto">
            {/* Compass */}
            <div className="absolute top-3 right-3 w-10 h-10 bg-white dark:bg-gray-800 rounded-full border border-[rgb(var(--c-border))] flex items-center justify-center shadow text-xs font-extrabold text-[rgb(var(--c-muted))]">
              <div className="text-center leading-none"><div className="text-red-500">N</div><div>↑</div></div>
            </div>

            {/* Grid background */}
            <div className="relative" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', transition: 'transform 0.2s' }}>
              <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${GRID_ROWS}, 80px)`, width: `${GRID_COLS * 130}px` }}>
                {/* Background grid cells */}
                {Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => (
                  <div key={i} className="border border-green-200/50 dark:border-green-700/20 rounded-sm bg-green-100/30 dark:bg-green-900/10" />
                ))}
              </div>

              {/* Field overlays */}
              <div className="absolute inset-0 grid gap-1.5 pointer-events-none" style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${GRID_ROWS}, 80px)`, width: `${GRID_COLS * 130}px` }}>
                {fields.map(field => {
                  const color = getOverlayColor(field);
                  const isAlert = field.healthScore < 60 || field.moistureLevel < 35;
                  return (
                    <button
                      key={field._id}
                      onClick={() => { setSelected(field); setDetailOpen(true); }}
                      className={`pointer-events-auto rounded-xl border-2 cursor-pointer transition-all hover:scale-[1.02] hover:shadow-xl relative overflow-hidden ${isAlert ? 'ring-2 ring-red-400 ring-offset-1' : ''}`}
                      style={{
                        gridColumn: `${field.gridX} / span ${field.gridW}`,
                        gridRow: `${field.gridY} / span ${field.gridH}`,
                        backgroundColor: color + '55',
                        borderColor: color,
                      }}
                    >
                      {/* Stripe pattern for non-active fields */}
                      {field.status !== 'active' && (
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `repeating-linear-gradient(45deg, ${color} 0, ${color} 2px, transparent 0, transparent 50%)`, backgroundSize: '10px 10px' }} />
                      )}
                      {showLabels && (
                        <div className="relative z-10 p-2 text-left">
                          <p className="font-extrabold text-[11px] text-gray-800 dark:text-white leading-tight">{field.name}</p>
                          <p className="text-[9px] font-bold" style={{ color }}>{field.crop}</p>
                          <p className="text-[9px] text-gray-600 dark:text-gray-300">{field.size} ha</p>
                          {field.gridH > 1 && (
                            <div className="mt-1 flex gap-1 flex-wrap">
                              <span className="text-[8px] bg-white/70 dark:bg-black/30 rounded px-1">💧{field.moistureLevel}%</span>
                              <span className="text-[8px] bg-white/70 dark:bg-black/30 rounded px-1">❤️{field.healthScore}%</span>
                            </div>
                          )}
                        </div>
                      )}
                      {showSensors && field.status === 'active' && (
                        <div className="absolute bottom-1 right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                        </div>
                      )}
                      {isAlert && <div className="absolute top-1 right-1 text-sm">⚠️</div>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap gap-3 items-center">
              <span className="text-[10px] font-extrabold text-[rgb(var(--c-muted))] uppercase">Legend:</span>
              {overlay === 'crop' && Object.entries(CROP_COLORS).slice(0, 6).map(([crop, color]) => (
                <div key={crop} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
                  <span className="text-[10px] text-[rgb(var(--c-muted))]">{crop}</span>
                </div>
              ))}
              {overlay === 'moisture' && [['< 35%','#ef4444'],['35–50%','#f59e0b'],['50–70%','#22c55e'],['> 70%','#3b82f6']].map(([l, c]) => (
                <div key={l} className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm" style={{ backgroundColor: c }} /><span className="text-[10px] text-[rgb(var(--c-muted))]">{l}</span></div>
              ))}
              {overlay === 'health' && [['< 50%','#ef4444'],['50–70%','#f59e0b'],['70–85%','#22c55e'],['> 85%','#10b981']].map(([l, c]) => (
                <div key={l} className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm" style={{ backgroundColor: c }} /><span className="text-[10px] text-[rgb(var(--c-muted))]">{l}</span></div>
              ))}
              {overlay === 'zone' && [['North','#3b82f6'],['South','#22c55e'],['East','#f59e0b'],['West','#8b5cf6']].map(([l, c]) => (
                <div key={l} className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm" style={{ backgroundColor: c }} /><span className="text-[10px] text-[rgb(var(--c-muted))]">{l}</span></div>
              ))}
              <div className="flex items-center gap-1.5 ml-4">
                <div className="w-4 h-4 bg-blue-500 rounded-full" /><span className="text-[10px] text-[rgb(var(--c-muted))]">Sensor</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm">⚠️</span><span className="text-[10px] text-[rgb(var(--c-muted))]">Alert</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FIELD LIST */}
      {tab === 'list' && (<>
        <FilterBar filters={[search, filterZone, filterCrop, filterStatus]} onClear={() => { setSearch(''); setFilterZone(''); setFilterCrop(''); setFilterStatus(''); }} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search fields..." className="flex-1 min-w-44" />
          <Select value={filterZone} onChange={e => setFilterZone(e.target.value)} className="w-28"><option value="">All Zones</option>{zones.map(z => <option key={z}>{z}</option>)}</Select>
          <Select value={filterCrop} onChange={e => setFilterCrop(e.target.value)} className="w-32"><option value="">All Crops</option>{CROPS.map(c => <option key={c}>{c}</option>)}</Select>
          <Select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-36"><option value="">All Status</option>{STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</Select>
        </FilterBar>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(field => (
            <div key={field._id} onClick={() => { setSelected(field); setDetailOpen(true); }}
              className="bg-[rgb(var(--c-surface))] border-2 border-[rgb(var(--c-border))] rounded-2xl overflow-hidden hover:shadow-lg transition cursor-pointer"
              style={{ borderTopColor: CROP_COLORS[field.crop] || '#94a3b8', borderTopWidth: 4 }}>
              <div className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-extrabold text-base text-[rgb(var(--c-text))]">{field.name}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{field.zone} Zone · {field.soilType}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-[rgb(var(--c-text))]">{field.size} ha</p>
                    <Badge color={STATUS_COLORS[field.status] || 'gray'} dot size="xs">{field.status.replace('_', ' ')}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-5 h-5 rounded-full" style={{ backgroundColor: CROP_COLORS[field.crop] || '#94a3b8' }} />
                  <span className="text-sm font-bold text-[rgb(var(--c-text))]">{field.crop}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-[rgb(var(--c-bg))] rounded-xl p-2">
                    <p className={`text-lg font-extrabold ${healthColor(field.healthScore)}`}>{field.healthScore}%</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">Health</p>
                  </div>
                  <div className="bg-[rgb(var(--c-bg))] rounded-xl p-2">
                    <p className={`text-lg font-extrabold ${moistureColor(field.moistureLevel)}`}>{field.moistureLevel}%</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">Moisture</p>
                  </div>
                  <div className="bg-[rgb(var(--c-bg))] rounded-xl p-2">
                    <p className="text-lg font-extrabold text-purple-600">{field.soilPh}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">pH</p>
                  </div>
                </div>
                <p className="text-[10px] text-[rgb(var(--c-muted))] mt-3 truncate">🕐 {field.lastActivity}</p>
              </div>
            </div>
          ))}
          <button onClick={() => { setForm({ name:'', crop:'Rice', size:'', soilType:'Loam', status:'active', zone:'North', lat:'', lng:'', notes:'', soilPh:'', gridX:1, gridY:1, gridW:2, gridH:2 }); setCreateOpen(true); }}
            className="border-2 border-dashed border-[rgb(var(--c-border))] rounded-2xl flex flex-col items-center justify-center gap-2 p-8 text-[rgb(var(--c-muted))] hover:border-green-400 hover:text-green-600 transition min-h-40">
            <Plus className="w-8 h-8" />
            <p className="font-bold text-sm">Add New Field</p>
          </button>
        </div>
      </>)}

      {/* ZONE VIEW */}
      {tab === 'satellite' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {zones.map(zone => {
              const zFields = fields.filter(f => f.zone === zone);
              const avgH = Math.round(zFields.reduce((a, f) => a + f.healthScore, 0) / zFields.length);
              const totalArea = zFields.reduce((a, f) => a + f.size, 0).toFixed(1);
              const zoneColors = { North:'blue', South:'green', East:'amber', West:'purple' };
              return (
                <DataCard key={zone} title={`${zone} Zone`}>
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-[rgb(var(--c-muted))]">Fields</span><span className="font-extrabold text-[rgb(var(--c-text))]">{zFields.length}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[rgb(var(--c-muted))]">Total Area</span><span className="font-extrabold text-[rgb(var(--c-text))]">{totalArea} ha</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[rgb(var(--c-muted))]">Avg Health</span>
                      <span className={`font-extrabold ${healthColor(avgH)}`}>{avgH}%</span>
                    </div>
                    <div className="space-y-1">
                      {zFields.map(f => (
                        <div key={f._id} className="flex items-center gap-2 text-[10px]">
                          <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CROP_COLORS[f.crop] }} />
                          <span className="flex-1 truncate font-semibold text-[rgb(var(--c-text))]">{f.name}</span>
                          <span className="text-[rgb(var(--c-muted))]">{f.crop}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </DataCard>
              );
            })}
          </div>
        </div>
      )}

      {/* METRICS */}
      {tab === 'metrics' && (
        <div className="space-y-4">
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                {['Field','Crop','Zone','Area','Health','Moisture','pH','Status','GPS'].map(h => <th key={h} className="px-3 py-2.5 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-[rgb(var(--c-border))]">
                {fields.map(f => (
                  <tr key={f._id} className="hover:bg-[rgb(var(--c-bg))] cursor-pointer transition" onClick={() => { setSelected(f); setDetailOpen(true); }}>
                    <td className="px-3 py-3 font-extrabold text-[rgb(var(--c-text))]">{f.name}</td>
                    <td className="px-3 py-3"><div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CROP_COLORS[f.crop] }} />{f.crop}</div></td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{f.zone}</td>
                    <td className="px-3 py-3 font-bold text-[rgb(var(--c-text))]">{f.size} ha</td>
                    <td className="px-3 py-3"><span className={`font-extrabold ${healthColor(f.healthScore)}`}>{f.healthScore}%</span></td>
                    <td className="px-3 py-3"><span className={`font-extrabold ${moistureColor(f.moistureLevel)}`}>{f.moistureLevel}%</span></td>
                    <td className="px-3 py-3 text-purple-600 font-bold">{f.soilPh}</td>
                    <td className="px-3 py-3"><Badge color={STATUS_COLORS[f.status] || 'gray'} dot size="xs">{f.status.replace('_', ' ')}</Badge></td>
                    <td className="px-3 py-3 font-mono text-[rgb(var(--c-muted))] text-[9px]">{f.lat.toFixed(3)}, {f.lng.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Field Detail Modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.name} subtitle={`${selected?.zone} Zone · ${selected?.soilType} · ${selected?.size} ha`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status] || 'gray'} dot size="sm">{selected.status.replace('_', ' ')}</Badge>
              <Badge color="green" size="sm">🌱 {selected.crop}</Badge>
              <Badge color="blue" size="sm">📍 {selected.zone} Zone</Badge>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-4"><p className={`text-4xl font-black ${healthColor(selected.healthScore)}`}>{selected.healthScore}%</p><p className="text-xs text-[rgb(var(--c-muted))]">Health Score</p></div>
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-4"><p className={`text-4xl font-black ${moistureColor(selected.moistureLevel)}`}>{selected.moistureLevel}%</p><p className="text-xs text-[rgb(var(--c-muted))]">Soil Moisture</p></div>
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-4"><p className="text-4xl font-black text-purple-600">{selected.soilPh}</p><p className="text-xs text-[rgb(var(--c-muted))]">Soil pH</p></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Crop', selected.crop], ['Soil Type', selected.soilType], ['Size', `${selected.size} ha`], ['Zone', selected.zone], ['GPS', `${selected.lat?.toFixed(4)}, ${selected.lng?.toFixed(4)}`], ['Last Activity', selected.lastActivity]].map(([l, v]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))] mt-0.5">{v}</p></div>
              ))}
            </div>
            {selected.notes && <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3"><p className="text-xs font-bold text-amber-700 mb-1">📝 Notes</p><p className="text-xs text-[rgb(var(--c-muted))]">{selected.notes}</p></div>}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button onClick={() => { setDetailOpen(false); setForm({ ...selected, size: String(selected.size), soilPh: String(selected.soilPh), lat: String(selected.lat), lng: String(selected.lng) }); setEditOpen(true); }} icon={<Edit className="w-4 h-4" />}>Edit Field</Button>
              <Button variant="secondary" onClick={() => toast.success('Field activity log opened!')}>Activity Log</Button>
              <Button variant="danger" className="ml-auto" onClick={() => { setDetailOpen(false); setDeleteOpen(true); }} icon={<Trash2 className="w-4 h-4" />}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add New Field" size="xl"><FieldForm onSave={handleCreate} label="Add Field" /></Modal>
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Field" subtitle={selected?.name} size="xl"><FieldForm onSave={handleEdit} label="Save Changes" /></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Remove Field" message={`Remove "${selected?.name}" from the farm map? All associated data will be archived.`} icon="🗺️" />
      {/* ZONE MANAGEMENT — v11 */}
      {tab === 'zone_mgmt' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">📐 Farm Zone Management</h3><p className="text-xs text-[rgb(var(--c-muted))]">Define management zones within fields based on soil variability, yield history, and sensor data</p></div>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={() => toast.success('Zone creator opened')}>Create Zone</Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Zones','24 defined','blue'],['High Potential Zones','8 (Premium)','green'],['Low Potential Zones','4 (Remediation)','amber'],['Zone Data Coverage','82%','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📐 Management Zones by Field">
              <div className="space-y-4">
                {[
                  {
                    field:'Field X (4.2 ha)',
                    zones:[
                      { name:'Zone X-A', size:1.8, type:'high_potential', soil:'Sandy loam', yield:'12.4 t/ha', action:'Maximum input' },
                      { name:'Zone X-B', size:1.4, type:'medium', soil:'Clay loam', yield:'9.8 t/ha', action:'Standard input' },
                      { name:'Zone X-C', size:1.0, type:'transition', soil:'Sandy clay', yield:'7.2 t/ha', action:'Soil amendment' },
                    ]
                  },
                  {
                    field:'Field M (3.1 ha)',
                    zones:[
                      { name:'Zone M-A', size:1.2, type:'high_potential', soil:'Silty loam', yield:'11.2 t/ha', action:'Maximum input' },
                      { name:'Zone M-B', size:0.9, type:'low_potential', soil:'Heavy clay', yield:'5.8 t/ha', action:'Drainage + lime' },
                      { name:'Zone M-C', size:1.0, type:'medium', soil:'Loam', yield:'8.4 t/ha', action:'Standard input' },
                    ]
                  },
                ].map(f => (
                  <div key={f.field} className="space-y-2">
                    <p className="font-extrabold text-xs text-[rgb(var(--c-text))]">{f.field}</p>
                    {f.zones.map(z => (
                      <div key={z.name} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                        <div className={`w-3 h-3 rounded shrink-0 ${z.type === 'high_potential' ? 'bg-green-500' : z.type === 'medium' ? 'bg-blue-400' : z.type === 'transition' ? 'bg-amber-400' : 'bg-red-400'}`}/>
                        <div className="flex-1">
                          <div className="flex items-center gap-2"><p className="text-xs font-bold">{z.name}</p><Badge color={z.type === 'high_potential' ? 'green' : z.type === 'low_potential' ? 'red' : 'blue'} size="xs">{z.type.replace('_',' ')}</Badge></div>
                          <p className="text-[9px] text-[rgb(var(--c-muted))]">{z.size}ha · {z.soil} · {z.yield} avg yield</p>
                        </div>
                        <span className="text-[9px] font-bold text-green-600 text-right shrink-0">{z.action}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🎯 Variable Rate Application (VRA) Plans">
              <div className="space-y-4">
                <p className="text-xs text-[rgb(var(--c-muted))]">Apply different input rates per zone to optimize cost and yield. Average saving: 18% on fertilizer.</p>
                <div className="space-y-3">
                  {[
                    { name:'VRA Nitrogen — All Fields', zones:8, savings:'₦42,000 (18%)', status:'active', date:'Oct 14, 2023' },
                    { name:'VRA Phosphorus — Field M', zones:3, savings:'₦12,400 (22%)', status:'active', date:'Oct 10, 2023' },
                    { name:'VRA Lime Application — Field E', zones:4, savings:'₦8,200 (15%)', status:'scheduled', date:'Oct 20, 2023' },
                    { name:'VRA Irrigation — Field X', zones:3, savings:'28,000L water/season', status:'active', date:'Ongoing' },
                  ].map(v => (
                    <div key={v.name} className={`p-3 rounded-xl border ${v.status === 'active' ? 'border-green-200 bg-green-50/10' : 'border-amber-200 bg-amber-50/10'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-extrabold text-xs">{v.name}</p>
                        <Badge color={v.status === 'active' ? 'green' : 'amber'} size="xs">{v.status}</Badge>
                      </div>
                      <div className="flex gap-3 text-[9px]">
                        <span className="text-[rgb(var(--c-muted))]">{v.zones} zones · {v.date}</span>
                        <span className="font-bold text-green-600">Saved: {v.savings}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <Button fullWidth size="sm" onClick={() => toast.success('VRA prescription generator opened')}>Create New VRA Prescription</Button>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* MICROCLIMATE — v11 */}
      {tab === 'microclimate' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌡️ Field-Level Microclimate Monitoring" message="Hyper-local weather data from on-farm sensors enables precision decisions. Compare microclimate variations across fields." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Temp Range (fields)','24–34°C','amber'],['Humidity Range','58–82%','blue'],['Wind Variation','2–12 km/h','teal'],['Frost Risk Today','None','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 Microclimate Comparison — All Fields — 14:00 Today">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Field','Air Temp','Humidity','Wind','UV Index','Soil Temp','Soil VWC','Evapotrans.','Notes'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { field:'Field X', airT:28.2, rh:68, wind:4.2, uv:7, soilT:24.8, swc:62, et:5.2, note:'Optimal growing conditions' },
                    { field:'Field M', airT:31.4, rh:58, wind:8.1, uv:8, soilT:28.4, swc:32, et:7.8, note:'⚠️ Heat stress risk, low moisture' },
                    { field:'Field Z', airT:26.8, rh:76, wind:2.4, uv:6, soilT:22.6, swc:74, et:4.1, note:'Sheltered, cool — ideal for cabbage' },
                    { field:'Field K', airT:29.6, rh:64, wind:6.8, uv:7, soilT:26.8, swc:54, et:6.4, note:'Good conditions, monitor humidity' },
                    { field:'Field E', airT:34.2, rh:48, wind:12.4, uv:9, soilT:32.1, swc:22, et:11.2, note:'🚨 Drought stress — irrigate ASAP' },
                    { field:'Field A', airT:27.4, rh:72, wind:3.2, uv:6, soilT:24.2, swc:48, et:4.8, note:'Preparing — no crop' },
                  ].map(f => (
                    <tr key={f.field} className={`hover:bg-[rgb(var(--c-bg))] ${f.swc < 30 ? 'bg-red-50/20 dark:bg-red-900/5' : ''}`}>
                      <td className="px-2 py-2 font-extrabold">{f.field}</td>
                      <td className="px-2 py-2"><span className={f.airT > 32 ? 'text-red-500 font-bold' : ''}>{f.airT}°C</span></td>
                      <td className="px-2 py-2">{f.rh}%</td>
                      <td className="px-2 py-2">{f.wind} km/h</td>
                      <td className="px-2 py-2"><span className={f.uv >= 8 ? 'text-amber-500 font-bold' : ''}>{f.uv}</span></td>
                      <td className="px-2 py-2">{f.soilT}°C</td>
                      <td className="px-2 py-2"><span className={f.swc < 30 ? 'text-red-500 font-extrabold' : 'text-blue-600 font-bold'}>{f.swc}%</span></td>
                      <td className="px-2 py-2"><span className={f.et > 9 ? 'text-red-500 font-bold' : ''}>{f.et} mm/d</span></td>
                      <td className="px-2 py-2 text-[9px] text-[rgb(var(--c-muted))] max-w-28 truncate">{f.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* SEASONAL PLANNING — v11 */}
      {tab === 'planning' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">📅 Seasonal Land Use Planner</h3><p className="text-xs text-[rgb(var(--c-muted))]">Plan crop rotations and field allocations across all seasons</p></div>
            <Button size="sm" onClick={() => toast.success('Season plan saved')}>Save Plan</Button>
          </div>
          <DataCard title="📊 Field Allocation — Next 3 Seasons">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  <th className="px-3 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">Field</th>
                  <th className="px-3 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">Current (Oct–Jan)</th>
                  <th className="px-3 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">Next (Feb–May)</th>
                  <th className="px-3 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">Season 3 (Jun–Sep)</th>
                  <th className="px-3 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">Rotation Logic</th>
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { field:'Field X', s1:'🌾 Rice', s2:'🥬 Cabbage', s3:'🌱 Legume (fallow)', logic:'Legume rest restores N after heavy rice season' },
                    { field:'Field M', s1:'🥔 Potato', s2:'🌾 Maize', s3:'🥔 Potato', logic:'Alternate potato/maize breaks pest cycles' },
                    { field:'Field Z', s1:'🥬 Cabbage', s2:'🍅 Tomato', s3:'🌽 Sweet Corn', logic:'Brassica → Solanaceae → Grass rotation' },
                    { field:'Field K', s1:'🌶️ Chilli', s2:'🌱 Cover crop', s3:'🥜 Groundnut', logic:'Legume fixes N, reduces input cost next cycle' },
                    { field:'Field E', s1:'🌱 Fallow + lime', s2:'🌾 Rice (trial)', s3:'🌶️ Chilli', logic:'Remediation season — lime + organic matter' },
                    { field:'Field A', s1:'🥬 Preparing', s2:'🍅 Tomato (greenhouse)', s3:'🥬 Cabbage', logic:'Greenhouse pilot to test high-value crops' },
                  ].map(f => (
                    <tr key={f.field} className="hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-3 py-3 font-extrabold">{f.field}</td>
                      <td className="px-3 py-3 font-semibold">{f.s1}</td>
                      <td className="px-3 py-3 font-semibold text-blue-600">{f.s2}</td>
                      <td className="px-3 py-3 font-semibold text-purple-600">{f.s3}</td>
                      <td className="px-3 py-3 text-[9px] text-[rgb(var(--c-muted))]">{f.logic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}


      {tab === 'infrastructure_map' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏗️ Farm Infrastructure Map" message="Map all permanent infrastructure: boreholes, irrigation mains, access roads, storage buildings, equipment sheds, and power lines." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Infrastructure Items','42 mapped','green'],['Borehole Capacity','12,000 L/hr','teal'],['Irrigation Mains','2.4 km','blue'],['Roads & Tracks','3.8 km','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🏗️ Infrastructure Asset Register">
            <DataTable
              columns={[
                {key:'asset',label:'Asset'},
                {key:'type',label:'Type',render:v=><Badge color="blue" size="xs">{v}</Badge>},
                {key:'location',label:'Location'},
                {key:'installed',label:'Installed'},
                {key:'condition',label:'Condition',render:v=><Badge color={v==='good'?'green':v==='fair'?'amber':'red'} size="xs">{v}</Badge>},
                {key:'value',label:'Value',render:v=><span className="font-mono">₦{v?.toLocaleString()}</span>},
                {key:'maintenance',label:'Next Service'},
              ]}
              rows={[
                {asset:'Main borehole (100m)',type:'Water',location:'Farm center',installed:'2020',condition:'good',value:480000,maintenance:'Jan 2024 pump service'},
                {asset:'Solar water pump 3kW',type:'Water',location:'Borehole',installed:'2021',condition:'good',value:180000,maintenance:'Annual Oct 2024'},
                {asset:'5000L water storage tank',type:'Water',location:'Farm center',installed:'2020',condition:'good',value:48000,maintenance:'Annual clean Oct'},
                {asset:'Drip irrigation mainline (1.8km)',type:'Irrigation',location:'Fields X,M,Z,K',installed:'2022',condition:'good',value:280000,maintenance:'Annual Nov flush'},
                {asset:'Irrigation pump (2.2kW)',type:'Irrigation',location:'Field X',installed:'2021',condition:'fair',value:84000,maintenance:'Replace impeller Nov 2023'},
                {asset:'Farm office + storage (80m²)',type:'Building',location:'Farm entrance',installed:'2020',condition:'good',value:1200000,maintenance:'Roof inspection Dec'},
                {asset:'Chemical store (15m²)',type:'Building',location:'Farm center',installed:'2020',condition:'fair',value:180000,maintenance:'Add secondary containment Oct 25'},
                {asset:'Equipment shed (40m²)',type:'Building',location:'Farm center',installed:'2021',condition:'good',value:480000,maintenance:'Annual Jan'},
                {asset:'Cold room (5-tonne)',type:'Cold Chain',location:'Farm center',installed:'2022',condition:'good',value:840000,maintenance:'Compressor service Nov 2023'},
                {asset:'20kVA diesel generator',type:'Power',location:'Farm center',installed:'2020',condition:'fair',value:480000,maintenance:'Oil change Nov — 250hr service'},
              ]}
            />
          </DataCard>
        </div>
      )}

    </div>
  );
}
