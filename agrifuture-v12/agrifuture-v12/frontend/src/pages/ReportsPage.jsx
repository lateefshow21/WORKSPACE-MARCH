import { useState, useMemo } from 'react';
import { Download, FileText, BarChart2, TrendingUp, Package, Droplets, Bug, Tractor, DollarSign, Users, Eye, RefreshCw, Calendar, Filter, Printer, Mail, Clock, CheckCircle, Loader2, Star, Leaf } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, LineChart, Line, Legend, ComposedChart } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Button, Badge, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput , DataTable} from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const REPORT_TYPES = [
  { id:'farm_summary',     icon:'🌾', label:'Farm Summary',          category:'overview',     desc:'Complete overview of all farm operations, KPIs, and health scores', time:'~30s', premium:false },
  { id:'yield_analysis',   icon:'📊', label:'Yield Analysis',         category:'production',   desc:'Detailed yield vs target per crop, field, and season with trends', time:'~20s', premium:false },
  { id:'financial_pl',     icon:'💰', label:'P&L Statement',           category:'financial',    desc:'Full profit & loss with revenue, costs, margins and forecasts',  time:'~25s', premium:false },
  { id:'water_efficiency', icon:'💧', label:'Water Efficiency',        category:'resources',    desc:'Irrigation usage, ET balance, cost per litre, schedule analysis', time:'~15s', premium:false },
  { id:'pest_disease',     icon:'🐛', label:'Pest & Disease Report',   category:'production',   desc:'Incident log, treatment effectiveness, risk scores by field',    time:'~15s', premium:false },
  { id:'soil_health',      icon:'🧪', label:'Soil Health Report',      category:'resources',    desc:'NPK levels, pH trends, organic matter, rotation recommendations', time:'~20s', premium:false },
  { id:'equipment_usage',  icon:'🚜', label:'Equipment Utilization',   category:'operations',   desc:'Fleet usage rates, service history, depreciation, cost analysis', time:'~15s', premium:false },
  { id:'team_performance', icon:'👥', label:'Team Performance',        category:'operations',   desc:'Staff efficiency, task completion, hours logged, role breakdown',  time:'~15s', premium:false },
  { id:'inventory_audit',  icon:'📦', label:'Inventory Audit',         category:'supply',       desc:'Stock levels, expiry tracking, movement history, reorder needs',  time:'~10s', premium:false },
  { id:'carbon_footprint', icon:'🌿', label:'Carbon Footprint',        category:'compliance',   desc:'Emissions tracking, sequestration, reduction targets, ESG score', time:'~25s', premium:true },
  { id:'regulatory',       icon:'📋', label:'Regulatory Compliance',   category:'compliance',   desc:'Pesticide usage, water permits, labor law compliance summary',     time:'~30s', premium:true },
  { id:'market_analysis',  icon:'📈', label:'Market Price Analysis',   category:'financial',    desc:'Price trends, buyer performance, contract value, projections',    time:'~20s', premium:true },
];

const FORMATS = ['PDF', 'Excel', 'CSV', 'JSON'];
const PERIODS = ['This Week', 'This Month', 'Last Month', 'This Quarter', 'Last Quarter', 'This Year', 'Last Year', 'Custom'];

const CATEGORY_COLORS = { overview:'green', production:'teal', financial:'amber', resources:'blue', operations:'purple', supply:'orange', compliance:'red' };

