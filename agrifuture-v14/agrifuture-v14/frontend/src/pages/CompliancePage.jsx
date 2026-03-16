import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Eye, Download, ShieldCheck, AlertTriangle, CheckCircle, Clock, FileText, Award, Calendar, RefreshCw, Search, TrendingUp, XCircle, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput, Timeline, Pagination , DataTable } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const COMPLIANCE_TYPES = ['pesticide_usage','water_permit','labor_law','land_use','food_safety','environmental','export_cert','organic_cert','insurance','tax'];
const CERT_STATUSES = ['valid','expired','expiring_soon','pending','not_applicable'];
const INCIDENT_TYPES = ['chemical_spill','worker_injury','water_contamination','crop_loss','equipment_accident','fire','theft','pest_outbreak','flood'];
const SEVERITY_LEVELS = ['low','medium','high','critical'];
const REGULATORY_BODIES = ['NAFDAC','SON','FMARD','NESREA','NITDA','State ADP','NASC','NPC','FEPA'];

const STATUS_COLORS = { valid:'green', expired:'red', expiring_soon:'amber', pending:'blue', not_applicable:'gray' };
const SEVERITY_COLORS = { low:'green', medium:'amber', high:'red', critical:'red' };
const TYPE_ICONS = { pesticide_usage:'🧪', water_permit:'💧', labor_law:'👷', land_use:'🗺️', food_safety:'🍽️', environmental:'🌿', export_cert:'🌍', organic_cert:'🌱', insurance:'🛡️', tax:'💰' };

const DEFAULT_CERT = { type:'pesticide_usage', name:'', issuer:'', referenceNo:'', issueDate:'', expiryDate:'', status:'valid', notes:'', renewalCost:0, regulatoryBody:'' };
const DEFAULT_INCIDENT = { type:'chemical_spill', title:'', date:new Date().toISOString().split('T')[0], severity:'medium', description:'', location:'', affectedArea:'', immediateAction:'', status:'open', reportedBy:'', reportedToAuthorities:false };
const DEFAULT_CHECKLIST = { name:'', category:'', dueDate:'', assignedTo:'', priority:'normal', notes:'', completed:false };

