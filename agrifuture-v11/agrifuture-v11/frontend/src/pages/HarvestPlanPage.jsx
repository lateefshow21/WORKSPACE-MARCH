import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Eye, Download, TrendingUp, Package, DollarSign, Calendar, CheckCircle, Clock, AlertTriangle, Truck, Star, BarChart2, Filter, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend, ComposedChart, Line, LineChart } from 'recharts';
import { PageHeader, StatCard, Table, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Pagination, SearchInput, Tabs, ProgressBar, DataCard, Toggle, AlertBanner, EmptyState, Timeline, NumberInput, FilterBar, ScoreCard, RatingStars } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const CROPS = ['Rice','Maize','Chilli','Cabbage','Tomato','Cassava','Yam','Groundnut','Soybean','Cowpea','Sorghum','Wheat','Potato'];
const FIELDS = ['Field X','Field M','Field E','Field Z','Field K','Field A'];
const GRADES = ['Premium A','Grade A','Grade B','Grade C','Reject'];
const GRADE_COLORS = { 'Premium A':'purple','Grade A':'green','Grade B':'blue','Grade C':'amber','Reject':'red' };
const STATUS_LIST = ['planned','in_progress','completed','cancelled','on_hold'];
const STATUS_COLORS = { planned:'blue', in_progress:'amber', completed:'green', cancelled:'red', on_hold:'gray' };
const BUYERS = ['FoodCo Ltd','Agro Market NG','Export Africa','Local Market','Direct Consumer','Cooperative','Cold Store Ltd'];
const UNITS = ['kg','tonnes','bags','crates','pieces'];

const DEFAULT_FORM = {
  crop:'', fieldName:'', plannedDate:'', actualDate:'', status:'planned',
  targetYield:'', actualYield:'', unit:'kg', gradeBreakdown:{ 'Premium A':0, 'Grade A':0, 'Grade B':0, 'Grade C':0, 'Reject':0 },
  pricePerUnit:'', buyer:'', paymentStatus:'pending', laborCost:'', transportCost:'', processingCost:'',
  storageLocation:'', storageDuration:'', notes:'', qualityRating:0, moistureContent:'', dryMatterContent:''
};

