import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, LayoutGrid, List, Map, Download, Droplets, Thermometer, Wind, Activity, Camera, FileText, AlertTriangle, TrendingUp, Calendar, Eye, Zap, RefreshCw } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { PageHeader, StatCard, Table, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Pagination, SearchInput, Tabs, ProgressBar, DataCard, Toggle, AlertBanner, EmptyState, NumberInput, MultiSelect, Timeline, ScoreCard, FilterBar, GaugeChart, LiveBadge, MiniCalendar, TagInput, ActivityFeed } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const STATUSES = ['active','fallow','preparing','harvested','resting','quarantine'];
const SOIL_TYPES = ['clay','sandy','loam','silt','peat','chalk','clay-loam','sandy-loam'];
const CROPS = ['Rice','Maize','Chilli','Cabbage','Tomato','Cassava','Yam','Groundnut','Soybean','Cowpea','Sorghum','Wheat','Potato'];
const IRRIG = ['drip','sprinkler','flood','furrow','subsurface-drip','manual','none'];
const STATUS_COLORS = { active:'green', fallow:'gray', preparing:'blue', harvested:'amber', resting:'purple', quarantine:'red' };
const GRID_STATUS = ['empty','preparing','planted','growing','ready','harvested'];
const GRID_COLORS = { empty:'#e5e7eb', preparing:'#fef3c7', planted:'#bbf7d0', growing:'#4ade80', ready:'#16a34a', harvested:'#9ca3af' };
const GRID_EMOJIS = { planted:'🌱', growing:'🌿', ready:'✓', harvested:'🌾', preparing:'⛏', empty:'' };
const ACTIVITY_TYPES = ['planting','irrigation','fertilizing','spraying','weeding','harvesting','soil_prep','scouting','maintenance'];

const DEFAULT_FORM = {
  name:'', code:'', size:'', location:'', gps:'', soilType:'loam', status:'active', currentCrop:'', previousCrop:'',
  irrigationType:'drip', healthScore:75, phLevel:6.5, nitrogenLevel:0, phosphorusLevel:0, potassiumLevel:0,
  organicMatter:0, drainage:'good', slope:'flat', notes:'', assignedTo:[], tags:''
};

