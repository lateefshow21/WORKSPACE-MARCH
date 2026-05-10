import { useState } from 'react';
import { Plus, FileText, BarChart2, CheckCircle, Clock, AlertTriangle, Download, Filter } from 'lucide-react';
import { StatCard, Badge, Button, DataCard, Modal, FormField, Input, Select, Textarea, Tabs, AlertBanner, ProgressBar, LiveBadge, KPICard, DataTable } from '../components/ui/index.jsx';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Area, AreaChart, ComposedChart } from 'recharts';

const STATUS_COLORS = { draft:'gray', pending_signature:'amber', active:'green', partially_fulfilled:'blue', fulfilled:'teal', expired:'red', cancelled:'gray', disputed:'red' };

const mockContracts = [
  { _id:'1', contractNumber:'CNT-2023-041', title:'Cattle Offtake Agreement — Q4 2023', type:'offtake', counterpartyName:'Abuja Meat Company Ltd', totalValue:580000, currency:'NGN', startDate:'Oct 1, 2023', endDate:'Dec 31, 2023', status:'active', lines:[{commodity:'Cattle',quantity:4,unit:'head/month',pricePerUnit:145000}], milestones:[{title:'Oct delivery (4 cattle)',dueDate:'Oct 18',status:'in_progress'},{title:'Nov delivery (4 cattle)',dueDate:'Nov 18',status:'pending'},{title:'Dec delivery (4 cattle)',dueDate:'Dec 18',status:'pending'}] },
  { _id:'2', contractNumber:'CNT-2023-038', title:'GlobalG.A.P. Annual Certification', type:'service', counterpartyName:'SGS Nigeria Ltd', totalValue:480000, currency:'NGN', startDate:'Jun 1, 2023', endDate:'May 31, 2024', status:'active', lines:[{commodity:'Certification audit',quantity:1,unit:'annual',pricePerUnit:480000}], milestones:[{title:'Initial audit',dueDate:'Jul 2023',status:'done'},{title:'Mid-year review',dueDate:'Dec 2023',status:'pending'},{title:'Annual renewal',dueDate:'Jun 2024',status:'pending'}] },
  { _id:'3', contractNumber:'CNT-2023-035', title:'Goat Supply — FoodMart Superstores', type:'forward_sale', counterpartyName:'FoodMart Superstores PLC', totalValue:912000, currency:'NGN', startDate:'Sep 1, 2023', endDate:'Nov 30, 2023', status:'active', lines:[{commodity:'Dressed goat',quantity:8,unit:'head/month',pricePerUnit:38000}], milestones:[{title:'Sep delivery (8 goats)',dueDate:'Sep 25, 2023',status:'done'},{title:'Oct delivery (8 goats)',dueDate:'Oct 25, 2023',status:'pending'}] },
  { _id:'4', contractNumber:'CNT-2023-029', title:'Input Supply — AgroMart Nigeria (Fertilizer)', type:'input_supply', counterpartyName:'AgroMart Nigeria Ltd', totalValue:1248000, currency:'NGN', startDate:'Jan 1, 2023', endDate:'Dec 31, 2023', status:'active', lines:[{commodity:'NPK 20:10:10',quantity:120,unit:'bags',pricePerUnit:8000},{commodity:'Urea 46%',quantity:48,unit:'bags',pricePerUnit:7500}], milestones:[] },
  { _id:'5', contractNumber:'CNT-2023-018', title:'BOA Agricultural Loan', type:'purchase', counterpartyName:'Bank of Agriculture Nigeria', totalValue:5000000, currency:'NGN', startDate:'Mar 1, 2023', endDate:'Feb 28, 2026', status:'active', lines:[{commodity:'Agricultural loan',quantity:1,unit:'loan',pricePerUnit:5000000}], milestones:[{title:'Month 1–12 repayments',dueDate:'Monthly',status:'in_progress'},{title:'Year-end reconciliation',dueDate:'Dec 2023',status:'pending'}] },
  { _id:'6', contractNumber:'CNT-2022-084', title:'Old Irrigation Supply Contract', type:'service', counterpartyName:'IrriTech Systems Ltd', totalValue:240000, currency:'NGN', startDate:'Jan 1, 2022', endDate:'Dec 31, 2022', status:'fulfilled', lines:[], milestones:[] },
];

