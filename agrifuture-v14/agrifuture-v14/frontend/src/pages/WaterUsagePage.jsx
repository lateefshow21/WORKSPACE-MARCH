import { useState, useMemo } from 'react';
import { Plus, Droplets, TrendingUp, TrendingDown, AlertTriangle, Download, RefreshCw, Settings, Calendar, CloudRain, Zap, Eye, Edit, Trash2, Activity, BarChart2 } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ComposedChart, Line, LineChart, PieChart, Pie, Cell, Legend, ReferenceLine } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, Toggle, AlertBanner, EmptyState, Timeline, NumberInput, FilterBar, SearchInput } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const FIELDS = ['Field X','Field M','Field E','Field Z','Field K','Field A'];
const SOURCES = ['borehole','river','rainwater','municipal','dam','recycled','canal'];
const IRRIG_METHODS = ['drip','sprinkler','flood','furrow','sub-surface-drip','manual'];
const SCHEDULE_STATUS = ['active','paused','completed','scheduled'];

const DEFAULT_LOG = { fieldName:'', source:'borehole', volume:'', irrigMethod:'drip', date:new Date().toISOString().split('T')[0], startTime:'', duration:'', cost:'', notes:'', weather:'' };
const DEFAULT_SCHEDULE = { fieldName:'', method:'drip', targetVolume:'', frequency:'daily', startDate:'', endDate:'', startTime:'06:00', duration:'', autoStop:true, notes:'' };