export default function FieldPage() {
  const toast = useToast();
  const [fields, setFields] = useState(mockFields);
  const [view, setView] = useState('grid');
  const [tab, setTab] = useState('fields');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [sensorOpen, setSensorOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [activityForm, setActivityForm] = useState({ type:'irrigation', description:'', date:new Date().toISOString().split('T')[0], duration:'', notes:'' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCrop, setFilterCrop] = useState('');
  const [filterSoil, setFilterSoil] = useState('');
  const [page, setPage] = useState(1);
  const [detailTab, setDetailTab] = useState('overview');
  const [gridBrush, setGridBrush] = useState('planted');

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = useMemo(() => fields.filter(f => {
    if (search && !f.name.toLowerCase().includes(search.toLowerCase()) && !f.code.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && f.status !== filterStatus) return false;
    if (filterCrop && f.currentCrop !== filterCrop) return false;
    if (filterSoil && f.soilType !== filterSoil) return false;
    return true;
  }), [fields, search, filterStatus, filterCrop, filterSoil]);

  const stats = useMemo(() => ({
    total: fields.length,
    active: fields.filter(f => f.status === 'active').length,
    totalHa: fields.reduce((a,f) => a+f.size, 0).toFixed(1),
    avgHealth: Math.round(fields.reduce((a,f) => a+f.healthScore, 0) / fields.length),
    highRisk: fields.filter(f => f.pestRisk === 'high' || f.pestRisk === 'critical').length,
    irrigating: fields.filter(f => f.waterStatus === 'optimal').length,
  }), [fields]);

  const openCreate = () => { setForm(DEFAULT_FORM); setCreateOpen(true); };
  const openDetail = (f) => { setSelected(f); setDetailTab('overview'); setDetailOpen(true); };
  const openEdit = (f) => {
    setSelected(f);
    setForm({ name:f.name, code:f.code, size:String(f.size), location:f.location||'', gps:f.gps||'', soilType:f.soilType, status:f.status, currentCrop:f.currentCrop||'', previousCrop:f.previousCrop||'', irrigationType:f.irrigationType, healthScore:f.healthScore, phLevel:f.phLevel||6.5, nitrogenLevel:f.nitrogenLevel||0, phosphorusLevel:f.phosphorusLevel||0, potassiumLevel:f.potassiumLevel||0, organicMatter:f.organicMatter||0, drainage:f.drainage||'good', slope:f.slope||'flat', notes:f.notes||'', assignedTo:f.assignedTo||[], tags:f.tags?.join(', ')||'' });
    setEditOpen(true);
  };
  const openGrid = (f) => { setSelected({ ...f, grid: f.grid.map(r => [...r]) }); setGridOpen(true); };
  const openActivity = (f) => { setSelected(f); setActivityOpen(true); };
  const openSensor = (f) => { setSelected(f); setSensorOpen(true); };

  const handleCreate = async () => {
    if (!form.name || !form.code || !form.size) return toast.error('Name, code, and size are required.');
    setSaving(true);
    try {
      const nf = { ...form, _id: String(Date.now()), size: parseFloat(form.size), healthScore: parseInt(form.healthScore), grid: Array(6).fill(null).map(()=>Array(5).fill('empty')), waterUsageToday:0, pestRisk:'low', waterStatus:'optimal', activities:[], soilHistory:[], tags:form.tags?form.tags.split(',').map(t=>t.trim()).filter(Boolean):[], createdAt:new Date().toISOString() };
      setFields(p => [nf, ...p]);
      setCreateOpen(false); setForm(DEFAULT_FORM);
      toast.success(`Field "${form.name}" created!`);
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setFields(p => p.map(f => f._id === selected._id ? { ...f, ...form, size: parseFloat(form.size), healthScore: parseInt(form.healthScore), tags:form.tags?form.tags.split(',').map(t=>t.trim()).filter(Boolean):[] } : f));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Field updated!');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setFields(p => p.filter(f => f._id !== selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Field deleted.');
    } finally { setDeleting(false); }
  };

  const handleGridSave = async () => {
    setSaving(true);
    try {
      setFields(p => p.map(f => f._id === selected._id ? { ...f, grid: selected.grid } : f));
      setGridOpen(false);
      toast.success('Plot grid updated!');
    } finally { setSaving(false); }
  };

  const paintCell = (ri, ci) => {
    setSelected(p => ({ ...p, grid: p.grid.map((row, r) => r === ri ? row.map((cell, c) => c === ci ? gridBrush : cell) : row) }));
  };

  const handleAddActivity = async () => {
    if (!activityForm.type || !activityForm.date) return toast.error('Type and date required.');
    const act = { ...activityForm, id: String(Date.now()), recordedAt: new Date().toISOString() };
    setFields(p => p.map(f => f._id === selected._id ? { ...f, activities: [act, ...(f.activities||[])] } : f));
    setSelected(p => ({ ...p, activities: [act, ...(p.activities||[])] }));
    setActivityOpen(false);
    setActivityForm({ type:'irrigation', description:'', date:new Date().toISOString().split('T')[0], duration:'', notes:'' });
    toast.success('Activity logged!');
  };

  const updateHealthScore = (fieldId, delta) => {
    setFields(p => p.map(f => f._id === fieldId ? { ...f, healthScore: Math.min(100, Math.max(0, f.healthScore + delta)) } : f));
    toast.success(`Health score updated.`);
  };

  const exportCSV = () => {
    const csv = ['Name,Code,Size(ha),Status,Crop,Soil,Health%,Irrigation,Pest Risk,Location'].concat(
      fields.map(f=>`"${f.name}","${f.code}","${f.size}","${f.status}","${f.currentCrop||''}","${f.soilType}","${f.healthScore}","${f.irrigationType}","${f.pestRisk}","${f.location||''}"`)
    ).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='fields.csv';a.click();
    toast.success('Exported!');
  };

  const FieldForm = ({ onSave, label }) => (
    <div className="space-y-5">
      {/* Basic Info */}
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3 flex items-center gap-2"><span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-[10px]">1</span>Basic Information</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Field Name" required><Input value={form.name} onChange={e=>setF('name',e.target.value)} placeholder="e.g. North Paddock" autoFocus /></FormField>
          <FormField label="Field Code" required hint="3–5 uppercase letters"><Input value={form.code} onChange={e=>setF('code',e.target.value.toUpperCase().slice(0,5))} placeholder="e.g. FX" /></FormField>
          <FormField label="Size (hectares)" required><Input type="number" value={form.size} onChange={e=>setF('size',e.target.value)} min="0" step="0.1" suffix="ha" /></FormField>
          <FormField label="Status"><Select value={form.status} onChange={e=>setF('status',e.target.value)}>{STATUSES.map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
          <FormField label="Location / Zone"><Input value={form.location} onChange={e=>setF('location',e.target.value)} placeholder="e.g. North Block A" /></FormField>
          <FormField label="GPS Coordinates" hint="lat, lng"><Input value={form.gps} onChange={e=>setF('gps',e.target.value)} placeholder="9.0765, 7.3986" /></FormField>
        </div>
      </div>

      {/* Crops */}
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3 flex items-center gap-2"><span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-[10px]">2</span>Crop Information</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Current Crop"><Select value={form.currentCrop} onChange={e=>setF('currentCrop',e.target.value)}><option value="">None / Fallow</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
          <FormField label="Previous Crop"><Select value={form.previousCrop} onChange={e=>setF('previousCrop',e.target.value)}><option value="">Unknown</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
        </div>
      </div>

      {/* Soil */}
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3 flex items-center gap-2"><span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-[10px]">3</span>Soil Properties</p>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Soil Type"><Select value={form.soilType} onChange={e=>setF('soilType',e.target.value)}>{SOIL_TYPES.map(s=><option key={s}>{s}</option>)}</Select></FormField>
          <FormField label="Drainage"><Select value={form.drainage} onChange={e=>setF('drainage',e.target.value)}>{['excellent','good','moderate','poor','waterlogged'].map(d=><option key={d} className="capitalize">{d}</option>)}</Select></FormField>
          <FormField label="Slope"><Select value={form.slope} onChange={e=>setF('slope',e.target.value)}>{['flat','gentle','moderate','steep'].map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
          <FormField label="pH Level" hint="6.0–7.5 optimal"><Input type="number" value={form.phLevel} onChange={e=>setF('phLevel',e.target.value)} min="0" max="14" step="0.1" suffix="pH" /></FormField>
          <FormField label="Nitrogen (kg/ha)"><Input type="number" value={form.nitrogenLevel} onChange={e=>setF('nitrogenLevel',e.target.value)} min="0" suffix="kg/ha" /></FormField>
          <FormField label="Organic Matter %"><Input type="number" value={form.organicMatter} onChange={e=>setF('organicMatter',e.target.value)} min="0" max="100" step="0.1" suffix="%" /></FormField>
        </div>
      </div>

      {/* Irrigation & Health */}
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3 flex items-center gap-2"><span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-[10px]">4</span>Irrigation & Health</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Irrigation Type"><Select value={form.irrigationType} onChange={e=>setF('irrigationType',e.target.value)}>{IRRIG.map(i=><option key={i}>{i}</option>)}</Select></FormField>
          <FormField label={`Health Score: ${form.healthScore}%`} hint={form.healthScore >= 80 ? '🟢 Excellent' : form.healthScore >= 60 ? '🟡 Good' : form.healthScore >= 40 ? '🟠 Fair' : '🔴 Poor'}>
            <input type="range" min="0" max="100" value={form.healthScore} onChange={e=>setF('healthScore',parseInt(e.target.value))} className="w-full accent-green-600" />
            <div className="flex justify-between text-[9px] text-[rgb(var(--c-muted))]"><span>0</span><span className="font-bold text-green-600">{form.healthScore}%</span><span>100</span></div>
          </FormField>
        </div>
      </div>

      <FormField label="Tags (comma-separated)"><Input value={form.tags} onChange={e=>setF('tags',e.target.value)} placeholder="organic, certified, demo-plot" /></FormField>
      <FormField label="Notes"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={3} maxLength={500} placeholder="Field-specific observations, history, or reminders..." /></FormField>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  const FieldCard = ({ field }) => {
    const hc = field.healthScore >= 80 ? 'text-green-500' : field.healthScore >= 60 ? 'text-amber-500' : 'text-red-500';
    const cropEmojis = { Rice:'🌾', Maize:'🌽', Chilli:'🌶️', Cabbage:'🥬', Tomato:'🍅', Cassava:'🍠', Yam:'🍠', Groundnut:'🥜', Soybean:'🫘', Sorghum:'🌾' };
    const riskColors = { none:'text-gray-400', low:'text-green-500', medium:'text-amber-500', high:'text-red-500', critical:'text-red-600' };
    const planted = field.grid.flat().filter(c=>['planted','growing','ready'].includes(c)).length;
    const total = field.grid.flat().length;
    return (
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all group cursor-pointer" onClick={()=>openDetail(field)}>
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] font-extrabold bg-green-600 text-white px-2 py-0.5 rounded-full">{field.code}</span>
              <Badge color={STATUS_COLORS[field.status]||'gray'} size="xs">{field.status}</Badge>
              {field.pestRisk === 'high' || field.pestRisk === 'critical' ? <Badge color="red" size="xs" dot pulse>⚠ {field.pestRisk}</Badge> : null}
            </div>
            <p className="text-sm font-extrabold text-[rgb(var(--c-text))]">{field.name}</p>
            {field.currentCrop && <p className="text-xs text-[rgb(var(--c-muted))]">{cropEmojis[field.currentCrop]||'🌱'} {field.currentCrop}</p>}
          </div>
          <div className="text-right">
            <p className="text-sm font-extrabold text-[rgb(var(--c-text))]">{field.size} ha</p>
            {field.location && <p className="text-[10px] text-[rgb(var(--c-muted))]">📍{field.location}</p>}
          </div>
        </div>

        {/* Interactive mini grid */}
        <div className="grid gap-0.5 mb-3 rounded-xl overflow-hidden border border-[rgb(var(--c-border))]" style={{ gridTemplateColumns:`repeat(${field.grid[0]?.length||5},1fr)` }}>
          {field.grid.flatMap((row, ri) => row.map((cell, ci) => (
            <div key={`${ri}-${ci}`} className="aspect-square flex items-center justify-center text-[8px]" style={{ backgroundColor:GRID_COLORS[cell]||GRID_COLORS.empty }} title={cell}>{GRID_EMOJIS[cell]||''}</div>
          )))}
        </div>

        {/* Metrics */}
        <div className="space-y-2 mb-3">
          <div className="flex items-center justify-between text-xs"><span className="text-[rgb(var(--c-muted))]">Health</span><span className={`font-extrabold ${hc}`}>{field.healthScore}%</span></div>
          <ProgressBar value={field.healthScore} max={100} color={field.healthScore>=80?'green':field.healthScore>=60?'amber':'red'} height="h-1.5" />
          {planted > 0 && <>
            <div className="flex items-center justify-between text-xs"><span className="text-[rgb(var(--c-muted))]">Plot utilization</span><span className="font-bold text-blue-600">{Math.round(planted/total*100)}%</span></div>
            <ProgressBar value={planted} max={total} color="blue" height="h-1" />
          </>}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-1 text-center text-[9px] text-[rgb(var(--c-muted))] mb-3">
          <div className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5"><p className="font-extrabold text-[rgb(var(--c-text))] text-[11px]">{field.waterUsageToday?.toLocaleString()}</p><p>L/day</p></div>
          <div className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5"><p className="font-extrabold text-[rgb(var(--c-text))] text-[11px] capitalize">{field.soilType?.split('-')[0]}</p><p>soil</p></div>
          <div className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5"><p className={`font-extrabold text-[11px] capitalize ${riskColors[field.pestRisk]||'text-gray-400'}`}>{field.pestRisk}</p><p>pest</p></div>
          <div className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5"><p className="font-extrabold text-[rgb(var(--c-text))] text-[11px]">{field.phLevel||'N/A'}</p><p>pH</p></div>
        </div>

        {/* Tags */}
        {field.tags?.length > 0 && <div className="flex flex-wrap gap-1 mb-3">{field.tags.slice(0,3).map(t=><span key={t} className="text-[9px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded-full text-[rgb(var(--c-muted))]">{t}</span>)}</div>}

        {/* Actions */}
        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e=>e.stopPropagation()}>
          <Button variant="secondary" size="xs" className="flex-1" icon={<Eye className="w-3 h-3"/>} onClick={()=>openDetail(field)}>View</Button>
          <Button variant="secondary" size="xs" icon={<LayoutGrid className="w-3 h-3"/>} onClick={()=>openGrid(field)} />
          <Button variant="secondary" size="xs" icon={<Edit className="w-3 h-3"/>} onClick={()=>openEdit(field)} />
          <button onClick={()=>{setSelected(field);setDeleteOpen(true);}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3 h-3"/></button>
        </div>
      </div>
    );
  };

  const columns = [
    { key:'code', label:'Code', render:v=><span className="font-extrabold text-green-600 text-xs bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">{v}</span> },
    { key:'name', label:'Field', render:(v,row)=>(
      <div>
        <p className="font-semibold text-sm text-[rgb(var(--c-text))]">{v}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          {row.currentCrop && <span className="text-[10px] text-[rgb(var(--c-muted))]">🌱 {row.currentCrop}</span>}
          {row.tags?.slice(0,2).map(t=><span key={t} className="text-[9px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 rounded-full text-[rgb(var(--c-muted))]">{t}</span>)}
        </div>
      </div>
    )},
    { key:'size', label:'Size', render:v=><span className="text-sm font-semibold">{v} ha</span>, sortable:true },
    { key:'status', label:'Status', render:v=><Badge color={STATUS_COLORS[v]||'gray'} dot>{v}</Badge> },
    { key:'healthScore', label:'Health', sortable:true, render:v=>(
      <div className="w-28">
        <div className="flex justify-between text-[10px] mb-0.5"><span className={v>=80?'text-green-600':v>=60?'text-amber-500':'text-red-500'}>{v}%</span></div>
        <ProgressBar value={v} max={100} color={v>=80?'green':v>=60?'amber':'red'} height="h-1.5" />
      </div>
    )},
    { key:'soilType', label:'Soil', render:v=><Badge color="gray" size="xs">{v}</Badge> },
    { key:'pestRisk', label:'Pest Risk', render:v=><Badge color={v==='high'?'red':v==='critical'?'red':v==='medium'?'amber':'green'} dot>{v}</Badge> },
    { key:'waterUsageToday', label:'Water', render:v=><span className="text-xs text-blue-600 font-semibold">{v?.toLocaleString()} L</span>, sortable:true },
    { key:'phLevel', label:'pH', render:v=><span className={`text-xs font-bold ${v>=6&&v<=7.5?'text-green-600':v<6?'text-red-500':'text-amber-500'}`}>{v||'N/A'}</span> },
    { key:'_a', label:'', render:(_,row)=>(
      <div className="flex gap-1 justify-end">
        <button onClick={e=>{e.stopPropagation();openDetail(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();openEdit(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();setSelected(row);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
      </div>
    )},
  ];

  const CT = ({active,payload,label}) => {
    if (!active||!payload?.length) return null;
    return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {p.value}</p>)}</div>;
  };

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Field Management" subtitle="Monitor, manage & map all farm fields with soil, crop & activity tracking"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={exportCSV}>Export</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={openCreate}>Add Field</Button>
        </>}
      />

      {stats.highRisk > 0 && <div className="mb-4"><AlertBanner type="error" title={`${stats.highRisk} field${stats.highRisk>1?'s':''} with high pest risk`} message="Immediate scouting and treatment may be required." dismissible /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Fields" value={stats.total} color="green" />
        <StatCard label="Active" value={stats.active} color="blue" />
        <StatCard label="Total Area" value={`${stats.totalHa} ha`} color="orange" />
        <StatCard label="Avg. Health" value={`${stats.avgHealth}%`} color={stats.avgHealth>=80?'green':stats.avgHealth>=60?'amber':'red'} />
        <StatCard label="High Risk" value={stats.highRisk} color={stats.highRisk>0?'red':'green'} subtitle="pest fields" />
        <StatCard label="Well-Watered" value={stats.irrigating} color="teal" subtitle="optimal status" />
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'fields',label:'Field Cards'},{value:'analytics',label:'Analytics'},{value:'comparison',label:'Compare'},{value:'satellite',label:'🛰️ Satellite View'},{value:'monitoring',label:'📡 Smart Monitor'},{value:'drone_ops',label:'🚁 Drone Ops'},{value:'carbon_field',label:'🌍 Carbon'},{value:'soil_variability',label:'🗺️ Soil Variability'},{value:'field_timeline',label:'📅 Field History'}]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {tab === 'fields' && (<>
        <FilterBar filters={[search, filterStatus, filterCrop, filterSoil]} onClear={()=>{setSearch('');setFilterStatus('');setFilterCrop('');setFilterSoil('');}} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search fields..." className="flex-1 min-w-44" />
          <Select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-32"><option value="">All Status</option>{STATUSES.map(s=><option key={s} className="capitalize">{s}</option>)}</Select>
          <Select value={filterCrop} onChange={e=>setFilterCrop(e.target.value)} className="w-32"><option value="">All Crops</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select>
          <Select value={filterSoil} onChange={e=>setFilterSoil(e.target.value)} className="w-28"><option value="">All Soils</option>{SOIL_TYPES.map(s=><option key={s}>{s}</option>)}</Select>
          <div className="flex border border-[rgb(var(--c-border))] rounded-xl overflow-hidden">
            <button onClick={()=>setView('grid')} className={`p-2.5 transition ${view==='grid'?'bg-green-600 text-white':'text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))]'}`}><LayoutGrid className="w-4 h-4"/></button>
            <button onClick={()=>setView('list')} className={`p-2.5 transition ${view==='list'?'bg-green-600 text-white':'text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))]'}`}><List className="w-4 h-4"/></button>
          </div>
        </FilterBar>

        <div className="mt-4">
          {view === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map(f => <FieldCard key={f._id} field={f} />)}
              {filtered.length === 0 && <div className="col-span-full"><EmptyState icon="🌾" title="No fields found" message="Adjust your filters or add a new field." action={openCreate} actionLabel="Add First Field" /></div>}
            </div>
          ) : (
            <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
              <Table columns={columns} data={filtered.slice((page-1)*15,page*15)} onRowClick={openDetail} emptyMessage="No fields found." emptyIcon="🌾" />
              <div className="px-4"><Pagination page={page} pages={Math.ceil(filtered.length/15)} total={filtered.length} limit={15} onChange={setPage}/></div>
            </div>
          )}
        </div>
      </>)}

      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Field Health Comparison">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={fields.sort((a,b)=>b.healthScore-a.healthScore)} barSize={28}>
                  <XAxis dataKey="code" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[0,100]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CT/>}/>
                  <Bar dataKey="healthScore" name="Health %" radius={[6,6,0,0]}>
                    {fields.map((f,i)=><rect key={i} fill={f.healthScore>=80?'#22c55e':f.healthScore>=60?'#f59e0b':'#ef4444'}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Soil pH by Field">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={fields.filter(f=>f.phLevel)} barSize={28}>
                  <XAxis dataKey="code" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[4,9]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CT/>}/>
                  <Bar dataKey="phLevel" name="pH Level" fill="#3b82f6" radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Water Usage by Field (L/day)">
              <div className="space-y-3">
                {fields.sort((a,b)=>b.waterUsageToday-a.waterUsageToday).map(f=>(
                  <div key={f._id}>
                    <div className="flex justify-between text-xs mb-0.5"><span className="font-semibold">{f.name}</span><span className="text-blue-600 font-bold">{f.waterUsageToday?.toLocaleString()} L</span></div>
                    <ProgressBar value={f.waterUsageToday||0} max={Math.max(...fields.map(x=>x.waterUsageToday||0),1)} color="blue" height="h-1.5"/>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="Field Size Distribution">
              <div className="space-y-3">
                {[...fields].sort((a,b)=>b.size-a.size).map(f=>(
                  <div key={f._id} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-[rgb(var(--c-text))] w-8">{f.code}</span>
                    <div className="flex-1"><ProgressBar value={f.size} max={Math.max(...fields.map(x=>x.size),1)} color="green" height="h-3"/></div>
                    <span className="text-xs font-bold text-[rgb(var(--c-text))] w-14 text-right">{f.size} ha</span>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'comparison' && (
        <div className="space-y-5">
          <DataCard title="Multi-Dimensional Field Comparison">
            <ResponsiveContainer width="100%" height={320}>
              <RadarChart data={mockRadarData}>
                <PolarGrid stroke="rgb(var(--c-border))"/>
                <PolarAngleAxis dataKey="metric" tick={{fontSize:11,fill:'rgb(var(--c-muted))'}}/>
                <PolarRadiusAxis angle={30} domain={[0,100]} tick={{fontSize:8,fill:'rgb(var(--c-muted))'}}/>
                {fields.slice(0,4).map((f,i)=>(
                  <Radar key={f._id} name={f.name} dataKey={f.code} stroke={['#22c55e','#3b82f6','#f59e0b','#ef4444'][i]} fill={['#22c55e','#3b82f6','#f59e0b','#ef4444'][i]} fillOpacity={0.1} strokeWidth={2}/>
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                {['Field','Size','Status','Crop','Health','pH','Pest Risk','Water L/d','Soil'].map(h=><th key={h} className="px-3 py-2.5 text-left text-[10px] font-bold uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-[rgb(var(--c-border))]">
                {fields.map(f=>(
                  <tr key={f._id} className="hover:bg-[rgb(var(--c-bg))] transition">
                    <td className="px-3 py-2.5"><div><p className="font-bold text-[rgb(var(--c-text))]">{f.name}</p><span className="text-[9px] text-green-600 font-bold">{f.code}</span></div></td>
                    <td className="px-3 py-2.5 font-semibold text-[rgb(var(--c-text))]">{f.size} ha</td>
                    <td className="px-3 py-2.5"><Badge color={STATUS_COLORS[f.status]||'gray'} size="xs">{f.status}</Badge></td>
                    <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{f.currentCrop||'—'}</td>
                    <td className="px-3 py-2.5"><span className={`font-extrabold ${f.healthScore>=80?'text-green-500':f.healthScore>=60?'text-amber-500':'text-red-500'}`}>{f.healthScore}%</span></td>
                    <td className="px-3 py-2.5"><span className={`font-bold ${f.phLevel>=6&&f.phLevel<=7.5?'text-green-600':f.phLevel<6?'text-red-500':'text-amber-500'}`}>{f.phLevel||'N/A'}</span></td>
                    <td className="px-3 py-2.5"><Badge color={f.pestRisk==='high'?'red':f.pestRisk==='medium'?'amber':'green'} size="xs">{f.pestRisk}</Badge></td>
                    <td className="px-3 py-2.5 text-blue-600 font-semibold">{f.waterUsageToday?.toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-[rgb(var(--c-muted))] capitalize">{f.soilType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SATELLITE VIEW TAB */}
      {tab === 'satellite' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="Satellite Imagery" message="NDVI and land cover maps updated every 5 days via Sentinel-2. Last update: 3 days ago." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🛰️ NDVI Index Map — Farm Overview" headerRight={<div className="flex gap-1">{['NDVI','NDWI','RGB','Thermal'].map(m=><button key={m} onClick={()=>toast.success(`Switching to ${m} view`)} className="text-[10px] px-2 py-1 rounded-lg bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] font-bold text-[rgb(var(--c-muted))] hover:text-green-600 hover:border-green-400 transition">{m}</button>)}</div>}>
              <div className="grid grid-cols-8 gap-1 p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                {fields.map((f,fi)=>{
                  const ndvi=[0.72,0.58,0.81,0.65,0.44,0.89,0.76,0.53][fi%8];
                  const color=ndvi>0.75?'bg-green-700':ndvi>0.6?'bg-green-500':ndvi>0.45?'bg-lime-400':ndvi>0.3?'bg-yellow-400':'bg-red-400';
                  const cols=[2,3,2,3,2,3,4,2][fi%8];
                  return(
                    <div key={f._id} className={`${color} rounded-lg flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-white transition`} style={{gridColumn:`span ${cols}`,minHeight:`${40+cols*12}px`}} onClick={()=>toast.success(`NDVI: ${ndvi} — ${f.name}`)}>
                      <div className="text-center p-1">
                        <p className="text-[9px] font-extrabold text-white drop-shadow">{f.code||f.name?.slice(0,6)}</p>
                        <p className="text-[8px] text-white/90 font-bold">{ndvi}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
                {[['<0.3','bg-red-400','Bare/Stressed'],['0.3–0.45','bg-yellow-400','Sparse'],['0.45–0.6','bg-lime-400','Moderate'],['0.6–0.75','bg-green-500','Healthy'],['0.75+','bg-green-700','Very Healthy']].map(([r,c,l])=>(
                  <div key={r} className="flex items-center gap-1.5"><div className={`w-3 h-3 rounded ${c}`}/><span className="text-[9px] text-[rgb(var(--c-muted))]">{l} ({r})</span></div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 NDVI Trend — Last 90 Days">
              <div className="space-y-3">
                {fields.slice(0,5).map((f,fi)=>{
                  const scores=[0.72,0.65,0.81,0.44,0.58];
                  const trends=['+0.08','+0.03','+0.12','-0.11','+0.06'];
                  const up=[true,true,true,false,true];
                  return(
                    <div key={f._id} className="flex items-center gap-3">
                      <p className="text-xs font-extrabold text-[rgb(var(--c-text))] w-20 truncate">{f.name}</p>
                      <div className="flex-1 bg-[rgb(var(--c-bg))] rounded-full h-3 overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${scores[fi]>0.7?'bg-green-500':scores[fi]>0.5?'bg-lime-400':'bg-amber-400'}`} style={{width:`${scores[fi]*100}%`}}/>
                      </div>
                      <span className="text-xs font-extrabold text-[rgb(var(--c-text))] w-8">{scores[fi]}</span>
                      <span className={`text-[10px] font-bold w-12 text-right ${up[fi]?'text-green-600':'text-red-500'}`}>{trends[fi]}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl">
                <p className="text-xs font-extrabold text-blue-700 mb-1">🛰️ Next Satellite Pass</p>
                <p className="text-xs text-blue-600">Sentinel-2 overpass: <strong>Tomorrow 10:42 AM</strong> · Clear sky forecast · Full spectral capture expected</p>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* SMART MONITORING TAB */}
      {tab === 'monitoring' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Sensors','18','green'],['Alerts Active','3','red'],['Battery Low','2','amber'],['Last Sync','4 min ago','blue']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📡 Live Field Sensors">
              <div className="space-y-3">
                {fields.slice(0,6).map((f,i)=>{
                  const temp=[28,31,26,29,27,32][i];
                  const moisture=[42,28,65,38,55,22][i];
                  const ph=[6.2,5.8,6.7,6.4,6.1,5.5][i];
                  const battery=[87,42,95,71,63,18][i];
                  return(
                    <div key={f._id} className={`p-3.5 rounded-xl border ${moisture<30?'border-red-200 bg-red-50 dark:bg-red-900/10':battery<25?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                      <div className="flex justify-between items-center mb-2">
                        <p className="font-extrabold text-xs text-[rgb(var(--c-text))]">{f.name}</p>
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"/>
                          <span className="text-[9px] text-green-600 font-bold">LIVE</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 text-[9px]">
                        {[['🌡️',`${temp}°C`,'Temp'],[moisture<30?'💧⚠️':'💧',`${moisture}%`,'Moisture'],['🧪',`${ph} pH`,'Soil pH'],[battery<25?'🔋⚠️':'🔋',`${battery}%`,'Battery']].map(([ic,val,lbl])=>(
                          <div key={lbl} className="text-center bg-white/60 dark:bg-black/20 rounded-lg py-1.5">
                            <p className="text-base leading-none mb-0.5">{ic}</p>
                            <p className={`font-extrabold text-[rgb(var(--c-text))] ${(lbl==='Moisture'&&moisture<30)||(lbl==='Battery'&&battery<25)?'text-red-600':''}`}>{val}</p>
                            <p className="text-[rgb(var(--c-muted))]">{lbl}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </DataCard>
            <DataCard title="🚨 Smart Alerts — Active">
              <div className="space-y-3">
                {[
                  {field:'Field M',type:'Low Soil Moisture',value:'28% (threshold: 35%)',action:'Schedule irrigation today',icon:'💧',severity:'high'},
                  {field:'Field E',type:'Low Battery — Sensor SE-04',value:'18% — replace within 3 days',action:'Replace batteries this week',icon:'🔋',severity:'medium'},
                  {field:'Field Z',type:'pH Out of Range',value:'5.5 pH (optimal: 6.0–7.0)',action:'Apply lime at 1.5 t/ha',icon:'🧪',severity:'medium'},
                ].map(a=>(
                  <div key={a.field} className={`p-4 rounded-2xl border ${a.severity==='high'?'border-red-200 bg-red-50 dark:bg-red-900/10':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                    <div className="flex items-start gap-3">
                      <span className="text-2xl shrink-0">{a.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-extrabold text-xs text-[rgb(var(--c-text))]">{a.field} — {a.type}</p>
                          <Badge color={a.severity==='high'?'red':'amber'} dot size="xs">{a.severity}</Badge>
                        </div>
                        <p className="text-xs text-[rgb(var(--c-muted))] mb-1">{a.value}</p>
                        <p className="text-xs font-bold text-green-600">✅ Action: {a.action}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={()=>toast.success('Alert acknowledged!')} className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-white dark:bg-gray-800 border border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:text-green-600 hover:border-green-400 transition">Acknowledge</button>
                      <button onClick={()=>toast.success('Action assigned!')} className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition">Take Action</button>
                    </div>
                  </div>
                ))}
                {/* Automation Rules */}
                <div className="mt-2 p-3 bg-purple-50 dark:bg-purple-900/10 border border-purple-200 rounded-xl">
                  <p className="text-xs font-extrabold text-purple-700 mb-2">⚡ Active Automation Rules</p>
                  {[
                    'Auto-trigger drip irrigation when soil moisture < 30%',
                    'Send SMS alert when sensor battery < 20%',
                    'Log AI recommendation when NDVI drops > 0.15',
                  ].map(r=>(
                    <div key={r} className="flex items-center gap-2 text-[10px] text-purple-700 mb-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0"/>
                      {r}
                    </div>
                  ))}
                  <button onClick={()=>toast.success('Opening automation editor')} className="mt-2 text-[10px] font-bold text-purple-600 hover:underline">Manage Rules →</button>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}
      <Modal isOpen={detailOpen} onClose={()=>setDetailOpen(false)} title={selected?.name} subtitle={`${selected?.code} · ${selected?.size} ha · ${selected?.location||'No location set'}`} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status]||'gray'} dot>{selected.status}</Badge>
              {selected.currentCrop && <Badge color="green" size="sm">🌱 {selected.currentCrop}</Badge>}
              {selected.pestRisk !== 'none' && selected.pestRisk !== 'low' && <Badge color={selected.pestRisk==='high'||selected.pestRisk==='critical'?'red':'amber'} size="sm">⚠ {selected.pestRisk} pest risk</Badge>}
              {selected.tags?.map(t=><Badge key={t} color="gray" size="xs">{t}</Badge>)}
            </div>

            <Tabs tabs={[{value:'overview',label:'Overview'},{value:'soil',label:'Soil Data'},{value:'grid',label:'Plot Grid'},{value:'activities',label:'Activities'}]} active={detailTab} onChange={setDetailTab} variant="pills" />

            {detailTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[['Size',`${selected.size} ha`,'green'],['Health',`${selected.healthScore}%`,selected.healthScore>=80?'green':selected.healthScore>=60?'amber':'red'],['Water Today',`${selected.waterUsageToday?.toLocaleString()} L`,'blue'],['Pest Risk',selected.pestRisk,selected.pestRisk==='low'?'green':selected.pestRisk==='medium'?'amber':'red']].map(([l,v,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                      <p className="text-xs text-[rgb(var(--c-muted))] mb-0.5">{l}</p>
                      <p className={`text-xl font-extrabold capitalize text-${c}-${c==='green'?600:c==='amber'?500:c==='red'?500:600}`}>{v}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[['Soil Type',selected.soilType],['Irrigation',selected.irrigationType],['Drainage',selected.drainage||'N/A'],['Slope',selected.slope||'N/A'],['Previous Crop',selected.previousCrop||'Unknown'],['GPS',selected.gps||'Not set']].map(([l,v])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                      <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p>
                      <p className="text-sm font-semibold text-[rgb(var(--c-text))] capitalize">{v}</p>
                    </div>
                  ))}
                </div>
                {selected.notes && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-xs text-[rgb(var(--c-muted))] font-bold uppercase mb-1">Notes</p><p className="text-sm text-[rgb(var(--c-text))] leading-relaxed">{selected.notes}</p></div>}
                <div className="flex gap-2 flex-wrap">
                  <Button icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openEdit(selected);}}>Edit Field</Button>
                  <Button variant="secondary" icon={<LayoutGrid className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openGrid(selected);}}>Edit Plot Grid</Button>
                  <Button variant="secondary" icon={<Activity className="w-4 h-4"/>} onClick={()=>openActivity(selected)}>Log Activity</Button>
                  <Button variant="secondary" icon={<Zap className="w-4 h-4"/>} onClick={()=>openSensor(selected)}>Sensor Data</Button>
                </div>
              </div>
            )}

            {detailTab === 'soil' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                  {[['pH Level',selected.phLevel||'N/A','pH',selected.phLevel>=6&&selected.phLevel<=7.5?'green':'red'],['Nitrogen',selected.nitrogenLevel||0,'kg/ha','blue'],['Phosphorus',selected.phosphorusLevel||0,'kg/ha','purple'],['Potassium',selected.potassiumLevel||0,'kg/ha','amber'],['Organic Matter',`${selected.organicMatter||0}%`,'','green'],['Drainage',selected.drainage||'N/A','','teal']].map(([l,v,unit,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-4 text-center">
                      <p className="text-[10px] text-[rgb(var(--c-muted))] mb-1">{l}</p>
                      <p className={`text-2xl font-extrabold text-${c}-600`}>{v}</p>
                      {unit && <p className="text-[10px] text-[rgb(var(--c-muted))]">{unit}</p>}
                    </div>
                  ))}
                </div>
                {selected.soilHistory?.length > 0 ? (
                  <DataCard title="Soil Test History">
                    <Timeline items={selected.soilHistory.map(h=>({title:`pH ${h.ph} · N:${h.n} P:${h.p} K:${h.k}`,time:h.date,description:h.notes,color:'green'}))} />
                  </DataCard>
                ) : (
                  <div className="text-center py-8 text-[rgb(var(--c-muted))]"><p className="text-3xl mb-2">🧪</p><p className="text-sm">No soil test history yet.</p></div>
                )}
              </div>
            )}

            {detailTab === 'grid' && (
              <div>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-4">Visual plot layout. Click "Edit Plot Grid" to modify.</p>
                <div className="grid gap-1 rounded-xl overflow-hidden border border-[rgb(var(--c-border))] w-fit mx-auto" style={{gridTemplateColumns:`repeat(${selected.grid[0]?.length||5},1fr)`}}>
                  {selected.grid.flatMap((row,ri)=>row.map((cell,ci)=>(
                    <div key={`${ri}-${ci}`} className="w-12 h-12 flex items-center justify-center text-base font-bold border border-white/50" style={{backgroundColor:GRID_COLORS[cell]||GRID_COLORS.empty}} title={cell}>{GRID_EMOJIS[cell]||''}</div>
                  )))}
                </div>
                <div className="flex flex-wrap gap-3 mt-4 justify-center">
                  {Object.entries(GRID_COLORS).map(([s,c])=>(
                    <div key={s} className="flex items-center gap-1.5 text-xs text-[rgb(var(--c-text))]"><span className="w-4 h-4 rounded border" style={{backgroundColor:c}}/><span className="capitalize">{s}</span></div>
                  ))}
                </div>
              </div>
            )}

            {detailTab === 'activities' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-xs font-bold text-[rgb(var(--c-text))] uppercase">Recent Activities ({selected.activities?.length||0})</p>
                  <Button size="sm" icon={<Plus className="w-3.5 h-3.5"/>} onClick={()=>openActivity(selected)}>Log Activity</Button>
                </div>
                {selected.activities?.length > 0 ? (
                  <Timeline items={selected.activities.slice(0,8).map(a=>({
                    title: a.type?.replace('_',' '),
                    description: a.description || a.notes,
                    time: a.date,
                    color: {irrigation:'blue',fertilizing:'green',spraying:'amber',harvesting:'purple',planting:'green',scouting:'teal'}[a.type]||'gray',
                    icon: {irrigation:'💧',fertilizing:'⚗️',spraying:'🌿',harvesting:'🌾',planting:'🌱',scouting:'👁',maintenance:'🔧',weeding:'✂️'}[a.type]||'📋',
                  }))} />
                ) : (
                  <EmptyState icon="📋" title="No activities yet" message="Log irrigation, fertilizing, spraying and other field activities." action={()=>openActivity(selected)} actionLabel="Log Activity" />
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ADVANCED GRID EDITOR */}
      <Modal isOpen={gridOpen} onClose={()=>setGridOpen(false)} title={`Plot Grid Editor — ${selected?.name}`} subtitle="Paint cells by selecting a brush then clicking/dragging" size="lg"
        footer={<><Button variant="ghost" onClick={()=>setGridOpen(false)}>Cancel</Button><Button onClick={handleGridSave} loading={saving}>Save Grid</Button></>}>
        {selected && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-[rgb(var(--c-text))] mb-2 uppercase tracking-wide">Paint Brush</p>
              <div className="flex flex-wrap gap-2">
                {GRID_STATUS.map(s=>(
                  <button key={s} onClick={()=>setGridBrush(s)} className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs font-bold transition capitalize ${gridBrush===s?'border-green-600 shadow-md':'border-[rgb(var(--c-border))] hover:border-gray-300'}`}>
                    <span className="w-4 h-4 rounded border" style={{backgroundColor:GRID_COLORS[s]}}/>{s} {GRID_EMOJIS[s]}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-1.5 w-fit mx-auto" style={{gridTemplateColumns:`repeat(${selected.grid[0]?.length||5},1fr)`}}>
              {selected.grid.map((row,ri)=>row.map((cell,ci)=>(
                <button key={`${ri}-${ci}`} onClick={()=>paintCell(ri,ci)}
                  className="w-11 h-11 rounded-xl border-2 border-white/60 transition-all hover:scale-110 font-bold text-sm shadow-sm flex items-center justify-center"
                  style={{backgroundColor:GRID_COLORS[cell]||GRID_COLORS.empty}} title={cell}>{GRID_EMOJIS[cell]||''}</button>
              )))}
            </div>
            <div className="flex gap-2 justify-center">
              <Button variant="secondary" size="sm" onClick={()=>setSelected(p=>({...p,grid:p.grid.map(r=>r.map(()=>gridBrush))}))}>Fill All</Button>
              <Button variant="ghost" size="sm" onClick={()=>setSelected(p=>({...p,grid:p.grid.map(r=>r.map(()=>'empty'))}))}>Clear All</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ACTIVITY LOG MODAL */}
      <Modal isOpen={activityOpen} onClose={()=>setActivityOpen(false)} title="Log Field Activity" subtitle={`Field: ${selected?.name}`} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Activity Type" required>
              <Select value={activityForm.type} onChange={e=>setActivityForm(p=>({...p,type:e.target.value}))}>
                {ACTIVITY_TYPES.map(t=><option key={t} className="capitalize">{t.replace('_',' ')}</option>)}
              </Select>
            </FormField>
            <FormField label="Date" required><Input type="date" value={activityForm.date} onChange={e=>setActivityForm(p=>({...p,date:e.target.value}))}/></FormField>
          </div>
          <FormField label="Description"><Input value={activityForm.description} onChange={e=>setActivityForm(p=>({...p,description:e.target.value}))} placeholder="Brief summary of the activity"/></FormField>
          <FormField label="Duration" hint="How long did this take?"><Input value={activityForm.duration} onChange={e=>setActivityForm(p=>({...p,duration:e.target.value}))} placeholder="e.g. 3 hours, 2 days" suffix="hrs"/></FormField>
          <FormField label="Notes"><Textarea value={activityForm.notes} onChange={e=>setActivityForm(p=>({...p,notes:e.target.value}))} rows={3} maxLength={500} placeholder="Materials used, observations, outcomes..."/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setActivityOpen(false)}>Cancel</Button>
            <Button onClick={handleAddActivity} loading={saving} icon={<Activity className="w-4 h-4"/>}>Log Activity</Button>
          </div>
        </div>
      </Modal>

      {/* SENSOR DATA MODAL */}
      <Modal isOpen={sensorOpen} onClose={()=>setSensorOpen(false)} title="Live Sensor Data" subtitle={`Field: ${selected?.name}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <AlertBanner type="info" message="Live readings from IoT sensors installed in the field. Data refreshes every 15 minutes." />
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {mockSensorData.map(s=>(
                <div key={s.label} className={`p-4 rounded-2xl border ${s.status==='normal'?'border-green-200 bg-green-50 dark:bg-green-900/20':s.status==='warning'?'border-amber-200 bg-amber-50 dark:bg-amber-900/20':'border-red-200 bg-red-50 dark:bg-red-900/20'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl">{s.icon}</span>
                    <Badge color={s.status==='normal'?'green':s.status==='warning'?'amber':'red'} size="xs" dot>{s.status}</Badge>
                  </div>
                  <p className={`text-2xl font-extrabold ${s.status==='normal'?'text-green-700 dark:text-green-300':s.status==='warning'?'text-amber-700 dark:text-amber-300':'text-red-700 dark:text-red-300'}`}>{s.value}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">{s.label}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">Optimal: {s.optimal}</p>
                </div>
              ))}
            </div>
            <DataCard title="Last 24h Soil Moisture %">
              <ResponsiveContainer width="100%" height={140}>
                <AreaChart data={mock24hMoisture}>
                  <defs><linearGradient id="gM" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                  <XAxis dataKey="h" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[0,100]} tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CT/>}/>
                  <Area type="monotone" dataKey="moisture" name="Moisture %" stroke="#3b82f6" fill="url(#gM)" strokeWidth={2} dot={false}/>
                </AreaChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        )}
      </Modal>

      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Add New Field" subtitle="Register a new farm field" size="xl"><FieldForm onSave={handleCreate} label="Create Field"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Field" subtitle={selected?.name} size="xl"><FieldForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Delete Field" message={`Delete "${selected?.name}" (${selected?.code})? All associated data will be permanently removed.`} icon="🗑" />
      {tab === 'soil_variability' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🗺️ Soil Variability Map" message="Understand within-field soil variation for phosphorus, potassium, pH, and organic matter to enable precision variable-rate management." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['High Variability Fields','2 (Field X, M)','amber'],['VRA Potential Savings','18% inputs','green'],['Zones Delineated','24 management zones','teal'],['Last Soil Survey','Oct 2023','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {['Field X (Rice)', 'Field M (Potato)'].map((fieldLabel, fi) => (
              <DataCard key={fieldLabel} title={`🗺️ ${fieldLabel} — Soil P Variability`}>
                <div className="space-y-3">
                  {/* Heatmap-style grid */}
                  <div className="rounded-2xl overflow-hidden h-32 grid grid-cols-8 gap-0.5 bg-[rgb(var(--c-border))] p-0.5">
                    {Array.from({length:32},(_,i) => {
                      const vals = fi === 0
                        ? [18,22,28,34,42,48,38,32, 16,20,26,40,52,56,44,30, 14,18,22,36,48,52,42,28, 12,16,20,30,42,46,36,24]
                        : [12,14,18,22,16,12,10,8, 14,18,24,28,22,16,12,10, 18,22,30,36,28,20,16,12, 16,20,26,32,24,18,14,10];
                      const v = vals[i] || 20;
                      const pct = (v - 10) / 50;
                      const r = Math.round(255 * (1-pct));
                      const g = Math.round(180 * pct);
                      return <div key={i} className="rounded-sm" style={{backgroundColor:`rgb(${r},${g+40},60)`}} title={`${v} mg/kg P`}/>;
                    })}
                  </div>
                  <div className="flex items-center gap-2 text-[8px]">
                    <span className="text-[rgb(var(--c-muted))]">P (mg/kg):</span>
                    {[['#c00030','< 15 Very Low'],['#e36c09','15–25 Low'],['#ffff44','25–35 Med'],['#70ad47','35–45 Good'],['#2e75b6','> 45 High']].map(([c,l]) => (
                      <div key={l} className="flex items-center gap-0.5"><div className="w-3 h-3 rounded-sm" style={{backgroundColor:c}}/><span className="text-[rgb(var(--c-muted))]">{l}</span></div>
                    ))}
                  </div>
                  <div className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl text-[10px]">
                    <p className="font-bold mb-1">🧪 Soil P Statistics — {fieldLabel.split(' ')[0]+' '+fieldLabel.split(' ')[1]}</p>
                    <div className="grid grid-cols-4 gap-2">
                      {[['Min',fi===0?'12':'8'],['Max',fi===0?'56':'36'],['Mean',fi===0?'32':'20'],['CV',fi===0?'48%':'42%']].map(([k,v]) => (
                        <div key={k} className="text-center"><p className="text-[rgb(var(--c-muted))]">{k}</p><p className="font-bold">{v}</p></div>
                      ))}
                    </div>
                  </div>
                  <p className="text-[9px] text-amber-600 font-bold">
                    ⚠️ High variability (CV {fi===0?'48%':'42%'}) → Variable Rate Application recommended. Potential savings: {fi===0?'22%':'18%'} fertilizer cost.
                  </p>
                </div>
              </DataCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'field_timeline' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📅 Field History Timeline" message="Complete chronological history of every activity, planting, harvest, treatment, and event for each field." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {['Field X', 'Field Z'].map(fieldName => (
              <DataCard key={fieldName} title={`📅 ${fieldName} — Full History`}>
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-[rgb(var(--c-border))]"/>
                  <div className="space-y-4 pl-10">
                    {(fieldName === 'Field X' ? [
                      { date:'Oct 14, 2023', event:'Harvest — Rice batch BATCH-2411', type:'harvest', detail:'560 kg paddy (5.2 t/ha). Sent for milling.', icon:'🌾' },
                      { date:'Oct 13, 2023', event:'Drone NDVI scan', type:'monitoring', detail:'NDVI 0.72 avg. 1 low-NDVI zone identified near drainage channel.', icon:'🛰️' },
                      { date:'Oct 8, 2023', event:'Fungicide spray — Tricyclazole', type:'treatment', detail:'40L applied. Targeting rice blast pre-harvest. Operator: Emeka Eze.', icon:'💊' },
                      { date:'Sep 28, 2023', event:'Bt biocontrol spray', type:'treatment', detail:'Bacillus thuringiensis applied for stem borer prevention.', icon:'🌿' },
                      { date:'Aug 5, 2023', event:'Rice transplanting', type:'planting', detail:'FARO 44 seedlings transplanted. Density 20x20cm. 42,000 hills/ha.', icon:'🌱' },
                      { date:'Jul 28, 2023', event:'Nursery seeding', type:'planting', detail:'FARO 44 seeds sown in nursery. 100kg seed used.', icon:'🌱' },
                      { date:'Jul 15, 2023', event:'Soil preparation — deep tillage', type:'land_prep', detail:'Moldboard plow + rotavator. Organic matter incorporated (compost 4t/ha).', icon:'🚜' },
                      { date:'Jun 1, 2023', event:'Previous season harvest (Maize)', type:'harvest', detail:'4.8 t/ha. Season yield 20.2 tonnes.', icon:'🌽' },
                    ] : [
                      { date:'Oct 10, 2023', event:'Drone survey — cabbage inspection', type:'monitoring', detail:'NDVI 0.81. Excellent canopy. Head formation 85% complete.', icon:'🛰️' },
                      { date:'Sep 28, 2023', event:'Foliar feed — Calcium nitrate', type:'treatment', detail:'2kg/200L applied. Head strengthening treatment.', icon:'💊' },
                      { date:'Sep 15, 2023', event:'Top dressing — CAN', type:'fertilizer', detail:'150 kg/ha CAN applied. Mid-season nitrogen boost.', icon:'🌱' },
                      { date:'Sep 1, 2023', event:'Cabbage transplanting', type:'planting', detail:'KK Cross F1 hybrid seedlings. Spacing 45x40cm. 55,000 plants/ha.', icon:'🥬' },
                      { date:'Aug 18, 2023', event:'Nursery seeding — KK Cross F1', type:'planting', detail:'45g seed sown in protected nursery. 14-day seedling period.', icon:'🌱' },
                      { date:'Aug 10, 2023', event:'Base dressing — NPK 20:10:10', type:'fertilizer', detail:'300 kg/ha incorporated at land prep.', icon:'🧪' },
                      { date:'Aug 5, 2023', event:'Lime application — dolomite 500 kg/ha', type:'soil', detail:'pH correction from 5.8 to target 6.5.', icon:'⚗️' },
                    ]).map((item, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-6 w-5 h-5 rounded-full bg-[rgb(var(--c-surface))] border-2 border-[rgb(var(--c-border))] flex items-center justify-center text-[10px]">{item.icon}</div>
                        <div className="p-3 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="font-extrabold text-xs">{item.event}</p>
                            <Badge color={item.type === 'harvest' ? 'green' : item.type === 'planting' ? 'teal' : item.type === 'treatment' ? 'amber' : 'blue'} size="xs">{item.type.replace('_',' ')}</Badge>
                          </div>
                          <p className="text-[9px] text-[rgb(var(--c-muted))]">📅 {item.date}</p>
                          <p className="text-[10px] mt-0.5">{item.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </DataCard>
            ))}
          </div>
        </div>
      )}


    </div>
  );
}

const mockFields = [
  { _id:'1',name:'Field X',code:'FX',size:4.2,status:'active',soilType:'loam',currentCrop:'Rice',previousCrop:'Maize',irrigationType:'drip',healthScore:88,waterUsageToday:1240,pestRisk:'low',waterStatus:'optimal',location:'North Zone',gps:'9.0765, 7.3986',phLevel:6.8,nitrogenLevel:42,phosphorusLevel:38,potassiumLevel:55,organicMatter:3.2,drainage:'good',slope:'flat',tags:['certified','drip-irrigated'],notes:'',activities:[{id:'a1',type:'irrigation',description:'Daily drip cycle',date:'2023-10-10',notes:'',recordedAt:'2023-10-10T08:00:00Z'}],soilHistory:[{date:'2023-08-01',ph:6.7,n:40,p:35,k:50,notes:'Pre-planting test'}],grid:[['planted','ready','ready','ready','planted'],['ready','ready','planted','planted','ready'],['planted','ready','planted','planted','growing'],['ready','planted','growing','ready','planted'],['planted','planted','ready','growing','ready'],['ready','planted','planted','ready','planted']] },
  { _id:'2',name:'Field M',code:'FM',size:3.1,status:'active',soilType:'clay',currentCrop:'Maize',previousCrop:'Cassava',irrigationType:'sprinkler',healthScore:72,waterUsageToday:980,pestRisk:'medium',waterStatus:'optimal',location:'South Zone',gps:'9.0742, 7.4010',phLevel:6.2,nitrogenLevel:28,phosphorusLevel:22,potassiumLevel:35,organicMatter:2.1,drainage:'moderate',slope:'gentle',tags:['nitrogen-deficient'],notes:'Nitrogen deficiency — scheduled NPK application',activities:[{id:'a2',type:'fertilizing',description:'NPK application',date:'2023-10-05',notes:'50kg applied',recordedAt:'2023-10-05T09:00:00Z'}],soilHistory:[],grid:[['ready','ready','planted','planted','ready'],['planted','planted','ready','ready','growing'],['ready','planted','planted','ready','planted'],['planted','ready','growing','planted','ready'],['ready','ready','planted','planted','planted'],['planted','growing','ready','ready','planted']] },
  { _id:'3',name:'Field E',code:'FE',size:2.8,status:'fallow',soilType:'sandy',currentCrop:null,previousCrop:'Groundnut',irrigationType:'none',healthScore:45,waterUsageToday:0,pestRisk:'low',waterStatus:'dry',location:'East Zone',gps:'9.0780, 7.3960',phLevel:5.8,nitrogenLevel:12,phosphorusLevel:8,potassiumLevel:20,organicMatter:1.0,drainage:'excellent',slope:'flat',tags:['low-ph','needs-lime'],notes:'Resting — lime needed to correct pH',activities:[],soilHistory:[{date:'2023-09-01',ph:5.8,n:12,p:8,k:20,notes:'Post-harvest test — pH too low'}],grid:[['empty','empty','preparing','empty','empty'],['empty','preparing','preparing','empty','empty'],['empty','empty','planted','planted','empty'],['empty','empty','planted','planted','empty'],['empty','empty','empty','empty','empty'],['empty','empty','empty','empty','empty']] },
  { _id:'4',name:'Field Z',code:'FZ',size:5.6,status:'active',soilType:'loam',currentCrop:'Cabbage',previousCrop:'Rice',irrigationType:'drip',healthScore:91,waterUsageToday:1800,pestRisk:'low',waterStatus:'optimal',location:'West Zone',gps:'9.0760, 7.3940',phLevel:7.0,nitrogenLevel:48,phosphorusLevel:44,potassiumLevel:60,organicMatter:4.1,drainage:'good',slope:'flat',tags:['high-yield','model-field'],notes:'Best performing field — use as benchmark',activities:[{id:'a3',type:'irrigation',description:'Drip cycle',date:'2023-10-10',notes:'',recordedAt:'2023-10-10T07:00:00Z'},{id:'a4',type:'scouting',description:'Weekly pest scout',date:'2023-10-09',notes:'No active pests detected',recordedAt:'2023-10-09T09:00:00Z'}],soilHistory:[{date:'2023-08-15',ph:7.0,n:46,p:42,k:58,notes:'Optimal baseline'}],grid:[['ready','growing','planted','ready','growing'],['planted','ready','ready','planted','ready'],['growing','ready','planted','ready','planted'],['ready','planted','planted','ready','growing'],['growing','ready','ready','planted','ready'],['planted','ready','planted','growing','ready']] },
  { _id:'5',name:'Field K',code:'FK',size:3.9,status:'active',soilType:'loam',currentCrop:'Chilli',previousCrop:'Soybean',irrigationType:'drip',healthScore:84,waterUsageToday:640,pestRisk:'high',waterStatus:'optimal',location:'North Zone B',gps:'9.0775, 7.4020',phLevel:6.5,nitrogenLevel:35,phosphorusLevel:30,potassiumLevel:45,organicMatter:2.8,drainage:'good',slope:'gentle',tags:['export-grade','high-value'],notes:'Stemborer detected — treatment scheduled',activities:[{id:'a5',type:'spraying',description:'Lambda-cyhalothrin',date:'2023-10-08',notes:'Initial treatment',recordedAt:'2023-10-08T06:00:00Z'}],soilHistory:[],grid:[['planted','ready','growing','ready','planted'],['ready','planted','ready','planted','growing'],['planted','planted','ready','growing','ready'],['growing','ready','planted','planted','ready'],['ready','growing','growing','ready','planted'],['planted','ready','ready','planted','growing']] },
  { _id:'6',name:'Field A',code:'FA',size:1.5,status:'preparing',soilType:'silt',currentCrop:null,previousCrop:'Tomato',irrigationType:'manual',healthScore:60,waterUsageToday:0,pestRisk:'none',waterStatus:'dry',location:'South Zone B',gps:'9.0745, 7.3975',phLevel:6.8,nitrogenLevel:20,phosphorusLevel:18,potassiumLevel:28,organicMatter:1.8,drainage:'moderate',slope:'flat',tags:['new-land','preparation'],notes:'Preparing for cabbage planting — soil amendment in progress',activities:[{id:'a6',type:'soil_prep',description:'Deep plowing',date:'2023-10-06',notes:'Completed 1.2ha',recordedAt:'2023-10-06T08:00:00Z'}],soilHistory:[],grid:[['empty','empty','preparing','preparing','empty'],['empty','preparing','preparing','preparing','empty'],['preparing','preparing','planted','planted','preparing'],['preparing','planted','planted','planted','preparing'],['empty','empty','preparing','preparing','empty'],['empty','empty','empty','empty','empty']] },
];

const mockRadarData = [
  {metric:'Health',FX:88,FM:72,FZ:91,FK:84},
  {metric:'pH Score',FX:82,FM:65,FZ:90,FK:78},
  {metric:'Water Eff.',FX:85,FM:70,FZ:92,FK:80},
  {metric:'Pest Ctrl',FX:95,FM:78,FZ:95,FK:60},
  {metric:'Soil N',FX:72,FM:48,FZ:80,FK:60},
  {metric:'Utiliz.',FX:88,FM:78,FZ:95,FK:82},
];

const mockSensorData = [
  {icon:'💧',label:'Soil Moisture',value:'68%',optimal:'60–75%',status:'normal'},
  {icon:'🌡️',label:'Soil Temp',value:'24.2°C',optimal:'18–28°C',status:'normal'},
  {icon:'💨',label:'Air Humidity',value:'82%',optimal:'50–80%',status:'warning'},
  {icon:'☀️',label:'Solar Rad.',value:'480 W/m²',optimal:'200–600',status:'normal'},
  {icon:'🌬️',label:'Wind Speed',value:'3.2 m/s',optimal:'<8 m/s',status:'normal'},
  {icon:'🧪',label:'Soil EC',value:'1.8 dS/m',optimal:'0.5–2.5',status:'normal'},
  {icon:'🔋',label:'Leaf Wetness',value:'DRY',optimal:'Dry',status:'normal'},
  {icon:'⚗️',label:'N Sensor',value:'LOW ⚠',optimal:'>30 kg/ha',status:'critical'},
  {icon:'🌊',label:'Runoff',value:'0 L/hr',optimal:'0',status:'normal'},
];

const mock24hMoisture = Array.from({length:24},(_,i)=>({h:`${i}:00`,moisture:58+Math.round(Math.sin(i/4)*8)+Math.round(Math.random()*6)}));
