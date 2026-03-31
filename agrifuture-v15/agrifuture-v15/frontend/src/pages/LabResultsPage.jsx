import { useState, useMemo } from 'react';
import { FlaskConical, Plus, Edit, Trash2, Eye, Download, RefreshCw, CheckCircle, AlertTriangle, Upload, FileText, Calendar, BarChart2, TrendingUp, TrendingDown, Filter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, LineChart, Line, ComposedChart, Legend, ReferenceLine } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput, LiveBadge, Pagination , DataTable, DataTable } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const TEST_TYPES = ['Soil NPK', 'Soil pH & EC', 'Soil Micronutrients', 'Water Quality', 'Plant Tissue', 'Pesticide Residue', 'Heavy Metals', 'Organic Matter'];
const STATUSES = ['pending', 'in_lab', 'completed', 'action_needed'];
const FIELDS = ['Field X','Field M','Field Z','Field K','Field E','Field A','Field B'];
const LABS = ['FARO Lab Ibadan','IITA Soil Lab','Crop Research Institute','AgriTest Nigeria','State ADP Lab'];
const STATUS_COLORS = { pending:'gray', in_lab:'blue', completed:'green', action_needed:'red' };

const OPTIMAL_RANGES = {
  nitrogen:    { min: 25, max: 50, unit: 'ppm', name: 'Nitrogen (N)' },
  phosphorus:  { min: 15, max: 35, unit: 'ppm', name: 'Phosphorus (P)' },
  potassium:   { min: 120, max: 200, unit: 'ppm', name: 'Potassium (K)' },
  ph:          { min: 6.0, max: 7.0, unit: 'pH', name: 'Soil pH' },
  ec:          { min: 0.5, max: 2.0, unit: 'dS/m', name: 'Electrical Conductivity' },
  calcium:     { min: 800, max: 2000, unit: 'ppm', name: 'Calcium (Ca)' },
  magnesium:   { min: 100, max: 300, unit: 'ppm', name: 'Magnesium (Mg)' },
  organicMatter:{ min: 3, max: 6, unit: '%', name: 'Organic Matter' },
  zinc:        { min: 0.5, max: 2.5, unit: 'ppm', name: 'Zinc (Zn)' },
  iron:        { min: 10, max: 50, unit: 'ppm', name: 'Iron (Fe)' },
};

const DEFAULT_FORM = { type: 'Soil NPK', fieldName: 'Field X', lab: LABS[0], sampleDate: '', receivedDate: '', status: 'pending', notes: '', nitrogen:'', phosphorus:'', potassium:'', ph:'', ec:'', calcium:'', magnesium:'', organicMatter:'', zinc:'', iron:'' };

