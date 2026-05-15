import { useState } from 'react';
import { Plus, QrCode, Search, Eye, Trash2, Package, AlertTriangle, Globe, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, SearchInput } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const STATUS_COLORS = { active:'green', sold:'blue', recalled:'red', expired:'amber' };
const EVENT_ICONS = { harvested:'🌾', processed:'⚙️', graded:'📋', packed:'📦', stored:'🏭', transported:'🚚', sold:'💰', delivered:'✅', recalled:'🚨' };
const COLORS = ['#22c55e','#f59e0b','#3b82f6','#ef4444','#8b5cf6'];

const mockBatches = [
  { _id:'t1', batchId:'BATCH-L8K2M-A1B2C3', product:'Rice', variety:'IR64 Parboiled', grade:'Grade A', quantity:2400, unit:'kg', fieldName:'Field X', harvestDate:'2023-10-05', processingDate:'2023-10-07', certifications:['GAP Certified','Pesticide-Free'], status:'active', buyer:'Shoprite Nigeria', saleDate:'2023-10-12', salePrice:1152, qualityGrade:'A', moistureContent:13.2, events:[{eventType:'harvested',date:'2023-10-05',location:'Field X',actor:'James Okafor'},{eventType:'processed',date:'2023-10-07',location:'Processing Unit',actor:'Processing Team'},{eventType:'graded',date:'2023-10-08',location:'QC Lab',actor:'Sarah Adeyemi'},{eventType:'packed',date:'2023-10-09',location:'Packing Hall',actor:'Packing Team'},{eventType:'transported',date:'2023-10-11',location:'Farm to Lagos',actor:'Speedy Logistics'}], blockchain:{hash:'0x7f3a...e42b',network:'Ethereum',verified:true} },
  { _id:'t2', batchId:'BATCH-M9N3P-D4E5F6', product:'Tomato', variety:'Roma F1', grade:'Grade B', quantity:18, unit:'crate', fieldName:'Field Z', harvestDate:'2023-10-08', certifications:['GAP Certified'], status:'sold', buyer:'Mile 12 Market', saleDate:'2023-10-10', salePrice:75600, qualityGrade:'B', moistureContent:94.1, events:[{eventType:'harvested',date:'2023-10-08',location:'Field Z',actor:'Grace Obi'},{eventType:'graded',date:'2023-10-08',location:'Farm',actor:'Sarah Adeyemi'},{eventType:'sold',date:'2023-10-10',location:'Mile 12 Market',actor:'James Okafor'}], blockchain:{hash:'0x4c2d...91af',network:'Ethereum',verified:true} },
  { _id:'t3', batchId:'BATCH-Q1R5S-G7H8I9', product:'Maize', variety:'Hybrid Yellow', grade:'Grade A', quantity:1800, unit:'kg', fieldName:'Field M', harvestDate:'2023-10-01', processingDate:'2023-10-03', certifications:['GAP Certified'], status:'active', qualityGrade:'A', moistureContent:12.8, events:[{eventType:'harvested',date:'2023-10-01',location:'Field M',actor:'John Eze'},{eventType:'processed',date:'2023-10-03',location:'Drying Floor',actor:'Processing Team'},{eventType:'stored',date:'2023-10-04',location:'Warehouse B',actor:'Store Manager'}], blockchain:{hash:null,network:null,verified:false} },
];

const DEFAULT_FORM = { product:'', variety:'', grade:'Grade A', quantity:'', unit:'kg', fieldName:'', harvestDate:'', processingDate:'', qualityGrade:'A', moistureContent:'', notes:'' };