export default function ReportsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('generate');
  const [genOpen, setGenOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(null);
  const [filterCat, setFilterCat] = useState('all');
  const [search, setSearch] = useState('');
  const [history] = useState(mockHistory);
  const [schedules, setSchedules] = useState(mockSchedules);
  const [genForm, setGenForm] = useState({ period:'This Month', format:'PDF', dateFrom:'', dateTo:'', fields:[], emailTo:'', notes:'' });
  const [schedForm, setSchedForm] = useState({ reportId:'farm_summary', frequency:'weekly', dayOfWeek:'Monday', time:'08:00', format:'PDF', emailTo:'', active:true });

  const categories = ['all', ...new Set(REPORT_TYPES.map(r => r.category))];
  const filtered = REPORT_TYPES.filter(r => {
    if (filterCat !== 'all' && r.category !== filterCat) return false;
    if (search && !r.label.toLowerCase().includes(search.toLowerCase()) && !r.desc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openGenerate = (report) => { setSelected(report); setGenForm(p => ({...p})); setGenOpen(true); };

  const handleGenerate = async () => {
    if (!selected) return;
    setGenerating(true);
    try {
      await new Promise(r => setTimeout(r, 2200));
      const result = buildPreviewData(selected);
      setGenerated(result);
      setGenOpen(false);
      setPreviewOpen(true);
      toast.success(`${selected.label} generated!`);
    } finally { setGenerating(false); }
  };

  const handleDownload = (fmt = 'PDF') => {
    toast.success(`Downloading ${selected?.label} as ${fmt}...`);
    setTimeout(() => toast.success('Download complete!'), 1200);
  };

  const handleSchedule = () => {
    if (!schedForm.emailTo) return toast.error('Email address required.');
    const rpt = REPORT_TYPES.find(r => r.id === schedForm.reportId);
    setSchedules(p => [{...schedForm, _id: String(Date.now()), reportLabel: rpt?.label || '', reportIcon: rpt?.icon || '📊', nextRun: getNextRun(schedForm), createdAt: new Date().toISOString()}, ...p]);
    setScheduleOpen(false);
    toast.success('Report scheduled!');
  };

  const getNextRun = (s) => {
    const d = new Date(); d.setDate(d.getDate() + (s.frequency === 'daily' ? 1 : s.frequency === 'weekly' ? 7 : 30));
    return d.toLocaleDateString();
  };

  const CT = ({active,payload,label}) => { if(!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {typeof p.value==='number'?p.value.toLocaleString():p.value}</p>)}</div>; };
  const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#14b8a6'];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Reports & Analytics" subtitle="Generate professional reports, schedule automated delivery, and export farm data in multiple formats"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Clock className="w-4 h-4"/>} onClick={()=>setScheduleOpen(true)}>Schedule Report</Button>
          <Button icon={<BarChart2 className="w-4 h-4"/>} onClick={()=>setGenOpen(true)}>Generate Report</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Report Types" value={REPORT_TYPES.length} color="blue" subtitle="available"/>
        <StatCard label="Generated" value={history.length} color="green" subtitle="all time"/>
        <StatCard label="Scheduled" value={schedules.filter(s=>s.active).length} color="purple" subtitle="active"/>
        <StatCard label="Last Generated" value={history[0]?.date||'—'} color="amber" subtitle={history[0]?.label}/>
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'generate',label:'Report Library'},{value:'history',label:'History',count:history.length},{value:'scheduled',label:'Scheduled',count:schedules.filter(s=>s.active).length},{value:'export',label:'📤 Export Center'},{value:'custom',label:'🛠️ Custom Builder'},{value:'carbon_report',label:'🌍 Carbon Report'},{value:'trace_report',label:'🔗 Traceability Report'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {tab === 'generate' && (<>
        <div className="flex flex-col lg:flex-row gap-3 mb-5">
          <SearchInput value={search} onChange={setSearch} placeholder="Search reports..." className="flex-1 max-w-sm"/>
          <div className="flex flex-wrap gap-1.5">
            {categories.map(c => (
              <button key={c} onClick={()=>setFilterCat(c)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold capitalize transition ${filterCat===c?`bg-${CATEGORY_COLORS[c]||'gray'}-600 text-white`:'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))] border border-[rgb(var(--c-border))] hover:text-[rgb(var(--c-text))]'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(r => (
            <div key={r.id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 hover:shadow-lg transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{r.icon}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{r.label}</p>
                      {r.premium && <Badge color="amber" size="xs">⭐ PRO</Badge>}
                    </div>
                    <Badge color={CATEGORY_COLORS[r.category]||'gray'} size="xs" className="mt-0.5">{r.category}</Badge>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[rgb(var(--c-muted))] leading-relaxed mb-4">{r.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[rgb(var(--c-muted))] flex items-center gap-1"><Clock className="w-3 h-3"/>{r.time}</span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="xs" icon={<Eye className="w-3 h-3"/>} onClick={()=>{setSelected(r);setPreviewOpen(true);setGenerated(buildPreviewData(r));}}>Preview</Button>
                  <Button size="xs" icon={<Download className="w-3 h-3"/>} onClick={()=>openGenerate(r)}>Generate</Button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="col-span-full"><EmptyState icon="📊" title="No reports found" message="Try a different search or category filter."/></div>}
        </div>
      </>)}

      {tab === 'history' && (
        <div className="space-y-2">
          {history.map(h => (
            <div key={h._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4 flex items-center gap-4">
              <span className="text-2xl">{REPORT_TYPES.find(r=>r.id===h.reportId)?.icon||'📊'}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-bold text-sm text-[rgb(var(--c-text))]">{h.label}</p>
                  <Badge color="green" size="xs"><CheckCircle className="w-2.5 h-2.5 inline mr-0.5"/>Completed</Badge>
                  <Badge color="gray" size="xs">{h.format}</Badge>
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))]">Period: {h.period} · Generated: {h.date} by {h.generatedBy}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="secondary" size="xs" icon={<Eye className="w-3 h-3"/>} onClick={()=>{const r=REPORT_TYPES.find(x=>x.id===h.reportId);setSelected(r||{label:h.label,icon:'📊'});setGenerated(buildPreviewData(r||{}));setPreviewOpen(true);}}>View</Button>
                <Button variant="secondary" size="xs" icon={<Download className="w-3 h-3"/>} onClick={()=>toast.success(`Re-downloading ${h.label}...`)}>Download</Button>
              </div>
            </div>
          ))}
          {history.length === 0 && <EmptyState icon="📊" title="No reports generated yet" message="Generate your first report from the Report Library."/>}
        </div>
      )}

      {tab === 'scheduled' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm font-bold text-[rgb(var(--c-text))]">{schedules.length} scheduled reports</p>
            <Button size="sm" icon={<Clock className="w-4 h-4"/>} onClick={()=>setScheduleOpen(true)}>New Schedule</Button>
          </div>
          {schedules.map(s => (
            <div key={s._id} className={`bg-[rgb(var(--c-surface))] border-2 rounded-2xl p-4 ${s.active?'border-green-300':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{s.reportIcon||'📊'}</span>
                  <div>
                    <p className="font-bold text-sm text-[rgb(var(--c-text))]">{s.reportLabel}</p>
                    <div className="flex gap-2 text-xs text-[rgb(var(--c-muted))] mt-0.5">
                      <span>🔁 {s.frequency}</span>
                      {s.frequency === 'weekly' && <span>📅 {s.dayOfWeek}</span>}
                      <span>⏰ {s.time}</span>
                      <span>📧 {s.emailTo}</span>
                    </div>
                    <p className="text-[10px] text-green-600 font-semibold mt-0.5">Next run: {s.nextRun}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge color={s.active?'green':'gray'} dot size="xs">{s.active?'Active':'Paused'}</Badge>
                  <Button variant="secondary" size="xs" onClick={()=>setSchedules(p=>p.map(x=>x._id===s._id?{...x,active:!x.active}:x))}>{s.active?'Pause':'Resume'}</Button>
                  <button onClick={()=>setSchedules(p=>p.filter(x=>x._id!==s._id))} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                </div>
              </div>
            </div>
          ))}
          {schedules.length === 0 && <EmptyState icon="📅" title="No scheduled reports" message="Automate report delivery to your inbox." action={()=>setScheduleOpen(true)} actionLabel="Schedule Report"/>}
        </div>
      )}

      {/* EXPORT CENTER */}
      {tab === 'export' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {format:'PDF',icon:'📄',desc:'Full formatted report with charts and tables',size:'~2–5 MB',color:'red',types:['Farm Summary','Financial','Compliance','Harvest']},
              {format:'Excel (XLSX)',icon:'📊',desc:'Spreadsheet with raw data, pivot-ready',size:'~0.5–2 MB',color:'green',types:['Transactions','Inventory','Yield Data','Sensor Readings']},
              {format:'CSV',icon:'📋',desc:'Universal format for data analysis tools',size:'~50–200 KB',color:'blue',types:['Any dataset','Custom date range','API exports']},
              {format:'JSON',icon:'🔧',desc:'Developer-friendly structured data export',size:'~100–500 KB',color:'purple',types:['Field data','Sensor data','Financial records']},
              {format:'GeoJSON',icon:'🗺️',desc:'Farm map with GPS field boundaries',size:'~50–100 KB',color:'teal',types:['Field polygons','Sensor locations','Zone boundaries']},
              {format:'Word (DOCX)',icon:'📝',desc:'Editable report for presentations',size:'~1–3 MB',color:'blue',types:['Annual Report','Grant Applications','Compliance docs']},
            ].map(f=>(
              <div key={f.format} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{f.icon}</span>
                  <div>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{f.format}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{f.size}</p>
                  </div>
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-3">{f.desc}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {f.types.map(t=><Badge key={t} color="gray" size="xs">{t}</Badge>)}
                </div>
                <Button size="xs" className="w-full justify-center" onClick={()=>toast.success(`Exporting as ${f.format}...`)} icon={<Download className="w-3.5 h-3.5"/>}>Export {f.format}</Button>
              </div>
            ))}
          </div>
          <DataCard title="Bulk Export — Date Range">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <FormField label="Data Type"><Select><option>All Farm Data</option><option>Financial Only</option><option>Field & Crop</option><option>Sensor Readings</option></Select></FormField>
              <FormField label="From Date"><Input type="date" /></FormField>
              <FormField label="To Date"><Input type="date" /></FormField>
              <FormField label="Format"><Select><option>Excel</option><option>CSV</option><option>PDF</option><option>JSON</option></Select></FormField>
            </div>
            <Button className="mt-4" icon={<Download className="w-4 h-4"/>} onClick={()=>toast.success('Bulk export started — check your email!')}>Start Bulk Export</Button>
          </DataCard>
        </div>
      )}

      {/* CUSTOM BUILDER */}
      {tab === 'custom' && (
        <div className="space-y-5">
          <DataCard title="🛠️ Custom Report Builder">
            <p className="text-xs text-[rgb(var(--c-muted))] mb-4">Drag and drop data sections to build your own report template.</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div>
                <p className="text-xs font-bold text-[rgb(var(--c-text))] mb-3">📦 Available Sections</p>
                <div className="space-y-2">
                  {['KPI Summary','Yield Charts','Financial P&L','Water Usage','Pest Incidents','Equipment Status','Soil Health','Weather Summary','Labour Hours','Inventory Stock','Compliance Status','Sensor Readings'].map(s=>(
                    <div key={s} className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))] cursor-grab">
                      <div className="flex items-center gap-2"><span className="text-sm">⠿</span><span className="text-xs font-semibold text-[rgb(var(--c-text))]">{s}</span></div>
                      <button onClick={()=>toast.success(`${s} added to report!`)} className="text-[10px] font-bold text-green-600 hover:underline">+ Add</button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-[rgb(var(--c-text))] mb-3">📋 Your Report Template</p>
                <div className="space-y-2 min-h-32">
                  {['KPI Summary','Yield Charts','Financial P&L','Compliance Status'].map((s,i)=>(
                    <div key={s} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl">
                      <div className="flex items-center gap-2"><span className="text-[10px] font-extrabold text-green-600">{i+1}</span><span className="text-xs font-semibold text-[rgb(var(--c-text))]">{s}</span></div>
                      <button onClick={()=>toast.success(`${s} removed`)} className="text-[10px] text-red-500 hover:underline">Remove</button>
                    </div>
                  ))}
                  <div className="border-2 border-dashed border-[rgb(var(--c-border))] rounded-xl p-4 text-center text-xs text-[rgb(var(--c-muted))]">Drop sections here</div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Input placeholder="Template name..." className="flex-1"/>
                  <Button onClick={()=>toast.success('Template saved!')} size="sm">Save Template</Button>
                  <Button onClick={()=>toast.success('Generating custom report...')} variant="secondary" size="sm">Generate</Button>
                </div>
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {/* CARBON REPORT TAB */}
      {tab === 'carbon_report' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Emissions','24.2 tCO₂e','red'],['Total Sequestration','8.4 tCO₂e','green'],['Net Footprint','15.8 tCO₂e','amber'],['Carbon Intensity','2.1 tCO₂e/ha','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🌍 Carbon Report — FY 2023" headerRight={<Button size="xs" onClick={() => toast.success('Generating PDF carbon report...')}>Export PDF</Button>}>
            <div className="space-y-4">
              <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl">
                <p className="font-extrabold text-sm text-green-700 mb-3">🌱 Executive Summary</p>
                <p className="text-xs text-green-700">Agrifuture Farm emitted a net <strong>15.8 tCO₂e</strong> in FY 2023, representing a <strong>12% reduction</strong> from FY 2022 (18.0 tCO₂e). Carbon intensity improved to 2.1 tCO₂e/ha from 2.4 tCO₂e/ha. Cover cropping and reduced tillage contributed 6.2 tCO₂e of sequestration. The farm is on track to achieve carbon neutrality by FY 2027.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 rounded-xl">
                  <p className="font-extrabold text-xs text-red-700 mb-3 uppercase">📊 Emission Sources</p>
                  {[['Fertilizer (Scope 3)','9.2 tCO₂e'],['Fuel/Energy (Scope 1)','6.4 tCO₂e'],['Livestock (Scope 1)','4.8 tCO₂e'],['Transport (Scope 3)','2.6 tCO₂e'],['Pesticides (Scope 3)','1.2 tCO₂e']].map(([l,v]) => (
                    <div key={l} className="flex justify-between text-xs border-b border-red-200/50 py-1"><span className="text-red-700">{l}</span><span className="font-bold text-red-600">{v}</span></div>
                  ))}
                  <div className="flex justify-between text-sm font-extrabold text-red-700 pt-2 mt-1 border-t-2 border-red-300"><span>TOTAL</span><span>24.2 tCO₂e</span></div>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl">
                  <p className="font-extrabold text-xs text-green-700 mb-3 uppercase">🌱 Sequestration Sources</p>
                  {[['Cover Cropping','3.6 tCO₂e'],['No-Till Soil C','1.8 tCO₂e'],['Agroforestry','2.1 tCO₂e'],['Biochar (pilot)','0.6 tCO₂e'],['Compost','0.3 tCO₂e']].map(([l,v]) => (
                    <div key={l} className="flex justify-between text-xs border-b border-green-200/50 py-1"><span className="text-green-700">{l}</span><span className="font-bold text-green-600">{v}</span></div>
                  ))}
                  <div className="flex justify-between text-sm font-extrabold text-green-700 pt-2 mt-1 border-t-2 border-green-300"><span>TOTAL</span><span>8.4 tCO₂e</span></div>
                </div>
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {/* TRACEABILITY REPORT TAB */}
      {tab === 'trace_report' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Batches Registered','3','green'],['Total Volume Traced','4,218 kg + 18 crates','blue'],['Buyers Served','2','teal'],['Blockchain Records','2 verified','purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔗 Traceability Summary Report — Oct 2023" headerRight={<Button size="xs" onClick={() => toast.success('Exporting traceability report...')}>Export PDF</Button>}>
            <div className="space-y-4">
              <p className="text-xs text-[rgb(var(--c-muted))]">All produce batches registered and tracked from field to buyer. Reporting period: 1 October – 14 October 2023.</p>
              <div className="overflow-x-auto rounded-xl border border-[rgb(var(--c-border))]">
                <table className="w-full text-xs">
                  <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                    {['Batch ID','Product','Qty','Harvest Date','Buyer','Certifications','Blockchain','Status'].map(h => <th key={h} className="px-3 py-2 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {[
                      { batchId:'BATCH-L8K2M-A1B2C3', product:'Rice IR64 Parboiled', qty:'2,400 kg', harvest:'2023-10-05', buyer:'Shoprite Nigeria', certs:'GAP, Pesticide-Free', blockchain:'Verified', status:'active' },
                      { batchId:'BATCH-M9N3P-D4E5F6', product:'Tomato Roma F1', qty:'18 crates', harvest:'2023-10-08', buyer:'Mile 12 Market', certs:'GAP Certified', blockchain:'Verified', status:'sold' },
                      { batchId:'BATCH-Q1R5S-G7H8I9', product:'Maize Hybrid Yellow', qty:'1,800 kg', harvest:'2023-10-01', buyer:'—', certs:'GAP Certified', blockchain:'Pending', status:'stored' },
                    ].map(b => (
                      <tr key={b.batchId} className="border-b border-[rgb(var(--c-border))]">
                        <td className="px-3 py-2 font-mono text-[10px] text-blue-600">{b.batchId}</td>
                        <td className="px-3 py-2 font-bold">{b.product}</td>
                        <td className="px-3 py-2">{b.qty}</td>
                        <td className="px-3 py-2 text-[rgb(var(--c-muted))]">{b.harvest}</td>
                        <td className="px-3 py-2 text-[rgb(var(--c-muted))]">{b.buyer}</td>
                        <td className="px-3 py-2"><Badge color="green" size="xs">{b.certs}</Badge></td>
                        <td className="px-3 py-2"><Badge color={b.blockchain==='Verified'?'purple':'gray'} size="xs">{b.blockchain}</Badge></td>
                        <td className="px-3 py-2"><Badge color={b.status==='sold'?'blue':b.status==='active'?'green':'teal'} dot size="xs">{b.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </DataCard>
        </div>
      )}
      <Modal isOpen={genOpen} onClose={()=>setGenOpen(false)} title={`Generate: ${selected?.label}`} subtitle={selected?.desc} size="md">
        <div className="space-y-4">
          <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))] flex items-center gap-3">
            <span className="text-3xl">{selected?.icon}</span>
            <div>
              <p className="text-sm font-bold text-[rgb(var(--c-text))]">{selected?.label}</p>
              <p className="text-xs text-[rgb(var(--c-muted))]">Est. generation time: {selected?.time}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Report Period">
              <Select value={genForm.period} onChange={e=>setGenForm(p=>({...p,period:e.target.value}))}>
                {PERIODS.map(p=><option key={p}>{p}</option>)}
              </Select>
            </FormField>
            <FormField label="Export Format">
              <Select value={genForm.format} onChange={e=>setGenForm(p=>({...p,format:e.target.value}))}>
                {FORMATS.map(f=><option key={f}>{f}</option>)}
              </Select>
            </FormField>
          </div>
          {genForm.period === 'Custom' && (
            <div className="grid grid-cols-2 gap-4">
              <FormField label="From"><Input type="date" value={genForm.dateFrom} onChange={e=>setGenForm(p=>({...p,dateFrom:e.target.value}))}/></FormField>
              <FormField label="To"><Input type="date" value={genForm.dateTo} onChange={e=>setGenForm(p=>({...p,dateTo:e.target.value}))}/></FormField>
            </div>
          )}
          <FormField label="Email Report To (optional)" hint="Separate multiple with commas">
            <Input type="email" value={genForm.emailTo} onChange={e=>setGenForm(p=>({...p,emailTo:e.target.value}))} placeholder="manager@farm.com"/>
          </FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setGenOpen(false)}>Cancel</Button>
            <Button onClick={handleGenerate} loading={generating} icon={generating ? undefined : <BarChart2 className="w-4 h-4"/>}>
              {generating ? 'Generating...' : 'Generate Report'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* PREVIEW MODAL */}
      <Modal isOpen={previewOpen} onClose={()=>setPreviewOpen(false)} title={`Report Preview: ${selected?.label}`} subtitle={`Period: ${genForm.period} · Format: ${genForm.format}`} size="2xl">
        {generated && (
          <div className="space-y-5">
            {/* Report Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl text-white">
              <div>
                <div className="flex items-center gap-2 mb-1"><span className="text-2xl">{selected?.icon}</span><p className="text-xl font-extrabold">{selected?.label}</p></div>
                <p className="text-green-100 text-sm">Generated: {new Date().toLocaleString()} · Period: {genForm.period}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge color="green" className="bg-white/20 text-white border-white/30">Agrifuture v10.0</Badge>
                <p className="text-green-200 text-xs">Farm Management Report</p>
              </div>
            </div>

            {/* KPI Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {generated.kpis?.map((kpi, i) => (
                <div key={i} className="bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-center">
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{kpi.label}</p>
                  <p className={`text-2xl font-extrabold text-${kpi.color||'green'}-600`}>{kpi.value}</p>
                  {kpi.change !== undefined && <p className={`text-[9px] font-bold ${kpi.change>=0?'text-green-500':'text-red-500'}`}>{kpi.change>=0?'▲':'▼'}{Math.abs(kpi.change)}% vs prev</p>}
                </div>
              ))}
            </div>

            {/* Main Chart */}
            {generated.chartData && (
              <DataCard title={generated.chartTitle||'Data Overview'}>
                <ResponsiveContainer width="100%" height={220}>
                  <ComposedChart data={generated.chartData}>
                    <XAxis dataKey={generated.xKey||'label'} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <Tooltip content={<CT/>}/>
                    <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                    {generated.bars?.map((b,i)=><Bar key={b.key} dataKey={b.key} name={b.name} fill={COLORS[i%COLORS.length]} radius={[4,4,0,0]} barSize={24}/>)}
                    {generated.lines?.map((l,i)=><Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={COLORS[(generated.bars?.length||0)+i%COLORS.length]} strokeWidth={2} dot={false}/>)}
                  </ComposedChart>
                </ResponsiveContainer>
              </DataCard>
            )}

            {/* Data Table */}
            {generated.tableData && (
              <DataCard title={generated.tableTitle||'Detailed Data'}>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                      {generated.tableHeaders?.map(h=><th key={h} className="px-3 py-2 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                    </tr></thead>
                    <tbody className="divide-y divide-[rgb(var(--c-border))]">
                      {generated.tableData.map((row, i) => (
                        <tr key={i} className="hover:bg-[rgb(var(--c-bg))] transition">
                          {Object.values(row).map((v, j) => <td key={j} className="px-3 py-2.5 text-[rgb(var(--c-text))]">{v}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </DataCard>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-2 border-t border-[rgb(var(--c-border))]">
              {FORMATS.map(f => (
                <Button key={f} variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={()=>handleDownload(f)}>Download {f}</Button>
              ))}
              <Button variant="secondary" size="sm" icon={<Mail className="w-4 h-4"/>} onClick={()=>toast.success('Report emailed!')}>Email</Button>
              <Button variant="secondary" size="sm" icon={<Printer className="w-4 h-4"/>} onClick={()=>toast.success('Opening print dialog...')}>Print</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* SCHEDULE MODAL */}
      <Modal isOpen={scheduleOpen} onClose={()=>setScheduleOpen(false)} title="Schedule Automated Report" subtitle="Deliver reports to your inbox on a regular schedule" size="md">
        <div className="space-y-4">
          <FormField label="Report Type">
            <Select value={schedForm.reportId} onChange={e=>setSchedForm(p=>({...p,reportId:e.target.value}))}>
              {REPORT_TYPES.map(r=><option key={r.id} value={r.id}>{r.icon} {r.label}</option>)}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Frequency">
              <Select value={schedForm.frequency} onChange={e=>setSchedForm(p=>({...p,frequency:e.target.value}))}>
                {['daily','weekly','bi-weekly','monthly'].map(f=><option key={f} className="capitalize">{f}</option>)}
              </Select>
            </FormField>
            {schedForm.frequency === 'weekly' && (
              <FormField label="Day of Week">
                <Select value={schedForm.dayOfWeek} onChange={e=>setSchedForm(p=>({...p,dayOfWeek:e.target.value}))}>
                  {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d=><option key={d}>{d}</option>)}
                </Select>
              </FormField>
            )}
            <FormField label="Send Time">
              <Input type="time" value={schedForm.time} onChange={e=>setSchedForm(p=>({...p,time:e.target.value}))}/>
            </FormField>
            <FormField label="Format">
              <Select value={schedForm.format} onChange={e=>setSchedForm(p=>({...p,format:e.target.value}))}>
                {FORMATS.map(f=><option key={f}>{f}</option>)}
              </Select>
            </FormField>
          </div>
          <FormField label="Email Recipients" required>
            <Input type="email" value={schedForm.emailTo} onChange={e=>setSchedForm(p=>({...p,emailTo:e.target.value}))} placeholder="manager@farm.com, owner@farm.com"/>
          </FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setScheduleOpen(false)}>Cancel</Button>
            <Button onClick={handleSchedule} icon={<Clock className="w-4 h-4"/>}>Schedule Report</Button>
          </div>
        </div>
      </Modal>
      {tab === 'ai_report' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤖 AI Report Writer" message="Describe the report you need in plain language. The AI will gather data from all modules and write a professional narrative report with charts." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="💬 Describe Your Report">
              <div className="space-y-4">
                <FormField label="Report Type"><Select>
                  <option>Executive Farm Summary</option>
                  <option>Investor / Bank Report</option>
                  <option>Season-End Analysis</option>
                  <option>Compliance & Audit Report</option>
                  <option>Carbon Impact Report</option>
                  <option>Custom (describe below)</option>
                </Select></FormField>
                <FormField label="Period Covered"><Select>
                  <option>October 2023</option>
                  <option>Q3 2023 (Jul–Sep)</option>
                  <option>Jan–Oct 2023 (YTD)</option>
                  <option>Full Year 2022/23</option>
                  <option>Custom range</option>
                </Select></FormField>
                <FormField label="Target Audience"><Select>
                  <option>Internal (farm team)</option>
                  <option>Bank / Lender</option>
                  <option>Investor / Board</option>
                  <option>Government regulator</option>
                  <option>NGO / Development partner</option>
                </Select></FormField>
                <FormField label="What to Include">
                  <div className="space-y-2">
                    {[
                      ['financial','Financial Performance'],['yield','Crop Yield & Quality'],['water','Water & Irrigation'],
                      ['pest','Pest & Disease Log'],['carbon','Carbon & Sustainability'],['equipment','Equipment & Assets'],
                      ['labour','Labour & Productivity'],['compliance','Compliance & Certifications'],
                    ].map(([k,l]) => (
                      <label key={k} className="flex items-center gap-2 text-xs cursor-pointer">
                        <input type="checkbox" defaultChecked={['financial','yield','water'].includes(k)} className="w-3 h-3"/>
                        <span>{l}</span>
                      </label>
                    ))}
                  </div>
                </FormField>
                <FormField label="Special Instructions (optional)">
                  <Textarea rows={3} placeholder="e.g. Focus on ROI from irrigation investment. Highlight Field X performance. Include comparison to last season." />
                </FormField>
                <Button fullWidth onClick={() => toast.success('🤖 AI Report generating — ready in 30 seconds')}>Generate AI Report</Button>
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="📄 Recently AI-Generated Reports">
                <div className="space-y-3">
                  {[
                    { title:'Q3 2023 Executive Farm Summary', generated:'Oct 5, 2023', pages:12, audience:'Bank (BOA)', size:'2.4 MB', ai:true },
                    { title:'Investor Update — Season 2022/23', generated:'Sep 20, 2023', pages:18, audience:'Investor/Board', size:'4.1 MB', ai:true },
                    { title:'Carbon Impact Report — Q3', generated:'Oct 2, 2023', pages:8, audience:'Verra Registry', size:'1.8 MB', ai:true },
                    { title:'Season-End Analysis — 2022/23', generated:'Sep 1, 2023', pages:24, audience:'Internal', size:'5.6 MB', ai:true },
                  ].map(r => (
                    <div key={r.title} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl hover:bg-[rgb(var(--c-border))]/20 transition group">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xl shrink-0">📄</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{r.title}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{r.generated} · {r.pages} pages · {r.size} · For: {r.audience}</p>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button onClick={() => toast.success(`Viewing: ${r.title}`)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg text-xs">👁</button>
                        <button onClick={() => toast.success(`Downloading: ${r.title}`)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg text-xs">⬇</button>
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="🎨 Report Quality Preview">
                <div className="bg-white dark:bg-gray-800 border border-[rgb(var(--c-border))] rounded-xl p-4 text-xs space-y-2 shadow-inner">
                  <div className="flex items-center justify-between border-b pb-2">
                    <div>
                      <p className="font-black text-sm">Agrifuture Farm</p>
                      <p className="text-[9px] text-gray-400">Q3 2023 Executive Summary · AI-Generated</p>
                    </div>
                    <span className="text-2xl">🌾</span>
                  </div>
                  <p className="font-bold text-green-600 text-[10px] uppercase">Executive Overview</p>
                  <p className="text-[9px] text-gray-500 leading-relaxed">Q3 2023 represented a strong recovery quarter for Agrifuture Farm, with total harvest reaching <strong>1,456 kg</strong> across 6 active fields — a <strong>25% increase</strong> versus Q3 2022. Revenue of <strong>$12,840</strong> exceeded forecast by 18%, driven primarily by higher chilli and tomato prices. Water efficiency improved 8% through drip irrigation expansion. One pest incident (aphids, Field X) was successfully contained without yield loss.</p>
                  <div className="grid grid-cols-3 gap-1 mt-2">
                    {[['Revenue','$12,840','↑18%'],['Harvest','1,456kg','↑25%'],['Efficiency','82%','↑8%']].map(([l,v,c]) => (
                      <div key={l} className="bg-green-50 dark:bg-green-900/10 rounded-lg p-1.5 text-center">
                        <p className="font-black text-[10px] text-green-700">{v}</p>
                        <p className="text-[7px] text-green-500">{l} {c}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[7px] text-gray-300 text-right">Powered by Agrifuture AI · v12.0 Horizon</p>
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}

      {tab === 'distribution' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">📤 Report Distribution</h3><p className="text-xs text-[rgb(var(--c-muted))]">Schedule automatic report delivery to stakeholders via email, WhatsApp, or portal</p></div>
            <Button size="sm" onClick={() => toast.success('New distribution rule created')}>Add Distribution Rule</Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Rules','8 automated','green'],['Reports Sent (30d)','24','blue'],['Recipients','6 stakeholders','teal'],['Next Send','Tomorrow 07:00','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Distribution Rules">
            <div className="space-y-3">
              {[
                { report:'Daily Farm Summary', recipients:['Farm Manager (SMS)','Head Agronomist (Email)'], freq:'Daily 07:00 WAT', format:'PDF + WhatsApp summary', status:'active', lastSent:'Today 07:00' },
                { report:'Weekly Financial Report', recipients:['Farm Owner (Email)','Accountant (Email)'], freq:'Every Monday 09:00', format:'Excel + PDF', status:'active', lastSent:'Oct 9' },
                { report:'Monthly Compliance Report', recipients:['NAFDAC Portal','GlobalG.A.P. Auditor'], freq:'1st of month', format:'PDF', status:'active', lastSent:'Oct 1' },
                { report:'Q3 Investor Report', recipients:['John Okafor <john@invest.com>','NGO Partner'], freq:'Quarterly', format:'Full PDF report', status:'active', lastSent:'Oct 5' },
                { report:'Pest Alert (instant)', recipients:['All farm staff (SMS + WhatsApp)','Agronomist (Email)'], freq:'Triggered: Pest alert raised', format:'Push notification', status:'active', lastSent:'Oct 3' },
                { report:'Sensor Alert (instant)', recipients:['Farm Manager (SMS)','Equipment team (App)'], freq:'Triggered: Sensor offline >30min', format:'Push notification', status:'active', lastSent:'Today 06:12' },
                { report:'Annual Tax Report', recipients:['Accountant (Email)','Farm Owner'], freq:'Jan 15 annually', format:'Excel + PDF', status:'active', lastSent:'Jan 15, 2023' },
                { report:'Carbon MRV Quarterly', recipients:['South Pole GmbH (Email)','Verra Portal'], freq:'1st of Jan/Apr/Jul/Oct', format:'PDF + CSV data', status:'paused', lastSent:'Oct 5' },
              ].map((rule, i) => (
                <div key={i} className={`flex items-start gap-3 p-3.5 rounded-xl border ${rule.status === 'paused' ? 'border-amber-200 bg-amber-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${rule.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-amber-400'}`}/>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-extrabold text-xs">{rule.report}</p>
                      <Badge color={rule.status === 'active' ? 'green' : 'amber'} size="xs">{rule.status}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-1">
                      {rule.recipients.map(r => <span key={r} className="text-[8px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded-full text-[rgb(var(--c-muted))]">{r}</span>)}
                    </div>
                    <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                      <span>⏰ {rule.freq}</span><span>📎 {rule.format}</span><span>Last: {rule.lastSent}</span>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => toast.success(`Sent now: ${rule.report}`)} className="text-[9px] text-green-600 hover:underline font-bold">Send Now</button>
                    <span className="text-[rgb(var(--c-border))]">·</span>
                    <button onClick={() => toast.success(`Edit: ${rule.report}`)} className="text-[9px] text-blue-600 hover:underline font-bold">Edit</button>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'benchmarks' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 Farm Performance Benchmarking" message="See how your farm compares to regional and national averages across key performance indicators. Data from 1,200+ farms in Nigeria and West Africa." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Overall Rank','Top 22% Nigeria','green'],['Yield Performance','Above average','teal'],['Financial Efficiency','Top 35%','blue'],['Sustainability Score','Top 18%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Your Farm vs Nigerian Average">
              <div className="space-y-4">
                {[
                  { kpi:'Rice Yield (t/ha)', yours:5.2, national:3.8, unit:'t/ha', better:true },
                  { kpi:'Water Use Efficiency', yours:1.82, national:1.24, unit:'kg/L', better:true },
                  { kpi:'Input Cost per kg Produced', yours:0.48, national:0.62, unit:'$/kg', better:true },
                  { kpi:'Net Farm Income (per ha)', yours:2840, national:1840, unit:'$/ha', better:true },
                  { kpi:'Pest Damage Rate', yours:8, national:12, unit:'% yield loss', better:true },
                  { kpi:'Crop Diversification Index', yours:0.72, national:0.48, unit:'score', better:true },
                  { kpi:'Labour Productivity', yours:284, national:210, unit:'kg/worker/day', better:true },
                  { kpi:'Carbon Intensity', yours:1.24, national:1.86, unit:'tCO₂e/ha', better:true },
                ].map(b => (
                  <div key={b.kpi}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-[rgb(var(--c-text))]">{b.kpi}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-green-600">{b.yours} {b.unit}</span>
                        <span className="text-[rgb(var(--c-muted))]">Avg: {b.national}</span>
                        <Badge color="green" size="xs">↑ Above</Badge>
                      </div>
                    </div>
                    <div className="relative h-2 bg-[rgb(var(--c-border))] rounded-full">
                      <div className="absolute h-full bg-blue-300 rounded-full opacity-60" style={{ width:`${(b.national/Math.max(b.yours,b.national))*100}%` }}/>
                      <div className="absolute h-full bg-green-500 rounded-full" style={{ width:`${(b.yours/Math.max(b.yours,b.national))*100}%` }}/>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🏆 Performance Badge Collection">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { badge:'🌾 High Yield Farmer', level:'Gold', desc:'Top 15% rice yield in Nigeria', earned:true },
                  { badge:'💧 Water Champion', level:'Silver', desc:'30%+ better water efficiency', earned:true },
                  { badge:'🌿 Carbon Leader', level:'Gold', desc:'Top 20% sustainability score', earned:true },
                  { badge:'🏆 Elite Farm Nigeria', level:'Gold', desc:'Top 10% overall performance', earned:false, progress:78 },
                  { badge:'📊 Data-Driven Farmer', level:'Platinum', desc:'100% digital records for 12mo', earned:true },
                  { badge:'🔬 Science Farmer', level:'Silver', desc:'Soil tested every 6 months', earned:true },
                  { badge:'📈 Profitable 3yr+', level:'Gold', desc:'Positive net income 3 consecutive years', earned:true },
                  { badge:'🤖 AI Early Adopter', level:'Bronze', desc:'Using AI recommendations daily', earned:true },
                ].map(b => (
                  <div key={b.badge} className={`p-3 rounded-xl border text-center ${b.earned ? 'border-amber-200 bg-amber-50/20' : 'border-[rgb(var(--c-border))] opacity-50'}`}>
                    <p className="text-2xl mb-1">{b.badge.split(' ')[0]}</p>
                    <p className="text-[10px] font-extrabold">{b.badge.split(' ').slice(1).join(' ')}</p>
                    <Badge color={b.level === 'Platinum' ? 'purple' : b.level === 'Gold' ? 'amber' : b.level === 'Silver' ? 'blue' : 'teal'} size="xs">{b.level}</Badge>
                    <p className="text-[8px] text-[rgb(var(--c-muted))] mt-1">{b.desc}</p>
                    {!b.earned && b.progress && <ProgressBar value={b.progress} max={100} color="amber" height="h-1.5" showPct className="mt-2"/>}
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}


      {tab === 'report_analytics' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 Report Usage Analytics" message="Track which reports are used most, who views them, and how they impact farm decisions." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Reports Generated (Oct)','28','green'],['Unique Recipients','12','teal'],['Most Requested','Field Activity Log','blue'],['Avg Generation Time','2.4s','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 Report Catalogue — Most Used">
            <DataTable
              columns={[
                {key:'report',label:'Report Name'},
                {key:'category',label:'Category',render:v=><Badge color="blue" size="xs">{v}</Badge>},
                {key:'frequency',label:'Frequency'},
                {key:'last_gen',label:'Last Generated'},
                {key:'recipients',label:'Recipients'},
                {key:'pages',label:'Pages'},
                {key:'action',label:'Generate',sortable:false,render:(v,r)=><button onClick={()=>toast.success('Generating: '+r.report)} className="text-[9px] font-bold text-green-600 hover:underline">Run Now</button>},
              ]}
              rows={[
                {report:'Daily Farm Activity Log',category:'Operations',frequency:'Daily 17:30',last_gen:'Today',recipients:'Farm Manager, Owner',pages:2,action:null},
                {report:'Weekly Field Status Report',category:'Agronomy',frequency:'Every Monday',last_gen:'Oct 9',recipients:'Farm Manager, Agronomist',pages:4,action:null},
                {report:'Monthly Financial Summary',category:'Finance',frequency:'1st of month',last_gen:'Oct 1',recipients:'Owner, Accountant, BOA',pages:6,action:null},
                {report:'Pest & Disease Weekly',category:'Agronomy',frequency:'Every Friday',last_gen:'Oct 13',recipients:'Agronomist, Manager',pages:3,action:null},
                {report:'Harvest Batch Certificate',category:'Traceability',frequency:'Per harvest',last_gen:'Oct 15',recipients:'Buyers, NAFDAC',pages:2,action:null},
                {report:'Quarterly Compliance Report',category:'Compliance',frequency:'Quarterly',last_gen:'Sep 30',recipients:'Manager, Regulator (on request)',pages:8,action:null},
                {report:'Loan/Investor Dashboard',category:'Finance',frequency:'Monthly',last_gen:'Oct 1',recipients:'BOA, Owner',pages:3,action:null},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'scheduled_reports' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📅 Scheduled Report Delivery" message="Set up automated report generation and distribution to stakeholders on a regular schedule." dismissible/>
          <DataCard title="📅 Report Schedule Configuration">
            <div className="space-y-3">
              {[
                {name:'Weekly Farm Summary',freq:'Every Monday 07:00',recipients:['Farm Manager','Farm Owner (WhatsApp)'],format:'PDF + WhatsApp summary',last_sent:'Oct 9',next_send:'Oct 16',status:'active'},
                {name:'Monthly Financial Report',freq:'1st of each month',recipients:['Farm Owner','Accountant','BOA Relationship Manager (email)'],format:'PDF (full)',last_sent:'Oct 1',next_send:'Nov 1',status:'active'},
                {name:'Quarterly Compliance Report',freq:'Every 3 months',recipients:['Farm Owner','GlobalG.A.P. Auditor (on request)'],format:'PDF + Excel data export',last_sent:'Sep 30',next_send:'Dec 31',status:'active'},
                {name:'Daily Sensor Report',freq:'Every day at 18:00',recipients:['Farm Manager (app notification)'],format:'In-app digest',last_sent:'Today 18:00',next_send:'Tomorrow 18:00',status:'active'},
                {name:'Post-Harvest Quality Report',freq:'After each harvest batch',recipients:['Buyer (email)','Farm records'],format:'PDF',last_sent:'Oct 14 (BATCH-2411)',next_send:'After next harvest',status:'active'},
                {name:'NAFDAC Activity Report',freq:'Monthly (end of month)',recipients:['Internal + Available for regulator'],format:'PDF',last_sent:'Sep 30',next_send:'Oct 31',status:'active'},
              ].map(r => (
                <div key={r.name} className="flex items-start gap-4 p-3.5 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0 mt-1.5"/>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-extrabold text-sm">{r.name}</p>
                      <Badge color="teal" size="xs">{r.freq}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-1">
                      {r.recipients.map(rec => <Badge key={rec} color="gray" size="xs">{rec}</Badge>)}
                    </div>
                    <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                      <span>Format: {r.format}</span>
                      <span>Last sent: {r.last_sent}</span>
                      <span className="font-bold text-green-600">Next: {r.next_send}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => toast.success(`${r.name} sent manually`)} className="text-[9px] font-bold text-blue-600 hover:underline">Send Now</button>
                    <button onClick={() => toast.success(`${r.name} edited`)} className="text-[9px] font-bold text-green-600 hover:underline">Edit</button>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" className="mt-3" onClick={() => toast.success('New schedule created')}>Add Report Schedule</Button>
          </DataCard>
        </div>
      )}

    </div>
  );
}

function buildPreviewData(report) {
  const base = {
    farm_summary: {
      kpis: [{label:'Total Fields',value:'6',color:'green',change:0},{label:'Active Crops',value:'4',color:'blue',change:33},{label:'Monthly Revenue',value:'$18,420',color:'green',change:12},{label:'Team Members',value:'6',color:'purple',change:0}],
      chartTitle:'Monthly Revenue vs Cost', chartData:[{label:'Jun',revenue:14200,cost:8400},{label:'Jul',revenue:16800,cost:9200},{label:'Aug',revenue:15400,cost:8800},{label:'Sep',revenue:18420,cost:10200},{label:'Oct',revenue:0,cost:0}],
      bars:[{key:'revenue',name:'Revenue ($)'},{key:'cost',name:'Cost ($)'}],
      tableTitle:'Field Performance Summary', tableHeaders:['Field','Crop','Area','Health%','Status','Revenue'],
      tableData:[{field:'Field X',crop:'Rice',area:'4.2 ha',health:'92%',status:'Active',rev:'$4,200'},{field:'Field M',crop:'Maize',area:'3.8 ha',health:'88%',status:'Active',rev:'$2,120'},{field:'Field Z',crop:'Cabbage',area:'2.1 ha',health:'95%',status:'Active',rev:'$3,800'}],
    },
    yield_analysis: {
      kpis:[{label:'Total Yield',value:'15,670 kg',color:'green',change:8},{label:'Avg Efficiency',value:'94%',color:'blue',change:4},{label:'Best Crop',value:'Tomato',color:'teal',change:0},{label:'Yield Gap',value:'620 kg',color:'amber',change:-12}],
      chartTitle:'Actual vs Target Yield by Crop', chartData:[{label:'Rice',target:4200,actual:4450},{label:'Maize',target:3800,actual:3420},{label:'Tomato',target:6000,actual:5800},{label:'Cabbage',target:8500,actual:0}],
      bars:[{key:'target',name:'Target (kg)'},{key:'actual',name:'Actual (kg)'}],
      tableTitle:'Yield Detail', tableHeaders:['Crop','Field','Target (kg)','Actual (kg)','Achievement %','Grade A%'],
      tableData:[{crop:'Rice',field:'Field X',target:'4,200',actual:'4,450',pct:'106%',grade:'72%'},{crop:'Maize',field:'Field M',target:'3,800',actual:'3,420',pct:'90%',grade:'53%'},{crop:'Tomato',field:'Field X',target:'6,000',actual:'5,800',pct:'97%',grade:'83%'}],
    },
    financial_pl: {
      kpis:[{label:'Gross Revenue',value:'$52,840',color:'green',change:15},{label:'Total Costs',value:'$28,420',color:'red',change:8},{label:'Net Profit',value:'$24,420',color:'green',change:22},{label:'Margin',value:'46.2%',color:'teal',change:3}],
      chartTitle:'Monthly P&L', chartData:[{label:'Jul',revenue:16800,cost:9200,profit:7600},{label:'Aug',revenue:15400,cost:8800,profit:6600},{label:'Sep',revenue:18420,cost:10200,profit:8220},{label:'Oct',revenue:2220,cost:0,profit:0}],
      bars:[{key:'revenue',name:'Revenue'},{key:'cost',name:'Costs'}], lines:[{key:'profit',name:'Net Profit'}],
      tableTitle:'Cost Breakdown', tableHeaders:['Category','Amount','% of Total','vs Budget'],
      tableData:[{cat:'Labor',amt:'$12,400',pct:'43.6%',vs:'+2%'},{cat:'Inputs/Seeds',amt:'$6,200',pct:'21.8%',vs:'-5%'},{cat:'Equipment',amt:'$4,800',pct:'16.9%',vs:'+8%'},{cat:'Water/Irrigation',amt:'$2,100',pct:'7.4%',vs:'-3%'},{cat:'Other',amt:'$2,920',pct:'10.3%',vs:'+1%'}],
    },
  };
  return base[report.id] || base.farm_summary;
}

const mockHistory = [
  {_id:'r1',reportId:'farm_summary',label:'Farm Summary',period:'September 2023',format:'PDF',date:'Oct 1, 2023',generatedBy:'James Mason'},
  {_id:'r2',reportId:'yield_analysis',label:'Yield Analysis',period:'Q3 2023',format:'Excel',date:'Oct 1, 2023',generatedBy:'Sarah Johnson'},
  {_id:'r3',reportId:'financial_pl',label:'P&L Statement',period:'September 2023',format:'PDF',date:'Oct 2, 2023',generatedBy:'Ngozi Adeyemi'},
  {_id:'r4',reportId:'water_efficiency',label:'Water Efficiency',period:'This Month',format:'CSV',date:'Sep 28, 2023',generatedBy:'Aisha Bello'},
];
const mockSchedules = [
  {_id:'s1',reportId:'farm_summary',reportLabel:'Farm Summary',reportIcon:'🌾',frequency:'weekly',dayOfWeek:'Monday',time:'08:00',format:'PDF',emailTo:'james@farm.ng',active:true,nextRun:'Oct 9, 2023'},
  {_id:'s2',reportId:'financial_pl',reportLabel:'P&L Statement',reportIcon:'💰',frequency:'monthly',dayOfWeek:'',time:'09:00',format:'Excel',emailTo:'ngozi@farm.ng',active:true,nextRun:'Nov 1, 2023'},
];