export default function WaterUsagePage() {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [logOpen, setLogOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [editLogOpen, setEditLogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [logs, setLogs] = useState(mockLogs);
  const [schedules, setSchedules] = useState(mockSchedules);
  const [selected, setSelected] = useState(null);
  const [log, setLog] = useState(DEFAULT_LOG);
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE);
  const [alertForm, setAlertForm] = useState({ fieldName:'', threshold:'', type:'over', notify:'sms' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [filterField, setFilterField] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState('7d');

  const setL = (k,v) => setLog(p=>({...p,[k]:v}));
  const setSch = (k,v) => setSchedule(p=>({...p,[k]:v}));

  const filtered = useMemo(() => logs.filter(l => {
    if (search && !l.fieldName.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterField && l.fieldName !== filterField) return false;
    if (filterSource && l.source !== filterSource) return false;
    return true;
  }), [logs, filterField, filterSource, search]);

  const stats = useMemo(() => ({
    totalToday: logs.filter(l=>l.date===new Date().toISOString().split('T')[0]).reduce((s,l)=>s+(l.volume||0),0),
    totalWeek: logs.slice(0,20).reduce((s,l)=>s+(l.volume||0),0),
    totalMonth: logs.reduce((s,l)=>s+(l.volume||0),0),
    avgDaily: Math.round(logs.reduce((s,l)=>s+(l.volume||0),0) / Math.max(new Set(logs.map(l=>l.date)).size,1)),
    totalCost: logs.reduce((s,l)=>s+(l.cost||0),0),
    activeSchedules: schedules.filter(s=>s.status==='active').length,
    overBudgetFields: FIELDS.filter(f=>logs.filter(l=>l.fieldName===f).reduce((s,l)=>s+l.volume,0)>5000).length,
  }), [logs, schedules]);

  const handleLogCreate = async () => {
    if (!log.fieldName || !log.volume) return toast.error('Field and volume are required.');
    setSaving(true);
    try {
      const entry = { ...log, _id:String(Date.now()), volume:parseFloat(log.volume), cost:parseFloat(log.cost)||0, createdAt:new Date().toISOString() };
      setLogs(p=>[entry,...p]);
      setLogOpen(false); setLog(DEFAULT_LOG);
      toast.success('Water usage logged!');
    } finally { setSaving(false); }
  };

  const handleLogEdit = async () => {
    setSaving(true);
    try {
      setLogs(p=>p.map(l=>l._id===selected._id?{...l,...log,volume:parseFloat(log.volume),cost:parseFloat(log.cost)||0}:l));
      setEditLogOpen(false);
      toast.success('Log updated.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setLogs(p=>p.filter(l=>l._id!==selected._id));
      setDeleteOpen(false);
      toast.success('Log deleted.');
    } finally { setDeleting(false); }
  };

  const handleScheduleCreate = async () => {
    if (!schedule.fieldName || !schedule.targetVolume) return toast.error('Field and target volume required.');
    setSaving(true);
    try {
      const sch = { ...schedule, _id:String(Date.now()), status:'active', lastRun:null, nextRun:schedule.startDate, targetVolume:parseFloat(schedule.targetVolume), createdAt:new Date().toISOString() };
      setSchedules(p=>[sch,...p]);
      setScheduleOpen(false); setSchedule(DEFAULT_SCHEDULE);
      toast.success('Irrigation schedule created!');
    } finally { setSaving(false); }
  };

  const toggleSchedule = (id) => {
    setSchedules(p=>p.map(s=>s._id===id?{...s,status:s.status==='active'?'paused':'active'}:s));
    toast.success('Schedule updated.');
  };

  const CT = ({active,payload,label}) => { if(!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {typeof p.value==='number'?p.value.toLocaleString():p.value}</p>)}</div>; };
  const COLORS = ['#3b82f6','#22c55e','#f59e0b','#ef4444','#8b5cf6','#ec4899'];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Water Usage Management" subtitle="Track irrigation, manage schedules, monitor efficiency & control costs"
        actions={<>
          <div className="flex gap-1 bg-[rgb(var(--c-bg))] p-0.5 rounded-xl border border-[rgb(var(--c-border))]">
            {['7d','30d','90d'].map(p=>(
              <button key={p} onClick={()=>setPeriod(p)} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition ${period===p?'bg-[rgb(var(--c-surface))] shadow-sm text-[rgb(var(--c-text))]':'text-[rgb(var(--c-muted))]'}`}>{p}</button>
            ))}
          </div>
          <Button variant="secondary" size="sm" icon={<Calendar className="w-4 h-4"/>} onClick={()=>setScheduleOpen(true)}>Schedule</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>setLogOpen(true)}>Log Usage</Button>
        </>}
      />

      {stats.overBudgetFields > 0 && <div className="mb-4"><AlertBanner type="warning" title={`${stats.overBudgetFields} field${stats.overBudgetFields>1?'s':''} over water budget`} message="Check daily usage targets and adjust irrigation schedules." dismissible /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Today (L)" value={stats.totalToday.toLocaleString()} color="blue" icon={<Droplets className="w-5 h-5"/>}/>
        <StatCard label="This Week (L)" value={stats.totalWeek.toLocaleString()} color="teal" change={12} changeType="up"/>
        <StatCard label="This Month (L)" value={stats.totalMonth.toLocaleString()} color="blue"/>
        <StatCard label="Daily Average" value={`${stats.avgDaily.toLocaleString()} L`} color="purple"/>
        <StatCard label="Total Cost" value={`$${stats.totalCost.toFixed(0)}`} color="amber" subtitle="this month"/>
        <StatCard label="Active Schedules" value={stats.activeSchedules} color="green"/>
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'overview',label:'Overview'},{value:'logs',label:'Usage Logs',count:logs.length},{value:'schedules',label:'Schedules',count:schedules.length},{value:'efficiency',label:'Efficiency'},{value:'irrigation',label:'💧 Irrigation Planner'},{value:'budget',label:'📊 Water Budget'},{value:'rainwater',label:'🌧️ Rainwater'},{value:'quality',label:'💧 Quality'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {tab === 'overview' && (
        <div className="space-y-5">
          <DataCard title="Daily Water Usage (L) — Last 30 Days">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={mockDailyUsage}>
                <defs><linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="date" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>v.slice(5)}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(1)}k`}/>
                <Tooltip content={<CT/>}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <ReferenceLine y={5000} stroke="#ef4444" strokeDasharray="3 3" label={{value:'Target',position:'right',fontSize:9,fill:'#ef4444'}}/>
                <Area type="monotone" dataKey="volume" name="Usage (L)" stroke="#3b82f6" fill="url(#gWater)" strokeWidth={2.5}/>
                <Line type="monotone" dataKey="rainfall" name="Rainfall (mm)" stroke="#22c55e" strokeWidth={1.5} dot={false} strokeDasharray="4 2"/>
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="Usage by Field">
              <div className="space-y-3">
                {FIELDS.map((f,i)=>{
                  const vol = logs.filter(l=>l.fieldName===f).reduce((s,l)=>s+(l.volume||0),0);
                  const maxVol = Math.max(...FIELDS.map(ff=>logs.filter(l=>l.fieldName===ff).reduce((s,l)=>s+(l.volume||0),0)),1);
                  return vol > 0 ? (
                    <div key={f}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="font-semibold text-[rgb(var(--c-text))]">{f}</span>
                        <span className="font-bold text-blue-600">{vol.toLocaleString()} L</span>
                      </div>
                      <ProgressBar value={vol} max={maxVol} color="blue" height="h-2"/>
                    </div>
                  ) : null;
                })}
              </div>
            </DataCard>
            <DataCard title="Source Distribution">
              <div className="flex items-center gap-4">
                <PieChart width={100} height={100}>
                  <Pie data={SOURCES.map((s,i)=>({name:s,value:logs.filter(l=>l.source===s).reduce((a,l)=>a+(l.volume||0),0)})).filter(d=>d.value>0)} cx={45} cy={45} innerRadius={28} outerRadius={45} dataKey="value" strokeWidth={0} paddingAngle={2}>
                    {SOURCES.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1.5">
                  {SOURCES.map((s,i)=>{ const v=logs.filter(l=>l.source===s).reduce((a,l)=>a+(l.volume||0),0); if(!v) return null; return (
                    <div key={s} className="flex items-center gap-1.5 text-xs"><span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:COLORS[i%COLORS.length]}}/><span className="flex-1 capitalize text-[rgb(var(--c-text))]">{s}</span><span className="font-bold text-[rgb(var(--c-muted))]">{(v/1000).toFixed(1)}kL</span></div>
                  );})}
                </div>
              </div>
            </DataCard>
            <DataCard title="Cost Analysis">
              <div className="space-y-3">
                {[['Borehole Pumping','$0.012/L',logs.filter(l=>l.source==='borehole').reduce((s,l)=>s+(l.cost||0),0)],['Municipal Water','$0.025/L',logs.filter(l=>l.source==='municipal').reduce((s,l)=>s+(l.cost||0),0)],['River Abstraction','$0.005/L',logs.filter(l=>l.source==='river').reduce((s,l)=>s+(l.cost||0),0)]].map(([src,rate,cost])=>(
                  <div key={src} className="flex items-center justify-between p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div><p className="text-xs font-bold text-[rgb(var(--c-text))]">{src}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Rate: {rate}</p></div>
                    <p className="text-sm font-extrabold text-amber-600">${cost.toFixed(2)}</p>
                  </div>
                ))}
                <div className="border-t border-[rgb(var(--c-border))] pt-3 flex justify-between text-sm font-extrabold"><span className="text-[rgb(var(--c-text))]">Total</span><span className="text-amber-600">${stats.totalCost.toFixed(2)}</span></div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'logs' && (<>
        <FilterBar filters={[search,filterField,filterSource]} onClear={()=>{setSearch('');setFilterField('');setFilterSource('');}} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search logs..." className="flex-1 min-w-44"/>
          <Select value={filterField} onChange={e=>setFilterField(e.target.value)} className="w-32"><option value="">All Fields</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select>
          <Select value={filterSource} onChange={e=>setFilterSource(e.target.value)} className="w-32"><option value="">All Sources</option>{SOURCES.map(s=><option key={s} className="capitalize">{s}</option>)}</Select>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={()=>toast.success('Exported!')}>Export CSV</Button>
        </FilterBar>
        <div className="mt-4 space-y-2">
          {filtered.slice(0,20).map(l=>(
            <div key={l._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4 flex items-center gap-4 hover:shadow-sm transition">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center shrink-0 text-blue-600"><Droplets className="w-5 h-5"/></div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-bold text-sm text-[rgb(var(--c-text))]">{l.fieldName}</p>
                  <Badge color="blue" size="xs">{l.irrigMethod}</Badge>
                  <Badge color="teal" size="xs" className="capitalize">{l.source}</Badge>
                </div>
                <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))]">
                  <span>📅 {l.date}</span>
                  {l.startTime && <span>⏰ {l.startTime}</span>}
                  {l.duration && <span>⏱ {l.duration}h</span>}
                  {l.notes && <span className="truncate max-w-40">💬 {l.notes}</span>}
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xl font-extrabold text-blue-600">{(l.volume/1000).toFixed(2)} kL</p>
                {l.cost > 0 && <p className="text-xs text-amber-600 font-semibold">${l.cost.toFixed(2)}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={()=>{setSelected(l);setLog({fieldName:l.fieldName,source:l.source,volume:String(l.volume),irrigMethod:l.irrigMethod,date:l.date,startTime:l.startTime||'',duration:l.duration||'',cost:String(l.cost||0),notes:l.notes||'',weather:l.weather||''});setEditLogOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Edit className="w-3.5 h-3.5"/></button>
                <button onClick={()=>{setSelected(l);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <EmptyState icon="💧" title="No usage logs found" message="Log your irrigation sessions to track water usage." action={()=>setLogOpen(true)} actionLabel="Log Usage"/>}
        </div>
      </>)}

      {tab === 'schedules' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm font-bold text-[rgb(var(--c-text))]">{schedules.length} irrigation schedules</p>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={()=>setScheduleOpen(true)}>New Schedule</Button>
          </div>
          {schedules.map(s=>(
            <div key={s._id} className={`bg-[rgb(var(--c-surface))] border-2 rounded-2xl p-5 transition ${s.status==='active'?'border-blue-300':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-[rgb(var(--c-text))]">{s.fieldName}</p>
                    <Badge color={s.status==='active'?'blue':s.status==='paused'?'amber':'gray'} dot size="xs">{s.status}</Badge>
                    <Badge color="teal" size="xs">{s.method}</Badge>
                  </div>
                  <div className="flex gap-3 text-xs text-[rgb(var(--c-muted))]">
                    <span>🕐 {s.startTime} · {s.duration}h</span>
                    <span>🔁 {s.frequency}</span>
                    <span>💧 {s.targetVolume} L/session</span>
                  </div>
                  {s.nextRun && <p className="text-xs text-blue-600 font-semibold mt-1">Next run: {s.nextRun}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <Toggle checked={s.status==='active'} onChange={()=>toggleSchedule(s._id)} label={s.status==='active'?'Active':'Paused'} />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                {[['Period',`${s.startDate} → ${s.endDate||'Ongoing'}`],['Target',`${s.targetVolume} L`],['Auto-stop',s.autoStop?'Yes':'No'],['Next run',s.nextRun||'—']].map(([l,v])=>(
                  <div key={l} className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="text-[rgb(var(--c-muted))] text-[10px] mb-0.5">{l}</p><p className="font-bold text-[rgb(var(--c-text))]">{v}</p></div>
                ))}
              </div>
            </div>
          ))}
          {schedules.length === 0 && <EmptyState icon="📅" title="No schedules yet" message="Automate your irrigation with scheduled runs." action={()=>setScheduleOpen(true)} actionLabel="Create Schedule"/>}
        </div>
      )}

      {tab === 'efficiency' && (
        <div className="space-y-5">
          <DataCard title="Water Use Efficiency by Field (L/ha)">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={mockEfficiencyData} barSize={36}>
                <XAxis dataKey="field" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip content={<CT/>}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <ReferenceLine y={800} stroke="#22c55e" strokeDasharray="3 3" label={{value:'Target',position:'insideTopRight',fontSize:9,fill:'#22c55e'}}/>
                <Bar dataKey="wue" name="L/ha" radius={[6,6,0,0]}>
                  {mockEfficiencyData.map((d,i)=><rect key={i} fill={d.wue<=800?'#22c55e':d.wue<=1200?'#f59e0b':'#ef4444'}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Evapotranspiration vs Rainfall" subtitle="Irrigation requirement analysis">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={mockETData} barSize={18}>
                  <XAxis dataKey="month" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}mm`}/>
                  <Tooltip content={<CT/>}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Bar dataKey="et" name="ET (mm)" fill="#ef4444" radius={[3,3,0,0]} barSize={12}/>
                  <Bar dataKey="rainfall" name="Rainfall (mm)" fill="#3b82f6" radius={[3,3,0,0]} barSize={12}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Irrigation Method Efficiency">
              <div className="space-y-3 pt-2">
                {[['Drip Irrigation',92,'#22c55e'],['Sprinkler',78,'#3b82f6'],['Sub-surface Drip',95,'#14b8a6'],['Furrow Irrigation',55,'#f59e0b'],['Flood Irrigation',38,'#ef4444'],['Manual',65,'#8b5cf6']].map(([method,eff,color])=>(
                  <div key={method}>
                    <div className="flex justify-between text-xs mb-1"><span className="font-semibold text-[rgb(var(--c-text))]">{method}</span><span className="font-extrabold" style={{color}}>{eff}%</span></div>
                    <ProgressBar value={eff} max={100} height="h-2" color={eff>=85?'teal':eff>=70?'green':eff>=50?'amber':'red'}/>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
          <DataCard title="💡 Water Saving Recommendations">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {[{icon:'💧',title:'Switch Field M to Drip',saving:'35%',current:'Sprinkler',projected:'620 L/day saved',effort:'Medium'},{icon:'⏰',title:'Irrigate at 5am–7am',saving:'18%',current:'10am sessions',projected:'reduces evaporation',effort:'Low'},{icon:'🌧',title:'Integrate Rainfall Sensor',saving:'22%',current:'Fixed schedule',projected:'auto-pause on rain',effort:'Medium'},{icon:'📊',title:'Soil Moisture-Based Trigger',saving:'28%',current:'Time-based',projected:'only water when needed',effort:'High'}].map(r=>(
                <div key={r.title} className="p-4 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))] flex gap-3">
                  <span className="text-2xl shrink-0">{r.icon}</span>
                  <div>
                    <div className="flex items-center gap-2 mb-1"><p className="text-sm font-bold text-[rgb(var(--c-text))]">{r.title}</p><Badge color="green" size="xs">Save {r.saving}</Badge></div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{r.projected}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">Effort: {r.effort}</p>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* IRRIGATION PLANNER */}
      {tab === 'irrigation' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="AI-Powered Irrigation Scheduling" message="Smart irrigation timing based on soil moisture sensors, ET rates, crop stage, and 7-day weather forecast." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📅 This Week's Irrigation Plan">
              <div className="space-y-3">
                {[
                  {day:'Monday',field:'Field X',crop:'Rice',method:'Drip',volume:'2,400 L',duration:'3.2h',stage:'Tillering',priority:'high',done:true},
                  {day:'Tuesday',field:'Field Z',crop:'Tomato',method:'Drip',volume:'1,800 L',duration:'2.4h',stage:'Flowering',priority:'high',done:true},
                  {day:'Wednesday',field:'Field M',crop:'Maize',method:'Sprinkler',volume:'3,200 L',duration:'2.8h',stage:'Vegetative',priority:'medium',done:false},
                  {day:'Thursday',field:'Field K',crop:'Chilli',method:'Drip',volume:'1,200 L',duration:'1.6h',stage:'Fruiting',priority:'high',done:false},
                  {day:'Friday',field:'Field X',crop:'Rice',method:'Flood',volume:'8,000 L',duration:'4.0h',stage:'Panicle Init.',priority:'critical',done:false},
                  {day:'Saturday',field:'Field E',crop:'Cassava',method:'Drip',volume:'2,000 L',duration:'2.2h',stage:'Bulking',priority:'low',done:false},
                ].map(s=>(
                  <div key={s.day} className={`flex items-center gap-3 p-3 rounded-xl border transition ${s.done?'border-green-200 bg-green-50/50 dark:bg-green-900/10 opacity-70':s.priority==='critical'?'border-red-200 bg-red-50 dark:bg-red-900/10':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                    <div className="w-12 text-[10px] font-extrabold text-[rgb(var(--c-muted))] shrink-0">{s.day.slice(0,3)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <p className="text-xs font-extrabold text-[rgb(var(--c-text))]">{s.field}</p>
                        <Badge color={s.priority==='critical'?'red':s.priority==='high'?'orange':s.priority==='medium'?'amber':'gray'} size="xs">{s.priority}</Badge>
                        {s.done&&<span className="text-[9px] text-green-600 font-bold">✓ Done</span>}
                      </div>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.crop} · {s.stage} · {s.method}</p>
                    </div>
                    <div className="text-right text-[10px]">
                      <p className="font-bold text-blue-600">{s.volume}</p>
                      <p className="text-[rgb(var(--c-muted))]">{s.duration}</p>
                    </div>
                    {!s.done&&<button onClick={()=>toast.success(`${s.field} irrigation started!`)} className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition"><Droplets className="w-4 h-4"/></button>}
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🌱 Crop Water Requirements">
              <div className="space-y-4">
                <p className="text-xs text-[rgb(var(--c-muted))]">Based on crop growth stage and current ET₀ = <strong>5.2 mm/day</strong></p>
                {[
                  {crop:'Rice (Field X)',stage:'Tillering',etc:7.8,rainfall:1.2,deficit:6.6,applied:6.8,status:'adequate'},
                  {crop:'Tomato (Field Z)',stage:'Flowering',etc:5.2,rainfall:1.2,deficit:4.0,applied:5.1,status:'adequate'},
                  {crop:'Maize (Field M)',stage:'Vegetative',etc:4.8,rainfall:1.2,deficit:3.6,applied:2.8,status:'deficit'},
                  {crop:'Chilli (Field K)',stage:'Fruiting',etc:4.2,rainfall:1.2,deficit:3.0,applied:3.2,status:'adequate'},
                  {crop:'Cassava (Field E)',stage:'Bulking',etc:3.5,rainfall:1.2,deficit:2.3,applied:1.8,status:'deficit'},
                ].map(c=>(
                  <div key={c.crop} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[rgb(var(--c-text))]">{c.crop}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[rgb(var(--c-muted))]">{c.applied}/{c.deficit} mm</span>
                        <Badge color={c.status==='adequate'?'green':'red'} size="xs">{c.status}</Badge>
                      </div>
                    </div>
                    <ProgressBar value={c.applied} max={c.deficit} color={c.status==='adequate'?'blue':'red'} height="h-2"/>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">Stage: {c.stage} · ETc: {c.etc}mm · Rain: {c.rainfall}mm</p>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* WATER BUDGET */}
      {tab === 'budget' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Season Budget','240,000 L','blue'],['Used So Far','148,200 L','green'],['Remaining','91,800 L','teal'],['% Consumed','61.7%','amber']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Budget vs Actual — Monthly">
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={[
                  {month:'Jul',budget:38000,actual:34200},{month:'Aug',budget:42000,actual:45800},
                  {month:'Sep',budget:38000,actual:36400},{month:'Oct',budget:35000,actual:32000,forecast:true},
                  {month:'Nov',budget:32000,actual:null,projected:28000},{month:'Dec',budget:28000,actual:null,projected:24000},
                ]}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}K`}/>
                  <Tooltip content={({active,payload,label})=>active&&payload?.length?<div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: <strong>{p.value?.toLocaleString()} L</strong></p>)}</div>:null}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Bar dataKey="budget" name="Budget" fill="#3b82f6" fillOpacity={0.5} radius={[3,3,0,0]} barSize={14}/>
                  <Bar dataKey="actual" name="Actual" fill="#22c55e" fillOpacity={0.8} radius={[3,3,0,0]} barSize={14}/>
                  <Line type="monotone" dataKey="projected" name="Projected" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 3" dot={false}/>
                </ComposedChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Water Cost Analysis">
              <div className="space-y-3">
                {[
                  {source:'Borehole',usage:82000,cost:0.02,unit:'₦/L',total:'₦1,640',pct:55},
                  {source:'Drip System',usage:48200,cost:0.015,unit:'₦/L',total:'₦723',pct:32},
                  {source:'Rain Harvest',usage:18000,cost:0.001,unit:'₦/L',total:'₦18',pct:12},
                ].map(s=>(
                  <div key={s.source} className="flex items-center gap-3">
                    <p className="text-xs font-semibold text-[rgb(var(--c-text))] w-28 truncate">{s.source}</p>
                    <div className="flex-1"><ProgressBar value={s.pct} max={100} color="blue" height="h-2"/></div>
                    <p className="text-xs font-extrabold text-[rgb(var(--c-text))] w-12 text-right">{s.total}</p>
                  </div>
                ))}
                <div className="pt-2 border-t border-[rgb(var(--c-border))]">
                  <div className="flex justify-between text-xs">
                    <span className="text-[rgb(var(--c-muted))]">Season Total Water Cost</span>
                    <span className="font-extrabold text-[rgb(var(--c-text))]">₦2,381</span>
                  </div>
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-[rgb(var(--c-muted))]">Cost per Hectare</span>
                    <span className="font-extrabold text-green-600">₦108/ha</span>
                  </div>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}
      <Modal isOpen={logOpen||editLogOpen} onClose={()=>{setLogOpen(false);setEditLogOpen(false);}} title={editLogOpen?'Edit Usage Log':'Log Water Usage'} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Field" required><Select value={log.fieldName} onChange={e=>setL('fieldName',e.target.value)}><option value="">Select field</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
            <FormField label="Water Source"><Select value={log.source} onChange={e=>setL('source',e.target.value)}>{SOURCES.map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
            <FormField label="Volume (litres)" required><Input type="number" value={log.volume} onChange={e=>setL('volume',e.target.value)} min="0" suffix="L" placeholder="e.g. 2500"/></FormField>
            <FormField label="Irrigation Method"><Select value={log.irrigMethod} onChange={e=>setL('irrigMethod',e.target.value)}>{IRRIG_METHODS.map(m=><option key={m}>{m}</option>)}</Select></FormField>
            <FormField label="Date" required><Input type="date" value={log.date} onChange={e=>setL('date',e.target.value)}/></FormField>
            <FormField label="Start Time"><Input type="time" value={log.startTime} onChange={e=>setL('startTime',e.target.value)}/></FormField>
            <FormField label="Duration (hours)"><Input type="number" value={log.duration} onChange={e=>setL('duration',e.target.value)} min="0" step="0.5" suffix="hrs"/></FormField>
            <FormField label="Cost ($)" hint="Total pumping/water cost"><Input type="number" value={log.cost} onChange={e=>setL('cost',e.target.value)} min="0" step="0.01" prefix="$"/></FormField>
          </div>
          <FormField label="Weather Conditions"><Input value={log.weather} onChange={e=>setL('weather',e.target.value)} placeholder="e.g. Sunny, 28°C, no wind"/></FormField>
          <FormField label="Notes"><Textarea value={log.notes} onChange={e=>setL('notes',e.target.value)} rows={2} maxLength={300} placeholder="Observations, issues, equipment used..."/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>{setLogOpen(false);setEditLogOpen(false);}}>Cancel</Button>
            <Button onClick={editLogOpen?handleLogEdit:handleLogCreate} loading={saving} icon={<Droplets className="w-4 h-4"/>}>{editLogOpen?'Save Changes':'Log Usage'}</Button>
          </div>
        </div>
      </Modal>

      {/* SCHEDULE MODAL */}
      <Modal isOpen={scheduleOpen} onClose={()=>setScheduleOpen(false)} title="Create Irrigation Schedule" subtitle="Automate irrigation runs" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Field" required><Select value={schedule.fieldName} onChange={e=>setSch('fieldName',e.target.value)}><option value="">Select field</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
            <FormField label="Method"><Select value={schedule.method} onChange={e=>setSch('method',e.target.value)}>{IRRIG_METHODS.map(m=><option key={m}>{m}</option>)}</Select></FormField>
            <FormField label="Target Volume (L/session)" required><Input type="number" value={schedule.targetVolume} onChange={e=>setSch('targetVolume',e.target.value)} min="0" suffix="L"/></FormField>
            <FormField label="Frequency"><Select value={schedule.frequency} onChange={e=>setSch('frequency',e.target.value)}>{['daily','every-2-days','every-3-days','twice-weekly','weekly'].map(f=><option key={f}>{f}</option>)}</Select></FormField>
            <FormField label="Start Date"><Input type="date" value={schedule.startDate} onChange={e=>setSch('startDate',e.target.value)}/></FormField>
            <FormField label="End Date" hint="Leave empty for ongoing"><Input type="date" value={schedule.endDate} onChange={e=>setSch('endDate',e.target.value)}/></FormField>
            <FormField label="Start Time"><Input type="time" value={schedule.startTime} onChange={e=>setSch('startTime',e.target.value)}/></FormField>
            <FormField label="Duration (hours)"><Input type="number" value={schedule.duration} onChange={e=>setSch('duration',e.target.value)} min="0" step="0.5" suffix="hrs"/></FormField>
          </div>
          <div className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
            <div><p className="text-sm font-bold text-[rgb(var(--c-text))]">🌧 Auto-pause on Rain</p><p className="text-xs text-[rgb(var(--c-muted))]">Automatically skip session if rainfall {'>'} 5mm</p></div>
            <Toggle checked={schedule.autoStop} onChange={v=>setSch('autoStop',v)}/>
          </div>
          <FormField label="Notes"><Textarea value={schedule.notes} onChange={e=>setSch('notes',e.target.value)} rows={2} maxLength={200}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setScheduleOpen(false)}>Cancel</Button>
            <Button onClick={handleScheduleCreate} loading={saving} icon={<Calendar className="w-4 h-4"/>}>Create Schedule</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Delete Log" message="Delete this water usage log entry?" icon="🗑"/>
      {tab === 'drought' && (
        <div className="space-y-5">
          <AlertBanner type="warning" title="🌵 Drought Response Protocol — Level 2 Active" message="Field E and Field M are under drought stress. Mandatory water rationing in effect. Drip irrigation priority allocated to high-value crops." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Drought Severity','Level 2 / 4','amber'],['Affected Fields','2 of 6','red'],['Water Reserve','84,000L (8 days)','blue'],['Rationing Savings','38% reduction','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📋 Drought Response Action Plan">
              <div className="space-y-2">
                {[
                  { step:'1. Prioritize drip for high-value crops', field:'Field K (Chilli), Field Z (Cabbage)', status:'active', saving:'2,400L/day' },
                  { step:'2. Apply mulch to reduce evapotranspiration', field:'Field M, Field E', status:'pending', saving:'800L/day est.' },
                  { step:'3. Suspend irrigation — Field A (fallow)', field:'Field A', status:'done', saving:'1,200L/day' },
                  { step:'4. Pump emergency water from river borehole', field:'All fields', status:'done', saving:'8,000L stored' },
                  { step:'5. Apply kaolin clay spray to reduce heat stress', field:'Field K (Chilli)', status:'pending', saving:'Reduces stress ↓ 15%' },
                  { step:'6. Harvest Field Z cabbage early (80% ready)', field:'Field Z', status:'considering', saving:'Prevents total loss' },
                ].map(s => (
                  <div key={s.step} className={`flex items-center gap-3 p-2.5 rounded-xl border ${s.status === 'done' ? 'border-green-200 bg-green-50/10' : s.status === 'active' ? 'border-blue-200 bg-blue-50/10' : s.status === 'pending' ? 'border-amber-200 bg-amber-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] shrink-0 font-bold ${s.status === 'done' ? 'bg-green-500 text-white' : s.status === 'active' ? 'bg-blue-500 text-white' : 'bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>{s.status === 'done' ? '✓' : s.status === 'active' ? '▶' : '○'}</div>
                    <div className="flex-1">
                      <p className="text-xs font-bold">{s.step}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.field}</p>
                    </div>
                    <span className="text-[9px] font-bold text-green-600 shrink-0">{s.saving}</span>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 Water Reserve Projection">
              <div className="space-y-4">
                <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-2xl">
                  <p className="font-extrabold text-amber-700">Reserve Status: 84,000L</p>
                  <ProgressBar value={84} max={100} color="amber" height="h-3" showPct className="mt-2"/>
                  <p className="text-xs text-amber-600 mt-1">At current rationing rate (10,500L/day): <strong>8 days remaining</strong></p>
                  <p className="text-[10px] text-amber-600">Rain forecast: Tue Oct 17 — 42mm = ~120,000L collection possible</p>
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={[
                    {day:'Today',reserve:84000},{day:'Oct 15',reserve:73500},{day:'Oct 16',reserve:63000},{day:'Oct 17 🌧',reserve:141000},
                    {day:'Oct 18',reserve:130500},{day:'Oct 19',reserve:120000},{day:'Oct 20',reserve:109500},
                  ]}>
                    <XAxis dataKey="day" tick={{fontSize:8,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <YAxis tickFormatter={v=>`${v/1000}k`} tick={{fontSize:8,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <Tooltip formatter={v=>`${v.toLocaleString()}L`}/>
                    <defs><linearGradient id="resGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                    <Area type="monotone" dataKey="reserve" name="Reserve" stroke="#3b82f6" fill="url(#resGrad)" strokeWidth={2}/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'quality' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧪 Water Quality Monitoring" message="Regular water quality testing ensures irrigation water is safe for crops and compliant with NAFDAC and GlobalG.A.P. standards." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Water Sources Tested','3','blue'],['Overall Quality','Good (82/100)','green'],['Last Test','Oct 5, 2023','teal'],['pH Range','6.8–7.4','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔬 Water Quality Test Results — Oct 5, 2023">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Parameter','Borehole 1','River Intake','Rainwater Tank','Safe Limit (FAO)','Status'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { param:'pH', b:7.2, r:6.8, t:6.4, limit:'6.0–8.5', ok:true },
                    { param:'EC (dS/m)', b:0.42, r:0.68, t:0.12, limit:'< 0.7', ok:true },
                    { param:'Total Dissolved Solids (mg/L)', b:280, r:440, t:80, limit:'< 500', ok:true },
                    { param:'Nitrate (mg/L)', b:4.2, r:12.4, t:1.2, limit:'< 10', ok:false },
                    { param:'Chloride (mg/L)', b:82, r:140, t:20, limit:'< 350', ok:true },
                    { param:'Sodium (mg/L)', b:28, r:48, t:8, limit:'< 70', ok:true },
                    { param:'E. coli (CFU/100mL)', b:0, r:12, t:0, limit:'< 1 (drip)', ok:false },
                  ].map(row => (
                    <tr key={row.param} className={`hover:bg-[rgb(var(--c-bg))] ${!row.ok ? 'bg-red-50/20' : ''}`}>
                      <td className="px-2 py-2 font-semibold">{row.param}</td>
                      <td className="px-2 py-2">{row.b}</td>
                      <td className="px-2 py-2">{row.r}</td>
                      <td className="px-2 py-2">{row.t}</td>
                      <td className="px-2 py-2 text-[rgb(var(--c-muted))]">{row.limit}</td>
                      <td className="px-2 py-2"><Badge color={row.ok ? 'green' : 'red'} size="xs">{row.ok ? '✓ OK' : '⚠️ Fail'}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl text-xs">
              <p className="font-bold text-amber-700 mb-1">⚠️ Action Required:</p>
              <p className="text-amber-600">River Intake: Nitrate (12.4 mg/L) exceeds FAO limit. Do NOT use for leafy vegetable irrigation. Borehole #1 recommended instead.</p>
              <p className="text-amber-600 mt-1">River Intake: E. coli detected (12 CFU). Treat with UV filter or chlorination before use. Drip irrigation only, not sprinkler.</p>
            </div>
          </DataCard>
        </div>
      )}


      {tab === 'irrigation_scheduler' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📅 Smart Irrigation Scheduler" message="AI-optimised irrigation schedule based on soil moisture, ET forecast, rainfall predictions, and crop water requirements." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Fields Scheduled Today','3 active','green'],['Total Irrigation Today','48.4mm equiv.','blue'],['Estimated Water Volume','12,400L','teal'],['Energy Cost (diesel pump)','₦4,840','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📅 7-Day Irrigation Schedule">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  <th className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">Field / Zone</th>
                  {['Mon 16','Tue 17','Wed 18','Thu 19','Fri 20','Sat 21','Sun 22'].map(d => <th key={d} className="px-2 py-2 text-center font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{d}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    {field:'Field X — Drip Zone 1',schedule:[{mm:6.4,h:'06:00-07:00'},{mm:6.8,h:'06:00'},{mm:0,h:'rest'},{mm:5.8,h:'06:00'},{mm:0,h:'rain'},{mm:0,h:'rain'},{mm:5.4,h:'06:00'}]},
                    {field:'Field X — Drip Zone 2',schedule:[{mm:6.4,h:'07:00-08:00'},{mm:6.8,h:'07:00'},{mm:0,h:'rest'},{mm:5.8,h:'07:00'},{mm:0,h:'rain'},{mm:0,h:'rain'},{mm:5.4,h:'07:00'}]},
                    {field:'Field M — Sprinkler',schedule:[{mm:7.4,h:'05:30-07:30'},{mm:7.8,h:'05:30'},{mm:7.4,h:'05:30'},{mm:0,h:'rain'},{mm:0,h:'rain'},{mm:6.8,h:'06:00'},{mm:7.0,h:'06:00'}]},
                    {field:'Field Z — Drip',schedule:[{mm:6.7,h:'08:00-09:00'},{mm:0,h:'rest'},{mm:6.7,h:'08:00'},{mm:0,h:'rest'},{mm:0,h:'rain'},{mm:6.2,h:'08:00'},{mm:0,h:'rest'}]},
                    {field:'Field K — Drip',schedule:[{mm:6.7,h:'09:00-10:00'},{mm:7.0,h:'09:00'},{mm:0,h:'rest'},{mm:6.4,h:'09:00'},{mm:0,h:'rain'},{mm:0,h:'rain'},{mm:6.8,h:'09:00'}]},
                    {field:'Field E — Flood',schedule:[{mm:12,h:'06:00-08:00'},{mm:0,h:'rest'},{mm:0,h:'rest'},{mm:0,h:'rain'},{mm:0,h:'rain'},{mm:10,h:'06:00'},{mm:0,h:'rest'}]},
                  ].map(r => (
                    <tr key={r.field} className="hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-2 py-2 font-semibold text-[10px] max-w-[140px]">{r.field}</td>
                      {r.schedule.map((s,i) => (
                        <td key={i} className="px-1 py-2 text-center">
                          {s.h==='rain' ? <div className="text-blue-500 text-[9px]">🌧 Rain</div>
                          : s.h==='rest' ? <div className="text-[rgb(var(--c-border))] text-[9px]">—</div>
                          : <div className={`rounded-lg py-1 px-0.5 text-center ${s.mm>10?'bg-blue-100 dark:bg-blue-900/20':s.mm>7?'bg-teal-50 dark:bg-teal-900/20':'bg-green-50 dark:bg-green-900/20'}`}>
                              <p className={`font-extrabold text-[10px] ${s.mm>10?'text-blue-600':s.mm>7?'text-teal-600':'text-green-600'}`}>{s.mm}mm</p>
                              <p className="text-[8px] text-[rgb(var(--c-muted))]">{s.h}</p>
                            </div>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-3 mt-3 text-[9px] text-[rgb(var(--c-muted))]">
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-100 rounded"/>High (&gt;10mm)</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-teal-50 rounded"/>Medium (7–10mm)</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-green-50 rounded"/>Low (&lt;7mm)</span>
              <span className="flex items-center gap-1"><span className="text-blue-500">🌧</span>Rain forecast — irrigation suspended</span>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'water_footprint' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💧 Water Footprint Analysis" message="Understand the total water embedded in each kilogram of produce — critical for export market sustainability requirements and global water stewardship reporting." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Farm Total WF','2.84M L/season','blue'],['Vs Global Avg','28% below avg','green'],['Blue Water (irrigation)','68% of total','teal'],['Green Water (rain)','32% of total','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="💧 Water Footprint by Crop (L/kg produce)">
            <div className="space-y-3">
              {[
                {crop:'Rice',wf:1840,global_avg:2500,green:42,blue:58,certification:'AWS eligible',icon:'🌾'},
                {crop:'Chilli (fresh)',wf:312,global_avg:490,green:38,blue:62,certification:'Rainforest Alliance eligible',icon:'🌶'},
                {crop:'Cabbage',wf:138,global_avg:280,green:48,blue:52,certification:'GlobalG.A.P. reportable',icon:'🥬'},
                {crop:'Potato',wf:284,global_avg:380,green:44,blue:56,certification:'AWS eligible',icon:'🥔'},
                {crop:'Maize',wf:924,global_avg:1020,green:52,blue:48,certification:'Reportable',icon:'🌽'},
              ].map(c => (
                <div key={c.crop} className="p-3.5 rounded-2xl border border-[rgb(var(--c-border))] flex gap-4 items-center">
                  <span className="text-3xl shrink-0">{c.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-extrabold text-sm">{c.crop}</p>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-blue-600">{c.wf.toLocaleString()} L/kg</span>
                        <span className="text-[9px] text-[rgb(var(--c-muted))]">vs global avg {c.global_avg.toLocaleString()} L/kg</span>
                        <Badge color="green" size="xs">{Math.round((1-c.wf/c.global_avg)*100)}% below avg</Badge>
                      </div>
                    </div>
                    <div className="flex h-2 rounded-full overflow-hidden mb-1">
                      <div className="bg-green-400" style={{width:c.green+'%'}}/>
                      <div className="bg-blue-400" style={{width:c.blue+'%'}}/>
                    </div>
                    <div className="flex gap-3 text-[9px]">
                      <span className="text-green-600">🌧 Green water {c.green}%</span>
                      <span className="text-blue-600">💧 Blue water {c.blue}%</span>
                      <span className="text-[rgb(var(--c-muted))]">→ {c.certification}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'irrigation_scheduling' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💧 Precision Irrigation Scheduling" message="Science-based irrigation schedules using ET-based crop water demand, soil water balance, and real-time sensor feedback." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Irrigation Events Today','3 zones','blue'],['Water Applied Today','18.4 mm','teal'],['vs Crop Demand','102% (optimized)','green'],['Pump Runtime Today','4.2 hrs','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📅 Irrigation Schedule — Next 7 Days">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Field','Zone','Date','Trigger','Volume (mm)','Duration','Method','ETo','Rain Forecast','Net Need','Status'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))] whitespace-nowrap">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    {field:'Field X',zone:'Zone 1+3',date:'Oct 15',trigger:'SM <55%',vol:6.4,dur:'1.8h',method:'Drip',eto:6.4,rain:0,net:6.4,status:'active'},
                    {field:'Field M',zone:'All zones',date:'Oct 15',trigger:'SM <30% — CRITICAL',vol:7.4,dur:'2.2h',method:'Drip',eto:7.4,rain:0,net:7.4,status:'urgent'},
                    {field:'Field K',zone:'Zone 2',date:'Oct 15',trigger:'SM <52%',vol:5.8,dur:'1.6h',method:'Drip',eto:5.8,rain:0,net:5.8,status:'scheduled'},
                    {field:'Field E',zone:'Full field',date:'Oct 15',trigger:'SM <25% — CRITICAL',vol:8.2,dur:'2.8h',method:'Flood',eto:5.4,rain:0,net:5.4,status:'urgent'},
                    {field:'Field X',zone:'Zone 2',date:'Oct 17',trigger:'SM <55%',vol:6.4,dur:'1.8h',method:'Drip',eto:6.2,rain:0,net:6.2,status:'forecast'},
                    {field:'Field Z',zone:'All zones',date:'Oct 19',trigger:'Rain offset',vol:0,dur:'0h',method:'—',eto:4.8,rain:14.8,net:0,status:'cancelled_rain'},
                  ].map(r => (
                    <tr key={r.field+r.date} className={`hover:bg-[rgb(var(--c-bg))] ${r.status==='urgent'?'bg-red-50/20':r.status==='active'?'bg-blue-50/10':''}`}>
                      <td className="px-2 py-2.5 font-bold">{r.field}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.zone}</td>
                      <td className="px-2 py-2.5">{r.date}</td>
                      <td className={`px-2 py-2.5 text-[9px] ${r.status==='urgent'?'text-red-600 font-bold':''}`}>{r.trigger}</td>
                      <td className="px-2 py-2.5 font-bold text-blue-600">{r.vol}mm</td>
                      <td className="px-2 py-2.5">{r.dur}</td>
                      <td className="px-2 py-2.5"><Badge color={r.method==='Drip'?'green':'blue'} size="xs">{r.method}</Badge></td>
                      <td className="px-2 py-2.5">{r.eto}mm</td>
                      <td className={`px-2 py-2.5 font-bold ${r.rain>0?'text-blue-600':''}`}>{r.rain}mm</td>
                      <td className="px-2 py-2.5 font-bold">{r.net}mm</td>
                      <td className="px-2 py-2.5"><Badge color={r.status==='active'?'blue':r.status==='urgent'?'red':r.status==='cancelled_rain'?'gray':'teal'} size="xs">{r.status.replace(/_/g,' ')}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'water_balance' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⚖️ Farm Water Balance" message="Complete water accounting — every litre in (rainfall, irrigation) and out (ET, drainage, runoff) to understand true water footprint." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Water In (Oct)','284 mm','blue'],['Rainfall','14.8 mm (5%)','teal'],['Irrigation Applied','268 mm (94%)','amber'],['Crop Water Consumed','264 mm','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 Monthly Water Balance — 2023">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={[
                {m:'Jan',rain:18,irrig:284,et:264,drain:28},{m:'Feb',rain:12,irrig:288,et:268,drain:24},
                {m:'Mar',rain:48,irrig:248,et:272,drain:32},{m:'Apr',rain:84,irrig:184,et:256,drain:44},
                {m:'May',rain:124,irrig:148,et:248,drain:48},{m:'Jun',rain:168,irrig:84,et:224,drain:52},
                {m:'Jul',rain:188,irrig:48,et:212,drain:48},{m:'Aug',rain:148,irrig:88,et:208,drain:40},
                {m:'Sep',rain:84,irrig:168,et:224,drain:36},{m:'Oct',rain:48,irrig:248,et:264,drain:28},
              ]}>
                <XAxis dataKey="m" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} unit="mm"/>
                <Tooltip/>
                <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                <Bar dataKey="rain" name="Rainfall (mm)" fill="#3b82f6" stackId="in" radius={[0,0,0,0]}/>
                <Bar dataKey="irrig" name="Irrigation (mm)" fill="#06b6d4" stackId="in" radius={[4,4,0,0]}/>
                <Line type="monotone" dataKey="et" name="Crop ET (mm)" stroke="#f59e0b" strokeWidth={2.5} dot={false}/>
                <Line type="monotone" dataKey="drain" name="Drainage (mm)" stroke="#6b7280" strokeWidth={1.5} dot={false} strokeDasharray="4 2"/>
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

    </div>
  );
}

const mockLogs = [
  {_id:'w1',fieldName:'Field X',source:'borehole',volume:1240,irrigMethod:'drip',date:'2023-10-10',startTime:'06:00',duration:'2',cost:14.88,weather:'Sunny 28°C',notes:'Morning cycle',createdAt:'2023-10-10T06:00:00Z'},
  {_id:'w2',fieldName:'Field Z',source:'borehole',volume:1800,irrigMethod:'drip',date:'2023-10-10',startTime:'06:30',duration:'3',cost:21.60,weather:'',notes:'',createdAt:'2023-10-10T06:30:00Z'},
  {_id:'w3',fieldName:'Field M',source:'river',volume:980,irrigMethod:'sprinkler',date:'2023-10-10',startTime:'07:00',duration:'1.5',cost:4.90,weather:'Cloudy',notes:'',createdAt:'2023-10-10T07:00:00Z'},
  {_id:'w4',fieldName:'Field K',source:'borehole',volume:640,irrigMethod:'drip',date:'2023-10-09',startTime:'06:00',duration:'1',cost:7.68,weather:'',notes:'',createdAt:'2023-10-09T06:00:00Z'},
  {_id:'w5',fieldName:'Field X',source:'borehole',volume:1200,irrigMethod:'drip',date:'2023-10-09',startTime:'06:00',duration:'2',cost:14.40,weather:'',notes:'',createdAt:'2023-10-09T06:00:00Z'},
  {_id:'w6',fieldName:'Field Z',source:'borehole',volume:1750,irrigMethod:'drip',date:'2023-10-08',startTime:'06:30',duration:'2.5',cost:21.00,weather:'',notes:'',createdAt:'2023-10-08T06:30:00Z'},
];
const mockSchedules = [
  {_id:'s1',fieldName:'Field X',method:'drip',targetVolume:1200,frequency:'daily',startDate:'2023-10-01',endDate:'2023-11-30',startTime:'06:00',duration:'2',autoStop:true,status:'active',nextRun:'2023-10-11',notes:'Main crop period'},
  {_id:'s2',fieldName:'Field Z',method:'drip',targetVolume:1800,frequency:'daily',startDate:'2023-10-01',endDate:'',startTime:'06:30',duration:'3',autoStop:true,status:'active',nextRun:'2023-10-11',notes:''},
  {_id:'s3',fieldName:'Field M',method:'sprinkler',targetVolume:900,frequency:'every-2-days',startDate:'2023-09-15',endDate:'',startTime:'07:00',duration:'1.5',autoStop:false,status:'paused',nextRun:'',notes:'Paused due to pest treatment'},
];
const mockDailyUsage = Array.from({length:30},(_,i)=>({ date:new Date(Date.now()-(29-i)*86400000).toISOString().split('T')[0], volume:3500+Math.round(Math.sin(i/5)*1200)+Math.round(Math.random()*800), rainfall:i%7===0?Math.round(Math.random()*15):0 }));
const mockEfficiencyData = [{field:'Field X',wue:680},{field:'Field M',wue:1280},{field:'Field Z',wue:720},{field:'Field K',wue:840},{field:'Field E',wue:0},{field:'Field A',wue:0}].filter(d=>d.wue>0);
const mockETData = [{month:'Jun',et:180,rainfall:85},{month:'Jul',et:195,rainfall:120},{month:'Aug',et:205,rainfall:95},{month:'Sep',et:188,rainfall:140},{month:'Oct',et:172,rainfall:62}];
