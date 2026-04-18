import { useState } from 'react';
import { Plus, FileText, CheckCircle, Clock, AlertTriangle, Download, Filter } from 'lucide-react';
import { StatCard, Badge, Button, DataCard, Modal, FormField, Input, Select, Textarea, Tabs, AlertBanner, ProgressBar, LiveBadge } from '../components/ui/index.jsx';

const STATUS_COLORS = { draft:'gray', pending_signature:'amber', active:'green', partially_fulfilled:'blue', fulfilled:'teal', expired:'red', cancelled:'gray', disputed:'red' };

const mockContracts = [
  { _id:'1', contractNumber:'CNT-2023-041', title:'Cattle Offtake Agreement — Q4 2023', type:'offtake', counterpartyName:'Abuja Meat Company Ltd', totalValue:580000, currency:'NGN', startDate:'Oct 1, 2023', endDate:'Dec 31, 2023', status:'active', lines:[{commodity:'Cattle',quantity:4,unit:'head/month',pricePerUnit:145000}], milestones:[{title:'Oct delivery (4 cattle)',dueDate:'Oct 18',status:'in_progress'},{title:'Nov delivery (4 cattle)',dueDate:'Nov 18',status:'pending'},{title:'Dec delivery (4 cattle)',dueDate:'Dec 18',status:'pending'}] },
  { _id:'2', contractNumber:'CNT-2023-038', title:'GlobalG.A.P. Annual Certification', type:'service', counterpartyName:'SGS Nigeria Ltd', totalValue:480000, currency:'NGN', startDate:'Jun 1, 2023', endDate:'May 31, 2024', status:'active', lines:[{commodity:'Certification audit',quantity:1,unit:'annual',pricePerUnit:480000}], milestones:[{title:'Initial audit',dueDate:'Jul 2023',status:'done'},{title:'Mid-year review',dueDate:'Dec 2023',status:'pending'},{title:'Annual renewal',dueDate:'Jun 2024',status:'pending'}] },
  { _id:'3', contractNumber:'CNT-2023-035', title:'Goat Supply — FoodMart Superstores', type:'forward_sale', counterpartyName:'FoodMart Superstores PLC', totalValue:912000, currency:'NGN', startDate:'Sep 1, 2023', endDate:'Nov 30, 2023', status:'active', lines:[{commodity:'Dressed goat',quantity:8,unit:'head/month',pricePerUnit:38000}], milestones:[{title:'Sep delivery (8 goats)',dueDate:'Sep 25, 2023',status:'done'},{title:'Oct delivery (8 goats)',dueDate:'Oct 25, 2023',status:'pending'}] },
  { _id:'4', contractNumber:'CNT-2023-029', title:'Input Supply — AgroMart Nigeria (Fertilizer)', type:'input_supply', counterpartyName:'AgroMart Nigeria Ltd', totalValue:1248000, currency:'NGN', startDate:'Jan 1, 2023', endDate:'Dec 31, 2023', status:'active', lines:[{commodity:'NPK 20:10:10',quantity:120,unit:'bags',pricePerUnit:8000},{commodity:'Urea 46%',quantity:48,unit:'bags',pricePerUnit:7500}], milestones:[] },
  { _id:'5', contractNumber:'CNT-2023-018', title:'BOA Agricultural Loan', type:'purchase', counterpartyName:'Bank of Agriculture Nigeria', totalValue:5000000, currency:'NGN', startDate:'Mar 1, 2023', endDate:'Feb 28, 2026', status:'active', lines:[{commodity:'Agricultural loan',quantity:1,unit:'loan',pricePerUnit:5000000}], milestones:[{title:'Month 1–12 repayments',dueDate:'Monthly',status:'in_progress'},{title:'Year-end reconciliation',dueDate:'Dec 2023',status:'pending'}] },
  { _id:'6', contractNumber:'CNT-2022-084', title:'Old Irrigation Supply Contract', type:'service', counterpartyName:'IrriTech Systems Ltd', totalValue:240000, currency:'NGN', startDate:'Jan 1, 2022', endDate:'Dec 31, 2022', status:'fulfilled', lines:[], milestones:[] },
];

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
          <LiveBadge label="v11 Meridian" color="green"/>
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
        {value:'all',label:'All Contracts'},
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
    </div>
  );
}