export default function HarvestPlanPage() {
  const toast = useToast();
  const [harvests, setHarvests] = useState(mockHarvests);
  const [tab, setTab] = useState('overview');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCrop, setFilterCrop] = useState('');
  const [filterField, setFilterField] = useState('');
  const [page, setPage] = useState(1);
  const [detailTab, setDetailTab] = useState('overview');
  const [period, setPeriod] = useState('all');

  const setF = (k,v) => setForm(p=>({...p,[k]:v}));

  const filtered = useMemo(() => harvests.filter(h => {
    if (search && !h.crop.toLowerCase().includes(search.toLowerCase()) && !h.fieldName.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && h.status !== filterStatus) return false;
    if (filterCrop && h.crop !== filterCrop) return false;
    if (filterField && h.fieldName !== filterField) return false;
    return true;
  }), [harvests, search, filterStatus, filterCrop, filterField]);

  const stats = useMemo(() => {
    const completed = harvests.filter(h=>h.status==='completed');
    return {
      total: harvests.length,
      completed: completed.length,
      inProgress: harvests.filter(h=>h.status==='in_progress').length,
      planned: harvests.filter(h=>h.status==='planned').length,
      totalYield: completed.reduce((s,h)=>s+(h.actualYield||0),0),
      totalRevenue: completed.reduce((s,h)=>s+(h.actualYield||0)*(h.pricePerUnit||0),0),
      totalCost: completed.reduce((s,h)=>s+(h.laborCost||0)+(h.transportCost||0)+(h.processingCost||0),0),
      avgQuality: completed.length ? Math.round(completed.reduce((s,h)=>s+(h.qualityRating||0),0)/completed.length*10)/10 : 0,
    };
  }, [harvests]);

  const openCreate = () => { setForm(DEFAULT_FORM); setCreateOpen(true); };
  const openDetail = (h) => { setSelected(h); setDetailTab('overview'); setDetailOpen(true); };
  const openEdit = (h) => {
    setSelected(h);
    setForm({ crop:h.crop, fieldName:h.fieldName, plannedDate:h.plannedDate||'', actualDate:h.actualDate||'', status:h.status, targetYield:String(h.targetYield||''), actualYield:String(h.actualYield||''), unit:h.unit||'kg', gradeBreakdown:h.gradeBreakdown||{ 'Premium A':0,'Grade A':0,'Grade B':0,'Grade C':0,'Reject':0 }, pricePerUnit:String(h.pricePerUnit||''), buyer:h.buyer||'', paymentStatus:h.paymentStatus||'pending', laborCost:String(h.laborCost||''), transportCost:String(h.transportCost||''), processingCost:String(h.processingCost||''), storageLocation:h.storageLocation||'', storageDuration:String(h.storageDuration||''), notes:h.notes||'', qualityRating:h.qualityRating||0, moistureContent:String(h.moistureContent||''), dryMatterContent:String(h.dryMatterContent||'') });
    setEditOpen(true);
  };

  const handleCreate = async () => {
    if (!form.crop || !form.fieldName || !form.plannedDate) return toast.error('Crop, field, and planned date required.');
    setSaving(true);
    try {
      const h = { ...form, _id:String(Date.now()), targetYield:parseFloat(form.targetYield)||0, actualYield:parseFloat(form.actualYield)||0, pricePerUnit:parseFloat(form.pricePerUnit)||0, laborCost:parseFloat(form.laborCost)||0, transportCost:parseFloat(form.transportCost)||0, processingCost:parseFloat(form.processingCost)||0, storageDuration:parseInt(form.storageDuration)||0, moistureContent:parseFloat(form.moistureContent)||0, dryMatterContent:parseFloat(form.dryMatterContent)||0, createdAt:new Date().toISOString() };
      setHarvests(p=>[h,...p]);
      setCreateOpen(false); setForm(DEFAULT_FORM);
      toast.success('Harvest plan created!');
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setHarvests(p=>p.map(h=>h._id===selected._id?{...h,...form,targetYield:parseFloat(form.targetYield)||0,actualYield:parseFloat(form.actualYield)||0,pricePerUnit:parseFloat(form.pricePerUnit)||0,laborCost:parseFloat(form.laborCost)||0,transportCost:parseFloat(form.transportCost)||0,processingCost:parseFloat(form.processingCost)||0}:h));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Harvest record updated!');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setHarvests(p=>p.filter(h=>h._id!==selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Deleted.');
    } finally { setDeleting(false); }
  };

  const markComplete = (h) => {
    setHarvests(p=>p.map(x=>x._id===h._id?{...x,status:'completed',actualDate:new Date().toISOString().split('T')[0]}:x));
    toast.success(`Harvest marked complete!`);
  };

  const exportCSV = () => {
    const csv = ['Crop,Field,Status,Planned Date,Actual Date,Target Yield,Actual Yield,Unit,Price/Unit,Revenue,Labor Cost,Transport Cost,Buyer,Quality Rating'].concat(
      harvests.map(h=>`"${h.crop}","${h.fieldName}","${h.status}","${h.plannedDate||''}","${h.actualDate||''}","${h.targetYield}","${h.actualYield||''}","${h.unit}","${h.pricePerUnit}","${((h.actualYield||0)*(h.pricePerUnit||0)).toFixed(2)}","${h.laborCost||0}","${h.transportCost||0}","${h.buyer||''}","${h.qualityRating||0}"`)
    ).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='harvests.csv';a.click();
    toast.success('Exported!');
  };

  const CT = ({active,payload,label}) => { if(!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {typeof p.value==='number'?p.value.toLocaleString():p.value}</p>)}</div>; };
  const PIE_COLORS = ['#8b5cf6','#22c55e','#3b82f6','#f59e0b','#ef4444'];

  const CROP_EMOJIS = { Rice:'🌾', Maize:'🌽', Chilli:'🌶️', Cabbage:'🥬', Tomato:'🍅', Cassava:'🍠', Yam:'🍠', Groundnut:'🥜', Soybean:'🫘', Sorghum:'🌾', Cowpea:'🫘' };

  const HarvestForm = ({ onSave, label }) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🌾 Harvest Information</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Crop" required><Select value={form.crop} onChange={e=>setF('crop',e.target.value)}><option value="">Select crop</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
          <FormField label="Field" required><Select value={form.fieldName} onChange={e=>setF('fieldName',e.target.value)}><option value="">Select field</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
          <FormField label="Planned Date" required><Input type="date" value={form.plannedDate} onChange={e=>setF('plannedDate',e.target.value)}/></FormField>
          <FormField label="Actual Harvest Date"><Input type="date" value={form.actualDate} onChange={e=>setF('actualDate',e.target.value)}/></FormField>
          <FormField label="Status"><Select value={form.status} onChange={e=>setF('status',e.target.value)}>{STATUS_LIST.map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}</Select></FormField>
          <FormField label="Yield Unit"><Select value={form.unit} onChange={e=>setF('unit',e.target.value)}>{UNITS.map(u=><option key={u}>{u}</option>)}</Select></FormField>
          <FormField label={`Target Yield (${form.unit})`}><Input type="number" value={form.targetYield} onChange={e=>setF('targetYield',e.target.value)} min="0" suffix={form.unit}/></FormField>
          <FormField label={`Actual Yield (${form.unit})`}><Input type="number" value={form.actualYield} onChange={e=>setF('actualYield',e.target.value)} min="0" suffix={form.unit}/></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">📦 Grade Breakdown</p>
        <div className="grid grid-cols-5 gap-2">
          {GRADES.map(g=>(
            <FormField key={g} label={g} hint={`${form.unit}`}><Input type="number" value={form.gradeBreakdown[g]||0} onChange={e=>setF('gradeBreakdown',{...form.gradeBreakdown,[g]:parseFloat(e.target.value)||0})} min="0"/></FormField>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">💰 Sales & Revenue</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Price per Unit ($)"><Input type="number" value={form.pricePerUnit} onChange={e=>setF('pricePerUnit',e.target.value)} min="0" step="0.01" prefix="$"/></FormField>
          <FormField label="Buyer"><Select value={form.buyer} onChange={e=>setF('buyer',e.target.value)}><option value="">Not assigned</option>{BUYERS.map(b=><option key={b}>{b}</option>)}</Select></FormField>
          <FormField label="Payment Status"><Select value={form.paymentStatus} onChange={e=>setF('paymentStatus',e.target.value)}>{['pending','partial','paid','overdue'].map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
          {form.actualYield && form.pricePerUnit && (
            <div className="col-span-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
              <p className="text-xs font-bold text-green-800 dark:text-green-300">Estimated Revenue</p>
              <p className="text-2xl font-extrabold text-green-600">${(parseFloat(form.actualYield)*parseFloat(form.pricePerUnit)).toLocaleString(undefined,{minimumFractionDigits:2})}</p>
            </div>
          )}
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🚛 Costs & Storage</p>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Labor Cost ($)"><Input type="number" value={form.laborCost} onChange={e=>setF('laborCost',e.target.value)} min="0" prefix="$"/></FormField>
          <FormField label="Transport Cost ($)"><Input type="number" value={form.transportCost} onChange={e=>setF('transportCost',e.target.value)} min="0" prefix="$"/></FormField>
          <FormField label="Processing Cost ($)"><Input type="number" value={form.processingCost} onChange={e=>setF('processingCost',e.target.value)} min="0" prefix="$"/></FormField>
          <FormField label="Storage Location"><Input value={form.storageLocation} onChange={e=>setF('storageLocation',e.target.value)} placeholder="e.g. Warehouse A"/></FormField>
          <FormField label="Storage Duration (days)"><Input type="number" value={form.storageDuration} onChange={e=>setF('storageDuration',e.target.value)} min="0" suffix="days"/></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🧪 Quality Metrics</p>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Quality Rating (1–5)"><div className="flex items-center gap-3 mt-1"><RatingStars value={form.qualityRating} onChange={v=>setF('qualityRating',v)} max={5}/></div></FormField>
          <FormField label="Moisture Content %" hint="Target: 12–14%"><Input type="number" value={form.moistureContent} onChange={e=>setF('moistureContent',e.target.value)} min="0" max="100" step="0.1" suffix="%"/></FormField>
          <FormField label="Dry Matter %"><Input type="number" value={form.dryMatterContent} onChange={e=>setF('dryMatterContent',e.target.value)} min="0" max="100" step="0.1" suffix="%"/></FormField>
        </div>
      </div>
      <FormField label="Notes"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={2} maxLength={500}/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  const columns = [
    { key:'crop', label:'Crop', render:(v,row)=>(
      <div className="flex items-center gap-2">
        <span className="text-xl">{CROP_EMOJIS[v]||'🌱'}</span>
        <div><p className="font-bold text-sm text-[rgb(var(--c-text))]">{v}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{row.fieldName}</p></div>
      </div>
    )},
    { key:'status', label:'Status', render:v=><Badge color={STATUS_COLORS[v]||'gray'} dot size="xs">{v.replace('_',' ')}</Badge> },
    { key:'plannedDate', label:'Planned', render:v=><span className="text-xs">{v?new Date(v).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'}):'—'}</span> },
    { key:'actualYield', label:'Actual Yield', sortable:true, render:(v,row)=>(
      <div>
        <p className="text-xs font-bold text-[rgb(var(--c-text))]">{v?`${Number(v).toLocaleString()} ${row.unit}`:'—'}</p>
        {v && row.targetYield && <p className={`text-[9px] font-semibold ${v>=row.targetYield?'text-green-500':'text-amber-500'}`}>{Math.round(v/row.targetYield*100)}% of target</p>}
      </div>
    )},
    { key:'pricePerUnit', label:'Price/Unit', render:(v,row)=><span className="text-xs font-semibold text-green-600">${v}/{row.unit}</span> },
    { key:'_rev', label:'Revenue', render:(_,row)=>{const r=(row.actualYield||0)*(row.pricePerUnit||0);return <span className="text-xs font-extrabold text-green-600">{r>0?`$${r.toLocaleString(undefined,{maximumFractionDigits:0})}`:'—'}</span>;} },
    { key:'buyer', label:'Buyer', render:v=><span className="text-xs text-[rgb(var(--c-muted))]">{v||'—'}</span> },
    { key:'qualityRating', label:'Quality', render:v=><RatingStars value={v||0} max={5} readOnly/> },
    { key:'_a', label:'', render:(_,row)=>(
      <div className="flex gap-1 justify-end">
        <button onClick={e=>{e.stopPropagation();openDetail(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
        {row.status!=='completed' && <button onClick={e=>{e.stopPropagation();markComplete(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition" title="Mark Complete"><CheckCircle className="w-3.5 h-3.5"/></button>}
        <button onClick={e=>{e.stopPropagation();openEdit(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-amber-500 hover:bg-amber-50 transition"><Edit className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();setSelected(row);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
      </div>
    )},
  ];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Harvest Planning" subtitle="Plan, track, grade and sell your harvests with full cost & revenue analytics"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={exportCSV}>Export</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={openCreate}>Plan Harvest</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Plans" value={stats.total} color="green"/>
        <StatCard label="Completed" value={stats.completed} color="teal"/>
        <StatCard label="In Progress" value={stats.inProgress} color="amber"/>
        <StatCard label="Total Yield" value={`${stats.totalYield.toLocaleString()} kg`} color="blue"/>
        <StatCard label="Total Revenue" value={`$${(stats.totalRevenue/1000).toFixed(1)}k`} color="green" subtitle="all completed"/>
        <StatCard label="Avg Quality" value={`${stats.avgQuality}/5 ⭐`} color="purple"/>
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'overview',label:'Overview'},{value:'plans',label:'Harvest Plans',count:harvests.length},{value:'analysis',label:'Yield Analysis'},{value:'financial',label:'P&L Report'},{value:'simulation',label:'🎯 Simulation'},{value:'schedule',label:'📅 Schedule'},{value:'drone_harvest',label:'🚁 Drone Assist'},{value:'batch_track',label:'🔗 Batch Track'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="Status Summary">
              <div className="space-y-3 py-2">
                {STATUS_LIST.map(s=>{ const n=harvests.filter(h=>h.status===s).length; return n>0?(
                  <div key={s}><div className="flex justify-between text-xs mb-0.5"><span className="capitalize font-semibold text-[rgb(var(--c-text))]">{s.replace('_',' ')}</span><span className="font-extrabold">{n}</span></div><ProgressBar value={n} max={harvests.length} color={STATUS_COLORS[s]||'gray'} height="h-2"/></div>
                ):null;})}
              </div>
            </DataCard>
            <DataCard title="Revenue by Crop">
              <div className="space-y-2">
                {CROPS.map(c=>{ const rev=harvests.filter(h=>h.crop===c&&h.status==='completed').reduce((s,h)=>s+(h.actualYield||0)*(h.pricePerUnit||0),0); return rev>0?(
                  <div key={c}><div className="flex justify-between text-xs mb-0.5"><span>{CROP_EMOJIS[c]||'🌱'} {c}</span><span className="font-extrabold text-green-600">${rev.toLocaleString(undefined,{maximumFractionDigits:0})}</span></div><ProgressBar value={rev} max={Math.max(...CROPS.map(cc=>harvests.filter(h=>h.crop===cc&&h.status==='completed').reduce((s,h)=>s+(h.actualYield||0)*(h.pricePerUnit||0),0)),1)} color="green" height="h-1.5"/></div>
                ):null;})}
              </div>
            </DataCard>
            <DataCard title="Upcoming Harvests">
              <div className="space-y-2">
                {harvests.filter(h=>h.status==='planned'||h.status==='in_progress').sort((a,b)=>new Date(a.plannedDate)-new Date(b.plannedDate)).slice(0,5).map(h=>{
                  const days = h.plannedDate?Math.round((new Date(h.plannedDate)-new Date())/86400000):null;
                  return (
                    <div key={h._id} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <span className="text-xl">{CROP_EMOJIS[h.crop]||'🌱'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[rgb(var(--c-text))] truncate">{h.crop} — {h.fieldName}</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))]">{h.plannedDate}</p>
                      </div>
                      {days!==null && <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${days<=0?'bg-red-100 text-red-600':days<=7?'bg-amber-100 text-amber-600':'bg-green-100 text-green-600'}`}>{days<=0?'Past due':`${days}d`}</span>}
                    </div>
                  );
                })}
                {harvests.filter(h=>h.status==='planned'||h.status==='in_progress').length===0 && <p className="text-xs text-[rgb(var(--c-muted))] text-center py-4">No upcoming harvests</p>}
              </div>
            </DataCard>
          </div>
          <DataCard title="Monthly Yield vs Target">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={mockMonthlyYield}>
                <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis yAxisId="left" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(1)}t`}/>
                <YAxis yAxisId="right" orientation="right" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
                <Tooltip content={<CT/>}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <Bar yAxisId="left" dataKey="actualYield" name="Actual Yield (kg)" fill="#22c55e" radius={[4,4,0,0]} barSize={20}/>
                <Bar yAxisId="left" dataKey="targetYield" name="Target Yield (kg)" fill="#e5e7eb" radius={[4,4,0,0]} barSize={20}/>
                <Line yAxisId="right" type="monotone" dataKey="revenue" name="Revenue ($)" stroke="#f59e0b" strokeWidth={2.5} dot={{fill:'#f59e0b',r:3}}/>
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab === 'plans' && (<>
        <FilterBar filters={[search,filterStatus,filterCrop,filterField]} onClear={()=>{setSearch('');setFilterStatus('');setFilterCrop('');setFilterField('');}} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search harvests..." className="flex-1 min-w-44"/>
          <Select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-32"><option value="">All Status</option>{STATUS_LIST.map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}</Select>
          <Select value={filterCrop} onChange={e=>setFilterCrop(e.target.value)} className="w-28"><option value="">All Crops</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select>
          <Select value={filterField} onChange={e=>setFilterField(e.target.value)} className="w-28"><option value="">All Fields</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
          <Table columns={columns} data={filtered.slice((page-1)*10,page*10)} onRowClick={openDetail} emptyMessage="No harvests found." emptyIcon="🌾"/>
          <div className="px-4"><Pagination page={page} pages={Math.ceil(filtered.length/10)} total={filtered.length} limit={10} onChange={setPage}/></div>
        </div>
      </>)}

      {tab === 'analysis' && (
        <div className="space-y-5">
          <DataCard title="Yield Efficiency by Crop (Actual vs Target)">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={CROPS.map(c=>{const rows=harvests.filter(h=>h.crop===c&&h.status==='completed');return {crop:c,target:rows.reduce((s,h)=>s+(h.targetYield||0),0),actual:rows.reduce((s,h)=>s+(h.actualYield||0),0)};}).filter(d=>d.actual>0)} barSize={18}>
                <XAxis dataKey="crop" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(1)}t`}/>
                <Tooltip content={<CT/>}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <Bar dataKey="target" name="Target (kg)" fill="#e5e7eb" radius={[3,3,0,0]}/>
                <Bar dataKey="actual" name="Actual (kg)" fill="#22c55e" radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="Grade Quality Distribution">
            <div className="grid grid-cols-5 gap-3">
              {GRADES.map(g=>{
                const total=harvests.filter(h=>h.gradeBreakdown?.[g]>0).reduce((s,h)=>s+(h.gradeBreakdown?.[g]||0),0);
                return (
                  <div key={g} className="text-center p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <p className="text-xl font-extrabold mb-0.5" style={{color:PIE_COLORS[GRADES.indexOf(g)]}}>{total.toLocaleString()}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{g}</p>
                    <Badge color={GRADE_COLORS[g]||'gray'} size="xs" className="mt-1">{g}</Badge>
                  </div>
                );
              })}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'financial' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Gross Revenue',`$${stats.totalRevenue.toLocaleString(undefined,{maximumFractionDigits:0})}`,'green'],['Total Costs',`$${stats.totalCost.toLocaleString(undefined,{maximumFractionDigits:0})}`,'red'],['Gross Profit',`$${(stats.totalRevenue-stats.totalCost).toLocaleString(undefined,{maximumFractionDigits:0})}`,(stats.totalRevenue-stats.totalCost)>=0?'green':'red'],['Margin',stats.totalRevenue>0?`${Math.round((stats.totalRevenue-stats.totalCost)/stats.totalRevenue*100)}%`:'—',(stats.totalRevenue-stats.totalCost)>=0?'green':'red']].map(([l,v,c])=>(
              <div key={l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 text-center">
                <p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p>
                <p className={`text-2xl font-extrabold text-${c}-600`}>{v}</p>
              </div>
            ))}
          </div>
          <DataCard title="Revenue vs Cost by Harvest">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">{['Crop','Field','Yield','Revenue','Labor','Transport','Processing','Net Profit','Margin'].map(h=><th key={h} className="px-3 py-2.5 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase whitespace-nowrap">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {harvests.filter(h=>h.status==='completed').map(h=>{
                    const rev=(h.actualYield||0)*(h.pricePerUnit||0);
                    const cost=(h.laborCost||0)+(h.transportCost||0)+(h.processingCost||0);
                    const profit=rev-cost;
                    return (
                      <tr key={h._id} className="hover:bg-[rgb(var(--c-bg))] transition">
                        <td className="px-3 py-2.5 font-bold text-[rgb(var(--c-text))]">{CROP_EMOJIS[h.crop]||'🌱'} {h.crop}</td>
                        <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{h.fieldName}</td>
                        <td className="px-3 py-2.5">{Number(h.actualYield||0).toLocaleString()} {h.unit}</td>
                        <td className="px-3 py-2.5 font-semibold text-green-600">${rev.toLocaleString(undefined,{maximumFractionDigits:0})}</td>
                        <td className="px-3 py-2.5 text-red-500">${h.laborCost||0}</td>
                        <td className="px-3 py-2.5 text-red-500">${h.transportCost||0}</td>
                        <td className="px-3 py-2.5 text-red-500">${h.processingCost||0}</td>
                        <td className={`px-3 py-2.5 font-extrabold ${profit>=0?'text-green-600':'text-red-500'}`}>${profit.toLocaleString(undefined,{maximumFractionDigits:0})}</td>
                        <td className={`px-3 py-2.5 font-bold ${profit>=0?'text-green-600':'text-red-500'}`}>{rev>0?`${Math.round(profit/rev*100)}%`:'—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* SIMULATION TAB */}
      {tab === 'simulation' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="Harvest Simulation" message="Simulate different harvest timing scenarios to maximize yield and revenue based on crop maturity, market prices, and weather." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Maturity vs Revenue Model — Rice (Field X)">
              <div className="space-y-4">
                <p className="text-xs text-[rgb(var(--c-muted))]">Current maturity: <strong className="text-green-600">94%</strong> · Optimal harvest window: <strong>3–10 days</strong></p>
                {[
                  {days:'Harvest Now (Day 0)',maturity:94,yieldHa:4.5,priceBonus:'+5%',revenue:2138,risk:'Low — slightly under-ripe',color:'amber'},
                  {days:'Harvest Day 3',maturity:97,yieldHa:4.8,priceBonus:'+8%',revenue:2332,risk:'Low — optimal window',color:'green'},
                  {days:'Harvest Day 7',maturity:99,yieldHa:4.9,priceBonus:'+10%',revenue:2430,risk:'Medium — peak but rain risk Tue',color:'green'},
                  {days:'Harvest Day 14',maturity:98,yieldHa:4.4,priceBonus:'+2%',revenue:2018,risk:'High — over-ripe, shattering loss',color:'red'},
                  {days:'Harvest Day 21',maturity:91,yieldHa:3.8,priceBonus:'-5%',revenue:1624,risk:'Very High — significant quality loss',color:'red'},
                ].map(s=>(
                  <div key={s.days} className={`p-3 rounded-xl border ${s.color==='green'?'border-green-200 bg-green-50 dark:bg-green-900/10':s.color==='red'?'border-red-200 bg-red-50 dark:bg-red-900/10':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="font-extrabold text-xs text-[rgb(var(--c-text))]">{s.days}</p>
                      <p className="text-sm font-extrabold text-green-600">${s.revenue.toLocaleString()}</p>
                    </div>
                    <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))]">
                      <span>🌾 {s.maturity}% mature</span>
                      <span>📦 {s.yieldHa} t/ha</span>
                      <span>💰 Price {s.priceBonus}</span>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mt-1">⚠ Risk: {s.risk}</p>
                  </div>
                ))}
                <div className="bg-green-50 dark:bg-green-900/10 border border-green-300 rounded-xl p-3 text-center">
                  <p className="text-xs font-extrabold text-green-700">💡 AI Recommendation: Harvest on Day 7 for maximum revenue ($2,430) with acceptable weather risk.</p>
                </div>
              </div>
            </DataCard>
            <DataCard title="Price × Timing Opportunity Matrix">
              <div className="grid grid-cols-3 gap-2 mb-3">
                {['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6'].map((w,i)=>{
                  const vals=['$0.42','$0.45','$0.48','$0.51','$0.47','$0.43'];
                  const colors=['bg-amber-100 text-amber-700','bg-amber-100 text-amber-700','bg-green-100 text-green-700','bg-green-200 text-green-800','bg-blue-100 text-blue-700','bg-amber-100 text-amber-700'];
                  return(<div key={w} className={`${colors[i]} rounded-xl p-3 text-center`}><p className="text-[9px] font-bold mb-1">{w}</p><p className="text-base font-extrabold">{vals[i]}</p><p className="text-[9px] opacity-70">/kg rice</p></div>);
                })}
              </div>
              <div className="space-y-2 mt-4">
                {harvests.slice(0,4).map(h=>(
                  <div key={h._id} className="flex items-center gap-3 text-xs p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <span className="text-base">🌾</span>
                    <div className="flex-1">
                      <p className="font-bold text-[rgb(var(--c-text))]">{h.crop} — {h.fieldName}</p>
                      <p className="text-[rgb(var(--c-muted))]">Target: {h.plannedDate} · {h.targetYield}{h.unit}</p>
                    </div>
                    <Button size="xs" onClick={()=>toast.success('Simulation run!')}>Simulate</Button>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* SCHEDULE TAB */}
      {tab === 'schedule' && (
        <div className="space-y-4">
          <div className="grid grid-cols-7 gap-1">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div key={d} className="text-center text-[10px] font-extrabold text-[rgb(var(--c-muted))] uppercase py-2">{d}</div>)}
            {Array.from({length:35},(_,i)=>{
              const day=i-1;
              const dayHarvests=harvests.filter(h=>h.plannedDate&&new Date(h.plannedDate).getDate()===day+1&&new Date(h.plannedDate).getMonth()===9);
              return(
                <div key={i} className={`min-h-20 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-1.5 ${day<0||day>30?'opacity-30':''}`}>
                  <p className={`text-[10px] font-bold mb-1 ${day+1===7?'w-5 h-5 bg-green-600 text-white rounded-full flex items-center justify-center':'text-[rgb(var(--c-muted))]'}`}>{day>=0&&day<=30?day+1:''}</p>
                  {dayHarvests.map(h=>(
                    <div key={h._id} className="text-[8px] font-bold px-1 py-0.5 rounded mb-0.5 truncate bg-green-100 text-green-700">🌾 {h.crop}</div>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {harvests.filter(h=>h.status==='planned'||h.status==='in_progress').slice(0,6).map(h=>(
              <div key={h._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-extrabold text-xs text-[rgb(var(--c-text))]">{h.crop} — {h.fieldName}</p>
                  <Badge color={STATUS_COLORS[h.status]||'gray'} dot size="xs">{h.status.replace('_',' ')}</Badge>
                </div>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">📅 Planned: {h.plannedDate}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">🎯 Target: {h.targetYield} {h.unit}</p>
                <p className="text-[10px] text-green-600 font-bold mt-1">💰 Est. Revenue: ${((h.targetYield||0)*(h.pricePerUnit||0.45)).toFixed(0)}</p>
              </div>
            ))}
          </div>
        </div>
        </div>
      )}

      {/* DRONE HARVEST ASSIST TAB */}
      {tab === 'drone_harvest' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🚁 Drone-Assisted Harvesting" message="Use drones for pre-harvest NDVI mapping, crop readiness assessment and yield estimation before ground crews are deployed." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Drone Surveys Done','3 this season','blue'],['Fields Assessed','6 / 6','green'],['Yield Accuracy','+/- 4.2%','teal'],['Time Saved','2.4 days/harvest','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🛰️ Pre-Harvest Drone Assessment Results">
            <div className="space-y-3">
              {[
                { field:'Field X', crop:'Rice IR64', ndvi:0.74, maturity:94, estYield:'2,380 kg', readyIn:'5–7 days', recommendation:'Harvest window open. Deploy ground team Thursday.' },
                { field:'Field K', crop:'Chilli Cayenne', ndvi:0.68, maturity:82, estYield:'680 kg', readyIn:'10–14 days', recommendation:'Not ready. Monitor moisture and colour change.' },
                { field:'Field Z', crop:'Tomato Roma', ndvi:0.61, maturity:78, estYield:'1,820 crates', readyIn:'6–10 days', recommendation:'Selective harvesting can begin on riper sections.' },
                { field:'Field M', crop:'Maize Hybrid', ndvi:0.79, maturity:98, estYield:'1,760 kg', readyIn:'Ready now', recommendation:'Urgent: Moisture at 22% — harvest immediately to prevent loss.' },
              ].map(f => (
                <div key={f.field} className={`p-4 rounded-xl border ${f.maturity >= 95 ? 'border-green-200 bg-green-50 dark:bg-green-900/10' : f.maturity >= 85 ? 'border-amber-200 bg-amber-50 dark:bg-amber-900/10' : 'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-extrabold text-sm">{f.field} — {f.crop}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">NDVI: {f.ndvi} · Ready in: {f.readyIn}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-black ${f.maturity >= 95 ? 'text-green-600' : f.maturity >= 85 ? 'text-amber-600' : 'text-blue-600'}`}>{f.maturity}%</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">maturity</p>
                    </div>
                  </div>
                  <p className="text-[10px] font-bold text-[rgb(var(--c-text))] mb-1">Est. Yield: <span className="text-green-600">{f.estYield}</span></p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">💡 {f.recommendation}</p>
                  <Button size="xs" className="mt-2" onClick={() => toast.success(`Harvest task created for ${f.field}`)}>Create Harvest Task</Button>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* BATCH TRACKING TAB */}
      {tab === 'batch_track' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Batches Linked','3 of 5','green'],['Blockchain Verified','2','purple'],['QR Codes Printed','3','blue'],['Traceability Score','87%','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔗 Harvest-to-Batch Linkage">
            <div className="space-y-3">
              {[
                { harvest:'Rice IR64 — Field X', date:'2023-10-12', batch:'BATCH-L8K2M-A1B2C3', qty:'2,400 kg', status:'linked', blockchain:true },
                { harvest:'Tomato Roma — Field Z', date:'2023-10-08', batch:'BATCH-M9N3P-D4E5F6', qty:'18 crates', status:'linked', blockchain:true },
                { harvest:'Maize Hybrid — Field M', date:'2023-10-04', batch:'BATCH-Q1R5S-G7H8I9', qty:'1,800 kg', status:'linked', blockchain:false },
                { harvest:'Chilli Cayenne — Field K', date:'Upcoming', batch:'Not yet created', qty:'—', status:'pending', blockchain:false },
                { harvest:'Cabbage F1 — Field A', date:'Upcoming', batch:'Not yet created', qty:'—', status:'pending', blockchain:false },
              ].map(b => (
                <div key={b.harvest} className={`flex items-center gap-4 p-3.5 rounded-xl border ${b.status==='linked'?'border-green-200 bg-green-50 dark:bg-green-900/10':'border-dashed border-[rgb(var(--c-border))]'}`}>
                  <div className="flex-1">
                    <p className="font-extrabold text-xs">{b.harvest}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{b.date} · {b.qty}</p>
                    {b.status==='linked' && <p className="text-[9px] font-mono text-blue-600 mt-0.5">{b.batch}</p>}
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <Badge color={b.status==='linked'?'green':'gray'} dot size="xs">{b.status}</Badge>
                    {b.blockchain && <Badge color="purple" size="xs">⛓</Badge>}
                    {b.status==='pending' && <Button size="xs" onClick={() => toast.success('Traceability page opened')}>Create Batch</Button>}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => window.location.href='/traceability'}>View Full Batch Registry →</Button>
            </div>
          </DataCard>
        </div>
      )}
      
      subtitle={`Planned: ${selected?.plannedDate} ${selected?.actualDate?`· Harvested: ${selected?.actualDate}`:''}`} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status]||'gray'} dot size="sm">{selected.status.replace('_',' ')}</Badge>
              {selected.buyer && <Badge color="blue" size="sm">🏢 {selected.buyer}</Badge>}
              {selected.paymentStatus && <Badge color={selected.paymentStatus==='paid'?'green':selected.paymentStatus==='overdue'?'red':'amber'} size="sm">{selected.paymentStatus}</Badge>}
            </div>
            <Tabs tabs={[{value:'overview',label:'Overview'},{value:'grades',label:'Grade Breakdown'},{value:'financials',label:'Financials'}]} active={detailTab} onChange={setDetailTab} variant="pills"/>
            {detailTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[['Target Yield',`${Number(selected.targetYield||0).toLocaleString()} ${selected.unit}`,'blue'],['Actual Yield',`${Number(selected.actualYield||0).toLocaleString()} ${selected.unit}`,'green'],['Achievement',selected.targetYield&&selected.actualYield?`${Math.round(selected.actualYield/selected.targetYield*100)}%`:'—',selected.actualYield>=selected.targetYield?'green':'amber'],['Revenue',selected.actualYield&&selected.pricePerUnit?`$${((selected.actualYield||0)*(selected.pricePerUnit||0)).toLocaleString(undefined,{maximumFractionDigits:0})}`:'—','green']].map(([l,v,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p><p className={`text-xl font-extrabold text-${c}-600`}>{v}</p></div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[['Moisture',`${selected.moistureContent||0}%`,'Target: 12–14%'],['Dry Matter',`${selected.dryMatterContent||0}%`,''],['Quality Rating','','']].map(([l,v,h],i)=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                      <p className="text-[10px] text-[rgb(var(--c-muted))] mb-1">{l}</p>
                      {i<2?<p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{v}</p>:<RatingStars value={selected.qualityRating||0} max={5} readOnly/>}
                      {h && <p className="text-[9px] text-[rgb(var(--c-muted))]">{h}</p>}
                    </div>
                  ))}
                </div>
                {selected.storageLocation && <div className="flex gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl"><span className="text-xl">📦</span><div><p className="text-xs font-bold text-[rgb(var(--c-text))]">{selected.storageLocation}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{selected.storageDuration?`${selected.storageDuration} days storage`:'Ongoing storage'}</p></div></div>}
                {selected.notes && <p className="text-sm text-[rgb(var(--c-muted))] bg-[rgb(var(--c-bg))] p-3 rounded-xl">{selected.notes}</p>}
              </div>
            )}
            {detailTab === 'grades' && (
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <PieChart width={100} height={100}>
                    <Pie data={GRADES.map(g=>({name:g,value:selected.gradeBreakdown?.[g]||0})).filter(d=>d.value>0)} cx={45} cy={45} innerRadius={28} outerRadius={45} dataKey="value" strokeWidth={0} paddingAngle={2}>
                      {GRADES.map((_,i)=><Cell key={i} fill={PIE_COLORS[i]}/>)}
                    </Pie>
                  </PieChart>
                  <div className="flex-1 space-y-2">
                    {GRADES.map((g,i)=>{ const v=selected.gradeBreakdown?.[g]||0; const total=GRADES.reduce((s,gg)=>s+(selected.gradeBreakdown?.[gg]||0),0); if(!v) return null; return (
                      <div key={g}><div className="flex justify-between text-xs mb-0.5"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{backgroundColor:PIE_COLORS[i]}}/>{g}</span><span className="font-bold">{Number(v).toLocaleString()} {selected.unit} ({total?Math.round(v/total*100):0}%)</span></div><ProgressBar value={v} max={total||1} height="h-1.5" color={Object.values(GRADE_COLORS)[i]||'gray'}/></div>
                    );})}
                  </div>
                </div>
              </div>
            )}
            {detailTab === 'financials' && (
              <div className="space-y-3">
                {[['Revenue',`$${((selected.actualYield||0)*(selected.pricePerUnit||0)).toLocaleString(undefined,{maximumFractionDigits:0})}`,'green'],['Price/Unit',`$${selected.pricePerUnit||0}/${selected.unit}`,'green'],['Labor Cost',`$${selected.laborCost||0}`,'red'],['Transport Cost',`$${selected.transportCost||0}`,'red'],['Processing Cost',`$${selected.processingCost||0}`,'red'],['Net Profit',`$${((selected.actualYield||0)*(selected.pricePerUnit||0)-(selected.laborCost||0)-(selected.transportCost||0)-(selected.processingCost||0)).toLocaleString(undefined,{maximumFractionDigits:0})}`,((selected.actualYield||0)*(selected.pricePerUnit||0)-(selected.laborCost||0)-(selected.transportCost||0)-(selected.processingCost||0))>=0?'green':'red']].map(([l,v,c])=>(
                  <div key={l} className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <p className="text-xs font-bold text-[rgb(var(--c-text))]">{l}</p>
                    <p className={`text-sm font-extrabold text-${c}-600`}>{v}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              {selected.status!=='completed' && <Button icon={<CheckCircle className="w-4 h-4"/>} variant="success" onClick={()=>{markComplete(selected);setDetailOpen(false);}}>Mark Complete</Button>}
              <Button variant="secondary" icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openEdit(selected);}}>Edit</Button>
              <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Plan Harvest" size="xl"><HarvestForm onSave={handleCreate} label="Create Plan"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Harvest" subtitle={selected?`${selected.crop} — ${selected.fieldName}`:''} size="xl"><HarvestForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Delete Harvest" message={`Delete harvest plan for "${selected?.crop}" in ${selected?.fieldName}?`} icon="🗑"/>
      {tab === 'post_harvest' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏭 Post-Harvest Management" message="Track drying, cleaning, sorting, storage and value-addition processes to reduce post-harvest losses and maximize market value." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['In Post-Harvest Processing','3 batches','blue'],['Post-Harvest Loss Rate','4.2% (vs 12% avg)','green'],['Storage Utilization','68%','teal'],['Value Added Revenue','$1,840 this season','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📋 Post-Harvest Processing Pipeline">
              <div className="space-y-3">
                {[
                  {
                    batch:'BATCH-2411', crop:'Rice (Field X)', harvested:'Oct 14', quantity:'560 kg',
                    stages:[
                      { name:'Threshing', status:'done', duration:'4h', loss:0 },
                      { name:'Drying (solar dryer)', status:'done', duration:'3 days', loss:2.1 },
                      { name:'Winnowing / Cleaning', status:'done', duration:'2h', loss:0.8 },
                      { name:'Milling (50% retained)', status:'in_progress', duration:'1 day est.', loss:null },
                      { name:'Grading & Sorting', status:'pending', duration:'2h est.', loss:null },
                      { name:'Packaging (5kg bags)', status:'pending', duration:'3h est.', loss:null },
                    ]
                  },
                ].map(b => (
                  <div key={b.batch}>
                    <div className="flex items-center justify-between mb-2">
                      <div><p className="font-extrabold text-sm">{b.batch} — {b.crop}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Harvested {b.harvested} · {b.quantity}</p></div>
                    </div>
                    <div className="space-y-1.5">
                      {b.stages.map((s, i) => (
                        <div key={s.name} className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold shrink-0 ${s.status === 'done' ? 'bg-green-500 text-white' : s.status === 'in_progress' ? 'bg-blue-500 text-white animate-pulse' : 'bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>
                            {s.status === 'done' ? '✓' : i + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] font-semibold">{s.name}</p>
                            <p className="text-[8px] text-[rgb(var(--c-muted))]">{s.duration}</p>
                          </div>
                          {s.loss !== null && s.loss !== undefined && (
                            <span className={`text-[9px] font-bold ${s.loss > 0 ? 'text-amber-500' : 'text-green-600'}`}>
                              {s.loss > 0 ? `-${s.loss}%` : '0%'}
                            </span>
                          )}
                          <Badge color={s.status === 'done' ? 'green' : s.status === 'in_progress' ? 'blue' : 'gray'} size="xs">{s.status.replace('_',' ')}</Badge>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 p-2 bg-green-50 dark:bg-green-900/10 rounded-xl text-[10px]">
                      <p className="font-bold text-green-700">Total loss so far: <span className="text-red-500">-2.9% (16.2 kg)</span> · Remaining: <span className="text-green-600">543.8 kg</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="🏗️ Storage Inventory">
                <div className="space-y-2">
                  {[
                    { store:'Main Barn (Dry Store)', capacity:5000, used:3240, crop:'Mixed grains', temp:'28°C', rh:'62%', status:'good' },
                    { store:'Cold Room 1', capacity:2000, used:1680, crop:'Tomato, Leafy veg', temp:'8°C', rh:'90%', status:'good' },
                    { store:'Cold Room 2', capacity:1500, used:0, crop:'Empty', temp:'12°C', rh:'75%', status:'empty' },
                    { store:'Chemical Store', capacity:500, used:420, crop:'Pesticides, Fertilizer', temp:'ambient', rh:'<60%', status:'near_full' },
                  ].map(s => (
                    <div key={s.store} className={`p-3 rounded-xl border ${s.status === 'near_full' ? 'border-amber-200 bg-amber-50/10' : s.status === 'empty' ? 'border-[rgb(var(--c-border))] opacity-60' : 'border-[rgb(var(--c-border))]'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-bold text-xs">{s.store}</p>
                        <Badge color={s.status === 'good' ? 'green' : s.status === 'near_full' ? 'amber' : 'gray'} size="xs">{Math.round(s.used/s.capacity*100)}% full</Badge>
                      </div>
                      <ProgressBar value={s.used} max={s.capacity} color={s.used/s.capacity > 0.85 ? 'amber' : 'green'} height="h-1.5" className="mb-1"/>
                      <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                        <span>{s.crop}</span><span>🌡 {s.temp}</span><span>💧 RH {s.rh}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="💰 Value Addition Activities">
                <div className="space-y-2">
                  {[
                    { activity:'Chilli powder processing', input:'80 kg whole chilli', output:'20 kg powder (250g sachets)', revenue_gain:'₦48,000 vs ₦96,000 raw', roi:'+100%' },
                    { activity:'Rice milling & branding', input:'560 kg paddy rice', output:'392 kg milled (5kg bags)', revenue_gain:'₦24,500 vs ₦18,200 paddy', roi:'+35%' },
                    { activity:'Tomato paste (seasonal)', input:'200 kg fresh', output:'40 kg paste (250g jars)', revenue_gain:'₦32,000 vs ₦16,800 fresh', roi:'+90%' },
                  ].map(v => (
                    <div key={v.activity} className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl border border-green-100">
                      <p className="font-bold text-[10px]">{v.activity}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{v.input} → {v.output}</p>
                      <div className="flex justify-between text-[9px] mt-1">
                        <span className="text-green-600">{v.revenue_gain}</span>
                        <Badge color="green" size="xs">ROI {v.roi}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}

      {tab === 'export_pack' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📦 Export Packing & Compliance" message="Prepare crop batches for export with proper grading, packaging, labeling, phytosanitary certification, and customs documentation." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Export-Ready Batches','2','green'],['Phyto Cert. Status','1 approved, 1 pending','amber'],['Target Market','UK & UAE','blue'],['FOB Value','$4,840','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📦 Export Packing Checklist — Chilli BATCH-2406 (UK)">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-2">
                <p className="font-bold text-xs mb-2">Pre-Shipment Requirements</p>
                {[
                  { item:'Moisture content ≤ 12%', status:'done', value:'11.2% ✓' },
                  { item:'Aflatoxin test < 10 ppb', status:'done', value:'4.2 ppb ✓' },
                  { item:'Pesticide residue (MRL compliance)', status:'done', value:'All clear ✓' },
                  { item:'Sorting: Grade A export quality only', status:'done', value:'98.4% Grade A' },
                  { item:'Packaging: 20kg food-grade PP sacks', status:'in_progress', value:'14/20 bags done' },
                  { item:'QR label with batch ID + QC info', status:'pending', value:'—' },
                  { item:'NAFDAC export clearance certificate', status:'done', value:'EXP-2023-1041 ✓' },
                  { item:'Phytosanitary certificate (QPHS)', status:'in_progress', value:'Inspection Oct 18' },
                  { item:'Certificate of Origin (NEPC)', status:'pending', value:'Application submitted' },
                  { item:'Commercial invoice + packing list', status:'pending', value:'Draft ready' },
                ].map(r => (
                  <div key={r.item} className="flex items-center gap-2 p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] shrink-0 ${r.status === 'done' ? 'bg-green-500 text-white' : r.status === 'in_progress' ? 'bg-blue-500 text-white' : 'bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>
                      {r.status === 'done' ? '✓' : r.status === 'in_progress' ? '▶' : '○'}
                    </div>
                    <p className="text-[10px] flex-1">{r.item}</p>
                    <span className="text-[9px] text-green-600 font-bold shrink-0">{r.value}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-2xl">
                  <p className="font-extrabold text-blue-700 text-sm">📦 Shipment Summary</p>
                  <div className="space-y-1.5 mt-2 text-xs">
                    {[
                      ['Batch','BATCH-2406 (Dried Chilli)'],['Net Weight','400 kg (20 × 20kg bags)'],['Gross Weight','420 kg'],['Volume','1.2 CBM'],
                      ['Destination','London, UK (Heathrow)'],['Buyer','SpiceWorld Ltd, London'],['Incoterms','FOB Lagos'],
                      ['FOB Value','$4,840 (₦7,260,000)'],['Vessel / Flight','Air freight — Oct 22'],['Freight Forwarder','DHL Global Forwarding'],
                    ].map(([k,v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-[rgb(var(--c-muted))]">{k}</span>
                        <span className="font-bold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button fullWidth onClick={() => toast.success('Export documents package prepared')}>Generate Export Document Pack</Button>
              </div>
            </div>
          </DataCard>
        </div>
      )}


    </div>
  );
}

const PIE_COLORS = ['#8b5cf6','#22c55e','#3b82f6','#f59e0b','#ef4444'];

const mockHarvests = [
  {_id:'h1',crop:'Rice',fieldName:'Field X',status:'completed',plannedDate:'2023-09-20',actualDate:'2023-09-22',targetYield:4200,actualYield:4450,unit:'kg',gradeBreakdown:{'Premium A':1200,'Grade A':2400,'Grade B':650,'Grade C':200,'Reject':0},pricePerUnit:0.85,buyer:'FoodCo Ltd',paymentStatus:'paid',laborCost:320,transportCost:180,processingCost:240,storageLocation:'Warehouse A',storageDuration:14,qualityRating:4,moistureContent:13.2,dryMatterContent:86.8,notes:'Excellent crop this season',createdAt:'2023-08-01T10:00:00Z'},
  {_id:'h2',crop:'Maize',fieldName:'Field M',status:'completed',plannedDate:'2023-09-15',actualDate:'2023-09-18',targetYield:3800,actualYield:3420,unit:'kg',gradeBreakdown:{'Premium A':0,'Grade A':1800,'Grade B':1200,'Grade C':420,'Reject':0},pricePerUnit:0.62,buyer:'Agro Market NG',paymentStatus:'partial',laborCost:280,transportCost:160,processingCost:0,storageLocation:'Open Bay',storageDuration:7,qualityRating:3,moistureContent:14.8,dryMatterContent:85.2,notes:'Slightly below target — stemborer damage',createdAt:'2023-08-01T10:00:00Z'},
  {_id:'h3',crop:'Cabbage',fieldName:'Field Z',status:'in_progress',plannedDate:'2023-10-15',actualDate:'',targetYield:8500,actualYield:0,unit:'kg',gradeBreakdown:{'Premium A':0,'Grade A':0,'Grade B':0,'Grade C':0,'Reject':0},pricePerUnit:0.45,buyer:'Local Market',paymentStatus:'pending',laborCost:0,transportCost:0,processingCost:0,storageLocation:'',storageDuration:0,qualityRating:0,moistureContent:0,dryMatterContent:0,notes:'Harvest window approaching',createdAt:'2023-09-01T10:00:00Z'},
  {_id:'h4',crop:'Chilli',fieldName:'Field K',status:'planned',plannedDate:'2023-11-10',actualDate:'',targetYield:1200,actualYield:0,unit:'kg',gradeBreakdown:{'Premium A':0,'Grade A':0,'Grade B':0,'Grade C':0,'Reject':0},pricePerUnit:2.80,buyer:'Export Africa',paymentStatus:'pending',laborCost:0,transportCost:0,processingCost:0,storageLocation:'Cold Store',storageDuration:30,qualityRating:0,moistureContent:0,dryMatterContent:0,notes:'Premium export grade target',createdAt:'2023-09-15T10:00:00Z'},
  {_id:'h5',crop:'Tomato',fieldName:'Field X',status:'completed',plannedDate:'2023-08-05',actualDate:'2023-08-07',targetYield:6000,actualYield:5800,unit:'kg',gradeBreakdown:{'Premium A':2000,'Grade A':2800,'Grade B':800,'Grade C':200,'Reject':0},pricePerUnit:0.55,buyer:'FoodCo Ltd',paymentStatus:'paid',laborCost:400,transportCost:220,processingCost:180,storageLocation:'Cold Store',storageDuration:21,qualityRating:4,moistureContent:94.0,dryMatterContent:6.0,notes:'',createdAt:'2023-07-01T10:00:00Z'},
];
const mockMonthlyYield = [{month:'Jun',actualYield:3200,targetYield:3500,revenue:2240},{month:'Jul',actualYield:4100,targetYield:4000,revenue:3485},{month:'Aug',actualYield:5800,targetYield:6000,revenue:3190},{month:'Sep',actualYield:7870,targetYield:8000,revenue:6199},{month:'Oct',actualYield:0,targetYield:8500,revenue:0}];