export default function TraceabilityPage() {
  const [batches, setBatches] = useState(mockBatches);
  const [tab, setTab] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [recallOpen, setRecallOpen] = useState(false);
  const [scanValue, setScanValue] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = batches.filter(b => !search || b.batchId?.toLowerCase().includes(search.toLowerCase()) || b.product?.toLowerCase().includes(search.toLowerCase()) || (b.buyer||'').toLowerCase().includes(search.toLowerCase()));

  const handleCreate = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 700));
    const ts = Date.now().toString(36).toUpperCase().slice(-5);
    const rd = Math.random().toString(36).toUpperCase().slice(2, 8);
    const batchId = `BATCH-${ts}-${rd}`;
    const newBatch = { ...form, _id: Date.now().toString(), batchId, status:'active', events:[{ eventType:'harvested', date: form.harvestDate || new Date().toISOString().slice(0,10), location: form.fieldName, actor:'Farm Manager' }], blockchain:{ hash:null, network:null, verified:false } };
    setBatches(p => [newBatch, ...p]);
    setCreateOpen(false);
    setForm(DEFAULT_FORM);
    toast.success(`Batch ${batchId} registered!`);
    setSaving(false);
  };

  const handleScan = () => {
    const found = batches.find(b => b.batchId === scanValue);
    if (found) { setScanResult(found); toast.success('Batch found!'); }
    else { setScanResult(null); toast.error('Batch not found'); }
  };

  const handleRecall = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    setBatches(p => p.map(b => b._id === selected._id ? { ...b, status:'recalled', events:[...(b.events||[]), { eventType:'recalled', date: new Date().toISOString().slice(0,10), actor:'Farm Manager' }] } : b));
    setRecallOpen(false);
    toast.error(`Batch ${selected.batchId} recalled!`);
    setSaving(false);
  };

  const recordOnChain = (id) => {
    setBatches(p => p.map(b => b._id === id ? { ...b, blockchain:{ hash:`0x${Math.random().toString(16).slice(2,12)}...${Math.random().toString(16).slice(2,6)}`, network:'Ethereum', verified:true } } : b));
    toast.success('Batch recorded on blockchain!');
  };

  const stats = { active: batches.filter(b => b.status==='active').length, sold: batches.filter(b => b.status==='sold').length, recalled: batches.filter(b => b.status==='recalled').length, verified: batches.filter(b => b.blockchain?.verified).length };
  const productData = ['Rice','Maize','Tomato','Chilli','Cassava'].map(p => ({ product:p, count: batches.filter(b => b.product===p).length })).filter(x => x.count > 0);

  return (
    <div className="space-y-5">
      <PageHeader title="Traceability" subtitle="v9.0 Nexus — Farm-to-fork batch tracking, QR codes and blockchain verification" badge={{ label:'v9', color:'purple' }}
        actions={<div className="flex gap-2"><Button variant="secondary" icon={<QrCode className="w-4 h-4"/>} onClick={() => setQrOpen(true)}>Scan QR</Button><Button icon={<Plus className="w-4 h-4"/>} onClick={() => setCreateOpen(true)}>New Batch</Button></div>}
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[['Active Batches', stats.active,'green'],['Sold', stats.sold,'blue'],['Recalled', stats.recalled,'red'],['Blockchain Verified', stats.verified,'purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
      </div>
      <Tabs tabs={[{value:'dashboard',label:'Dashboard'},{value:'batches',label:'Batch Registry',count:filtered.length},{value:'timeline',label:'Supply Chain'},{value:'qc',label:'Quality Control'},{value:'blockchain',label:'Blockchain'},{value:'analytics',label:'Analytics'}]} active={tab} onChange={setTab} variant="underline"/>

      {tab === 'dashboard' && (
        <div className="space-y-5">
          {stats.recalled > 0 && <AlertBanner type="error" title="Batch Recalled" message="One or more batches have been recalled. Review immediately." dismissible/>}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Recent Batches">
              <div className="space-y-3">
                {batches.slice(0,4).map(b => (
                  <div key={b._id} className={`p-3.5 rounded-xl border ${b.status==='recalled'?'border-red-200 bg-red-50 dark:bg-red-900/10':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                    <div className="flex items-start justify-between mb-1.5">
                      <div><p className="font-extrabold text-xs">{b.product} — {b.variety}</p><p className="text-[10px] font-mono text-blue-600">{b.batchId}</p></div>
                      <div className="flex gap-1"><Badge color={STATUS_COLORS[b.status]||'gray'} dot size="xs">{b.status}</Badge>{b.blockchain?.verified && <Badge color="purple" size="xs">⛓</Badge>}</div>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[9px] text-[rgb(var(--c-muted))]">
                      <span>📦 {b.quantity} {b.unit}</span><span>📍 {b.fieldName}</span><span>🌾 {b.harvestDate}</span>{b.buyer&&<span>🏢 {b.buyer}</span>}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => { setSelected(b); setDetailOpen(true); }} className="text-[10px] text-blue-600 font-bold hover:underline">View</button>
                      {b.status==='active' && <button onClick={() => { setSelected(b); setRecallOpen(true); }} className="text-[10px] text-red-500 font-bold hover:underline ml-auto">Recall</button>}
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="Product Distribution">
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="55%" height={180}>
                  <PieChart><Pie data={productData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="count" paddingAngle={2}>{productData.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip/></PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {productData.map((d,i) => (
                    <div key={d.product} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{backgroundColor:COLORS[i%COLORS.length]}}/>
                      <span className="text-[rgb(var(--c-muted))]">{d.product}</span>
                      <span className="font-bold ml-auto">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[{icon:'📦',label:'Total Volume',value:'4,218 kg + 18 crates'},{icon:'💰',label:'Batch Revenue',value:'$76,752'},{icon:'✅',label:'GAP Certified',value:'100%'},{icon:'⛓',label:'On Blockchain',value:`${batches.length} batches`}].map(s => (
              <div key={s.label} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 text-center">
                <p className="text-3xl mb-1">{s.icon}</p><p className="text-sm font-extrabold text-[rgb(var(--c-text))]">{s.value}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))] uppercase font-bold mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'batches' && (
        <div className="space-y-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search batch ID, product, buyer..."/>
          <div className="overflow-x-auto rounded-2xl border border-[rgb(var(--c-border))]">
            <table className="w-full text-xs">
              <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                {['Batch ID','Product','Qty','Field','Harvest','Grade','Status','Buyer','Actions'].map(h => <th key={h} className="px-3 py-2.5 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
              </tr></thead>
              <tbody>
                {filtered.map((b,i) => (
                  <tr key={b._id} className={`border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition ${i%2===0?'':'bg-[rgb(var(--c-bg))]/30'}`}>
                    <td className="px-3 py-3 font-mono text-[10px] font-bold text-blue-600">{b.batchId}</td>
                    <td className="px-3 py-3 font-extrabold">{b.product}</td>
                    <td className="px-3 py-3">{b.quantity} {b.unit}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{b.fieldName}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{b.harvestDate}</td>
                    <td className="px-3 py-3"><Badge color="blue" size="xs">{b.qualityGrade}</Badge></td>
                    <td className="px-3 py-3"><Badge color={STATUS_COLORS[b.status]||'gray'} dot size="xs">{b.status}</Badge></td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{b.buyer||'—'}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => { setSelected(b); setDetailOpen(true); }} className="p-1 rounded hover:bg-blue-50 text-[rgb(var(--c-muted))] hover:text-blue-500 transition"><Eye className="w-3.5 h-3.5"/></button>
                        <button onClick={() => toast.success(`QR generated for ${b.batchId}`)} className="p-1 rounded hover:bg-green-50 text-[rgb(var(--c-muted))] hover:text-green-500 transition"><QrCode className="w-3.5 h-3.5"/></button>
                        {b.status==='active' && <button onClick={() => { setSelected(b); setRecallOpen(true); }} className="p-1 rounded hover:bg-red-50 text-[rgb(var(--c-muted))] hover:text-red-500 transition"><AlertTriangle className="w-3.5 h-3.5"/></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <EmptyState icon="📦" title="No batches" message="Register your first produce batch." action={() => setCreateOpen(true)} actionLabel="New Batch"/>}
          </div>
        </div>
      )}

      {tab === 'timeline' && (
        <div className="space-y-4">
          {batches.map(b => (
            <DataCard key={b._id} title={`Supply Chain — ${b.batchId}`} headerRight={<Badge color={STATUS_COLORS[b.status]||'gray'} size="sm">{b.product} · {b.status}</Badge>}>
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {b.events?.map((ev,i) => (
                  <div key={i} className="flex items-center gap-2 shrink-0">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/20 border-2 border-green-400 flex items-center justify-center text-lg">{EVENT_ICONS[ev.eventType]||'📋'}</div>
                      <p className="text-[9px] font-bold capitalize mt-0.5 w-20">{ev.eventType}</p>
                      <p className="text-[8px] text-[rgb(var(--c-muted))]">{ev.date}</p>
                      {ev.actor && <p className="text-[8px] text-blue-600 truncate w-20">{ev.actor}</p>}
                    </div>
                    {i < b.events.length-1 && <div className="w-8 h-0.5 bg-green-400 shrink-0"/>}
                  </div>
                ))}
              </div>
              <Button size="xs" className="mt-3" onClick={() => toast.success('Event logged!')} icon={<Plus className="w-3 h-3"/>}>Add Event</Button>
            </DataCard>
          ))}
        </div>
      )}

      {tab === 'qc' && (
        <div className="space-y-5">
          <DataCard title="Quality Parameters">
            <div className="overflow-x-auto rounded-xl border border-[rgb(var(--c-border))]">
              <table className="w-full text-xs">
                <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                  {['Batch','Product','Grade','Moisture','Certifications','Pesticide','Status'].map(h => <th key={h} className="px-3 py-2 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                </tr></thead>
                <tbody>
                  {batches.map(b => (
                    <tr key={b._id} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-3 py-3 font-mono text-[10px] text-blue-600">{b.batchId.slice(0,18)}...</td>
                      <td className="px-3 py-3 font-bold">{b.product}</td>
                      <td className="px-3 py-3"><Badge color="blue" size="xs">{b.qualityGrade||'—'}</Badge></td>
                      <td className="px-3 py-3">{b.moistureContent ? `${b.moistureContent}%` : '—'}</td>
                      <td className="px-3 py-3"><div className="flex flex-wrap gap-1">{b.certifications?.map(c => <Badge key={c} color="green" size="xs">{c}</Badge>)}</div></td>
                      <td className="px-3 py-3"><Badge color="green" size="xs">✅ Clean</Badge></td>
                      <td className="px-3 py-3"><Badge color={STATUS_COLORS[b.status]||'gray'} dot size="xs">{b.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
          <DataCard title="Quality Standards">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[{std:'SON Grading Standards',pass:true,detail:'Graded per Nigerian Standards Organisation criteria'},{std:'GAP Certification',pass:true,detail:'Good Agricultural Practice maintained'},{std:'Pesticide MRL Compliance',pass:true,detail:'All tested batches within Maximum Residue Limits'},{std:'HACCP Food Safety',pass:false,detail:'Plan under review — documentation update required'},{std:'ISO 22000:2018',pass:true,detail:'Food safety management system certified'},{std:'Organic Certification',pass:false,detail:'Application submitted — pending inspection'}].map(s => (
                <div key={s.std} className={`flex items-start gap-3 p-3.5 rounded-xl border ${s.pass?'border-green-200 bg-green-50 dark:bg-green-900/10':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                  <span className="text-lg">{s.pass?'✅':'⚠️'}</span>
                  <div><p className="font-extrabold text-xs">{s.std}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{s.detail}</p></div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'blockchain' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="Blockchain Traceability" message="Each batch is recorded as an immutable on-chain transaction. Consumers scan the QR code to verify origin and full supply chain history." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Verified',stats.verified,'purple'],['Pending',batches.length-stats.verified,'amber'],['Network','Ethereum','blue'],['Gas Used','0.012 ETH','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="Blockchain Transaction Log">
            <div className="space-y-3">
              {batches.map(b => (
                <div key={b._id} className={`p-4 rounded-2xl border ${b.blockchain?.verified?'border-purple-200 bg-purple-50/30 dark:bg-purple-900/10':'border-dashed border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div><p className="font-extrabold text-xs">{b.batchId}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{b.product} · {b.quantity} {b.unit} · {b.fieldName}</p></div>
                    <Badge color={b.blockchain?.verified?'purple':'gray'} dot size="xs">{b.blockchain?.verified?'Verified':'Pending'}</Badge>
                  </div>
                  {b.blockchain?.verified ? (
                    <div className="space-y-1 text-[10px]">
                      <p className="font-mono text-purple-600 break-all">TX: {b.blockchain.hash}</p>
                      <p className="text-[rgb(var(--c-muted))]">Network: {b.blockchain.network}</p>
                      <button onClick={() => toast.success('Opening blockchain explorer...')} className="text-purple-600 font-bold hover:underline">View on Explorer</button>
                    </div>
                  ) : (
                    <Button size="xs" onClick={() => recordOnChain(b._id)} icon={<Globe className="w-3 h-3"/>}>Record on Blockchain</Button>
                  )}
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Avg Batch Size','1,406 kg','blue'],['On-Time Delivery','94%','green'],['Rejection Rate','1.2%','amber'],['Avg Shelf Life','18 days','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Monthly Batch Volume">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[{month:'Jul',batches:4},{month:'Aug',batches:6},{month:'Sep',batches:5},{month:'Oct',batches:3}]}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip/><Bar dataKey="batches" name="Batches" fill="#22c55e" radius={[4,4,0,0]} barSize={24}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Certification Coverage">
              <div className="space-y-3 pt-2">
                {[['GAP Certified',100,'green'],['Pesticide-Free',67,'teal'],['ISO 22000',100,'blue'],['Organic',0,'gray']].map(([l,v,c]) => (
                  <div key={l}><div className="flex justify-between text-xs mb-1"><span className="text-[rgb(var(--c-muted))]">{l}</span><span className="font-bold">{v}%</span></div><ProgressBar value={v} max={100} color={c} height="h-2"/></div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* MODALS */}
      {/* RECALL SIMULATOR — v11 */}
      {tab === 'recall_sim' && (
        <div className="space-y-5">
          <AlertBanner type="warning" title="🚨 Product Recall Simulator" message="Simulate a product recall to test your traceability system. Practice identifies gaps before a real recall event. All simulations are logged but do NOT trigger actual customer notifications." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Avg Recall Speed','< 2 hours','green'],['Products Traceable','98.4%','teal'],['Last Drill','14 days ago','blue'],['Recall Readiness Score','84/100','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="⚙️ Recall Simulation Setup">
              <div className="space-y-4">
                <FormField label="Recall Trigger Scenario"><Select>
                  <option>Pesticide residue above MRL</option>
                  <option>Aflatoxin contamination detected</option>
                  <option>Incorrect labeling / allergen</option>
                  <option>Salmonella contamination</option>
                  <option>Packaging defect / foreign body</option>
                  <option>Drought stress / quality failure</option>
                </Select></FormField>
                <FormField label="Affected Batch(es)"><Select>
                  <option>BATCH-2411 — Rice (Field X, Oct 2023)</option>
                  <option>BATCH-2409 — Cabbage (Field Z, Sep 2023)</option>
                  <option>BATCH-2408 — Tomato (Field X, Sep 2023)</option>
                  <option>All batches — Oct 2023</option>
                </Select></FormField>
                <FormField label="Recall Depth"><Select>
                  <option>Farm only (internal)</option>
                  <option>Farm + Processor</option>
                  <option>Full supply chain to retailer</option>
                  <option>Consumer level (full public)</option>
                </Select></FormField>
                <Button fullWidth variant="danger" onClick={() => toast.success('🚨 Recall simulation initiated — tracking affected product flow')}>Run Recall Simulation</Button>
              </div>
            </DataCard>
            <DataCard title="📋 Last Simulation Results — Oct 10, 2023">
              <div className="space-y-3">
                <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl">
                  <p className="font-extrabold text-sm text-amber-700">Drill: Pesticide Residue — BATCH-2409 (Cabbage)</p>
                  <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                    <div><p className="text-[rgb(var(--c-muted))]">Time to identify</p><p className="font-bold">12 minutes</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Products identified</p><p className="font-bold">284 units</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Buyers notified</p><p className="font-bold">3 of 3 ✓</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Recovery %</p><p className="font-bold text-green-600">96.4%</p></div>
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    { step:'1. Trigger received', time:'T+0 min', status:'done', detail:'Contamination report received from processor' },
                    { step:'2. Batch identified', time:'T+4 min', status:'done', detail:'BATCH-2409 isolated in system' },
                    { step:'3. Buyer list generated', time:'T+8 min', status:'done', detail:'3 buyers: FoodMart, Fresh Foods, Grocery World' },
                    { step:'4. NAFDAC notified', time:'T+12 min', status:'done', detail:'Official recall notification sent' },
                    { step:'5. Product recovery', time:'T+6 hrs', status:'partial', detail:'274 of 284 units recovered (96.4%)' },
                    { step:'6. Root cause report', time:'T+24 hrs', status:'pending', detail:'Investigation ongoing' },
                  ].map(s => (
                    <div key={s.step} className="flex items-start gap-2">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[9px] ${s.status === 'done' ? 'bg-green-500 text-white' : s.status === 'partial' ? 'bg-amber-400 text-white' : 'bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>
                        {s.status === 'done' ? '✓' : s.status === 'partial' ? '~' : '○'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-[10px] font-bold">{s.step}</p>
                          <span className="text-[9px] text-[rgb(var(--c-muted))]">{s.time}</span>
                        </div>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* CONSUMER PORTAL — v11 */}
      {tab === 'consumer_portal' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📱 Consumer-Facing Traceability Portal" message="Consumers scan the QR code on your packaging to see the full story of their food — from soil to shelf. Builds trust and supports premium pricing." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['QR Scans (30 days)','2,840','green'],['Unique Consumers','1,420','teal'],['Avg Time on Page','2m 14s','blue'],['Trust Score','94/100','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 QR Scan Analytics — Last 30 Days">
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold">Most Scanned Products</p>
                  {[
                    { product:'Rice (5kg) — BATCH-2411', scans:842, origin:'Field X, Oct 2023', peak:'Wed 6pm' },
                    { product:'Cabbage — BATCH-2409', scans:624, origin:'Field Z, Sep 2023', peak:'Sat 11am' },
                    { product:'Tomato Mixed Box — BATCH-2408', scans:418, origin:'Field X, Sep 2023', peak:'Fri 9am' },
                    { product:'Chilli 250g — BATCH-2406', scans:284, origin:'Field K, Sep 2023', peak:'Mon 2pm' },
                  ].map(p => (
                    <div key={p.product} className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-bold truncate">{p.product}</p>
                        <Badge color="blue" size="xs">{p.scans} scans</Badge>
                      </div>
                      <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                        <span>📍 {p.origin}</span><span>⏰ Peak: {p.peak}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-[rgb(var(--c-border))]">
                  <p className="text-xs font-bold mb-2">Consumer Questions (14 this month)</p>
                  <div className="space-y-1.5">
                    {[
                      { q:'Is your rice pesticide-free?', count:6 },
                      { q:'How long from harvest to shelf?', count:4 },
                      { q:'Are your farms certified organic?', count:3 },
                      { q:'Where exactly is Field X?', count:1 },
                    ].map(q => (
                      <div key={q.q} className="flex justify-between text-[10px]">
                        <span className="text-[rgb(var(--c-muted))]">{q.q}</span>
                        <span className="font-bold">{q.count}×</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </DataCard>
            <DataCard title="📱 Consumer Journey Page Preview">
              <div className="border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-br from-green-600 to-emerald-800 p-4 text-white text-center">
                  <p className="text-xs font-bold uppercase opacity-80">Agrifuture Farm</p>
                  <p className="text-xl font-extrabold mt-1">Your Rice Bag's Journey</p>
                  <p className="text-xs opacity-70 mt-1">BATCH-2411 · Harvested Oct 14, 2023</p>
                  <div className="flex justify-center gap-2 mt-3">
                    {['🌱 Planted','💧 Irrigated','🔬 Tested','🌾 Harvested','📦 Packed'].map(s => (
                      <div key={s} className="text-center">
                        <p className="text-lg">{s.split(' ')[0]}</p>
                        <p className="text-[7px] opacity-70">{s.split(' ').slice(1).join(' ')}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-3 space-y-2 text-xs">
                  {[
                    { icon:'📍', label:'Farm Location', value:'Nasarawa State, Nigeria' },
                    { icon:'🌾', label:'Variety', value:'FARO 44 Long Grain' },
                    { icon:'🔬', label:'Lab Tested', value:'Oct 8, 2023 — All clear' },
                    { icon:'🌿', label:'Pesticides', value:'0 residues detected' },
                    { icon:'💧', label:'Water Source', value:'Borehole + drip irrigation' },
                    { icon:'🏆', label:'Certified by', value:'NAFDAC • GlobalG.A.P.' },
                  ].map(r => (
                    <div key={r.label} className="flex items-center gap-2">
                      <span>{r.icon}</span>
                      <span className="text-[rgb(var(--c-muted))]">{r.label}:</span>
                      <span className="font-bold">{r.value}</span>
                    </div>
                  ))}
                  <button className="w-full mt-2 bg-green-600 text-white text-xs font-bold py-2 rounded-xl">View Full Farm Story →</button>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* CERTIFICATIONS — v11 */}
      {tab === 'certifications' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Certifications','4 of 6','green'],['Next Renewal','28 days','amber'],['Audit Score','87/100','teal'],['Export Clearance','EU & UAE ready','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🏆 Certification Registry">
            <div className="space-y-3">
              {[
                { cert:'NAFDAC Farm Registration', body:'NAFDAC Nigeria', status:'active', expiry:'Mar 31, 2025', score:94, markets:'Nigeria (domestic)' },
                { cert:'GlobalG.A.P. IFA v6', body:'SGS Nigeria', status:'active', expiry:'Jun 30, 2024', score:88, markets:'EU, UK, UAE export' },
                { cert:'Rainforest Alliance', body:'Rainforest Alliance Int.', status:'active', expiry:'Sep 15, 2024', score:82, markets:'Premium retail, export' },
                { cert:'Organic (NOP/EU)', body:'ECOCERT West Africa', status:'in_progress', expiry:'Dec 2024 (target)', score:null, markets:'Organic markets, EU' },
                { cert:'ISO 22000 (Food Safety)', body:'Bureau Veritas', status:'expired', expiry:'Jan 15, 2023', score:76, markets:'Food processing' },
                { cert:'Fair Trade Certified', body:'Fairtrade Africa', status:'pending_audit', expiry:'TBD', score:null, markets:'UK/EU premium' },
              ].map(c => (
                <div key={c.cert} className={`flex items-start gap-4 p-4 rounded-2xl border ${c.status === 'active' ? 'border-green-200 bg-green-50/10' : c.status === 'expired' ? 'border-red-200 bg-red-50/10' : 'border-amber-200 bg-amber-50/10'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl shrink-0 ${c.status === 'active' ? 'bg-green-100' : c.status === 'expired' ? 'bg-red-100' : 'bg-amber-100'}`}>
                    {c.status === 'active' ? '🏆' : c.status === 'expired' ? '❌' : '⏳'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-extrabold text-sm">{c.cert}</p>
                      <Badge color={c.status === 'active' ? 'green' : c.status === 'expired' ? 'red' : 'amber'} size="xs">{c.status.replace('_',' ')}</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">Body: {c.body} · Expiry: {c.expiry}</p>
                    <p className="text-[10px] text-blue-600 mt-0.5">Markets: {c.markets}</p>
                    {c.score && <div className="flex items-center gap-2 mt-1"><span className="text-[9px] text-[rgb(var(--c-muted))]">Audit score:</span><ProgressBar value={c.score} max={100} color="green" height="h-1.5" className="w-24"/><span className="text-[9px] font-bold">{c.score}/100</span></div>}
                  </div>
                  {c.status === 'expired' && <Button size="xs" variant="danger" onClick={() => toast.success('Renewal initiated')}>Renew</Button>}
                  {c.status === 'in_progress' && <Button size="xs" variant="secondary" onClick={() => toast.success('Progress viewed')}>Progress</Button>}
                  {c.status === 'pending_audit' && <Button size="xs" onClick={() => toast.success('Audit scheduled')}>Schedule</Button>}
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}


      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Register New Batch" size="xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Product" required><Input value={form.product} onChange={e => setF('product',e.target.value)} placeholder="e.g. Rice"/></FormField>
            <FormField label="Variety"><Input value={form.variety} onChange={e => setF('variety',e.target.value)} placeholder="e.g. IR64 Parboiled"/></FormField>
            <FormField label="Quantity" required><Input type="number" value={form.quantity} onChange={e => setF('quantity',e.target.value)} min="0" step="0.1"/></FormField>
            <FormField label="Unit"><Select value={form.unit} onChange={e => setF('unit',e.target.value)}>{['kg','tonne','bag (50kg)','crate','bunch','litre'].map(u => <option key={u}>{u}</option>)}</Select></FormField>
            <FormField label="Source Field" required><Input value={form.fieldName} onChange={e => setF('fieldName',e.target.value)} placeholder="e.g. Field X"/></FormField>
            <FormField label="Quality Grade"><Select value={form.qualityGrade} onChange={e => setF('qualityGrade',e.target.value)}>{['A','B','C','Premium','Export'].map(g => <option key={g} value={g}>Grade {g}</option>)}</Select></FormField>
            <FormField label="Harvest Date" required><Input type="date" value={form.harvestDate} onChange={e => setF('harvestDate',e.target.value)}/></FormField>
            <FormField label="Processing Date"><Input type="date" value={form.processingDate} onChange={e => setF('processingDate',e.target.value)}/></FormField>
            <FormField label="Moisture Content (%)"><Input type="number" value={form.moistureContent} onChange={e => setF('moistureContent',e.target.value)} min="0" max="100" step="0.1" suffix="%"/></FormField>
            <FormField label="Grade Label"><Input value={form.grade} onChange={e => setF('grade',e.target.value)} placeholder="e.g. Grade A"/></FormField>
          </div>
          <FormField label="Notes"><Textarea value={form.notes} onChange={e => setF('notes',e.target.value)} rows={2}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving} icon={<Package className="w-4 h-4"/>}>Register Batch</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={qrOpen} onClose={() => { setQrOpen(false); setScanResult(null); setScanValue(''); }} title="Scan / Lookup Batch" size="md">
        <div className="space-y-4">
          <div className="bg-[rgb(var(--c-bg))] rounded-xl p-6 flex flex-col items-center border-2 border-dashed border-[rgb(var(--c-border))]">
            <QrCode className="w-16 h-16 text-[rgb(var(--c-muted))] mb-3"/>
            <p className="text-xs text-[rgb(var(--c-muted))] text-center">Point camera at QR code or enter batch ID below</p>
          </div>
          <FormField label="Batch ID">
            <div className="flex gap-2">
              <Input value={scanValue} onChange={e => setScanValue(e.target.value)} placeholder="BATCH-XXXXX-XXXXXX" className="flex-1"/>
              <Button onClick={handleScan} icon={<Search className="w-4 h-4"/>}>Lookup</Button>
            </div>
          </FormField>
          {scanResult && (
            <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-2xl">
              <p className="font-extrabold text-sm text-green-700 mb-2">Batch Found</p>
              <div className="text-xs space-y-1">
                <p><strong>Product:</strong> {scanResult.product} — {scanResult.variety}</p>
                <p><strong>Qty:</strong> {scanResult.quantity} {scanResult.unit} · <strong>Field:</strong> {scanResult.fieldName}</p>
                <p><strong>Harvested:</strong> {scanResult.harvestDate}</p>
                {scanResult.blockchain?.verified && <p className="text-purple-600 font-bold">Blockchain Verified</p>}
              </div>
              <Button size="xs" className="mt-3" onClick={() => { setQrOpen(false); setSelected(scanResult); setDetailOpen(true); }}>View Full Record</Button>
            </div>
          )}
        </div>
      </Modal>

      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.batchId} subtitle={`${selected?.product} — ${selected?.variety}`} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status]||'gray'} dot size="sm">{selected.status}</Badge>
              <Badge color="blue" size="sm">Grade {selected.qualityGrade}</Badge>
              {selected.blockchain?.verified && <Badge color="purple" size="sm">Blockchain Verified</Badge>}
              {selected.certifications?.map(c => <Badge key={c} color="green" size="sm">{c}</Badge>)}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[['Quantity',`${selected.quantity} ${selected.unit}`,'blue'],['Field',selected.fieldName,'green'],['Harvested',selected.harvestDate,'amber'],['Moisture',selected.moistureContent ? `${selected.moistureContent}%` : 'N/A','teal']].map(([l,v,c]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p>
                  <p className={`text-sm font-extrabold text-${c}-600`}>{v}</p>
                </div>
              ))}
            </div>
            <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase">Supply Chain Journey</p>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {selected.events?.map((ev,i) => (
                <div key={i} className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-9 h-9 rounded-full bg-green-100 dark:bg-green-900/20 border-2 border-green-400 flex items-center justify-center text-base">{EVENT_ICONS[ev.eventType]}</div>
                    <p className="text-[9px] font-bold capitalize mt-0.5 w-16">{ev.eventType}</p>
                    <p className="text-[8px] text-[rgb(var(--c-muted))]">{ev.date}</p>
                  </div>
                  {i < selected.events.length-1 && <div className="w-6 h-0.5 bg-green-400 shrink-0"/>}
                </div>
              ))}
            </div>
            {selected.buyer && (
              <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1">BUYER</p>
                <p className="text-sm font-bold">{selected.buyer}</p>
                {selected.saleDate && <p className="text-xs text-[rgb(var(--c-muted))]">Sold: {selected.saleDate} · ${selected.salePrice?.toLocaleString()}</p>}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={recallOpen} onClose={() => setRecallOpen(false)} onConfirm={handleRecall} title="Issue Product Recall" message={`Recall batch ${selected?.batchId}? This notifies all stakeholders and cannot be undone.`} confirmLabel="Issue Recall" variant="danger"/>
      {tab === 'qr_passport' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📱 Digital Product Passport & QR Traceability" message="Every batch gets a unique QR code linking consumers and buyers to full farm-to-fork traceability data." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['QR Passports Generated','148 batches','green'],['Consumer Scans (30d)','284 scans','teal'],['Avg Scan-to-Farm Time','2.8s','blue'],['Buyer Verifications','18 official','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📱 Live QR Passport — BATCH-2411">
              <div className="flex gap-6 items-start">
                {/* QR Code simulation */}
                <div className="w-28 h-28 border-2 border-[rgb(var(--c-border))] rounded-xl flex-shrink-0 grid grid-cols-7 gap-0.5 p-2 bg-white">
                  {Array.from({length:49},(_,i) => (
                    <div key={i} className={`rounded-[1px] ${[0,1,2,3,4,5,6,7,13,14,20,21,27,28,34,35,41,42,43,44,45,46,47,48,8,15,22,29,36,10,17,24,31,38,11,12,18,25,32,39,19,26,33].includes(i)?'bg-black':'bg-white'}`}/>
                  ))}
                </div>
                <div className="flex-1 space-y-2 text-xs">
                  <div><p className="font-extrabold text-base">BATCH-2411</p><p className="text-[rgb(var(--c-muted))]">Rice FARO 44 — 50kg Premium Grade A</p></div>
                  {[
                    ['🌾 Farm','Agrifuture Farm, Nasarawa State'],
                    ['📍 Field','Field X, GPS: 8.4876°N, 7.5424°E'],
                    ['👤 Farmer','Registered Farmer — GlobalG.A.P. #GGN-4049816000044'],
                    ['📅 Harvest','October 15, 2023'],
                    ['🔬 Lab Tested','NAFDAC MRL compliance — PASSED'],
                    ['🏭 Milling','Chukwudi Rice Mill, Abuja — Oct 17'],
                    ['✅ Certified','GlobalG.A.P. IFA v6 · NAFDAC FR/2023/0842'],
                  ].map(([k,v]) => (
                    <div key={k} className="flex gap-2"><span className="shrink-0">{k}</span><span className="text-[rgb(var(--c-muted))]">{v}</span></div>
                  ))}
                  <button onClick={() => toast.success('QR code downloaded')} className="mt-2 text-[9px] font-bold text-green-600 hover:underline">Download QR · Print Label → Share Link</button>
                </div>
              </div>
            </DataCard>
            <DataCard title="📊 Consumer Scan Analytics (BATCH-2411)">
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[['Total Scans','42'],['Unique Locations','8 cities'],['Avg Time on Page','34s']].map(([k,v]) => (
                    <div key={k} className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <p className="text-2xl font-black">{v}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{k}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-1.5">
                  <p className="text-[9px] font-bold uppercase text-[rgb(var(--c-muted))]">Scans by Location</p>
                  {[['Abuja FCT',18,43],['Lagos',8,19],['Kaduna',6,14],['Kano',4,10],['Others',6,14]].map(([loc,n,pct]) => (
                    <div key={loc}>
                      <div className="flex justify-between text-[10px]"><span>{loc}</span><span className="font-bold">{n} scans ({pct}%)</span></div>
                      <ProgressBar value={pct} max={100} color="blue" height="h-1"/>
                    </div>
                  ))}
                </div>
                <div className="p-2.5 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl text-[9px]">
                  <p className="font-bold text-blue-700">Consumer Sentiment (from optional form):</p>
                  <p className="text-[rgb(var(--c-muted))] mt-1">28 of 42 scans completed feedback form. Rating: ⭐ 4.6/5 avg. Top comment: "Love knowing exactly where my food comes from."</p>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'export_compliance' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌍 Export Compliance & Documentation" message="Manage all phytosanitary certificates, export documentation, and international compliance requirements for each shipment." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Export Shipments','2','green'],['Docs Pending','3 certificates','amber'],['Markets Active','UK, UAE (in progress)','teal'],['Rejection Rate','0% (all-time)','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Export Shipment Documentation Tracker">
            <div className="space-y-4">
              {[
                {
                  shipment:'SHP-2023-004',desc:'Dried Chilli Grade A — 400kg to SpiceWorld UK',
                  origin:'Agrifuture Farm → APC Logistics Abuja → Heathrow',
                  vessel:'Air cargo — Oct 28, 2023',
                  value:'$11,200 (400kg × $28/kg)',
                  docs:[
                    {name:'NAFDAC Export Permit',status:'obtained',ref:'NAFDAC/EP/2023/1842',expiry:'Dec 2023'},
                    {name:'Phytosanitary Certificate (FEPSAN)',status:'obtained',ref:'FEPSAN/PC/2023/0428',expiry:'Oct 28 (validity 30d)'},
                    {name:'Certificate of Origin (NEPC)',status:'obtained',ref:'NEPC/CO/2023/0284',expiry:'Oct 2024'},
                    {name:'Commercial Invoice',status:'obtained',ref:'INV-2023-SHP004',expiry:'—'},
                    {name:'Packing List',status:'obtained',ref:'PKG-2023-SHP004',expiry:'—'},
                    {name:'MRL Lab Test Certificate',status:'obtained',ref:'NAFDAC-LAB-2023-0842',expiry:'Oct 2023'},
                    {name:'Airway Bill',status:'pending',ref:'Awaiting booking',expiry:'—'},
                  ]
                },
                {
                  shipment:'SHP-2023-005 (In Preparation)',desc:'Chilli + Rice mixed container — UAE trial shipment',
                  origin:'Agrifuture Farm → Lagos Port → Jebel Ali',
                  vessel:'Sea cargo — Target Nov 15, 2023',
                  value:'~$8,400 (200kg chilli + 50 bags rice)',
                  docs:[
                    {name:'UAE Import Permit (MOIFW)',status:'pending',ref:'Application submitted Oct 12',expiry:'—'},
                    {name:'NAFDAC Export Permit',status:'pending',ref:'Application Oct 14',expiry:'—'},
                    {name:'Halal Certificate (NAFDAC)',status:'obtained',ref:'NAFDAC/HC/2023/0284',expiry:'Dec 2024'},
                    {name:'Phytosanitary Certificate',status:'not_started',ref:'—',expiry:'—'},
                    {name:'Certificate of Origin',status:'obtained',ref:'NEPC/CO/2023/0286',expiry:'Oct 2024'},
                  ]
                },
              ].map(shp => (
                <div key={shp.shipment} className="border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                    <p className="font-extrabold text-sm">{shp.shipment}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{shp.desc}</p>
                    <div className="flex gap-3 mt-1 text-[9px]">
                      <span>📦 {shp.origin}</span>
                      <span>✈️ {shp.vessel}</span>
                      <span className="font-bold text-green-600">{shp.value}</span>
                    </div>
                  </div>
                  <div className="p-3 grid grid-cols-1 gap-1.5">
                    {shp.docs.map(d => (
                      <div key={d.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${d.status==='obtained'?'bg-green-500':d.status==='pending'?'bg-amber-400 animate-pulse':'bg-gray-300'}`}/>
                          <span className="font-semibold">{d.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] text-[rgb(var(--c-muted))]">{d.ref}</span>
                          <Badge color={d.status==='obtained'?'green':d.status==='pending'?'amber':'gray'} size="xs">{d.status.replace('_',' ')}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'blockchain_trace' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⛓️ Blockchain Traceability Ledger" message="Every farm event is hashed and anchored to a public blockchain, creating an immutable audit trail that buyers and regulators can independently verify." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Blockchain Records','2,840','green'],['Last Anchor','2 min ago','teal'],['Chain','Polygon (MATIC)','blue'],['Verification Cost','$0.004/record','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="⛓️ Recent Blockchain Transactions">
            <div className="space-y-2">
              {[
                {event:'Harvest batch BATCH-2411 recorded',hash:'0x4f8a...92bc',block:28482940,time:'Oct 14 14:22',type:'harvest',status:'confirmed',gasUsed:'21,000'},
                {event:'Spray application — Tricyclazole Field X',hash:'0x8c2d...44ef',block:28479120,time:'Oct 8 09:15',type:'treatment',status:'confirmed',gasUsed:'21,000'},
                {event:'Soil test results anchored — Field X',hash:'0x1a7f...88cd',block:28465840,time:'Oct 1 11:40',type:'lab_result',status:'confirmed',gasUsed:'21,000'},
                {event:'GlobalG.A.P. certificate hash recorded',hash:'0x6b3e...15fa',block:28441260,time:'Sep 28 16:05',type:'certification',status:'confirmed',gasUsed:'21,000'},
                {event:'FoodMart delivery verified — INV-2023-038',hash:'0x9d5c...73ab',block:28412840,time:'Sep 22 08:30',type:'delivery',status:'confirmed',gasUsed:'21,000'},
              ].map(tx => (
                <div key={tx.hash} className="flex items-center gap-3 p-3 rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 ${tx.type==='harvest'?'bg-green-100':'tx.type==="treatment"?bg-amber-100':'bg-blue-100'}`}>
                    {tx.type==='harvest'?'🌾':tx.type==='treatment'?'💊':tx.type==='lab_result'?'🧪':tx.type==='certification'?'✅':'📦'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-xs truncate">{tx.event}</p>
                    <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                      <code className="font-mono">{tx.hash}</code>
                      <span>Block #{tx.block.toLocaleString()}</span>
                      <span>Gas: {tx.gasUsed}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge color="green" size="xs">{tx.status}</Badge>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">{tx.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl text-xs">
              <p className="font-bold text-blue-700 mb-1">🔗 Public Verification</p>
              <p className="text-[rgb(var(--c-muted))]">Any buyer, retailer or regulator can independently verify this farm's records at: <code className="font-mono bg-white dark:bg-black/20 px-1 rounded">trace.agrifuture.ng/farm/AFN-00042</code></p>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'consumer_qr' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📱 Consumer QR Code Portal" message="Every product batch gets a QR code. Consumers scan to see the full farm story — from soil test to harvest, farmer profile, and certifications." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="📱 QR Code Generator" className="lg:col-span-1">
              <div className="space-y-3">
                <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl border-2 border-dashed border-[rgb(var(--c-border))] flex flex-col items-center gap-2">
                  <div className="w-28 h-28 bg-[rgb(var(--c-bg))] rounded-xl border-2 border-[rgb(var(--c-border))] flex items-center justify-center">
                    <div className="grid grid-cols-5 gap-0.5">
                      {Array.from({length:25},(_,i)=><div key={i} className={`w-3 h-3 rounded-sm ${[0,1,3,5,8,10,12,14,16,18,20,22,24].includes(i)?'bg-gray-900 dark:bg-white':'bg-transparent'}`}/>)}
                    </div>
                  </div>
                  <code className="text-[9px] font-mono text-[rgb(var(--c-muted))]">BATCH-2411 · Rice</code>
                </div>
                <div className="space-y-2 text-xs">
                  {[['Batch','BATCH-2411'],['Product','White Rice FARO 44'],['Field','Field X — Nasarawa'],['Harvest','Oct 14, 2023'],['Certifications','GlobalG.A.P., NAFDAC']].map(([k,v]) => (
                    <div key={k} className="flex justify-between py-1 border-b border-[rgb(var(--c-border))]">
                      <span className="text-[rgb(var(--c-muted))]">{k}</span>
                      <span className="font-bold">{v}</span>
                    </div>
                  ))}
                </div>
                <Button className="w-full" size="sm" onClick={() => toast.success('QR code downloaded')}>Download QR Code</Button>
                <Button className="w-full" size="sm" variant="secondary" onClick={() => toast.success('QR codes generated for all 5 batches')}>Batch Generate All Products</Button>
              </div>
            </DataCard>
            <DataCard title="📊 Consumer Scan Analytics" className="lg:col-span-2">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                {[['Total Scans (30d)','1,284','green'],['Unique Consumers','892','teal'],['Avg Dwell Time','2.4 min','blue'],['NPS Score','72','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-bold text-xs mb-2">🌍 Scans by Country</p>
                  {[['Nigeria','948 (73%)','green'],['United Kingdom','224 (17%)','blue'],['UAE','62 (5%)','teal'],['Other','50 (4%)','gray']].map(([c,v,col]) => (
                    <div key={c} className="flex items-center justify-between text-xs mb-1.5">
                      <span>{c}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-[rgb(var(--c-border))] rounded-full h-1.5">
                          <div className={`h-full bg-${col}-500 rounded-full`} style={{width:v.match(/\((\d+)/)?.[1]+'%'}}/>
                        </div>
                        <span className="font-bold">{v}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="font-bold text-xs mb-2">💬 Consumer Feedback</p>
                  <div className="space-y-2">
                    {[
                      {msg:'"Impressed to see full farm history. Will buy again."',stars:5},
                      {msg:'"Good to know it's certified GlobalG.A.P."',stars:5},
                      {msg:'"Loved the farmer story and soil data!"',stars:4},
                      {msg:'"QR scan was easy, very transparent."',stars:5},
                    ].map((fb,i) => (
                      <div key={i} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl border text-[9px]">
                        <div className="text-amber-400 text-xs mb-0.5">{'★'.repeat(fb.stars)}</div>
                        <p className="italic text-[rgb(var(--c-muted))]">{fb.msg}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

    </div>
  );
}
