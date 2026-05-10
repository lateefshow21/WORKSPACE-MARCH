import { useState } from 'react';
import { Plus, Leaf, TrendingUp, TrendingDown, Award, Download, RefreshCw, Eye, Edit, Trash2, CheckCircle, DollarSign, Globe } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ComposedChart, Line } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const STANDARDS = ['VCS','Gold_Standard','CAR','ACR','CDM','internal'];
const CERT_STATUS_COLORS = { pending:'gray', verified:'blue', certified:'green', retired:'purple' };

const mockRecords = [
  { _id:'c1', reportingPeriod:'2023-Q3', periodStart:'2023-07-01', periodEnd:'2023-09-30', emissionsLand:12.4, emissionsLivestock:8.2, emissionsFertilizer:6.8, emissionsFuel:4.1, emissionsElectricity:1.2, emissionsTransport:2.3, totalEmissions:35.0, sequestrationSoil:18.5, sequestrationTrees:12.2, sequestrationCropResidues:4.8, sequestrationBiochar:2.1, totalSequestration:37.6, netEmissions:-2.6, creditsEarned:2.6, creditsRetired:0.5, creditsAvailable:2.1, pricePerCredit:18, totalValue:37.8, standard:'VCS', certificationStatus:'certified', verifier:'SGS Nigeria', practices:[{name:'Cover Cropping',category:'soil',emissionReduction:8.5,fieldName:'Field X',area:4.2,verified:true},{name:'Reduced Tillage',category:'soil',emissionReduction:6.2,fieldName:'Field Z',area:3.1,verified:true}] },
  { _id:'c2', reportingPeriod:'2023-Q2', periodStart:'2023-04-01', periodEnd:'2023-06-30', emissionsLand:14.1, emissionsLivestock:8.5, emissionsFertilizer:7.2, emissionsFuel:4.8, emissionsElectricity:1.4, emissionsTransport:2.6, totalEmissions:38.6, sequestrationSoil:16.8, sequestrationTrees:11.9, sequestrationCropResidues:4.2, sequestrationBiochar:1.8, totalSequestration:34.7, netEmissions:3.9, creditsEarned:0, creditsRetired:0, creditsAvailable:0, pricePerCredit:18, totalValue:0, standard:'internal', certificationStatus:'verified', practices:[{name:'Composting',category:'waste',emissionReduction:4.1,fieldName:'Farm Wide',area:22.4,verified:true}] },
];

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p => <p key={p.name} style={{ color: p.color || p.stroke }}>{p.name}: <strong>{p.value}</strong></p>)}</div>;
};

const DEFAULT_FORM = { reportingPeriod: '', periodStart: '', periodEnd: '', emissionsLand: '', emissionsLivestock: '', emissionsFertilizer: '', emissionsFuel: '', emissionsElectricity: '', emissionsTransport: '', sequestrationSoil: '', sequestrationTrees: '', sequestrationCropResidues: '', sequestrationBiochar: '', standard: 'internal', certificationStatus: 'pending', pricePerCredit: 18, notes: '' };

