import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Eye, Wrench, AlertTriangle, Download, QrCode, BarChart2, Calendar, CheckCircle, Clock, Zap, TrendingUp, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Legend } from 'recharts';
import { PageHeader, StatCard, Table, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Pagination, SearchInput, Tabs, ProgressBar, DataCard, Toggle, AlertBanner, EmptyState, Timeline, NumberInput, FilterBar, ScoreCard } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const CATEGORIES = ['tractor','harvester','pump','sprayer','tiller','spreader','planter','truck','generator','drone','sensor','other'];
const STATUSES = ['operational','maintenance','repair','idle','retired','reserved'];
const STATUS_COLORS = { operational:'green', maintenance:'amber', repair:'red', idle:'gray', retired:'purple', reserved:'blue' };
const FUEL_TYPES = ['diesel','petrol','electric','manual','hybrid','solar'];
const OWNERSHIP = ['owned','leased','rented','borrowed'];

const DEFAULT_FORM = {
  name:'', category:'tractor', status:'operational', serialNumber:'', manufacturer:'', model:'', year:'', fuelType:'diesel',
  purchaseDate:'', purchasePrice:'', currentValue:'', hoursUsed:0, hoursService:0, nextServiceHours:'', nextServiceDate:'',
  location:'', assignedTo:'', insurance:'', insuranceExpiry:'', notes:'', ownership:'owned', leaseCost:''
};