export default function CompliancePage() {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [certs, setCerts] = useState(mockCerts);
  const [incidents, setIncidents] = useState(mockIncidents);
  const [checklist, setChecklist] = useState(mockChecklist);
  const [certOpen, setCertOpen] = useState(false);
  const [incidentOpen, setIncidentOpen] = useState(false);
  const [checkOpen, setCheckOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [incidentDetailOpen, setIncidentDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [certForm, setCertForm] = useState(DEFAULT_CERT);
  const [incForm, setIncForm] = useState(DEFAULT_INCIDENT);
  const [checkForm, setCheckForm] = useState(DEFAULT_CHECKLIST);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const setCF = (k,v) => setCertForm(p=>({...p,[k]:v}));
  const setIF = (k,v) => setIncForm(p=>({...p,[k]:v}));

  const filteredCerts = useMemo(() => certs.filter(c => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterType && c.type !== filterType) return false;
    if (filterStatus && c.status !== filterStatus) return false;
    return true;
  }), [certs, search, filterType, filterStatus]);

  const stats = useMemo(() => {
    const today = new Date();
    const in30Days = new Date(today.getTime() + 30*86400000);
    return {
      valid: certs.filter(c=>c.status==='valid').length,
      expired: certs.filter(c=>c.status==='expired').length,
      expiringSoon: certs.filter(c=>c.expiryDate && new Date(c.expiryDate) <= in30Days && new Date(c.expiryDate) > today).length,
      openIncidents: incidents.filter(i=>i.status==='open'||i.status==='investigating').length,
      checklistPending: checklist.filter(c=>!c.completed).length,
      score: Math.round((certs.filter(c=>c.status==='valid').length/Math.max(certs.length,1))*100),
    };
  }, [certs, incidents, checklist]);

  const handleCreateCert = async () => {
    if (!certForm.name || !certForm.type) return toast.error('Name and type required.');
    setSaving(true);
    try {
      setCerts(p=>[{...certForm,_id:String(Date.now()),createdAt:new Date().toISOString()},...p]);
      setCertOpen(false); setCertForm(DEFAULT_CERT);
      toast.success('Certificate added!');
    } finally { setSaving(false); }
  };

  const handleCreateIncident = async () => {
    if (!incForm.title || !incForm.type) return toast.error('Title required.');
    setSaving(true);
    try {
      setIncidents(p=>[{...incForm,_id:String(Date.now()),createdAt:new Date().toISOString()},...p]);
      setIncidentOpen(false); setIncForm(DEFAULT_INCIDENT);
      toast.success('Incident reported!');
    } finally { setSaving(false); }
  };

  const handleCreateCheck = async () => {
    if (!checkForm.name) return toast.error('Task name required.');
    setSaving(true);
    try {
      setChecklist(p=>[{...checkForm,_id:String(Date.now())},...p]);
      setCheckOpen(false); setCheckForm(DEFAULT_CHECKLIST);
      toast.success('Compliance task added!');
    } finally { setSaving(false); }
  };

  const toggleCheck = (id) => {
    setChecklist(p=>p.map(c=>c._id===id?{...c,completed:!c.completed}:c));
    toast.success('Checklist updated!');
  };

  const CT = ({active,payload,label}) => { if(!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke||'currentColor'}}>{p.name}: {p.value}</p>)}</div>; };
  const COLORS = ['#22c55e','#ef4444','#f59e0b','#3b82f6','#8b5cf6','#6b7280'];

  const getDaysToExpiry = (expiryDate) => {
    if (!expiryDate) return null;
    return Math.round((new Date(expiryDate) - new Date()) / 86400000);
  };

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Compliance & Regulatory" subtitle="Track licenses, certifications, incidents, regulatory requirements, and farm compliance status"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={()=>toast.success('Compliance report exported!')}>Export Report</Button>
          <Button variant="secondary" size="sm" icon={<AlertTriangle className="w-4 h-4"/>} onClick={()=>{setIncForm(DEFAULT_INCIDENT);setIncidentOpen(true);}}>Report Incident</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>{setCertForm(DEFAULT_CERT);setCertOpen(true);}}>Add Certificate</Button>
        </>}
      />

      {stats.expired > 0 && <div className="mb-3"><AlertBanner type="error" title={`${stats.expired} expired certificate${stats.expired>1?'s':''}`} message="Expired licenses may affect farm operations and legal compliance." dismissible/></div>}
      {stats.expiringSoon > 0 && <div className="mb-3"><AlertBanner type="warning" title={`${stats.expiringSoon} certificate${stats.expiringSoon>1?'s':''} expiring within 30 days`} message="Renew soon to maintain compliance." dismissible/></div>}
      {stats.openIncidents > 0 && <div className="mb-4"><AlertBanner type="warning" title={`${stats.openIncidents} open incident${stats.openIncidents>1?'s':''} require attention`} message="Review and update incident status." dismissible/></div>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Compliance Score" value={`${stats.score}%`} color={stats.score>=80?'green':stats.score>=60?'amber':'red'}/>
        <StatCard label="Valid Certs" value={stats.valid} color="green"/>
        <StatCard label="Expired" value={stats.expired} color={stats.expired>0?'red':'green'}/>
        <StatCard label="Expiring Soon" value={stats.expiringSoon} color={stats.expiringSoon>0?'amber':'green'}/>
        <StatCard label="Open Incidents" value={stats.openIncidents} color={stats.openIncidents>0?'red':'green'}/>
        <StatCard label="Pending Tasks" value={stats.checklistPending} color={stats.checklistPending>0?'amber':'green'}/>
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'overview',label:'Overview'},{value:'certificates',label:'Certificates',count:certs.length},{value:'incidents',label:'Incidents',count:incidents.length},{value:'checklist',label:'Checklist',count:checklist.filter(c=>!c.completed).length},{value:'vault',label:'📂 Doc Vault'},{value:'regulatory',label:'📋 Regulatory'},{value:'carbon_comp',label:'🌍 Carbon Compliance'},{value:'trace_comp',label:'🔗 Traceability'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-5">
          {/* Compliance Score Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="Overall Compliance Score">
              <div className="flex flex-col items-center py-4">
                <div className="relative w-32 h-32">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="rgb(var(--c-border))" strokeWidth="12"/>
                    <circle cx="60" cy="60" r="50" fill="none"
                      stroke={stats.score>=80?'#16a34a':stats.score>=60?'#d97706':'#dc2626'}
                      strokeWidth="12" strokeLinecap="round"
                      strokeDasharray={`${2*Math.PI*50*stats.score/100} ${2*Math.PI*50}`}/>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className={`text-3xl font-extrabold ${stats.score>=80?'text-green-600':stats.score>=60?'text-amber-600':'text-red-600'}`}>{stats.score}%</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">Score</p>
                  </div>
                </div>
                <p className={`text-sm font-bold mt-3 ${stats.score>=80?'text-green-600':stats.score>=60?'text-amber-600':'text-red-600'}`}>
                  {stats.score>=80?'✅ Good Standing':stats.score>=60?'⚠️ Needs Attention':'❌ Critical Issues'}
                </p>
              </div>
            </DataCard>
            <DataCard title="Certificate Status Breakdown">
              <div className="flex items-center gap-4">
                <PieChart width={100} height={100}><Pie data={CERT_STATUSES.map(s=>({name:s,value:certs.filter(c=>c.status===s).length})).filter(d=>d.value>0)} cx={45} cy={45} innerRadius={28} outerRadius={45} dataKey="value" strokeWidth={0} paddingAngle={2}>{CERT_STATUSES.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie></PieChart>
                <div className="flex-1 space-y-1.5">
                  {CERT_STATUSES.map((s,i)=>{const n=certs.filter(c=>c.status===s).length;if(!n)return null;return(
                    <div key={s} className="flex items-center gap-1.5 text-xs"><span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:COLORS[i%COLORS.length]}}/><span className="flex-1 capitalize">{s.replace('_',' ')}</span><span className="font-bold">{n}</span></div>
                  );})}
                </div>
              </div>
            </DataCard>
            <DataCard title="Compliance Radar">
              <ResponsiveContainer width="100%" height={150}>
                <RadarChart data={COMPLIANCE_TYPES.slice(0,6).map(t=>{const c=certs.filter(x=>x.type===t);return{type:t.replace('_',' '),score:c.length>0&&c.some(x=>x.status==='valid')?100:c.length>0&&c.some(x=>x.status==='expiring_soon')?60:c.length>0?20:0};})}>
                  <PolarGrid stroke="rgb(var(--c-border))"/>
                  <PolarAngleAxis dataKey="type" tick={{fontSize:7,fill:'rgb(var(--c-muted))'}}/>
                  <Radar dataKey="score" stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} strokeWidth={1.5}/>
                </RadarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>

          {/* Expiring soon */}
          <DataCard title="🚨 Expiring / Action Required">
            <div className="space-y-2">
              {[...certs.filter(c=>c.status==='expired'), ...certs.filter(c=>c.status==='expiring_soon'), ...certs.filter(c=>c.status==='pending')].slice(0,6).map(c=>{
                const days = getDaysToExpiry(c.expiryDate);
                return (
                  <div key={c._id} className={`flex items-center gap-3 p-3 rounded-xl border ${c.status==='expired'?'border-red-200 bg-red-50 dark:bg-red-900/20':c.status==='expiring_soon'?'border-amber-200 bg-amber-50 dark:bg-amber-900/20':'border-blue-200 bg-blue-50 dark:bg-blue-900/20'}`}>
                    <span className="text-2xl">{TYPE_ICONS[c.type]||'📋'}</span>
                    <div className="flex-1">
                      <p className="font-bold text-sm text-[rgb(var(--c-text))]">{c.name}</p>
                      <p className="text-xs text-[rgb(var(--c-muted))]">{c.issuer} · Ref: {c.referenceNo||'—'}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge color={STATUS_COLORS[c.status]||'gray'} size="xs">{c.status.replace('_',' ')}</Badge>
                      {days !== null && <p className={`text-[10px] font-bold mt-0.5 ${days<0?'text-red-600':days<=30?'text-amber-600':'text-[rgb(var(--c-muted))]'}`}>{days<0?`${Math.abs(days)}d overdue`:`${days}d left`}</p>}
                    </div>
                    <Button size="xs" variant="secondary" onClick={()=>toast.success(`Renewal reminder set for ${c.name}`)}>Renew</Button>
                  </div>
                );
              })}
              {certs.filter(c=>c.status!=='valid'&&c.status!=='not_applicable').length===0 && (
                <div className="text-center py-6"><span className="text-3xl">✅</span><p className="text-sm font-bold text-green-600 mt-2">All certificates are up to date!</p></div>
              )}
            </div>
          </DataCard>
        </div>
      )}

      {/* CERTIFICATES TAB */}
      {tab === 'certificates' && (<>
        <FilterBar filters={[search,filterType,filterStatus]} onClear={()=>{setSearch('');setFilterType('');setFilterStatus('');}} resultCount={filteredCerts.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search certificates..." className="flex-1 min-w-44"/>
          <Select value={filterType} onChange={e=>setFilterType(e.target.value)} className="w-36"><option value="">All Types</option>{COMPLIANCE_TYPES.map(t=><option key={t} value={t}>{t.replace('_',' ')}</option>)}</Select>
          <Select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-36"><option value="">All Status</option>{CERT_STATUSES.map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCerts.map(c=>{
            const days = getDaysToExpiry(c.expiryDate);
            return (
              <div key={c._id} className={`bg-[rgb(var(--c-surface))] border-2 rounded-2xl p-4 hover:shadow-lg transition-all cursor-pointer ${c.status==='expired'?'border-red-300':c.status==='expiring_soon'?'border-amber-300':c.status==='valid'?'border-green-200':'border-[rgb(var(--c-border))]'}`}
                onClick={()=>{setSelected(c);setDetailOpen(true);}}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{TYPE_ICONS[c.type]||'📋'}</span>
                    <div>
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{c.name}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{c.type.replace('_',' ')} · {c.regulatoryBody||c.issuer||'—'}</p>
                    </div>
                  </div>
                  <Badge color={STATUS_COLORS[c.status]||'gray'} dot size="xs">{c.status.replace('_',' ')}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] text-[rgb(var(--c-muted))]">
                  <div><span className="font-bold text-[rgb(var(--c-text))]">Ref: </span>{c.referenceNo||'—'}</div>
                  <div><span className="font-bold text-[rgb(var(--c-text))]">Issued: </span>{c.issueDate||'—'}</div>
                  <div className="col-span-2">
                    <span className="font-bold text-[rgb(var(--c-text))]">Expiry: </span>
                    <span className={days!==null&&days<0?'text-red-600 font-bold':days!==null&&days<=30?'text-amber-600 font-bold':''}>{c.expiryDate||'No expiry'} {days!==null?`(${days<0?`${Math.abs(days)}d expired`:`${days}d left`})`:''}</span>
                  </div>
                </div>
                {days !== null && <ProgressBar value={Math.max(0,days)} max={365} color={days<0?'red':days<=30?'amber':'green'} height="h-1 mt-2"/>}
              </div>
            );
          })}
          {filteredCerts.length===0 && <div className="col-span-full"><EmptyState icon="📋" title="No certificates found" message="Add your first compliance certificate." action={()=>{setCertForm(DEFAULT_CERT);setCertOpen(true);}} actionLabel="Add Certificate"/></div>}
        </div>
      </>)}

      {/* INCIDENTS TAB */}
      {tab === 'incidents' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm font-bold text-[rgb(var(--c-text))]">{incidents.length} recorded incidents</p>
            <Button size="sm" icon={<AlertTriangle className="w-4 h-4"/>} onClick={()=>{setIncForm(DEFAULT_INCIDENT);setIncidentOpen(true);}}>Report Incident</Button>
          </div>
          {incidents.map(inc=>(
            <div key={inc._id} className={`bg-[rgb(var(--c-surface))] border-l-4 rounded-r-2xl p-4 cursor-pointer hover:shadow-md transition ${inc.severity==='critical'||inc.severity==='high'?'border-red-500 bg-red-50/50 dark:bg-red-900/10':inc.severity==='medium'?'border-amber-500 bg-amber-50/50 dark:bg-amber-900/10':'border-green-500'}`}
              onClick={()=>{setSelected(inc);setIncidentDetailOpen(true);}}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${inc.severity==='critical'?'bg-red-100':'inc.severity==='high'?bg-red-100':'bg-amber-100'}`}>⚠️</div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{inc.title}</p>
                      <Badge color={SEVERITY_COLORS[inc.severity]||'gray'} size="xs">{inc.severity}</Badge>
                      <Badge color={inc.status==='resolved'?'green':inc.status==='open'?'red':'amber'} size="xs">{inc.status}</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">📅 {inc.date} · 📍 {inc.location||'Farm'} · {inc.type.replace('_',' ')}</p>
                    {inc.description && <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5 line-clamp-1">{inc.description}</p>}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
                  <button onClick={e=>{e.stopPropagation();setSelected(inc);setDeleteOpen(true);}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
              </div>
              {inc.reportedToAuthorities && <div className="mt-2"><Badge color="red" size="xs">⚡ Reported to Authorities</Badge></div>}
            </div>
          ))}
          {incidents.length===0 && <EmptyState icon="✅" title="No incidents recorded" message="Report any compliance incidents here." action={()=>{setIncForm(DEFAULT_INCIDENT);setIncidentOpen(true);}} actionLabel="Report Incident"/>}
        </div>
      )}

      {/* CHECKLIST TAB */}
      {tab === 'checklist' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-bold text-[rgb(var(--c-text))]">Compliance Checklist</p>
              <p className="text-xs text-[rgb(var(--c-muted))]">{checklist.filter(c=>c.completed).length}/{checklist.length} tasks completed</p>
            </div>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={()=>{setCheckForm(DEFAULT_CHECKLIST);setCheckOpen(true);}}>Add Task</Button>
          </div>
          <ProgressBar value={checklist.filter(c=>c.completed).length} max={Math.max(checklist.length,1)} color="green" height="h-3"/>
          <div className="space-y-2">
            {checklist.map(c=>(
              <div key={c._id} className={`flex items-center gap-3 p-3.5 bg-[rgb(var(--c-surface))] border rounded-xl transition ${c.completed?'border-green-200 opacity-60':'border-[rgb(var(--c-border))]'}`}>
                <button onClick={()=>toggleCheck(c._id)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${c.completed?'bg-green-600 border-green-600':'border-gray-300 hover:border-green-500'}`}>
                  {c.completed && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>}
                </button>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${c.completed?'line-through text-[rgb(var(--c-muted))]':'text-[rgb(var(--c-text))]'}`}>{c.name}</p>
                  <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))] mt-0.5">
                    {c.category && <span>📁 {c.category}</span>}
                    {c.dueDate && <span className={new Date(c.dueDate)<new Date()&&!c.completed?'text-red-500 font-bold':''}>📅 {c.dueDate}</span>}
                    {c.assignedTo && <span>👤 {c.assignedTo}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {c.priority==='high' && <Badge color="red" size="xs">High</Badge>}
                  {c.priority==='critical' && <Badge color="red" size="xs" pulse>Critical</Badge>}
                  <button onClick={()=>{setChecklist(p=>p.filter(x=>x._id!==c._id));toast.success('Task removed.');}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3 h-3"/></button>
                </div>
              </div>
            ))}
            {checklist.length===0 && <EmptyState icon="✅" title="No checklist items" message="Add compliance tasks to track." action={()=>{setCheckForm(DEFAULT_CHECKLIST);setCheckOpen(true);}} actionLabel="Add Task"/>}
          </div>
        </div>
      )}

      {/* DOCUMENT VAULT */}
      {tab === 'vault' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Docs','23','blue'],['Expiring Soon','3','amber'],['Verified','18','green'],['Pending Review','2','gray']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {name:'Pesticide Applicator License',type:'License',size:'245 KB',uploaded:'2023-09-01',expiry:'2024-03-15',status:'verified',icon:'📜'},
              {name:'NAFDAC Agrochemical Permit',type:'Permit',size:'512 KB',uploaded:'2022-11-20',expiry:'2023-11-20',status:'expiring',icon:'🏛️'},
              {name:'ISO 22000 Food Safety Certificate',type:'Certificate',size:'1.2 MB',uploaded:'2023-06-01',expiry:'2024-06-01',status:'verified',icon:'🏅'},
              {name:'Environmental Impact Assessment',type:'Report',size:'3.8 MB',uploaded:'2023-01-15',expiry:'—',status:'verified',icon:'🌿'},
              {name:'Farm Insurance Policy 2023',type:'Insurance',size:'892 KB',uploaded:'2023-01-01',expiry:'2023-12-31',status:'expiring',icon:'🛡️'},
              {name:'Water Usage License',type:'License',size:'156 KB',uploaded:'2023-03-10',expiry:'2025-03-10',status:'verified',icon:'💧'},
              {name:'Workers Compensation Policy',type:'Insurance',size:'445 KB',uploaded:'2023-02-01',expiry:'2024-02-01',status:'verified',icon:'👷'},
              {name:'Land Title Deed — Field X',type:'Legal',size:'2.1 MB',uploaded:'2020-05-12',expiry:'—',status:'verified',icon:'🏡'},
              {name:'Organic Certification Draft',type:'Certificate',size:'—',uploaded:'—',expiry:'—',status:'pending',icon:'🌱'},
            ].map(doc=>(
              <div key={doc.name} className={`bg-[rgb(var(--c-surface))] border rounded-2xl p-4 ${doc.status==='expiring'?'border-amber-300':doc.status==='pending'?'border-dashed border-[rgb(var(--c-border))]':'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-2xl shrink-0">{doc.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-extrabold text-xs text-[rgb(var(--c-text))] leading-tight mb-1">{doc.name}</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge color={doc.type==='License'?'blue':doc.type==='Certificate'?'green':doc.type==='Insurance'?'purple':doc.type==='Legal'?'teal':'gray'} size="xs">{doc.type}</Badge>
                      <Badge color={doc.status==='verified'?'green':doc.status==='expiring'?'amber':'gray'} dot size="xs">{doc.status}</Badge>
                    </div>
                  </div>
                </div>
                <div className="space-y-1 text-[10px] text-[rgb(var(--c-muted))]">
                  {doc.size!=='—'&&<p>📁 {doc.size}</p>}
                  {doc.uploaded!=='—'&&<p>📅 Uploaded: {doc.uploaded}</p>}
                  {doc.expiry!=='—'&&<p className={doc.status==='expiring'?'text-amber-600 font-bold':''}>⏰ Expires: {doc.expiry}</p>}
                </div>
                <div className="flex gap-1 mt-3">
                  <button onClick={()=>toast.success('Opening document...')} className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-[rgb(var(--c-bg))] hover:bg-green-50 text-[rgb(var(--c-muted))] hover:text-green-600 transition">View</button>
                  <button onClick={()=>toast.success('Document downloaded!')} className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-[rgb(var(--c-bg))] hover:bg-blue-50 text-[rgb(var(--c-muted))] hover:text-blue-600 transition">Download</button>
                  <button onClick={()=>toast.success('Upload dialog opened!')} className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-[rgb(var(--c-bg))] hover:bg-purple-50 text-[rgb(var(--c-muted))] hover:text-purple-600 transition">Replace</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REGULATORY CALENDAR */}
      {tab === 'regulatory' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📋 Nigerian Agricultural Regulations">
              <div className="space-y-3">
                {[
                  {regulation:'NAFDAC Act — Agrochemical Registration',body:'NAFDAC',status:'compliant',lastAudit:'2023-06-15',nextReview:'2024-06-15',icon:'💊'},
                  {regulation:'Agricultural Quarantine Act',body:'NAQS',status:'compliant',lastAudit:'2023-08-01',nextReview:'2024-02-01',icon:'🚧'},
                  {regulation:'National Environmental Standards Act',body:'NESREA',status:'warning',lastAudit:'2022-11-20',nextReview:'2023-11-20',icon:'🌿'},
                  {regulation:'Fertilizer Control Act',body:'FCDA',status:'compliant',lastAudit:'2023-04-10',nextReview:'2024-04-10',icon:'🌱'},
                  {regulation:'Water Resources Act — Borehole Permit',body:'FMWR',status:'compliant',lastAudit:'2023-03-01',nextReview:'2025-03-01',icon:'💧'},
                  {regulation:'Workers Compensation Act',body:'NSITF',status:'compliant',lastAudit:'2023-01-15',nextReview:'2024-01-15',icon:'👷'},
                ].map(r=>(
                  <div key={r.regulation} className={`p-3 rounded-xl border ${r.status==='compliant'?'border-green-200 bg-green-50 dark:bg-green-900/10':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                    <div className="flex items-start gap-2 mb-1">
                      <span>{r.icon}</span>
                      <div className="flex-1">
                        <p className="text-xs font-extrabold text-[rgb(var(--c-text))]">{r.regulation}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">Authority: {r.body}</p>
                      </div>
                      <Badge color={r.status==='compliant'?'green':'amber'} dot size="xs">{r.status}</Badge>
                    </div>
                    <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                      <span>Last: {r.lastAudit}</span><span>Next: {r.nextReview}</span>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📅 Upcoming Compliance Deadlines">
              <div className="space-y-3">
                {[
                  {task:'NAFDAC Permit Renewal',deadline:'2023-11-20',daysLeft:22,priority:'critical',icon:'🏛️'},
                  {task:'Farm Insurance Renewal',deadline:'2023-12-31',daysLeft:63,priority:'high',icon:'🛡️'},
                  {task:'Annual Pesticide Use Report',deadline:'2024-01-15',daysLeft:78,priority:'medium',icon:'📊'},
                  {task:'Workers Comp Premium Q4',deadline:'2024-01-15',daysLeft:78,priority:'medium',icon:'👷'},
                  {task:'Environmental Compliance Audit',deadline:'2024-02-01',daysLeft:95,priority:'medium',icon:'🌿'},
                  {task:'ISO 22000 Surveillance Audit',deadline:'2024-03-01',daysLeft:124,priority:'low',icon:'🏅'},
                ].map(d=>(
                  <div key={d.task} className={`flex items-center gap-3 p-3 rounded-xl border ${d.priority==='critical'?'border-red-200 bg-red-50 dark:bg-red-900/10':d.priority==='high'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                    <span className="text-xl shrink-0">{d.icon}</span>
                    <div className="flex-1">
                      <p className="text-xs font-extrabold text-[rgb(var(--c-text))]">{d.task}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">📅 {d.deadline}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-extrabold ${d.priority==='critical'?'text-red-600':d.priority==='high'?'text-amber-600':'text-[rgb(var(--c-text))]'}`}>{d.daysLeft}d</p>
                      <Badge color={d.priority==='critical'?'red':d.priority==='high'?'amber':d.priority==='medium'?'blue':'gray'} size="xs">{d.priority}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* CARBON COMPLIANCE TAB */}
      {tab === 'carbon_comp' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌍 Carbon Compliance Framework" message="Nigeria adopted a National Carbon Market in 2023. Voluntary carbon compliance helps unlock premium market access and carbon credits." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Carbon Score','82/100','green'],['Verified Credits','2.1 tCO₂e','teal'],['Deforestation-Free','Verified','green'],['Reporting Compliant','Yes','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Carbon Obligations & Standards">
              <div className="space-y-3">
                {[
                  { standard:'EUDR (EU Deforestation Regulation)', status:'compliant', detail:'Farm boundary mapped & verified deforestation-free since 2020', deadline:'Dec 2024' },
                  { standard:'Nigeria VCM (Voluntary Carbon Market)', status:'registered', detail:'Farm registered on NBS carbon registry. Credits pending verification.', deadline:'Ongoing' },
                  { standard:'ISO 14064 GHG Accounting', status:'in_progress', detail:'Scope 1 & 2 emissions baseline being established', deadline:'Mar 2024' },
                  { standard:'RSPO (Sustainable Palm Oil)', status:'not_applicable', detail:'No oil palm operations on farm', deadline:'N/A' },
                ].map(s => (
                  <div key={s.standard} className={`p-3.5 rounded-xl border ${s.status==='compliant'||s.status==='registered'?'border-green-200 bg-green-50 dark:bg-green-900/10':s.status==='in_progress'?'border-blue-200 bg-blue-50 dark:bg-blue-900/10':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))]'}`}>
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-extrabold text-xs">{s.standard}</p>
                      <Badge color={s.status==='compliant'?'green':s.status==='registered'?'teal':s.status==='in_progress'?'blue':'gray'} size="xs">{s.status.replace('_',' ')}</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.detail}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">Deadline: {s.deadline}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🌿 Carbon Reduction Roadmap">
              <div className="space-y-3">
                {[
                  { target:'Reduce synthetic fertilizer by 20%', impact:'-1.2 tCO₂e/yr', status:'in_progress', pct:40 },
                  { target:'Solar-powered irrigation pumps', impact:'-0.8 tCO₂e/yr', status:'planned', pct:0 },
                  { target:'Agroforestry integration on field borders', impact:'+2.4 tCO₂e/yr sequestration', status:'in_progress', pct:60 },
                  { target:'Biochar soil amendment program', impact:'+1.1 tCO₂e/yr sequestration', status:'planned', pct:10 },
                  { target:'Zero-burn crop residue management', impact:'-0.6 tCO₂e/yr', status:'completed', pct:100 },
                ].map(t => (
                  <div key={t.target} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-[rgb(var(--c-text))]">{t.target}</span>
                      <Badge color={t.status==='completed'?'green':t.status==='in_progress'?'blue':'gray'} size="xs">{t.status.replace('_',' ')}</Badge>
                    </div>
                    <ProgressBar value={t.pct} max={100} color={t.status==='completed'?'green':t.status==='in_progress'?'blue':'gray'} height="h-1.5"/>
                    <p className="text-[9px] text-green-700 font-bold">{t.impact}</p>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* TRACEABILITY COMPLIANCE TAB */}
      {tab === 'trace_comp' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Traceable Batches','3 of 3','green'],['QR Codes Active','3','blue'],['Blockchain Verified','67%','purple'],['Export Ready','2 batches','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔗 Produce Traceability Compliance">
            <div className="space-y-3">
              {[
                { standard:'Codex Alimentarius (FAO/WHO)', status:'compliant', batches:3, detail:'All batches meet food safety traceability requirements' },
                { standard:'SON Nigeria Traceability Standard', status:'compliant', batches:3, detail:'Batch IDs, lot numbers and origin documented per SON guidelines' },
                { standard:'EU Food Safety Regulation (EC 178/2002)', status:'partial', batches:2, detail:'2 export-grade batches comply; 1 domestic batch excluded' },
                { standard:'GlobalG.A.P. Traceability', status:'in_progress', batches:0, detail:'Application submitted; field inspection scheduled for Nov 2023' },
                { standard:'Halal Traceability (NAFDAC)', status:'compliant', batches:3, detail:'All batches certified Halal-compatible by NAFDAC' },
              ].map(s => (
                <div key={s.standard} className={`flex items-start gap-3 p-3.5 rounded-xl border ${s.status==='compliant'?'border-green-200 bg-green-50 dark:bg-green-900/10':s.status==='partial'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-blue-200 bg-blue-50 dark:bg-blue-900/10'}`}>
                  <span className="text-xl">{s.status==='compliant'?'✅':s.status==='partial'?'⚠️':'🔄'}</span>
                  <div>
                    <p className="font-extrabold text-xs">{s.standard}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.detail}</p>
                    {s.batches > 0 && <p className="text-[9px] text-blue-600 font-bold mt-0.5">{s.batches} batch{s.batches > 1 ? 'es' : ''} covered</p>}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <Button size="sm" onClick={() => toast.success('Traceability report generated!')} icon={<Plus className="w-4 h-4"/>}>Generate Full Report</Button>
              <Button size="sm" variant="secondary" onClick={() => window.location.href='/traceability'}>View Batch Registry →</Button>
            </div>
          </DataCard>
        </div>
      )}
      <Modal isOpen={certOpen} onClose={()=>setCertOpen(false)} title="Add Compliance Certificate" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Certificate Name" required className="col-span-2"><Input value={certForm.name} onChange={e=>setCF('name',e.target.value)} placeholder="e.g. Pesticide Applicator License"/></FormField>
            <FormField label="Type" required><Select value={certForm.type} onChange={e=>setCF('type',e.target.value)}>{COMPLIANCE_TYPES.map(t=><option key={t} value={t}>{TYPE_ICONS[t]} {t.replace('_',' ')}</option>)}</Select></FormField>
            <FormField label="Status"><Select value={certForm.status} onChange={e=>setCF('status',e.target.value)}>{CERT_STATUSES.map(s=><option key={s} className="capitalize">{s.replace('_',' ')}</option>)}</Select></FormField>
            <FormField label="Issuing Body / Authority"><Input value={certForm.issuer} onChange={e=>setCF('issuer',e.target.value)} placeholder="e.g. NAFDAC"/></FormField>
            <FormField label="Regulatory Body"><Select value={certForm.regulatoryBody} onChange={e=>setCF('regulatoryBody',e.target.value)}><option value="">Select...</option>{REGULATORY_BODIES.map(r=><option key={r}>{r}</option>)}</Select></FormField>
            <FormField label="Reference / Cert Number"><Input value={certForm.referenceNo} onChange={e=>setCF('referenceNo',e.target.value)} placeholder="e.g. NAFDAC/2023/001"/></FormField>
            <FormField label="Renewal Cost ($)"><Input type="number" value={certForm.renewalCost} onChange={e=>setCF('renewalCost',e.target.value)} min="0" prefix="$"/></FormField>
            <FormField label="Issue Date"><Input type="date" value={certForm.issueDate} onChange={e=>setCF('issueDate',e.target.value)}/></FormField>
            <FormField label="Expiry Date"><Input type="date" value={certForm.expiryDate} onChange={e=>setCF('expiryDate',e.target.value)}/></FormField>
          </div>
          <FormField label="Notes"><Textarea value={certForm.notes} onChange={e=>setCF('notes',e.target.value)} rows={2} maxLength={400}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setCertOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateCert} loading={saving} icon={<ShieldCheck className="w-4 h-4"/>}>Add Certificate</Button>
          </div>
        </div>
      </Modal>

      {/* CREATE INCIDENT MODAL */}
      <Modal isOpen={incidentOpen} onClose={()=>setIncidentOpen(false)} title="Report Compliance Incident" size="lg">
        <div className="space-y-4">
          <AlertBanner type="info" title="Important" message="All serious incidents should be reported to relevant authorities. This system keeps your internal record."/>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Incident Title" required className="col-span-2"><Input value={incForm.title} onChange={e=>setIF('title',e.target.value)} placeholder="Brief title of the incident"/></FormField>
            <FormField label="Incident Type"><Select value={incForm.type} onChange={e=>setIF('type',e.target.value)}>{INCIDENT_TYPES.map(t=><option key={t} className="capitalize">{t.replace('_',' ')}</option>)}</Select></FormField>
            <FormField label="Severity"><Select value={incForm.severity} onChange={e=>setIF('severity',e.target.value)}>{SEVERITY_LEVELS.map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
            <FormField label="Date" required><Input type="date" value={incForm.date} onChange={e=>setIF('date',e.target.value)}/></FormField>
            <FormField label="Location"><Input value={incForm.location} onChange={e=>setIF('location',e.target.value)} placeholder="e.g. Field X, Storage Area"/></FormField>
            <FormField label="Affected Area"><Input value={incForm.affectedArea} onChange={e=>setIF('affectedArea',e.target.value)} placeholder="e.g. 2 hectares, 3 workers"/></FormField>
            <FormField label="Reported By"><Input value={incForm.reportedBy} onChange={e=>setIF('reportedBy',e.target.value)} placeholder="Name"/></FormField>
          </div>
          <FormField label="Description"><Textarea value={incForm.description} onChange={e=>setIF('description',e.target.value)} rows={3} maxLength={600} placeholder="Detailed description of what happened..."/></FormField>
          <FormField label="Immediate Action Taken"><Textarea value={incForm.immediateAction} onChange={e=>setIF('immediateAction',e.target.value)} rows={2} placeholder="What was done immediately after the incident..."/></FormField>
          <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
            <div><p className="text-sm font-bold text-red-700">Reported to Authorities</p><p className="text-xs text-red-500">Check if this was reported to a regulatory body</p></div>
            <button onClick={()=>setIF('reportedToAuthorities',!incForm.reportedToAuthorities)} className={`w-11 h-6 rounded-full transition-colors ${incForm.reportedToAuthorities?'bg-red-600':'bg-gray-300'}`}>
              <span className={`block w-5 h-5 bg-white rounded-full shadow transition-transform mx-0.5 ${incForm.reportedToAuthorities?'translate-x-5':'translate-x-0'}`}/>
            </button>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setIncidentOpen(false)}>Cancel</Button>
            <Button variant="warning" onClick={handleCreateIncident} loading={saving} icon={<AlertTriangle className="w-4 h-4"/>}>Report Incident</Button>
          </div>
        </div>
      </Modal>

      {/* ADD CHECKLIST MODAL */}
      <Modal isOpen={checkOpen} onClose={()=>setCheckOpen(false)} title="Add Compliance Task" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Task Name" required className="col-span-2"><Input value={checkForm.name} onChange={e=>setCheckForm(p=>({...p,name:e.target.value}))} placeholder="e.g. Renew NAFDAC license"/></FormField>
            <FormField label="Category"><Input value={checkForm.category} onChange={e=>setCheckForm(p=>({...p,category:e.target.value}))} placeholder="e.g. Licensing, Safety"/></FormField>
            <FormField label="Priority"><Select value={checkForm.priority} onChange={e=>setCheckForm(p=>({...p,priority:e.target.value}))}>{['low','normal','high','critical'].map(p=><option key={p} className="capitalize">{p}</option>)}</Select></FormField>
            <FormField label="Due Date"><Input type="date" value={checkForm.dueDate} onChange={e=>setCheckForm(p=>({...p,dueDate:e.target.value}))}/></FormField>
            <FormField label="Assigned To"><Input value={checkForm.assignedTo} onChange={e=>setCheckForm(p=>({...p,assignedTo:e.target.value}))} placeholder="Team member"/></FormField>
          </div>
          <FormField label="Notes"><Textarea value={checkForm.notes} onChange={e=>setCheckForm(p=>({...p,notes:e.target.value}))} rows={2}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setCheckOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateCheck} loading={saving}>Add Task</Button>
          </div>
        </div>
      </Modal>

      {/* CERT DETAIL MODAL */}
      <Modal isOpen={detailOpen} onClose={()=>setDetailOpen(false)} title={selected?.name} subtitle={selected?.type?.replace('_',' ')} size="md">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status]||'gray'} dot size="sm">{selected.status?.replace('_',' ')}</Badge>
              <span className="text-2xl">{TYPE_ICONS[selected.type]||'📋'}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Issuer',selected.issuer||'—'],['Ref #',selected.referenceNo||'—'],['Reg Body',selected.regulatoryBody||'—'],['Issue Date',selected.issueDate||'—'],['Expiry Date',selected.expiryDate||'No expiry'],['Renewal Cost',`$${(selected.renewalCost||0).toLocaleString()}`]].map(([l,v])=>(
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p></div>
              ))}
            </div>
            {selected.notes && <p className="text-sm text-[rgb(var(--c-muted))] bg-[rgb(var(--c-bg))] p-3 rounded-xl">{selected.notes}</p>}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button variant="secondary" onClick={()=>toast.success('Renewal reminder set!')}>Set Renewal Reminder</Button>
              <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* INCIDENT DETAIL MODAL */}
      <Modal isOpen={incidentDetailOpen} onClose={()=>setIncidentDetailOpen(false)} title={selected?.title} subtitle={`${selected?.date} · ${selected?.type?.replace('_',' ')}`} size="lg">
        {selected && selected.type && INCIDENT_TYPES.includes(selected.type) && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={SEVERITY_COLORS[selected.severity]||'gray'} size="sm">{selected.severity} severity</Badge>
              <Badge color={selected.status==='resolved'?'green':selected.status==='open'?'red':'amber'} size="sm">{selected.status}</Badge>
              {selected.reportedToAuthorities && <Badge color="red" size="sm">⚡ Reported to Authorities</Badge>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Date',selected.date],['Location',selected.location||'—'],['Affected Area',selected.affectedArea||'—'],['Reported By',selected.reportedBy||'—']].map(([l,v])=>(
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p></div>
              ))}
            </div>
            {selected.description && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-1">Description</p><p className="text-sm text-[rgb(var(--c-text))]">{selected.description}</p></div>}
            {selected.immediateAction && <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3"><p className="text-xs font-bold text-green-700 uppercase mb-1">Immediate Action Taken</p><p className="text-sm text-[rgb(var(--c-text))]">{selected.immediateAction}</p></div>}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button onClick={()=>{setIncidents(p=>p.map(i=>i._id===selected._id?{...i,status:'resolved'}:i));setIncidentDetailOpen(false);toast.success('Incident marked as resolved.');}}>Mark Resolved</Button>
              <Button variant="secondary" onClick={()=>toast.success('Incident report exported!')}>Export Report</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={()=>{if(selected?.title)setIncidents(p=>p.filter(i=>i._id!==selected._id));else setCerts(p=>p.filter(c=>c._id!==selected._id));setDeleteOpen(false);setDetailOpen(false);setIncidentDetailOpen(false);toast.success('Deleted.');}} title="Delete Record" message={`Delete "${selected?.name||selected?.title}"?`} icon="🗑"/>
      {tab === 'legal_register' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⚖️ Legal & Regulatory Register" message="Track all statutory requirements, licenses, and obligations relevant to your farm operations in Nigeria." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Licenses','7','green'],['Renewals Due (90d)','2','amber'],['Regulatory Bodies','5 agencies','blue'],['Compliance Score','88/100','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Regulatory Obligations & License Register">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Requirement','Regulatory Body','Status','Expiry/Next Due','Reference No.','Risk if Non-Compliant','Action'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { req:'Farm Registration', body:'NAFDAC', status:'compliant', expiry:'Mar 2025', ref:'NAFDAC/FR/2023/0842', risk:'Illegal operations, fines', action:null },
                    { req:'Pesticide Use Permit', body:'NAFDAC', status:'compliant', expiry:'Dec 2023', ref:'NAFDAC/PPP/0284', risk:'Prosecution, crop seizure', action:'Renew Nov' },
                    { req:'Water Abstraction Permit', body:'River Basin Dev Authority', status:'compliant', expiry:'Jun 2024', ref:'RBDA/WAP/FN-842', risk:'Water cutoff, penalties', action:null },
                    { req:'Environmental Impact Clearance', body:'NESREA', status:'compliant', expiry:'Ongoing', ref:'NESREA/EIA/2022/1240', risk:'Closure order', action:null },
                    { req:'Business Name Registration', body:'CAC Nigeria', status:'compliant', expiry:'Annual (Dec)', ref:'RC-1842042', risk:'Illegal entity', action:'Renew Dec' },
                    { req:'PAYE Employer Registration', body:'FIRS Nigeria', status:'compliant', expiry:'Ongoing', ref:'FIRS/PAYE/042840', risk:'Tax liability, penalties', action:null },
                    { req:'Social Insurance Fund', body:'NSITF', status:'non_compliant', expiry:'Overdue', ref:'Not registered', risk:'Fines, employee liability', action:'Register NOW' },
                    { req:'VAT Registration', body:'FIRS Nigeria', status:'compliant', expiry:'Ongoing', ref:'FIRS/VAT/28420', risk:'Tax liability, fines', action:null },
                    { req:'NAFDAC Food Export License', body:'NAFDAC', status:'in_progress', expiry:'Oct 2024 (target)', ref:'Application submitted', risk:'Cannot export products', action:'Follow up' },
                  ].map(r => (
                    <tr key={r.req} className={`hover:bg-[rgb(var(--c-bg))] ${r.status === 'non_compliant' ? 'bg-red-50/20' : r.action ? 'bg-amber-50/10' : ''}`}>
                      <td className="px-2 py-2.5 font-bold">{r.req}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.body}</td>
                      <td className="px-2 py-2.5"><Badge color={r.status === 'compliant' ? 'green' : r.status === 'in_progress' ? 'blue' : 'red'} size="xs">{r.status.replace('_',' ')}</Badge></td>
                      <td className="px-2 py-2.5">{r.expiry}</td>
                      <td className="px-2 py-2.5 font-mono text-[9px] text-[rgb(var(--c-muted))]">{r.ref}</td>
                      <td className="px-2 py-2.5 text-[9px]"><span className={r.status === 'non_compliant' ? 'text-red-500 font-bold' : 'text-[rgb(var(--c-muted))]'}>{r.risk}</span></td>
                      <td className="px-2 py-2.5">{r.action && <button onClick={() => toast.success(`Action: ${r.action}`)} className={`text-[9px] font-bold hover:underline ${r.status === 'non_compliant' ? 'text-red-500' : 'text-green-600'}`}>{r.action}</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'gap_analysis' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔍 Compliance GAP Analysis" message="AI-driven analysis of your current compliance status against GlobalG.A.P., NAFDAC, and Nigerian agricultural standards." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['GlobalG.A.P. Score','88/100','green'],['NAFDAC Compliance','94/100','teal'],['ISO 22000 Readiness','62/100','amber'],['Critical Gaps','3 items','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 GlobalG.A.P. IFA v6 Compliance Scorecard">
              <div className="space-y-3">
                {[
                  { section:'Food Safety', score:92, major:0, minor:1, total:24 },
                  { section:'Traceability', score:88, major:0, minor:2, total:8 },
                  { section:'Soil Management', score:86, major:0, minor:1, total:12 },
                  { section:'Fertilizer Application', score:90, major:0, minor:1, total:18 },
                  { section:'Crop Protection Products', score:82, major:1, minor:2, total:28 },
                  { section:'Water Management', score:88, major:0, minor:2, total:14 },
                  { section:'Workers Welfare', score:94, major:0, minor:0, total:16 },
                  { section:'Environment & Sustainability', score:79, major:1, minor:3, total:20 },
                ].map(s => (
                  <div key={s.section}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold">{s.section}</span>
                      <div className="flex items-center gap-2">
                        {s.major > 0 && <Badge color="red" size="xs">{s.major} Major NC</Badge>}
                        {s.minor > 0 && <Badge color="amber" size="xs">{s.minor} Minor NC</Badge>}
                        <span className="font-extrabold text-sm">{s.score}%</span>
                      </div>
                    </div>
                    <ProgressBar value={s.score} max={100} color={s.score >= 90 ? 'green' : s.score >= 80 ? 'blue' : 'amber'} height="h-2"/>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🚨 Critical Gaps — Action Required">
              <div className="space-y-3">
                {[
                  { standard:'GlobalG.A.P.', clause:'AF 7.1.2', issue:'No formal risk assessment for worker chemical exposure documented', severity:'Major', effort:'Low', remedy:'Complete and sign risk assessment form (template available). Annual review required.', deadline:'Before next audit — Dec 2023' },
                  { standard:'GlobalG.A.P.', clause:'CB 8.8.1', issue:'Pesticide application records do not include wind speed at time of application', severity:'Major', effort:'Low', remedy:'Add wind speed field to spray record form. Ensure all applicators are trained.', deadline:'Immediate — update all Oct records' },
                  { standard:'NSITF', clause:'NSITF Act 2010', issue:'Farm not registered with NSITF Social Insurance Fund', severity:'Critical', effort:'Medium', remedy:'Register at nearest NSITF office with CAC docs, staff list, payroll. Monthly contribution required.', deadline:'Register within 30 days to avoid penalties' },
                ].map(g => (
                  <div key={g.clause} className={`p-4 rounded-2xl border ${g.severity === 'Critical' ? 'border-red-300 bg-red-50/20' : 'border-amber-200 bg-amber-50/10'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{g.severity === 'Critical' ? '🚨' : '⚠️'}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Badge color={g.severity === 'Critical' ? 'red' : 'amber'} size="xs">{g.severity}</Badge>
                          <Badge color="blue" size="xs">{g.standard} {g.clause}</Badge>
                        </div>
                      </div>
                    </div>
                    <p className="font-bold text-xs mb-1">{g.issue}</p>
                    <p className="text-[10px] text-green-700 dark:text-green-400 mb-1">✅ Remedy: {g.remedy}</p>
                    <p className="text-[9px] text-red-500 font-bold">📅 Deadline: {g.deadline}</p>
                    <Button size="xs" className="mt-2" onClick={() => toast.success(`Remediation task created: ${g.clause}`)}>Create Remediation Task</Button>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}


      {tab === 'action_tracker' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📋 Compliance Action Tracker" message="All open compliance corrective actions, non-conformances, and improvement tasks in one place with deadlines and owner accountability." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Open Actions','8','amber'],['Overdue','2 (NSITF, Vit ADE)','red'],['Critical','1 (NSITF registration)','red'],['Closed This Month','12','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Open Compliance Actions">
            <div className="space-y-3">
              {[
                {id:'CA-2023-018',title:'NSITF employer registration',source:'Internal Audit',severity:'critical',owner:'Admin',deadline:'Nov 14',overdue:false,days_left:30,actions_needed:'Register online at nsitf.gov.ng. Gather: CAC cert, staff list, 3-month payroll.'},
                {id:'CA-2023-019',title:'Vitamin ADE injection — all livestock overdue 30 days',source:'Vet protocol',severity:'high',owner:'Farm Manager',deadline:'Oct 20',overdue:true,days_left:-5,actions_needed:'Call NVMA-certified vet today. Book Oct 15–16 intervention.'},
                {id:'CA-2023-021',title:'Repair broken irrigation pump guard (safety)',source:'Equipment audit',severity:'medium',owner:'Equipment Team',deadline:'Oct 25',overdue:false,days_left:10,actions_needed:'Install guard rail per OSHWM regulations. Prevent field worker injury.'},
                {id:'CA-2023-022',title:'Update pesticide store secondary containment',source:'GlobalG.A.P. AF 4.4',severity:'medium',owner:'Field Supervisor',deadline:'Oct 28',overdue:false,days_left:13,actions_needed:'Add secondary containment bund to store. Capacity: 110% of largest container.'},
                {id:'CA-2023-023',title:'FMD cattle vaccination due Oct 2023',source:'NAFDAC/NVMA',severity:'high',owner:'Farm Manager',deadline:'Oct 31',overdue:false,days_left:16,actions_needed:'Order Afrivet FMD vaccine (24 doses). Schedule vet visit.'},
              ].map(a => (
                <div key={a.id} className={`p-4 rounded-2xl border ${a.overdue?'border-red-300 bg-red-50/20':a.severity==='critical'?'border-red-200':a.severity==='high'?'border-amber-200':'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <code className="text-[9px] font-mono text-[rgb(var(--c-muted))]">{a.id}</code>
                        <Badge color={a.severity==='critical'?'red':a.severity==='high'?'amber':'blue'} size="xs">{a.severity}</Badge>
                        {a.overdue && <Badge color="red" dot size="xs">OVERDUE {Math.abs(a.days_left)}d</Badge>}
                        {!a.overdue && <Badge color="gray" size="xs">{a.days_left}d left</Badge>}
                      </div>
                      <p className="font-extrabold text-sm mt-1">{a.title}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Source: {a.source} · Owner: {a.owner} · Deadline: {a.deadline}</p>
                    </div>
                    <Button size="xs" onClick={() => toast.success(`${a.id} marked complete`)}>Close</Button>
                  </div>
                  <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl text-[9px] border border-[rgb(var(--c-border))]">
                    <span className="font-bold text-blue-600">Required action: </span>{a.actions_needed}
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'certification_hub' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏅 Certification Hub" message="Manage all farm certifications, registration renewals, and new certification applications in one place." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Certificates','6','green'],['Expiring in 90 days','2','amber'],['New Applications','1 in progress','blue'],['Annual Cost','₦284,000','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {[
              {name:'GlobalG.A.P. IFA v6',body:'SGS Nigeria',number:'GGN-4049816000044',issued:'Jul 14, 2023',expiry:'Jul 13, 2024',status:'active',score:'88/100',cost:'₦124,000/yr',scope:'Crops (rice, chilli, cabbage, potato, maize)',icon:'🌾'},
              {name:'NAFDAC Farm Registration',body:'NAFDAC Nigeria',number:'NAFDAC/FR/2023/0842',issued:'Mar 28, 2023',expiry:'Mar 27, 2025',status:'active',score:null,cost:'₦48,000/2yr',scope:'All food crops',icon:'🏛️'},
              {name:'NEPC Export Certificate',body:'NEPC Nigeria',number:'NEPC/EC/2023/0284',issued:'Sep 5, 2023',expiry:'Sep 4, 2024',status:'active',score:null,cost:'₦24,000/yr',scope:'Chilli, rice for export',icon:'✈️'},
              {name:'CAC Business Registration',body:'Corporate Affairs Commission',number:'RC-0284420-2020',issued:'Jun 2020',expiry:'Annual renewal May',status:'active',score:null,cost:'₦8,000/yr',scope:'All business operations',icon:'🏢'},
              {name:'NAFDAC Halal Certificate',body:'NAFDAC Nigeria',number:'NAFDAC/HC/2023/0284',issued:'Apr 2023',expiry:'Apr 2024',status:'active',score:null,cost:'₦18,000/yr',scope:'Chilli products for export',icon:'☪️'},
              {name:'Organic Certification (in progress)',body:'NASPO/IFOAM',number:'Application Nov 2023',issued:'—',expiry:'—',status:'application',score:null,cost:'₦84,000 initial',scope:'Field A (Moringa, planned)',icon:'🌱'},
            ].map(cert => (
              <div key={cert.name} className={`p-4 bg-[rgb(var(--c-surface))] rounded-2xl border-2 ${cert.status==='active'?'border-green-200':cert.status==='application'?'border-blue-200':'border-amber-200'}`}>
                <div className="flex items-start gap-3 mb-2">
                  <span className="text-2xl shrink-0">{cert.icon}</span>
                  <div>
                    <p className="font-extrabold text-xs leading-tight">{cert.name}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{cert.body}</p>
                  </div>
                </div>
                <div className="space-y-0.5 text-[9px]">
                  <p><span className="text-[rgb(var(--c-muted))]">Ref: </span><code className="font-mono">{cert.number}</code></p>
                  {cert.issued !== '—' && <p><span className="text-[rgb(var(--c-muted))]">Issued: </span>{cert.issued}</p>}
                  {cert.expiry !== '—' && <p><span className="text-[rgb(var(--c-muted))]">Expires: </span><span className={`font-bold ${cert.status==='application'?'text-blue-600':'text-amber-600'}`}>{cert.expiry}</span></p>}
                  <p><span className="text-[rgb(var(--c-muted))]">Scope: </span>{cert.scope}</p>
                  <p><span className="text-[rgb(var(--c-muted))]">Cost: </span><span className="font-bold text-amber-600">{cert.cost}</span></p>
                  {cert.score && <p><span className="text-[rgb(var(--c-muted))]">Score: </span><span className="font-extrabold text-green-600">{cert.score}</span></p>}
                </div>
                <Badge color={cert.status==='active'?'green':cert.status==='application'?'blue':'amber'} className="mt-2" size="xs">{cert.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'gap_calculator' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧮 GAP Score Calculator" message="Real-time GlobalG.A.P. IFA v6 score simulation. Update your practices and instantly see how your certification score changes." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Current GAP Score','88/100','green'],['Major Musts Passed','48/48','green'],['Minor Musts Passed','126/132 (95%)','teal'],['Recommended Passed','184/220 (84%)','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 GlobalG.A.P. IFA v6 — Compliance Scorecard">
            <div className="space-y-3">
              {[
                {section:'AF — All Farm Base',major:12,minor:32,rec:48,score_major:100,score_minor:97,score_rec:88,weight:0.25},
                {section:'CB — Crops Base',major:18,minor:48,rec:64,score_major:100,score_minor:96,score_rec:82,weight:0.35},
                {section:'FV — Fruits & Vegetables',major:10,minor:28,rec:48,score_major:100,score_minor:93,score_rec:84,weight:0.25},
                {section:'GRASP — Social Responsibility',major:8,minor:24,rec:60,score_major:100,score_minor:100,score_rec:86,weight:0.15},
              ].map(s => (
                <div key={s.section} className="p-4 rounded-2xl border border-[rgb(var(--c-border))]">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-extrabold text-sm">{s.section}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-[rgb(var(--c-muted))]">Weight {Math.round(s.weight*100)}%</span>
                      <span className={`text-lg font-black ${s.score_minor>=95?'text-green-600':s.score_minor>=90?'text-blue-500':'text-amber-500'}`}>{Math.round((s.score_major+s.score_minor+s.score_rec)/3)}%</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[['Major Musts',s.score_major,'red'],['Minor Musts',s.score_minor,'amber'],['Recommended',s.score_rec,'blue']].map(([label,score,color]) => (
                      <div key={label}>
                        <div className="flex justify-between text-[9px] mb-1">
                          <span className="text-[rgb(var(--c-muted))]">{label}</span>
                          <span className={`font-bold ${score===100?'text-green-600':score>=90?'text-blue-500':'text-amber-500'}`}>{score}%</span>
                        </div>
                        <ProgressBar value={score} max={100} color={score===100?'green':score>=90?'blue':'amber'} height="h-1.5"/>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl text-xs">
              <p className="font-bold text-amber-700 mb-2">⚠️ To achieve 95%+ score (Top Tier)</p>
              {[
                'CB.7.6.3 — Irrigation risk assessment for borehole water (not yet documented)',
                'AF.9.2 — Worker welfare grievance mechanism — needs formal documented procedure',
                'FV.6.2.1 — Post-harvest temperature log gaps in Oct 8–10 storage records',
              ].map(gap => <p key={gap} className="text-[rgb(var(--c-muted))] flex gap-1.5 mb-1"><span className="text-amber-500">→</span>{gap}</p>)}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'document_vault' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📂 Compliance Document Vault" message="Centralised storage for all regulatory documents, certificates, permits, and evidence records required for audits." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Documents','148','green'],['Expiring in 60d','3','amber'],['Recently Added','8 (this month)','teal'],['Storage Used','2.4 GB','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📂 Document Register">
            <DataTable
              columns={[
                {key:'name',label:'Document',render:(v,r)=><div><p className="font-bold text-xs">{v}</p><p className="text-[8px] text-[rgb(var(--c-muted))]">{r.ref}</p></div>},
                {key:'category',label:'Category',render:v=><Badge color="blue" size="xs">{v}</Badge>},
                {key:'issued',label:'Issued'},
                {key:'expires',label:'Expires',render:(v,r)=><span className={r._highlight?'text-amber-500 font-bold':r._danger?'text-red-500 font-bold':''}>{v}</span>},
                {key:'issuer',label:'Issuer'},
                {key:'status',label:'Status',render:v=><Badge color={v==='valid'?'green':v==='expiring'?'amber':'red'} dot size="xs">{v}</Badge>},
                {key:'action',sortable:false,label:'',render:()=><button onClick={()=>toast.success('Document downloaded')} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>},
              ]}
              rows={[
                {name:'GlobalG.A.P. Certificate',ref:'GGN-4049816000044',category:'Certification',issued:'Jul 14, 2023',expires:'Jul 13, 2024',issuer:'SGS Nigeria',status:'valid'},
                {name:'NAFDAC Farm Registration',ref:'NAFDAC/FR/2023/0842',category:'License',issued:'Mar 28, 2023',expires:'Mar 27, 2025',issuer:'NAFDAC',status:'valid'},
                {name:'CAC Business Registration',ref:'RC-1284420',category:'Legal',issued:'Jan 10, 2020',expires:'N/A',issuer:'CAC Nigeria',status:'valid'},
                {name:'Water Abstraction Permit',ref:'NWR/2023/WP/042',category:'Permit',issued:'Feb 1, 2023',expires:'Jan 31, 2024',issuer:'Nigeria Water Resources',status:'expiring',_highlight:true},
                {name:'Pesticide Storage License',ref:'NAFDAC/PSL/2023/184',category:'License',issued:'Apr 5, 2023',expires:'Apr 4, 2024',issuer:'NAFDAC',status:'expiring',_highlight:true},
                {name:'Environmental Impact Assessment',ref:'FMENV/EIA/2022/AFN42',category:'Environmental',issued:'Nov 1, 2022',expires:'Oct 31, 2024',issuer:'FMENV',status:'valid'},
                {name:'BOA Loan Agreement',ref:'BOA/AGRI/2023/0184',category:'Finance',issued:'Feb 20, 2023',expires:'Feb 19, 2028',issuer:'Bank of Agriculture',status:'valid'},
                {name:'Export Health Certificate',ref:'NAQS/EHC/2023/1840',category:'Export',issued:'Sep 10, 2023',expires:'Nov 9, 2023',issuer:'NAQS Nigeria',status:'expiring',_highlight:true},
              ]}
            />
          </DataCard>
        </div>
      )}

    </div>
  );
}

const mockCerts = [
  {_id:'c1',type:'pesticide_usage',name:'Pesticide Applicator License',issuer:'NAFDAC',regulatoryBody:'NAFDAC',referenceNo:'NAFDAC/PA/2022/001',issueDate:'2022-03-15',expiryDate:'2024-03-14',status:'valid',renewalCost:25000,notes:'Annual renewal required. Contact NAFDAC Lagos office.',createdAt:'2022-03-15T10:00:00Z'},
  {_id:'c2',type:'water_permit',name:'Borehole Water Abstraction Permit',issuer:'State Ministry of Water Resources',regulatoryBody:'State ADP',referenceNo:'OYO/WAT/2021/088',issueDate:'2021-06-01',expiryDate:'2023-05-31',status:'expired',renewalCost:15000,notes:'Permit expired — renewal in progress.',createdAt:'2021-06-01T10:00:00Z'},
  {_id:'c3',type:'labor_law',name:'Factory & Worker Registration',issuer:'Federal Ministry of Labour',regulatoryBody:'NPC',referenceNo:'FML/FW/2023/445',issueDate:'2023-01-10',expiryDate:'2024-01-09',status:'expiring_soon',renewalCost:8000,notes:'Covers all 6 permanent farm staff.',createdAt:'2023-01-10T10:00:00Z'},
  {_id:'c4',type:'environmental',name:'Environmental Impact Certificate',issuer:'NESREA',regulatoryBody:'NESREA',referenceNo:'NESREA/EIC/2022/032',issueDate:'2022-09-20',expiryDate:'2025-09-19',status:'valid',renewalCost:45000,notes:'3-year validity. Next audit due Q3 2025.',createdAt:'2022-09-20T10:00:00Z'},
  {_id:'c5',type:'food_safety',name:'Good Agricultural Practice (GAP) Cert',issuer:'NASC',regulatoryBody:'NASC',referenceNo:'NASC/GAP/2023/112',issueDate:'2023-04-01',expiryDate:'2025-03-31',status:'valid',renewalCost:60000,notes:'Required for export market access.',createdAt:'2023-04-01T10:00:00Z'},
  {_id:'c6',type:'insurance',name:'Crop Insurance Policy',issuer:'AIICO Insurance',regulatoryBody:'',referenceNo:'AIICO/CI/2023/7789',issueDate:'2023-01-01',expiryDate:'2023-12-31',status:'expiring_soon',renewalCost:120000,notes:'Covers all 6 fields for fire, flood, and pest damage.',createdAt:'2023-01-01T10:00:00Z'},
];
const mockIncidents = [
  {_id:'i1',type:'worker_injury',title:'Worker Foot Injury — Field M',date:'2023-09-28',severity:'medium',description:'Farmworker Emeka sustained a minor foot cut from a sharp tool during weeding. First aid administered.',location:'Field M',affectedArea:'1 worker',immediateAction:'First aid administered. Sent to clinic for tetanus shot. Tool inspected and replaced.',status:'resolved',reportedBy:'James Mason',reportedToAuthorities:false,createdAt:'2023-09-28T10:00:00Z'},
  {_id:'i2',type:'pesticide_spill',title:'Minor Chemical Spill — Storage Room',date:'2023-10-04',severity:'low',description:'A 5-litre container of Cypermethrin was accidentally knocked over in the chemical storage room.',location:'Chemical Storage',affectedArea:'~2sqm floor area',immediateAction:'Area sealed off. Spill neutralized with sawdust. Disposed safely per NAFDAC guidelines.',status:'open',reportedBy:'Sarah Johnson',reportedToAuthorities:false,createdAt:'2023-10-04T10:00:00Z'},
];
const mockChecklist = [
  {_id:'ch1',name:'Renew Water Abstraction Permit',category:'Licensing',dueDate:'2023-10-31',assignedTo:'Ngozi Adeyemi',priority:'critical',notes:'Contact State Ministry of Water Resources',completed:false},
  {_id:'ch2',name:'Update Farm Worker Safety Training',category:'Labor',dueDate:'2023-11-15',assignedTo:'James Mason',priority:'high',notes:'Annual training required per FML regulations',completed:false},
  {_id:'ch3',name:'Renew Crop Insurance Policy',category:'Insurance',dueDate:'2023-12-20',assignedTo:'Ngozi Adeyemi',priority:'high',notes:'Contact AIICO Insurance agent',completed:false},
  {_id:'ch4',name:'File Q3 Farm Activity Report to ADP',category:'Reporting',dueDate:'2023-10-31',assignedTo:'James Mason',priority:'normal',notes:'Quarterly report required',completed:true},
  {_id:'ch5',name:'Chemical Store Inspection',category:'Safety',dueDate:'2023-10-20',assignedTo:'Emeka Eze',priority:'normal',notes:'Monthly inspection per NAFDAC guidelines',completed:true},
];