export default function LabResultsPage() {
  const toast = useToast();
  const [tests, setTests] = useState(mockTests);
  const [tab, setTab] = useState('results');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterField, setFilterField] = useState('');
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const sf = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = useMemo(() => tests.filter(t => {
    if (search && !t.fieldName?.toLowerCase().includes(search.toLowerCase()) && !t.type?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && t.status !== filterStatus) return false;
    if (filterField && t.fieldName !== filterField) return false;
    if (filterType && t.type !== filterType) return false;
    return true;
  }), [tests, search, filterStatus, filterField, filterType]);

  const stats = useMemo(() => ({
    total: tests.length,
    completed: tests.filter(t => t.status === 'completed').length,
    actionNeeded: tests.filter(t => t.status === 'action_needed').length,
    pending: tests.filter(t => t.status === 'pending' || t.status === 'in_lab').length,
    avgPh: (tests.filter(t => t.ph).reduce((a, t) => a + parseFloat(t.ph || 0), 0) / Math.max(tests.filter(t => t.ph).length, 1)).toFixed(1),
  }), [tests]);

  const handleCreate = async () => {
    if (!form.type || !form.fieldName) return toast.error('Type and field required.');
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setTests(p => [{ ...form, _id: String(Date.now()), createdAt: new Date().toISOString() }, ...p]);
    setCreateOpen(false); setForm(DEFAULT_FORM);
    toast.success('Lab test logged!');
    setSaving(false);
  };

  const handleEdit = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setTests(p => p.map(t => t._id === selected._id ? { ...t, ...form } : t));
    setEditOpen(false); setDetailOpen(false);
    toast.success('Test record updated!');
    setSaving(false);
  };

  const getParamStatus = (key, val) => {
    if (!val || !OPTIMAL_RANGES[key]) return 'unknown';
    const v = parseFloat(val);
    const { min, max } = OPTIMAL_RANGES[key];
    if (v < min * 0.7 || v > max * 1.3) return 'critical';
    if (v < min || v > max) return 'warning';
    return 'optimal';
  };

  const paramColor = (s) => ({ optimal:'text-green-600', warning:'text-amber-600', critical:'text-red-600', unknown:'text-[rgb(var(--c-muted))]' }[s]);
  const paramBg = (s) => ({ optimal:'bg-green-100 dark:bg-green-900/20', warning:'bg-amber-100 dark:bg-amber-900/20', critical:'bg-red-100 dark:bg-red-900/20', unknown:'bg-[rgb(var(--c-bg))]' }[s]);
  const paramBar = (s) => ({ optimal:'green', warning:'amber', critical:'red', unknown:'gray' }[s]);

  const CT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p => <p key={p.name} style={{ color: p.color || p.stroke }}>{p.name}: <strong>{p.value}</strong></p>)}</div>;
  };

  const TestForm = ({ onSave, label }) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🧪 Test Information</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Test Type"><Select value={form.type} onChange={e => sf('type', e.target.value)}>{TEST_TYPES.map(t => <option key={t}>{t}</option>)}</Select></FormField>
          <FormField label="Field"><Select value={form.fieldName} onChange={e => sf('fieldName', e.target.value)}>{FIELDS.map(f => <option key={f}>{f}</option>)}</Select></FormField>
          <FormField label="Testing Lab"><Select value={form.lab} onChange={e => sf('lab', e.target.value)}>{LABS.map(l => <option key={l}>{l}</option>)}</Select></FormField>
          <FormField label="Status"><Select value={form.status} onChange={e => sf('status', e.target.value)}>{STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</Select></FormField>
          <FormField label="Sample Date"><Input type="date" value={form.sampleDate} onChange={e => sf('sampleDate', e.target.value)} /></FormField>
          <FormField label="Received Date"><Input type="date" value={form.receivedDate} onChange={e => sf('receivedDate', e.target.value)} /></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">📊 Test Results</p>
        <div className="grid grid-cols-3 gap-3">
          {Object.entries(OPTIMAL_RANGES).map(([key, meta]) => (
            <FormField key={key} label={`${meta.name} (${meta.unit})`} hint={`Optimal: ${meta.min}–${meta.max}`}>
              <Input type="number" step="0.1" value={form[key] || ''} onChange={e => sf(key, e.target.value)} placeholder={`e.g. ${(meta.min + meta.max) / 2}`} />
            </FormField>
          ))}
        </div>
      </div>
      <FormField label="Notes / Recommendations"><Input value={form.notes} onChange={e => sf('notes', e.target.value)} placeholder="Lab notes, agronomist comments..." /></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  const trendData = useMemo(() => {
    return tests.filter(t => t.ph).map((t, i) => ({
      label: `Test ${i + 1}`,
      ph: parseFloat(t.ph),
      nitrogen: parseFloat(t.nitrogen) || 0,
      phosphorus: parseFloat(t.phosphorus) || 0,
    })).slice(-6);
  }, [tests]);

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Lab Results"
        subtitle="Soil, water, and plant tissue test results with AI-powered amendment recommendations"
        actions={<>
          <LiveBadge label={`${stats.actionNeeded} Action Needed`} color={stats.actionNeeded > 0 ? 'red' : 'green'} />
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => toast.success('Lab data exported!')}>Export</Button>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setForm(DEFAULT_FORM); setCreateOpen(true); }}>Log Test</Button>
        </>}
      />

      {stats.actionNeeded > 0 && <div className="mb-4"><AlertBanner type="error" title={`${stats.actionNeeded} test${stats.actionNeeded > 1 ? 's' : ''} require corrective action`} message="Soil nutrient levels are outside safe ranges. Review recommendations below." dismissible /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        <StatCard label="Total Tests" value={stats.total} color="blue" />
        <StatCard label="Completed" value={stats.completed} color="green" />
        <StatCard label="Action Needed" value={stats.actionNeeded} color={stats.actionNeeded > 0 ? 'red' : 'green'} />
        <StatCard label="Pending / In Lab" value={stats.pending} color="amber" />
        <StatCard label="Average pH" value={stats.avgPh} color="purple" />
      </div>

      <div className="mb-4">
        <Tabs tabs={[
          { value: 'results', label: '🧪 All Tests', count: tests.length },
          { value: 'analysis', label: '📊 Analysis' },
          { value: 'trends', label: '📈 Trends' },
          { value: 'recommendations', label: '💡 Recommendations' },
        ]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* ALL TESTS */}
      {tab === 'results' && (<>
        <FilterBar filters={[search, filterStatus, filterField, filterType]} onClear={() => { setSearch(''); setFilterStatus(''); setFilterField(''); setFilterType(''); }} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search tests..." className="flex-1 min-w-44" />
          <Select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-36"><option value="">All Status</option>{STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</Select>
          <Select value={filterField} onChange={e => setFilterField(e.target.value)} className="w-28"><option value="">All Fields</option>{FIELDS.map(f => <option key={f}>{f}</option>)}</Select>
          <Select value={filterType} onChange={e => setFilterType(e.target.value)} className="w-40"><option value="">All Types</option>{TEST_TYPES.map(t => <option key={t}>{t}</option>)}</Select>
        </FilterBar>

        <div className="mt-4 space-y-3">
          {filtered.slice((page - 1) * 12, page * 12).map(test => {
            const hasCritical = Object.keys(OPTIMAL_RANGES).some(k => test[k] && getParamStatus(k, test[k]) === 'critical');
            const hasWarning = Object.keys(OPTIMAL_RANGES).some(k => test[k] && getParamStatus(k, test[k]) === 'warning');
            return (
              <div key={test._id} onClick={() => { setSelected(test); setDetailOpen(true); }}
                className={`bg-[rgb(var(--c-surface))] border rounded-2xl p-4 cursor-pointer hover:shadow-md transition ${hasCritical ? 'border-red-300' : hasWarning ? 'border-amber-300' : 'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center text-xl shrink-0">🧪</div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{test.type}</p>
                        <Badge color={STATUS_COLORS[test.status] || 'gray'} dot size="xs">{test.status.replace('_', ' ')}</Badge>
                        {hasCritical && <Badge color="red" size="xs">⚠ Critical</Badge>}
                        {!hasCritical && hasWarning && <Badge color="amber" size="xs">⚠ Warning</Badge>}
                      </div>
                      <p className="text-xs text-[rgb(var(--c-muted))]">{test.fieldName} · {test.lab}</p>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-bold text-[rgb(var(--c-text))]">{test.sampleDate || '—'}</p>
                    <p className="text-[rgb(var(--c-muted))]">Sample date</p>
                  </div>
                </div>
                {test.status === 'completed' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {Object.entries(OPTIMAL_RANGES).map(([key, meta]) => {
                      if (!test[key]) return null;
                      const s = getParamStatus(key, test[key]);
                      return (
                        <span key={key} className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${paramBg(s)} ${paramColor(s)}`}>
                          {meta.name.split(' ')[0]}: {parseFloat(test[key]).toFixed(1)} {meta.unit}
                        </span>
                      );
                    })}
                  </div>
                )}
                {test.notes && <p className="text-[10px] text-[rgb(var(--c-muted))] mt-2 truncate">📝 {test.notes}</p>}
              </div>
            );
          })}
          {filtered.length === 0 && <div className="p-12"><EmptyState icon="🧪" title="No lab tests" message="Log your first soil or water test." action={() => { setForm(DEFAULT_FORM); setCreateOpen(true); }} actionLabel="Log Test" /></div>}
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl"><Pagination page={page} pages={Math.ceil(filtered.length / 12)} total={filtered.length} limit={12} onChange={setPage} /></div>
        </div>
      </>)}

      {/* ANALYSIS */}
      {tab === 'analysis' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Nutrient Levels vs Optimal Range">
              <div className="space-y-3">
                {Object.entries(OPTIMAL_RANGES).slice(0, 7).map(([key, meta]) => {
                  const completed = tests.filter(t => t.status === 'completed' && t[key]);
                  if (!completed.length) return null;
                  const avg = completed.reduce((a, t) => a + parseFloat(t[key]), 0) / completed.length;
                  const s = getParamStatus(key, avg);
                  return (
                    <div key={key} className="flex items-center gap-3">
                      <p className="text-xs font-semibold text-[rgb(var(--c-text))] w-28 truncate">{meta.name}</p>
                      <div className="flex-1">
                        <ProgressBar value={Math.min(avg, meta.max * 1.4)} max={meta.max * 1.4} color={paramBar(s)} height="h-2" />
                        <div className="flex justify-between text-[9px] text-[rgb(var(--c-muted))] mt-0.5">
                          <span>0</span>
                          <span className="text-green-600">Optimal: {meta.min}–{meta.max}</span>
                        </div>
                      </div>
                      <span className={`text-xs font-extrabold w-16 text-right ${paramColor(s)}`}>{avg.toFixed(1)} {meta.unit}</span>
                    </div>
                  );
                })}
              </div>
            </DataCard>

            <DataCard title="Field-by-Field Soil Health Radar">
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={[
                  { metric: 'N', fieldX: 85, fieldM: 55, fieldZ: 90 },
                  { metric: 'P', fieldX: 72, fieldM: 68, fieldZ: 88 },
                  { metric: 'K', fieldX: 65, fieldM: 82, fieldZ: 75 },
                  { metric: 'pH', fieldX: 80, fieldM: 65, fieldZ: 85 },
                  { metric: 'OM', fieldX: 70, fieldM: 60, fieldZ: 78 },
                  { metric: 'Zn', fieldX: 60, fieldM: 72, fieldZ: 68 },
                ]}>
                  <PolarGrid strokeDasharray="3 3" stroke="rgb(var(--c-border))" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} />
                  <PolarRadiusAxis tick={{ fontSize: 8 }} domain={[0, 100]} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Radar name="Field X" dataKey="fieldX" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} />
                  <Radar name="Field M" dataKey="fieldM" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
                  <Radar name="Field Z" dataKey="fieldZ" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} />
                </RadarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        </div>
      )}

      {/* TRENDS */}
      {tab === 'trends' && (
        <div className="space-y-5">
          <DataCard title="pH Trend Over Time — All Fields">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={trendData}>
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis domain={[4, 9]} tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CT />} />
                <ReferenceLine y={6.0} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'Min Optimal', fontSize: 9, fill: '#22c55e' }} />
                <ReferenceLine y={7.0} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'Max Optimal', fontSize: 9, fill: '#22c55e' }} />
                <Bar dataKey="ph" name="Soil pH" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={20} />
                <Line type="monotone" dataKey="ph" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="NPK Trend (ppm) — Completed Tests">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="nitrogen" name="Nitrogen" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="phosphorus" name="Phosphorus" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {/* RECOMMENDATIONS */}
      {tab === 'recommendations' && (
        <div className="space-y-4">
          {tests.filter(t => t.status === 'completed' || t.status === 'action_needed').map(test => {
            const issues = Object.entries(OPTIMAL_RANGES).filter(([k]) => test[k] && getParamStatus(k, test[k]) !== 'optimal' && getParamStatus(k, test[k]) !== 'unknown');
            if (!issues.length) return null;
            return (
              <DataCard key={test._id} title={`${test.fieldName} — ${test.type}`} headerRight={<Badge color={STATUS_COLORS[test.status]} size="xs">{test.status.replace('_', ' ')}</Badge>}>
                <div className="space-y-3">
                  {issues.map(([key, meta]) => {
                    const s = getParamStatus(key, test[key]);
                    const val = parseFloat(test[key]);
                    const low = val < meta.min;
                    return (
                      <div key={key} className={`p-3 rounded-xl border ${s === 'critical' ? 'border-red-200 bg-red-50 dark:bg-red-900/10' : 'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base">{s === 'critical' ? '🚨' : '⚠️'}</span>
                          <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{meta.name}</p>
                          <Badge color={s === 'critical' ? 'red' : 'amber'} size="xs">{val.toFixed(1)} {meta.unit}</Badge>
                          <span className="text-[10px] text-[rgb(var(--c-muted))]">Optimal: {meta.min}–{meta.max} {meta.unit}</span>
                        </div>
                        <p className="text-xs text-[rgb(var(--c-muted))]">
                          {key === 'ph' && val < 6.0 && 'Apply agricultural lime (dolomite) at 2–3 tonnes/ha to raise pH. Retest in 6 weeks.'}
                          {key === 'ph' && val > 7.0 && 'Apply elemental sulphur at 0.5–1 tonne/ha to lower pH. Avoid over-application.'}
                          {key === 'nitrogen' && low && 'Apply urea (46-0-0) at 45–60 kg/ha or CAN at 75 kg/ha. Split into 2 applications.'}
                          {key === 'phosphorus' && low && 'Apply single superphosphate (SSP) at 150–200 kg/ha or DAP at 75 kg/ha.'}
                          {key === 'potassium' && low && 'Apply muriate of potash (MOP) at 50–80 kg/ha. Avoid over-application in sandy soils.'}
                          {key === 'organicMatter' && low && 'Incorporate compost at 5–10 tonnes/ha or apply green manure before planting.'}
                          {key === 'zinc' && low && 'Apply zinc sulphate (ZnSO₄) at 10–20 kg/ha or foliar spray at 0.5% solution.'}
                          {!['ph','nitrogen','phosphorus','potassium','organicMatter','zinc'].includes(key) && `${meta.name} is ${low ? 'deficient' : 'excessive'}. Consult agronomist for corrective inputs.`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </DataCard>
            );
          })}
          {tests.filter(t => (t.status === 'completed' || t.status === 'action_needed') && Object.entries(OPTIMAL_RANGES).some(([k]) => t[k] && getParamStatus(k, t[k]) !== 'optimal' && getParamStatus(k, t[k]) !== 'unknown')).length === 0 && (
            <div className="text-center py-12 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl">
              <p className="text-4xl">✅</p>
              <p className="text-lg font-extrabold text-green-600 mt-2">All soil parameters within range!</p>
              <p className="text-sm text-[rgb(var(--c-muted))] mt-1">No corrective actions needed at this time.</p>
            </div>
          )}
        </div>
      )}

      {/* BENCHMARK COMPARE — v11 */}
      {tab === 'benchmark' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 Regional Soil Benchmarking — West Africa Network" message="Compare your soil health metrics against regional benchmarks from 1,200+ farms in Nigeria, Ghana, and Côte d'Ivoire (all data anonymized)." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Your Avg Soil pH','6.4','teal'],['Regional Avg pH','6.1','blue'],['Your N Level','48 mg/kg','green'],['Regional N Avg','38 mg/kg','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌍 Your Farm vs Regional Benchmarks">
              <div className="space-y-4">
                {[
                  { param:'Soil pH', yours:6.4, regional:6.1, optimal_min:5.8, optimal_max:7.2, unit:'pH', better:true },
                  { param:'Nitrogen (N)', yours:48, regional:38, optimal_min:40, optimal_max:80, unit:'mg/kg', better:true },
                  { param:'Phosphorus (P)', yours:18, regional:24, optimal_min:20, optimal_max:40, unit:'mg/kg', better:false },
                  { param:'Potassium (K)', yours:142, regional:128, optimal_min:100, optimal_max:200, unit:'mg/kg', better:true },
                  { param:'Organic Matter', yours:2.1, regional:1.8, optimal_min:2.0, optimal_max:5.0, unit:'%', better:true },
                  { param:'CEC', yours:14.2, regional:12.8, optimal_min:10, optimal_max:25, unit:'meq/100g', better:true },
                  { param:'Zinc (Zn)', yours:0.8, regional:1.2, optimal_min:1.0, optimal_max:3.0, unit:'mg/kg', better:false },
                ].map(p => (
                  <div key={p.param}>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="font-semibold">{p.param}</span>
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${p.better ? 'text-green-600' : 'text-red-500'}`}>Yours: {p.yours} {p.unit}</span>
                        <span className="text-[rgb(var(--c-muted))]">Reg: {p.regional} {p.unit}</span>
                        <Badge color={p.better ? 'green' : 'red'} size="xs">{p.better ? '↑ Above avg' : '↓ Below avg'}</Badge>
                      </div>
                    </div>
                    <div className="relative h-3 bg-[rgb(var(--c-border))] rounded-full">
                      <div className="absolute h-full bg-green-200 rounded-full opacity-40" style={{ left:`${(p.optimal_min/p.optimal_max)*80}%`, width:`${((p.optimal_max-p.optimal_min)/p.optimal_max)*80}%` }}/>
                      <div className="absolute h-full bg-blue-500 rounded-full w-1" style={{ left:`${(p.regional/p.optimal_max)*80}%` }} title="Regional avg"/>
                      <div className={`absolute h-3 w-3 rounded-full top-0 ${p.better ? 'bg-green-600' : 'bg-red-500'}`} style={{ left:`${Math.min(90, (p.yours/p.optimal_max)*80)}%` }} title="Your farm"/>
                    </div>
                    <div className="flex justify-between text-[8px] text-[rgb(var(--c-muted))] mt-0.5">
                      <span>Optimal: {p.optimal_min}–{p.optimal_max}</span>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🏆 Soil Health Percentile Ranking">
              <div className="space-y-3">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl p-4 text-center">
                  <p className="text-4xl font-black text-green-600">Top 22%</p>
                  <p className="text-sm text-[rgb(var(--c-muted))] mt-1">of farms in the West Africa network</p>
                  <p className="text-xs text-green-600 mt-2 font-bold">↑ Improved from Top 31% last season</p>
                </div>
                {[
                  { category:'pH Uniformity', score:88, rank:'Top 15%' },
                  { category:'Nitrogen Management', score:82, rank:'Top 20%' },
                  { category:'Organic Matter', score:74, rank:'Top 28%' },
                  { category:'Micronutrient Balance', score:58, rank:'Top 45%' },
                  { category:'CEC & Soil Buffering', score:79, rank:'Top 24%' },
                ].map(c => (
                  <div key={c.category} className="flex items-center gap-3">
                    <span className="text-xs text-[rgb(var(--c-muted))] w-36 shrink-0">{c.category}</span>
                    <ProgressBar value={c.score} max={100} color={c.score >= 80 ? 'green' : c.score >= 65 ? 'blue' : 'amber'} height="h-2" className="flex-1"/>
                    <span className="text-[9px] font-bold text-[rgb(var(--c-text))] w-16 text-right">{c.rank}</span>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* PRESCRIPTION BUILDER — v11 */}
      {tab === 'prescriptions' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">🧪 AI Prescription Builder</h3><p className="text-xs text-[rgb(var(--c-muted))]">Generate fertilizer and amendment prescriptions from lab results</p></div>
            <Button size="sm" onClick={() => toast.success('New prescription generated')}>Generate Prescription</Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="💊 Active Soil Prescriptions">
              {[
                {
                  field:'Field M', crop:'Potato', labDate:'Sep 28, 2023', status:'active',
                  deficiencies:['Low P (18 mg/kg)', 'Low Zn (0.8 mg/kg)', 'Low OM (1.9%)'],
                  prescriptions:[
                    { input:'DAP (18:46:0)', rate:'150 kg/ha', method:'Basal incorporation', timing:'Before planting', cost:4200 },
                    { input:'Zinc Sulphate (ZnSO₄ 33%)', rate:'15 kg/ha', method:'Broadcast + incorporate', timing:'Before planting', cost:1800 },
                    { input:'Compost (matured)', rate:'5,000 kg/ha', method:'Surface incorporation', timing:'2 weeks before planting', cost:2500 },
                  ]
                },
                {
                  field:'Field E', crop:'Planned - Maize', labDate:'Oct 5, 2023', status:'pending_application',
                  deficiencies:['Very low N (22 mg/kg)', 'Low pH (5.2)', 'Low K (68 mg/kg)'],
                  prescriptions:[
                    { input:'Agricultural Lime (dolomite)', rate:'2,500 kg/ha', method:'Broadcast + incorporate', timing:'6 weeks before planting', cost:3750 },
                    { input:'Urea (46-0-0)', rate:'120 kg/ha split', method:'Split: 60kg basal + 60kg topdress', timing:'At planting + 4 WAP', cost:6480 },
                    { input:'MOP (0-0-60)', rate:'80 kg/ha', method:'Basal incorporation', timing:'Before planting', cost:4800 },
                  ]
                },
              ].map(prx => (
                <div key={prx.field} className="mb-5">
                  <div className="flex items-center justify-between p-3.5 bg-[rgb(var(--c-bg))] rounded-t-2xl border border-[rgb(var(--c-border))] border-b-0">
                    <div>
                      <p className="font-extrabold">{prx.field} — {prx.crop}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Lab date: {prx.labDate}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {prx.deficiencies.map(d => <Badge key={d} color="red" size="xs">{d}</Badge>)}
                      </div>
                    </div>
                    <Badge color={prx.status === 'active' ? 'green' : 'amber'} size="xs">{prx.status.replace('_',' ')}</Badge>
                  </div>
                  <div className="border border-[rgb(var(--c-border))] rounded-b-2xl divide-y divide-[rgb(var(--c-border))]">
                    {prx.prescriptions.map(p => (
                      <div key={p.input} className="flex items-start gap-3 px-3 py-2.5">
                        <span className="text-green-500 mt-0.5 shrink-0">✓</span>
                        <div className="flex-1">
                          <p className="text-xs font-bold">{p.input} <span className="text-green-600">@ {p.rate}</span></p>
                          <p className="text-[9px] text-[rgb(var(--c-muted))]">{p.method} · {p.timing}</p>
                        </div>
                        <span className="text-[9px] font-bold text-amber-600 shrink-0">₦{p.cost.toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="flex justify-between px-3 py-2 bg-[rgb(var(--c-bg))] text-xs font-extrabold">
                      <span>Total Prescription Cost</span>
                      <span className="text-green-600">₦{prx.prescriptions.reduce((s,p) => s+p.cost,0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </DataCard>
            <DataCard title="⚙️ Prescription Generator">
              <div className="space-y-4">
                <p className="text-xs text-[rgb(var(--c-muted))]">Select a completed lab test and target crop to auto-generate a fertilizer prescription using Nigerian fertilizer price database.</p>
                <FormField label="Field & Lab Test"><Select><option>Field M — Sep 28 (Soil Chemistry)</option><option>Field E — Oct 5 (Soil Chemistry)</option><option>Field X — Aug 12 (Soil Chemistry)</option></Select></FormField>
                <FormField label="Target Crop"><Select><option>Potato</option><option>Rice</option><option>Maize</option><option>Tomato</option><option>Cassava</option><option>Cabbage</option></Select></FormField>
                <FormField label="Yield Target"><Select><option>5 t/ha (modest)</option><option>8 t/ha (good)</option><option>12 t/ha (high)</option><option>15 t/ha (maximum)</option></Select></FormField>
                <FormField label="Budget Constraint"><Select><option>No constraint</option><option>Under ₦50,000/ha</option><option>Under ₦100,000/ha</option><option>Minimum viable</option></Select></FormField>
                <FormField label="Organic preference"><Select><option>Conventional (NPK focus)</option><option>Organic-first</option><option>Integrated (IPM)</option></Select></FormField>
                <Button fullWidth onClick={() => toast.success('🧪 AI prescription generated — check results panel')}>Generate AI Prescription</Button>
                <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3 text-xs">
                  <p className="font-bold text-green-700 mb-1">💡 Prescription Tip</p>
                  <p className="text-green-600">Split nitrogen application increases uptake efficiency by 18–24%. Always apply phosphorus at planting — not later.</p>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* HISTORICAL TRENDS — v11 */}
      {tab === 'history_trends' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Tests Conducted','18 total','blue'],['pH Improvement','6.0 → 6.4 (2yrs)','green'],['N Recovery','22 → 48 mg/kg','teal'],['Field E Recovery','50% improved','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📈 Soil Parameter Trends — 24 Months">
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={[
                {month:'Oct 21',ph:5.8,nitrogen:22,phosphorus:12,potassium:88,om:1.4},
                {month:'Jan 22',ph:5.9,nitrogen:26,phosphorus:14,potassium:96,om:1.5},
                {month:'Apr 22',ph:6.0,nitrogen:31,phosphorus:16,potassium:104,om:1.6},
                {month:'Jul 22',ph:6.1,nitrogen:34,phosphorus:18,potassium:112,om:1.7},
                {month:'Oct 22',ph:6.2,nitrogen:38,phosphorus:18,potassium:120,om:1.8},
                {month:'Jan 23',ph:6.2,nitrogen:41,phosphorus:20,potassium:128,om:1.9},
                {month:'Apr 23',ph:6.3,nitrogen:44,phosphorus:19,potassium:136,om:2.0},
                {month:'Jul 23',ph:6.3,nitrogen:46,phosphorus:18,potassium:139,om:2.1},
                {month:'Oct 23',ph:6.4,nitrogen:48,phosphorus:18,potassium:142,om:2.1},
              ]}>
                <XAxis dataKey="month" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip/>
                <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                <Line type="monotone" dataKey="ph" name="Soil pH" stroke="#22c55e" strokeWidth={2} dot={{r:2}}/>
                <Line type="monotone" dataKey="nitrogen" name="N (mg/kg)" stroke="#3b82f6" strokeWidth={2} dot={{r:2}}/>
                <Line type="monotone" dataKey="potassium" name="K (mg/kg÷10)" stroke="#f59e0b" strokeWidth={2} dot={{r:2}}/>
                <Line type="monotone" dataKey="om" name="OM (%×10)" stroke="#8b5cf6" strokeWidth={2} dot={{r:2}}/>
              </LineChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}


      {/* Modals */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Log Lab Test" size="xl"><TestForm onSave={handleCreate} label="Save Test" /></Modal>
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Lab Test" subtitle={selected?.type} size="xl"><TestForm onSave={handleEdit} label="Save Changes" /></Modal>

      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.type} subtitle={`${selected?.fieldName} · ${selected?.lab}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status] || 'gray'} dot size="sm">{selected.status.replace('_', ' ')}</Badge>
              <Badge color="purple" size="sm">🧪 {selected.type}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(OPTIMAL_RANGES).map(([key, meta]) => {
                if (!selected[key]) return null;
                const s = getParamStatus(key, selected[key]);
                return (
                  <div key={key} className={`rounded-xl p-3 ${paramBg(s)}`}>
                    <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase">{meta.name}</p>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className={`text-xl font-extrabold ${paramColor(s)}`}>{parseFloat(selected[key]).toFixed(1)} <span className="text-xs">{meta.unit}</span></p>
                      <Badge color={paramBar(s)} size="xs">{s}</Badge>
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">Optimal: {meta.min}–{meta.max} {meta.unit}</p>
                  </div>
                );
              })}
            </div>
            {selected.notes && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-1">Notes</p><p className="text-sm text-[rgb(var(--c-text))]">{selected.notes}</p></div>}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button onClick={() => { setDetailOpen(false); setForm({ ...selected }); setEditOpen(true); }} icon={<Edit className="w-4 h-4" />}>Edit</Button>
              <Button variant="danger" className="ml-auto" onClick={() => { setDetailOpen(false); setDeleteOpen(true); }}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={() => { setTests(p => p.filter(t => t._id !== selected?._id)); setDeleteOpen(false); toast.success('Test deleted.'); }} title="Delete Lab Test" message={`Delete this "${selected?.type}" record for ${selected?.fieldName}?`} icon="🧪" />
      {tab === 'interpretation_engine' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧠 AI Lab Result Interpretation" message="AI-powered analysis of all lab results with crop-specific interpretation, fertility class assignment, and actionable fertilizer recommendations." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {['Field X — Rice','Field E — Maize'].map((fld,fi) => {
              const data = fi===0 ? {
                ph:{val:6.4,status:'optimal',rec:'No lime needed'},
                om:{val:2.12,status:'good',rec:'Maintain with compost — target 2.5%'},
                n:{val:148,status:'adequate',rec:'Apply 80kg N/ha at tillering (top dress)'},
                p:{val:42,status:'high',rec:'Reduce P application by 30% — P surplus detected'},
                k:{val:284,status:'adequate',rec:'Apply 48kg K/ha as maintenance dose'},
                ca:{val:1840,status:'optimal',rec:'No lime needed'},
                mg:{val:284,status:'adequate',rec:'No treatment needed'},
                cec:{val:18.4,status:'good',rec:'Healthy CEC — good nutrient holding capacity'},
              } : {
                ph:{val:5.6,status:'acidic',rec:'Apply dolomite lime 2 t/ha immediately'},
                om:{val:0.82,status:'very_low',rec:'Apply compost 6 t/ha + biochar 2 t/ha'},
                n:{val:48,status:'deficient',rec:'Apply 120kg N/ha — maize N-hungry'},
                p:{val:8,status:'very_low',rec:'Apply 80kg P₂O₅/ha (180kg SSP)'},
                k:{val:84,status:'low',rec:'Apply 80kg K₂O/ha (160kg MOP)'},
                ca:{val:480,status:'deficient',rec:'Lime application will correct Ca'},
                mg:{val:84,status:'low',rec:'Use dolomite (not calcite) lime — adds Mg'},
                cec:{val:6.4,status:'low',rec:'Apply biochar to improve CEC'},
              };
              const statusColor = s => s==='optimal'||s==='adequate'||s==='good'?'text-green-600':s==='high'?'text-blue-600':s==='acidic'||s==='deficient'||s==='very_low'||s==='low'?'text-red-500':'text-amber-500';
              return (
                <DataCard key={fld} title={`🧠 ${fld}`} headerRight={<Badge color={fi===0?'green':'red'} size="xs">{fi===0?'Healthy soil':'Needs intervention'}</Badge>}>
                  <div className="space-y-2">
                    {Object.entries(data).map(([param,d]) => (
                      <div key={param} className="flex items-start gap-2 py-1.5 border-b border-[rgb(var(--c-border))] last:border-0">
                        <div className="w-16 shrink-0">
                          <p className="text-[9px] font-bold uppercase text-[rgb(var(--c-muted))]">{param.toUpperCase()}</p>
                          <p className={`font-extrabold text-sm ${statusColor(d.status)}`}>{d.val}</p>
                        </div>
                        <div className="flex-1">
                          <Badge color={d.status==='optimal'||d.status==='adequate'||d.status==='good'?'green':d.status==='high'?'blue':d.status==='acidic'||d.status.includes('low')||d.status==='deficient'?'red':'amber'} size="xs" className="mb-0.5">{d.status.replace('_',' ')}</Badge>
                          <p className="text-[9px] text-[rgb(var(--c-muted))]">{d.rec}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </DataCard>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'water_testing' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💧 Irrigation Water Quality Testing" message="Monitor irrigation water for pH, EC, heavy metals, bacteria, and agrochemical residues to protect crop health and comply with food safety requirements." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Water pH','7.2 (optimal)','green'],['EC (salinity)','0.48 dS/m (safe)','green'],['Coliform Bacteria','<1 CFU/100mL','green'],['Last Test Date','Oct 8, 2023','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="💧 Full Water Quality Report — Borehole + Surface Water">
            <DataTable
              columns={[
                {key:'param',label:'Parameter'},
                {key:'method',label:'Method'},
                {key:'borehole',label:'Borehole Result'},
                {key:'surface',label:'Dambo Surface'},
                {key:'limit',label:'WHO/FAO Limit'},
                {key:'status',label:'Status',render:(v)=><Badge color={v==='pass'?'green':'red'} size="xs">{v}</Badge>},
              ]}
              rows={[
                {param:'pH',method:'Electrometric',borehole:'7.2',surface:'7.6',limit:'6.5–8.5',status:'pass'},
                {param:'EC (salinity)',method:'Conductivity meter',borehole:'0.48 dS/m',surface:'0.32 dS/m',limit:'<3.0 dS/m',status:'pass'},
                {param:'Total Dissolved Solids',method:'Gravimetric',borehole:'312 mg/L',surface:'204 mg/L',limit:'<2000 mg/L',status:'pass'},
                {param:'Nitrate (NO₃⁻)',method:'Ion chromatography',borehole:'8.4 mg/L',surface:'4.2 mg/L',limit:'<50 mg/L',status:'pass'},
                {param:'Total coliform bacteria',method:'Membrane filtration',borehole:'<1 CFU/100mL',surface:'8 CFU/100mL',limit:'<1000 CFU/100mL',status:'pass'},
                {param:'E. coli',method:'MPN method',borehole:'Not detected',surface:'Not detected',limit:'None (food crops)',status:'pass'},
                {param:'Lead (Pb)',method:'ICP-MS',borehole:'<0.005 mg/L',surface:'<0.005 mg/L',limit:'<0.1 mg/L',status:'pass'},
                {param:'Pesticide residues (screening)',method:'LC-MS/MS',borehole:'Not detected',surface:'Not detected',limit:'None (food crops)',status:'pass'},
              ]}
            />
            <p className="text-[9px] text-green-600 font-bold mt-3">✅ All parameters within safe limits. Irrigation water suitable for all crops. Recommend re-testing every 3 months.</p>
          </DataCard>
        </div>
      )}

      {tab === 'nutrient_recommendations' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧪 AI Fertilizer Recommendation Engine" message="Based on latest soil test results and target yields, AI calculates precise nutrient requirements for each field and crop." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[
              {field:'Field X',crop:'Rice (FARO 44)',target_yield:'6.5 t/ha',soil_ph:6.2,organic_matter:2.8,
               recs:[
                 {nutrient:'Nitrogen (N)',soil_status:'Low (82 kg/ha)',rate:'120 kg N/ha',product:'Urea 46%',amount:'261 kg/ha',timing:'Split: 50% basal + 25% tillering + 25% panicle initiation',cost:'₦52,200'},
                 {nutrient:'Phosphorus (P)',soil_status:'Low (12 mg/kg)',rate:'60 kg P₂O₅/ha',product:'SSP 18%',amount:'333 kg/ha',timing:'100% basal at transplanting',cost:'₦26,640'},
                 {nutrient:'Potassium (K)',soil_status:'Medium (124 mg/kg)',rate:'40 kg K₂O/ha',product:'MOP 60%',amount:'67 kg/ha',timing:'50% basal + 50% at tillering',cost:'₦8,040'},
                 {nutrient:'Zinc (Zn)',soil_status:'Deficient (0.4 mg/kg)',rate:'5 kg ZnSO₄/ha',product:'Zinc Sulphate 33%',amount:'15 kg/ha',timing:'Basal application',cost:'₦3,600'},
               ]},
              {field:'Field M',crop:'Potato (Kinigi)',target_yield:'25 t/ha',soil_ph:5.8,organic_matter:1.9,
               recs:[
                 {nutrient:'Nitrogen (N)',soil_status:'Low (78 kg/ha)',rate:'150 kg N/ha',product:'Urea 46% + CAN 26%',amount:'200 kg Urea + 180 kg CAN',timing:'33% at planting + 33% at hilling + 33% bulking',cost:'₦84,000'},
                 {nutrient:'Phosphorus (P)',soil_status:'Low (9 mg/kg)',rate:'80 kg P₂O₅/ha',product:'SSP 18%',amount:'444 kg/ha',timing:'100% at planting',cost:'₦35,520'},
                 {nutrient:'Potassium (K)',soil_status:'Medium-low (98 mg/kg)',rate:'120 kg K₂O/ha',product:'MOP 60%',amount:'200 kg/ha',timing:'50% at planting + 50% at hilling',cost:'₦24,000'},
                 {nutrient:'Calcium (Ca)',soil_status:'Deficient — pH 5.8',rate:'2 t lime/ha',product:'Dolomitic Lime',amount:'2,000 kg/ha',timing:'3 months before planting (next season)',cost:'₦48,000'},
               ]},
            ].map(field => (
              <DataCard key={field.field} title={`🌱 ${field.field} — ${field.crop}`}>
                <div className="flex gap-3 mb-3 text-[10px]">
                  <Badge color="green" size="xs">Target: {field.target_yield}</Badge>
                  <Badge color="blue" size="xs">pH {field.soil_ph}</Badge>
                  <Badge color="teal" size="xs">OM {field.organic_matter}%</Badge>
                </div>
                <div className="space-y-2">
                  {field.recs.map(r => (
                    <div key={r.nutrient} className="p-3 rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))]">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-extrabold text-xs">{r.nutrient}</p>
                        <div className="flex gap-1"><Badge color="amber" size="xs">{r.soil_status}</Badge><span className="font-bold text-xs text-green-600">{r.cost}</span></div>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-[9px]">
                        <p><span className="text-[rgb(var(--c-muted))]">Rate: </span>{r.rate}</p>
                        <p><span className="text-[rgb(var(--c-muted))]">Product: </span>{r.product}</p>
                        <p><span className="text-[rgb(var(--c-muted))]">Amount: </span><span className="font-bold">{r.amount}</span></p>
                        <p className="col-span-2"><span className="text-[rgb(var(--c-muted))]">Timing: </span>{r.timing}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 p-2 bg-green-50 dark:bg-green-900/10 rounded-xl border border-green-200">
                  <p className="text-[9px] text-green-700 font-bold">Total fertilizer cost: <span className="text-base">{field.recs.reduce((s,r) => s + parseInt(r.cost.replace(/[₦,]/g,'')), 0).toLocaleString()}</span> ₦</p>
                </div>
              </DataCard>
            ))}
          </div>
        </div>
      )}

      {tab === 'water_quality_lab' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💧 Water Quality Analysis" message="Regular irrigation water testing ensures your crops are not exposed to heavy metals, excess salinity, or pathogenic contamination." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Water Sources Tested','3','green'],['SAR (Field X canal)','4.2 (Good)','teal'],['ECw (conductivity)','0.84 dS/m (OK)','blue'],['Heavy Metals','All within WHO limits','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="💧 Water Quality Test Results — Oct 2023">
            <DataTable
              columns={[
                {key:'parameter',label:'Parameter'},
                {key:'unit',label:'Unit'},
                {key:'canal_water',label:'Canal (Field X)',render:(v,r)=><span className={v>r.limit_high?'text-red-500 font-bold':v<r.limit_low?'text-red-500 font-bold':'text-green-600 font-bold'}>{v}</span>},
                {key:'borehole',label:'Borehole (Fields M,K)',render:(v,r)=><span className={v>r.limit_high?'text-red-500 font-bold':v<r.limit_low?'text-red-500 font-bold':'text-green-600 font-bold'}>{v}</span>},
                {key:'limit_low',label:'Min Limit',render:v=>v||'—'},
                {key:'limit_high',label:'Max Limit'},
                {key:'status_canal',label:'Canal Status',render:v=><Badge color={v==='pass'?'green':'red'} size="xs">{v}</Badge>},
              ]}
              rows={[
                {parameter:'pH',unit:'—',canal_water:6.8,borehole:7.2,limit_low:6.5,limit_high:8.4,status_canal:'pass'},
                {parameter:'Electrical Conductivity',unit:'dS/m',canal_water:0.84,borehole:0.62,limit_low:0,limit_high:3.0,status_canal:'pass'},
                {parameter:'SAR (Sodium Adsorption Ratio)',unit:'—',canal_water:4.2,borehole:2.8,limit_low:0,limit_high:15,status_canal:'pass'},
                {parameter:'Nitrate (NO₃⁻)',unit:'mg/L',canal_water:8.4,borehole:4.2,limit_low:0,limit_high:50,status_canal:'pass'},
                {parameter:'E. coli',unit:'CFU/100mL',canal_water:12,borehole:0,limit_low:0,limit_high:100,status_canal:'pass'},
                {parameter:'Lead (Pb)',unit:'μg/L',canal_water:4.2,borehole:1.8,limit_low:0,limit_high:10,status_canal:'pass'},
                {parameter:'Arsenic (As)',unit:'μg/L',canal_water:1.8,borehole:0.8,limit_low:0,limit_high:10,status_canal:'pass'},
                {parameter:'Chloride (Cl⁻)',unit:'mg/L',canal_water:84,borehole:42,limit_low:0,limit_high:350,status_canal:'pass'},
              ]}
            />
          </DataCard>
        </div>
      )}

    </div>
  );
}

const mockTests = [
  { _id:'t1', type:'Soil NPK', fieldName:'Field X', lab:'FARO Lab Ibadan', sampleDate:'2023-09-15', receivedDate:'2023-09-20', status:'completed', nitrogen:'42', phosphorus:'28', potassium:'165', ph:'6.2', ec:'1.1', calcium:'1200', magnesium:'185', organicMatter:'3.8', zinc:'1.2', iron:'22', notes:'Good overall — slight N below target at tillering' },
  { _id:'t2', type:'Soil NPK', fieldName:'Field M', lab:'IITA Soil Lab', sampleDate:'2023-09-12', receivedDate:'2023-09-18', status:'action_needed', nitrogen:'18', phosphorus:'12', potassium:'95', ph:'5.4', ec:'0.7', calcium:'650', magnesium:'90', organicMatter:'2.1', zinc:'0.3', iron:'8', notes:'Critical nitrogen and pH deficiency — apply lime + urea' },
  { _id:'t3', type:'Soil pH & EC', fieldName:'Field Z', lab:'Crop Research Institute', sampleDate:'2023-09-10', receivedDate:'2023-09-14', status:'completed', ph:'6.7', ec:'1.4', notes:'pH optimal for tomatoes. EC slightly elevated — reduce irrigation frequency.' },
  { _id:'t4', type:'Water Quality', fieldName:'Field K', lab:'AgriTest Nigeria', sampleDate:'2023-09-05', receivedDate:'2023-09-09', status:'completed', ph:'7.1', ec:'0.9', notes:'Irrigation water quality good. pH slightly alkaline but within acceptable range.' },
  { _id:'t5', type:'Soil Micronutrients', fieldName:'Field E', lab:'State ADP Lab', sampleDate:'2023-09-01', receivedDate:'', status:'in_lab', notes:'Submitted for comprehensive micronutrient panel' },
  { _id:'t6', type:'Plant Tissue', fieldName:'Field X', lab:'IITA Soil Lab', sampleDate:'2023-08-20', receivedDate:'2023-08-28', status:'completed', nitrogen:'35', phosphorus:'22', potassium:'145', notes:'Tissue N slightly low at panicle initiation stage. Foliar spray recommended.' },
];