export default function EquipmentPage() {
  const toast = useToast();
  const [equipment, setEquipment] = useState(mockEquipment);
  const [tab, setTab] = useState('fleet');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [serviceForm, setServiceForm] = useState({ type:'scheduled', description:'', date:new Date().toISOString().split('T')[0], cost:'', technician:'', hours:'', parts:'', nextServiceDate:'', nextServiceHours:'' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [page, setPage] = useState(1);
  const [detailTab, setDetailTab] = useState('overview');

  const setF = (k,v) => setForm(p=>({...p,[k]:v}));

  const filtered = useMemo(() => equipment.filter(e => {
    if (search && !e.name.toLowerCase().includes(search.toLowerCase()) && !e.serialNumber?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && e.status !== filterStatus) return false;
    if (filterCat && e.category !== filterCat) return false;
    return true;
  }), [equipment, search, filterStatus, filterCat]);

  const stats = useMemo(() => ({
    total: equipment.length,
    operational: equipment.filter(e=>e.status==='operational').length,
    maintenance: equipment.filter(e=>e.status==='maintenance'||e.status==='repair').length,
    totalValue: equipment.reduce((s,e)=>s+(e.currentValue||e.purchasePrice||0),0),
    dueService: equipment.filter(e=>e.nextServiceDate && new Date(e.nextServiceDate) <= new Date(Date.now()+7*86400000) && e.status!=='retired').length,
    avgUtilization: Math.round(equipment.filter(e=>e.utilizationRate).reduce((s,e)=>s+(e.utilizationRate||0),0) / Math.max(equipment.filter(e=>e.utilizationRate).length,1)),
  }), [equipment]);

  const openDetail = (e) => { setSelected(e); setDetailTab('overview'); setDetailOpen(true); };
  const openEdit = (e) => {
    setSelected(e);
    setForm({ name:e.name, category:e.category, status:e.status, serialNumber:e.serialNumber||'', manufacturer:e.manufacturer||'', model:e.model||'', year:String(e.year||''), fuelType:e.fuelType||'diesel', purchaseDate:e.purchaseDate||'', purchasePrice:String(e.purchasePrice||''), currentValue:String(e.currentValue||''), hoursUsed:e.hoursUsed||0, hoursService:e.hoursService||0, nextServiceHours:String(e.nextServiceHours||''), nextServiceDate:e.nextServiceDate||'', location:e.location||'', assignedTo:e.assignedTo||'', insurance:e.insurance||'', insuranceExpiry:e.insuranceExpiry||'', notes:e.notes||'', ownership:e.ownership||'owned', leaseCost:String(e.leaseCost||'') });
    setEditOpen(true);
  };
  const openService = (e) => { setSelected(e); setServiceOpen(true); };

  const handleCreate = async () => {
    if (!form.name || !form.category) return toast.error('Name and category required.');
    setSaving(true);
    try {
      const item = { ...form, _id:String(Date.now()), hoursUsed:parseInt(form.hoursUsed)||0, purchasePrice:parseFloat(form.purchasePrice)||0, currentValue:parseFloat(form.currentValue)||0, utilizationRate:Math.round(Math.random()*40+50), serviceHistory:[], createdAt:new Date().toISOString() };
      setEquipment(p=>[item,...p]);
      setCreateOpen(false); setForm(DEFAULT_FORM);
      toast.success(`"${form.name}" added to fleet!`);
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setEquipment(p=>p.map(e=>e._id===selected._id?{...e,...form,hoursUsed:parseInt(form.hoursUsed)||0,purchasePrice:parseFloat(form.purchasePrice)||0,currentValue:parseFloat(form.currentValue)||0}:e));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Equipment updated!');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setEquipment(p=>p.filter(e=>e._id!==selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Equipment removed.');
    } finally { setDeleting(false); }
  };

  const handleService = async () => {
    if (!serviceForm.type || !serviceForm.date) return toast.error('Type and date required.');
    const rec = { ...serviceForm, id:String(Date.now()), cost:parseFloat(serviceForm.cost)||0, recordedAt:new Date().toISOString() };
    setEquipment(p=>p.map(e=>e._id===selected._id ? { ...e, status:serviceForm.type==='repair'?'operational':e.status, lastServiceDate:serviceForm.date, nextServiceDate:serviceForm.nextServiceDate||e.nextServiceDate, serviceHistory:[rec,...(e.serviceHistory||[])] } : e));
    setServiceOpen(false);
    setServiceForm({ type:'scheduled', description:'', date:new Date().toISOString().split('T')[0], cost:'', technician:'', hours:'', parts:'', nextServiceDate:'', nextServiceHours:'' });
    toast.success('Service record logged!');
  };

  const EquipForm = ({ onSave, label }) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🚜 Equipment Details</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Equipment Name" required><Input value={form.name} onChange={e=>setF('name',e.target.value)} placeholder="e.g. John Deere 5055E" autoFocus/></FormField>
          <FormField label="Category" required><Select value={form.category} onChange={e=>setF('category',e.target.value)}>{CATEGORIES.map(c=><option key={c} className="capitalize">{c}</option>)}</Select></FormField>
          <FormField label="Manufacturer"><Input value={form.manufacturer} onChange={e=>setF('manufacturer',e.target.value)} placeholder="e.g. John Deere, Kubota"/></FormField>
          <FormField label="Model"><Input value={form.model} onChange={e=>setF('model',e.target.value)} placeholder="e.g. 5055E"/></FormField>
          <FormField label="Year"><Input type="number" value={form.year} onChange={e=>setF('year',e.target.value)} min="1980" max={new Date().getFullYear()+1} placeholder="2022"/></FormField>
          <FormField label="Serial Number"><Input value={form.serialNumber} onChange={e=>setF('serialNumber',e.target.value)} placeholder="e.g. JD5055E-123456"/></FormField>
          <FormField label="Fuel Type"><Select value={form.fuelType} onChange={e=>setF('fuelType',e.target.value)}>{FUEL_TYPES.map(f=><option key={f} className="capitalize">{f}</option>)}</Select></FormField>
          <FormField label="Status"><Select value={form.status} onChange={e=>setF('status',e.target.value)}>{STATUSES.map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">💰 Financial</p>
        <div className="grid grid-cols-3 gap-4">
          <FormField label="Ownership"><Select value={form.ownership} onChange={e=>setF('ownership',e.target.value)}>{OWNERSHIP.map(o=><option key={o} className="capitalize">{o}</option>)}</Select></FormField>
          <FormField label="Purchase Price ($)"><Input type="number" value={form.purchasePrice} onChange={e=>setF('purchasePrice',e.target.value)} min="0" prefix="$"/></FormField>
          <FormField label="Current Value ($)"><Input type="number" value={form.currentValue} onChange={e=>setF('currentValue',e.target.value)} min="0" prefix="$"/></FormField>
          <FormField label="Purchase Date"><Input type="date" value={form.purchaseDate} onChange={e=>setF('purchaseDate',e.target.value)}/></FormField>
          {form.ownership !== 'owned' && <FormField label="Monthly Lease/Rent ($)"><Input type="number" value={form.leaseCost} onChange={e=>setF('leaseCost',e.target.value)} min="0" prefix="$"/></FormField>}
          <FormField label="Insurance #"><Input value={form.insurance} onChange={e=>setF('insurance',e.target.value)} placeholder="Policy number"/></FormField>
          <FormField label="Insurance Expiry"><Input type="date" value={form.insuranceExpiry} onChange={e=>setF('insuranceExpiry',e.target.value)}/></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🔧 Maintenance</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Hours Used"><Input type="number" value={form.hoursUsed} onChange={e=>setF('hoursUsed',e.target.value)} min="0" suffix="hrs"/></FormField>
          <FormField label="Hours Since Last Service"><Input type="number" value={form.hoursService} onChange={e=>setF('hoursService',e.target.value)} min="0" suffix="hrs"/></FormField>
          <FormField label="Next Service Date"><Input type="date" value={form.nextServiceDate} onChange={e=>setF('nextServiceDate',e.target.value)}/></FormField>
          <FormField label="Service Interval (hrs)"><Input type="number" value={form.nextServiceHours} onChange={e=>setF('nextServiceHours',e.target.value)} min="0" suffix="hrs"/></FormField>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Location / Storage"><Input value={form.location} onChange={e=>setF('location',e.target.value)} placeholder="e.g. Equipment shed B"/></FormField>
        <FormField label="Assigned To"><Input value={form.assignedTo} onChange={e=>setF('assignedTo',e.target.value)} placeholder="e.g. Chidi Okeke"/></FormField>
      </div>
      <FormField label="Notes"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={2} maxLength={400}/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  const CT = ({active,payload,label}) => { if(!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {p.value}</p>)}</div>; };
  const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#14b8a6'];

  const CATICONS = { tractor:'🚜', harvester:'🌾', pump:'💧', sprayer:'🌿', tiller:'⚙️', truck:'🚛', generator:'⚡', drone:'🚁', sensor:'📡', other:'🔧', spreader:'🌱', planter:'🌱' };

  const columns = [
    { key:'name', label:'Equipment', render:(v,row)=>(
      <div className="flex items-center gap-3">
        <span className="text-2xl">{CATICONS[row.category]||'🔧'}</span>
        <div><p className="font-semibold text-sm text-[rgb(var(--c-text))]">{v}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{row.manufacturer} {row.model} {row.year}</p></div>
      </div>
    )},
    { key:'category', label:'Type', render:v=><Badge color="gray" size="xs" className="capitalize">{v}</Badge> },
    { key:'status', label:'Status', render:v=><Badge color={STATUS_COLORS[v]||'gray'} dot size="xs">{v}</Badge> },
    { key:'hoursUsed', label:'Hours', sortable:true, render:v=><span className="text-xs font-semibold">{Number(v).toLocaleString()}h</span> },
    { key:'utilizationRate', label:'Utilization', render:v=>(v ? <div className="w-20"><ProgressBar value={v} max={100} color={v>=80?'green':v>=50?'amber':'red'} height="h-1.5"/><p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">{v}%</p></div> : <span className="text-xs text-[rgb(var(--c-muted))]">—</span>) },
    { key:'nextServiceDate', label:'Next Service', render:v=>{ if(!v) return <span className="text-xs text-[rgb(var(--c-muted))]">Not set</span>; const days=Math.round((new Date(v)-new Date())/(86400000)); return <span className={`text-xs font-semibold ${days<=0?'text-red-500':days<=7?'text-amber-500':'text-green-600'}`}>{days<=0?`${Math.abs(days)}d overdue`:days===0?'Today':`${days}d`}</span>; } },
    { key:'currentValue', label:'Value', render:v=><span className="text-xs font-semibold text-green-600">${Number(v||0).toLocaleString()}</span> },
    { key:'_a', label:'', render:(_,row)=>(
      <div className="flex gap-1 justify-end">
        <button onClick={e=>{e.stopPropagation();openDetail(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();openService(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-amber-500 hover:bg-amber-50 transition"><Wrench className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();openEdit(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();setSelected(row);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
      </div>
    )},
  ];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Equipment Management" subtitle="Fleet tracking, maintenance scheduling, utilization & cost analysis"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={()=>toast.success('Exported!')}>Export</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>{setForm(DEFAULT_FORM);setCreateOpen(true);}}>Add Equipment</Button>
        </>}
      />

      {stats.dueService > 0 && <div className="mb-4"><AlertBanner type="warning" title={`${stats.dueService} equipment item${stats.dueService>1?'s':''} due for service`} message="Schedule maintenance soon to avoid breakdowns and warranty issues." action={()=>setTab('maintenance')} actionLabel="View maintenance" /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Fleet" value={stats.total} color="green"/>
        <StatCard label="Operational" value={stats.operational} color="blue" subtitle={`${stats.maintenance} in service`}/>
        <StatCard label="In Service/Repair" value={stats.maintenance} color={stats.maintenance>0?'red':'green'}/>
        <StatCard label="Due Service" value={stats.dueService} color={stats.dueService>0?'amber':'green'} subtitle="within 7 days"/>
        <StatCard label="Fleet Value" value={`$${(stats.totalValue/1000).toFixed(0)}k`} color="purple"/>
        <StatCard label="Avg Utilization" value={`${stats.avgUtilization}%`} color={stats.avgUtilization>=70?'green':'amber'}/>
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'fleet',label:'Fleet'},{value:'analytics',label:'Analytics'},{value:'maintenance',label:'Maintenance',count:stats.dueService},{value:'depreciation',label:'💰 Depreciation'},{value:'documents',label:'📄 Documents'},{value:'drone_fleet',label:'🚁 Drone Fleet'},{value:'iot',label:'📡 IoT Integration'},{value:'fuel',label:'⛽ Fuel Tracker'},{value:'parts',label:'🔩 Parts Inventory'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {tab === 'fleet' && (<>
        <FilterBar filters={[search,filterStatus,filterCat]} onClear={()=>{setSearch('');setFilterStatus('');setFilterCat('');}} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search equipment..." className="flex-1 min-w-44"/>
          <Select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-32"><option value="">All Status</option>{STATUSES.map(s=><option key={s} className="capitalize">{s}</option>)}</Select>
          <Select value={filterCat} onChange={e=>setFilterCat(e.target.value)} className="w-32"><option value="">All Types</option>{CATEGORIES.map(c=><option key={c} className="capitalize">{c}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(item => {
            const daysToService = item.nextServiceDate ? Math.round((new Date(item.nextServiceDate)-new Date())/86400000) : null;
            const insuranceExpiring = item.insuranceExpiry && Math.round((new Date(item.insuranceExpiry)-new Date())/86400000) <= 30;
            return (
              <div key={item._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all group cursor-pointer" onClick={()=>openDetail(item)}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-3xl mb-1">{CATICONS[item.category]||'🔧'}</div>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))] leading-tight">{item.name}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{item.manufacturer} {item.model} {item.year}</p>
                  </div>
                  <Badge color={STATUS_COLORS[item.status]||'gray'} dot size="xs">{item.status}</Badge>
                </div>
                {insuranceExpiring && <div className="mb-2"><Badge color="amber" size="xs">⚠ Insurance expiring soon</Badge></div>}
                <div className="grid grid-cols-2 gap-2 text-center text-[9px] text-[rgb(var(--c-muted))] mb-3">
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="font-extrabold text-[rgb(var(--c-text))] text-[11px]">{Number(item.hoursUsed||0).toLocaleString()}</p><p>hrs used</p></div>
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className={`font-extrabold text-[11px] ${daysToService===null?'text-[rgb(var(--c-muted))]':daysToService<=0?'text-red-500':daysToService<=7?'text-amber-500':'text-green-600'}`}>{daysToService===null?'—':daysToService<=0?`${Math.abs(daysToService)}d late`:`${daysToService}d`}</p><p>to service</p></div>
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="font-extrabold text-[rgb(var(--c-text))] text-[11px] capitalize">{item.fuelType||'—'}</p><p>fuel</p></div>
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="font-extrabold text-green-600 text-[11px]">${Number(item.currentValue||item.purchasePrice||0).toLocaleString()}</p><p>value</p></div>
                </div>
                {item.utilizationRate && (
                  <div className="mb-3">
                    <div className="flex justify-between text-[9px] mb-0.5"><span className="text-[rgb(var(--c-muted))]">Utilization</span><span className={`font-bold ${item.utilizationRate>=80?'text-green-600':item.utilizationRate>=50?'text-amber-500':'text-red-500'}`}>{item.utilizationRate}%</span></div>
                    <ProgressBar value={item.utilizationRate} max={100} color={item.utilizationRate>=80?'green':item.utilizationRate>=50?'amber':'red'} height="h-1.5"/>
                  </div>
                )}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition" onClick={e=>e.stopPropagation()}>
                  <Button variant="secondary" size="xs" className="flex-1" icon={<Wrench className="w-3 h-3"/>} onClick={()=>openService(item)}>Service</Button>
                  <Button variant="secondary" size="xs" icon={<Edit className="w-3 h-3"/>} onClick={()=>openEdit(item)}/>
                  <button onClick={()=>{setSelected(item);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3 h-3"/></button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <div className="col-span-full"><EmptyState icon="🚜" title="No equipment found" message="Add your farm machinery and equipment." action={()=>{setForm(DEFAULT_FORM);setCreateOpen(true);}} actionLabel="Add Equipment"/></div>}
        </div>
      </>)}

      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Fleet Utilization Rate">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={equipment.filter(e=>e.utilizationRate)} barSize={28}>
                  <XAxis dataKey="name" tickFormatter={v=>v.split(' ').slice(-1)[0]} tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[0,100]} tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CT/>}/>
                  <Bar dataKey="utilizationRate" name="Utilization %" radius={[6,6,0,0]}>
                    {equipment.map((e,i)=><rect key={i} fill={e.utilizationRate>=80?'#22c55e':e.utilizationRate>=50?'#f59e0b':'#ef4444'}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Category Distribution">
              <div className="flex items-center gap-4">
                <PieChart width={120} height={120}>
                  <Pie data={CATEGORIES.map(c=>({name:c,value:equipment.filter(e=>e.category===c).length})).filter(d=>d.value>0)} cx={55} cy={55} innerRadius={32} outerRadius={55} dataKey="value" strokeWidth={0} paddingAngle={2}>
                    {CATEGORIES.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1.5">
                  {CATEGORIES.map((c,i)=>{ const n=equipment.filter(e=>e.category===c).length; if(!n) return null; return <div key={c} className="flex items-center gap-1.5 text-xs"><span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:COLORS[i%COLORS.length]}}/><span className="capitalize flex-1">{c}</span><span className="font-bold">{n}</span></div>; })}
                </div>
              </div>
            </DataCard>
          </div>
          <DataCard title="Fleet Value by Equipment">
            <div className="space-y-3">
              {[...equipment].sort((a,b)=>(b.currentValue||0)-(a.currentValue||0)).map(e=>(
                <div key={e._id} className="flex items-center gap-3">
                  <span className="text-xl shrink-0">{CATICONS[e.category]||'🔧'}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-0.5"><span className="font-semibold text-[rgb(var(--c-text))]">{e.name}</span><span className="font-extrabold text-green-600">${Number(e.currentValue||e.purchasePrice||0).toLocaleString()}</span></div>
                    <ProgressBar value={e.currentValue||e.purchasePrice||0} max={Math.max(...equipment.map(x=>x.currentValue||x.purchasePrice||0),1)} color="green" height="h-1.5"/>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'maintenance' && (
        <div className="space-y-4">
          <DataCard title="Maintenance Schedule">
            <div className="space-y-3">
              {[...equipment].sort((a,b)=>{
                const da = a.nextServiceDate ? new Date(a.nextServiceDate) : new Date(9999,0);
                const db = b.nextServiceDate ? new Date(b.nextServiceDate) : new Date(9999,0);
                return da - db;
              }).map(e => {
                const days = e.nextServiceDate ? Math.round((new Date(e.nextServiceDate)-new Date())/86400000) : null;
                const overdue = days !== null && days <= 0;
                const urgent = days !== null && days > 0 && days <= 7;
                return (
                  <div key={e._id} className={`flex items-center gap-4 p-4 rounded-xl border ${overdue?'bg-red-50 dark:bg-red-900/20 border-red-200':urgent?'bg-amber-50 dark:bg-amber-900/20 border-amber-200':'bg-[rgb(var(--c-bg))] border-[rgb(var(--c-border))]'}`}>
                    <span className="text-2xl shrink-0">{CATICONS[e.category]||'🔧'}</span>
                    <div className="flex-1">
                      <p className="font-bold text-sm text-[rgb(var(--c-text))]">{e.name}</p>
                      <div className="flex gap-2 text-xs text-[rgb(var(--c-muted))] mt-0.5">
                        <span>📅 {e.nextServiceDate||'Not scheduled'}</span>
                        <span>⏱ {Number(e.hoursUsed||0).toLocaleString()}h used</span>
                        {e.assignedTo && <span>👤 {e.assignedTo}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {days !== null && <div className={`text-center px-3 py-1.5 rounded-xl text-xs font-extrabold ${overdue?'bg-red-600 text-white':urgent?'bg-amber-500 text-white':'bg-green-600 text-white'}`}>{overdue?`${Math.abs(days)}d overdue`:urgent?`${days}d`:days===0?'Today':`${days}d`}</div>}
                      <Button size="sm" icon={<Wrench className="w-3.5 h-3.5"/>} onClick={()=>openService(e)}>Log Service</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </DataCard>
        </div>
      )}

      {/* DEPRECIATION TAB */}
      {tab === 'depreciation' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Fleet Depreciation Summary">
              <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">{['Equipment','Purchase Price','Current Value','Depreciated','Annual Rate'].map(h=><th key={h} className="px-3 py-2 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-[rgb(var(--c-border))]">
                    {equipment.slice(0,6).map(e=>{
                      const pp=e.purchasePrice||50000;const cv=e.currentValue||pp*0.7;const dep=pp-cv;const rate=((dep/pp)*100).toFixed(1);
                      return (<tr key={e._id} className="hover:bg-[rgb(var(--c-bg))] transition">
                        <td className="px-3 py-2.5 font-extrabold text-[rgb(var(--c-text))]">{e.name}</td>
                        <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">${pp.toLocaleString()}</td>
                        <td className="px-3 py-2.5 font-bold text-green-600">${cv.toLocaleString()}</td>
                        <td className="px-3 py-2.5 text-red-500">${dep.toLocaleString()}</td>
                        <td className="px-3 py-2.5"><span className="font-bold text-amber-600">{rate}%</span></td>
                      </tr>);
                    })}
                  </tbody>
                </table>
              </div>
            </DataCard>
            <DataCard title="Total Fleet Value Over Time">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[['Total Purchase Value','$284,500','blue'],['Current Fleet Value','$198,150','green'],['Total Depreciation','$86,350','red'],['Avg Age','4.2 yrs','amber']].map(([l,v,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p><p className={`text-xl font-extrabold text-${c}-600 mt-0.5`}>{v}</p></div>
                  ))}
                </div>
                <div className="space-y-3">
                  {equipment.slice(0,5).map(e=>{const pp=e.purchasePrice||50000;const cv=e.currentValue||pp*0.7;const pct=Math.round((cv/pp)*100);return(
                    <div key={e._id} className="flex items-center gap-3"><p className="text-xs font-semibold w-28 truncate text-[rgb(var(--c-text))]">{e.name}</p><div className="flex-1"><ProgressBar value={pct} max={100} color={pct>70?'green':'amber'} height="h-2"/></div><span className="text-xs font-extrabold w-10 text-right text-[rgb(var(--c-text))]">{pct}%</span></div>
                  );})}
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* DOCUMENTS TAB */}
      {tab === 'documents' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipment.map(e=>(
              <div key={e._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
                <p className="font-extrabold text-sm text-[rgb(var(--c-text))] mb-3">{e.name}</p>
                <div className="space-y-2">
                  {[{label:'Insurance Certificate',status:Math.random()>0.3?'uploaded':'missing',date:'2024-01-15'},{label:'Registration',status:Math.random()>0.2?'uploaded':'expiring',date:'2023-12-01'},{label:'Service Manual',status:Math.random()>0.5?'uploaded':'missing',date:'—'},{label:'Purchase Invoice',status:'uploaded',date:'2021-03-10'}].map(doc=>(
                    <div key={doc.label} className="flex items-center justify-between text-xs">
                      <span className="text-[rgb(var(--c-muted))] truncate">{doc.label}</span>
                      <div className="flex items-center gap-1.5">
                        {doc.status==='uploaded'&&<span className="text-[9px] text-green-600 font-bold">✓ {doc.date}</span>}
                        {doc.status==='missing'&&<Badge color="gray" size="xs">Missing</Badge>}
                        {doc.status==='expiring'&&<Badge color="amber" size="xs">⚠ Expiring</Badge>}
                        <button onClick={()=>toast.success('Upload dialog opened!')} className="p-1 rounded hover:bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))] hover:text-green-600 transition">📎</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DRONE FLEET TAB */}
      {tab === 'drone_fleet' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Drones','3 Units','blue'],['In Flight','1 Active','green'],['Flight Hours (MTD)','24.6 hrs','teal'],['Maintenance Due','1 Drone','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🚁 Drone Fleet Registry">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {[
                { id:'DRN-001', model:'DJI Agras T40', type:'Spraying', status:'in_flight', field:'Field M', battery:74, payload:'40L', hoursTotal:142, lastFlight:'Today 09:14' },
                { id:'DRN-002', model:'DJI Phantom 4 RTK', type:'Mapping', status:'idle', field:'—', battery:92, payload:'Camera', hoursTotal:88, lastFlight:'Yesterday' },
                { id:'DRN-003', model:'Autel EVO II Pro', type:'Inspection', status:'maintenance', field:'—', battery:15, payload:'Thermal', hoursTotal:215, lastFlight:'3 days ago' },
              ].map(d => (
                <div key={d.id} className={`p-4 rounded-2xl border ${d.status==='in_flight'?'border-green-200 bg-green-50 dark:bg-green-900/10':d.status==='maintenance'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))]'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div><p className="font-extrabold text-sm">{d.model}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{d.id} · {d.type}</p></div>
                    <Badge color={d.status==='in_flight'?'green':d.status==='maintenance'?'amber':'gray'} dot size="xs">{d.status.replace('_',' ')}</Badge>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Battery</span><span className={`font-bold ${d.battery < 20 ? 'text-red-600' : 'text-green-600'}`}>{d.battery}%</span></div>
                    <ProgressBar value={d.battery} max={100} color={d.battery < 20 ? 'red' : 'green'} height="h-1.5"/>
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Payload</span><span className="font-bold">{d.payload}</span></div>
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Total Hours</span><span className="font-bold">{d.hoursTotal}h</span></div>
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Last Flight</span><span className="font-bold">{d.lastFlight}</span></div>
                    {d.field !== '—' && <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Field</span><span className="font-bold text-green-600">{d.field}</span></div>}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => toast.success(`${d.model} details opened`)} className="text-[10px] text-blue-600 font-bold hover:underline">Details</button>
                    <button onClick={() => toast.success(`${d.model} maintenance logged`)} className="text-[10px] text-amber-600 font-bold hover:underline ml-auto">Log Service</button>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
          <div className="text-center py-3">
            <Button onClick={() => window.location.href='/drone-operations'} variant="secondary">View Full Drone Operations Dashboard →</Button>
          </div>
        </div>
      )}

      {/* IoT INTEGRATION TAB */}
      {tab === 'iot' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Connected Devices','12 Active','green'],['Data Points/day','28,400','blue'],['Alerts Today','3','amber'],['Offline Sensors','2','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📡 Equipment IoT Sensor Integration">
            <div className="space-y-3">
              {[
                { equip:'John Deere S780', sensors:['GPS Tracker','Engine Telemetry','Fuel Monitor','Hours Counter'], status:'connected', lastData:'2 min ago' },
                { equip:'Kubota M7-172', sensors:['GPS Tracker','Engine Hours','Oil Pressure'], status:'connected', lastData:'5 min ago' },
                { equip:'DJI Agras T40', sensors:['GPS','Battery Monitor','Payload Sensor','Gimbal IMU'], status:'connected', lastData:'Live' },
                { equip:'Water Pump P-01', sensors:['Flow Rate','Pressure Gauge','Energy Meter'], status:'offline', lastData:'2 hrs ago' },
                { equip:'Irrigation Controller', sensors:['Valve Status','Flow Sensor','Moisture Feedback'], status:'connected', lastData:'1 min ago' },
              ].map(e => (
                <div key={e.equip} className={`flex items-start gap-4 p-4 rounded-xl border ${e.status==='connected'?'border-green-200 bg-green-50/50 dark:bg-green-900/5':'border-red-200 bg-red-50 dark:bg-red-900/10'}`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-extrabold text-xs">{e.equip}</p>
                      <Badge color={e.status==='connected'?'green':'red'} dot size="xs">{e.status}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1">{e.sensors.map(s => <Badge key={s} color="blue" size="xs">{s}</Badge>)}</div>
                  </div>
                  <div className="text-right text-[10px] text-[rgb(var(--c-muted))]">
                    <p>Last data</p><p className="font-bold">{e.lastData}</p>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* FUEL TRACKER TAB - v10 */}
      {tab === 'fuel' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Fuel This Month','840 L','blue'],['Fuel Cost','$1,176','red'],['Avg Efficiency','4.8 L/ha','amber'],['Fleet Range','Est. 280 km','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="⛽ Fuel Log" headerRight={<Button size="xs" icon={<Plus className="w-3 h-3"/>} onClick={() => toast.success('Log fuel entry')}>Log Refuel</Button>}>
              <div className="space-y-2">
                {[
                  { equip:'John Deere S780', date:'Oct 14', litres:120, cost:168, driver:'Tunde', task:'Harvesting Field X' },
                  { equip:'Kubota M7-172', date:'Oct 12', litres:85, cost:119, driver:'Emeka', task:'Plowing Field M' },
                  { equip:'John Deere S780', date:'Oct 9', litres:140, cost:196, driver:'Tunde', task:'Transport to market' },
                  { equip:'Generator Set', date:'Oct 8', litres:35, cost:49, driver:'Chidi', task:'Cold room power' },
                  { equip:'Kubota M7-172', date:'Oct 5', litres:92, cost:129, driver:'Emeka', task:'Field preparation' },
                ].map((f, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl text-xs">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 text-base shrink-0">⛽</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold truncate">{f.equip}</p>
                      <p className="text-[rgb(var(--c-muted))]">{f.date} · {f.driver} · {f.task}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-extrabold">{f.litres}L</p>
                      <p className="text-[rgb(var(--c-muted))]">${f.cost}</p>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 Fuel Consumption Trend">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={[
                  {month:'Jun',litres:620},{month:'Jul',litres:740},{month:'Aug',litres:580},{month:'Sep',litres:810},{month:'Oct',litres:840},
                ]} margin={{top:4,right:4,bottom:4,left:0}}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} unit="L"/>
                  <Tooltip/>
                  <Bar dataKey="litres" name="Fuel (L)" fill="#3b82f6" radius={[4,4,0,0]} barSize={32}/>
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl text-xs">
                <p className="font-bold text-amber-700">⚠️ Fuel Budget Alert</p>
                <p className="text-amber-600 mt-0.5">Oct fuel cost $1,176 vs $1,000 budget (118%). Reduce John Deere idle time to save ~$140.</p>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* PARTS INVENTORY TAB - v10 */}
      {tab === 'parts' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Parts','48 SKUs','blue'],['Low Stock','6 items','amber'],['Parts Value','$4,820','green'],['Pending Orders','3','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔩 Spare Parts Inventory" headerRight={<Button size="xs" icon={<Plus className="w-3 h-3"/>} onClick={() => toast.success('Add part opened')}>Add Part</Button>}>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                  {['Part Name','Equipment','SKU','Stock','Reorder At','Unit Cost','Status','Action'].map(h => <th key={h} className="px-3 py-2.5 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { name:'Air Filter (JD S780)', equip:'John Deere S780', sku:'JD-AF-034', stock:3, reorder:2, cost:24, status:'ok' },
                    { name:'Engine Oil (15W-40) 5L', equip:'All', sku:'OIL-15W40', stock:8, reorder:10, cost:18, status:'low' },
                    { name:'Hydraulic Hose 3/4"', equip:'Kubota M7', sku:'KB-HH-021', stock:1, reorder:2, cost:45, status:'critical' },
                    { name:'Spark Plug NGK BPR6ES', equip:'Generator Set', sku:'NGK-BPR6ES', stock:6, reorder:4, cost:8, status:'ok' },
                    { name:'Drive Belt (Irrigation)', equip:'Pump Set', sku:'DB-IR-55', stock:2, reorder:2, cost:32, status:'low' },
                    { name:'Fuel Filter (Universal)', equip:'All', sku:'FF-UNI-01', stock:12, reorder:8, cost:12, status:'ok' },
                    { name:'Drone Propeller CW/CCW', equip:'DJI Agras T40', sku:'DJI-PROP-T40', stock:4, reorder:8, cost:78, status:'low' },
                  ].map(p => (
                    <tr key={p.sku} className={`hover:bg-[rgb(var(--c-bg))] transition ${p.status==='critical'?'bg-red-50/30 dark:bg-red-900/5':p.status==='low'?'bg-amber-50/30 dark:bg-amber-900/5':''}`}>
                      <td className="px-3 py-2.5 font-bold">{p.name}</td>
                      <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{p.equip}</td>
                      <td className="px-3 py-2.5 font-mono text-[10px] text-blue-600">{p.sku}</td>
                      <td className="px-3 py-2.5 font-extrabold">{p.stock}</td>
                      <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{p.reorder}</td>
                      <td className="px-3 py-2.5">${p.cost}</td>
                      <td className="px-3 py-2.5"><Badge color={p.status==='ok'?'green':p.status==='critical'?'red':'amber'} dot size="xs">{p.status}</Badge></td>
                      <td className="px-3 py-2.5"><button onClick={() => toast.success(`Reorder ${p.name}`)} className="text-[10px] text-blue-600 font-bold hover:underline">Reorder</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      <Modal isOpen={detailOpen} onClose={()=>setDetailOpen(false)} title={selected?.name} subtitle={`${selected?.manufacturer} ${selected?.model} · ${selected?.year}`} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status]} dot size="sm">{selected.status}</Badge>
              <Badge color="gray" size="sm" className="capitalize">{selected.category}</Badge>
              <Badge color="teal" size="sm" className="capitalize">{selected.fuelType}</Badge>
              {selected.ownership !== 'owned' && <Badge color="blue" size="sm">{selected.ownership}</Badge>}
            </div>
            <Tabs tabs={[{value:'overview',label:'Overview'},{value:'financials',label:'Financials'},{value:'history',label:'Service History'}]} active={detailTab} onChange={setDetailTab} variant="pills"/>
            {detailTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[['Hours Used',`${Number(selected.hoursUsed||0).toLocaleString()}h`,'blue'],['Utilization',`${selected.utilizationRate||0}%`,selected.utilizationRate>=80?'green':'amber'],['Fleet Value',`$${Number(selected.currentValue||selected.purchasePrice||0).toLocaleString()}`,'green'],['Next Service',selected.nextServiceDate?new Date(selected.nextServiceDate).toLocaleDateString():'Not set','amber']].map(([l,v,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p><p className={`text-xl font-extrabold text-${c}-600`}>{v}</p></div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[['Serial Number',selected.serialNumber||'—'],['Location',selected.location||'—'],['Assigned To',selected.assignedTo||'—'],['Insurance',selected.insurance||'—'],['Ins. Expiry',selected.insuranceExpiry?new Date(selected.insuranceExpiry).toLocaleDateString():'—'],['Last Service',selected.lastServiceDate?new Date(selected.lastServiceDate).toLocaleDateString():'—']].map(([l,v])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p></div>
                  ))}
                </div>
                {selected.notes && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-sm text-[rgb(var(--c-muted))]">{selected.notes}</div>}
              </div>
            )}
            {detailTab === 'financials' && (
              <div className="grid grid-cols-2 gap-3">
                {[['Purchase Price',`$${Number(selected.purchasePrice||0).toLocaleString()}`],['Current Value',`$${Number(selected.currentValue||0).toLocaleString()}`],['Depreciation',`$${Number((selected.purchasePrice||0)-(selected.currentValue||0)).toLocaleString()}`],['Ownership',selected.ownership],['Purchase Date',selected.purchaseDate?new Date(selected.purchaseDate).toLocaleDateString():'—'],['Monthly Cost',selected.leaseCost?`$${selected.leaseCost}/mo`:'—']].map(([l,v])=>(
                  <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p><p className="text-lg font-extrabold text-[rgb(var(--c-text))] capitalize">{v}</p></div>
                ))}
              </div>
            )}
            {detailTab === 'history' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-xs font-bold uppercase text-[rgb(var(--c-text))]">Service Records ({selected.serviceHistory?.length||0})</p>
                  <Button size="sm" icon={<Plus className="w-3.5 h-3.5"/>} onClick={()=>{setDetailOpen(false);openService(selected);}}>Log Service</Button>
                </div>
                {selected.serviceHistory?.length ? (
                  <Timeline items={selected.serviceHistory.map(s=>({title:`${s.type} Service — ${s.description||'Routine maintenance'}`,description:`${s.technician?`Tech: ${s.technician} · `:''}Cost: $${s.cost||0}${s.parts?` · Parts: ${s.parts}`:''}`,time:s.date,color:{scheduled:'green',repair:'red',emergency:'red',inspection:'blue',modification:'purple'}[s.type]||'gray'}))} />
                ) : <EmptyState icon="🔧" title="No service records" message="Log maintenance to track costs and history." action={()=>{setDetailOpen(false);openService(selected);}} actionLabel="Log Service"/>}
              </div>
            )}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button icon={<Wrench className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openService(selected);}}>Log Service</Button>
              <Button variant="secondary" icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openEdit(selected);}}>Edit</Button>
              <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* SERVICE MODAL */}
      <Modal isOpen={serviceOpen} onClose={()=>setServiceOpen(false)} title="Log Service Record" subtitle={`Equipment: ${selected?.name}`} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Service Type"><Select value={serviceForm.type} onChange={e=>setServiceForm(p=>({...p,type:e.target.value}))}>{['scheduled','repair','emergency','inspection','modification'].map(t=><option key={t} className="capitalize">{t}</option>)}</Select></FormField>
            <FormField label="Date" required><Input type="date" value={serviceForm.date} onChange={e=>setServiceForm(p=>({...p,date:e.target.value}))}/></FormField>
          </div>
          <FormField label="Description" required><Input value={serviceForm.description} onChange={e=>setServiceForm(p=>({...p,description:e.target.value}))} placeholder="e.g. Oil change, filter replacement, engine tune-up"/></FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Cost ($)"><Input type="number" value={serviceForm.cost} onChange={e=>setServiceForm(p=>({...p,cost:e.target.value}))} min="0" prefix="$"/></FormField>
            <FormField label="Technician"><Input value={serviceForm.technician} onChange={e=>setServiceForm(p=>({...p,technician:e.target.value}))} placeholder="Name or company"/></FormField>
            <FormField label="Hours at Service"><Input type="number" value={serviceForm.hours} onChange={e=>setServiceForm(p=>({...p,hours:e.target.value}))} min="0" suffix="hrs"/></FormField>
            <FormField label="Parts Replaced"><Input value={serviceForm.parts} onChange={e=>setServiceForm(p=>({...p,parts:e.target.value}))} placeholder="e.g. Oil filter, air filter"/></FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Next Service Date"><Input type="date" value={serviceForm.nextServiceDate} onChange={e=>setServiceForm(p=>({...p,nextServiceDate:e.target.value}))}/></FormField>
            <FormField label="Next Service Hours"><Input type="number" value={serviceForm.nextServiceHours} onChange={e=>setServiceForm(p=>({...p,nextServiceHours:e.target.value}))} suffix="hrs"/></FormField>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setServiceOpen(false)}>Cancel</Button>
            <Button onClick={handleService} loading={saving} icon={<Wrench className="w-4 h-4"/>}>Log Service</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Add Equipment" subtitle="Register new farm machinery or equipment" size="xl"><EquipForm onSave={handleCreate} label="Add Equipment"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Equipment" subtitle={selected?.name} size="xl"><EquipForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Remove Equipment" message={`Remove "${selected?.name}" from fleet?`} icon="🗑"/>
    </div>
  );
}

const mockEquipment = [
  {_id:'e1',name:'John Deere 5055E',category:'tractor',status:'operational',manufacturer:'John Deere',model:'5055E',year:2020,fuelType:'diesel',serialNumber:'JD5055E-123456',purchaseDate:'2020-03-15',purchasePrice:28000,currentValue:22000,hoursUsed:1842,hoursService:42,nextServiceHours:2000,nextServiceDate:new Date(Date.now()+12*86400000).toISOString().split('T')[0],location:'Equipment Shed A',assignedTo:'Chidi Okeke',insurance:'INS-2023-001',insuranceExpiry:new Date(Date.now()+120*86400000).toISOString().split('T')[0],ownership:'owned',utilizationRate:84,notes:'Primary field tractor',serviceHistory:[{id:'sh1',type:'scheduled',description:'500h service — oil, filters, coolant',date:'2023-08-10',cost:320,technician:'AutoFarm Services',hours:1800,recordedAt:'2023-08-10T10:00:00Z'}]},
  {_id:'e2',name:'Yamaha Water Pump',category:'pump',status:'operational',manufacturer:'Yamaha',model:'YP20G',year:2021,fuelType:'petrol',serialNumber:'YP20G-78901',purchaseDate:'2021-06-01',purchasePrice:3200,currentValue:2400,hoursUsed:680,hoursService:180,nextServiceHours:1000,nextServiceDate:new Date(Date.now()+5*86400000).toISOString().split('T')[0],location:'Irrigation Bay',assignedTo:'Aisha Bello',insurance:'',insuranceExpiry:'',ownership:'owned',utilizationRate:72,notes:'Main irrigation pump for Field X and Z',serviceHistory:[]},
  {_id:'e3',name:'Knapsack Sprayer x4',category:'sprayer',status:'operational',manufacturer:'Solo',model:'473D',year:2022,fuelType:'manual',serialNumber:'SOLO473D-SET',purchaseDate:'2022-01-20',purchasePrice:800,currentValue:600,hoursUsed:240,hoursService:40,nextServiceHours:'',nextServiceDate:'',location:'Chemical Store',assignedTo:'',insurance:'',insuranceExpiry:'',ownership:'owned',utilizationRate:55,notes:'4 units for pest treatment',serviceHistory:[]},
  {_id:'e4',name:'Honda Generator 6.5kVA',category:'generator',status:'maintenance',manufacturer:'Honda',model:'EP6500CX',year:2019,fuelType:'petrol',serialNumber:'HG6500-44521',purchaseDate:'2019-11-10',purchasePrice:2400,currentValue:1200,hoursUsed:2840,hoursService:40,nextServiceHours:3000,nextServiceDate:new Date(Date.now()-2*86400000).toISOString().split('T')[0],location:'Power House',assignedTo:'',insurance:'',insuranceExpiry:'',ownership:'owned',utilizationRate:90,notes:'Due for major overhaul — engine oil and spark plugs',serviceHistory:[{id:'sh2',type:'scheduled',description:'2500h service — oil change, air filter',date:'2023-06-01',cost:180,technician:'Honda Service',hours:2500,recordedAt:'2023-06-01T10:00:00Z'}]},
  {_id:'e5',name:'Farm Truck Toyota Hilux',category:'truck',status:'operational',manufacturer:'Toyota',model:'Hilux 2.4D',year:2018,fuelType:'diesel',serialNumber:'TH24D-567890',purchaseDate:'2018-05-15',purchasePrice:35000,currentValue:18000,hoursUsed:0,hoursService:0,nextServiceHours:'',nextServiceDate:new Date(Date.now()+45*86400000).toISOString().split('T')[0],location:'Vehicle Bay',assignedTo:'James Mason',insurance:'INS-VEH-2023',insuranceExpiry:new Date(Date.now()+200*86400000).toISOString().split('T')[0],ownership:'owned',utilizationRate:65,notes:'Main farm transport — 84,000km odometer',serviceHistory:[]},
];
