import { useState, useMemo } from 'react';
import { FlaskConical, Plus, Edit, Trash2, Eye, Download, RefreshCw, CheckCircle, AlertTriangle, Upload, FileText, Calendar, BarChart2, TrendingUp, TrendingDown, Filter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, LineChart, Line, ComposedChart, Legend, ReferenceLine } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput, LiveBadge, Pagination } from '../components/ui/index.jsx';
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
