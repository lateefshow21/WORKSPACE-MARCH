import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Eye, Download, TrendingUp, Leaf, BarChart2, RefreshCw, AlertTriangle, Calendar, BookOpen, ReferenceLine as RefLine } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend, ComposedChart, ReferenceLine } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, Toggle, AlertBanner, EmptyState, Timeline, FilterBar, SearchInput, RatingStars } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const FIELDS = ['Field X','Field M','Field E','Field Z','Field K','Field A'];
const CROPS = ['Rice','Maize','Chilli','Cabbage','Tomato','Cassava','Yam','Groundnut','Soybean','Cowpea','Sorghum','None/Fallow'];
const SOIL_TYPES = ['clay','sandy','loam','silt','peat','chalk','clay-loam','sandy-loam'];
const NPKS = ['N','P','K','Ca','Mg','S','Zn','B'];

const DEFAULT_RECORD = {
  fieldName:'', testDate:new Date().toISOString().split('T')[0], soilType:'loam',
  phLevel:6.5, N:0, P:0, K:0, Ca:0, Mg:0, S:0, Zn:0, B:0,
  organicMatter:0, cec:0, ec:0, moisture:0, bulkDensity:0,
  currentCrop:'', recommendedCrop:'', notes:'', tester:'', rating:0
};