export default function CarbonCreditPage() {
  const [records, setRecords] = useState(mockRecords);
  const [tab, setTab] = useState('dashboard');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [retireOpen, setRetireOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [retireAmount, setRetireAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const totalCredits = records.reduce((s, r) => s + (r.creditsAvailable || 0), 0);
  const totalValue = records.reduce((s, r) => s + (r.totalValue || 0), 0);
  const totalEmissions = records.reduce((s, r) => s + (r.totalEmissions || 0), 0);
  const totalSequestration = records.reduce((s, r) => s + (r.totalSequestration || 0), 0);

  const handleCreate = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    const emissions = ['emissionsLand','emissionsLivestock','emissionsFertilizer','emissionsFuel','emissionsElectricity','emissionsTransport'].reduce((s, k) => s + (+form[k] || 0), 0);
    const sequestration = ['sequestrationSoil','sequestrationTrees','sequestrationCropResidues','sequestrationBiochar'].reduce((s, k) => s + (+form[k] || 0), 0);
    const net = emissions - sequestration;
    const earned = net < 0 ? Math.abs(net) : 0;
    const newRec = { ...form, _id: Date.now().toString(), totalEmissions: emissions, totalSequestration: sequestration, netEmissions: net, creditsEarned: earned, creditsRetired: 0, creditsAvailable: earned, totalValue: earned * (+form.pricePerCredit || 18), practices: [] };
    setRecords(p => [newRec, ...p]);
    setCreateOpen(false);
    setForm(DEFAULT_FORM);
    toast.success('Carbon report created!');
    setSaving(false);
  };

  const handleRetire = async () => {
    const amt = +retireAmount;
    if (!amt || amt > selected.creditsAvailable) { toast.error('Invalid amount'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    setRecords(p => p.map(r => r._id === selected._id ? { ...r, creditsRetired: (r.creditsRetired || 0) + amt, creditsAvailable: r.creditsAvailable - amt, certificationStatus: 'retired' } : r));
    setRetireOpen(false);
    setRetireAmount('');
    toast.success(`${amt} tCO₂e credits retired!`);
    setSaving(false);
  };

  const emissionsData = [
    { source: 'Land Use', value: records.reduce((s, r) => s + (r.emissionsLand || 0), 0) },
    { source: 'Livestock', value: records.reduce((s, r) => s + (r.emissionsLivestock || 0), 0) },
    { source: 'Fertilizer', value: records.reduce((s, r) => s + (r.emissionsFertilizer || 0), 0) },
    { source: 'Fuel', value: records.reduce((s, r) => s + (r.emissionsFuel || 0), 0) },
    { source: 'Electricity', value: records.reduce((s, r) => s + (r.emissionsElectricity || 0), 0) },
    { source: 'Transport', value: records.reduce((s, r) => s + (r.emissionsTransport || 0), 0) },
  ];
  const COLORS = ['#ef4444','#f97316','#f59e0b','#84cc16','#22c55e','#06b6d4'];

  const quarterlyData = [
    { quarter: 'Q1-23', emissions: 41.2, sequestration: 32.1 },
    { quarter: 'Q2-23', emissions: 38.6, sequestration: 34.7 },
    { quarter: 'Q3-23', emissions: 35.0, sequestration: 37.6 },
    { quarter: 'Q4-23', emissions: 33.2, sequestration: 38.9, projected: true },
  ];

  const practiceRadar = [
    { practice: 'Cover Crops', score: 88 }, { practice: 'No-Till', score: 74 }, { practice: 'Composting', score: 81 },
    { practice: 'Agroforestry', score: 65 }, { practice: 'Biochar', score: 58 }, { practice: 'Water Mgmt', score: 70 },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Carbon Credits"
        subtitle="v12.0 · Horizon — Carbon accounting, sequestration tracking & credit marketplace"
        badge={{ label: 'v9', color: 'purple' }}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon={<Download className="w-4 h-4"/>} onClick={() => toast.success('Exporting carbon report...')}>Export Report</Button>
            <Button icon={<Plus className="w-4 h-4"/>} onClick={() => setCreateOpen(true)}>New Report</Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['Credits Available', `${totalCredits.toFixed(1)} tCO₂e`, 'green'],
          ['Portfolio Value', `$${totalValue.toFixed(0)}`, 'amber'],
          ['Total Emissions', `${totalEmissions.toFixed(1)} tCO₂e`, 'red'],
          ['Total Sequestration', `${totalSequestration.toFixed(1)} tCO₂e`, 'teal'],
        ].map(([l, v, c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
      </div>

      {totalCredits > 0 && (
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-green-100 mb-0.5">🌍 Net Carbon Status</p>
              <p className="text-3xl font-black">Carbon Negative Farm ✅</p>
              <p className="text-green-200 text-sm mt-1">Your farm sequestered <strong>{(totalSequestration - totalEmissions).toFixed(1)} tCO₂e</strong> more than it emitted this period</p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black">{totalCredits.toFixed(1)}</p>
              <p className="text-green-200 text-sm">tCO₂e credits</p>
              <p className="text-green-100 font-bold">${totalValue.toFixed(0)} value</p>
            </div>
          </div>
        </div>
      )}

      <Tabs
        tabs={[
          { value: 'dashboard', label: 'Dashboard' },
          { value: 'reports', label: '📋 Reports', count: records.length },
          { value: 'practices', label: '🌱 Practices' },
          { value: 'marketplace', label: '🏪 Marketplace' },
          { value: 'calculator', label: '🔢 Calculator' },
          { value: 'targets', label: '🎯 Targets' },
        ]}
        active={tab} onChange={setTab} variant="underline"
      />

      {/* DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Quarterly Emissions vs Sequestration (tCO₂e)">
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={quarterlyData}>
                  <XAxis dataKey="quarter" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                  <Tooltip content={CT}/>
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }}/>
                  <Bar dataKey="emissions" name="Emissions" fill="#ef4444" fillOpacity={0.8} radius={[4,4,0,0]} barSize={16}/>
                  <Bar dataKey="sequestration" name="Sequestration" fill="#22c55e" fillOpacity={0.8} radius={[4,4,0,0]} barSize={16}/>
                  <Line type="monotone" dataKey="sequestration" name="Seq. Trend" stroke="#16a34a" strokeWidth={2} dot={false} strokeDasharray="5 3"/>
                </ComposedChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Emission Sources Breakdown">
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="55%" height={180}>
                  <PieChart>
                    <Pie data={emissionsData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={2}>
                      {emissionsData.map((_, i) => <Cell key={i} fill={COLORS[i]}/>)}
                    </Pie>
                    <Tooltip/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5">
                  {emissionsData.map((d, i) => (
                    <div key={d.source} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: COLORS[i] }}/>
                      <span className="text-[rgb(var(--c-muted))]">{d.source}</span>
                      <span className="font-extrabold text-[rgb(var(--c-text))] ml-auto">{d.value.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Sequestration Practice Performance">
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={practiceRadar}>
                  <PolarGrid stroke="rgb(var(--c-border))"/>
                  <PolarAngleAxis dataKey="practice" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }}/>
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} tickCount={3}/>
                  <Radar name="Score" dataKey="score" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} strokeWidth={2}/>
                </RadarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Carbon Credit Portfolio">
              <div className="space-y-3">
                {records.map(r => (
                  <div key={r._id} className={`p-4 rounded-2xl border ${r.certificationStatus === 'certified' ? 'border-green-200 bg-green-50 dark:bg-green-900/10' : 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{r.reportingPeriod}</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))]">{r.periodStart} → {r.periodEnd}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-green-600">{r.creditsAvailable?.toFixed(1)} tCO₂e</p>
                        <p className="text-[10px] text-green-600 font-bold">${r.totalValue?.toFixed(0)} value</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center">
                      <Badge color={CERT_STATUS_COLORS[r.certificationStatus] || 'gray'} dot size="xs">{r.certificationStatus}</Badge>
                      <Badge color="blue" size="xs">{r.standard}</Badge>
                      <span className="text-[9px] text-[rgb(var(--c-muted))]">Net: {r.netEmissions?.toFixed(1)} tCO₂e</span>
                      <div className="flex gap-1 ml-auto">
                        <button onClick={() => { setSelected(r); setDetailOpen(true); }} className="p-1 rounded hover:bg-blue-50 text-[rgb(var(--c-muted))] hover:text-blue-500"><Eye className="w-3.5 h-3.5"/></button>
                        {r.creditsAvailable > 0 && <button onClick={() => { setSelected(r); setRetireOpen(true); }} className="p-1 rounded hover:bg-green-50 text-[rgb(var(--c-muted))] hover:text-green-500"><Award className="w-3.5 h-3.5"/></button>}
                        <button onClick={() => { setSelected(r); setDeleteOpen(true); }} className="p-1 rounded hover:bg-red-50 text-[rgb(var(--c-muted))] hover:text-red-500"><Trash2 className="w-3.5 h-3.5"/></button>
                      </div>
                    </div>
                  </div>
                ))}
                {records.length === 0 && <EmptyState icon="🌍" title="No carbon reports" message="Start tracking your farm's carbon footprint." action={() => setCreateOpen(true)} actionLabel="Add Report"/>}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-4">
          {records.map(r => (
            <DataCard key={r._id} title={`Carbon Report — ${r.reportingPeriod}`} headerRight={
              <div className="flex gap-2">
                <Badge color={CERT_STATUS_COLORS[r.certificationStatus] || 'gray'} dot size="sm">{r.certificationStatus}</Badge>
                <Badge color="blue" size="sm">{r.standard}</Badge>
              </div>
            }>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                {[['Total Emissions', `${r.totalEmissions?.toFixed(1)} tCO₂e`, 'red'], ['Total Sequestration', `${r.totalSequestration?.toFixed(1)} tCO₂e`, 'green'], ['Net Position', `${r.netEmissions?.toFixed(1)} tCO₂e`, r.netEmissions < 0 ? 'green' : 'red'], ['Credits Earned', `${r.creditsEarned?.toFixed(1)} tCO₂e`, 'amber']].map(([l, v, c]) => (
                  <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p>
                    <p className={`text-xl font-extrabold text-${c}-600`}>{v}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Emission Sources</p>
                  <div className="space-y-1.5">
                    {[['Land Use', r.emissionsLand], ['Livestock', r.emissionsLivestock], ['Fertilizer', r.emissionsFertilizer], ['Fuel', r.emissionsFuel], ['Electricity', r.emissionsElectricity], ['Transport', r.emissionsTransport]].map(([l, v]) => v > 0 ? (
                      <div key={l} className="flex justify-between text-[10px]">
                        <span className="text-[rgb(var(--c-muted))]">{l}</span>
                        <span className="font-bold text-red-600">{v?.toFixed(1)}</span>
                      </div>
                    ) : null)}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Sequestration Sources</p>
                  <div className="space-y-1.5">
                    {[['Soil Carbon', r.sequestrationSoil], ['Trees', r.sequestrationTrees], ['Crop Residues', r.sequestrationCropResidues], ['Biochar', r.sequestrationBiochar]].map(([l, v]) => v > 0 ? (
                      <div key={l} className="flex justify-between text-[10px]">
                        <span className="text-[rgb(var(--c-muted))]">{l}</span>
                        <span className="font-bold text-green-600">{v?.toFixed(1)}</span>
                      </div>
                    ) : null)}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Credit Status</p>
                  <div className="space-y-1.5 text-[10px]">
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Earned</span><span className="font-bold">{r.creditsEarned?.toFixed(1)}</span></div>
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Retired</span><span className="font-bold">{r.creditsRetired?.toFixed(1)}</span></div>
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Available</span><span className="font-extrabold text-green-600">{r.creditsAvailable?.toFixed(1)}</span></div>
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">@ ${r.pricePerCredit}/tCO₂e</span><span className="font-extrabold text-amber-600">${r.totalValue?.toFixed(0)}</span></div>
                  </div>
                  {r.creditsAvailable > 0 && <Button size="xs" className="mt-3 w-full justify-center" onClick={() => { setSelected(r); setRetireOpen(true); }} icon={<Award className="w-3 h-3"/>}>Retire Credits</Button>}
                </div>
              </div>
              {r.practices?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[rgb(var(--c-border))]">
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Verified Practices</p>
                  <div className="flex flex-wrap gap-2">
                    {r.practices.map((p, i) => (
                      <div key={i} className="text-[10px] px-2 py-1 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-lg">
                        ✅ {p.name} — <strong>{p.emissionReduction} tCO₂e</strong> ({p.fieldName})
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </DataCard>
          ))}
        </div>
      )}

      {/* PRACTICES */}
      {tab === 'practices' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="Carbon-Smart Farming Practices" message="Implement these practices to increase sequestration and earn more carbon credits. Credits verified against VCS/Gold Standard methodologies." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { name: 'Cover Cropping', category: 'Soil Carbon', potential: '2–5 tCO₂e/ha/yr', cost: '$85–120/ha', benefit: 'Builds soil organic matter, reduces N₂O emissions', difficulty: 'Easy', implemented: true },
              { name: 'Reduced/No-Till', category: 'Soil Carbon', potential: '0.5–2 tCO₂e/ha/yr', cost: '$0–40/ha savings', benefit: 'Prevents soil disturbance, reduces fuel use', difficulty: 'Medium', implemented: true },
              { name: 'Agroforestry', category: 'Biomass', potential: '5–15 tCO₂e/ha/yr', cost: '$200–400/ha setup', benefit: 'Long-term carbon storage in woody biomass', difficulty: 'Hard', implemented: false },
              { name: 'Composting', category: 'Waste/Soil', potential: '0.5–1.5 tCO₂e/ha/yr', cost: '$20–50/ha', benefit: 'Diverts organic waste, builds soil health', difficulty: 'Easy', implemented: true },
              { name: 'Biochar Application', category: 'Soil Carbon', potential: '1–3 tCO₂e/ha/yr', cost: '$150–300/ha', benefit: 'Permanent carbon sequestration in soil', difficulty: 'Medium', implemented: false },
              { name: 'Improved Irrigation', category: 'Energy/N₂O', potential: '0.5–1 tCO₂e/ha/yr', cost: '$100–200/ha', benefit: 'Reduces N₂O from waterlogged soils', difficulty: 'Medium', implemented: true },
            ].map(p => (
              <div key={p.name} className={`p-5 rounded-2xl border ${p.implemented ? 'border-green-200 bg-green-50 dark:bg-green-900/10' : 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))]'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{p.name}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{p.category}</p>
                  </div>
                  <div className="flex gap-1">
                    {p.implemented && <Badge color="green" dot size="xs">Active</Badge>}
                    <Badge color={p.difficulty === 'Easy' ? 'green' : p.difficulty === 'Medium' ? 'amber' : 'red'} size="xs">{p.difficulty}</Badge>
                  </div>
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-3">{p.benefit}</p>
                <div className="grid grid-cols-2 gap-2 text-[9px]">
                  <div className="bg-white/60 dark:bg-black/10 rounded-lg p-1.5 text-center"><p className="text-[rgb(var(--c-muted))]">Carbon Potential</p><p className="font-bold text-green-600">{p.potential}</p></div>
                  <div className="bg-white/60 dark:bg-black/10 rounded-lg p-1.5 text-center"><p className="text-[rgb(var(--c-muted))]">Cost/Benefit</p><p className="font-bold text-[rgb(var(--c-text))]">{p.cost}</p></div>
                </div>
                {!p.implemented && <Button size="xs" className="mt-3 w-full justify-center" onClick={() => toast.success(`${p.name} added to practices!`)}>+ Add Practice</Button>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MARKETPLACE */}
      {tab === 'marketplace' && (
        <div className="space-y-5">
          <AlertBanner type="success" title="Carbon Marketplace" message="List your verified credits for sale on global carbon markets. VCS-certified credits currently trading at $15–22/tCO₂e." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Your Credits Available for Sale">
              {records.filter(r => r.creditsAvailable > 0).length > 0 ? (
                <div className="space-y-4">
                  {records.filter(r => r.creditsAvailable > 0).map(r => (
                    <div key={r._id} className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl">
                      <div className="flex justify-between mb-2">
                        <div><p className="font-extrabold text-sm">{r.reportingPeriod}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{r.standard} certified</p></div>
                        <div className="text-right"><p className="text-lg font-black text-green-600">{r.creditsAvailable?.toFixed(1)} tCO₂e</p><p className="text-[10px] text-amber-600 font-bold">${(r.creditsAvailable * r.pricePerCredit).toFixed(0)} est.</p></div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="xs" onClick={() => toast.success('Listing created on VCS registry!')} icon={<Globe className="w-3 h-3"/>}>List on VCS</Button>
                        <Button size="xs" variant="secondary" onClick={() => toast.success('Buyer inquiry sent!')} icon={<DollarSign className="w-3 h-3"/>}>Find Buyer</Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon="🌍" title="No credits available" message="Complete carbon reports and earn credits to sell." action={() => setCreateOpen(true)} actionLabel="Add Report"/>
              )}
            </DataCard>
            <DataCard title="Market Prices — Live Carbon Markets">
              <div className="space-y-3">
                {[
                  { market: 'VCS (Verra)', price: 18.40, change: +1.20, type: 'Agricultural', liquidity: 'High' },
                  { market: 'Gold Standard', price: 22.10, change: +0.80, type: 'Sustainable Ag', liquidity: 'Medium' },
                  { market: 'CAR (California)', price: 28.60, change: -0.40, type: 'Forestry/Ag', liquidity: 'High' },
                  { market: 'Africa Carbon Market', price: 12.80, change: +2.10, type: 'Smallholder', liquidity: 'Low' },
                  { market: 'Nigerian Carbon Mkt', price: 8.50, change: +0.30, type: 'Local', liquidity: 'Low' },
                ].map(m => (
                  <div key={m.market} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex-1">
                      <p className="text-xs font-extrabold text-[rgb(var(--c-text))]">{m.market}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{m.type} · {m.liquidity} liquidity</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-[rgb(var(--c-text))]">${m.price}</p>
                      <p className={`text-[10px] font-bold ${m.change >= 0 ? 'text-green-600' : 'text-red-500'}`}>{m.change >= 0 ? '+' : ''}${m.change.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* CALCULATOR */}
      {tab === 'calculator' && (
        <div className="space-y-5">
          <DataCard title="🔢 Carbon Footprint Quick Calculator">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase">Emission Sources (tCO₂e/year)</p>
                {[['Land Use Change', '0'], ['Livestock (cattle)', '0'], ['Synthetic Fertilizer', '0'], ['Diesel Fuel', '0'], ['Electricity', '0'], ['Transport/Logistics', '0']].map(([l, v]) => (
                  <FormField key={l} label={l}><Input type="number" defaultValue={v} min="0" step="0.1" suffix="tCO₂e"/></FormField>
                ))}
              </div>
              <div className="space-y-4">
                <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase">Sequestration Sources (tCO₂e/year)</p>
                {[['Soil Organic Carbon', '0'], ['Trees/Woody Biomass', '0'], ['Crop Residues', '0'], ['Biochar', '0']].map(([l, v]) => (
                  <FormField key={l} label={l}><Input type="number" defaultValue={v} min="0" step="0.1" suffix="tCO₂e"/></FormField>
                ))}
                <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-2xl mt-4">
                  <p className="font-extrabold text-green-700 mb-2">Estimated Result</p>
                  <p className="text-3xl font-black text-green-600">Net Neutral</p>
                  <p className="text-xs text-green-600 mt-1">Enter values above to calculate your farm's carbon balance</p>
                  <Button size="sm" className="mt-3" onClick={() => toast.success('Saving to carbon report...')}>Create Report</Button>
                </div>
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {/* TARGETS */}
      {tab === 'targets' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['2030 Net Zero', '72% achieved', 'green'], ['Annual Reduction', '-8% vs baseline', 'teal'], ['Reforestation', '42 trees/yr', 'blue'], ['Soil Carbon +', '+0.4%/yr', 'amber']].map(([l, v, c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🎯 Carbon Reduction Roadmap">
            <div className="space-y-4">
              {[
                { year: '2023', target: 'Baseline Assessment', status: 'done', reduction: '0%', emissions: 35.0 },
                { year: '2024', target: 'Reduce fertilizer emissions 20%', status: 'active', reduction: '-8%', emissions: 32.2 },
                { year: '2025', target: 'Full No-Till Implementation', status: 'planned', reduction: '-15%', emissions: 29.8 },
                { year: '2026', target: 'Agroforestry on 30% of farm', status: 'planned', reduction: '-25%', emissions: 26.3 },
                { year: '2027', target: 'Renewable Energy Transition', status: 'planned', reduction: '-35%', emissions: 22.8 },
                { year: '2030', target: 'Net Zero Target', status: 'planned', reduction: '-50%', emissions: 17.5 },
              ].map((r, i) => (
                <div key={r.year} className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${r.status === 'done' ? 'bg-green-600 text-white' : r.status === 'active' ? 'bg-blue-600 text-white' : 'bg-[rgb(var(--c-bg))] border-2 border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>
                    {r.status === 'done' ? <CheckCircle className="w-4 h-4"/> : <span className="text-[10px] font-bold">{r.year.slice(2)}</span>}
                  </div>
                  {i < 5 && <div className={`w-0.5 h-4 absolute ml-3.5 mt-8 ${r.status === 'done' ? 'bg-green-400' : 'bg-[rgb(var(--c-border))]'}`} style={{ marginTop: '2.5rem', position: 'absolute' }}/>}
                  <div className="flex-1 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-[rgb(var(--c-muted))] mr-2">{r.year}</span>
                        <span className="text-xs font-extrabold text-[rgb(var(--c-text))]">{r.target}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-green-600">{r.reduction}</span>
                        <span className="text-[10px] text-[rgb(var(--c-muted))]">{r.emissions} tCO₂e</span>
                        <Badge color={r.status === 'done' ? 'green' : r.status === 'active' ? 'blue' : 'gray'} size="xs">{r.status}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'mrvs' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📡 Measurement, Reporting & Verification (MRV) System" message="Agrifuture's MRV module automates carbon data collection from sensors, satellite imagery, and lab results for Verra VCS and Gold Standard compliance." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Data Collection','Automated 95%','green'],['Verification Status','Q3 submitted','teal'],['Next Audit','Mar 2024','blue'],['MRV Accuracy','± 0.08 tCO₂e/ha','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 MRV Data Sources">
              <div className="space-y-3">
                {[
                  { source:'IoT Soil Carbon Sensors', coverage:'6 fields', freq:'Hourly', automated:true, accuracy:'±2%', lastSync:'2 min ago' },
                  { source:'Satellite NDVI (Planet Labs)', coverage:'All fields', freq:'Weekly', automated:true, accuracy:'±5%', lastSync:'Oct 13' },
                  { source:'Livestock Enteric Fermentation', coverage:'Cattle 18 head', freq:'Monthly calc', automated:true, accuracy:'±8%', lastSync:'Oct 1' },
                  { source:'Fertilizer Application Logs', coverage:'All inputs', freq:'Per application', automated:false, accuracy:'±1%', lastSync:'Manual entry' },
                  { source:'Fuel Consumption Records', coverage:'All equipment', freq:'Daily log', automated:false, accuracy:'±3%', lastSync:'Manual entry' },
                  { source:'Lab Soil Organic Carbon (SOC)', coverage:'6 field samples', freq:'Bi-annual', automated:false, accuracy:'±0.5%', lastSync:'Sep 28' },
                ].map(s => (
                  <div key={s.source} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${s.automated ? 'bg-green-500 animate-pulse' : 'bg-amber-400'}`}/>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold">{s.source}</p>
                        <Badge color={s.automated ? 'green' : 'amber'} size="xs">{s.automated ? 'Auto' : 'Manual'}</Badge>
                      </div>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.coverage} · {s.freq} · Accuracy: {s.accuracy}</p>
                    </div>
                    <span className="text-[9px] text-[rgb(var(--c-muted))] shrink-0">{s.lastSync}</span>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📋 Verification History">
              <div className="space-y-3">
                {[
                  { period:'Q3 2023 (Jul–Sep)', credits:0.62, status:'submitted', verifier:'South Pole GmbH', submitted:'Oct 5', approved:null },
                  { period:'Q2 2023 (Apr–Jun)', credits:0.58, status:'approved', verifier:'South Pole GmbH', submitted:'Jul 8', approved:'Aug 14' },
                  { period:'Q1 2023 (Jan–Mar)', credits:0.42, status:'approved', verifier:'Bureau Veritas', submitted:'Apr 5', approved:'May 20' },
                  { period:'Annual 2022', credits:1.84, status:'approved', verifier:'Bureau Veritas', submitted:'Feb 14, 2023', approved:'Apr 2, 2023' },
                ].map(v => (
                  <div key={v.period} className={`p-3.5 rounded-2xl border ${v.status === 'approved' ? 'border-green-200 bg-green-50/5' : 'border-amber-200 bg-amber-50/10'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-extrabold text-xs">{v.period}</p>
                      <Badge color={v.status === 'approved' ? 'green' : 'amber'} size="xs">{v.status}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[9px]">
                      <div><span className="text-[rgb(var(--c-muted))]">Credits: </span><span className="font-bold text-green-600">{v.credits} tCO₂e</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Verifier: </span><span className="font-bold">{v.verifier}</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Submitted: </span><span className="font-bold">{v.submitted}</span></div>
                      {v.approved && <div><span className="text-[rgb(var(--c-muted))]">Approved: </span><span className="font-bold text-green-600">{v.approved}</span></div>}
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'buyers' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤝 Carbon Credit Buyer Network" message="Connect directly with verified corporate carbon buyers seeking West African agricultural credits. Premium prices for REDD+/agriculture credits with strong co-benefits (smallholder income, biodiversity)." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Offers','6 buyer requests','green'],['Best Offer Price','$22/tCO₂e','teal'],['Credits Available','2.1 tCO₂e','blue'],['Potential Revenue','$46.20','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-3">
            {[
              { buyer:'Nestlé West Africa', type:'Corporate', need:'50 tCO₂e/yr', price:22.50, standard:'Verra VCS + CCB', quality:['Smallholder income','Biodiversity','Women empowerment'], urgent:true, expires:'Oct 31' },
              { buyer:'MTN Nigeria CSR Fund', type:'Corporate', need:'20 tCO₂e/yr', price:19.00, standard:'Gold Standard', quality:['Community development','Local employment'], urgent:false, expires:'Dec 15' },
              { buyer:'UK Carbon Broker (TerraKarbon)', type:'Broker', need:'100+ tCO₂e', price:18.00, standard:'Any VCS/GS', quality:['Any co-benefit'], urgent:false, expires:'Rolling' },
              { buyer:'Heineken Nigeria', type:'Corporate', need:'30 tCO₂e/yr', price:20.50, standard:'Verra VCS', quality:['Water security','Agricultural productivity'], urgent:false, expires:'Nov 30' },
            ].map(b => (
              <div key={b.buyer} className={`flex items-start gap-4 p-4 rounded-2xl border ${b.urgent ? 'border-green-300 bg-green-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                <div className="w-12 h-12 rounded-2xl bg-[rgb(var(--c-bg))] flex items-center justify-center text-2xl shrink-0">🏢</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-sm">{b.buyer}</p>
                    <Badge color="blue" size="xs">{b.type}</Badge>
                    {b.urgent && <Badge color="green" dot size="xs">Active bid</Badge>}
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[10px] mb-2">
                    <div><span className="text-[rgb(var(--c-muted))]">Need: </span><span className="font-bold">{b.need}</span></div>
                    <div><span className="text-[rgb(var(--c-muted))]">Offer: </span><span className="font-extrabold text-green-600">${b.price}/tCO₂e</span></div>
                    <div><span className="text-[rgb(var(--c-muted))]">Standard: </span><span className="font-bold">{b.standard}</span></div>
                    <div><span className="text-[rgb(var(--c-muted))]">Expires: </span><span className="font-bold">{b.expires}</span></div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {b.quality.map(q => <Badge key={q} color="teal" size="xs">{q}</Badge>)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-extrabold text-green-600">${(b.price * 2.1).toFixed(2)}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">for 2.1 tCO₂e</p>
                  <Button size="xs" className="mt-2" onClick={() => toast.success(`Offer sent to ${b.buyer}`)}>Express Interest</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


      {/* CREATE MODAL */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="New Carbon Report" size="xl">
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Reporting Period" required><Input value={form.reportingPeriod} onChange={e => setF('reportingPeriod', e.target.value)} placeholder="e.g. 2023-Q4"/></FormField>
            <FormField label="Period Start"><Input type="date" value={form.periodStart} onChange={e => setF('periodStart', e.target.value)}/></FormField>
            <FormField label="Period End"><Input type="date" value={form.periodEnd} onChange={e => setF('periodEnd', e.target.value)}/></FormField>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="text-xs font-extrabold text-red-600 uppercase">Emission Sources (tCO₂e)</p>
              {[['emissionsLand','Land Use Change'],['emissionsLivestock','Livestock'],['emissionsFertilizer','Synthetic Fertilizer'],['emissionsFuel','Diesel/Fuel'],['emissionsElectricity','Electricity'],['emissionsTransport','Transport']].map(([k, l]) => (
                <FormField key={k} label={l}><Input type="number" value={form[k]} onChange={e => setF(k, e.target.value)} min="0" step="0.1" suffix="tCO₂e"/></FormField>
              ))}
            </div>
            <div className="space-y-3">
              <p className="text-xs font-extrabold text-green-600 uppercase">Sequestration Sources (tCO₂e)</p>
              {[['sequestrationSoil','Soil Organic Carbon'],['sequestrationTrees','Trees/Biomass'],['sequestrationCropResidues','Crop Residues'],['sequestrationBiochar','Biochar']].map(([k, l]) => (
                <FormField key={k} label={l}><Input type="number" value={form[k]} onChange={e => setF(k, e.target.value)} min="0" step="0.1" suffix="tCO₂e"/></FormField>
              ))}
              <FormField label="Standard"><Select value={form.standard} onChange={e => setF('standard', e.target.value)}>{STANDARDS.map(s => <option key={s}>{s}</option>)}</Select></FormField>
              <FormField label="Price per Credit ($)"><Input type="number" value={form.pricePerCredit} onChange={e => setF('pricePerCredit', e.target.value)} min="0" prefix="$"/></FormField>
            </div>
          </div>
          <FormField label="Notes"><Textarea value={form.notes} onChange={e => setF('notes', e.target.value)} rows={2}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving} icon={<Leaf className="w-4 h-4"/>}>Create Report</Button>
          </div>
        </div>
      </Modal>

      {/* RETIRE MODAL */}
      <Modal isOpen={retireOpen} onClose={() => setRetireOpen(false)} title="Retire Carbon Credits" subtitle={selected?.reportingPeriod} size="sm">
        <div className="space-y-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl">
            <p className="text-sm font-bold text-green-700">Available: <strong>{selected?.creditsAvailable?.toFixed(1)} tCO₂e</strong></p>
            <p className="text-xs text-green-600 mt-1">Retiring credits removes them from sale and demonstrates climate commitment.</p>
          </div>
          <FormField label="Amount to Retire (tCO₂e)" required><Input type="number" value={retireAmount} onChange={e => setRetireAmount(e.target.value)} min="0.1" max={selected?.creditsAvailable} step="0.1" suffix="tCO₂e"/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setRetireOpen(false)}>Cancel</Button>
            <Button onClick={handleRetire} loading={saving} icon={<Award className="w-4 h-4"/>}>Retire Credits</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={() => { setRecords(p => p.filter(r => r._id !== selected._id)); setDeleteOpen(false); toast.success('Report deleted'); }} title="Delete Report" message="Delete this carbon report? Credits will be lost." confirmLabel="Delete" variant="danger"/>
      {tab === 'carbon_modelling' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔢 Carbon Sequestration Modelling" message="RothC and Century model-based estimates of soil carbon sequestration potential across all fields, calibrated against your lab data." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Sequestration Potential','12.4 tCO₂e/yr','green'],['Current Sequestration','9.2 tCO₂e/yr','teal'],['Gap to Maximise','3.2 tCO₂e/yr','amber'],['Revenue at $20/tCO₂e','$248/yr at max','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌱 Carbon Sequestration by Field">
              <div className="space-y-3">
                {[
                  {field:'Field X',baseline_soc:1.84,current_soc:2.12,seq_rate:0.28,seq_co2:2.18,potential:2.8,status:'improving'},
                  {field:'Field M',baseline_soc:2.04,current_soc:2.24,seq_rate:0.20,seq_co2:1.82,potential:2.4,status:'improving'},
                  {field:'Field Z',baseline_soc:1.96,current_soc:2.18,seq_rate:0.22,seq_co2:1.92,potential:2.6,status:'improving'},
                  {field:'Field K',baseline_soc:1.72,current_soc:1.88,seq_rate:0.16,seq_co2:1.42,potential:2.2,status:'stable'},
                  {field:'Field E',baseline_soc:0.84,current_soc:0.82,seq_rate:-0.02,seq_co2:-0.12,potential:1.8,status:'declining'},
                  {field:'Field A',baseline_soc:1.24,current_soc:1.36,seq_rate:0.12,seq_co2:0.88,potential:2.0,status:'stable'},
                ].map(f => (
                  <div key={f.field} className={`p-3 rounded-xl border ${f.status==='declining'?'border-red-200 bg-red-50/10':f.status==='improving'?'border-green-100':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-extrabold text-sm">{f.field}</p>
                      <div className="flex gap-2">
                        <Badge color={f.status==='improving'?'green':f.status==='declining'?'red':'blue'} size="xs">{f.status}</Badge>
                        <span className={`font-extrabold text-sm ${f.seq_co2<0?'text-red-500':'text-green-600'}`}>{f.seq_co2>0?'+':''}{f.seq_co2} tCO₂e/yr</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-1 text-[9px]">
                      <span className="text-[rgb(var(--c-muted))]">Baseline SOC: {f.baseline_soc}%</span>
                      <span>Current: <b>{f.current_soc}%</b></span>
                      <span>Δ SOC: <b className={f.seq_rate<0?'text-red-500':'text-green-600'}>{f.seq_rate>0?'+':''}{f.seq_rate}%/yr</b></span>
                      <span>Potential: <b>{f.potential}%</b></span>
                    </div>
                    {f.status==='declining' && <p className="text-[9px] text-red-600 mt-1 font-bold">⚠️ Carbon loss detected — rehabilitation urgently needed</p>}
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📈 Carbon Market Analysis">
              <div className="space-y-3">
                <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl">
                  <p className="font-bold text-xs mb-2">💰 Revenue Projection at Various Carbon Prices</p>
                  {[
                    {price:'$12/tCO₂e (conservative)',rev:Math.round(9.2*12),ann:'$110/yr'},
                    {price:'$20/tCO₂e (current VCM)',rev:Math.round(9.2*20),ann:'$184/yr'},
                    {price:'$30/tCO₂e (2025 forecast)',rev:Math.round(9.2*30),ann:'$276/yr'},
                    {price:'$50/tCO₂e (policy scenario)',rev:Math.round(9.2*50),ann:'$460/yr'},
                  ].map(p => (
                    <div key={p.price} className="flex justify-between text-xs py-1 border-b border-green-100 last:border-0">
                      <span className="text-[rgb(var(--c-muted))]">{p.price}</span>
                      <span className="font-extrabold text-green-600">${p.rev}/yr</span>
                    </div>
                  ))}
                </div>
                <DataCard title="🌍 Carbon Buyer Network">
                  {[
                    {buyer:'Verra VCM Registry',type:'Registry',status:'registered',price_range:'$15–28/tCO₂e',contact:'account.verra.org'},
                    {buyer:'Gold Standard',type:'Registry',status:'application_in_progress',price_range:'$18–35/tCO₂e',contact:'goldstandard.org'},
                    {buyer:'Terrasos Nigeria',type:'Local broker',status:'interested',price_range:'$14–22/tCO₂e',contact:'Refer via NESREA'},
                  ].map(b => (
                    <div key={b.buyer} className="flex items-center justify-between py-2 border-b border-[rgb(var(--c-border))] last:border-0 text-xs">
                      <div>
                        <p className="font-bold">{b.buyer}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{b.type} · {b.price_range}</p>
                      </div>
                      <Badge color={b.status==='registered'?'green':b.status==='application_in_progress'?'amber':'blue'} size="xs">{b.status.replace(/_/g,' ')}</Badge>
                    </div>
                  ))}
                </DataCard>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'emissions_ledger' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 Farm Emissions Ledger" message="Full GHG accounting across Scope 1 (direct), Scope 2 (energy), and Scope 3 (supply chain) emissions using IPCC Tier 2 methodology." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Farm Emissions','18.4 tCO₂e/yr','amber'],['Carbon Intensity','1.05 tCO₂e/ha','teal'],['Net Position','-8.8 tCO₂e (net negative)','green'],['vs 2022 Baseline','-18%','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 GHG Emissions by Source">
            <div className="space-y-2">
              {[
                {source:'Livestock (enteric fermentation)',scope:'Scope 1',co2e:6.8,pct:37,category:'Livestock'},
                {source:'Fertilizer N₂O (synthetic N)',scope:'Scope 1',co2e:3.2,pct:17,category:'Crops'},
                {source:'Diesel fuel (machinery + generator)',scope:'Scope 1',co2e:2.8,pct:15,category:'Energy'},
                {source:'Rice paddy methane (CH₄)',scope:'Scope 1',co2e:2.4,pct:13,category:'Crops'},
                {source:'Purchased electricity (pump)',scope:'Scope 2',co2e:1.2,pct:7,category:'Energy'},
                {source:'Purchased fertilizer manufacture',scope:'Scope 3',co2e:1.4,pct:8,category:'Inputs'},
                {source:'Pesticide manufacture (upstream)',scope:'Scope 3',co2e:0.6,pct:3,category:'Inputs'},
                {source:'LESS: Soil carbon sequestration',scope:'Removal',co2e:-9.2,pct:-50,category:'Sequestration'},
              ].map(r => (
                <div key={r.source} className={`flex items-center gap-3 py-2 border-b border-[rgb(var(--c-border))] last:border-0 ${r.co2e<0?'text-green-600':''}`}>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className={`text-xs font-semibold ${r.co2e<0?'text-green-600':''}`}>{r.source}</p>
                      <div className="flex items-center gap-2">
                        <Badge color={r.scope==='Scope 1'?'amber':r.scope==='Scope 2'?'blue':r.scope==='Scope 3'?'gray':'green'} size="xs">{r.scope}</Badge>
                        <p className={`font-extrabold text-sm w-16 text-right ${r.co2e<0?'text-green-600':'text-amber-600'}`}>{r.co2e>0?'+':''}{r.co2e} t</p>
                      </div>
                    </div>
                    {r.co2e > 0 && <ProgressBar value={r.pct} max={50} color={r.pct>20?'amber':r.pct>10?'blue':'teal'} height="h-1" className="mt-1"/>}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl text-sm">
              <p className="font-extrabold text-green-700">✅ Net Farm Position: -8.8 tCO₂e (CARBON NEGATIVE)</p>
              <p className="text-[10px] text-green-600 mt-1">Your farm sequesters more carbon than it emits. Eligible for carbon credit sales.</p>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'methodology' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌍 Carbon Methodology & MRV Framework" message="Agrifuture uses the Verra VM0042 (improved rice cultivation) and VM0032 (soil carbon) methodologies with IPCC Tier 2 calculations." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📋 Active Carbon Methodologies">
              {[
                {name:'VM0042 — Methodology for Improved Agricultural Land Management',ver:'v2.0',registry:'Verra VCS',scope:'Reduced CH₄ emissions from improved rice cultivation (SRI + AWD)',fields:['Field X (Rice)'],baseline_emissions:4.8,project_emissions:1.9,credits_yr:2.9,status:'active',auditor:'EY Climate Change',next_audit:'Jan 2024'},
                {name:'VM0032 — Methodology for Soil Carbon',ver:'v1.0',registry:'Verra VCS',scope:'Soil organic carbon sequestration through cover cropping, reduced tillage, and biochar',fields:['Field Z','Field E','Field A'],baseline_emissions:0,project_emissions:-1.4,credits_yr:1.4,status:'pipeline',auditor:'SGS Nigeria',next_audit:'Mar 2024'},
              ].map(m => (
                <div key={m.name} className="p-4 mb-4 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <Badge color={m.status==='active'?'green':'blue'} size="xs" className="mb-1">{m.status}</Badge>
                      <p className="font-extrabold text-sm leading-tight">{m.name}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{m.ver} · {m.registry}</p>
                    </div>
                    <p className="text-2xl font-black text-green-600 shrink-0 ml-2">{m.credits_yr} tCO₂e<span className="text-xs font-normal">/yr</span></p>
                  </div>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">{m.scope}</p>
                  <div className="grid grid-cols-3 gap-2 text-[9px]">
                    <div className="p-2 bg-[rgb(var(--c-bg))] rounded-lg"><p className="text-[rgb(var(--c-muted))]">Fields</p><p className="font-bold">{m.fields.join(', ')}</p></div>
                    <div className="p-2 bg-[rgb(var(--c-bg))] rounded-lg"><p className="text-[rgb(var(--c-muted))]">Auditor</p><p className="font-bold">{m.auditor}</p></div>
                    <div className="p-2 bg-[rgb(var(--c-bg))] rounded-lg"><p className="text-[rgb(var(--c-muted))]">Next Audit</p><p className="font-bold">{m.next_audit}</p></div>
                  </div>
                </div>
              ))}
            </DataCard>
            <DataCard title="📊 Emission Calculations Breakdown">
              <div className="space-y-3">
                <div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 rounded-xl">
                  <p className="font-bold text-xs text-red-700 mb-2">📤 Farm Emission Sources</p>
                  {[
                    {source:'Rice paddy CH₄ (flood irrigation)',emission:1.9,unit:'tCO₂e/ha/yr',reduction_vs_baseline:'60% vs conventional'},
                    {source:'Fertilizer N₂O emissions',emission:0.84,unit:'tCO₂e/yr',reduction_vs_baseline:'18% via precision fert.'},
                    {source:'Diesel machinery',emission:1.24,unit:'tCO₂e/yr',reduction_vs_baseline:'8% via efficiency'},
                    {source:'Livestock enteric fermentation',emission:2.84,unit:'tCO₂e/yr',reduction_vs_baseline:'12% via feed additives'},
                  ].map(e => (
                    <div key={e.source} className="flex justify-between text-[9px] py-1 border-b border-red-100 last:border-0">
                      <span>{e.source}</span>
                      <span className="font-bold text-red-600">{e.emission} {e.unit}</span>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl">
                  <p className="font-bold text-xs text-green-700 mb-2">📥 Carbon Sinks & Removals</p>
                  {[
                    {sink:'Soil organic carbon (cover crops)',removal:0.84,unit:'tCO₂e/yr'},
                    {sink:'Agroforestry border trees (planted)',removal:0.42,unit:'tCO₂e/yr'},
                    {sink:'Biochar soil amendment',removal:0.14,unit:'tCO₂e/yr'},
                  ].map(s => (
                    <div key={s.sink} className="flex justify-between text-[9px] py-1 border-b border-green-100 last:border-0">
                      <span>{s.sink}</span>
                      <span className="font-bold text-green-600">-{s.removal} {s.unit}</span>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl">
                  <div className="flex justify-between text-sm font-extrabold">
                    <span>Net Carbon Position</span>
                    <span className="text-green-600">+1.4 tCO₂e net credit/yr</span>
                  </div>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'carbon_market' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💹 Carbon Market Intelligence" message="Track voluntary carbon market prices, find buyers, and optimize the timing of your credit sales for maximum revenue." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Current VCM Price','$18.40/tCO₂e','green'],['Your Credits Available','4.3 tCO₂e','teal'],['Estimated Value','$79.12','blue'],['Best Buyer Offer','$22/tCO₂e (SpiceWorld)','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="💰 Carbon Credit Sales History">
              <div className="space-y-2">
                {[
                  {id:'CC-2023-001',credits:1.4,price_per:18.50,total_usd:25.90,total_ngn:29800,buyer:'SpiceWorld UK (bundled with chilli)',date:'Sep 15, 2023',type:'bundled',standard:'Verra VCS',serial:'VCS-AWDRICE-2023-4042'},
                  {id:'CC-2022-003',credits:1.2,price_per:14.20,total_usd:17.04,total_ngn:19600,buyer:'FoodMart Carbon Offset Fund',date:'Dec 20, 2022',type:'standalone',standard:'Gold Standard',serial:'GS-SOIL-2022-1284'},
                  {id:'CC-2022-001',credits:0.8,price_per:11.80,total_usd:9.44,total_ngn:10900,buyer:'CarbonPool Nigeria',date:'Jun 5, 2022',type:'standalone',standard:'Verra VCS',serial:'VCS-SOIL-2022-0884'},
                ].map(s => (
                  <div key={s.id} className="p-3 rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))]">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <code className="text-[9px] font-mono">{s.id}</code>
                        <Badge color={s.type==='bundled'?'teal':'green'} size="xs">{s.type}</Badge>
                      </div>
                      <p className="font-extrabold text-sm text-green-600">${s.total_usd}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-[9px] text-[rgb(var(--c-muted))]">
                      <span>{s.credits} tCO₂e @ ${s.price_per}</span>
                      <span>{s.buyer}</span>
                      <span>{s.date}</span>
                    </div>
                    <p className="text-[8px] font-mono mt-1 text-[rgb(var(--c-muted))]">Serial: {s.serial}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl text-xs">
                <p className="font-bold text-green-700">Total carbon income to date: <span className="text-base font-black">$52.38</span></p>
              </div>
            </DataCard>
            <DataCard title="🛒 Active Buyer Offers">
              {[
                {buyer:'SpiceWorld UK',offer_price:22.00,volume:'Up to 5 tCO₂e',expires:'Nov 30',type:'Bundled with premium chilli contract',note:'Best offer — bundled with supply contract = relationship value'},
                {buyer:'Terrapass (US)',offer_price:19.50,volume:'Any volume',expires:'Dec 31',type:'Standalone VCS credits',note:'Reputable broker. Instant payment via USD wire.'},
                {buyer:'EcoRegistry NG',offer_price:16.80,volume:'1–3 tCO₂e',expires:'Oct 31',type:'Standalone VCS credits',note:'Lower price but fast settlement (1 week).'},
              ].map(b => (
                <div key={b.buyer} className="p-3.5 mb-3 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-extrabold text-sm">{b.buyer}</p>
                    <p className="text-xl font-black text-green-600">${b.offer_price}<span className="text-xs font-normal">/tCO₂e</span></p>
                  </div>
                  <div className="flex gap-2 mb-1 flex-wrap">
                    <Badge color="teal" size="xs">{b.volume}</Badge>
                    <Badge color="gray" size="xs">Expires {b.expires}</Badge>
                    <Badge color="blue" size="xs">{b.type}</Badge>
                  </div>
                  <p className="text-[9px] text-[rgb(var(--c-muted))] italic">{b.note}</p>
                  <button onClick={() => toast.success(`Offer accepted: ${b.buyer} at $${b.offer_price}/tCO₂e`)} className="mt-2 text-[9px] font-extrabold text-green-600 hover:underline">Accept Offer</button>
                </div>
              ))}
            </DataCard>
          </div>
        </div>
      )}

    </div>
  );
}
