import { useState, useMemo } from 'react';
import { Plus, AlertTriangle, CheckCircle, Eye, Edit, Trash2, TrendingUp, Zap, Camera, FileText, Download, Filter, RefreshCw, Bell, Target, Activity, Clock, MapPin } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { PageHeader, StatCard, Table, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Pagination, SearchInput, Tabs, ProgressBar, DataCard, Toggle, AlertBanner, EmptyState, Timeline, ScoreCard, FilterBar } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const SEVERITY = ['low','moderate','high','critical'];
const PEST_TYPES = ['insect','fungal','bacterial','viral','nematode','weed','rodent','mite'];
const STATUS_V = ['active','monitoring','treated','resolved','recurred'];
const TREATMENT_TYPES = ['chemical','biological','cultural','mechanical','integrated','none'];
const FIELDS = ['Field X','Field M','Field E','Field Z','Field K','Field A'];
const CROPS = ['Rice','Maize','Chilli','Cabbage','Tomato','Cassava','Yam','All Crops'];
const SEV_COLORS = { low:'green', moderate:'amber', high:'orange', critical:'red' };
const STATUS_COLORS = { active:'red', monitoring:'amber', treated:'blue', resolved:'green', recurred:'orange' };

const DEFAULT_FORM = {
  pestName:'', pestType:'insect', crop:'', fieldName:'', severity:'moderate', status:'active',
  affectedArea:0, symptoms:'', treatmentType:'', treatmentName:'', treatmentDate:'', treatmentCost:0,
  reentryInterval:'', phiDays:'', detectionDate:new Date().toISOString().split('T')[0],
  detectedBy:'', weatherConditions:'', notes:'', followUpDate:'', isQuarantine:false
};

