import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, ChevronLeft, ChevronRight, Calendar, Leaf, Droplets, Bug, Scissors, Wrench, Eye, Download, Filter } from 'lucide-react';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput, ProgressBar } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS_OF_WEEK = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const EVENT_TYPES = ['planting','irrigation','fertilization','spraying','harvesting','soil_test','maintenance','pruning','observation','other'];
const CROPS = ['Rice','Maize','Chilli','Cabbage','Tomato','Cassava','Yam','Groundnut','Soybean','Cowpea'];
const FIELDS = ['Field X','Field M','Field E','Field Z','Field K','Field A'];
const EVENT_ICONS = { planting:'🌱', irrigation:'💧', fertilization:'🌿', spraying:'🔬', harvesting:'🌾', soil_test:'🧪', maintenance:'🔧', pruning:'✂️', observation:'👁️', other:'📋' };
const EVENT_COLORS = { planting:'green', irrigation:'blue', fertilization:'teal', spraying:'amber', harvesting:'orange', soil_test:'purple', maintenance:'gray', pruning:'pink', observation:'indigo', other:'gray' };
const COLOR_BG = { green:'#dcfce7', blue:'#dbeafe', teal:'#ccfbf1', amber:'#fef3c7', orange:'#ffedd5', purple:'#f3e8ff', gray:'#f3f4f6', pink:'#fce7f3', indigo:'#e0e7ff' };
const COLOR_TEXT = { green:'#15803d', blue:'#1d4ed8', teal:'#0f766e', amber:'#b45309', orange:'#c2410c', purple:'#7c3aed', gray:'#6b7280', pink:'#be185d', indigo:'#4338ca' };

const DEFAULT_EVENT = { title:'', type:'planting', crop:'', fieldName:'', date:'', endDate:'', startTime:'', notes:'', assignedTo:'', recurring:false, recurrenceFreq:'weekly', remindBefore:'1', priority:'normal' };