export default function SoilCropPage() {
  const toast = useToast();
  const [records, setRecords] = useState(mockRecords);
  const [rotations, setRotations] = useState(mockRotations);
  const [tab, setTab] = useState('dashboard');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [rotationOpen, setRotationOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_RECORD);
  const [rotForm, setRotForm] = useState({ fieldName:'', year:new Date().getFullYear(), season1:'', season2:'', season3:'', notes:'' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [filterField, setFilterField] = useState('');
  const [search, setSearch] = useState('');
  const [detailTab, setDetailTab] = useState('overview');

  const setF = (k,v) => setForm(p=>({...p,[k]:v}));

  const filtered = useMemo(() => records.filter(r => {
    if (search && !r.fieldName.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterField && r.fieldName !== filterField) return false;
    return true;
  }), [records, filterField, search]);

  const stats = useMemo(() => ({
    avgPH: (records.reduce((s,r)=>s+(r.phLevel||0),0)/Math.max(records.length,1)).toFixed(1),
    avgOM: (records.reduce((s,r)=>s+(r.organicMatter||0),0)/Math.max(records.length,1)).toFixed(1),
    lowPH: records.filter(r=>r.phLevel<6).length,
    highPH: records.filter(r=>r.phLevel>7.5).length,
    lowN: records.filter(r=>r.N<20).length,
    testsThisYear: records.filter(r=>r.testDate?.startsWith(String(new Date().getFullYear()))).length,
  }), [records]);

  const handleCreate = async () => {
    if (!form.fieldName || !form.testDate) return toast.error('Field and test date are required.');
    setSaving(true);
    try {
      const rec = { ...form, _id:String(Date.now()), phLevel:parseFloat(form.phLevel)||0, N:parseFloat(form.N)||0, P:parseFloat(form.P)||0, K:parseFloat(form.K)||0, organicMatter:parseFloat(form.organicMatter)||0, cec:parseFloat(form.cec)||0, ec:parseFloat(form.ec)||0, moisture:parseFloat(form.moisture)||0, createdAt:new Date().toISOString() };
      setRecords(p=>[rec,...p]);
      setCreateOpen(false); setForm(DEFAULT_RECORD);
      toast.success('Soil test recorded!');
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setRecords(p=>p.map(r=>r._id===selected._id?{...r,...form,phLevel:parseFloat(form.phLevel)||0,N:parseFloat(form.N)||0,P:parseFloat(form.P)||0,K:parseFloat(form.K)||0,organicMatter:parseFloat(form.organicMatter)||0}:r));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Record updated!');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setRecords(p=>p.filter(r=>r._id!==selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Deleted.');
    } finally { setDeleting(false); }
  };

  const handleRotation = async () => {
    if (!rotForm.fieldName || !rotForm.season1) return toast.error('Field and Season 1 required.');
    setRotations(p=>[{...rotForm,_id:String(Date.now())},...p]);
    setRotationOpen(false); setRotForm({ fieldName:'', year:new Date().getFullYear(), season1:'', season2:'', season3:'', notes:'' });
    toast.success('Rotation plan added!');
  };

  const CT = ({active,payload,label}) => { if(!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {p.value}</p>)}</div>; };

  const SoilForm = ({ onSave, label }) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">📋 Test Information</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Field" required><Select value={form.fieldName} onChange={e=>setF('fieldName',e.target.value)}><option value="">Select field</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
          <FormField label="Test Date" required><Input type="date" value={form.testDate} onChange={e=>setF('testDate',e.target.value)}/></FormField>
          <FormField label="Soil Type"><Select value={form.soilType} onChange={e=>setF('soilType',e.target.value)}>{SOIL_TYPES.map(s=><option key={s}>{s}</option>)}</Select></FormField>
          <FormField label="Tested By"><Input value={form.tester} onChange={e=>setF('tester',e.target.value)} placeholder="Name or lab"/></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">⚗️ Macronutrients (kg/ha)</p>
        <div className="grid grid-cols-4 gap-3">
          <FormField label="pH" hint="Optimal: 6.0–7.5"><Input type="number" value={form.phLevel} onChange={e=>setF('phLevel',e.target.value)} min="0" max="14" step="0.1"/></FormField>
          <FormField label="N (Nitrogen)"><Input type="number" value={form.N} onChange={e=>setF('N',e.target.value)} min="0"/></FormField>
          <FormField label="P (Phosphorus)"><Input type="number" value={form.P} onChange={e=>setF('P',e.target.value)} min="0"/></FormField>
          <FormField label="K (Potassium)"><Input type="number" value={form.K} onChange={e=>setF('K',e.target.value)} min="0"/></FormField>
          <FormField label="Ca (Calcium)"><Input type="number" value={form.Ca} onChange={e=>setF('Ca',e.target.value)} min="0"/></FormField>
          <FormField label="Mg (Magnesium)"><Input type="number" value={form.Mg} onChange={e=>setF('Mg',e.target.value)} min="0"/></FormField>
          <FormField label="S (Sulfur)"><Input type="number" value={form.S} onChange={e=>setF('S',e.target.value)} min="0"/></FormField>
          <FormField label="Zn (Zinc)" hint="Micronutrient"><Input type="number" value={form.Zn} onChange={e=>setF('Zn',e.target.value)} min="0" step="0.1"/></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🌱 Soil Physical Properties</p>
        <div className="grid grid-cols-4 gap-3">
          <FormField label="Organic Matter %" hint="Target: >2%"><Input type="number" value={form.organicMatter} onChange={e=>setF('organicMatter',e.target.value)} min="0" max="100" step="0.1" suffix="%"/></FormField>
          <FormField label="CEC (cmol/kg)"><Input type="number" value={form.cec} onChange={e=>setF('cec',e.target.value)} min="0" step="0.1"/></FormField>
          <FormField label="EC (dS/m)"><Input type="number" value={form.ec} onChange={e=>setF('ec',e.target.value)} min="0" step="0.01"/></FormField>
          <FormField label="Moisture %"><Input type="number" value={form.moisture} onChange={e=>setF('moisture',e.target.value)} min="0" max="100" step="0.1" suffix="%"/></FormField>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Current Crop"><Select value={form.currentCrop} onChange={e=>setF('currentCrop',e.target.value)}><option value="">Select</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
        <FormField label="Recommended Next Crop"><Select value={form.recommendedCrop} onChange={e=>setF('recommendedCrop',e.target.value)}><option value="">Select</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
        <FormField label="Soil Health Rating"><div className="flex items-center gap-3 mt-2"><RatingStars value={form.rating} onChange={v=>setF('rating',v)} max={5}/></div></FormField>
      </div>
      <FormField label="Notes / Recommendations"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={3} maxLength={600} placeholder="Amendment recommendations, observations..."/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Soil & Crop Management" subtitle="Track soil health, nutrient levels, crop rotation and fertility recommendations"
        actions={<>
          <Button variant="secondary" size="sm" icon={<BookOpen className="w-4 h-4"/>} onClick={()=>setRotationOpen(true)}>Rotation Plan</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>{setForm(DEFAULT_RECORD);setCreateOpen(true);}}>Record Soil Test</Button>
        </>}
      />

      {stats.lowPH > 0 && <div className="mb-4"><AlertBanner type="warning" title={`${stats.lowPH} field${stats.lowPH>1?'s':''} with low pH (<6.0)`} message="Apply agricultural lime to raise pH for optimal nutrient availability." dismissible /></div>}
      {stats.lowN > 0 && <div className="mb-4"><AlertBanner type="info" title={`${stats.lowN} field${stats.lowN>1?'s':''} with low nitrogen`} message="Consider urea or NPK fertilizer application before next planting." dismissible /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Soil Tests" value={records.length} color="green"/>
        <StatCard label="Avg pH" value={stats.avgPH} color={parseFloat(stats.avgPH)>=6&&parseFloat(stats.avgPH)<=7.5?'green':'red'} subtitle="target: 6.0–7.5"/>
        <StatCard label="Avg Org. Matter" value={`${stats.avgOM}%`} color={parseFloat(stats.avgOM)>=2?'green':'amber'} subtitle="target: >2%"/>
        <StatCard label="Low pH Fields" value={stats.lowPH} color={stats.lowPH>0?'red':'green'}/>
        <StatCard label="Low Nitrogen" value={stats.lowN} color={stats.lowN>0?'amber':'green'}/>
        <StatCard label="Tests This Year" value={stats.testsThisYear} color="blue"/>
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'dashboard',label:'Dashboard'},{value:'records',label:'Test Records',count:records.length},{value:'nutrients',label:'Nutrients'},{value:'rotation',label:'Rotation Plans',count:rotations.length},{value:'amendments',label:'🧪 Amendments'},{value:'ph_tracker',label:'📊 pH Tracker'},{value:'carbon_soil',label:'🌍 Carbon Soil'},{value:'microbiome',label:'🧬 Microbiome'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {tab === 'dashboard' && (
        <div className="space-y-5">
          <DataCard title="pH Level by Field (latest reading)">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={FIELDS.map(f=>{const latest=records.filter(r=>r.fieldName===f).sort((a,b)=>new Date(b.testDate)-new Date(a.testDate))[0];return{field:f,ph:latest?.phLevel||0};}).filter(d=>d.ph>0)} barSize={36}>
                <XAxis dataKey="field" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis domain={[4,9]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip content={<CT/>}/>
                <Bar dataKey="ph" name="pH Level" radius={[6,6,0,0]}>
                  {FIELDS.map((f,i)=>{const r=records.filter(x=>x.fieldName===f).sort((a,b)=>new Date(b.testDate)-new Date(a.testDate))[0];return <rect key={i} fill={r?.phLevel>=6&&r?.phLevel<=7.5?'#22c55e':r?.phLevel<6?'#ef4444':'#f59e0b'}/>;} )}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Nutrient Profile Radar — All Fields">
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={mockRadarNutrients}>
                  <PolarGrid stroke="rgb(var(--c-border))"/>
                  <PolarAngleAxis dataKey="nutrient" tick={{fontSize:11,fill:'rgb(var(--c-muted))'}}/>
                  <PolarRadiusAxis angle={30} domain={[0,100]} tick={{fontSize:8,fill:'rgb(var(--c-muted))'}}/>
                  {['Field X','Field M','Field Z'].map((f,i)=>(
                    <Radar key={f} name={f} dataKey={f} stroke={['#22c55e','#3b82f6','#f59e0b'][i]} fill={['#22c55e','#3b82f6','#f59e0b'][i]} fillOpacity={0.1} strokeWidth={2}/>
                  ))}
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                </RadarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Organic Matter Trend">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={mockOMTrend}>
                  <XAxis dataKey="date" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[0,5]} tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`}/>
                  <Tooltip content={<CT/>}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  {FIELDS.slice(0,4).map((f,i)=>(
                    <Line key={f} type="monotone" dataKey={f} name={f} stroke={['#22c55e','#3b82f6','#f59e0b','#ef4444'][i]} strokeWidth={2} dot={{r:3}}/>
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
          <DataCard title="💡 Soil Amendment Recommendations">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {mockRecommendations.map(r=>(
                <div key={r.field} className={`p-4 rounded-xl border-l-4 ${r.urgency==='high'?'border-red-500 bg-red-50 dark:bg-red-900/20':r.urgency==='medium'?'border-amber-400 bg-amber-50 dark:bg-amber-900/20':'border-green-400 bg-green-50 dark:bg-green-900/20'}`}>
                  <div className="flex items-start justify-between mb-1">
                    <p className="font-bold text-sm text-[rgb(var(--c-text))]">{r.field}</p>
                    <Badge color={r.urgency==='high'?'red':r.urgency==='medium'?'amber':'green'} size="xs">{r.urgency} priority</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))] leading-relaxed">{r.recommendation}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mt-1">Est. cost: {r.cost}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'records' && (<>
        <FilterBar filters={[search,filterField]} onClear={()=>{setSearch('');setFilterField('');}} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search records..." className="flex-1"/>
          <Select value={filterField} onChange={e=>setFilterField(e.target.value)} className="w-32"><option value="">All Fields</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 space-y-3">
          {filtered.map(r=>(
            <div key={r._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 hover:shadow-sm transition">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{r.fieldName}</p>
                    <Badge color={r.phLevel>=6&&r.phLevel<=7.5?'green':r.phLevel<6?'red':'amber'} size="xs">pH {r.phLevel}</Badge>
                    <Badge color={r.organicMatter>=2?'green':'amber'} size="xs">OM {r.organicMatter}%</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">📅 {r.testDate} · 🧪 {r.tester||'Unknown lab'} · Soil: {r.soilType}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={()=>{setSelected(r);setDetailTab('overview');setDetailOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
                  <button onClick={()=>{setSelected(r);setForm({...r});setEditOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5"/></button>
                  <button onClick={()=>{setSelected(r);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
              </div>
              <div className="grid grid-cols-4 lg:grid-cols-8 gap-2 text-center text-[9px]">
                {[['N',r.N,'kg/ha',r.N>=30?'green':r.N>=15?'amber':'red'],['P',r.P,'kg/ha',r.P>=20?'green':r.P>=10?'amber':'red'],['K',r.K,'kg/ha',r.K>=30?'green':r.K>=15?'amber':'red'],['Ca',r.Ca,'kg/ha','blue'],['Mg',r.Mg,'kg/ha','blue'],['CEC',r.cec,'cmol/kg','purple'],['EC',r.ec,'dS/m','teal'],['Moisture',r.moisture,'%','blue']].map(([l,v,u,c])=>(
                  <div key={l} className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5"><p className={`font-extrabold text-${c}-600`}>{v||0}</p><p className="text-[rgb(var(--c-muted))]">{l}</p></div>
                ))}
              </div>
              {r.notes && <p className="text-xs text-[rgb(var(--c-muted))] mt-2 italic border-t border-[rgb(var(--c-border))] pt-2">{r.notes}</p>}
            </div>
          ))}
          {filtered.length===0 && <EmptyState icon="🧪" title="No soil tests recorded" message="Record regular soil tests to track field health over time." action={()=>{setForm(DEFAULT_RECORD);setCreateOpen(true);}} actionLabel="Record Test"/>}
        </div>
      </>)}

      {tab === 'nutrients' && (
        <div className="space-y-5">
          <DataCard title="NPK Levels by Field (latest reading)">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={FIELDS.map(f=>{const r=records.filter(x=>x.fieldName===f).sort((a,b)=>new Date(b.testDate)-new Date(a.testDate))[0];return{field:f,N:r?.N||0,P:r?.P||0,K:r?.K||0};}).filter(d=>d.N||d.P||d.K)} barSize={12}>
                <XAxis dataKey="field" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip content={<CT/>}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <Bar dataKey="N" name="Nitrogen" fill="#22c55e" radius={[3,3,0,0]}/>
                <Bar dataKey="P" name="Phosphorus" fill="#3b82f6" radius={[3,3,0,0]}/>
                <Bar dataKey="K" name="Potassium" fill="#f59e0b" radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="Nutrient Status Summary">
            <div className="space-y-3">
              {FIELDS.map(f=>{
                const r=records.filter(x=>x.fieldName===f).sort((a,b)=>new Date(b.testDate)-new Date(a.testDate))[0];
                if(!r) return null;
                return (
                  <div key={f} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-bold text-sm text-[rgb(var(--c-text))]">{f}</p>
                      <div className="flex gap-1">
                        <Badge color={r.phLevel>=6&&r.phLevel<=7.5?'green':r.phLevel<6?'red':'amber'} size="xs">pH {r.phLevel}</Badge>
                        <Badge color={r.organicMatter>=2?'green':'amber'} size="xs">OM {r.organicMatter}%</Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[['Nitrogen (N)',r.N,60,'#22c55e',r.N>=30],['Phosphorus (P)',r.P,50,'#3b82f6',r.P>=20],['Potassium (K)',r.K,80,'#f59e0b',r.K>=30]].map(([l,v,max,color,ok])=>(
                        <div key={l}>
                          <div className="flex justify-between text-[10px] mb-0.5">
                            <span className="text-[rgb(var(--c-muted))]">{l}</span>
                            <span className={`font-bold ${ok?'text-green-600':'text-red-500'}`}>{v||0} kg/ha {ok?'✓':'⚠'}</span>
                          </div>
                          <ProgressBar value={Math.min(v||0,max)} max={max} height="h-1.5" color={ok?'green':'red'}/>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'rotation' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm font-bold text-[rgb(var(--c-text))]">{rotations.length} rotation plans</p>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={()=>setRotationOpen(true)}>New Plan</Button>
          </div>
          {rotations.map(rot=>(
            <div key={rot._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div><p className="font-extrabold text-[rgb(var(--c-text))]">{rot.fieldName}</p><p className="text-xs text-[rgb(var(--c-muted))]">Year {rot.year}</p></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[['Season 1',rot.season1,'🌱'],['Season 2',rot.season2,'🌿'],['Season 3',rot.season3,'🌾']].map(([label,crop,emoji])=>(
                  <div key={label} className="bg-[rgb(var(--c-bg))] rounded-xl p-4 text-center border-2 border-dashed border-[rgb(var(--c-border))]">
                    <p className="text-2xl mb-1">{crop?emoji:'—'}</p>
                    <p className="text-xs font-bold text-[rgb(var(--c-text))]">{crop||'Fallow'}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{label}</p>
                  </div>
                ))}
              </div>
              {rot.notes && <p className="text-xs text-[rgb(var(--c-muted))] mt-3 italic">{rot.notes}</p>}
            </div>
          ))}
          {rotations.length===0 && <EmptyState icon="🔄" title="No rotation plans" message="Plan crop rotations to maintain soil health and break pest cycles." action={()=>setRotationOpen(true)} actionLabel="Add Plan"/>}
        </div>
      )}

      {/* AMENDMENTS TAB */}
      {tab === 'amendments' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Lime Applied','4.2 t','blue'],['Fertilizer Used','1.8 t','green'],['Compost Added','6.5 t','amber'],['Total Cost','$2,840','purple']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="Amendment Schedule — Active Fields">
            <div className="space-y-3">
              {[
                {field:'Field X',amendment:'Dolomite Lime',rate:'2 t/ha',area:4.2,total:'8.4 t',purpose:'pH Correction (5.8 → 6.5)',applied:'2023-09-10',cost:'$840',status:'completed'},
                {field:'Field M',amendment:'Urea (46-0-0)',rate:'45 kg/ha',area:3.1,total:'139.5 kg',purpose:'Nitrogen Deficiency',applied:'2023-10-05',cost:'$195',status:'scheduled'},
                {field:'Field Z',amendment:'Single Superphosphate',rate:'150 kg/ha',area:2.8,total:'420 kg',purpose:'P Deficiency',applied:'2023-10-12',cost:'$310',status:'in_progress'},
                {field:'Field K',amendment:'Zinc Sulphate',rate:'15 kg/ha',area:1.9,total:'28.5 kg',purpose:'Zn Micronutrient',applied:'2023-10-08',cost:'$95',status:'completed'},
                {field:'Field E',amendment:'Compost',rate:'5 t/ha',area:5.5,total:'27.5 t',purpose:'Organic Matter Build-up',applied:'2023-09-20',cost:'$825',status:'completed'},
              ].map((a,i)=>(
                <div key={i} className={`p-4 rounded-2xl border ${a.status==='scheduled'?'border-blue-200 bg-blue-50/30 dark:bg-blue-900/10':a.status==='in_progress'?'border-amber-200 bg-amber-50/30':'border-green-200 bg-green-50/30 dark:bg-green-900/10'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{a.field} — {a.amendment}</p>
                        <Badge color={a.status==='completed'?'green':a.status==='in_progress'?'amber':'blue'} dot size="xs">{a.status.replace('_',' ')}</Badge>
                      </div>
                      <p className="text-xs text-[rgb(var(--c-muted))]">Purpose: {a.purpose}</p>
                    </div>
                    <p className="text-sm font-extrabold text-green-600">{a.cost}</p>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-[10px]">
                    {[['Rate',a.rate],['Area',`${a.area} ha`],['Total',a.total],['Date',a.applied]].map(([l,v])=>(
                      <div key={l} className="bg-white/60 dark:bg-black/20 rounded-lg p-1.5 text-center"><p className="text-[rgb(var(--c-muted))]">{l}</p><p className="font-bold text-[rgb(var(--c-text))]">{v}</p></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" className="mt-4" icon={<Plus className="w-4 h-4"/>} onClick={()=>toast.success('Add amendment dialog')}>Log Amendment</Button>
          </DataCard>
        </div>
      )}

      {/* pH TRACKER TAB */}
      {tab === 'ph_tracker' && (
        <div className="space-y-4">
          <DataCard title="pH History by Field — 6 Months">
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={[
                {month:'May',fx:5.8,fm:5.2,fz:6.4,fk:6.1},{month:'Jun',fx:5.9,fm:5.3,fz:6.5,fk:6.2},
                {month:'Jul',fx:6.0,fm:5.4,fz:6.6,fk:6.3},{month:'Aug',fx:6.1,fm:5.5,fz:6.7,fk:6.4},
                {month:'Sep',fx:6.2,fm:5.6,fz:6.8,fk:6.5},{month:'Oct',fx:6.2,fm:5.8,fz:6.7,fk:6.4},
              ]}>
                <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis domain={[4.5,8]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip content={({active,payload,label})=>active&&payload?.length?<div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.stroke||p.color}}>{p.name}: <strong>{p.value}</strong> pH</p>)}</div>:null}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <ReferenceLine y={6.0} stroke="#22c55e" strokeDasharray="4 4" label={{value:'Min Opt.',fontSize:9,fill:'#22c55e'}}/>
                <ReferenceLine y={7.0} stroke="#22c55e" strokeDasharray="4 4" label={{value:'Max Opt.',fontSize:9,fill:'#22c55e'}}/>
                <Line type="monotone" dataKey="fx" name="Field X" stroke="#22c55e" strokeWidth={2} dot={{r:3}}/>
                <Line type="monotone" dataKey="fm" name="Field M" stroke="#ef4444" strokeWidth={2} dot={{r:3}} strokeDasharray="4 2"/>
                <Line type="monotone" dataKey="fz" name="Field Z" stroke="#3b82f6" strokeWidth={2} dot={{r:3}}/>
                <Line type="monotone" dataKey="fk" name="Field K" stroke="#f59e0b" strokeWidth={2} dot={{r:3}} strokeDasharray="2 3"/>
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[{field:'Field X',ph:6.2,trend:'↑',note:'Improving after lime',color:'green'},{field:'Field M',ph:5.8,trend:'↑',note:'Still below optimal — apply more lime',color:'amber'},{field:'Field Z',ph:6.7,trend:'→',note:'Optimal range',color:'green'},{field:'Field K',ph:6.4,trend:'→',note:'Optimal range',color:'green'}].map(f=>(
              <div key={f.field} className={`rounded-2xl p-4 text-center border ${f.color==='green'?'border-green-200 bg-green-50 dark:bg-green-900/10':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                <p className="font-extrabold text-sm mb-1 text-[rgb(var(--c-text))]">{f.field}</p>
                <p className={`text-4xl font-black ${f.color==='green'?'text-green-600':'text-amber-600'}`}>{f.ph}</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-1">pH {f.trend} trending</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">{f.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CARBON SOIL TAB */}
      {tab === 'carbon_soil' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Soil Organic Carbon','2.4%','green'],['SOC Trend','+0.2% YoY','teal'],['Sequestration Rate','1.8 tCO₂e/ha/yr','blue'],['Carbon Credits Eligible','3.6 tCO₂e','purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌍 Soil Carbon by Field">
              <div className="space-y-3 pt-2">
                {[['Field X',2.8,3.0,'green'],['Field Z',2.4,2.5,'green'],['Field M',1.9,2.5,'amber'],['Field K',2.2,2.5,'amber'],['Field E',1.4,2.0,'red'],['Field A',2.0,2.5,'amber']].map(([f,soc,target,c]) => (
                  <div key={f}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-bold">{f}</span>
                      <div className="flex gap-2"><span className={`font-extrabold text-${c}-600`}>{soc}% SOC</span><span className="text-[rgb(var(--c-muted))]">Target: {target}%</span></div>
                    </div>
                    <ProgressBar value={soc} max={target} color={c} height="h-2"/>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🌱 Carbon Sequestration Practices">
              <div className="space-y-3">
                {[
                  { practice:'Cover Cropping (legumes)', contribution:'+0.6 tCO₂e/ha', fields:'Field E, Field A', status:'active' },
                  { practice:'Biochar Amendment', contribution:'+0.4 tCO₂e/ha', fields:'Field M pilot', status:'pilot' },
                  { practice:'No-Till / Reduced-Till', contribution:'+0.3 tCO₂e/ha', fields:'All fields', status:'active' },
                  { practice:'Manure Composting', contribution:'+0.2 tCO₂e/ha', fields:'All fields', status:'active' },
                  { practice:'Agroforestry Border Trees', contribution:'+0.5 tCO₂e/ha', fields:'Field X, Z', status:'planned' },
                ].map(p => (
                  <div key={p.practice} className={`flex items-start gap-3 p-3 rounded-xl border ${p.status==='active'?'border-green-200 bg-green-50 dark:bg-green-900/10':p.status==='pilot'?'border-blue-200 bg-blue-50 dark:bg-blue-900/10':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex-1"><p className="font-bold text-xs">{p.practice}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">{p.fields}</p></div>
                    <div className="text-right"><p className="text-xs font-extrabold text-green-600">{p.contribution}</p><Badge color={p.status==='active'?'green':p.status==='pilot'?'blue':'gray'} size="xs">{p.status}</Badge></div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* MICROBIOME TAB */}
      {tab === 'microbiome' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧬 Soil Microbiome Analysis" message="Soil microbiome data from last SON Soil Health Lab test (Oct 2023). Healthy microbiome supports nutrient cycling and disease suppression." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Microbial Diversity','High (8.4)','green'],['Bacterial Count','4.2×10⁸ CFU/g','blue'],['Fungal Count','3.1×10⁶ CFU/g','teal'],['Earthworm Density','18/m²','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🧬 Microbiome Health by Field">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[
                { field:'Field X', score:88, bacteria:'High', fungi:'Moderate', mycorrhizae:'Present', nematodes:'Beneficial', ph:6.8, notes:'Excellent microbiome diversity. Continue no-till practices.' },
                { field:'Field M', score:65, bacteria:'Moderate', fungi:'Low', mycorrhizae:'Absent', nematodes:'Mixed', ph:5.9, notes:'Fungal count low. Apply mycorrhizal inoculant at next planting.' },
                { field:'Field Z', score:82, bacteria:'High', fungi:'High', mycorrhizae:'Present', ph:6.5, nematodes:'Beneficial', notes:'Tomato rotation has boosted fungal diversity.' },
                { field:'Field E', score:48, bacteria:'Low', fungi:'Very Low', mycorrhizae:'Absent', nematodes:'Pathogenic', ph:4.8, notes:'Degraded microbiome. Urgent: lime application + compost needed.' },
              ].map(f => (
                <div key={f.field} className={`p-4 rounded-xl border ${f.score >= 80 ? 'border-green-200 bg-green-50 dark:bg-green-900/10' : f.score >= 65 ? 'border-amber-200 bg-amber-50 dark:bg-amber-900/10' : 'border-red-200 bg-red-50 dark:bg-red-900/10'}`}>
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-extrabold text-sm">{f.field}</p>
                    <span className={`text-xl font-black ${f.score >= 80 ? 'text-green-600' : f.score >= 65 ? 'text-amber-600' : 'text-red-600'}`}>{f.score}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[9px] mb-2">
                    {[['Bacteria',f.bacteria],['Fungi',f.fungi],['Mycorrhizae',f.mycorrhizae],['Nematodes',f.nematodes]].map(([l,v]) => (
                      <div key={l} className="bg-white/50 dark:bg-black/10 rounded p-1"><span className="text-[rgb(var(--c-muted))]">{l}: </span><span className="font-bold">{v}</span></div>
                    ))}
                  </div>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">{f.notes}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}
      <Modal isOpen={rotationOpen} onClose={()=>setRotationOpen(false)} title="Create Crop Rotation Plan" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Field" required><Select value={rotForm.fieldName} onChange={e=>setRotForm(p=>({...p,fieldName:e.target.value}))}><option value="">Select field</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
            <FormField label="Year"><Input type="number" value={rotForm.year} onChange={e=>setRotForm(p=>({...p,year:e.target.value}))} min="2020" max="2030"/></FormField>
          </div>
          {[['Season 1 (Jan–Apr)','season1'],['Season 2 (May–Aug)','season2'],['Season 3 (Sep–Dec)','season3']].map(([label,key])=>(
            <FormField key={key} label={label}><Select value={rotForm[key]} onChange={e=>setRotForm(p=>({...p,[key]:e.target.value}))}><option value="">Fallow / None</option>{CROPS.map(c=><option key={c}>{c}</option>)}</Select></FormField>
          ))}
          <FormField label="Notes"><Textarea value={rotForm.notes} onChange={e=>setRotForm(p=>({...p,notes:e.target.value}))} rows={2} maxLength={300} placeholder="Rationale, expected benefits..."/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setRotationOpen(false)}>Cancel</Button>
            <Button onClick={handleRotation} loading={saving}>Create Plan</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Record Soil Test" size="xl"><SoilForm onSave={handleCreate} label="Record Test"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Soil Record" subtitle={selected?.fieldName} size="xl"><SoilForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Delete Record" message="Delete this soil test record?" icon="🗑"/>
      {tab === 'variable_rate' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📡 Variable Rate Application Maps" message="Apply different fertilizer and chemical rates across different soil zones within each field to optimize inputs and maximize ROI. Connected to smart spreader equipment." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active VRA Plans','4 fields','green'],['Input Savings (est.)','18% vs blanket','teal'],['Zones Mapped','24 zones','blue'],['Accuracy','±0.5m GPS','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🗺️ Nitrogen VRA Map — Field X">
              <div className="bg-gradient-to-br from-green-50 to-lime-50 dark:from-green-900/20 dark:to-lime-900/10 rounded-2xl p-4 border border-green-200">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-xs font-bold">N Application Rate (kg/ha)</p>
                  <LiveBadge label="Latest map: Oct 8" color="green"/>
                </div>
                <div className="grid grid-cols-6 gap-0.5 mb-3">
                  {Array.from({length:42},(_,i) => {
                    const rates = [80,100,120,140,160,80,100,120,80,100,140,120,160,140,100,80,120,160,100,80,140,120,80,100,160,80,120,100,140,80,100,120,160,80,120,100,140,120,80,100,140,160];
                    const r = rates[i] || 100;
                    const color = r <= 80 ? 'bg-yellow-200' : r <= 100 ? 'bg-lime-300' : r <= 120 ? 'bg-green-400' : r <= 140 ? 'bg-emerald-500' : 'bg-teal-600';
                    return <div key={i} className={`h-5 ${color} rounded-sm`} title={r + ' kg/ha'}/>;
                  })}
                </div>
                <div className="flex justify-between text-[8px] gap-1">
                  {[['bg-yellow-200','80 kg'],['bg-lime-300','100 kg'],['bg-green-400','120 kg'],['bg-emerald-500','140 kg'],['bg-teal-600','160 kg']].map(([c,l]) => (
                    <div key={l} className="flex items-center gap-1"><div className={`w-3 h-3 ${c} rounded`}/>{l}</div>
                  ))}
                </div>
              </div>
              <div className="mt-3 text-xs text-[rgb(var(--c-muted))]">
                <p>Blanket rate: <span className="font-bold">120 kg/ha</span> · VRA range: <span className="font-bold text-green-600">80–160 kg/ha</span></p>
                <p className="mt-1">Savings vs blanket: <span className="font-bold text-green-600">₦18,400 (22%) · 42 kg N saved</span></p>
              </div>
            </DataCard>
            <DataCard title="📋 VRA Prescription Plans">
              <div className="space-y-3">
                {[
                  { field:'Field X', nutrient:'Nitrogen (Urea)', method:'Spreader', rate_range:'80–160 kg/ha', zones:7, saving:'₦18,400', status:'active', equipment:'John Deere S780 w/ISOBUS' },
                  { field:'Field M', nutrient:'Phosphorus (DAP)', method:'Spreader', rate_range:'60–140 kg/ha', zones:3, saving:'₦8,200', status:'active', equipment:'Kubota M7 w/controller' },
                  { field:'Field Z', nutrient:'Lime (dolomite)', method:'Spreader', rate_range:'0–2,500 kg/ha', zones:5, saving:'₦12,800', status:'scheduled', equipment:'External contractor' },
                  { field:'Field K', nutrient:'Irrigation water', method:'Drip zones', rate_range:'2–8 mm/day', zones:4, saving:'18,000L/season', status:'active', equipment:'Smart drip controller' },
                ].map(v => (
                  <div key={v.field+v.nutrient} className={`p-3 rounded-xl border ${v.status === 'active' ? 'border-green-200 bg-green-50/5' : 'border-amber-200 bg-amber-50/10'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-extrabold text-xs">{v.field} — {v.nutrient}</p>
                      <Badge color={v.status === 'active' ? 'green' : 'amber'} size="xs">{v.status}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[9px]">
                      <span><span className="text-[rgb(var(--c-muted))]">Method: </span>{v.method}</span>
                      <span><span className="text-[rgb(var(--c-muted))]">Rate: </span>{v.rate_range}</span>
                      <span><span className="text-[rgb(var(--c-muted))]">Zones: </span>{v.zones}</span>
                      <span className="text-green-600 font-bold">Saves: {v.saving}</span>
                    </div>
                    <p className="text-[8px] text-[rgb(var(--c-muted))] mt-1">⚙️ {v.equipment}</p>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'soil_health_index' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Overall SHI','74 / 100','green'],['Biological Score','68 / 100','teal'],['Chemical Score','79 / 100','blue'],['Physical Score','76 / 100','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="❤️ Soil Health Index — All Fields">
              <div className="space-y-4">
                {[
                  { field:'Field X', shi:82, bio:78, chem:86, phys:82, trend:'improving', crop:'Rice' },
                  { field:'Field M', shi:68, bio:62, chem:72, phys:70, trend:'stable', crop:'Potato' },
                  { field:'Field Z', shi:88, bio:84, chem:90, phys:90, trend:'improving', crop:'Cabbage' },
                  { field:'Field K', shi:74, bio:70, chem:76, phys:76, trend:'improving', crop:'Chilli' },
                  { field:'Field E', shi:48, bio:40, chem:52, phys:52, trend:'declining', crop:'Fallow' },
                  { field:'Field A', shi:62, bio:56, chem:66, phys:64, trend:'stable', crop:'Preparing' },
                ].map(f => (
                  <div key={f.field} className="p-3.5 bg-[rgb(var(--c-bg))] rounded-2xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <p className="font-extrabold text-sm">{f.field}</p>
                        <Badge color={f.trend === 'improving' ? 'green' : f.trend === 'declining' ? 'red' : 'gray'} size="xs">{f.trend === 'improving' ? '↑' : f.trend === 'declining' ? '↓' : '→'} {f.trend}</Badge>
                      </div>
                      <span className={`text-xl font-black ${f.shi >= 80 ? 'text-green-600' : f.shi >= 65 ? 'text-blue-500' : f.shi >= 50 ? 'text-amber-500' : 'text-red-500'}`}>{f.shi}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[9px]">
                      {[['🦠 Biological',f.bio],['🧪 Chemical',f.chem],['🪨 Physical',f.phys]].map(([l,v]) => (
                        <div key={l}>
                          <div className="flex justify-between mb-0.5"><span className="text-[rgb(var(--c-muted))]">{l}</span><span className="font-bold">{v}</span></div>
                          <ProgressBar value={v} max={100} color={v >= 80 ? 'green' : v >= 65 ? 'blue' : v >= 50 ? 'amber' : 'red'} height="h-1.5"/>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="📈 SHI Trend — 3 Years">
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={[
                    {season:'2020/21',FX:72,FM:62,FZ:80,FK:68,avg:70},{season:'2021/22',FX:76,FM:64,FZ:84,FK:70,avg:73},
                    {season:'2022/23',FX:80,FM:66,FZ:86,FK:72,avg:76},{season:'2023/24',FX:82,FM:68,FZ:88,FK:74,avg:78},
                  ]}>
                    <XAxis dataKey="season" tick={{fontSize:8,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <YAxis domain={[55,95]} tick={{fontSize:8,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <Tooltip/>
                    <Legend iconSize={7} wrapperStyle={{fontSize:8}}/>
                    <Line type="monotone" dataKey="FX" name="Field X" stroke="#22c55e" strokeWidth={2} dot={{r:2}}/>
                    <Line type="monotone" dataKey="FM" name="Field M" stroke="#3b82f6" strokeWidth={2} dot={{r:2}}/>
                    <Line type="monotone" dataKey="FZ" name="Field Z" stroke="#a855f7" strokeWidth={2} dot={{r:2}}/>
                    <Line type="monotone" dataKey="avg" name="Farm Avg" stroke="#f59e0b" strokeWidth={2.5} strokeDasharray="4 2" dot={false}/>
                  </LineChart>
                </ResponsiveContainer>
              </DataCard>
              <DataCard title="🛠️ Soil Health Improvement Plan">
                {[
                  { field:'Field E', issue:'Severely degraded — SHI 48', actions:['Apply dolomite lime 2,500kg/ha','Sow Mucuna/cowpea cover crop','Add biochar 2t/ha','Subsurface aeration ripping'], priority:'urgent' },
                  { field:'Field M', issue:'Biological activity low — SHI 68', actions:['Reduce synthetic nitrogen by 15%','Apply compost tea monthly','Introduce mycorrhizal inoculant','Reduce tillage frequency'], priority:'medium' },
                ].map(p => (
                  <div key={p.field} className={`p-3.5 rounded-xl border mb-3 ${p.priority === 'urgent' ? 'border-red-200 bg-red-50/10' : 'border-amber-200 bg-amber-50/10'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-extrabold text-xs">{p.field}</p>
                      <Badge color={p.priority === 'urgent' ? 'red' : 'amber'} size="xs">{p.priority}</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">{p.issue}</p>
                    <div className="space-y-1">
                      {p.actions.map(a => <div key={a} className="flex items-center gap-2 text-[10px]"><span className="text-green-500">→</span><span>{a}</span></div>)}
                    </div>
                  </div>
                ))}
              </DataCard>
            </div>
          </div>
        </div>
      )}


      {tab === 'microbiome' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🦠 Soil Microbiome & Biological Health" message="The soil microbiome drives nutrient cycling, disease suppression, and organic matter decomposition. Monitor biological indicators to manage soil as a living ecosystem." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Biological Activity Index','72/100 (Good)','green'],['Microbial Biomass Carbon','384 mg/kg','teal'],['Earthworm Count','8.4/m² (healthy)','blue'],['Mycorrhizal Colonisation','62%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🦠 Soil Biological Indicators by Field">
              <div className="space-y-3">
                {[
                  {field:'Field X',mbc:412,earthworms:9.2,respiration:48,fungi:'high',bacteria:'high',overall:84,color:'green'},
                  {field:'Field M',mbc:368,earthworms:7.8,respiration:42,fungi:'medium',bacteria:'high',overall:76,color:'teal'},
                  {field:'Field Z',mbc:394,earthworms:8.4,respiration:44,fungi:'medium',bacteria:'high',overall:79,color:'teal'},
                  {field:'Field K',mbc:356,earthworms:7.2,respiration:38,fungi:'medium',bacteria:'medium',overall:71,color:'blue'},
                  {field:'Field E',mbc:184,earthworms:2.8,respiration:18,fungi:'low',bacteria:'low',overall:32,color:'red'},
                  {field:'Field A',mbc:248,earthworms:4.4,respiration:26,fungi:'low',bacteria:'medium',overall:48,color:'amber'},
                ].map(f => (
                  <div key={f.field} className="p-3 rounded-xl border border-[rgb(var(--c-border))] flex items-center gap-4">
                    <div className="w-12 h-12 shrink-0">
                      <svg viewBox="0 0 48 48" className="w-full h-full">
                        <circle cx="24" cy="24" r="20" fill="none" stroke="rgb(var(--c-border))" strokeWidth="4"/>
                        <circle cx="24" cy="24" r="20" fill="none"
                          stroke={f.overall>75?'#22c55e':f.overall>50?'#3b82f6':f.overall>30?'#f59e0b':'#ef4444'}
                          strokeWidth="5" strokeDasharray={`${(f.overall/100)*125.6} 125.6`}
                          strokeLinecap="round" transform="rotate(-90 24 24)"/>
                        <text x="24" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="currentColor">{f.overall}</text>
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="font-extrabold text-sm">{f.field}</p>
                      <div className="grid grid-cols-3 gap-1 text-[9px] mt-1">
                        <span>MBC: <b>{f.mbc}</b> mg/kg</span>
                        <span>🪱 {f.earthworms}/m²</span>
                        <span>Resp: {f.respiration} μg/g/d</span>
                        <span>Fungi: <Badge color={f.fungi==='high'?'green':f.fungi==='medium'?'blue':'red'} size="xs">{f.fungi}</Badge></span>
                        <span>Bact: <Badge color={f.bacteria==='high'?'green':f.bacteria==='medium'?'blue':'red'} size="xs">{f.bacteria}</Badge></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-4">
              <DataCard title="🌱 Biological Inputs Programme">
                {[
                  {product:'Trichoderma harzianum (T-22)',type:'Biofungicide',target:'Pythium, Fusarium root rots',rate:'2kg/ha at planting',fields:'All fields',cost:'₦8,400/ha',efficacy:'62% disease suppression',status:'active'},
                  {product:'Rhizobium inoculant',type:'N-fixer',target:'Nitrogen fixation (legumes)',rate:'Seed treatment',fields:'Cover crop areas',cost:'₦1,200/ha',efficacy:'+28kg N/ha fixed',status:'active'},
                  {product:'Mycorrhizal inoculant (GLOMUS)',type:'AMF',target:'P uptake, drought tolerance',rate:'1kg/ha at planting',fields:'Field E (rehabilitation)',cost:'₦12,000/ha',efficacy:'+18% P uptake',status:'planned'},
                  {product:'Bacillus subtilis',type:'Biobactericide',target:'Bacterial leaf blight',rate:'2L/200L water spray',fields:'Field X (rice)',cost:'₦4,800/ha',efficacy:'70% suppression',status:'active'},
                ].map(b => (
                  <div key={b.product} className="p-3 mb-2 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <p className="font-extrabold text-xs">{b.product}</p>
                        <div className="flex gap-1 mt-0.5">
                          <Badge color="green" size="xs">{b.type}</Badge>
                          <Badge color={b.status==='active'?'teal':'gray'} size="xs">{b.status}</Badge>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold text-green-600">{b.cost}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[9px] text-[rgb(var(--c-muted))]">
                      <span>Target: {b.target}</span>
                      <span>Rate: {b.rate}</span>
                      <span>Efficacy: <b className="text-green-600">{b.efficacy}</b></span>
                    </div>
                  </div>
                ))}
              </DataCard>
              <DataCard title="🌿 Soil Organic Matter Building Plan">
                <div className="space-y-2 text-xs">
                  {[
                    {action:'Apply compost 6 t/ha — Field E rehabilitation',timing:'Nov 2023',cost:'₦48,000',impact:'+0.6% OM in 12 months'},
                    {action:'Plant sunn hemp cover crop — Field E, A',timing:'Nov 2023',cost:'₦12,000',impact:'+80kg N/ha, +0.3% OM'},
                    {action:'Retain rice stubble — mulch incorporation Field X',timing:'Post-harvest Oct',cost:'₦0',impact:'+0.2% OM, +soil moisture retention'},
                    {action:'Apply biochar 2 t/ha — Field E',timing:'Dec 2023',cost:'₦24,000',impact:'+water retention 18%, +CEC 22%'},
                  ].map(a => (
                    <div key={a.action} className="p-2.5 bg-green-50 dark:bg-green-900/10 border border-green-100 rounded-xl">
                      <p className="font-semibold">{a.action}</p>
                      <div className="flex gap-3 mt-0.5 text-[9px]">
                        <span className="text-[rgb(var(--c-muted))]">⏰ {a.timing}</span>
                        <span className="text-amber-600 font-bold">{a.cost}</span>
                        <span className="text-green-600 font-bold">→ {a.impact}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}

      {tab === 'nutrient_budget' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⚖️ Field Nutrient Budget" message="Balance nutrients removed by crops against nutrients applied to maintain long-term soil fertility and avoid over or under-fertilization." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['N Balance (all fields)','+22 kg/ha surplus','green'],['P Balance','-8 kg/ha deficit','red'],['K Balance','+4 kg/ha balanced','teal'],['Lime Requirement','Field E: 1.2 t/ha','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="⚖️ Annual Nutrient Budget — All Fields">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Field','Crop','N Applied','N Removed','N Balance','P Applied','P Removed','P Balance','K Applied','K Balance'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    {field:'Field X',crop:'Rice',napp:148,nrem:112,papp:28,prem:22,kapp:68,krem:72},
                    {field:'Field M',crop:'Potato',napp:184,nrem:162,papp:42,prem:48,kapp:124,krem:132},
                    {field:'Field Z',crop:'Cabbage',napp:168,nrem:148,papp:36,prem:32,kapp:92,krem:88},
                    {field:'Field K',crop:'Chilli',napp:142,nrem:124,papp:28,prem:38,kapp:84,krem:78},
                    {field:'Field E',crop:'Maize',napp:124,nrem:112,papp:22,prem:30,kapp:62,krem:68},
                  ].map(r => {
                    const nb = r.napp-r.nrem, pb = r.papp-r.prem, kb = r.kapp-r.krem;
                    return (
                      <tr key={r.field} className="hover:bg-[rgb(var(--c-bg))]">
                        <td className="px-2 py-2.5 font-extrabold">{r.field}</td>
                        <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.crop}</td>
                        <td className="px-2 py-2.5">{r.napp}</td>
                        <td className="px-2 py-2.5">{r.nrem}</td>
                        <td className={`px-2 py-2.5 font-extrabold ${nb>0?'text-green-600':nb<-10?'text-red-500':'text-amber-500'}`}>{nb>0?'+':''}{nb} kg/ha</td>
                        <td className="px-2 py-2.5">{r.papp}</td>
                        <td className="px-2 py-2.5">{r.prem}</td>
                        <td className={`px-2 py-2.5 font-extrabold ${pb>0?'text-green-600':pb<-10?'text-red-500':'text-amber-500'}`}>{pb>0?'+':''}{pb} kg/ha</td>
                        <td className="px-2 py-2.5">{r.kapp}</td>
                        <td className={`px-2 py-2.5 font-extrabold ${kb>0?'text-green-600':kb<-10?'text-red-500':'text-amber-500'}`}>{kb>0?'+':''}{kb} kg/ha</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-[9px] text-amber-600 mt-3 font-bold">⚠️ Field M: Phosphorus deficit -6 kg/ha. Field E: Deficit across N, P, K — urgent rehabilitation needed.</p>
          </DataCard>
        </div>
      )}

    </div>
  );
}

const mockRecords = [
  {_id:'s1',fieldName:'Field X',testDate:'2023-08-01',soilType:'loam',phLevel:6.8,N:42,P:38,K:55,Ca:180,Mg:45,S:22,Zn:2.1,B:0.8,organicMatter:3.2,cec:18,ec:1.2,moisture:28,bulkDensity:1.3,currentCrop:'Rice',recommendedCrop:'Soybean',notes:'Excellent baseline — maintain organic matter',tester:'Soil Lab NG',rating:4,createdAt:'2023-08-01T10:00:00Z'},
  {_id:'s2',fieldName:'Field M',testDate:'2023-08-05',soilType:'clay',phLevel:6.2,N:28,P:22,K:35,Ca:120,Mg:32,S:15,Zn:1.2,B:0.5,organicMatter:2.1,cec:24,ec:0.9,moisture:35,bulkDensity:1.5,currentCrop:'Maize',recommendedCrop:'Cowpea',notes:'Low N — apply urea at 120 kg/ha',tester:'Soil Lab NG',rating:3,createdAt:'2023-08-05T10:00:00Z'},
  {_id:'s3',fieldName:'Field E',testDate:'2023-09-01',soilType:'sandy',phLevel:5.8,N:12,P:8,K:20,Ca:60,Mg:18,S:8,Zn:0.8,B:0.3,organicMatter:1.0,cec:8,ec:0.5,moisture:12,bulkDensity:1.6,currentCrop:'',recommendedCrop:'Groundnut',notes:'Low pH — apply 2t/ha agricultural lime. Very low organic matter.',tester:'Agro Test Centre',rating:2,createdAt:'2023-09-01T10:00:00Z'},
  {_id:'s4',fieldName:'Field Z',testDate:'2023-08-15',soilType:'loam',phLevel:7.0,N:48,P:44,K:60,Ca:200,Mg:52,S:28,Zn:2.8,B:1.0,organicMatter:4.1,cec:22,ec:1.8,moisture:32,bulkDensity:1.2,currentCrop:'Cabbage',recommendedCrop:'Tomato',notes:'Excellent soil health — benchmark field',tester:'Soil Lab NG',rating:5,createdAt:'2023-08-15T10:00:00Z'},
];
const mockRotations = [
  {_id:'r1',fieldName:'Field X',year:2024,season1:'Rice',season2:'Soybean',season3:'Cowpea',notes:'N-fixing legume in S2 & S3 to replenish nitrogen after rice'},
  {_id:'r2',fieldName:'Field M',year:2024,season1:'Maize',season2:'Groundnut',season3:'',notes:'Groundnut to fix nitrogen after maize'},
  {_id:'r3',fieldName:'Field Z',year:2024,season1:'Cabbage',season2:'Tomato',season3:'Maize',notes:'Diverse rotation to break soil-borne disease cycles'},
];
const mockRadarNutrients = [
  {nutrient:'N',['Field X']:70,['Field M']:47,['Field Z']:80},
  {nutrient:'P',['Field X']:76,['Field M']:44,['Field Z']:88},
  {nutrient:'K',['Field X']:69,['Field M']:44,['Field Z']:75},
  {nutrient:'Ca',['Field X']:72,['Field M']:48,['Field Z']:80},
  {nutrient:'Mg',['Field X']:60,['Field M']:43,['Field Z']:69},
  {nutrient:'OM',['Field X']:64,['Field M']:42,['Field Z']:82},
];
const mockOMTrend = [{date:'Jan-23',['Field X']:2.8,['Field M']:1.8,['Field Z']:3.8,['Field E']:0.8},{date:'Apr-23',['Field X']:3.0,['Field M']:1.9,['Field Z']:3.9,['Field E']:0.9},{date:'Aug-23',['Field X']:3.2,['Field M']:2.1,['Field Z']:4.1,['Field E']:1.0}];
const mockRecommendations = [
  {field:'Field E',urgency:'high',recommendation:'Apply 2–3 t/ha agricultural lime to raise pH from 5.8 to 6.5. Also apply 120 kg/ha NPK 20:10:10 and 2 t/ha compost.',cost:'~$180/ha'},
  {field:'Field M',urgency:'medium',recommendation:'Apply 120 kg/ha Urea to correct nitrogen deficiency. Consider green manure crop in next rotation.',cost:'~$65/ha'},
  {field:'Field X',urgency:'low',recommendation:'Maintain current regime. Apply potassium sulphate 50 kg/ha. Continue organic matter program.',cost:'~$28/ha'},
  {field:'Field Z',urgency:'low',recommendation:'Excellent fertility. Continue current crop rotation. Minor P topdress recommended mid-season.',cost:'~$20/ha'},
];