export default function PestDiseasePage() {
  const toast = useToast();
  const [reports, setReports] = useState(mockReports);
  const [tab, setTab] = useState('dashboard');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [treatOpen, setTreatOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [treatForm, setTreatForm] = useState({ treatmentType:'chemical', treatmentName:'', date:new Date().toISOString().split('T')[0], cost:'', notes:'', effectiveness:'', reentryInterval:'', phiDays:'' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterField, setFilterField] = useState('');
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const [detailTab, setDetailTab] = useState('overview');

  const setF = (k,v) => setForm(p=>({...p,[k]:v}));

  const filtered = useMemo(() => reports.filter(r => {
    if (search && !r.pestName.toLowerCase().includes(search.toLowerCase()) && !r.crop?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterSeverity && r.severity !== filterSeverity) return false;
    if (filterStatus && r.status !== filterStatus) return false;
    if (filterField && r.fieldName !== filterField) return false;
    if (filterType && r.pestType !== filterType) return false;
    return true;
  }), [reports, search, filterSeverity, filterStatus, filterField, filterType]);

  const stats = useMemo(() => ({
    total: reports.length,
    active: reports.filter(r=>r.status==='active').length,
    critical: reports.filter(r=>r.severity==='critical').length,
    resolved: reports.filter(r=>r.status==='resolved').length,
    treated: reports.filter(r=>r.status==='treated').length,
    quarantine: reports.filter(r=>r.isQuarantine).length,
    treatmentCost: reports.reduce((s,r)=>s+(r.treatmentCost||0),0),
    affectedArea: reports.filter(r=>r.status!=='resolved').reduce((s,r)=>s+(r.affectedArea||0),0),
  }), [reports]);

  const openCreate = () => { setForm(DEFAULT_FORM); setCreateOpen(true); };
  const openDetail = (r) => { setSelected(r); setDetailTab('overview'); setDetailOpen(true); };
  const openEdit = (r) => {
    setSelected(r);
    setForm({ pestName:r.pestName, pestType:r.pestType, crop:r.crop||'', fieldName:r.fieldName||'', severity:r.severity, status:r.status, affectedArea:r.affectedArea||0, symptoms:r.symptoms||'', treatmentType:r.treatmentType||'', treatmentName:r.treatmentName||'', treatmentDate:r.treatmentDate?.slice(0,10)||'', treatmentCost:r.treatmentCost||0, reentryInterval:r.reentryInterval||'', phiDays:r.phiDays||'', detectionDate:r.detectionDate?.slice(0,10)||'', detectedBy:r.detectedBy||'', weatherConditions:r.weatherConditions||'', notes:r.notes||'', followUpDate:r.followUpDate?.slice(0,10)||'', isQuarantine:r.isQuarantine||false });
    setEditOpen(true);
  };
  const openTreat = (r) => { setSelected(r); setTreatOpen(true); };

  const handleCreate = async () => {
    if (!form.pestName || !form.fieldName) return toast.error('Pest name and field are required.');
    setSaving(true);
    try {
      const rep = { ...form, _id:String(Date.now()), affectedArea:parseFloat(form.affectedArea)||0, treatmentCost:parseFloat(form.treatmentCost)||0, treatments:[], createdAt:new Date().toISOString() };
      setReports(p=>[rep,...p]);
      setCreateOpen(false); setForm(DEFAULT_FORM);
      toast.success('Pest/disease report created!');
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setReports(p=>p.map(r=>r._id===selected._id?{...r,...form,affectedArea:parseFloat(form.affectedArea)||0,treatmentCost:parseFloat(form.treatmentCost)||0}:r));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Report updated!');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setReports(p=>p.filter(r=>r._id!==selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Report deleted.');
    } finally { setDeleting(false); }
  };

  const handleResolve = (r) => {
    setReports(p=>p.map(x=>x._id===r._id?{...x,status:'resolved',resolvedAt:new Date().toISOString()}:x));
    toast.success(`"${r.pestName}" marked as resolved.`);
  };

  const handleTreatment = async () => {
    if (!treatForm.treatmentName || !treatForm.date) return toast.error('Treatment name and date required.');
    const treatment = { ...treatForm, id:String(Date.now()), cost:parseFloat(treatForm.cost)||0, recordedAt:new Date().toISOString() };
    setReports(p=>p.map(r=>r._id===selected._id?{...r, status:'treated', treatmentType:treatForm.treatmentType, treatments:[treatment,...(r.treatments||[])]}:r));
    setTreatOpen(false);
    setTreatForm({ treatmentType:'chemical', treatmentName:'', date:new Date().toISOString().split('T')[0], cost:'', notes:'', effectiveness:'', reentryInterval:'', phiDays:'' });
    toast.success('Treatment logged!');
  };

  const escalate = (r) => {
    setReports(p=>p.map(x=>x._id===r._id?{...x,severity:'critical',status:'active'}:x));
    toast.error(`"${r.pestName}" escalated to CRITICAL!`);
  };

  const exportReport = () => {
    const csv = ['Pest,Type,Crop,Field,Severity,Status,Affected Ha,Detection Date,Treatment,Cost'].concat(
      reports.map(r=>`"${r.pestName}","${r.pestType}","${r.crop||''}","${r.fieldName}","${r.severity}","${r.status}","${r.affectedArea}","${r.detectionDate}","${r.treatmentName||'None'}","${r.treatmentCost||0}"`)
    ).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='pest-reports.csv';a.click();
    toast.success('Report exported!');
  };

  const columns = [
    { key:'severity', label:'', render:v=><span className={`w-2.5 h-2.5 rounded-full block ${v==='critical'?'bg-red-600 animate-pulse':v==='high'?'bg-orange-500':v==='moderate'?'bg-amber-400':'bg-green-400'}`} title={v} /> },
    { key:'pestName', label:'Pest / Disease', render:(v,row)=>(
      <div>
        <p className="text-sm font-bold text-[rgb(var(--c-text))]">{v}</p>
        <div className="flex gap-1.5 mt-0.5">
          <span className="text-[10px] text-[rgb(var(--c-muted))] capitalize">{row.pestType}</span>
          {row.isQuarantine && <Badge color="red" size="xs">🚫 Quarantine</Badge>}
        </div>
      </div>
    )},
    { key:'crop', label:'Crop / Field', render:(v,row)=>(
      <div className="text-xs"><p className="font-semibold text-[rgb(var(--c-text))]">🌱 {v||'—'}</p><p className="text-[rgb(var(--c-muted))]">📍 {row.fieldName}</p></div>
    )},
    { key:'severity', label:'Severity', render:v=><Badge color={SEV_COLORS[v]||'gray'} size="xs" dot>{v}</Badge> },
    { key:'status', label:'Status', render:v=><Badge color={STATUS_COLORS[v]||'gray'} dot size="xs">{v}</Badge> },
    { key:'affectedArea', label:'Area (ha)', render:v=><span className="text-xs font-semibold text-red-500">{v} ha</span>, sortable:true },
    { key:'detectionDate', label:'Detected', render:v=><span className="text-xs text-[rgb(var(--c-muted))]">{new Date(v).toLocaleDateString('en-GB',{day:'2-digit',month:'short'})}</span> },
    { key:'treatmentName', label:'Treatment', render:v=><span className="text-xs text-[rgb(var(--c-muted))]">{v||'—'}</span> },
    { key:'_a', label:'', render:(_,row)=>(
      <div className="flex gap-1 justify-end">
        <button onClick={e=>{e.stopPropagation();openDetail(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
        {row.status!=='resolved' && <button onClick={e=>{e.stopPropagation();handleResolve(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><CheckCircle className="w-3.5 h-3.5"/></button>}
        <button onClick={e=>{e.stopPropagation();openEdit(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-amber-500 hover:bg-amber-50 transition"><Edit className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();setSelected(row);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
      </div>
    )},
  ];

  const CT = ({active,payload,label}) => { if (!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {p.value}</p>)}</div>; };

  const PestForm = ({ onSave, label }) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🐛 Pest / Disease Information</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Pest / Disease Name" required><Input value={form.pestName} onChange={e=>setF('pestName',e.target.value)} placeholder="e.g. Stemborer, Blight" autoFocus /></FormField>
          <FormField label="Type"><Select value={form.pestType} onChange={e=>setF('pestType',e.target.value)}>{PEST_TYPES.map(t=><option key={t} className="capitalize">{t}</option>)}</Select></FormField>
          <FormField label="Affected Crop"><Select value={form.crop} onChange={e=>setF('crop',e.target.value)}><option value="">Unknown</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
          <FormField label="Field" required><Select value={form.fieldName} onChange={e=>setF('fieldName',e.target.value)}><option value="">Select field</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
          <FormField label="Detection Date"><Input type="date" value={form.detectionDate} onChange={e=>setF('detectionDate',e.target.value)}/></FormField>
          <FormField label="Detected By"><Input value={form.detectedBy} onChange={e=>setF('detectedBy',e.target.value)} placeholder="Worker name or sensor"/></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">⚠ Severity & Impact</p>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Severity">
            <div className="grid grid-cols-2 gap-1.5">
              {SEVERITY.map(s=><button key={s} type="button" onClick={()=>setF('severity',s)} className={`py-2 rounded-xl text-xs font-bold border capitalize transition ${form.severity===s?`${SEV_COLORS[s]==='green'?'bg-green-600':SEV_COLORS[s]==='amber'?'bg-amber-500':SEV_COLORS[s]==='orange'?'bg-orange-500':'bg-red-600'} text-white border-transparent`:'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-gray-300'}`}>{s}</button>)}
            </div>
          </FormField>
          <FormField label="Status"><Select value={form.status} onChange={e=>setF('status',e.target.value)}>{STATUS_V.map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
          <FormField label="Affected Area (ha)"><Input type="number" value={form.affectedArea} onChange={e=>setF('affectedArea',e.target.value)} min="0" step="0.1" suffix="ha"/></FormField>
        </div>
        <div className="mt-3"><FormField label="Symptoms / Observations"><Textarea value={form.symptoms} onChange={e=>setF('symptoms',e.target.value)} rows={3} maxLength={800} placeholder="Describe visible damage, spread pattern, affected plant parts..."/></FormField></div>
        <div className="mt-3 flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
          <div><p className="text-sm font-bold text-red-800 dark:text-red-300">🚫 Quarantine Pest</p><p className="text-xs text-red-600 dark:text-red-400">Notifiable pest requiring regulatory reporting</p></div>
          <Toggle checked={form.isQuarantine} onChange={v=>setF('isQuarantine',v)} />
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">💊 Treatment Details</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Treatment Type"><Select value={form.treatmentType} onChange={e=>setF('treatmentType',e.target.value)}>{TREATMENT_TYPES.map(t=><option key={t} className="capitalize">{t}</option>)}</Select></FormField>
          <FormField label="Treatment Product"><Input value={form.treatmentName} onChange={e=>setF('treatmentName',e.target.value)} placeholder="e.g. Lambda-cyhalothrin 5%"/></FormField>
          <FormField label="Treatment Date"><Input type="date" value={form.treatmentDate} onChange={e=>setF('treatmentDate',e.target.value)}/></FormField>
          <FormField label="Treatment Cost ($)"><Input type="number" value={form.treatmentCost} onChange={e=>setF('treatmentCost',e.target.value)} min="0" step="0.01" prefix="$"/></FormField>
          <FormField label="Re-entry Interval" hint="Days before workers can re-enter"><Input value={form.reentryInterval} onChange={e=>setF('reentryInterval',e.target.value)} suffix="days"/></FormField>
          <FormField label="PHI (Pre-Harvest Interval)" hint="Days before harvest"><Input type="number" value={form.phiDays} onChange={e=>setF('phiDays',e.target.value)} suffix="days" min="0"/></FormField>
        </div>
      </div>
      <FormField label="Follow-up Date"><Input type="date" value={form.followUpDate} onChange={e=>setF('followUpDate',e.target.value)}/></FormField>
      <FormField label="Additional Notes"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={3} maxLength={500}/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Pest & Disease Management" subtitle="Track, treat and prevent pest outbreaks across all farm fields"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={exportReport}>Export</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={openCreate}>Report Incident</Button>
        </>}
      />

      {stats.critical > 0 && <div className="mb-4"><AlertBanner type="error" title={`${stats.critical} CRITICAL pest outbreak${stats.critical>1?'s':''} active!`} message="Immediate intervention required. Check affected fields and initiate emergency treatment protocol." action={()=>setTab('incidents')} actionLabel="View now" /></div>}
      {stats.quarantine > 0 && <div className="mb-4"><AlertBanner type="warning" title={`${stats.quarantine} quarantine pest${stats.quarantine>1?'s':''} detected`} message="Notifiable pests must be reported to the state agricultural authority within 24 hours." dismissible /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Reports" value={stats.total} color="gray" />
        <StatCard label="Active" value={stats.active} color="red" change={stats.active} changeType={stats.active>0?"up":"down"} />
        <StatCard label="Critical" value={stats.critical} color={stats.critical>0?'red':'green'} subtitle="need action now" />
        <StatCard label="Treated" value={stats.treated} color="blue" />
        <StatCard label="Resolved" value={stats.resolved} color="green" />
        <StatCard label="Treatment Cost" value={`$${stats.treatmentCost.toLocaleString()}`} color="amber" subtitle="total spent" />
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'dashboard',label:'Dashboard'},{value:'incidents',label:'Incidents',count:reports.length},{value:'heatmap',label:'Risk Map'},{value:'calendar',label:'Follow-ups'},{value:'treatments',label:'💊 Treatments'},{value:'intelligence',label:'🧠 Intelligence'},{value:'drone_scout',label:'🛰️ Drone Scout'},{value:'resistance',label:'🧬 Resistance'},{value:'ipm_protocols',label:'📋 IPM Protocols'},{value:'biosecurity',label:'🔒 Biosecurity'},{value:'biocontrol',label:'🌿 Biocontrol'},{value:'economic_threshold',label:'💰 Economic Threshold'}]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {tab === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="Severity Distribution">
              <div className="flex items-center gap-4">
                <PieChart width={100} height={100}><Pie data={[{name:'Critical',v:stats.critical,c:'#dc2626'},{name:'High',v:reports.filter(r=>r.severity==='high').length,c:'#ea580c'},{name:'Moderate',v:reports.filter(r=>r.severity==='moderate').length,c:'#f59e0b'},{name:'Low',v:reports.filter(r=>r.severity==='low').length,c:'#22c55e'}].filter(d=>d.v>0)} cx={45} cy={45} innerRadius={28} outerRadius={45} dataKey="v" strokeWidth={0} paddingAngle={2}>{[{c:'#dc2626'},{c:'#ea580c'},{c:'#f59e0b'},{c:'#22c55e'}].map((e,i)=><Cell key={i} fill={e.c}/>)}</Pie></PieChart>
                <div className="flex-1 space-y-2">{[['critical','#dc2626'],['high','#ea580c'],['moderate','#f59e0b'],['low','#22c55e']].map(([s,c])=>(
                  <div key={s} className="flex items-center gap-2 text-xs"><span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:c}}/><span className="flex-1 capitalize text-[rgb(var(--c-text))]">{s}</span><span className="font-bold">{reports.filter(r=>r.severity===s).length}</span></div>
                ))}</div>
              </div>
            </DataCard>
            <DataCard title="By Pest Type">
              <div className="space-y-2">
                {PEST_TYPES.map(t=>{ const n=reports.filter(r=>r.pestType===t).length; if(!n) return null; return (
                  <div key={t}><div className="flex justify-between text-xs mb-0.5"><span className="capitalize text-[rgb(var(--c-text))]">{t}</span><span className="font-bold">{n}</span></div><ProgressBar value={n} max={reports.length} height="h-1.5" color="red"/></div>
                );})}
              </div>
            </DataCard>
            <DataCard title="By Field">
              <div className="space-y-2">
                {FIELDS.map(f=>{ const n=reports.filter(r=>r.fieldName===f).length; if(!n) return null; const active=reports.filter(r=>r.fieldName===f&&r.status==='active').length; return (
                  <div key={f}><div className="flex justify-between text-xs mb-0.5"><span className="text-[rgb(var(--c-text))]">{f}</span><div className="flex gap-1"><span className="font-bold">{n}</span>{active>0&&<Badge color="red" size="xs">{active} active</Badge>}</div></div><ProgressBar value={n} max={reports.length} height="h-1.5" color={active>0?'red':'green'}/></div>
                );})}
              </div>
            </DataCard>
          </div>

          <DataCard title="Monthly Incident Trend">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={mockMonthlyTrend}>
                <defs>
                  <linearGradient id="gActive" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                  <linearGradient id="gResolved" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip content={<CT/>}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <Area type="monotone" dataKey="incidents" name="New Incidents" stroke="#ef4444" fill="url(#gActive)" strokeWidth={2}/>
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#22c55e" fill="url(#gResolved)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Top Recurring Pests">
              <div className="space-y-3">
                {mockTopPests.map((p,i)=>(
                  <div key={p.name} className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-extrabold text-white ${i===0?'bg-red-600':i===1?'bg-orange-500':i===2?'bg-amber-500':'bg-gray-400'}`}>{i+1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-0.5"><span className="font-bold text-[rgb(var(--c-text))]">{p.name}</span><span className="font-bold text-red-500">{p.occurrences}x</span></div>
                      <ProgressBar value={p.occurrences} max={mockTopPests[0].occurrences} height="h-1.5" color={i===0?'red':i===1?'orange':'amber'}/>
                      <div className="flex gap-2 text-[9px] text-[rgb(var(--c-muted))] mt-0.5"><span>Last: {p.lastSeen}</span><span>· Cost: ${p.totalCost}</span><span>· {p.avgSeverity} avg</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="Treatment Effectiveness">
              <div className="space-y-3">
                {mockTreatmentEff.map(t=>(
                  <div key={t.type}>
                    <div className="flex justify-between text-xs mb-1"><span className="font-semibold text-[rgb(var(--c-text))] capitalize">{t.type}</span><span className={`font-extrabold ${t.eff>=80?'text-green-600':t.eff>=60?'text-amber-500':'text-red-500'}`}>{t.eff}%</span></div>
                    <ProgressBar value={t.eff} max={100} color={t.eff>=80?'green':t.eff>=60?'amber':'red'} height="h-2"/>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">{t.uses} treatments · avg ${t.avgCost}/treatment</p>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'incidents' && (<>
        <FilterBar filters={[search,filterSeverity,filterStatus,filterField,filterType]} onClear={()=>{setSearch('');setFilterSeverity('');setFilterStatus('');setFilterField('');setFilterType('');}} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search pests..." className="flex-1 min-w-44"/>
          <Select value={filterSeverity} onChange={e=>setFilterSeverity(e.target.value)} className="w-28"><option value="">Severity</option>{SEVERITY.map(s=><option key={s} className="capitalize">{s}</option>)}</Select>
          <Select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-28"><option value="">Status</option>{STATUS_V.map(s=><option key={s} className="capitalize">{s}</option>)}</Select>
          <Select value={filterField} onChange={e=>setFilterField(e.target.value)} className="w-28"><option value="">All Fields</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select>
          <Select value={filterType} onChange={e=>setFilterType(e.target.value)} className="w-28"><option value="">All Types</option>{PEST_TYPES.map(t=><option key={t} className="capitalize">{t}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
          <Table columns={columns} data={filtered.slice((page-1)*15,page*15)} onRowClick={openDetail} emptyMessage="No incidents match your filters." emptyIcon="🐛"/>
          <div className="px-4"><Pagination page={page} pages={Math.ceil(filtered.length/15)} total={filtered.length} limit={15} onChange={setPage}/></div>
        </div>
      </>)}

      {tab === 'heatmap' && (
        <div className="space-y-5">
          <DataCard title="Field Risk Heatmap">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {FIELDS.map(field => {
                const fieldReports = reports.filter(r=>r.fieldName===field);
                const active = fieldReports.filter(r=>r.status==='active'||r.status==='monitoring');
                const maxSev = active.some(r=>r.severity==='critical') ? 'critical' : active.some(r=>r.severity==='high') ? 'high' : active.some(r=>r.severity==='moderate') ? 'moderate' : active.length ? 'low' : 'none';
                const riskScore = active.reduce((s,r)=>s+({critical:4,high:3,moderate:2,low:1}[r.severity]||0),0);
                return (
                  <div key={field} className={`rounded-2xl p-4 border-2 ${maxSev==='critical'?'border-red-500 bg-red-50 dark:bg-red-900/20':maxSev==='high'?'border-orange-500 bg-orange-50 dark:bg-orange-900/20':maxSev==='moderate'?'border-amber-400 bg-amber-50 dark:bg-amber-900/20':'border-green-300 bg-green-50 dark:bg-green-900/20'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-extrabold text-[rgb(var(--c-text))]">{field}</p>
                      <Badge color={maxSev==='critical'?'red':maxSev==='high'?'orange':maxSev==='moderate'?'amber':maxSev==='low'?'green':'gray'} size="xs" dot={maxSev!=='none'}>{maxSev==='none'?'Clear':maxSev}</Badge>
                    </div>
                    <p className="text-3xl font-extrabold text-[rgb(var(--c-text))] mb-1">{active.length}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">active incident{active.length!==1?'s':''}</p>
                    {active.length > 0 && <div className="mt-2 space-y-0.5">{active.slice(0,3).map(r=><p key={r._id} className="text-[10px] text-[rgb(var(--c-muted))] truncate">• {r.pestName}</p>)}</div>}
                    <div className="mt-3"><ProgressBar value={Math.min(riskScore,12)} max={12} color={maxSev==='critical'?'red':maxSev==='high'?'orange':'amber'} height="h-1.5" label="Risk level"/></div>
                  </div>
                );
              })}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'calendar' && (
        <DataCard title="Upcoming Follow-ups & Treatment Schedules">
          <div className="space-y-3">
            {reports.filter(r=>r.followUpDate&&r.status!=='resolved').sort((a,b)=>new Date(a.followUpDate)-new Date(b.followUpDate)).map(r=>{
              const days = Math.round((new Date(r.followUpDate)-new Date())/(1000*60*60*24));
              return (
                <div key={r._id} className={`flex items-center gap-4 p-4 rounded-xl border ${days<=0?'bg-red-50 dark:bg-red-900/20 border-red-200':days<=3?'bg-amber-50 dark:bg-amber-900/20 border-amber-200':'bg-[rgb(var(--c-bg))] border-[rgb(var(--c-border))]'}`}>
                  <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 ${days<=0?'bg-red-600':days<=3?'bg-amber-500':'bg-green-600'} text-white`}>
                    <p className="text-xl font-extrabold leading-none">{Math.abs(days)}</p>
                    <p className="text-[9px]">{days<0?'overdue':days===0?'today':'days'}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm text-[rgb(var(--c-text))]">{r.pestName}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{r.fieldName} · {r.crop||'Unknown crop'} · Follow-up: {new Date(r.followUpDate).toLocaleDateString()}</p>
                    <div className="flex gap-2 mt-1"><Badge color={SEV_COLORS[r.severity]||'gray'} size="xs">{r.severity}</Badge><Badge color={STATUS_COLORS[r.status]||'gray'} size="xs">{r.status}</Badge></div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="xs" variant="secondary" onClick={()=>openTreat(r)} icon={<Zap className="w-3 h-3"/>}>Treat</Button>
                    <Button size="xs" onClick={()=>handleResolve(r)} icon={<CheckCircle className="w-3 h-3"/>}>Resolve</Button>
                  </div>
                </div>
              );
            })}
            {reports.filter(r=>r.followUpDate&&r.status!=='resolved').length === 0 && <EmptyState icon="📅" title="No follow-ups scheduled" message="Add follow-up dates when reporting incidents." />}
          </div>
        </DataCard>
      )}

      {/* TREATMENTS LIBRARY */}
      {tab === 'treatments' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Treatments Used','14 this season','green'],['Total Spray Cost','$1,240','amber'],['Avg PHI','12 days','blue'],['Success Rate','87%','teal']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="Treatment Protocols Library">
            <div className="space-y-3">
              {[
                {pest:'Aphids',chemical:'Imidacloprid 200SL',rate:'0.5ml/L',volume:'200L/ha',phi:14,reentry:24,cost:'$45/ha',pests:['Aphids','Whitefly','Thrips'],mode:'Systemic'},
                {pest:'Late Blight',chemical:'Mancozeb 80WP',rate:'2.5g/L',volume:'400L/ha',phi:7,reentry:24,cost:'$28/ha',pests:['Late Blight','Early Blight','Alternaria'],mode:'Protectant'},
                {pest:'Root Rot',chemical:'Metalaxyl-M 4WS',rate:'1g/L',volume:'Drench',phi:14,reentry:12,cost:'$62/ha',pests:['Pythium','Phytophthora','Fusarium'],mode:'Systemic'},
                {pest:'Stem Borer',chemical:'Chlorpyrifos 48EC',rate:'2ml/L',volume:'250L/ha',phi:21,reentry:48,cost:'$38/ha',pests:['Stem Borer','Armyworm','Leaf Roller'],mode:'Contact'},
                {pest:'Powdery Mildew',chemical:'Tebuconazole 250EW',rate:'1ml/L',volume:'300L/ha',phi:10,reentry:12,cost:'$52/ha',pests:['Powdery Mildew','Rust','Botrytis'],mode:'Curative'},
              ].map(t=>(
                <div key={t.pest} className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{t.chemical}</p>
                      <div className="flex flex-wrap gap-1 mt-1">{t.pests.map(p=><Badge key={p} color="red" size="xs">{p}</Badge>)}</div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-green-600">{t.cost}</p>
                      <Badge color="purple" size="xs">{t.mode}</Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-[10px]">
                    {[['Rate',t.rate],['Volume',t.volume],[`PHI`,`${t.phi}d`],[`Re-entry`,`${t.reentry}h`]].map(([l,v])=>(
                      <div key={l} className="bg-white dark:bg-gray-800 rounded-lg p-1.5 text-center"><p className="text-[rgb(var(--c-muted))]">{l}</p><p className="font-bold text-[rgb(var(--c-text))]">{v}</p></div>
                    ))}
                  </div>
                  <Button size="xs" className="mt-2" onClick={()=>toast.success(`Logging treatment: ${t.chemical}`)}>Log Treatment</Button>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* DISEASE INTELLIGENCE */}
      {tab === 'intelligence' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌡️ Disease Risk Forecast — Next 7 Days">
              <div className="space-y-3">
                {[
                  {day:'Today',temp:28,humidity:65,risk:'low',diseases:['None significant'],score:15},
                  {day:'Tomorrow',temp:26,humidity:82,risk:'medium',diseases:['Late Blight watch','Leaf Spot'],score:42},
                  {day:'Tue (Rain)',temp:24,humidity:95,risk:'high',diseases:['Late Blight HIGH','Damping Off','Mildew'],score:78},
                  {day:'Wed (Rain)',temp:23,humidity:91,risk:'high',diseases:['Late Blight HIGH','Downy Mildew'],score:71},
                  {day:'Thu',temp:27,humidity:72,risk:'medium',diseases:['Mildew watch'],score:38},
                  {day:'Fri',temp:29,humidity:61,risk:'low',diseases:['None significant'],score:18},
                  {day:'Sat',temp:31,humidity:55,risk:'low',diseases:['None significant'],score:12},
                ].map(d=>(
                  <div key={d.day} className={`flex items-center gap-3 p-2.5 rounded-xl ${d.risk==='high'?'bg-red-50 dark:bg-red-900/10 border border-red-200':d.risk==='medium'?'bg-amber-50 dark:bg-amber-900/10 border border-amber-200':'bg-[rgb(var(--c-bg))]'}`}>
                    <div className="w-16 text-[10px] font-extrabold text-[rgb(var(--c-text))] shrink-0">{d.day}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <ProgressBar value={d.score} max={100} color={d.risk==='high'?'red':d.risk==='medium'?'amber':'green'} height="h-1.5"/>
                        <span className="text-[10px] font-bold w-6 shrink-0" style={{color:d.risk==='high'?'#ef4444':d.risk==='medium'?'#f59e0b':'#22c55e'}}>{d.score}</span>
                      </div>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{d.diseases.join(' · ')}</p>
                    </div>
                    <div className="text-[9px] text-right text-[rgb(var(--c-muted))] w-16 shrink-0">{d.temp}°C<br/>{d.humidity}% RH</div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🐛 Pest Population Trends">
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={[
                  {week:'W1',aphids:120,borer:45,blight:20},{week:'W2',aphids:185,borer:62,blight:35},
                  {week:'W3',aphids:340,borer:78,blight:68},{week:'W4',aphids:520,borer:95,blight:112},
                  {week:'W5',aphids:430,borer:88,blight:85},{week:'W6',aphids:285,borer:71,blight:42},
                ]}>
                  <defs>
                    <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                    <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient>
                  </defs>
                  <XAxis dataKey="week" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={({active,payload,label})=>active&&payload?.length?<div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.stroke||p.color}}>{p.name}: <strong>{p.value}</strong></p>)}</div>:null}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Area type="monotone" dataKey="aphids" name="Aphids" stroke="#ef4444" fill="url(#gA)" strokeWidth={2}/>
                  <Area type="monotone" dataKey="borer" name="Stem Borer" stroke="#f59e0b" fill="url(#gB)" strokeWidth={2}/>
                  <Line type="monotone" dataKey="blight" name="Blight Index" stroke="#8b5cf6" strokeWidth={2} dot={false}/>
                </AreaChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        </div>
      )}

      {/* DRONE SCOUT TAB */}
      {tab === 'drone_scout' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🛰️ Drone-Based Pest Scouting" message="AI-powered multispectral imaging detects pest hotspots before ground-level symptoms appear, enabling precise targeted treatment." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Surveys Completed','8 this month','blue'],['Hotspots Identified','3','amber'],['Early Detections','2 (pre-symptom)','green'],['Treatment Precision','89%','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🛰️ Latest Drone Scouting Reports">
            <div className="space-y-4">
              {[
                { field:'Field X', date:'2023-10-13', coverage:'100%', findings:'Early aphid colony detected (NE quadrant, ~0.3 ha). NDVI anomaly at coordinates 7.2831°N, 3.7214°E.', severity:'medium', action:'Spot-treat NE quadrant only. Estimated product saving: 70% vs broadcast.', images:4 },
                { field:'Field M', date:'2023-10-12', coverage:'100%', findings:'Leaf blight symptomatic area expanded to 0.8 ha. Crown discolouration visible from RGB imagery.', severity:'high', action:'Full field treatment required. Schedule ground crew within 24h.', images:6 },
                { field:'Field Z', date:'2023-10-14', coverage:'85%', findings:'No significant pest pressure detected. Minor NDVI variability in SE corner — possible irrigation issue.', severity:'low', action:'Monitor next flight. Check SE irrigation nozzle #4.', images:3 },
              ].map(r => (
                <div key={r.field} className={`p-4 rounded-2xl border ${r.severity==='high'?'border-red-200 bg-red-50 dark:bg-red-900/10':r.severity==='medium'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-green-200 bg-green-50 dark:bg-green-900/10'}`}>
                  <div className="flex justify-between items-start mb-2">
                    <div><p className="font-extrabold text-sm">{r.field}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Survey: {r.date} · Coverage: {r.coverage} · {r.images} images</p></div>
                    <Badge color={r.severity==='high'?'red':r.severity==='medium'?'amber':'green'} size="xs">{r.severity}</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-text))] mb-2">{r.findings}</p>
                  <p className="text-xs font-bold text-green-700">💡 Action: {r.action}</p>
                  <Button size="xs" className="mt-2" onClick={() => toast.success('Report opened in detail view')}>View Full Report</Button>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* RESISTANCE MANAGEMENT TAB */}
      {tab === 'resistance' && (
        <div className="space-y-5">
          <AlertBanner type="warning" title="🧬 Resistance Management Alert" message="Resistance to lambda-cyhalothrin detected in Field M aphid population. Rotate to alternative chemistry immediately." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Resistance Events','2 Detected','red'],['Rotation Compliance','67%','amber'],['Chemical Classes Used','4 of 8','blue'],['IPM Adoption Score','74%','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🧬 Resistance Tracking by Pest">
              <div className="space-y-3">
                {[
                  { pest:'Aphids (Field M)', chemical:'Lambda-cyhalothrin (Pyrethroid)', status:'confirmed', alt:'Imidacloprid (Neonicotinoid) or Pirimicarb' },
                  { pest:'Tuta absoluta (Tomato)', chemical:'Spinosad (Spinosyn)', status:'suspected', alt:'Emamectin benzoate or Chlorantraniliprole' },
                  { pest:'Fusarium wilt', chemical:'Benomyl (MBC Fungicide)', status:'historical', alt:'Fludioxonil or FRAC Group 3 fungicides' },
                ].map(r => (
                  <div key={r.pest} className={`p-3.5 rounded-xl border ${r.status==='confirmed'?'border-red-200 bg-red-50 dark:bg-red-900/10':r.status==='suspected'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex justify-between items-start mb-1.5">
                      <p className="font-extrabold text-xs">{r.pest}</p>
                      <Badge color={r.status==='confirmed'?'red':r.status==='suspected'?'amber':'gray'} size="xs">{r.status}</Badge>
                    </div>
                    <p className="text-[10px] text-red-600 font-bold">❌ Resistant to: {r.chemical}</p>
                    <p className="text-[10px] text-green-700 font-bold mt-0.5">✅ Alternatives: {r.alt}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🔄 Chemical Rotation Schedule">
              <div className="space-y-3">
                <p className="text-[10px] text-[rgb(var(--c-muted))]">Rotate between IRAC/FRAC mode-of-action groups to prevent resistance buildup.</p>
                {[
                  { crop:'Rice', current:'Group 1A (Organophosphate)', next:'Group 3A (Pyrethroid)', dueIn:'3 applications', risk:'low' },
                  { crop:'Tomato', current:'Group 28 (Diamide)', next:'Group 6 (Avermectin)', dueIn:'1 application', risk:'high' },
                  { crop:'Maize', current:'Group 4A (Neonicotinoid)', next:'Group 22A (Oxadiazine)', dueIn:'2 applications', risk:'medium' },
                ].map(s => (
                  <div key={s.crop} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex justify-between mb-1.5"><p className="font-bold text-xs">{s.crop}</p><Badge color={s.risk==='high'?'red':s.risk==='medium'?'amber':'green'} size="xs">{s.risk} risk</Badge></div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">Current: {s.current}</p>
                    <p className="text-[9px] text-blue-600 font-bold">Rotate to: {s.next} in {s.dueIn}</p>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* IPM PROTOCOLS TAB - v10 */}
      {tab === 'ipm_protocols' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📋 Integrated Pest Management (IPM) Protocols" message="Science-based IPM protocols for West African crops. Follow these decision trees to minimize chemical usage while maximizing pest control effectiveness." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌾 IPM Decision Trees by Crop">
              <div className="space-y-3">
                {[
                  { crop:'Rice', pests:['Stemborer','Brown Planthopper','Blast Disease'], etl:'5% infestation', threshold:'25 moths/trap/night', protocol:'Scout weekly → Bio control first → Chemical at ETL', standard:'FAO-IPM Nigeria' },
                  { crop:'Maize', pests:['Armyworm','Stalk Borer','Smut'], etl:'10% plant damage', threshold:'1 larva per 5 plants', protocol:'Pheromone traps → Bt spray → Emamectin at ETL', standard:'CABI Protocol' },
                  { crop:'Tomato', pests:['Fruit Borer','Leaf Miner','Early Blight'], etl:'5% fruit damage', threshold:'2 larvae/plant', protocol:'Yellow sticky traps → Remove debris → Spinosad spray', standard:'NASC Nigeria' },
                  { crop:'Chilli', pests:['Aphids','Thrips','Anthracnose'], etl:'20% plant infestation', threshold:'50 aphids/leaf', protocol:'Water spray → Neem oil → Imidacloprid at ETL', standard:'FAO-IPM' },
                ].map(ipm => (
                  <div key={ipm.crop} className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))]">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-extrabold text-sm">{ipm.crop}</p>
                      <Badge color="blue" size="xs">{ipm.standard}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] mb-2">
                      <div><span className="text-[rgb(var(--c-muted))]">ETL: </span><span className="font-bold">{ipm.etl}</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Action threshold: </span><span className="font-bold">{ipm.threshold}</span></div>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">Target pests: {ipm.pests.join(', ')}</p>
                    <p className="text-[10px] font-bold text-green-700 dark:text-green-400">✅ Protocol: {ipm.protocol}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 IPM Compliance & Performance">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[['Chemical Interventions Avoided','8 this season','green'],['Bio-control Used','5 treatments','teal'],['Chemical Costs Saved','$640','green'],['IPM Compliance Score','78/100','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
                </div>
                <DataCard title="🧪 Approved Pesticide Registry" noPad>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[10px]">
                      <thead><tr className="border-b border-[rgb(var(--c-border))]"><th className="px-3 py-2 text-left font-extrabold uppercase text-[rgb(var(--c-muted))]">Product</th><th className="px-3 py-2 text-left font-extrabold uppercase text-[rgb(var(--c-muted))]">AI</th><th className="px-3 py-2 text-left font-extrabold uppercase text-[rgb(var(--c-muted))]">PHI</th><th className="px-3 py-2 text-left font-extrabold uppercase text-[rgb(var(--c-muted))]">MRL Status</th></tr></thead>
                      <tbody className="divide-y divide-[rgb(var(--c-border))]">
                        {[['Lambda-cyhalothrin 5% EC','Pyrethroids','21d','EU Compliant'],['Emamectin benzoate 5 SG','Macrocyclic lactones','14d','EU Compliant'],['Mancozeb 80 WP','Dithiocarbamates','7d','Export Risk'],['Imidacloprid 200 SL','Neonicotinoids','21d','EU Banned'],['Bacillus thuringiensis','Biological','0d','Organic OK']].map(([prod,ai,phi,status]) => (
                          <tr key={prod} className="hover:bg-[rgb(var(--c-bg))]">
                            <td className="px-3 py-2 font-bold">{prod}</td>
                            <td className="px-3 py-2 text-[rgb(var(--c-muted))]">{ai}</td>
                            <td className="px-3 py-2">{phi}</td>
                            <td className="px-3 py-2"><Badge color={status.includes('Compliant')?'green':status.includes('Risk')?'amber':status.includes('Banned')?'red':'teal'} size="xs">{status}</Badge></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </DataCard>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* BIOSECURITY TAB - v10 */}
      {tab === 'biosecurity' && (
        <div className="space-y-5">
          <AlertBanner type="warning" title="🔒 Farm Biosecurity Protocols" message="Maintain strict biosecurity measures to prevent disease introduction. All entry points and movements must be logged and controlled." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Biosecurity Score','82/100','green'],['Protocols Active','12 of 14','teal'],['Visitor Logs','8 this month','blue'],['Quarantine Zones','1 active','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="✅ Biosecurity Checklist">
              <div className="space-y-2">
                {[
                  { item:'All entry vehicles disinfected at gate', done:true, category:'Entry Control' },
                  { item:'Visitor footbaths maintained and checked daily', done:true, category:'Entry Control' },
                  { item:'PPE available at all field entries', done:true, category:'Equipment' },
                  { item:'Equipment cleaned between fields', done:false, category:'Equipment' },
                  { item:'Pest scouting log updated this week', done:true, category:'Monitoring' },
                  { item:'Perimeter fencing inspected monthly', done:false, category:'Physical Security' },
                  { item:'Waste disposal in designated areas only', done:true, category:'Hygiene' },
                  { item:'New planting material certified disease-free', done:true, category:'Inputs' },
                  { item:'Irrigation water source tested this quarter', done:true, category:'Water Quality' },
                  { item:'Staff trained on biosecurity protocols', done:false, category:'Training' },
                ].map((chk, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[rgb(var(--c-bg))] transition">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] shrink-0 ${chk.done?'bg-green-500':'bg-[rgb(var(--c-border))]'}`}>{chk.done?'✓':'○'}</div>
                    <div className="flex-1">
                      <p className={`text-xs font-medium ${chk.done?'text-[rgb(var(--c-text))]':'text-[rgb(var(--c-muted))]'}`}>{chk.item}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{chk.category}</p>
                    </div>
                    {!chk.done && <Badge color="amber" size="xs">Action needed</Badge>}
                  </div>
                ))}
                <div className="pt-2 border-t border-[rgb(var(--c-border))]">
                  <ProgressBar value={7} max={10} color="green" height="h-2" showPct label="Compliance: 7/10 protocols met"/>
                </div>
              </div>
            </DataCard>
            <DataCard title="📋 Visitor & Vehicle Log" headerRight={<Button size="xs" icon={<Plus className="w-3 h-3"/>} onClick={() => toast.success('New entry logged')}>Log Entry</Button>}>
              <div className="space-y-2">
                {[
                  { visitor:'NAFDAC Inspector', purpose:'Pesticide compliance audit', date:'Oct 14, 10:00', exit:'Oct 14, 12:30', vehicle:'Toyota Hilux AKM-421-KJ', disinfected:true },
                  { visitor:'AgriBank Loan Officer', purpose:'Farm valuation visit', date:'Oct 12, 09:30', exit:'Oct 12, 11:00', vehicle:'Honda CRV ABJ-345-JK', disinfected:true },
                  { visitor:'DJI Field Engineer', purpose:'Drone maintenance service', date:'Oct 10, 14:00', exit:'Oct 10, 17:30', vehicle:'Van LND-882-PR', disinfected:true },
                  { visitor:'Seed Supplier (AgriSeed Co.)', purpose:'Seed delivery', date:'Oct 8, 08:00', exit:'Oct 8, 09:00', vehicle:'Truck LND-112-AB', disinfected:false },
                ].map(v => (
                  <div key={v.visitor} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <p className="font-extrabold text-xs">{v.visitor}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{v.purpose}</p>
                      </div>
                      <Badge color={v.disinfected?'green':'red'} size="xs">{v.disinfected?'Disinfected':'⚠️ Skipped'}</Badge>
                    </div>
                    <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))] mt-1">
                      <span>📅 {v.date}</span><span>🚗 {v.vehicle}</span>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}


          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={SEV_COLORS[selected.severity]} size="sm" dot pulse={selected.severity==='critical'}>{selected.severity} severity</Badge>
              <Badge color={STATUS_COLORS[selected.status]} dot size="sm">{selected.status}</Badge>
              {selected.isQuarantine && <Badge color="red" size="sm">🚫 Quarantine Notifiable</Badge>}
              {selected.crop && <Badge color="green" size="sm">🌱 {selected.crop}</Badge>}
            </div>

            <Tabs tabs={[{value:'overview',label:'Overview'},{value:'treatment',label:'Treatments'},{value:'history',label:'History'}]} active={detailTab} onChange={setDetailTab} variant="pills" />

            {detailTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[['Affected Area',`${selected.affectedArea} ha`,'red'],['Treatment Cost',`$${selected.treatmentCost||0}`,'amber'],['PHI',`${selected.phiDays||'N/A'} days`,'blue'],['Re-entry',`${selected.reentryInterval||'N/A'} days`,'purple']].map(([l,v,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                      <p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p>
                      <p className={`text-xl font-extrabold text-${c}-600`}>{v}</p>
                    </div>
                  ))}
                </div>
                {selected.symptoms && <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4"><p className="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1 uppercase">Symptoms & Observations</p><p className="text-sm text-amber-700 dark:text-amber-400 leading-relaxed">{selected.symptoms}</p></div>}
                <div className="grid grid-cols-2 gap-3">
                  {[['Detected By',selected.detectedBy||'—'],['Treatment Product',selected.treatmentName||'None applied'],['Treatment Type',selected.treatmentType||'None'],['Follow-up Date',selected.followUpDate?new Date(selected.followUpDate).toLocaleDateString():'Not scheduled'],['Weather at Detection',selected.weatherConditions||'Not recorded'],['Treatment Date',selected.treatmentDate?new Date(selected.treatmentDate).toLocaleDateString():'Not treated']].map(([l,v])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                      <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p>
                      <p className="text-sm font-semibold text-[rgb(var(--c-text))] capitalize">{v}</p>
                    </div>
                  ))}
                </div>
                {selected.notes && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-sm text-[rgb(var(--c-muted))]">{selected.notes}</div>}
              </div>
            )}

            {detailTab === 'treatment' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-xs font-bold uppercase text-[rgb(var(--c-text))]">Treatment Log ({selected.treatments?.length||0})</p>
                  <Button size="sm" icon={<Plus className="w-3.5 h-3.5"/>} onClick={()=>{setDetailOpen(false);openTreat(selected);}}>Add Treatment</Button>
                </div>
                {selected.treatments?.length ? (
                  <div className="space-y-3">
                    {selected.treatments.map(t=>(
                      <div key={t.id} className="p-4 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                        <div className="flex justify-between mb-2"><p className="font-bold text-sm text-[rgb(var(--c-text))]">{t.treatmentName}</p><Badge color="blue" size="xs">{t.treatmentType}</Badge></div>
                        <div className="grid grid-cols-3 gap-2 text-xs text-[rgb(var(--c-muted))]">
                          <span>📅 {t.date}</span><span>💰 ${t.cost||0}</span>{t.effectiveness&&<span>✓ {t.effectiveness}% eff.</span>}
                        </div>
                        {t.notes && <p className="text-xs text-[rgb(var(--c-muted))] mt-2 italic">{t.notes}</p>}
                      </div>
                    ))}
                  </div>
                ) : <EmptyState icon="💊" title="No treatments logged" message="Log chemical, biological or cultural treatments." action={()=>{setDetailOpen(false);openTreat(selected);}} actionLabel="Add Treatment" />}
              </div>
            )}

            {detailTab === 'history' && (
              <div>
                <Timeline items={[
                  {title:'Incident Detected',description:`${selected.pestName} identified in ${selected.fieldName}`,time:selected.detectionDate,color:'red',icon:'🔍'},
                  ...(selected.treatmentDate?[{title:'Treatment Applied',description:`${selected.treatmentName||'Treatment'} applied`,time:selected.treatmentDate,color:'blue',icon:'💊'}]:[]),
                  ...(selected.status==='resolved'?[{title:'Resolved',description:'Incident closed',time:selected.resolvedAt?.slice(0,10)||'',color:'green',icon:'✅'}]:[]),
                  ...(selected.followUpDate?[{title:'Follow-up Due',description:'Scheduled inspection',time:selected.followUpDate,color:'amber',icon:'📅'}]:[]),
                ]} />
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              {selected.status !== 'resolved' && <Button icon={<CheckCircle className="w-4 h-4"/>} variant="success" onClick={()=>{handleResolve(selected);setDetailOpen(false);}}>Mark Resolved</Button>}
              <Button variant="secondary" icon={<Zap className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openTreat(selected);}}>Log Treatment</Button>
              <Button variant="secondary" icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openEdit(selected);}}>Edit</Button>
              {selected.severity !== 'critical' && <Button variant="warning" icon={<AlertTriangle className="w-4 h-4"/>} onClick={()=>{escalate(selected);setDetailOpen(false);}}>Escalate</Button>}
              <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* TREATMENT MODAL */}
      <Modal isOpen={treatOpen} onClose={()=>setTreatOpen(false)} title="Log Treatment" subtitle={`Pest: ${selected?.pestName} · ${selected?.fieldName}`} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Treatment Type"><Select value={treatForm.treatmentType} onChange={e=>setTreatForm(p=>({...p,treatmentType:e.target.value}))}>{TREATMENT_TYPES.map(t=><option key={t} className="capitalize">{t}</option>)}</Select></FormField>
            <FormField label="Application Date" required><Input type="date" value={treatForm.date} onChange={e=>setTreatForm(p=>({...p,date:e.target.value}))}/></FormField>
          </div>
          <FormField label="Product / Method" required><Input value={treatForm.treatmentName} onChange={e=>setTreatForm(p=>({...p,treatmentName:e.target.value}))} placeholder="e.g. Lambda-cyhalothrin 5% EC @ 1L/ha"/></FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Cost ($)"><Input type="number" value={treatForm.cost} onChange={e=>setTreatForm(p=>({...p,cost:e.target.value}))} min="0" step="0.01" prefix="$"/></FormField>
            <FormField label="Effectiveness (estimated %)"><Input type="number" value={treatForm.effectiveness} onChange={e=>setTreatForm(p=>({...p,effectiveness:e.target.value}))} min="0" max="100" suffix="%"/></FormField>
            <FormField label="Re-entry (days)" hint="Days before field entry"><Input type="number" value={treatForm.reentryInterval} onChange={e=>setTreatForm(p=>({...p,reentryInterval:e.target.value}))} suffix="days" min="0"/></FormField>
            <FormField label="PHI (days)" hint="Days before harvest"><Input type="number" value={treatForm.phiDays} onChange={e=>setTreatForm(p=>({...p,phiDays:e.target.value}))} suffix="days" min="0"/></FormField>
          </div>
          <FormField label="Application Notes"><Textarea value={treatForm.notes} onChange={e=>setTreatForm(p=>({...p,notes:e.target.value}))} rows={3} maxLength={400} placeholder="Rate, coverage, weather conditions, applicator..."/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setTreatOpen(false)}>Cancel</Button>
            <Button onClick={handleTreatment} loading={saving} icon={<Zap className="w-4 h-4"/>}>Log Treatment</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Report Pest / Disease" subtitle="Document a new pest or disease incident" size="xl"><PestForm onSave={handleCreate} label="Submit Report"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Report" subtitle={selected?.pestName} size="xl"><PestForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Delete Report" message={`Delete report for "${selected?.pestName}"?`} icon="🗑"/>
      {tab === 'biocontrol' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌿 Biological Control Programme" message="Deploy beneficial organisms and natural control methods to manage pests sustainably, reduce chemical costs, and support GlobalG.A.P. IPM requirements." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Biocontrol Agents','4','green'],['Chemical Use Reduction','28% vs 2022','teal'],['Fields Under BCA','3 fields','blue'],['Cost Savings','₦84,000/season','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🐛 Beneficial Organism Releases">
              <div className="space-y-3">
                {[
                  { agent:'Trichogramma wasps', target:'Borer eggs (rice, maize)', fields:['Field X','Field E'], released:'Oct 8, 2023', freq:'Every 3 weeks', cost:'₦18,000/release', efficacy:'72%', source:'BioControl Nigeria Ltd' },
                  { agent:'Predatory mites (Phytoseiidae)', target:'Spider mites (chilli, tomato)', fields:['Field K','Field M'], released:'Oct 2, 2023', freq:'Monthly', cost:'₦24,000/release', efficacy:'68%', source:'IITA Ibadan' },
                  { agent:'Bacillus thuringiensis (Bt)', target:'Caterpillars, borers', fields:['Field X','Field E','Field M'], released:'Sep 28, 2023', freq:'Fortnightly', cost:'₦12,000/spray', efficacy:'80%', source:'AgroMart Nigeria' },
                  { agent:'Trichoderma harzianum (soil)', target:'Root diseases (Fusarium, Pythium)', fields:['All fields'], released:'At planting', freq:'Per season', cost:'₦8,000/field', efficacy:'62%', source:'IITA Ibadan' },
                ].map(b => (
                  <div key={b.agent} className="p-3.5 rounded-xl border border-green-100 bg-green-50/10">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-extrabold text-xs text-green-700 dark:text-green-400">{b.agent}</p>
                      <Badge color="green" size="xs">Efficacy {b.efficacy}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[9px]">
                      <span><span className="text-[rgb(var(--c-muted))]">Target: </span>{b.target}</span>
                      <span><span className="text-[rgb(var(--c-muted))]">Freq: </span>{b.freq}</span>
                      <span><span className="text-[rgb(var(--c-muted))]">Last: </span>{b.released}</span>
                      <span className="text-green-600 font-bold">{b.cost}</span>
                    </div>
                    <div className="flex gap-1 mt-1.5">
                      {b.fields.map(f => <Badge key={f} color="teal" size="xs">{f}</Badge>)}
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🌺 Conservation Biocontrol">
              <div className="space-y-3">
                <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl border">
                  <p className="font-bold text-xs mb-2">🌸 Insectary Plants (Habitat strips)</p>
                  <div className="space-y-1.5">
                    {[
                      { plant:'Sunflower border rows', benefit:'Attracts hoverflies (aphid predators)', location:'All field borders', status:'active' },
                      { plant:'African basil (interplanted)', benefit:'Repels whitefly, aphids', location:'Field K, Field M', status:'active' },
                      { plant:'Marigold border strip', benefit:'Nematode deterrent, whitefly repellent', location:'Field Z, Field M', status:'active' },
                      { plant:'Cowpea trap crop', benefit:'Draws aphids away from chilli', location:'Field K perimeter', status:'active' },
                    ].map(p => (
                      <div key={p.plant} className="flex items-start gap-2 text-[10px]">
                        <span className="text-green-500 mt-0.5">🌱</span>
                        <div className="flex-1">
                          <p className="font-semibold">{p.plant}</p>
                          <p className="text-[rgb(var(--c-muted))]">{p.benefit} · {p.location}</p>
                        </div>
                        <Badge color="green" size="xs">{p.status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl border">
                  <p className="font-bold text-xs mb-2">📊 Biocontrol vs Chemical Cost Comparison</p>
                  <div className="space-y-2">
                    {[
                      { pest:'Stem borers (rice)', bio_cost:'₦36,000/ha/season', chem_cost:'₦88,000/ha/season', saving:'₦52,000' },
                      { pest:'Spider mites (chilli)', bio_cost:'₦28,000/ha/season', chem_cost:'₦64,000/ha/season', saving:'₦36,000' },
                      { pest:'Root diseases', bio_cost:'₦8,000/ha/season', chem_cost:'₦32,000/ha/season', saving:'₦24,000' },
                    ].map(r => (
                      <div key={r.pest} className="flex items-center justify-between text-[9px] p-2 bg-green-50 dark:bg-green-900/10 rounded-lg">
                        <span className="font-semibold">{r.pest}</span>
                        <span className="text-amber-600">Chem: {r.chem_cost}</span>
                        <span className="text-green-600">Bio: {r.bio_cost}</span>
                        <Badge color="green" size="xs">Saves {r.saving}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'economic_threshold' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💰 Economic Threshold Analysis" message="The Economic Threshold (ET) is the pest population level at which control costs are justified by yield loss prevention. Only spray when needed." dismissible/>
          <DataCard title="📊 Current Pest Populations vs Economic Thresholds">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Field','Pest','Crop','Current Count','Economic Threshold','Status','Yield Risk','Action'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[8px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { field:'Field X', pest:'Brown planthopper', crop:'Rice', count:'2.8/hill', et:'5/hill', pct:56, status:'below', yieldRisk:'<5%', action:'Monitor weekly' },
                    { field:'Field M', pest:'Potato aphid', crop:'Potato', count:'38/leaf', et:'25/leaf', pct:152, status:'above', yieldRisk:'15–25%', action:'🚨 SPRAY TODAY — exceeds ET' },
                    { field:'Field Z', pest:'Diamondback moth', crop:'Cabbage', count:'0.8/plant', et:'2/plant', pct:40, status:'below', yieldRisk:'<5%', action:'Monitor — BCA active' },
                    { field:'Field K', pest:'Chilli thrips', crop:'Chilli', count:'4.2/leaf', et:'5/leaf', pct:84, status:'near', yieldRisk:'8–12%', action:'⚠️ Near threshold — scout every 3 days' },
                    { field:'Field K', pest:'Whitefly (chilli)', crop:'Chilli', count:'8.8/plant', et:'10/plant', pct:88, status:'near', yieldRisk:'10–15%', action:'⚠️ Near threshold — prepare spray' },
                    { field:'Field E', pest:'Fall armyworm', crop:'Maize', count:'0.4/plant', et:'1/plant', pct:40, status:'below', yieldRisk:'<5%', action:'Monitor — BCA deployed' },
                  ].map(r => (
                    <tr key={r.field+r.pest} className={`hover:bg-[rgb(var(--c-bg))] ${r.status === 'above' ? 'bg-red-50/20' : r.status === 'near' ? 'bg-amber-50/10' : ''}`}>
                      <td className="px-2 py-2.5 font-extrabold">{r.field}</td>
                      <td className="px-2 py-2.5 font-semibold">{r.pest}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.crop}</td>
                      <td className={`px-2 py-2.5 font-extrabold ${r.status === 'above' ? 'text-red-500' : r.status === 'near' ? 'text-amber-500' : 'text-green-600'}`}>{r.count}</td>
                      <td className="px-2 py-2.5">{r.et}</td>
                      <td className="px-2 py-2.5">
                        <div>
                          <ProgressBar value={Math.min(r.pct,100)} max={100} color={r.status === 'above' ? 'red' : r.status === 'near' ? 'amber' : 'green'} height="h-1.5"/>
                          <span className={`text-[8px] font-bold ${r.status === 'above' ? 'text-red-500' : r.status === 'near' ? 'text-amber-500' : 'text-green-600'}`}>{r.pct}% of ET</span>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-[9px]">{r.yieldRisk}</td>
                      <td className={`px-2 py-2.5 text-[9px] font-bold ${r.status === 'above' ? 'text-red-600' : r.status === 'near' ? 'text-amber-600' : 'text-green-600'}`}>{r.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}


    </div>
  );
}

const mockReports = [
  {_id:'p1',pestName:'Stemborer',pestType:'insect',crop:'Rice',fieldName:'Field M',severity:'high',status:'active',affectedArea:1.2,symptoms:'Deadheart on young plants, frass visible, 30% infestation rate',treatmentType:'chemical',treatmentName:'Lambda-cyhalothrin 5% EC',treatmentDate:'2023-10-06',treatmentCost:85,reentryInterval:'2',phiDays:'21',detectionDate:'2023-10-04',detectedBy:'James Mason',weatherConditions:'Humid, 28°C',notes:'Spread from neighbouring farm',followUpDate:new Date(Date.now()+3*86400000).toISOString().split('T')[0],isQuarantine:false,treatments:[{id:'tr1',treatmentType:'chemical',treatmentName:'Lambda-cyhalothrin 5% EC',date:'2023-10-06',cost:85,effectiveness:'70',notes:'First application',recordedAt:'2023-10-06T09:00:00Z'}],createdAt:'2023-10-04T10:00:00Z'},
  {_id:'p2',pestName:'Fusarium Wilt',pestType:'fungal',crop:'Tomato',fieldName:'Field X',severity:'moderate',status:'treated',affectedArea:0.4,symptoms:'Yellowing and wilting of lower leaves, brown vascular discoloration',treatmentType:'chemical',treatmentName:'Mancozeb 80 WP',treatmentDate:'2023-10-02',treatmentCost:42,reentryInterval:'1',phiDays:'14',detectionDate:'2023-09-28',detectedBy:'Sarah Johnson',weatherConditions:'High humidity after rain',notes:'Improve drainage in affected area',followUpDate:new Date(Date.now()+7*86400000).toISOString().split('T')[0],isQuarantine:false,treatments:[{id:'tr2',treatmentType:'chemical',treatmentName:'Mancozeb 80 WP',date:'2023-10-02',cost:42,effectiveness:'80',notes:'',recordedAt:'2023-10-02T08:00:00Z'}],createdAt:'2023-09-28T10:00:00Z'},
  {_id:'p3',pestName:'Armyworm',pestType:'insect',crop:'Maize',fieldName:'Field K',severity:'critical',status:'active',affectedArea:2.1,symptoms:'Mass defoliation, large larvae visible at night, 80% canopy damage',treatmentType:'chemical',treatmentName:'Emamectin benzoate 5 SG',treatmentDate:'',treatmentCost:0,reentryInterval:'',phiDays:'',detectionDate:'2023-10-09',detectedBy:'Emeka Eze',weatherConditions:'Dry, strong wind',notes:'Possible migration from Field E — immediate action required',followUpDate:new Date(Date.now()+1*86400000).toISOString().split('T')[0],isQuarantine:false,treatments:[],createdAt:'2023-10-09T06:00:00Z'},
  {_id:'p4',pestName:'Mosaic Virus',pestType:'viral',crop:'Cassava',fieldName:'Field E',severity:'high',status:'monitoring',affectedArea:0.8,symptoms:'Mosaic pattern on young leaves, chlorosis, stunted growth, 15% plant affected',treatmentType:'cultural',treatmentName:'Rogue infected plants',treatmentDate:'2023-09-25',treatmentCost:15,reentryInterval:'0',phiDays:'0',detectionDate:'2023-09-20',detectedBy:'Sarah Johnson',weatherConditions:'High whitefly population noted',notes:'Virus spread by whitefly — control insect vector',followUpDate:new Date(Date.now()+14*86400000).toISOString().split('T')[0],isQuarantine:false,treatments:[{id:'tr3',treatmentType:'cultural',treatmentName:'Rogue infected plants',date:'2023-09-25',cost:15,effectiveness:'50',notes:'Removed 18 plants',recordedAt:'2023-09-25T09:00:00Z'}],createdAt:'2023-09-20T10:00:00Z'},
  {_id:'p5',pestName:'Root-knot Nematode',pestType:'nematode',crop:'Chilli',fieldName:'Field Z',severity:'low',status:'resolved',affectedArea:0.2,symptoms:'Galling on roots, stunted plants in patches',treatmentType:'biological',treatmentName:'Trichoderma harzianum',treatmentDate:'2023-09-15',treatmentCost:28,reentryInterval:'0',phiDays:'0',detectionDate:'2023-09-10',detectedBy:'James Mason',weatherConditions:'Normal',notes:'Rotation with non-host recommended',followUpDate:'',resolvedAt:'2023-09-30',isQuarantine:false,treatments:[],createdAt:'2023-09-10T10:00:00Z'},
];
const mockMonthlyTrend = [{month:'Jun',incidents:2,resolved:1},{month:'Jul',incidents:3,resolved:2},{month:'Aug',incidents:5,resolved:3},{month:'Sep',incidents:4,resolved:4},{month:'Oct',incidents:5,resolved:2}];
const mockTopPests = [{name:'Stemborer',occurrences:8,lastSeen:'Oct 2023',totalCost:450,avgSeverity:'high'},{name:'Armyworm',occurrences:5,lastSeen:'Oct 2023',totalCost:320,avgSeverity:'critical'},{name:'Aphids',occurrences:4,lastSeen:'Sep 2023',totalCost:180,avgSeverity:'moderate'},{name:'Thrips',occurrences:3,lastSeen:'Aug 2023',totalCost:95,avgSeverity:'low'}];
const mockTreatmentEff = [{type:'chemical',eff:84,uses:12,avgCost:65},{type:'biological',eff:72,uses:5,avgCost:35},{type:'integrated',eff:90,uses:3,avgCost:120},{type:'cultural',eff:58,uses:4,avgCost:15}];