export default function CropCalendarPage() {
  const toast = useToast();
  const [view, setView] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date(2023, 9, 1)); // Oct 2023
  const [events, setEvents] = useState(mockEvents);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_EVENT);
  const [saving, setSaving] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [filterField, setFilterField] = useState('');
  const [filterCrop, setFilterCrop] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);

  const setF = (k, v) => setForm(p => ({...p, [k]: v}));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const filteredEvents = useMemo(() => events.filter(e => {
    if (filterType && e.type !== filterType) return false;
    if (filterField && e.fieldName !== filterField) return false;
    if (filterCrop && e.crop !== filterCrop) return false;
    return true;
  }), [events, filterType, filterField, filterCrop]);

  const eventsThisMonth = useMemo(() => filteredEvents.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  }), [filteredEvents, month, year]);

  const eventsOnDate = (dateStr) => filteredEvents.filter(e => e.date === dateStr);
  const dateStr = (y, m, d) => `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

  // Month view helpers
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const cells = [];
  for (let i = firstDay - 1; i >= 0; i--) cells.push({ day: prevDays - i, month: month - 1, other: true });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, month, other: false });
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) cells.push({ day: d, month: month + 1, other: true });

  const handleCreate = async () => {
    if (!form.title || !form.date) return toast.error('Title and date required.');
    setSaving(true);
    try {
      const ev = {...form, _id: String(Date.now()), createdAt: new Date().toISOString()};
      setEvents(p => [ev, ...p]);
      setCreateOpen(false); setForm(DEFAULT_EVENT);
      toast.success('Event added to calendar!');
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setEvents(p => p.map(e => e._id === selected._id ? {...e, ...form} : e));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Event updated!');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setEvents(p => p.filter(e => e._id !== selected._id));
    setDeleteOpen(false); setDetailOpen(false);
    toast.success('Event deleted.');
  };

  const openCreate = (date = '') => { setForm({...DEFAULT_EVENT, date}); setCreateOpen(true); };
  const openDetail = (ev) => { setSelected(ev); setDetailOpen(true); };
  const openEdit = (ev) => { setSelected(ev); setForm({...ev}); setEditOpen(true); };

  const stats = useMemo(() => ({
    thisMonth: eventsThisMonth.length,
    plantings: eventsThisMonth.filter(e=>e.type==='planting').length,
    harvests: eventsThisMonth.filter(e=>e.type==='harvesting').length,
    overdue: filteredEvents.filter(e=>new Date(e.date)<new Date()&&e.status!=='completed').length,
  }), [eventsThisMonth, filteredEvents]);

  const EventForm = ({onSave, label}) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Event Title" required className="col-span-2"><Input value={form.title} onChange={e=>setF('title',e.target.value)} placeholder="e.g. Rice planting — Field X" autoFocus/></FormField>
        <FormField label="Type" required><Select value={form.type} onChange={e=>setF('type',e.target.value)}>{EVENT_TYPES.map(t=><option key={t} value={t}>{EVENT_ICONS[t]} {t.replace('_',' ')}</option>)}</Select></FormField>
        <FormField label="Priority"><Select value={form.priority} onChange={e=>setF('priority',e.target.value)}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="critical">Critical</option></Select></FormField>
        <FormField label="Date" required><Input type="date" value={form.date} onChange={e=>setF('date',e.target.value)}/></FormField>
        <FormField label="End Date" hint="For multi-day events"><Input type="date" value={form.endDate} onChange={e=>setF('endDate',e.target.value)}/></FormField>
        <FormField label="Start Time"><Input type="time" value={form.startTime} onChange={e=>setF('startTime',e.target.value)}/></FormField>
        <FormField label="Remind Before (days)"><Input type="number" value={form.remindBefore} onChange={e=>setF('remindBefore',e.target.value)} min="0" max="30"/></FormField>
        <FormField label="Crop"><Select value={form.crop} onChange={e=>setF('crop',e.target.value)}><option value="">None</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
        <FormField label="Field"><Select value={form.fieldName} onChange={e=>setF('fieldName',e.target.value)}><option value="">None</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
        <FormField label="Assigned To" className="col-span-2"><Input value={form.assignedTo} onChange={e=>setF('assignedTo',e.target.value)} placeholder="Team member name"/></FormField>
      </div>
      <FormField label="Notes"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={2} maxLength={400}/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Crop Calendar" subtitle="Plan and track all farm activities — planting, irrigation, harvesting, maintenance and more"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={()=>toast.success('Calendar exported!')}>Export</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>openCreate()}>Add Event</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Events This Month" value={stats.thisMonth} color="green"/>
        <StatCard label="Plantings" value={stats.plantings} color="teal" subtitle="this month"/>
        <StatCard label="Harvests" value={stats.harvests} color="amber" subtitle="this month"/>
        <StatCard label="Overdue" value={stats.overdue} color={stats.overdue>0?'red':'green'}/>
      </div>

      {stats.overdue > 0 && <div className="mb-4"><AlertBanner type="warning" title={`${stats.overdue} overdue event${stats.overdue>1?'s':''}`} message="Some scheduled activities are past their due date." dismissible/></div>}

      <div className="mb-4 flex items-center justify-between flex-wrap gap-3">
        <Tabs tabs={[{value:'month',label:'Month'},{value:'week',label:'Week'},{value:'list',label:'List',count:filteredEvents.length},{value:'planting',label:'🌱 Planting Schedule'},{value:'timeline',label:'📅 Season Timeline'},{value:'carbon_cal',label:'🌍 Carbon Calendar'},{value:'ai_planner',label:'🤖 AI Planner'},{value:'phenology',label:'🌱 Phenology'},{value:'field_compare',label:'📊 Field Compare'},{value:'season_planner',label:'🗓️ Season Planner'}]} active={view} onChange={setView} variant="pills"/>
        <div className="flex items-center gap-2">
          <button onClick={()=>setCurrentDate(new Date(year, month-1, 1))} className="p-2 rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition"><ChevronLeft className="w-4 h-4"/></button>
          <p className="font-bold text-sm text-[rgb(var(--c-text))] min-w-36 text-center">{MONTHS[month]} {year}</p>
          <button onClick={()=>setCurrentDate(new Date(year, month+1, 1))} className="p-2 rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition"><ChevronRight className="w-4 h-4"/></button>
          <button onClick={()=>setCurrentDate(new Date())} className="px-3 py-2 text-xs font-bold rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">Today</button>
        </div>
      </div>

      <FilterBar filters={[filterType, filterField, filterCrop]} onClear={()=>{setFilterType('');setFilterField('');setFilterCrop('');}} resultCount={filteredEvents.length}>
        <Select value={filterType} onChange={e=>setFilterType(e.target.value)} className="w-36"><option value="">All Types</option>{EVENT_TYPES.map(t=><option key={t} value={t}>{EVENT_ICONS[t]} {t.replace('_',' ')}</option>)}</Select>
        <Select value={filterField} onChange={e=>setFilterField(e.target.value)} className="w-28"><option value="">All Fields</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select>
        <Select value={filterCrop} onChange={e=>setFilterCrop(e.target.value)} className="w-28"><option value="">All Crops</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select>
      </FilterBar>

      {/* MONTH VIEW */}
      {view === 'month' && (
        <div className="mt-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[rgb(var(--c-border))]">
            {DAYS_OF_WEEK.map(d => <p key={d} className="text-center text-[10px] font-extrabold text-[rgb(var(--c-muted))] py-3 uppercase tracking-wide">{d}</p>)}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((cell, i) => {
              const ds = dateStr(year, cell.month, cell.day);
              const dayEvents = eventsOnDate(ds);
              const isToday = ds === today;
              const isPast = ds < today;
              return (
                <div key={i} onClick={()=>openCreate(ds)}
                  className={`min-h-[90px] border-r border-b border-[rgb(var(--c-border))] p-1.5 cursor-pointer transition-colors last:border-r-0
                    ${cell.other ? 'opacity-40' : ''}
                    ${isToday ? 'bg-green-50 dark:bg-green-900/20' : 'hover:bg-[rgb(var(--c-bg))]'}
                    ${i % 7 === 6 ? 'border-r-0' : ''}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-green-600 text-white' : 'text-[rgb(var(--c-text))]'}`}>{cell.day}</span>
                    {dayEvents.length > 0 && <span className="text-[9px] text-[rgb(var(--c-muted))] font-bold">{dayEvents.length}</span>}
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map(ev => (
                      <div key={ev._id} onClick={e=>{e.stopPropagation();openDetail(ev);}}
                        className="px-1.5 py-0.5 rounded text-[9px] font-bold truncate cursor-pointer hover:opacity-80 transition"
                        style={{backgroundColor: COLOR_BG[EVENT_COLORS[ev.type]]||'#f3f4f6', color: COLOR_TEXT[EVENT_COLORS[ev.type]]||'#374151'}}>
                        {EVENT_ICONS[ev.type]} {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && <p className="text-[9px] text-[rgb(var(--c-muted))] pl-1">+{dayEvents.length - 3} more</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {view === 'week' && (() => {
        const startOfWeek = new Date(currentDate);
        const dow = startOfWeek.getDay();
        startOfWeek.setDate(startOfWeek.getDate() - dow);
        const weekDays = Array.from({length:7}, (_, i) => {
          const d = new Date(startOfWeek); d.setDate(d.getDate() + i);
          return d;
        });
        return (
          <div className="mt-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
            <div className="grid grid-cols-7 border-b border-[rgb(var(--c-border))]">
              {weekDays.map((d, i) => {
                const ds = d.toISOString().split('T')[0];
                const isToday = ds === today;
                return (
                  <div key={i} className={`text-center py-3 border-r border-[rgb(var(--c-border))] last:border-r-0 ${isToday ? 'bg-green-50 dark:bg-green-900/20' : ''}`}>
                    <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase">{DAYS_OF_WEEK[i]}</p>
                    <p className={`text-lg font-extrabold mt-0.5 w-8 h-8 mx-auto flex items-center justify-center rounded-full ${isToday ? 'bg-green-600 text-white' : 'text-[rgb(var(--c-text))]'}`}>{d.getDate()}</p>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-7 min-h-[300px]">
              {weekDays.map((d, i) => {
                const ds = d.toISOString().split('T')[0];
                const dayEvs = eventsOnDate(ds);
                const isToday = ds === today;
                return (
                  <div key={i} onClick={()=>openCreate(ds)}
                    className={`border-r border-[rgb(var(--c-border))] last:border-r-0 p-2 space-y-1 cursor-pointer min-h-[200px]
                      ${isToday ? 'bg-green-50/50 dark:bg-green-900/10' : 'hover:bg-[rgb(var(--c-bg))]'}`}>
                    {dayEvs.map(ev => (
                      <div key={ev._id} onClick={e=>{e.stopPropagation();openDetail(ev);}}
                        className="p-2 rounded-xl cursor-pointer hover:opacity-80 transition"
                        style={{backgroundColor: COLOR_BG[EVENT_COLORS[ev.type]], color: COLOR_TEXT[EVENT_COLORS[ev.type]]}}>
                        <p className="text-[9px] font-extrabold">{EVENT_ICONS[ev.type]} {ev.title}</p>
                        {ev.fieldName && <p className="text-[8px] opacity-70 mt-0.5">📍 {ev.fieldName}</p>}
                        {ev.startTime && <p className="text-[8px] opacity-70">⏰ {ev.startTime}</p>}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* LIST VIEW */}
      {view === 'list' && (
        <div className="mt-4 space-y-2">
          {filteredEvents.length === 0 ? (
            <EmptyState icon="📅" title="No events found" message="Add events to your crop calendar." action={()=>openCreate()} actionLabel="Add Event"/>
          ) : (
            Object.entries(
              filteredEvents.sort((a,b)=>new Date(a.date)-new Date(b.date)).reduce((acc, ev) => {
                const key = ev.date;
                if (!acc[key]) acc[key] = [];
                acc[key].push(ev);
                return acc;
              }, {})
            ).map(([date, dayEvents]) => (
              <div key={date}>
                <div className="flex items-center gap-3 mb-2 mt-4 first:mt-0">
                  <div className={`px-3 py-1 rounded-xl text-xs font-extrabold ${date === today ? 'bg-green-600 text-white' : date < today ? 'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))]' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'}`}>
                    {new Date(date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}
                    {date === today && ' · Today'}
                  </div>
                  <div className="flex-1 h-px bg-[rgb(var(--c-border))]"/>
                </div>
                {dayEvents.map(ev => (
                  <div key={ev._id} className="flex items-center gap-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3.5 hover:shadow-sm transition mb-1.5">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl shrink-0"
                      style={{backgroundColor: COLOR_BG[EVENT_COLORS[ev.type]]}}>{EVENT_ICONS[ev.type]}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-bold text-sm text-[rgb(var(--c-text))]">{ev.title}</p>
                        <Badge color={EVENT_COLORS[ev.type]||'gray'} size="xs">{ev.type.replace('_',' ')}</Badge>
                        {ev.priority === 'high' && <Badge color="red" size="xs">High</Badge>}
                        {ev.priority === 'critical' && <Badge color="red" size="xs" pulse>Critical</Badge>}
                      </div>
                      <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))]">
                        {ev.crop && <span>🌱 {ev.crop}</span>}
                        {ev.fieldName && <span>📍 {ev.fieldName}</span>}
                        {ev.startTime && <span>⏰ {ev.startTime}</span>}
                        {ev.assignedTo && <span>👤 {ev.assignedTo}</span>}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={()=>openDetail(ev)} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
                      <button onClick={()=>openEdit(ev)} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5"/></button>
                      <button onClick={()=>{setSelected(ev);setDeleteOpen(true);}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}

      {/* PLANTING SCHEDULE */}
      {view === 'planting' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Crops Planned','8 this season','green'],['Planting Windows','3 active','blue'],['Harvest Due','5 in 60 days','amber'],['Rotation Health','Good','teal']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="Optimal Planting Windows — By Crop">
            <div className="space-y-4">
              {[
                {crop:'Rice (IR64)',field:'Field X',optimal:'Oct 1–15',actual:'Oct 5',stage:'Tillering',daysToHarvest:68,risk:'low',notes:'Optimal monsoon timing'},
                {crop:'Tomato (Roma)',field:'Field Z',optimal:'Sep 15–30',actual:'Sep 22',stage:'Flowering',daysToHarvest:42,risk:'medium',notes:'Late blight risk — monitor humidity'},
                {crop:'Maize (Hybrid)',field:'Field M',optimal:'Oct 10–25',actual:'Oct 12',stage:'V6 Veg.',daysToHarvest:75,risk:'low',notes:'On-schedule for Dec harvest'},
                {crop:'Chilli (Cayenne)',field:'Field K',optimal:'Sep 1–20',actual:'Sep 10',stage:'Fruiting',daysToHarvest:28,risk:'low',notes:'First pick in 4 weeks'},
                {crop:'Cassava (TMS)',field:'Field E',optimal:'Aug 1 – Nov 30',actual:'Aug 25',stage:'Bulking',daysToHarvest:185,risk:'low',notes:'Long-season crop — 12mo cycle'},
                {crop:'Cabbage (KY)',field:'Field A',optimal:'Nov 1–20',actual:'—',stage:'Not planted',daysToHarvest:null,risk:'none',notes:'Plant within optimal window'},
              ].map(p=>(
                <div key={p.crop} className={`p-4 rounded-2xl border ${p.risk==='medium'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':p.risk==='none'?'border-dashed border-[rgb(var(--c-border))]':'border-green-200 bg-green-50/40 dark:bg-green-900/5'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{p.crop}</p>
                      <p className="text-xs text-[rgb(var(--c-muted))]">📍 {p.field} · {p.stage}</p>
                    </div>
                    <div className="text-right">
                      {p.daysToHarvest?<p className="text-sm font-extrabold text-amber-600">{p.daysToHarvest}d to harvest</p>:<p className="text-xs text-[rgb(var(--c-muted))]">Not planted</p>}
                      {p.risk!=='none'&&<Badge color={p.risk==='medium'?'amber':'green'} size="xs" dot>{p.risk} risk</Badge>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-[10px]">
                    <div className="bg-white/60 dark:bg-black/10 rounded-lg p-2"><p className="text-[rgb(var(--c-muted))]">Optimal Window</p><p className="font-bold text-[rgb(var(--c-text))]">{p.optimal}</p></div>
                    <div className="bg-white/60 dark:bg-black/10 rounded-lg p-2"><p className="text-[rgb(var(--c-muted))]">Actual Planted</p><p className="font-bold text-[rgb(var(--c-text))]">{p.actual}</p></div>
                  </div>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mt-2">💡 {p.notes}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* SEASON TIMELINE */}
      {view === 'timeline' && (
        <div className="space-y-5">
          <DataCard title="📅 Full Season Gantt — Oct 2023 → Dec 2024">
            <div className="overflow-x-auto">
              <div className="min-w-[700px]">
                <div className="grid grid-cols-12 gap-px mb-2">
                  {['Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep'].map(m=>(
                    <div key={m} className="text-center text-[9px] font-extrabold text-[rgb(var(--c-muted))] uppercase py-1">{m}</div>
                  ))}
                </div>
                {[
                  {crop:'🌾 Rice (Field X)',start:0,duration:4,harvest:4,color:'bg-green-500',harvestColor:'bg-green-700'},
                  {crop:'🍅 Tomato (Field Z)',start:0,duration:3,harvest:3,color:'bg-red-400',harvestColor:'bg-red-600'},
                  {crop:'🌽 Maize (Field M)',start:1,duration:4,harvest:4,color:'bg-yellow-400',harvestColor:'bg-yellow-600'},
                  {crop:'🌶 Chilli (Field K)',start:0,duration:5,harvest:5,color:'bg-orange-400',harvestColor:'bg-orange-600'},
                  {crop:'🥬 Cabbage (Field A)',start:2,duration:3,harvest:3,color:'bg-teal-400',harvestColor:'bg-teal-600'},
                  {crop:'🌿 Cassava (Field E)',start:0,duration:12,harvest:12,color:'bg-purple-400',harvestColor:'bg-purple-700'},
                ].map(r=>(
                  <div key={r.crop} className="grid grid-cols-12 gap-px mb-2 items-center">
                    <div className="col-span-12 grid grid-cols-12 gap-px relative">
                      <div className="col-span-2 text-[9px] font-bold text-[rgb(var(--c-text))] truncate">{r.crop}</div>
                      <div className="col-span-10 relative h-6 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden">
                        {Array.from({length:12}).map((_,i)=>(
                          <div key={i} className={`absolute top-0 h-full rounded-sm ${i>=r.start&&i<r.harvest?r.color:''} ${i===r.harvest-1?'rounded-r-full':''} ${i===r.start?'rounded-l-full':''}`} style={{left:`${(i/10)*100}%`,width:`${100/10}%`}}/>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[rgb(var(--c-border))] flex-wrap">
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))]">Legend:</p>
                  {[['bg-green-500','Rice'],['bg-red-400','Tomato'],['bg-yellow-400','Maize'],['bg-orange-400','Chilli'],['bg-teal-400','Cabbage'],['bg-purple-400','Cassava']].map(([c,l])=>(
                    <div key={l} className="flex items-center gap-1"><div className={`w-3 h-3 rounded ${c}`}/><span className="text-[9px] text-[rgb(var(--c-muted))]">{l}</span></div>
                  ))}
                </div>
              </div>
            </div>
          </DataCard>
          <DataCard title="📊 Season Summary Statistics">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {label:'Total Planted Area',value:'22.4 ha',icon:'🌾',sub:'Across 8 crops'},
                {label:'Est. Total Yield',value:'186 tonnes',icon:'📦',sub:'Based on field averages'},
                {label:'Est. Season Revenue',value:'$48,200',icon:'💰',sub:'At current market prices'},
                {label:'Season Duration',value:'14 months',icon:'📅',sub:'Aug 2023 – Oct 2024'},
              ].map(s=>(
                <div key={s.label} className="text-center bg-[rgb(var(--c-bg))] rounded-2xl p-4">
                  <p className="text-3xl mb-1">{s.icon}</p>
                  <p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{s.value}</p>
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mt-0.5">{s.label}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.sub}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )} subtitle={`${new Date((selected?.date||'')+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`} size="md">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={EVENT_COLORS[selected.type]||'gray'} size="sm">{EVENT_ICONS[selected.type]} {selected.type.replace('_',' ')}</Badge>
              {selected.priority && selected.priority !== 'normal' && <Badge color={selected.priority==='critical'?'red':selected.priority==='high'?'amber':'green'} size="sm">{selected.priority}</Badge>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Date',new Date((selected.date||'')+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})],['Time',selected.startTime||'All day'],['Crop',selected.crop||'—'],['Field',selected.fieldName||'—'],['Assigned To',selected.assignedTo||'—'],['End Date',selected.endDate?new Date((selected.endDate||'')+'T12:00:00').toLocaleDateString():'—']].map(([l,v])=>(
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p></div>
              ))}
            </div>
            {selected.notes && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-sm text-[rgb(var(--c-muted))] leading-relaxed">{selected.notes}</div>}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openEdit(selected);}}>Edit</Button>
              <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Add Calendar Event" size="lg"><EventForm onSave={handleCreate} label="Add Event"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Event" subtitle={selected?.title} size="lg"><EventForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Event" message={`Delete "${selected?.title}"?`} icon="🗑"/>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-2">
        {EVENT_TYPES.map(t => (
          <span key={t} className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-1 rounded-full"
            style={{backgroundColor: COLOR_BG[EVENT_COLORS[t]], color: COLOR_TEXT[EVENT_COLORS[t]]}}>
            {EVENT_ICONS[t]} {t.replace('_',' ')}
          </span>
        ))}
      </div>
      {view === 'phenology' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌱 Crop Phenology Tracker" message="Monitor the developmental stages of your crops from germination through to harvest. Compare actual vs expected growth stages." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Crops Being Tracked','5','green'],['Behind Schedule','1 (Field E)','amber'],['Ahead of Schedule','1 (Field Z)','teal'],['On Track','3','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-4">
            {[
              { field:'Field X', crop:'Rice (FARO 44)', plantDate:'Aug 5', harvestEst:'Nov 5', currentStage:'Ripening (Stage 7/8)', dap:71, totalDays:92, stages:['Germination','Seedling','Tillering','Stem elongation','Booting','Heading','Flowering','Ripening','Harvest ready'], currentIdx:7, expectedIdx:7, status:'on_track' },
              { field:'Field M', crop:'Potato', plantDate:'Aug 20', harvestEst:'Nov 15', currentStage:'Tuber bulking (Stage 5/7)', dap:56, totalDays:87, stages:['Sprout','Vegetative','Flowering','Tuber initiation','Tuber bulking','Tuber maturation','Harvest'], currentIdx:4, expectedIdx:4, status:'on_track' },
              { field:'Field Z', crop:'Cabbage', plantDate:'Sep 1', harvestEst:'Oct 20', currentStage:'Head formation (Stage 4/5)', dap:45, totalDays:49, stages:['Transplanting','Leaf development','Head initiation','Head formation','Maturity/Harvest'], currentIdx:3, expectedIdx:3, status:'ahead' },
              { field:'Field K', crop:'Chilli (F1 Hybrid)', plantDate:'Aug 10', harvestEst:'Nov 25', currentStage:'Fruiting (Stage 5/7)', dap:66, totalDays:107, stages:['Germination','Seedling','Vegetative','Flowering','Fruiting','Ripening','Harvest'], currentIdx:4, expectedIdx:4, status:'on_track' },
              { field:'Field E', crop:'Maize (SAMMAZ 15)', plantDate:'Sep 15', harvestEst:'Dec 20', currentStage:'Vegetative V4 (Stage 2/7)', dap:30, totalDays:96, stages:['Germination','Vegetative','Stem elongation','Tasseling','Silking','Grain fill','Maturity'], currentIdx:1, expectedIdx:2, status:'behind' },
            ].map(f => (
              <div key={f.field} className={`bg-[rgb(var(--c-surface))] border rounded-2xl p-4 ${f.status === 'behind' ? 'border-amber-200' : f.status === 'ahead' ? 'border-teal-200' : 'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold">{f.field} — {f.crop}</p>
                      <Badge color={f.status === 'on_track' ? 'green' : f.status === 'ahead' ? 'teal' : 'amber'} size="xs">
                        {f.status === 'on_track' ? '✓ On track' : f.status === 'ahead' ? '↑ Ahead' : '↓ Behind'}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">Planted: {f.plantDate} · DAP: {f.dap}/{f.totalDays} · Est. harvest: {f.harvestEst}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-green-600 text-sm">{f.currentStage}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {f.stages.map((s, i) => (
                    <div key={s} className="flex items-center gap-0.5 shrink-0">
                      <div className={`px-2 py-1 rounded-lg text-[8px] font-bold whitespace-nowrap ${
                        i < f.currentIdx ? 'bg-green-100 text-green-700 dark:bg-green-900/30' :
                        i === f.currentIdx ? 'bg-green-500 text-white shadow-sm' :
                        'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))] border border-[rgb(var(--c-border))]'
                      }`}>{s}</div>
                      {i < f.stages.length - 1 && <div className={`w-3 h-0.5 shrink-0 ${i < f.currentIdx ? 'bg-green-400' : 'bg-[rgb(var(--c-border))]'}`}/>}
                    </div>
                  ))}
                </div>
                {f.status === 'behind' && <p className="text-[9px] text-amber-600 font-bold mt-2">⚠️ {f.currentIdx < f.expectedIdx ? 1 : 0} stage behind — check planting density and nitrogen application</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'field_compare' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 Field Comparative Performance" message="Compare crop performance metrics across all fields to identify best practices and improvement opportunities." dismissible/>
          <DataCard title="📊 Side-by-Side Field Comparison — Current Season">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Field','Crop','Area','DAP','Stage','Health','Moisture','Pest Risk','Yield Fcst','Input Cost','Profit Fcst','Best Practice'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { field:'Field X', crop:'Rice', area:'4.2ha', dap:71, stage:'Ripening', health:88, moisture:62, pest:'medium', yieldFcst:'5.2 t/ha', inputCost:'₦284,000', profitFcst:'₦628,000', best:'Drip irrigation, VRA N' },
                    { field:'Field M', crop:'Potato', area:'3.1ha', dap:56, stage:'Tuber bulking', health:72, moisture:24, pest:'high', yieldFcst:'18 t/ha', inputCost:'₦248,000', profitFcst:'₦372,000', best:'More irrigation needed' },
                    { field:'Field Z', crop:'Cabbage', area:'2.8ha', dap:45, stage:'Head formation', health:91, moisture:70, pest:'low', yieldFcst:'22 t/ha', inputCost:'₦180,000', profitFcst:'₦448,000', best:'Excellent performance' },
                    { field:'Field K', crop:'Chilli', area:'3.9ha', dap:66, stage:'Fruiting', health:84, moisture:55, pest:'medium', yieldFcst:'3.8 t/ha', inputCost:'₦192,000', profitFcst:'₦560,000', best:'Best ROI on farm' },
                    { field:'Field E', crop:'Maize', area:'2.0ha', dap:30, stage:'V4 veg.', health:48, moisture:22, pest:'low', yieldFcst:'4.2 t/ha', inputCost:'₦148,000', profitFcst:'₦180,000', best:'Needs irrigation urgently' },
                  ].map(r => (
                    <tr key={r.field} className={`hover:bg-[rgb(var(--c-bg))] ${r.moisture < 30 ? 'bg-red-50/10' : ''}`}>
                      <td className="px-2 py-2.5 font-extrabold">{r.field}</td>
                      <td className="px-2 py-2.5 font-semibold">{r.crop}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.area}</td>
                      <td className="px-2 py-2.5">{r.dap}d</td>
                      <td className="px-2 py-2.5 text-[9px]">{r.stage}</td>
                      <td className="px-2 py-2.5"><span className={r.health >= 80 ? 'text-green-600 font-bold' : r.health >= 65 ? 'text-blue-500 font-bold' : 'text-amber-500 font-bold'}>{r.health}%</span></td>
                      <td className="px-2 py-2.5"><span className={r.moisture < 30 ? 'text-red-500 font-extrabold' : r.moisture < 50 ? 'text-amber-500 font-bold' : 'text-blue-600 font-bold'}>{r.moisture}%</span></td>
                      <td className="px-2 py-2.5"><Badge color={r.pest === 'low' ? 'green' : r.pest === 'medium' ? 'amber' : 'red'} size="xs">{r.pest}</Badge></td>
                      <td className="px-2 py-2.5 font-bold">{r.yieldFcst}</td>
                      <td className="px-2 py-2.5 text-amber-600">{r.inputCost}</td>
                      <td className="px-2 py-2.5 text-green-600 font-extrabold">{r.profitFcst}</td>
                      <td className="px-2 py-2.5 text-[9px] text-[rgb(var(--c-muted))]">{r.best}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}


      {tab === 'season_planner' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🗓️ Multi-Season Crop Rotation Planner" message="Plan crop rotations across all fields for 3 seasons ahead to optimize soil health, break pest cycles, and maximize revenue." dismissible/>
          <DataCard title="🗓️ 3-Season Rotation Plan — All Fields">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  <th className="px-3 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">Field</th>
                  {['Season 1 (Current — Oct 2023)','Season 2 (Nov 2023–Feb 2024)','Season 3 (Mar–Jun 2024)','Rotation Benefit'].map(s => <th key={s} className="px-2 py-2 text-center font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{s}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    {field:'Field X (4.2ha)',s1:{crop:'Rice',color:'blue'},s2:{crop:'Tomato (dry season)',color:'red'},s3:{crop:'Maize',color:'amber'},benefit:'Rice→Tomato breaks rice pests. Maize adds OM.'},
                    {field:'Field M (3.1ha)',s1:{crop:'Potato',color:'purple'},s2:{crop:'Cabbage',color:'green'},s3:{crop:'Legume (groundnut)',color:'yellow'},benefit:'Nightshade→brassica→legume: ideal 3-year cycle'},
                    {field:'Field Z (2.8ha)',s1:{crop:'Cabbage',color:'green'},s2:{crop:'Chilli',color:'red'},s3:{crop:'Rice (first time)',color:'blue'},benefit:'Diversify to rice to rest from brassica'},
                    {field:'Field K (3.9ha)',s1:{crop:'Chilli',color:'red'},s2:{crop:'Maize (cover)',color:'amber'},s3:{crop:'Chilli (2nd year)',color:'red'},benefit:'Chilli→short-season maize→chilli. Avoid back-to-back chilli.'},
                    {field:'Field E (2.0ha)',s1:{crop:'Maize + Rehab',color:'amber'},s2:{crop:'Cover crop (sunn hemp)',color:'green'},s3:{crop:'SAMMAZ 55 (new variety)',color:'amber'},benefit:'Full rehabilitation — OM building priority over income'},
                    {field:'Field A (1.5ha)',s1:{crop:'Land prep',color:'gray'},s2:{crop:'Moringa (establishment)',color:'green'},s3:{crop:'Moringa + onion intercrop',color:'green'},benefit:'New high-value diversification. Moringa perennial.'},
                  ].map(r => {
                    const cropBg = c => c==='blue'?'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300':c==='red'?'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300':c==='green'?'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300':c==='amber'?'bg-amber-100 text-amber-700 dark:bg-amber-900/30':c==='purple'?'bg-purple-100 text-purple-700 dark:bg-purple-900/30':'bg-gray-100 text-gray-700 dark:bg-gray-800';
                    return (
                      <tr key={r.field} className="hover:bg-[rgb(var(--c-bg))]">
                        <td className="px-3 py-3 font-extrabold text-xs">{r.field}</td>
                        {[r.s1,r.s2,r.s3].map((s,i) => (
                          <td key={i} className="px-2 py-3 text-center">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${cropBg(s.color)}`}>{s.crop}</span>
                          </td>
                        ))}
                        <td className="px-2 py-3 text-[9px] text-[rgb(var(--c-muted))] max-w-[160px]">{r.benefit}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

    </div>
  );
}

const mkEvent = (id, title, type, date, crop, field, time, notes, assignedTo, priority='normal') => ({
  _id: id, title, type, date, crop: crop||'', fieldName: field||'', startTime: time||'', notes: notes||'', assignedTo: assignedTo||'', priority, recurring: false, remindBefore: '1', createdAt: new Date().toISOString()
});

const mockEvents = [
  mkEvent('e1','Rice Planting — Field X','planting','2023-10-02','Rice','Field X','06:00','Transplant 6-week seedlings from nursery bed. Use 25cm x 25cm spacing.','Emeka Eze','high'),
  mkEvent('e2','Morning Irrigation Cycle','irrigation','2023-10-03','','Field X,Z','05:30','2h cycle, 1200L per field via drip system','Aisha Bello','normal'),
  mkEvent('e3','NPK Fertilizer Application','fertilization','2023-10-04','Maize','Field M','07:00','Apply 120kg/ha urea. Follow soil test recommendations.','Emeka Eze','normal'),
  mkEvent('e4','Pest Scouting — All Fields','observation','2023-10-05','','','08:00','Weekly pest and disease monitoring. Check for stemborers, aphids, and leaf rust.','Sarah Johnson','normal'),
  mkEvent('e5','Cabbage Harvest','harvesting','2023-10-15','Cabbage','Field Z','06:00','Expected yield: 8,500kg. Arrange cold storage transport by 10am.','Emeka Eze','critical'),
  mkEvent('e6','Tractor 500h Service','maintenance','2023-10-08','','','','Oil change, filter replacement, belt tension check.','Chidi Okeke','high'),
  mkEvent('e7','Soil Test — Field E','soil_test','2023-10-10','','Field E','09:00','Annual soil test. Focus on pH correction and organic matter.','Sarah Johnson','normal'),
  mkEvent('e8','Chilli Transplanting','planting','2023-10-12','Chilli','Field K','07:00','Transplant 8-week chilli seedlings. Space 40cm x 50cm. Irrigate immediately.','Emeka Eze','high'),
  mkEvent('e9','Pesticide Application — Maize','spraying','2023-10-06','Maize','Field M','06:30','Cypermethrin 0.1% for stemborer control. Wear PPE. Wind < 10km/h.','Emeka Eze','high'),
  mkEvent('e10','Irrigation Schedule Review','observation','2023-10-11','','','10:00','Review monthly irrigation logs and adjust drip schedules.','Aisha Bello','normal'),
  mkEvent('e11','Tomato Pruning','pruning','2023-10-14','Tomato','Field X','07:30','Remove suckers and old leaves for better air circulation.','','normal'),
  mkEvent('e12','Monthly Team Meeting','other','2023-10-16','','','09:00','Farm operations review, performance metrics, next month planning.','James Mason','normal'),
  mkEvent('e13','Water Pump Maintenance','maintenance','2023-10-18','','','','Service Yamaha pump — check impeller, seals, and pressure valve.','Chidi Okeke','normal'),
  mkEvent('e14','Soybean Planting — Field A','planting','2023-10-20','Soybean','Field A','06:00','Direct seed at 5cm depth. Pre-inoculate with Rhizobium.','Emeka Eze','normal'),
  mkEvent('e15','Pre-Harvest Moisture Test','observation','2023-10-13','Cabbage','Field Z','08:00','Check moisture content and crop maturity before harvest.','Sarah Johnson','high'),
];