const CONTRACT_ANALYTICS = {
  totalValue: 8580000,
  avgDuration: 94,
  fulfillmentRate: 96.8,
  paymentOnTime: 92.4,
  byType: [
    {type:'Offtake',count:3,value:1740000},{type:'Forward Sale',count:2,value:912000},
    {type:'Input Supply',count:2,value:2496000},{type:'Loan',count:1,value:5000000},{type:'Service',count:2,value:720000},
  ],
  monthlyValue: [
    {m:'May',v:280000},{m:'Jun',v:320000},{m:'Jul',v:480000},{m:'Aug',v:640000},{m:'Sep',v:720000},{m:'Oct',v:840000},
  ]
};

export default function ContractsPage() {
  const [contracts] = useState(mockContracts);
  const [tab, setTab] = useState('active');
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = contracts.filter(c => tab === 'all' ? true : tab === 'active' ? c.status === 'active' : tab === 'fulfilled' ? ['fulfilled','expired'].includes(c.status) : c.status === 'draft' || c.status === 'pending_signature');

  const totalActive = contracts.filter(c => c.status === 'active').reduce((s, c) => s + c.totalValue, 0);
  const expiring = contracts.filter(c => c.status === 'active' && c.endDate?.includes('Dec 2023'));

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">📋 Contract Management</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Offtake agreements, supplier contracts, loans, service agreements — all in one place</p>
        </div>
        <div className="flex items-center gap-2">
          <LiveBadge label="v12 Horizon" color="green"/>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={() => setCreateOpen(true)}>New Contract</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['Active Contracts', contracts.filter(c=>c.status==='active').length.toString(), 'green'],
          ['Total Contract Value', '₦'+totalActive.toLocaleString(), 'blue'],
          ['Expiring Soon', expiring.length+' (this quarter)', 'amber'],
          ['Fulfilled', contracts.filter(c=>c.status==='fulfilled').length.toString(), 'teal'],
        ].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
      </div>

      <Tabs tabs={[
        {value:'active',label:'✅ Active',count:contracts.filter(c=>c.status==='active').length},
        {value:'pending',label:'⏳ Pending Signature'},
        {value:'fulfilled',label:'📁 Fulfilled/Expired'},
        {value:'all',label:'All Contracts'},{value:'analytics',label:'📊 Analytics'},{value:'templates',label:'📝 Templates'},{value:'negotiations',label:'🤝 Negotiations'},
      ]} active={tab} onChange={setTab} variant="underline"/>

      <div className="space-y-3">
        {filtered.map(contract => (
          <div key={contract._id} onClick={() => { setSelected(contract); setDetailOpen(true); }}
            className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 cursor-pointer hover:shadow-md hover:border-green-200 transition group">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <code className="text-[10px] font-mono text-[rgb(var(--c-muted))]">{contract.contractNumber}</code>
                  <Badge color={STATUS_COLORS[contract.status] || 'gray'} dot size="xs">{contract.status.replace(/_/g,' ')}</Badge>
                  <Badge color="blue" size="xs">{contract.type.replace(/_/g,' ')}</Badge>
                </div>
                <p className="font-extrabold text-sm group-hover:text-green-600 transition">{contract.title}</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">👤 {contract.counterpartyName}</p>
              </div>
              <div className="text-right ml-4 shrink-0">
                <p className="text-lg font-black text-green-600">₦{contract.totalValue.toLocaleString()}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{contract.startDate} – {contract.endDate}</p>
              </div>
            </div>
            {contract.milestones?.length > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[9px] text-[rgb(var(--c-muted))]">Milestones:</span>
                {contract.milestones.slice(0, 3).map((m, i) => (
                  <Badge key={i} color={m.status === 'done' ? 'green' : m.status === 'in_progress' ? 'blue' : 'gray'} size="xs">{m.title.slice(0,20)}{m.title.length > 20 ? '…' : ''}</Badge>
                ))}
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-[rgb(var(--c-muted))]">
            <p className="text-4xl">📋</p>
            <p className="mt-2 font-bold">No contracts in this category</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.title} subtitle={selected?.contractNumber} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Type', selected.type.replace(/_/g,' ')],
                ['Counterparty', selected.counterpartyName],
                ['Total Value', '₦'+selected.totalValue.toLocaleString()],
                ['Status', selected.status.replace(/_/g,' ')],
                ['Start', selected.startDate],
                ['End', selected.endDate],
              ].map(([k,v]) => (
                <div key={k} className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">{k}</p>
                  <p className="font-bold text-xs">{v}</p>
                </div>
              ))}
            </div>
            {selected.lines?.length > 0 && (
              <div>
                <p className="font-extrabold text-xs mb-2">Contract Lines</p>
                <div className="space-y-2">
                  {selected.lines.map((l, i) => (
                    <div key={i} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl text-xs">
                      <span className="flex-1">{l.commodity}</span>
                      <span>{l.quantity} {l.unit}</span>
                      <span className="font-bold text-green-600">₦{l.pricePerUnit?.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {selected.milestones?.length > 0 && (
              <div>
                <p className="font-extrabold text-xs mb-2">Milestones</p>
                <div className="space-y-1.5">
                  {selected.milestones.map((m, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] shrink-0 ${m.status === 'done' ? 'bg-green-500 text-white' : m.status === 'in_progress' ? 'bg-blue-500 text-white' : 'bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>{m.status === 'done' ? '✓' : '○'}</div>
                      <span className="flex-1">{m.title}</span>
                      <Badge color={m.status === 'done' ? 'green' : m.status === 'in_progress' ? 'blue' : 'gray'} size="xs">{m.status}</Badge>
                      <span className="text-[rgb(var(--c-muted))]">{m.dueDate}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={() => {}} icon={<Download className="w-3 h-3"/>}>Download PDF</Button>
              <Button size="sm" variant="secondary" onClick={() => setDetailOpen(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="New Contract" size="xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Contract Title" required><Input placeholder="e.g. Cattle Offtake Agreement Q4 2023"/></FormField>
            <FormField label="Contract Type"><Select><option>offtake</option><option>forward_sale</option><option>input_supply</option><option>service</option><option>purchase</option><option>carbon_credit</option><option>lease</option></Select></FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Counterparty Name" required><Input placeholder="Company or person name"/></FormField>
            <FormField label="Total Value (₦)"><Input type="number" placeholder="0.00"/></FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start Date"><Input type="date"/></FormField>
            <FormField label="End Date"><Input type="date"/></FormField>
          </div>
          <FormField label="Payment Terms"><Textarea rows={2} placeholder="e.g. Net 30 days from delivery. Payment via bank transfer."/></FormField>
          <FormField label="Delivery Terms"><Textarea rows={2} placeholder="e.g. FOB farm gate. Buyer arranges transport."/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button icon={<Plus className="w-4 h-4"/>} onClick={() => setCreateOpen(false)}>Create Contract</Button>
          </div>
        </div>
      </Modal>
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPICard title="Total Contract Portfolio" value="₦8.58M" trend="up" trendValue="+18%" color="green" icon="📋" subtitle="10 active contracts"/>
            <KPICard title="Fulfillment Rate" value="96.8%" trend="up" trendValue="+2.1%" color="teal" icon="✅" subtitle="Deliveries on schedule"/>
            <KPICard title="On-Time Payment" value="92.4%" trend="up" trendValue="+4.8%" color="blue" icon="💰" subtitle="From buyers"/>
            <KPICard title="Avg Contract Duration" value="94" unit=" days" color="amber" icon="📅" subtitle="Medium-term focus"/>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Contract Value by Type">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={CONTRACT_ANALYTICS.byType} layout="vertical">
                  <XAxis type="number" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>'₦'+Math.round(v/1000)+'K'}/>
                  <YAxis type="category" dataKey="type" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} width={70}/>
                  <Tooltip formatter={v=>'₦'+v.toLocaleString()}/>
                  <Bar dataKey="value" fill="#22c55e" radius={[0,4,4,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="📈 Monthly Contract Value Trend">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={CONTRACT_ANALYTICS.monthlyValue}>
                  <XAxis dataKey="m" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>'₦'+Math.round(v/1000)+'K'}/>
                  <Tooltip formatter={v=>'₦'+v.toLocaleString()}/>
                  <defs><linearGradient id="ctrGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
                  <Area type="monotone" dataKey="v" name="Value (₦)" stroke="#22c55e" fill="url(#ctrGrad)" strokeWidth={2.5}/>
                </LineChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
          <DataCard title="📋 Contract Performance Scorecard">
            <DataTable
              columns={[
                {key:'contract',label:'Contract'},
                {key:'counterparty',label:'Counterparty'},
                {key:'value',label:'Value',render:v=><span className="font-mono font-bold">₦{v?.toLocaleString()}</span>},
                {key:'deliveries',label:'Deliveries',render:v=><span>{v?.done}/{v?.total}</span>},
                {key:'payments',label:'Payment',render:v=><Badge color={v>95?'green':v>80?'amber':'red'} size="xs">{v}% on time</Badge>},
                {key:'relationship',label:'Relationship',render:v=><div className="flex items-center gap-1"><span className="text-amber-400">{'★'.repeat(Math.round(v))}</span><span className="text-[9px]">{v}</span></div>},
                {key:'renew',label:'Renewal',render:v=><Badge color={v==='recommended'?'green':v==='neutral'?'amber':'red'} size="xs">{v}</Badge>},
              ]}
              rows={[
                {contract:'CNT-2023-041',counterparty:'Abuja Meat Co.',value:580000,deliveries:{done:1,total:3},payments:100,relationship:4.8,renew:'recommended'},
                {contract:'CNT-2023-035',counterparty:'FoodMart PLC',value:912000,deliveries:{done:1,total:3},payments:100,relationship:4.9,renew:'recommended'},
                {contract:'CNT-2023-038',counterparty:'SGS Nigeria',value:480000,deliveries:{done:1,total:3},payments:100,relationship:4.6,renew:'recommended'},
                {contract:'CNT-2023-029',counterparty:'AgroMart Nigeria',value:1248000,deliveries:{done:6,total:12},payments:84,relationship:4.2,renew:'neutral'},
                {contract:'CNT-2023-018',counterparty:'BOA Nigeria',value:5000000,deliveries:{done:8,total:36},payments:100,relationship:4.4,renew:'recommended'},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'templates' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📝 Contract Templates Library" message="Pre-approved legally reviewed contract templates for Nigerian agricultural transactions. All templates include standard ACIA boilerplate clauses." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              {name:'Crop Offtake Agreement — Standard', type:'Offtake', jurisdiction:'Nigeria', last_update:'Sep 2023', clauses:22, uses:8, premium:false, desc:'For selling fixed volumes of produce to processors, retailers, or exporters at agreed prices.'},
              {name:'Forward Sale Contract — Commodity', type:'Forward Sale', jurisdiction:'Nigeria', last_update:'Sep 2023', clauses:18, uses:5, premium:false, desc:'Lock in future crop sale price before harvest. Includes delivery terms and quality specifications.'},
              {name:'Input Supply Agreement', type:'Supply', jurisdiction:'Nigeria', last_update:'Aug 2023', clauses:16, uses:12, premium:false, desc:'For fertilizer, seed, and chemical supply with delivery schedules and payment terms.'},
              {name:'Livestock Offtake Agreement', type:'Offtake', jurisdiction:'Nigeria', last_update:'Jul 2023', clauses:20, uses:3, premium:false, desc:'For selling cattle, goats, or poultry with veterinary health requirements and weight specifications.'},
              {name:'Carbon Credit Purchase Agreement', type:'Carbon', jurisdiction:'International', last_update:'Oct 2023', clauses:28, uses:2, premium:true, desc:'ISDA-aligned template for voluntary carbon market transactions per Verra/Gold Standard requirements.'},
              {name:'Agricultural Land Lease', type:'Lease', jurisdiction:'Nigeria', last_update:'Jun 2023', clauses:32, uses:1, premium:true, desc:'Long-term farmland lease with improvement rights, subletting restrictions, and dispute resolution.'},
              {name:'Out-Grower Scheme Agreement', type:'Production', jurisdiction:'Nigeria', last_update:'Aug 2023', clauses:24, uses:0, premium:false, desc:'For smallholder farmers supplying to your farm. Includes input support, buyback guarantee, training obligations.'},
              {name:'Export Sales Contract (CIF)', type:'Export', jurisdiction:'International', last_update:'Sep 2023', clauses:30, uses:1, premium:true, desc:'International sale with CIF Incoterms. Includes letters of credit, phytosanitary requirements, quality certificates.'},
            ].map(tmpl => (
              <div key={tmpl.name} className="flex items-start gap-4 p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition group">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-xl shrink-0 border border-blue-100">📄</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-extrabold text-xs group-hover:text-green-600 transition">{tmpl.name}</p>
                    {tmpl.premium && <Badge color="purple" size="xs">⭐ Premium</Badge>}
                  </div>
                  <div className="flex gap-1.5 flex-wrap mb-1.5">
                    <Badge color="blue" size="xs">{tmpl.type}</Badge>
                    <Badge color="gray" size="xs">{tmpl.jurisdiction}</Badge>
                    <Badge color="teal" size="xs">{tmpl.clauses} clauses</Badge>
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">Used {tmpl.uses}x</span>
                  </div>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">{tmpl.desc}</p>
                  <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition">
                    <button onClick={() => toast.success(`Opening template: ${tmpl.name}`)} className="text-[9px] font-bold text-green-600 hover:underline">Use Template</button>
                    <span className="text-[rgb(var(--c-border))]">·</span>
                    <button onClick={() => toast.success(`Previewing: ${tmpl.name}`)} className="text-[9px] font-bold text-blue-600 hover:underline">Preview</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'negotiations' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤝 Active Negotiations" message="Track ongoing contract negotiations, term sheets, and counteroffers before contracts are formally executed." dismissible/>
          <div className="space-y-4">
            {[
              {
                id:'NEG-2023-004', title:'FoodMart — Q1 2024 Rice Supply (Renewal)',
                counterparty:'FoodMart Superstores PLC', value:'₦1,248,000 proposed', stage:'Counter-offer received',
                our_terms:['500 bags/month at ₦4,800','Net 14 days payment','Delivery FoodMart Garki warehouse','12-month contract'],
                their_terms:['450 bags/month at ₦4,500 (-6%)','Net 30 days payment','Same delivery terms','6-month initial contract'],
                gap:'₦150,000/year (price) + payment terms',
                recommended_strategy:'Accept 450 bags at ₦4,700 (+3-month extension clause). Saves relationship, loses ₦45K/yr.',
                deadline:'Nov 10, 2023', assigned:'Farm Manager', status:'active'
              },
              {
                id:'NEG-2023-005', title:'SpiceWorld UAE — Dried Chilli Export Contract',
                counterparty:'SpiceWorld Trading FZE (Dubai)', value:'USD 12,000 proposed', stage:'Term sheet sent',
                our_terms:['400kg/month Grade Export A','$30/kg FOB Lagos','USD payment T+7','Annual contract renewable'],
                their_terms:['No counter yet received','Response expected Oct 20'],
                gap:'Awaiting response',
                recommended_strategy:'UAE buyer highly motivated. Hold firm on $30/kg. Offer 2% discount if 12-month committed volume.',
                deadline:'Nov 30, 2023', assigned:'Farm Owner', status:'awaiting_response'
              },
            ].map(neg => (
              <div key={neg.id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <code className="text-[9px] font-mono text-[rgb(var(--c-muted))]">{neg.id}</code>
                      <Badge color={neg.status === 'active' ? 'amber' : 'blue'} dot size="xs">{neg.stage}</Badge>
                    </div>
                    <p className="font-extrabold text-sm">{neg.title}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{neg.counterparty} · {neg.value} · Deadline: {neg.deadline}</p>
                  </div>
                  <Button size="xs" onClick={() => toast.success(`Negotiation ${neg.id} updated`)}>Update</Button>
                </div>
                <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <p className="font-bold text-xs mb-2">Our Proposed Terms</p>
                    {neg.our_terms.map(t => <p key={t} className="text-[9px] flex gap-1.5 mb-1"><span className="text-green-500">✓</span>{t}</p>)}
                  </div>
                  <div>
                    <p className="font-bold text-xs mb-2">Their Counter Terms</p>
                    {neg.their_terms.map(t => <p key={t} className="text-[9px] flex gap-1.5 mb-1"><span className="text-amber-500">◈</span>{t}</p>)}
                  </div>
                  <div className="col-span-2 p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl">
                    <p className="text-[9px] font-bold text-blue-700 mb-1">💡 Recommended Strategy:</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{neg.recommended_strategy}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
