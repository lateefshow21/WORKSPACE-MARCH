import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Eye, Download, AlertTriangle, Stethoscope, TrendingUp, Package, Calendar, Weight, Heart, Activity, Tag, Beef, CheckCircle, Milk, Egg, Baby, Scale } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, Legend, ComposedChart } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput, Timeline, RatingStars, Pagination, LiveBadge, ValueTrend } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const SPECIES = ['Cattle','Goat','Sheep','Pig','Poultry','Duck','Turkey','Rabbit'];
const PURPOSES = ['dairy','beef','breeding','wool','eggs','mixed'];
const HEALTH_STATUS = ['healthy','sick','recovering','quarantine','pregnant','deceased'];
const HEALTH_COLORS = { healthy:'green', sick:'red', recovering:'amber', quarantine:'red', pregnant:'purple', deceased:'gray' };
const FEED_TYPES = ['hay','silage','concentrate','grass','pellets','grain_mix','supplement','fresh_cut'];
const VAC_TYPES = ['FMD','Anthrax','Brucellosis','PPR','Newcastle','Marek','Blackleg','Lumpy Skin'];
const SEX = ['Male','Female'];

const DEFAULT_ANIMAL = { tagId:'', name:'', species:'Cattle', breed:'', sex:'Female', dob:'', weight:0, healthStatus:'healthy', purpose:'beef', paddock:'', dam:'', sire:'', notes:'', purchaseDate:'', purchasePrice:0, lastVetCheck:'' };
const DEFAULT_VET = { type:'checkup', date:new Date().toISOString().split('T')[0], vet:'', diagnosis:'', treatment:'', cost:0, nextVisit:'', notes:'' };
const DEFAULT_FEED = { date:new Date().toISOString().split('T')[0], feedType:'hay', quantity:0, unit:'kg', cost:0, notes:'' };
const DEFAULT_VAC = { vaccine:'FMD', date:new Date().toISOString().split('T')[0], vet:'', nextDue:'', batchNo:'', notes:'' };

export default function LivestockPage() {
  const toast = useToast();
  const [animals, setAnimals] = useState(mockAnimals);
  const [feedLogs, setFeedLogs] = useState(mockFeedLogs);
  const [tab, setTab] = useState('herd');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [vetOpen, setVetOpen] = useState(false);
  const [feedOpen, setFeedOpen] = useState(false);
  const [vacOpen, setVacOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_ANIMAL);
  const [vetForm, setVetForm] = useState(DEFAULT_VET);
  const [feedForm, setFeedForm] = useState(DEFAULT_FEED);
  const [vacForm, setVacForm] = useState(DEFAULT_VAC);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterSpecies, setFilterSpecies] = useState('');
  const [filterHealth, setFilterHealth] = useState('');
  const [page, setPage] = useState(1);
  const [detailTab, setDetailTab] = useState('overview');

  const setF = (k,v) => setForm(p=>({...p,[k]:v}));

  const filtered = useMemo(() => animals.filter(a => {
    if (search && !a.name?.toLowerCase().includes(search.toLowerCase()) && !a.tagId?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterSpecies && a.species !== filterSpecies) return false;
    if (filterHealth && a.healthStatus !== filterHealth) return false;
    return true;
  }), [animals, search, filterSpecies, filterHealth]);

  const stats = useMemo(() => ({
    total: animals.filter(a=>a.healthStatus!=='deceased').length,
    healthy: animals.filter(a=>a.healthStatus==='healthy').length,
    sick: animals.filter(a=>a.healthStatus==='sick'||a.healthStatus==='recovering').length,
    pregnant: animals.filter(a=>a.healthStatus==='pregnant').length,
    totalValue: animals.filter(a=>a.healthStatus!=='deceased').reduce((s,a)=>s+(a.purchasePrice||0),0),
    feedCostMonth: feedLogs.reduce((s,f)=>s+(f.cost||0),0),
  }), [animals, feedLogs]);

  const handleCreate = async () => {
    if (!form.tagId || !form.species) return toast.error('Tag ID and species required.');
    setSaving(true);
    try {
      const a = {...form, _id:String(Date.now()), weight:parseFloat(form.weight)||0, purchasePrice:parseFloat(form.purchasePrice)||0, vetHistory:[], vaccinations:[], weightHistory:[{date:new Date().toISOString().split('T')[0],weight:parseFloat(form.weight)||0}], createdAt:new Date().toISOString()};
      setAnimals(p=>[a,...p]);
      setCreateOpen(false); setForm(DEFAULT_ANIMAL);
      toast.success(`${a.name||a.tagId} added to herd!`);
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setAnimals(p=>p.map(a=>a._id===selected._id?{...a,...form,weight:parseFloat(form.weight)||0,purchasePrice:parseFloat(form.purchasePrice)||0}:a));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Updated!');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setAnimals(p=>p.filter(a=>a._id!==selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Removed from herd.');
    } finally { setDeleting(false); }
  };

  const handleVet = async () => {
    if (!vetForm.date) return toast.error('Date required.');
    const rec = {...vetForm, _id:String(Date.now()), cost:parseFloat(vetForm.cost)||0};
    setAnimals(p=>p.map(a=>a._id===selected._id?{...a,vetHistory:[rec,...(a.vetHistory||[])],lastVetCheck:vetForm.date,healthStatus:vetForm.type==='treatment'?'recovering':a.healthStatus}:a));
    setVetOpen(false); setVetForm(DEFAULT_VET);
    toast.success('Vet visit logged!');
  };

  const handleFeed = async () => {
    if (!feedForm.feedType || !feedForm.quantity) return toast.error('Feed type and quantity required.');
    const rec = {...feedForm, _id:String(Date.now()), quantity:parseFloat(feedForm.quantity)||0, cost:parseFloat(feedForm.cost)||0};
    setFeedLogs(p=>[rec,...p]);
    setFeedOpen(false); setFeedForm(DEFAULT_FEED);
    toast.success('Feed record logged!');
  };

  const handleVac = async () => {
    if (!vacForm.vaccine || !vacForm.date) return toast.error('Vaccine and date required.');
    const rec = {...vacForm, _id:String(Date.now())};
    setAnimals(p=>p.map(a=>a._id===selected._id?{...a,vaccinations:[rec,...(a.vaccinations||[])]}:a));
    setVacOpen(false); setVacForm(DEFAULT_VAC);
    toast.success('Vaccination recorded!');
  };

  const openDetail = (a) => { setSelected(a); setDetailTab('overview'); setDetailOpen(true); };

  const CT = ({active,payload,label}) => { if(!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {p.value}</p>)}</div>; };
  const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#14b8a6'];

  const AnimalForm = ({onSave, label}) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🐄 Animal Identity</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Tag / Ear ID" required><Input value={form.tagId} onChange={e=>setF('tagId',e.target.value)} placeholder="e.g. TAG-001" autoFocus/></FormField>
          <FormField label="Name / Nickname"><Input value={form.name} onChange={e=>setF('name',e.target.value)} placeholder="e.g. Bossie"/></FormField>
          <FormField label="Species" required><Select value={form.species} onChange={e=>setF('species',e.target.value)}>{SPECIES.map(s=><option key={s}>{s}</option>)}</Select></FormField>
          <FormField label="Breed"><Input value={form.breed} onChange={e=>setF('breed',e.target.value)} placeholder="e.g. Friesian, Boer"/></FormField>
          <FormField label="Sex"><Select value={form.sex} onChange={e=>setF('sex',e.target.value)}>{SEX.map(s=><option key={s}>{s}</option>)}</Select></FormField>
          <FormField label="Date of Birth"><Input type="date" value={form.dob} onChange={e=>setF('dob',e.target.value)}/></FormField>
          <FormField label="Purpose"><Select value={form.purpose} onChange={e=>setF('purpose',e.target.value)}>{PURPOSES.map(p=><option key={p} className="capitalize">{p}</option>)}</Select></FormField>
          <FormField label="Health Status"><Select value={form.healthStatus} onChange={e=>setF('healthStatus',e.target.value)}>{HEALTH_STATUS.map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">⚖️ Physical & Housing</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Weight (kg)"><Input type="number" value={form.weight} onChange={e=>setF('weight',e.target.value)} min="0" suffix="kg"/></FormField>
          <FormField label="Paddock / Pen"><Input value={form.paddock} onChange={e=>setF('paddock',e.target.value)} placeholder="e.g. Paddock A, Pen 2"/></FormField>
          <FormField label="Dam (Mother Tag)"><Input value={form.dam} onChange={e=>setF('dam',e.target.value)} placeholder="TAG-ID of mother"/></FormField>
          <FormField label="Sire (Father Tag)"><Input value={form.sire} onChange={e=>setF('sire',e.target.value)} placeholder="TAG-ID of father"/></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">💰 Acquisition</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Purchase Date"><Input type="date" value={form.purchaseDate} onChange={e=>setF('purchaseDate',e.target.value)}/></FormField>
          <FormField label="Purchase Price ($)"><Input type="number" value={form.purchasePrice} onChange={e=>setF('purchasePrice',e.target.value)} min="0" prefix="$"/></FormField>
        </div>
      </div>
      <FormField label="Notes"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={2} maxLength={400}/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Livestock Management" subtitle="Track herd health, feeding, vaccinations, vet visits, weights and breeding records"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={()=>toast.success('Exported!')}>Export</Button>
          <Button variant="secondary" size="sm" icon={<Activity className="w-4 h-4"/>} onClick={()=>{if(!selected&&animals.length>0)setSelected(animals[0]);setFeedOpen(true);}}>Log Feed</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>{setForm(DEFAULT_ANIMAL);setCreateOpen(true);}}>Add Animal</Button>
        </>}
      />

      {stats.sick > 0 && <div className="mb-4"><AlertBanner type="error" title={`${stats.sick} animal${stats.sick>1?'s':''} require veterinary attention`} message="Check health status for sick or recovering animals." dismissible/></div>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Herd" value={stats.total} color="green" icon={<Beef className="w-5 h-5"/>}/>
        <StatCard label="Healthy" value={stats.healthy} color="green"/>
        <StatCard label="Sick / Recovery" value={stats.sick} color={stats.sick>0?'red':'green'}/>
        <StatCard label="Pregnant" value={stats.pregnant} color="purple"/>
        <StatCard label="Herd Value" value={`$${stats.totalValue.toLocaleString()}`} color="amber"/>
        <StatCard label="Feed Cost/mo" value={`$${stats.feedCostMonth.toFixed(0)}`} color="blue"/>
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'herd',label:'Herd'},{value:'health',label:'Health & Vet'},{value:'feed',label:'Feed & Nutrition'},{value:'analytics',label:'Analytics'},{value:'breeding',label:'🐣 Breeding'},{value:'production',label:'🥛 Production'},{value:'genetics',label:'🧬 Genetics'},{value:'welfare',label:'📊 Welfare Score'},{value:'feed_analytics',label:'🌽 Feed Analytics'},{value:'market_ready',label:'🥩 Market Ready'},{value:'genetics',label:'🧬 Genetics & Breeding'},{value:'health_protocol',label:'💉 Health Protocol'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {tab === 'herd' && (<>
        <FilterBar filters={[search,filterSpecies,filterHealth]} onClear={()=>{setSearch('');setFilterSpecies('');setFilterHealth('');}} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search herd..." className="flex-1 min-w-44"/>
          <Select value={filterSpecies} onChange={e=>setFilterSpecies(e.target.value)} className="w-32"><option value="">All Species</option>{SPECIES.map(s=><option key={s}>{s}</option>)}</Select>
          <Select value={filterHealth} onChange={e=>setFilterHealth(e.target.value)} className="w-32"><option value="">All Status</option>{HEALTH_STATUS.map(s=><option key={s} className="capitalize">{s}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.slice((page-1)*12,page*12).map(a => (
            <div key={a._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 hover:shadow-lg transition-all group cursor-pointer" onClick={()=>openDetail(a)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">{a.species==='Cattle'?'🐄':a.species==='Goat'?'🐐':a.species==='Sheep'?'🐑':a.species==='Pig'?'🐷':a.species==='Poultry'?'🐔':'🐾'}</span>
                    <div>
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{a.name||a.tagId}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{a.tagId} · {a.breed||a.species}</p>
                    </div>
                  </div>
                </div>
                <Badge color={HEALTH_COLORS[a.healthStatus]||'gray'} dot size="xs">{a.healthStatus}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center text-[9px] text-[rgb(var(--c-muted))] mb-3">
                <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="font-extrabold text-[rgb(var(--c-text))] text-[11px]">{a.weight}kg</p><p>weight</p></div>
                <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="font-extrabold text-[rgb(var(--c-text))] text-[11px] capitalize">{a.sex}</p><p>sex</p></div>
                <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="font-extrabold text-[rgb(var(--c-text))] text-[11px] capitalize">{a.purpose}</p><p>purpose</p></div>
                <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="font-extrabold text-green-600 text-[11px]">${(a.purchasePrice||0).toLocaleString()}</p><p>value</p></div>
              </div>
              {a.paddock && <p className="text-[10px] text-[rgb(var(--c-muted))]">📍 {a.paddock}</p>}
              {a.lastVetCheck && <p className="text-[10px] text-[rgb(var(--c-muted))]">🩺 Last check: {a.lastVetCheck}</p>}
              <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition" onClick={e=>e.stopPropagation()}>
                <Button variant="secondary" size="xs" className="flex-1" icon={<Stethoscope className="w-3 h-3"/>} onClick={()=>{setSelected(a);setVetOpen(true);}}>Vet Visit</Button>
                <Button variant="secondary" size="xs" icon={<Edit className="w-3 h-3"/>} onClick={()=>{setSelected(a);setForm({...a});setEditOpen(true);}}/>
                <button onClick={()=>{setSelected(a);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3 h-3"/></button>
              </div>
            </div>
          ))}
          {filtered.length===0 && <div className="col-span-full"><EmptyState icon="🐄" title="No animals found" message="Add your first livestock animal." action={()=>{setForm(DEFAULT_ANIMAL);setCreateOpen(true);}} actionLabel="Add Animal"/></div>}
        </div>
        {filtered.length > 12 && <div className="mt-4"><Pagination page={page} pages={Math.ceil(filtered.length/12)} total={filtered.length} limit={12} onChange={setPage}/></div>}
      </>)}

      {tab === 'health' && (
        <div className="space-y-5">
          <DataCard title="Health Status Overview">
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
              {HEALTH_STATUS.map(s=>{const n=animals.filter(a=>a.healthStatus===s).length;return n>0?(
                <div key={s} className="text-center p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                  <p className={`text-2xl font-extrabold text-${HEALTH_COLORS[s]||'gray'}-600`}>{n}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] capitalize mt-0.5">{s}</p>
                </div>
              ):null;})}
            </div>
          </DataCard>
          <DataCard title="Animals Requiring Attention">
            <div className="space-y-3">
              {animals.filter(a=>a.healthStatus!=='healthy'&&a.healthStatus!=='deceased').map(a=>(
                <div key={a._id} className={`flex items-center gap-4 p-4 rounded-xl border ${a.healthStatus==='sick'||a.healthStatus==='quarantine'?'border-red-200 bg-red-50 dark:bg-red-900/20':'border-amber-200 bg-amber-50 dark:bg-amber-900/20'}`}>
                  <span className="text-2xl">{a.species==='Cattle'?'🐄':a.species==='Goat'?'🐐':a.species==='Sheep'?'🐑':'🐾'}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-bold text-sm text-[rgb(var(--c-text))]">{a.name||a.tagId}</p>
                      <Badge color={HEALTH_COLORS[a.healthStatus]||'gray'} dot size="xs">{a.healthStatus}</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{a.tagId} · {a.breed||a.species} · Last check: {a.lastVetCheck||'Not recorded'}</p>
                  </div>
                  <Button size="sm" icon={<Stethoscope className="w-3.5 h-3.5"/>} onClick={()=>{setSelected(a);setVetOpen(true);}}>Log Visit</Button>
                </div>
              ))}
              {animals.filter(a=>a.healthStatus!=='healthy'&&a.healthStatus!=='deceased').length===0 && (
                <div className="text-center py-6">
                  <span className="text-3xl">✅</span>
                  <p className="text-sm font-bold text-green-600 mt-2">All animals are healthy!</p>
                </div>
              )}
            </div>
          </DataCard>
          <DataCard title="Vaccination Schedule">
            <div className="space-y-2">
              {animals.slice(0,6).map(a=>{
                const nextVac = a.vaccinations?.[0]?.nextDue;
                const daysTo = nextVac ? Math.round((new Date(nextVac)-new Date())/86400000) : null;
                return (
                  <div key={a._id} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <span className="text-xl">{a.species==='Cattle'?'🐄':a.species==='Goat'?'🐐':'🐾'}</span>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-[rgb(var(--c-text))]">{a.name||a.tagId}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">Last: {a.vaccinations?.[0]?.vaccine||'None'} · {a.vaccinations?.[0]?.date||'Not vaccinated'}</p>
                    </div>
                    {daysTo !== null ? (
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${daysTo<=0?'bg-red-100 text-red-600':daysTo<=30?'bg-amber-100 text-amber-600':'bg-green-100 text-green-600'}`}>
                        {daysTo<=0?'Overdue':`${daysTo}d`}
                      </span>
                    ) : <Badge color="gray" size="xs">Not set</Badge>}
                    <Button size="xs" variant="secondary" onClick={()=>{setSelected(a);setVacOpen(true);}}>Vaccinate</Button>
                  </div>
                );
              })}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'feed' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <p className="text-sm font-bold text-[rgb(var(--c-text))]">{feedLogs.length} feed records</p>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={()=>setFeedOpen(true)}>Log Feed</Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Daily Feed Cost Trend">
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={mockFeedTrend}>
                  <defs><linearGradient id="gFeed" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
                  <XAxis dataKey="date" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>v.slice(5)}/>
                  <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`}/>
                  <Tooltip content={<CT/>}/>
                  <Area type="monotone" dataKey="cost" name="Feed Cost ($)" stroke="#22c55e" fill="url(#gFeed)" strokeWidth={2}/>
                </AreaChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Feed Type Distribution">
              <div className="flex items-center gap-4">
                <PieChart width={100} height={100}>
                  <Pie data={FEED_TYPES.map(t=>({name:t,value:feedLogs.filter(f=>f.feedType===t).length})).filter(d=>d.value>0)} cx={45} cy={45} innerRadius={28} outerRadius={45} dataKey="value" strokeWidth={0} paddingAngle={2}>
                    {FEED_TYPES.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1.5">
                  {FEED_TYPES.map((t,i)=>{const n=feedLogs.filter(f=>f.feedType===t).length;if(!n)return null;return(
                    <div key={t} className="flex items-center gap-1.5 text-xs"><span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:COLORS[i%COLORS.length]}}/><span className="flex-1 capitalize">{t.replace('_',' ')}</span><span className="font-bold">{n}</span></div>
                  );})}
                </div>
              </div>
            </DataCard>
          </div>
          <DataCard title="Recent Feed Logs">
            <div className="space-y-2">
              {feedLogs.slice(0,8).map(f=>(
                <div key={f._id} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                  <span className="text-xl">🌾</span>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[rgb(var(--c-text))] capitalize">{f.feedType.replace('_',' ')}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">📅 {f.date} · {f.quantity}{f.unit}</p>
                  </div>
                  {f.cost > 0 && <p className="text-xs font-extrabold text-amber-600">${f.cost.toFixed(2)}</p>}
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'analytics' && (
        <div className="space-y-5">
          <DataCard title="Average Weight by Species">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={SPECIES.map(s=>{const sp=animals.filter(a=>a.species===s&&a.weight>0);return{species:s,avgWeight:sp.length?Math.round(sp.reduce((sum,a)=>sum+(a.weight||0),0)/sp.length):0};}).filter(d=>d.avgWeight>0)} barSize={36}>
                <XAxis dataKey="species" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}kg`}/>
                <Tooltip content={<CT/>}/>
                <Bar dataKey="avgWeight" name="Avg Weight (kg)" fill="#22c55e" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="Herd Composition">
              <div className="space-y-2">
                {SPECIES.map((s,i)=>{const n=animals.filter(a=>a.species===s).length;if(!n)return null;return(
                  <div key={s}><div className="flex justify-between text-xs mb-0.5"><span className="font-semibold capitalize">{s}</span><span className="font-extrabold text-green-600">{n}</span></div><ProgressBar value={n} max={animals.length} color="green" height="h-1.5"/></div>
                );})}
              </div>
            </DataCard>
            <DataCard title="Purpose Distribution">
              <div className="space-y-2">
                {PURPOSES.map((p,i)=>{const n=animals.filter(a=>a.purpose===p).length;if(!n)return null;return(
                  <div key={p}><div className="flex justify-between text-xs mb-0.5"><span className="font-semibold capitalize">{p}</span><span className="font-extrabold">{n}</span></div><ProgressBar value={n} max={animals.length} color={['green','teal','blue','purple','amber','orange'][i%6]} height="h-1.5"/></div>
                );})}
              </div>
            </DataCard>
            <DataCard title="Herd Value">
              <div className="space-y-3">
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <p className="text-3xl font-extrabold text-green-600">${stats.totalValue.toLocaleString()}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))] mt-1">Total herd value</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{animals.length}</p><p className="text-[rgb(var(--c-muted))]">Total animals</p></div>
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="text-xl font-extrabold text-[rgb(var(--c-text))]] ">${animals.length?Math.round(stats.totalValue/animals.length).toLocaleString():0}</p><p className="text-[rgb(var(--c-muted))]">Avg per animal</p></div>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* BREEDING RECORDS */}
      {tab === 'breeding' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            {[['Pregnancies','3','green'],['Expected Births','3 animals','blue'],['Born This Season','12','teal'],['Mortality Rate','2.1%','amber']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="Breeding Records">
            <div className="space-y-3">
              {livestock.filter(a=>a.status==='pregnant'||a.purpose==='breeding').map(a=>(
                <div key={a._id} className="flex items-center gap-4 p-3.5 bg-[rgb(var(--c-bg))] rounded-xl">
                  <span className="text-2xl">{a.species==='Cattle'?'🐄':a.species==='Goat'?'🐐':'🐑'}</span>
                  <div className="flex-1">
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{a.name||a.tagId} <span className="text-[10px] text-[rgb(var(--c-muted))] font-normal">— {a.breed}</span></p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">Status: <span className="font-bold text-green-600">{a.status==='pregnant'?'🤰 Pregnant':'🔄 Breeding Stock'}</span></p>
                    {a.status==='pregnant' && <p className="text-[10px] text-blue-600 font-bold mt-0.5">Expected birth: {new Date(Date.now()+60*86400000).toLocaleDateString()}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[rgb(var(--c-text))]">{a.weight} kg</p>
                    <button onClick={()=>toast.success('Breeding event logged!')} className="mt-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-lg hover:bg-green-100 transition">Log Event</button>
                  </div>
                </div>
              ))}
              {livestock.filter(a=>a.status==='pregnant'||a.purpose==='breeding').length===0&&(
                <div className="text-center py-8"><p className="text-3xl">🐣</p><p className="font-bold text-sm mt-2">No breeding records yet</p><Button size="sm" className="mt-3" onClick={()=>toast.success('Add breeding record')}>Add Record</Button></div>
              )}
            </div>
          </DataCard>
        </div>
      )}

      {/* PRODUCTION */}
      {tab === 'production' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Daily Milk','42 L/day','blue'],['Eggs Today','128 eggs','amber'],['Meat Weight','840 kg','red'],['Wool Yield','12 kg','purple']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="Production Logs — Last 7 Days">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">{['Date','Animal/Group','Product','Quantity','Unit','Quality','Notes'].map(h=><th key={h} className="pb-2 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    {date:'2023-10-14',animal:'Frisian Cows (8)',product:'Milk',qty:42,unit:'L',quality:'Grade A',notes:'Morning session'},
                    {date:'2023-10-14',animal:'Poultry (120)',product:'Eggs',qty:128,unit:'pieces',quality:'Class 1',notes:''},
                    {date:'2023-10-13',animal:'Frisian Cows (8)',product:'Milk',qty:38,unit:'L',quality:'Grade A',notes:'Afternoon session'},
                    {date:'2023-10-13',animal:'Poultry (120)',product:'Eggs',qty:124,unit:'pieces',quality:'Class 1',notes:'1 broken'},
                    {date:'2023-10-12',animal:'Angus Bull TAG-001',product:'Stud Service',qty:1,unit:'service',quality:'—',notes:'Breeding cow TAG-12'},
                  ].map((p,i)=>(
                    <tr key={i} className="hover:bg-[rgb(var(--c-bg))] transition">
                      <td className="py-2.5 pr-3 text-[rgb(var(--c-muted))]">{p.date}</td>
                      <td className="py-2.5 pr-3 font-semibold text-[rgb(var(--c-text))]">{p.animal}</td>
                      <td className="py-2.5 pr-3"><Badge color="blue" size="xs">{p.product}</Badge></td>
                      <td className="py-2.5 pr-3 font-extrabold text-[rgb(var(--c-text))]">{p.qty}</td>
                      <td className="py-2.5 pr-3 text-[rgb(var(--c-muted))]">{p.unit}</td>
                      <td className="py-2.5 pr-3"><Badge color="green" size="xs">{p.quality}</Badge></td>
                      <td className="py-2.5 text-[rgb(var(--c-muted))] text-[10px]">{p.notes||'—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button size="sm" className="mt-3" icon={<Plus className="w-4 h-4"/>} onClick={()=>toast.success('Log production dialog...')}>Log Production</Button>
          </DataCard>
        </div>
      )}

      {/* GENETICS TAB */}
      {tab === 'genetics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Animals DNA Tagged','8','blue'],['Breeding Pairs','3 Active','green'],['Pregnancy Rate','67%','teal'],['Genetic Diversity Index','0.74','purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🧬 Breeding & Genetics Records">
            <div className="space-y-3">
              {[
                { female:'TAG-COW-004', male:'TAG-BULL-001', bred:'2023-08-15', expected:'2024-05-25', status:'pregnant', week:8, traits:'High milk yield genetics (Holstein cross)', ai:false },
                { female:'TAG-COW-006', male:'TAG-BULL-001', bred:'2023-09-01', expected:'2024-06-11', status:'pregnant', week:5, traits:'Improved feed conversion ratio', ai:false },
                { female:'TAG-COW-002', male:'Straw ANG-001', bred:'2023-10-01', expected:'2024-07-11', status:'confirmed', week:2, traits:'Angus beef genetics — marbling score 7', ai:true },
              ].map(b => (
                <div key={b.female} className={`p-4 rounded-xl border ${b.status==='pregnant'?'border-green-200 bg-green-50 dark:bg-green-900/10':'border-blue-200 bg-blue-50 dark:bg-blue-900/10'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-extrabold text-xs">{b.female} × {b.male}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">Bred: {b.bred} · Expected: {b.expected}{b.ai && ' · AI'}</p>
                    </div>
                    <Badge color={b.status==='pregnant'?'green':'blue'} dot size="xs">{b.status}</Badge>
                  </div>
                  <div className="mb-2">
                    <div className="flex justify-between text-[10px] mb-1"><span className="text-[rgb(var(--c-muted))]">Gestation progress (approx)</span><span className="font-bold">Week {b.week} / 40</span></div>
                    <ProgressBar value={b.week} max={40} color="green" height="h-1.5"/>
                  </div>
                  <p className="text-[10px] font-bold text-green-700">🧬 {b.traits}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* WELFARE SCORE TAB */}
      {tab === 'welfare' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Overall Welfare Score','84/100','green'],['Freedom from Hunger','92%','green'],['Freedom from Pain','88%','green'],['Freedom to Express','78%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Five Freedoms Assessment">
              <div className="space-y-4">
                {[
                  { freedom:'Freedom from Hunger & Thirst', score:92, color:'green', notes:'Adequate feed and clean water available 24/7' },
                  { freedom:'Freedom from Discomfort', score:85, color:'green', notes:'Shelter adequate; shade required for afternoon grazing' },
                  { freedom:'Freedom from Pain & Disease', score:88, color:'green', notes:'Vet visits on schedule; 2 animals under observation' },
                  { freedom:'Freedom to Express Normal Behaviour', score:78, color:'amber', notes:'Poultry density slightly above recommended. Review pen allocation.' },
                  { freedom:'Freedom from Fear & Distress', score:80, color:'amber', notes:'Periodic mustering causes stress. Implement low-stress handling.' },
                ].map(f => (
                  <div key={f.freedom}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-bold text-[rgb(var(--c-text))]">{f.freedom}</span>
                      <span className={`font-extrabold text-${f.color}-600`}>{f.score}%</span>
                    </div>
                    <ProgressBar value={f.score} max={100} color={f.color} height="h-2"/>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">{f.notes}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📋 Welfare Action Plan">
              <div className="space-y-3">
                {[
                  { action:'Reduce poultry density by 15%', priority:'high', due:'2023-11-01', status:'pending' },
                  { action:'Install shade nets in paddock B', priority:'medium', due:'2023-10-25', status:'in_progress' },
                  { action:'Low-stress handling training for staff', priority:'medium', due:'2023-11-15', status:'pending' },
                  { action:'Automated water trough level monitoring', priority:'low', due:'2023-12-01', status:'pending' },
                  { action:'Quarterly welfare audit by vet', priority:'high', due:'2023-10-31', status:'scheduled' },
                ].map(a => (
                  <div key={a.action} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex-1"><p className="font-bold text-xs">{a.action}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Due: {a.due}</p></div>
                    <div className="flex flex-col gap-1 items-end">
                      <Badge color={a.priority==='high'?'red':a.priority==='medium'?'amber':'gray'} size="xs">{a.priority}</Badge>
                      <Badge color={a.status==='in_progress'?'blue':a.status==='scheduled'?'teal':'gray'} size="xs">{a.status.replace('_',' ')}</Badge>
                    </div>
                  </div>
                ))}
                <Button size="sm" onClick={() => toast.success('Welfare report generated!')} fullWidth>Generate Welfare Report</Button>
              </div>
            </DataCard>
          </div>
        </div>
      )}

        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={HEALTH_COLORS[selected.healthStatus]||'gray'} dot size="sm">{selected.healthStatus}</Badge>
              <Badge color="gray" size="sm">{selected.sex}</Badge>
              <Badge color="teal" size="sm" className="capitalize">{selected.purpose}</Badge>
            </div>
            <Tabs tabs={[{value:'overview',label:'Overview'},{value:'vet',label:'Vet History',count:selected.vetHistory?.length||0},{value:'vaccinations',label:'Vaccinations',count:selected.vaccinations?.length||0}]} active={detailTab} onChange={setDetailTab} variant="pills"/>
            {detailTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
                  {[['Weight',`${selected.weight}kg`,'blue'],['Age',selected.dob?`${Math.floor((new Date()-new Date(selected.dob))/(365*86400000))} yrs`:'—','green'],['Value',`$${(selected.purchasePrice||0).toLocaleString()}`,'amber'],['Paddock',selected.paddock||'—','purple']].map(([l,v,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p><p className={`text-xl font-extrabold text-${c}-600`}>{v}</p></div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[['Dam (Mother)',selected.dam||'Unknown'],['Sire (Father)',selected.sire||'Unknown'],['Purchase Date',selected.purchaseDate?new Date(selected.purchaseDate+'T12:00:00').toLocaleDateString():'—'],['Last Vet Check',selected.lastVetCheck||'Not recorded']].map(([l,v])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p></div>
                  ))}
                </div>
                {selected.notes && <p className="text-sm text-[rgb(var(--c-muted))] bg-[rgb(var(--c-bg))] p-3 rounded-xl">{selected.notes}</p>}
              </div>
            )}
            {detailTab === 'vet' && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <p className="text-xs font-bold text-[rgb(var(--c-text))]">Vet Visit Records</p>
                  <Button size="sm" icon={<Plus className="w-3.5 h-3.5"/>} onClick={()=>{setDetailOpen(false);setVetOpen(true);}}>Log Visit</Button>
                </div>
                {selected.vetHistory?.length ? (
                  <div className="space-y-2">
                    {selected.vetHistory.map(v=>(
                      <div key={v._id} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                        <div className="flex justify-between items-start mb-1">
                          <p className="text-xs font-bold text-[rgb(var(--c-text))] capitalize">{v.type} — {v.diagnosis||'Routine'}</p>
                          <span className="text-xs text-[rgb(var(--c-muted))]">{v.date}</span>
                        </div>
                        <p className="text-[10px] text-[rgb(var(--c-muted))]">Vet: {v.vet||'—'} · Treatment: {v.treatment||'—'} · Cost: ${v.cost||0}</p>
                        {v.nextVisit && <p className="text-[10px] text-blue-600 mt-0.5">Next visit: {v.nextVisit}</p>}
                      </div>
                    ))}
                  </div>
                ) : <EmptyState icon="🩺" title="No vet records" message="Log vet visits to track animal health history." action={()=>{setDetailOpen(false);setVetOpen(true);}} actionLabel="Log Visit"/>}
              </div>
            )}
            {detailTab === 'vaccinations' && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <p className="text-xs font-bold text-[rgb(var(--c-text))]">Vaccination Records</p>
                  <Button size="sm" icon={<Plus className="w-3.5 h-3.5"/>} onClick={()=>{setDetailOpen(false);setVacOpen(true);}}>Add</Button>
                </div>
                {selected.vaccinations?.length ? (
                  <div className="space-y-2">
                    {selected.vaccinations.map(v=>(
                      <div key={v._id} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl flex items-center gap-3">
                        <span className="text-xl">💉</span>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-[rgb(var(--c-text))]">{v.vaccine}</p>
                          <p className="text-[10px] text-[rgb(var(--c-muted))]">Date: {v.date} · Vet: {v.vet||'—'} · Batch: {v.batchNo||'—'}</p>
                          {v.nextDue && <p className="text-[10px] text-blue-600">Next due: {v.nextDue}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <EmptyState icon="💉" title="No vaccination records" action={()=>{setDetailOpen(false);setVacOpen(true);}} actionLabel="Add Vaccination"/>}
              </div>
            )}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button icon={<Stethoscope className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);setVetOpen(true);}}>Log Vet Visit</Button>
              <Button variant="secondary" icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);setSelected(selected);setForm({...selected});setEditOpen(true);}}>Edit</Button>
              <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Remove</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* VET MODAL */}
      <Modal isOpen={vetOpen} onClose={()=>setVetOpen(false)} title="Log Vet Visit" subtitle={`Animal: ${selected?.name||selected?.tagId}`} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Visit Type"><Select value={vetForm.type} onChange={e=>setVetForm(p=>({...p,type:e.target.value}))}>{['checkup','treatment','surgery','emergency','vaccination','pregnancy_check','other'].map(t=><option key={t} className="capitalize">{t}</option>)}</Select></FormField>
            <FormField label="Date" required><Input type="date" value={vetForm.date} onChange={e=>setVetForm(p=>({...p,date:e.target.value}))}/></FormField>
            <FormField label="Veterinarian"><Input value={vetForm.vet} onChange={e=>setVetForm(p=>({...p,vet:e.target.value}))} placeholder="Dr. Name or Clinic"/></FormField>
            <FormField label="Cost ($)"><Input type="number" value={vetForm.cost} onChange={e=>setVetForm(p=>({...p,cost:e.target.value}))} min="0" prefix="$"/></FormField>
          </div>
          <FormField label="Diagnosis / Findings"><Input value={vetForm.diagnosis} onChange={e=>setVetForm(p=>({...p,diagnosis:e.target.value}))} placeholder="e.g. Mild respiratory infection"/></FormField>
          <FormField label="Treatment Administered"><Input value={vetForm.treatment} onChange={e=>setVetForm(p=>({...p,treatment:e.target.value}))} placeholder="e.g. Oxytetracycline 1ml IM"/></FormField>
          <FormField label="Next Scheduled Visit"><Input type="date" value={vetForm.nextVisit} onChange={e=>setVetForm(p=>({...p,nextVisit:e.target.value}))}/></FormField>
          <FormField label="Notes"><Textarea value={vetForm.notes} onChange={e=>setVetForm(p=>({...p,notes:e.target.value}))} rows={2}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setVetOpen(false)}>Cancel</Button>
            <Button onClick={handleVet} loading={saving} icon={<Stethoscope className="w-4 h-4"/>}>Log Visit</Button>
          </div>
        </div>
      </Modal>

      {/* FEED MODAL */}
      <Modal isOpen={feedOpen} onClose={()=>setFeedOpen(false)} title="Log Feed Record" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Feed Type" required><Select value={feedForm.feedType} onChange={e=>setFeedForm(p=>({...p,feedType:e.target.value}))}>{FEED_TYPES.map(t=><option key={t} className="capitalize">{t.replace('_',' ')}</option>)}</Select></FormField>
            <FormField label="Date" required><Input type="date" value={feedForm.date} onChange={e=>setFeedForm(p=>({...p,date:e.target.value}))}/></FormField>
            <FormField label="Quantity"><Input type="number" value={feedForm.quantity} onChange={e=>setFeedForm(p=>({...p,quantity:e.target.value}))} min="0" step="0.1"/></FormField>
            <FormField label="Unit"><Select value={feedForm.unit} onChange={e=>setFeedForm(p=>({...p,unit:e.target.value}))}>{['kg','bags','litres','bales','tonnes'].map(u=><option key={u}>{u}</option>)}</Select></FormField>
            <FormField label="Cost ($)" className="col-span-2"><Input type="number" value={feedForm.cost} onChange={e=>setFeedForm(p=>({...p,cost:e.target.value}))} min="0" prefix="$"/></FormField>
          </div>
          <FormField label="Notes"><Textarea value={feedForm.notes} onChange={e=>setFeedForm(p=>({...p,notes:e.target.value}))} rows={2}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setFeedOpen(false)}>Cancel</Button>
            <Button onClick={handleFeed} loading={saving}>Log Feed</Button>
          </div>
        </div>
      </Modal>

      {/* VACCINATION MODAL */}
      <Modal isOpen={vacOpen} onClose={()=>setVacOpen(false)} title="Record Vaccination" subtitle={`Animal: ${selected?.name||selected?.tagId}`} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Vaccine" required><Select value={vacForm.vaccine} onChange={e=>setVacForm(p=>({...p,vaccine:e.target.value}))}>{VAC_TYPES.map(v=><option key={v}>{v}</option>)}</Select></FormField>
            <FormField label="Date" required><Input type="date" value={vacForm.date} onChange={e=>setVacForm(p=>({...p,date:e.target.value}))}/></FormField>
            <FormField label="Next Due Date"><Input type="date" value={vacForm.nextDue} onChange={e=>setVacForm(p=>({...p,nextDue:e.target.value}))}/></FormField>
            <FormField label="Batch Number"><Input value={vacForm.batchNo} onChange={e=>setVacForm(p=>({...p,batchNo:e.target.value}))} placeholder="e.g. BCH-2023-001"/></FormField>
            <FormField label="Veterinarian" className="col-span-2"><Input value={vacForm.vet} onChange={e=>setVacForm(p=>({...p,vet:e.target.value}))} placeholder="Dr. Name"/></FormField>
          </div>
          <FormField label="Notes"><Textarea value={vacForm.notes} onChange={e=>setVacForm(p=>({...p,notes:e.target.value}))} rows={2}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setVacOpen(false)}>Cancel</Button>
            <Button onClick={handleVac} loading={saving} icon={<CheckCircle className="w-4 h-4"/>}>Record Vaccination</Button>
          </div>
        </div>
      </Modal>

      {/* FEED ANALYTICS — v11 */}
      {tab === 'feed_analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Daily Feed Cost','$184/day','amber'],['Feed Conversion','3.2 kg/kg','green'],['Monthly Feed Bill','$5,520','blue'],['Feed Efficiency Score','76/100','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌽 Feed Composition by Species">
              <div className="space-y-4">
                {[
                  { species:'Cattle (18 head)', daily:42, roughage:60, concentrate:30, minerals:10, cost:124, fcr:4.2 },
                  { species:'Goats (24 head)', daily:28, roughage:70, concentrate:22, minerals:8, cost:38, fcr:3.8 },
                  { species:'Poultry (180 birds)', daily:18, roughage:0, concentrate:88, minerals:12, cost:22, fcr:1.9 },
                ].map(s => (
                  <div key={s.species} className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-extrabold text-sm">{s.species}</p>
                      <div className="flex gap-2">
                        <Badge color="amber" size="xs">${s.cost}/day</Badge>
                        <Badge color="blue" size="xs">FCR {s.fcr}</Badge>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-[10px]">
                      {[['Roughage/Forage',s.roughage,'bg-green-400'],['Concentrate',s.concentrate,'bg-amber-400'],['Minerals/Vitamins',s.minerals,'bg-purple-400']].map(([l,v,c]) => (
                        <div key={l}>
                          <div className="flex justify-between mb-0.5"><span>{l}</span><span className="font-bold">{v}%</span></div>
                          <div className="h-2 bg-[rgb(var(--c-border))] rounded-full overflow-hidden"><div className={`h-full ${c} rounded-full`} style={{ width:`${v}%` }}/></div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mt-2">Daily feed: {s.daily} kg total</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="📊 Feed Cost vs Weight Gain — Cattle">
                <ResponsiveContainer width="100%" height={180}>
                  <ComposedChart data={[
                    {month:'May',feedCost:3800,weightGain:142,fcr:3.9},{month:'Jun',feedCost:4100,weightGain:158,fcr:3.7},
                    {month:'Jul',feedCost:3900,weightGain:148,fcr:3.8},{month:'Aug',feedCost:4400,weightGain:172,fcr:3.6},
                    {month:'Sep',feedCost:4200,weightGain:164,fcr:3.5},{month:'Oct',feedCost:3720,weightGain:148,fcr:3.2},
                  ]}>
                    <XAxis dataKey="month" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <YAxis yAxisId="left" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v/1000}k`}/>
                    <YAxis yAxisId="right" orientation="right" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} unit="kg"/>
                    <Tooltip/>
                    <Legend iconSize={7} wrapperStyle={{fontSize:9}}/>
                    <Bar yAxisId="left" dataKey="feedCost" name="Feed Cost" fill="#f59e0b" fillOpacity={0.8} radius={[3,3,0,0]} barSize={14}/>
                    <Line yAxisId="right" type="monotone" dataKey="weightGain" name="Weight Gain" stroke="#22c55e" strokeWidth={2} dot={{r:3}}/>
                  </ComposedChart>
                </ResponsiveContainer>
              </DataCard>
              <DataCard title="🌿 Pasture & Forage Inventory">
                <div className="space-y-2">
                  {[
                    { feed:'Napier Grass (stored)', qty:'4.2 tonnes', days_supply:18, status:'good' },
                    { feed:'Maize Silage', qty:'2.8 tonnes', days_supply:12, status:'adequate' },
                    { feed:'Soybean Meal (50kg bags)', qty:'24 bags', days_supply:8, status:'reorder' },
                    { feed:'Mineral Blocks', qty:'12 units', days_supply:24, status:'good' },
                    { feed:'Poultry Grower Mash', qty:'8 bags', days_supply:6, status:'critical' },
                  ].map(f => (
                    <div key={f.feed} className={`flex items-center gap-3 p-2.5 rounded-xl border ${f.status === 'critical' ? 'border-red-200 bg-red-50/20' : f.status === 'reorder' ? 'border-amber-200 bg-amber-50/20' : 'border-[rgb(var(--c-border))]'}`}>
                      <div className={`w-2 h-2 rounded-full shrink-0 ${f.status === 'good' ? 'bg-green-500' : f.status === 'adequate' ? 'bg-blue-400' : f.status === 'reorder' ? 'bg-amber-400 animate-pulse' : 'bg-red-500 animate-pulse'}`}/>
                      <div className="flex-1">
                        <p className="text-xs font-semibold">{f.feed}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{f.qty} · {f.days_supply} days supply</p>
                      </div>
                      {(f.status === 'reorder' || f.status === 'critical') && <button onClick={() => toast.success(`Reorder placed: ${f.feed}`)} className="text-[9px] font-bold text-green-600 hover:underline">Reorder</button>}
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}

      {/* MARKET READY — v11 */}
      {tab === 'market_ready' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🥩 Market Readiness & Offtake Management" message="Track which animals are market-ready, negotiate offtake agreements, and plan sales logistics for maximum revenue." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Market Ready Now','8 animals','green'],['Ready in 30 days','14 animals','teal'],['Est. Revenue (30d)','$12,400','blue'],['Avg Slaughter Weight','380 kg','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📋 Market-Ready Animal List" headerRight={<Button size="xs" onClick={() => toast.success('Offtake order prepared')}>Create Offtake Order</Button>}>
              <div className="space-y-2">
                {[
                  { id:'CAT-014', species:'Cattle', breed:'Bunaji', sex:'M', weight:420, targetWeight:420, daysToMarket:0, price:148000, grade:'A', buyer:'Abuja Meat Co.' },
                  { id:'CAT-018', species:'Cattle', breed:'Friesian Cross', sex:'M', weight:398, targetWeight:400, daysToMarket:4, price:140000, grade:'A', buyer:'—' },
                  { id:'GTM-022', species:'Goat', breed:'West African Dwarf', sex:'M', weight:28, targetWeight:28, daysToMarket:0, price:35000, grade:'A+', buyer:'Emeka Butchery' },
                  { id:'CAT-021', species:'Cattle', breed:'Sokoto Gudali', sex:'F', weight:310, targetWeight:350, daysToMarket:18, price:122500, grade:'B+', buyer:'—' },
                  { id:'GTM-028', species:'Goat', breed:'Sahel', sex:'M', weight:32, targetWeight:32, daysToMarket:0, price:40000, grade:'A', buyer:'—' },
                  { id:'CAT-009', species:'Cattle', breed:'Bunaji', sex:'M', weight:440, targetWeight:420, daysToMarket:0, price:154000, grade:'A+', buyer:'FoodMart Ltd' },
                ].map(a => (
                  <div key={a.id} className={`flex items-center gap-3 p-3 rounded-xl border ${a.daysToMarket === 0 ? 'border-green-200 bg-green-50/20' : 'border-[rgb(var(--c-border))]'}`}>
                    <div className="text-center w-10 shrink-0">
                      <p className="text-[8px] font-mono text-[rgb(var(--c-muted))]">{a.id}</p>
                      <Badge color={a.grade.includes('A+') ? 'green' : a.grade.includes('A') ? 'teal' : 'blue'} size="xs">{a.grade}</Badge>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold">{a.species} · {a.breed} · {a.sex === 'M' ? '♂' : '♀'}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Weight: {a.weight}kg · Price: ₦{a.price.toLocaleString()}</p>
                      {a.buyer !== '—' && <p className="text-[9px] text-blue-600 font-bold">Buyer: {a.buyer}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      {a.daysToMarket === 0 
                        ? <Badge color="green" dot size="xs">Ready now</Badge>
                        : <span className="text-[9px] text-amber-600 font-bold">{a.daysToMarket}d left</span>}
                      <div className="mt-1">
                        <button onClick={() => toast.success(`Sale recorded for ${a.id}`)} className="text-[9px] text-green-600 font-bold hover:underline">Sell</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="🤝 Active Offtake Agreements">
                <div className="space-y-3">
                  {[
                    { buyer:'Abuja Meat Company Ltd', commitment:'4 cattle/month', price:'₦145,000/head', term:'6 months (Oct–Mar)', status:'active', paid:2, pending:2 },
                    { buyer:'FoodMart Superstores', commitment:'8 goats/month', price:'₦38,000/head', term:'3 months (Oct–Dec)', status:'active', paid:8, pending:0 },
                    { buyer:'Lagos Export Consortium', commitment:'2 cattle/month', price:'₦162,000/head', term:'12 months', status:'negotiating', paid:0, pending:2 },
                  ].map(o => (
                    <div key={o.buyer} className={`p-3.5 rounded-2xl border ${o.status === 'active' ? 'border-green-200 bg-green-50/10' : 'border-amber-200 bg-amber-50/10'}`}>
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-extrabold text-xs">{o.buyer}</p>
                        <Badge color={o.status === 'active' ? 'green' : 'amber'} size="xs">{o.status}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[9px]">
                        <div><span className="text-[rgb(var(--c-muted))]">Commitment: </span><span className="font-bold">{o.commitment}</span></div>
                        <div><span className="text-[rgb(var(--c-muted))]">Price: </span><span className="font-bold text-green-600">{o.price}</span></div>
                        <div><span className="text-[rgb(var(--c-muted))]">Term: </span><span className="font-bold">{o.term}</span></div>
                        <div><span className="text-[rgb(var(--c-muted))]">Delivered: </span><span className="font-bold text-blue-600">{o.paid} head</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="🏭 Abattoir & Slaughter Planning">
                <div className="space-y-3">
                  <AlertBanner type="info" title="NAFDAC Approved Abattoir" message="Scheduled booking at Abuja Municipal Abattoir. Vet certificate required 48h before." />
                  <div className="space-y-2">
                    {[
                      { date:'Oct 18, 2023', animals:'4 cattle (CAT-014, 018, 021, 009)', abattoir:'Abuja Municipal', vetCert:true, transport:'confirmed', status:'confirmed' },
                      { date:'Oct 25, 2023', animals:'8 goats (GTM-022, 028 + 6)', abattoir:'Garki Abattoir', vetCert:false, transport:'pending', status:'pending' },
                    ].map(s => (
                      <div key={s.date} className={`p-3 rounded-xl border ${s.status === 'confirmed' ? 'border-green-200' : 'border-amber-200'}`}>
                        <p className="font-extrabold text-xs mb-1">📅 {s.date}</p>
                        <p className="text-[10px] mb-1">{s.animals}</p>
                        <div className="flex flex-wrap gap-1.5 text-[9px]">
                          <Badge color="blue" size="xs">🏭 {s.abattoir}</Badge>
                          <Badge color={s.vetCert ? 'green' : 'red'} size="xs">🩺 Vet cert: {s.vetCert ? '✓' : 'pending'}</Badge>
                          <Badge color={s.transport === 'confirmed' ? 'green' : 'amber'} size="xs">🚚 Transport: {s.transport}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button size="sm" fullWidth onClick={() => toast.success('Abattoir booking opened')}>Book Abattoir Slot</Button>
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}


      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Add Animal" subtitle="Register new livestock" size="xl"><AnimalForm onSave={handleCreate} label="Add Animal"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Animal" subtitle={selected?.name||selected?.tagId} size="xl"><AnimalForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Remove Animal" message={`Remove "${selected?.name||selected?.tagId}" from herd?`} icon="🗑"/>
      {tab === 'genetics' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧬 Livestock Genetics & Breeding Programme" message="Track bloodlines, genetic traits, breeding decisions, and expected offspring performance to continuously improve your herd quality." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Breeding Stock','8 females, 1 bull','green'],['Active Pregnancies','3 cows','teal'],['Expected Births','Nov–Dec 2023','blue'],['Genetic Improvement','ADG +12% vs 2021','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🐄 Breeding Register">
              <div className="space-y-3">
                {[
                  {id:'COW-042',name:'Adaeze',breed:'Sokoto Gudali x Friesian F2',age:'4yr',weight:384,served:'Aug 18, 2023',bull:'BULL-001 (Improved Gudali)',exp_birth:'May 28, 2024',status:'confirmed_pregnant',eps_adg:0.92,eps_milk:4.2},
                  {id:'COW-038',name:'Amina',breed:'Sokoto Gudali Pure',age:'5yr',weight:368,served:'Jul 12, 2023',bull:'BULL-001',exp_birth:'Apr 22, 2024',status:'confirmed_pregnant',eps_adg:0.84,eps_milk:3.8},
                  {id:'COW-044',name:'Chidinma',breed:'Bunaji x Friesian F1',age:'3yr',weight:342,served:'Sep 5, 2023',bull:'BULL-001',exp_birth:'Jun 15, 2024',status:'confirmed_pregnant',eps_adg:0.98,eps_milk:4.8},
                  {id:'COW-040',name:'Ngozi',breed:'Sokoto Gudali Pure',age:'6yr',weight:392,served:null,bull:null,exp_birth:null,status:'open_cycling',eps_adg:0.82,eps_milk:3.6},
                ].map(cow => (
                  <div key={cow.id} className={`p-3.5 rounded-2xl border ${cow.status==='confirmed_pregnant'?'border-green-200 bg-green-50/10':'border-amber-200 bg-amber-50/10'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">🐄</span>
                        <div>
                          <p className="font-extrabold text-sm">{cow.name} <span className="text-[rgb(var(--c-muted))] font-normal text-xs">({cow.id})</span></p>
                          <p className="text-[9px] text-[rgb(var(--c-muted))]">{cow.breed} · Age {cow.age} · {cow.weight}kg</p>
                        </div>
                      </div>
                      <Badge color={cow.status==='confirmed_pregnant'?'green':'amber'} size="xs">{cow.status.replace(/_/g,' ')}</Badge>
                    </div>
                    {cow.served && (
                      <div className="grid grid-cols-3 gap-2 text-[9px]">
                        <div><p className="text-[rgb(var(--c-muted))]">Served</p><p className="font-semibold">{cow.served}</p></div>
                        <div><p className="text-[rgb(var(--c-muted))]">Expected birth</p><p className="font-bold text-green-600">{cow.exp_birth}</p></div>
                        <div><p className="text-[rgb(var(--c-muted))]">Est. calf ADG</p><p className="font-bold">{cow.eps_adg} kg/d</p></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📈 Genetic Performance Trends">
              <div className="space-y-3">
                <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl border">
                  <p className="font-bold text-xs mb-2">🎯 Breeding Goal Progress</p>
                  {[
                    {trait:'Average Daily Gain (kg/day)',current:0.92,target:1.10,baseline:0.82,pct:58},
                    {trait:'Milk Yield (L/day)',current:4.2,target:6.0,baseline:3.2,pct:56},
                    {trait:'Birth Weight (kg)',current:28.4,target:32.0,baseline:26.0,pct:40},
                    {trait:'Conception Rate (%)',current:82,target:92,baseline:74,pct:44},
                  ].map(g => (
                    <div key={g.trait} className="mb-3">
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="font-semibold">{g.trait}</span>
                        <span><span className="font-extrabold text-green-600">{g.current}</span> / {g.target} (baseline {g.baseline})</span>
                      </div>
                      <ProgressBar value={g.pct} max={100} color={g.pct>60?'green':'blue'} height="h-1.5"/>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl border">
                  <p className="font-bold text-xs mb-2">🐂 Sire Performance — BULL-001</p>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    {[['Breed','Improved Sokoto Gudali'],['EBV for ADG','+0.12 kg/day'],['EBV for Milk','+0.8 L/day'],['Daughters sired','6'],['Daughter avg ADG','0.94 kg/d'],['Fertility index','91/100']].map(([k,v]) => (
                      <div key={k}><p className="text-[rgb(var(--c-muted))]">{k}</p><p className="font-bold">{v}</p></div>
                    ))}
                  </div>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'health_protocol' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💉 Herd Health Protocol — Preventive Medicine Calendar" message="Evidence-based vaccination, deworming, and health monitoring schedule for your herd. Backed by NVMA guidelines for Nigeria." dismissible/>
          <DataCard title="💉 Annual Health Protocol Schedule">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Treatment','Frequency','Species','Last Done','Next Due','Cost/Head','Status','Notes'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    {treatment:'FMD Vaccine',freq:'Biannual',species:'Cattle',last:'Apr 2023',next:'Oct 2023',cost:'₦1,200',status:'due',note:'Order Afrivet vaccine'},
                    {treatment:'Brucellosis test',freq:'Annual',species:'Cattle',last:'Mar 2023',next:'Mar 2024',cost:'₦2,400',status:'ok',note:'Vet lab test required'},
                    {treatment:'Anthrax Vaccine',freq:'Annual',species:'Cattle + Goats',last:'May 2023',next:'May 2024',cost:'₦800',status:'ok',note:'Mandatory in Nasarawa'},
                    {treatment:'Internal parasite (Ivermectin)',freq:'Quarterly',species:'All livestock',last:'Jul 2023',next:'Oct 2023',cost:'₦640',status:'due',note:'Use Ivomec 1% injectable'},
                    {treatment:'External parasite dip',freq:'Monthly',species:'Cattle',last:'Sep 28',next:'Oct 28',cost:'₦180',status:'ok',note:'Amitraz dip bath'},
                    {treatment:'Vitamin ADE injection',freq:'Biannual',species:'All livestock',last:'Mar 2023',next:'Sep 2023',cost:'₦420',status:'overdue',note:'30 days overdue — arrange today'},
                    {treatment:'Contagious Bovine Pleuropneumonia',freq:'Annual',species:'Cattle',last:'Jun 2023',next:'Jun 2024',cost:'₦1,800',status:'ok',note:'CBPP high risk in region'},
                    {treatment:'PPR Vaccine (goats)',freq:'Annual',species:'Goats',last:'Aug 2023',next:'Aug 2024',cost:'₦480',status:'ok',note:'Compulsory for NAFDAC compliance'},
                  ].map(r => (
                    <tr key={r.treatment} className={`hover:bg-[rgb(var(--c-bg))] ${r.status==='overdue'?'bg-red-50/20':r.status==='due'?'bg-amber-50/10':''}`}>
                      <td className="px-2 py-2.5 font-bold">{r.treatment}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.freq}</td>
                      <td className="px-2 py-2.5">{r.species}</td>
                      <td className="px-2 py-2.5">{r.last}</td>
                      <td className={`px-2 py-2.5 font-bold ${r.status==='overdue'?'text-red-500':r.status==='due'?'text-amber-500':'text-green-600'}`}>{r.next}</td>
                      <td className="px-2 py-2.5">{r.cost}</td>
                      <td className="px-2 py-2.5"><Badge color={r.status==='ok'?'green':r.status==='due'?'amber':'red'} size="xs">{r.status}</Badge></td>
                      <td className="px-2 py-2.5 text-[9px] text-[rgb(var(--c-muted))]">{r.note}</td>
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

const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#14b8a6'];
const mockAnimals = [
  {_id:'a1',tagId:'TAG-001',name:'Bossie',species:'Cattle',breed:'Friesian',sex:'Female',dob:'2019-06-15',weight:480,healthStatus:'healthy',purpose:'dairy',paddock:'Paddock A',dam:'',sire:'',notes:'Top milk producer — avg 18L/day',purchaseDate:'2019-12-01',purchasePrice:1800,lastVetCheck:'2023-09-15',vetHistory:[{_id:'v1',type:'checkup',date:'2023-09-15',vet:'Dr. Adebayo',diagnosis:'Healthy',treatment:'Routine deworming',cost:120,nextVisit:'2024-03-15'}],vaccinations:[{_id:'vac1',vaccine:'FMD',date:'2023-08-01',nextDue:'2024-02-01',batchNo:'BCH-001',vet:'Dr. Adebayo'}],weightHistory:[{date:'2023-01',weight:460},{date:'2023-04',weight:470},{date:'2023-07',weight:475},{date:'2023-09',weight:480}],createdAt:'2019-12-01T10:00:00Z'},
  {_id:'a2',tagId:'TAG-002',name:'Rambo',species:'Cattle',breed:'Zebu',sex:'Male',dob:'2020-03-20',weight:380,healthStatus:'healthy',purpose:'breeding',paddock:'Paddock B',dam:'',sire:'',notes:'Breeding bull. Keep separate from heifers except during breeding season.',purchaseDate:'2020-08-10',purchasePrice:2200,lastVetCheck:'2023-08-20',vetHistory:[],vaccinations:[{_id:'vac2',vaccine:'FMD',date:'2023-08-01',nextDue:'2024-02-01',batchNo:'BCH-001',vet:'Dr. Adebayo'}],weightHistory:[],createdAt:'2020-08-10T10:00:00Z'},
  {_id:'a3',tagId:'TAG-010',name:'Nanny',species:'Goat',breed:'Boer',sex:'Female',dob:'2021-05-10',weight:48,healthStatus:'pregnant',purpose:'beef',paddock:'Goat Pen 1',dam:'',sire:'',notes:'Expected to kid in 3 weeks. First pregnancy.',purchaseDate:'2021-10-01',purchasePrice:280,lastVetCheck:'2023-10-02',vetHistory:[{_id:'v3',type:'pregnancy_check',date:'2023-10-02',vet:'Dr. Eze',diagnosis:'Healthy pregnancy',treatment:'Mineral supplement',cost:60,nextVisit:'2023-10-24'}],vaccinations:[],weightHistory:[],createdAt:'2021-10-01T10:00:00Z'},
  {_id:'a4',tagId:'TAG-020',name:'',species:'Poultry',breed:'Broiler',sex:'Female',dob:'2023-07-01',weight:2.8,healthStatus:'sick',purpose:'eggs',paddock:'Poultry House A',dam:'',sire:'',notes:'One bird showing respiratory symptoms. Isolated for observation.',purchaseDate:'2023-07-01',purchasePrice:4.5,lastVetCheck:'2023-10-05',vetHistory:[{_id:'v4',type:'treatment',date:'2023-10-05',vet:'',diagnosis:'Suspected Newcastle',treatment:'Vitamin C supplement, isolation',cost:15,nextVisit:'2023-10-10'}],vaccinations:[{_id:'vac4',vaccine:'Newcastle',date:'2023-08-15',nextDue:'2024-02-15',batchNo:'','vet':''}],weightHistory:[],createdAt:'2023-07-01T10:00:00Z'},
  {_id:'a5',tagId:'TAG-030',name:'Mama Pig',species:'Pig',breed:'Large White',sex:'Female',dob:'2021-09-15',weight:168,healthStatus:'healthy',purpose:'beef',paddock:'Pig Sty 1',dam:'',sire:'',notes:'3rd litter. Excellent mother.',purchaseDate:'2022-01-15',purchasePrice:350,lastVetCheck:'2023-09-01',vetHistory:[],vaccinations:[{_id:'vac5',vaccine:'FMD',date:'2023-07-01',nextDue:'2024-01-01',batchNo:'BCH-003',vet:'Dr. Adebayo'}],weightHistory:[],createdAt:'2022-01-15T10:00:00Z'},
  {_id:'a6',tagId:'TAG-011',name:'Billy',species:'Goat',breed:'West African Dwarf',sex:'Male',dob:'2021-08-20',weight:35,healthStatus:'recovering',purpose:'beef',paddock:'Goat Pen 2',dam:'',sire:'',notes:'Recovering from hoof infection. Antibiotics course day 4 of 7.',purchaseDate:'2021-11-01',purchasePrice:180,lastVetCheck:'2023-10-04',vetHistory:[{_id:'v5',type:'treatment',date:'2023-10-04',vet:'Dr. Eze',diagnosis:'Foot rot',treatment:'Penicillin 5ml IM daily x7',cost:80,nextVisit:'2023-10-11'}],vaccinations:[],weightHistory:[],createdAt:'2021-11-01T10:00:00Z'},
];
const mockFeedLogs = Array.from({length:15},(_,i)=>({_id:`f${i}`,date:new Date(Date.now()-i*2*86400000).toISOString().split('T')[0],feedType:FEED_TYPES[i%FEED_TYPES.length],quantity:50+Math.round(Math.random()*100),unit:'kg',cost:15+Math.round(Math.random()*40),notes:''}));
const mockFeedTrend = Array.from({length:14},(_,i)=>({date:new Date(Date.now()-(13-i)*86400000).toISOString().split('T')[0],cost:40+Math.round(Math.sin(i/3)*15)+Math.round(Math.random()*10)}));
