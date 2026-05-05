import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, PackagePlus, Package, MinusCircle, Eye, Download, AlertCircle, BarChart2, RefreshCw } from 'lucide-react';
import { PageHeader, Button, Badge, Table, Modal, FormField, Input, Select, Textarea, ConfirmDialog, Pagination, StatCard, SearchInput, Tabs, ProgressBar, AlertBanner, DataCard, Toggle , DataTable, DataTable } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const CATEGORIES = ['seed', 'fertilizer', 'pesticide', 'herbicide', 'fungicide', 'tool', 'fuel', 'packaging', 'other'];
const CAT_ICON = { seed:'🌱', fertilizer:'⚗️', pesticide:'🐛', herbicide:'🌿', fungicide:'🍄', tool:'🔧', fuel:'⛽', packaging:'📦', other:'📋' };
const CAT_COLOR = { seed:'green', fertilizer:'blue', pesticide:'red', herbicide:'teal', fungicide:'purple', tool:'orange', fuel:'amber', packaging:'gray', other:'gray' };
const LOCATIONS = ['Main Warehouse', 'Chemical Store', 'Seed Store', 'Equipment Shed', 'Fuel Tank', 'Cold Storage'];
const SUPPLIERS = ['NASC Abuja', 'AgriChem Lagos', 'FarmChem Abuja', 'AgroEquip Ltd', 'NNPC Station', 'HarvestPlus', 'Lagos Agro Supplies'];

const DEFAULT_FORM = { category:'seed', name:'', brand:'', sku:'', unit:'kg', quantity:0, minStock:10, reorderPoint:20, cost:0, currency:'USD', supplier:'', location:'Main Warehouse', expiryDate:'', batchNumber:'', notes:'', isHazardous:false };
const DEFAULT_RESTOCK = { quantity:0, cost:'', supplier:'', batchNumber:'', invoiceNumber:'', notes:'' };
const DEFAULT_DISPENSE = { quantity:0, purpose:'', fieldName:'', notes:'' };

const FIELD_OPTIONS = ['Field X','Field M','Field E','Field Z','Field K','Field A'];

export default function InventoryPage() {
  const toast = useToast();
  const [items, setItems] = useState(mockInventory);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState('inventory');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [restockOpen, setRestockOpen] = useState(false);
  const [dispenseOpen, setDispenseOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [restock, setRestock] = useState(DEFAULT_RESTOCK);
  const [dispense, setDispense] = useState(DEFAULT_DISPENSE);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setR = (k, v) => setRestock(p => ({ ...p, [k]: v }));
  const setD = (k, v) => setDispense(p => ({ ...p, [k]: v }));

  const stockStatus = (item) => {
    if (item.quantity <= item.minStock) return 'critical';
    if (item.quantity <= item.reorderPoint) return 'low';
    return 'ok';
  };

  const filtered = useMemo(() => items.filter(it => {
    if (catFilter && it.category !== catFilter) return false;
    if (stockFilter === 'low' && stockStatus(it) === 'ok') return false;
    if (stockFilter === 'critical' && stockStatus(it) !== 'critical') return false;
    if (search && !it.name.toLowerCase().includes(search.toLowerCase()) && !it.sku?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [items, catFilter, stockFilter, search]);

  const stats = useMemo(() => ({
    total: items.length,
    totalValue: items.reduce((s, i) => s + (i.quantity * i.cost), 0),
    low: items.filter(i => stockStatus(i) === 'low').length,
    critical: items.filter(i => stockStatus(i) === 'critical').length,
    expiringSoon: items.filter(i => i.expiryDate && (new Date(i.expiryDate) - new Date()) < 30 * 86400 * 1000 && new Date(i.expiryDate) > new Date()).length,
  }), [items]);

  const byCategory = CATEGORIES.map((c, i) => ({
    cat: c, icon: CAT_ICON[c], count: items.filter(it => it.category === c).length,
    value: items.filter(it => it.category === c).reduce((s, it) => s + it.quantity * it.cost, 0),
    color: ['#22c55e','#3b82f6','#ef4444','#14b8a6','#a855f7','#f97316','#f59e0b','#6b7280','#94a3b8'][i],
  })).filter(c => c.count > 0);

  const handleCreate = async () => {
    if (!form.name || !form.unit) return toast.error('Name and unit required.');
    setSaving(true);
    try {
      const item = { ...form, _id: String(Date.now()), quantity: parseFloat(form.quantity)||0, minStock: parseFloat(form.minStock)||0, reorderPoint: parseFloat(form.reorderPoint)||0, cost: parseFloat(form.cost)||0, movements: [], createdAt: new Date().toISOString() };
      setItems(p => [item, ...p]);
      setCreateOpen(false); setForm(DEFAULT_FORM);
      toast.success(`${form.name} added to inventory!`);
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setItems(p => p.map(i => i._id === selected._id ? { ...i, ...form, quantity: parseFloat(form.quantity)||0, minStock: parseFloat(form.minStock)||0, reorderPoint: parseFloat(form.reorderPoint)||0, cost: parseFloat(form.cost)||0 } : i));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Item updated.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setItems(p => p.filter(i => i._id !== selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Item deleted.');
    } finally { setDeleting(false); }
  };

  const handleRestock = async () => {
    if (!restock.quantity || parseFloat(restock.quantity) <= 0) return toast.error('Enter quantity.');
    setSaving(true);
    try {
      const qty = parseFloat(restock.quantity);
      setItems(p => p.map(i => i._id === selected._id ? { ...i, quantity: i.quantity + qty, lastRestocked: new Date().toISOString(), ...(restock.cost && { cost: parseFloat(restock.cost) }), ...(restock.supplier && { supplier: restock.supplier }) } : i));
      setRestockOpen(false); setRestock(DEFAULT_RESTOCK);
      toast.success(`Restocked ${qty} ${selected.unit} of ${selected.name}!`);
    } finally { setSaving(false); }
  };

  const handleDispense = async () => {
    if (!dispense.quantity || parseFloat(dispense.quantity) <= 0) return toast.error('Enter quantity.');
    const qty = parseFloat(dispense.quantity);
    if (qty > selected.quantity) return toast.error('Insufficient stock!');
    setSaving(true);
    try {
      setItems(p => p.map(i => i._id === selected._id ? { ...i, quantity: i.quantity - qty, lastUsed: new Date().toISOString() } : i));
      setDispenseOpen(false); setDispense(DEFAULT_DISPENSE);
      toast.success(`Dispensed ${qty} ${selected.unit} of ${selected.name}.`);
    } finally { setSaving(false); }
  };

  const openDetail = (item) => { setSelected(item); setDetailOpen(true); };
  const openEdit = (item) => { setSelected(item); setForm({ ...DEFAULT_FORM, ...item, quantity: String(item.quantity), minStock: String(item.minStock), reorderPoint: String(item.reorderPoint), cost: String(item.cost), expiryDate: item.expiryDate?.slice(0,10) || '' }); setEditOpen(true); };
  const openRestock = (item) => { setSelected(item); setRestock(DEFAULT_RESTOCK); setRestockOpen(true); };
  const openDispense = (item) => { setSelected(item); setDispense(DEFAULT_DISPENSE); setDispenseOpen(true); };

  const exportCSV = () => {
    const csv = ['Name,Category,SKU,Unit,Qty,Min Stock,Reorder Point,Cost,Value,Supplier,Location,Expiry,Status'].concat(
      items.map(i => `"${i.name}","${i.category}","${i.sku||''}","${i.unit}","${i.quantity}","${i.minStock}","${i.reorderPoint}","${i.cost}","${(i.quantity*i.cost).toFixed(2)}","${i.supplier||''}","${i.location||''}","${i.expiryDate||''}","${stockStatus(i)}"`)
    ).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download = 'inventory.csv'; a.click();
    toast.success('Inventory exported!');
  };

  const ItemForm = ({ onSave, label }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Category" required><Select value={form.category} onChange={e => setF('category', e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</Select></FormField>
        <FormField label="Item Name" required><Input value={form.name} onChange={e => setF('name', e.target.value)} placeholder="e.g. Rice Seeds (FARO 44)" /></FormField>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Brand"><Input value={form.brand} onChange={e => setF('brand', e.target.value)} /></FormField>
        <FormField label="SKU Code"><Input value={form.sku} onChange={e => setF('sku', e.target.value)} placeholder="SEED-RC-001" /></FormField>
        <FormField label="Unit of Measure" required><Input value={form.unit} onChange={e => setF('unit', e.target.value)} placeholder="kg / litres / bags" /></FormField>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Current Qty"><Input type="number" value={form.quantity} onChange={e => setF('quantity', e.target.value)} min="0" /></FormField>
        <FormField label="Min Stock Level" hint="Critical threshold"><Input type="number" value={form.minStock} onChange={e => setF('minStock', e.target.value)} min="0" /></FormField>
        <FormField label="Reorder Point" hint="Low stock threshold"><Input type="number" value={form.reorderPoint} onChange={e => setF('reorderPoint', e.target.value)} min="0" /></FormField>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Cost per Unit"><Input type="number" value={form.cost} onChange={e => setF('cost', e.target.value)} prefix="$" step="0.01" /></FormField>
        <FormField label="Supplier"><Select value={form.supplier} onChange={e => setF('supplier', e.target.value)}><option value="">Select supplier</option>{SUPPLIERS.map(s => <option key={s}>{s}</option>)}</Select></FormField>
        <FormField label="Storage Location"><Select value={form.location} onChange={e => setF('location', e.target.value)}>{LOCATIONS.map(l => <option key={l}>{l}</option>)}</Select></FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Expiry Date"><Input type="date" value={form.expiryDate} onChange={e => setF('expiryDate', e.target.value)} /></FormField>
        <FormField label="Batch Number"><Input value={form.batchNumber} onChange={e => setF('batchNumber', e.target.value)} /></FormField>
      </div>
      <div className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
        <div><p className="text-sm font-bold text-[rgb(var(--c-text))]">Hazardous Material</p><p className="text-xs text-[rgb(var(--c-muted))]">Requires special handling & storage</p></div>
        <Toggle checked={form.isHazardous} onChange={v => setF('isHazardous', v)} />
      </div>
      <FormField label="Notes"><Textarea value={form.notes} onChange={e => setF('notes', e.target.value)} rows={2} /></FormField>
      <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</Button><Button onClick={onSave} loading={saving} icon={<Package className="w-4 h-4" />}>{label}</Button></div>
    </div>
  );

  const columns = [
    { key: 'name', label: 'Item', render: (v, row) => (
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 ${stockStatus(row) === 'critical' ? 'bg-red-100' : stockStatus(row) === 'low' ? 'bg-amber-100' : 'bg-green-100'}`}>{CAT_ICON[row.category] || '📦'}</div>
        <div>
          <p className="font-semibold text-sm text-[rgb(var(--c-text))]">{v}</p>
          <p className="text-xs text-[rgb(var(--c-muted))]">{row.sku || row.category} {row.isHazardous ? '⚠️' : ''}</p>
        </div>
      </div>
    )},
    { key: 'category', label: 'Category', render: v => <Badge color={CAT_COLOR[v] || 'gray'} size="xs">{v}</Badge> },
    { key: 'quantity', label: 'Stock', render: (v, row) => (
      <div>
        <div className="flex items-center gap-2">
          <span className={`font-extrabold text-sm ${stockStatus(row) === 'critical' ? 'text-red-500' : stockStatus(row) === 'low' ? 'text-amber-500' : 'text-[rgb(var(--c-text))]'}`}>{v}</span>
          <span className="text-xs text-[rgb(var(--c-muted))]">{row.unit}</span>
        </div>
        <ProgressBar value={v} max={Math.max(row.reorderPoint * 2, 1)} color={stockStatus(row) === 'critical' ? 'red' : stockStatus(row) === 'low' ? 'amber' : 'green'} height="h-1 mt-1" className="w-20" />
      </div>
    )},
    { key: 'cost', label: 'Unit Cost', render: (v, row) => <div><p className="text-sm font-semibold text-[rgb(var(--c-text))]">${v}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Value: ${(v * row.quantity).toFixed(0)}</p></div> },
    { key: 'supplier', label: 'Supplier', render: v => <span className="text-xs text-[rgb(var(--c-muted))]">{v || '—'}</span> },
    { key: 'location', label: 'Location', render: v => <span className="text-xs text-[rgb(var(--c-muted))]">{v || '—'}</span> },
    { key: 'expiryDate', label: 'Expiry', render: v => {
      if (!v) return <span className="text-xs text-[rgb(var(--c-muted))]">—</span>;
      const days = Math.ceil((new Date(v) - new Date()) / 86400000);
      return <span className={`text-xs font-semibold ${days < 30 ? 'text-red-500' : days < 90 ? 'text-amber-500' : 'text-[rgb(var(--c-muted))]'}`}>{days < 0 ? '❌ Expired' : `${days}d`}</span>;
    }},
    { key: '_id', label: 'Status', render: (_, row) => <Badge color={stockStatus(row) === 'critical' ? 'red' : stockStatus(row) === 'low' ? 'amber' : 'green'} dot size="xs">{stockStatus(row)}</Badge> },
    { key: '_actions', label: '', render: (_, row) => (
      <div className="flex gap-1 justify-end">
        <button onClick={e => { e.stopPropagation(); openDetail(row); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5" /></button>
        <button onClick={e => { e.stopPropagation(); openRestock(row); }} title="Restock" className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><PackagePlus className="w-3.5 h-3.5" /></button>
        <button onClick={e => { e.stopPropagation(); openDispense(row); }} title="Dispense" className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-orange-500 hover:bg-orange-50 transition"><MinusCircle className="w-3.5 h-3.5" /></button>
        <button onClick={e => { e.stopPropagation(); openEdit(row); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Edit className="w-3.5 h-3.5" /></button>
        <button onClick={e => { e.stopPropagation(); setSelected(row); setDeleteOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
    )},
  ];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Inventory Management" subtitle={`${stats.total} items · $${stats.totalValue.toFixed(0)} total value`}
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={exportCSV}>Export</Button>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setForm(DEFAULT_FORM); setCreateOpen(true); }}>Add Item</Button>
        </>}
      />

      {(stats.critical > 0 || stats.expiringSoon > 0) && (
        <div className="space-y-2 mb-4">
          {stats.critical > 0 && <AlertBanner type="error" title={`${stats.critical} item${stats.critical > 1 ? 's' : ''} critically low`} message="Immediate restocking required to avoid operational disruption." onDismiss={() => {}} />}
          {stats.expiringSoon > 0 && <AlertBanner type="warning" title={`${stats.expiringSoon} item${stats.expiringSoon > 1 ? 's' : ''} expiring within 30 days`} message="Check chemical store and seed store for near-expiry items." onDismiss={() => {}} />}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
        <StatCard label="Total Items" value={stats.total} color="blue" />
        <StatCard label="Total Value" value={`$${stats.totalValue.toFixed(0)}`} color="green" />
        <StatCard label="Low Stock" value={stats.low} color={stats.low > 0 ? 'amber' : 'green'} />
        <StatCard label="Critical" value={stats.critical} color={stats.critical > 0 ? 'red' : 'green'} />
        <StatCard label="Expiring Soon" value={stats.expiringSoon} color={stats.expiringSoon > 0 ? 'orange' : 'green'} />
      </div>

      <div className="mb-5"><Tabs tabs={[{ value:'inventory', label:'Stock List' },{ value:'analytics', label:'Analytics' },{ value:'expiry', label:'⏰ Expiry Tracker' },{ value:'reorder', label:'🔄 Reorder List' },{ value:'barcode', label:'📱 Barcode' }]} active={tab} onChange={setTab} variant="underline" /></div>

      {tab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          <DataCard title="Stock Value by Category">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byCategory} barSize={32}>
                <XAxis dataKey="cat" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip contentStyle={{ background: 'rgb(var(--c-surface))', border: '1px solid rgb(var(--c-border))', borderRadius: 12, fontSize: 11 }} formatter={v => [`$${v.toFixed(0)}`, 'Value']} />
                <Bar dataKey="value" radius={[6,6,0,0]}>{byCategory.map((e,i) => <Cell key={i} fill={e.color} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="Items by Category">
            <div className="flex items-center gap-4">
              <PieChart width={110} height={110}>
                <Pie data={byCategory} cx={50} cy={50} innerRadius={32} outerRadius={50} dataKey="count" strokeWidth={0} paddingAngle={2}>
                  {byCategory.map((e,i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-2">
                {byCategory.map(c => (
                  <div key={c.cat} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2"><span>{c.icon}</span><span className="capitalize text-[rgb(var(--c-text))]">{c.cat}</span></div>
                    <div className="flex items-center gap-2"><ProgressBar value={c.count} max={stats.total} height="h-1.5" className="w-16" /><span className="font-bold text-[rgb(var(--c-text))] w-4 text-right">{c.count}</span></div>
                  </div>
                ))}
              </div>
            </div>
          </DataCard>
          <DataCard title="Low & Critical Stock Items">
            <div className="space-y-3">
              {items.filter(i => stockStatus(i) !== 'ok').slice(0, 8).map(i => (
                <div key={i._id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{CAT_ICON[i.category]}</span>
                    <div>
                      <p className="text-xs font-bold text-[rgb(var(--c-text))]">{i.name}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{i.supplier || 'No supplier'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-extrabold ${stockStatus(i) === 'critical' ? 'text-red-500' : 'text-amber-500'}`}>{i.quantity} {i.unit}</p>
                    <Badge color={stockStatus(i) === 'critical' ? 'red' : 'amber'} size="xs">{stockStatus(i)}</Badge>
                  </div>
                </div>
              ))}
              {items.filter(i => stockStatus(i) !== 'ok').length === 0 && <p className="text-sm text-[rgb(var(--c-muted))] text-center py-4">✅ All items adequately stocked</p>}
            </div>
          </DataCard>
          <DataCard title="Top Items by Value">
            <div className="space-y-3">
              {[...items].sort((a,b) => b.quantity*b.cost - a.quantity*a.cost).slice(0, 6).map(i => (
                <div key={i._id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-[rgb(var(--c-text))]">{i.name}</span>
                    <span className="font-bold text-green-600">${(i.quantity * i.cost).toFixed(0)}</span>
                  </div>
                  <ProgressBar value={i.quantity * i.cost} max={Math.max(...items.map(x => x.quantity*x.cost), 1)} height="h-1.5" />
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* EXPIRY TRACKER */}
      {tab === 'expiry' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Expired',inventory.filter(i=>i.expiryDate&&new Date(i.expiryDate)<new Date()).length,'red'],['Expiring <30d',inventory.filter(i=>i.expiryDate&&new Date(i.expiryDate)>new Date()&&(new Date(i.expiryDate)-new Date())/(1000*86400)<30).length,'red'],['Expiring <90d',inventory.filter(i=>i.expiryDate&&(new Date(i.expiryDate)-new Date())/(1000*86400)<90&&(new Date(i.expiryDate)-new Date())/(1000*86400)>0).length,'amber'],['No Expiry Set',inventory.filter(i=>!i.expiryDate).length,'gray']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-3">
            {[...inventory].filter(i=>i.expiryDate).sort((a,b)=>new Date(a.expiryDate)-new Date(b.expiryDate)).map(item=>{
              const days=Math.round((new Date(item.expiryDate)-new Date())/(1000*86400));
              const expired=days<0;const critical=days>=0&&days<30;const warning=days>=30&&days<90;
              return(
                <div key={item._id} className={`flex items-center gap-4 p-3.5 rounded-2xl border ${expired?'border-red-300 bg-red-50 dark:bg-red-900/10':critical?'border-red-200 bg-red-50/50':warning?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))]'}`}>
                  <span className="text-2xl">{expired?'🚫':critical?'⚠️':warning?'⏰':'✅'}</span>
                  <div className="flex-1"><p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{item.name}</p><p className="text-xs text-[rgb(var(--c-muted))]">{item.category} · SKU: {item.sku} · Qty: {item.quantity} {item.unit}</p></div>
                  <div className="text-right">
                    <p className="text-xs font-extrabold">{item.expiryDate}</p>
                    <p className={`text-[10px] font-extrabold mt-0.5 ${expired?'text-red-600':critical?'text-red-500':warning?'text-amber-600':'text-green-600'}`}>{expired?`${Math.abs(days)}d EXPIRED`:critical?`${days}d left`:warning?`${days}d left`:`${days}d left`}</p>
                  </div>
                  {(expired||critical)&&<Button size="xs" variant="danger" onClick={()=>toast.success(`Flagged ${item.name} for disposal`)}>Dispose</Button>}
                </div>
              );
            })}
            {inventory.filter(i=>i.expiryDate).length===0&&<div className="text-center py-10"><p className="text-3xl">📅</p><p className="font-bold mt-2">No expiry dates set</p><p className="text-xs text-[rgb(var(--c-muted))] mt-1">Add expiry dates when editing inventory items</p></div>}
          </div>
        </div>
      )}

      {/* REORDER LIST */}
      {tab === 'reorder' && (
        <div className="space-y-4">
          <AlertBanner type="warning" title={`${inventory.filter(i=>i.quantity<=i.reorderPoint).length} items at or below reorder point`} message="Generate purchase orders for low-stock items." />
          <div className="space-y-3">
            {inventory.filter(i=>i.quantity<=i.reorderPoint).map(item=>(
              <div key={item._id} className="flex items-center gap-4 p-4 bg-[rgb(var(--c-surface))] border border-amber-200 rounded-2xl">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 font-extrabold text-sm shrink-0">{item.quantity}</div>
                <div className="flex-1"><p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{item.name}</p><p className="text-xs text-[rgb(var(--c-muted))]">{item.category} · Reorder point: {item.reorderPoint} {item.unit}</p></div>
                <div className="text-right text-xs"><p className="font-bold text-amber-600">Need {Math.max(0,item.reorderPoint*2-item.quantity)} {item.unit}</p><p className="text-[rgb(var(--c-muted))]">Est. cost: ${((item.unitCost||0)*Math.max(0,item.reorderPoint*2-item.quantity)).toFixed(0)}</p></div>
                <Button size="xs" onClick={()=>toast.success(`PO created for ${item.name}!`)}>Create PO</Button>
              </div>
            ))}
            {inventory.filter(i=>i.quantity<=i.reorderPoint).length===0&&<div className="text-center py-10 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl"><p className="text-3xl">✅</p><p className="font-bold text-green-600 mt-2">All items above reorder point!</p></div>}
          </div>
        </div>
      )}

      {/* BARCODE SCANNER */}
      {tab === 'barcode' && (
        <div className="space-y-4 max-w-lg mx-auto">
          <DataCard title="📱 Barcode Scanner">
            <div className="bg-[rgb(var(--c-bg))] border-2 border-dashed border-green-300 rounded-2xl p-8 text-center mb-4">
              <p className="text-5xl mb-3">📷</p>
              <p className="font-extrabold text-[rgb(var(--c-text))] mb-1">Scan Item Barcode</p>
              <p className="text-xs text-[rgb(var(--c-muted))] mb-4">Use camera to scan barcode and quickly log inventory movements</p>
              <Button onClick={()=>toast.success('Camera access requested — this works with a device camera!')}>Open Camera Scanner</Button>
            </div>
            <div>
              <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Or Enter Barcode Manually</p>
              <div className="flex gap-2">
                <Input placeholder="Enter barcode or SKU..." className="flex-1" />
                <Button onClick={()=>toast.success('SKU looked up!')}>Lookup</Button>
              </div>
            </div>
          </DataCard>
          <DataCard title="Recent Scan History">
            <div className="space-y-2">
              {inventory.slice(0,5).map((item,i)=>(
                <div key={item._id} className="flex items-center gap-3 py-2 border-b border-[rgb(var(--c-border))] last:border-0">
                  <span className="text-lg">📦</span>
                  <div className="flex-1"><p className="text-xs font-bold text-[rgb(var(--c-text))]">{item.name}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">{item.sku} · {i===0?'Just now':i===1?'5 min ago':i===2?'12 min ago':'Today'}</p></div>
                  <Badge color={i%2===0?'green':'blue'} size="xs">{i%2===0?'Stock In':'Stock Out'}</Badge>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* TRACEABILITY TAB */}
      {tab === 'traceability' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Traceable Items','12 / 18','green'],['QR Codes Active','12','blue'],['Blockchain Linked','3 batches','purple'],['Lot Numbers Tagged','18','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔗 Inventory Traceability Status">
            <div className="overflow-x-auto rounded-xl border border-[rgb(var(--c-border))]">
              <table className="w-full text-xs">
                <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                  {['Item','SKU','Lot/Batch','Origin','QR Code','Expiry','Traceability'].map(h => <th key={h} className="px-3 py-2 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                </tr></thead>
                <tbody>
                  {inventory.slice(0,8).map((item, i) => {
                    const hasTrace = i < 5;
                    return (
                      <tr key={item._id} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                        <td className="px-3 py-2 font-bold">{item.name}</td>
                        <td className="px-3 py-2 font-mono text-[10px] text-blue-600">{item.sku}</td>
                        <td className="px-3 py-2 text-[rgb(var(--c-muted))]">{hasTrace ? `LOT-2023-${1000+i}` : '—'}</td>
                        <td className="px-3 py-2 text-[rgb(var(--c-muted))]">{item.supplier||'Various'}</td>
                        <td className="px-3 py-2">{hasTrace ? <Badge color="green" size="xs">Generated</Badge> : <Badge color="gray" size="xs">None</Badge>}</td>
                        <td className="px-3 py-2 text-[rgb(var(--c-muted))]">{item.expiryDate || '—'}</td>
                        <td className="px-3 py-2">{hasTrace ? <Badge color="green" dot size="xs">Traced</Badge> : <button onClick={() => toast.success(`Traceability enabled for ${item.name}`)} className="text-[10px] text-blue-600 font-bold hover:underline">Enable</button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* COLD CHAIN TAB */}
      {tab === 'coldchain' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Cold Chain Items','6 SKUs','blue'],['Temp Excursions','1 Alert','amber'],['Avg Storage Temp','8.2°C','green'],['Humidity Avg','85%','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌡️ Cold Storage Monitoring">
              <div className="space-y-3">
                {[
                  { zone:'Cold Room A', items:['Tomato Seed','Fungicide Stock'], temp:6.8, humidity:82, status:'ok', target:'4–8°C' },
                  { zone:'Cold Room B', items:['Pesticide Concentrate','Hormone Spray'], temp:12.4, humidity:71, status:'warning', target:'8–12°C' },
                  { zone:'Dry Store', items:['NPK Fertilizer','Lime Powder','Granules'], temp:28.1, humidity:55, status:'ok', target:'<35°C' },
                  { zone:'Refrigerator Unit', items:['Biological Controls','Beneficial Insects'], temp:4.2, humidity:88, status:'ok', target:'2–6°C' },
                ].map(z => (
                  <div key={z.zone} className={`p-3.5 rounded-xl border ${z.status==='warning'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-green-200 bg-green-50 dark:bg-green-900/10'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <div><p className="font-extrabold text-xs">{z.zone}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Target: {z.target}</p></div>
                      <div className="text-right">
                        <p className={`font-extrabold text-sm ${z.status==='warning'?'text-amber-600':'text-green-600'}`}>{z.temp}°C</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{z.humidity}% RH</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">{z.items.map(item => <Badge key={item} color="blue" size="xs">{item}</Badge>)}</div>
                    {z.status === 'warning' && <p className="text-[9px] text-amber-600 font-bold mt-1.5">⚠ Temperature slightly above target. Check cooling unit.</p>}
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 Temperature Trend — Last 7 Days">
              <div className="p-4 bg-[rgb(var(--c-bg))] rounded-xl text-center text-[rgb(var(--c-muted))]">
                <p className="text-3xl mb-2">🌡️</p>
                <p className="text-sm font-bold">Cold Room A — 7 Day Chart</p>
                <p className="text-xs mt-1">Min: 5.8°C · Max: 7.4°C · Avg: 6.8°C</p>
                <div className="mt-3 space-y-1">
                  {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day, i) => {
                    const temps = [6.8, 7.1, 7.4, 6.9, 6.5, 6.8, 6.8];
                    const pct = ((temps[i] - 4) / 8) * 100;
                    return (
                      <div key={day} className="flex items-center gap-2 text-[10px]">
                        <span className="w-6 text-right text-[rgb(var(--c-muted))]">{day}</span>
                        <div className="flex-1 bg-[rgb(var(--c-border))] rounded h-2"><div className="h-2 rounded bg-blue-400" style={{width:`${pct}%`}}/></div>
                        <span className="w-10 text-left text-blue-600 font-bold">{temps[i]}°C</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.name} subtitle={`${selected?.category} · ${selected?.sku || 'No SKU'}`} size="md">
        {selected && (
          <div className="space-y-4">
            <div className={`p-4 rounded-xl border ${stockStatus(selected) === 'critical' ? 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800' : stockStatus(selected) === 'low' ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-3xl font-extrabold ${stockStatus(selected) === 'critical' ? 'text-red-600' : stockStatus(selected) === 'low' ? 'text-amber-600' : 'text-green-700'}`}>{selected.quantity} {selected.unit}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">Min: {selected.minStock} · Reorder at: {selected.reorderPoint}</p>
                </div>
                <Badge color={stockStatus(selected) === 'critical' ? 'red' : stockStatus(selected) === 'low' ? 'amber' : 'green'} size="lg">{stockStatus(selected)}</Badge>
              </div>
              <ProgressBar value={selected.quantity} max={Math.max(selected.reorderPoint * 2, 1)} color={stockStatus(selected) === 'critical' ? 'red' : stockStatus(selected) === 'low' ? 'amber' : 'green'} height="h-2 mt-3" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Unit Cost', `$${selected.cost}`], ['Total Value', `$${(selected.quantity * selected.cost).toFixed(2)}`], ['Location', selected.location || '—'], ['Supplier', selected.supplier || '—'], ['Brand', selected.brand || '—'], ['Batch', selected.batchNumber || '—'], ['Expiry', selected.expiryDate ? new Date(selected.expiryDate).toLocaleDateString() : '—'], ['Hazardous', selected.isHazardous ? '⚠️ Yes' : 'No']].map(([l, v]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p>
                  <p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p>
                </div>
              ))}
            </div>
            {selected.notes && <div className="text-xs text-[rgb(var(--c-muted))] bg-[rgb(var(--c-bg))] rounded-xl p-3">{selected.notes}</div>}
            <div className="flex flex-wrap gap-2 pt-2">
              <Button icon={<PackagePlus className="w-4 h-4" />} onClick={() => { setDetailOpen(false); openRestock(selected); }}>Restock</Button>
              <Button variant="secondary" icon={<MinusCircle className="w-4 h-4" />} onClick={() => { setDetailOpen(false); openDispense(selected); }}>Dispense</Button>
              <Button variant="secondary" icon={<Edit className="w-4 h-4" />} onClick={() => { setDetailOpen(false); openEdit(selected); }}>Edit</Button>
              <Button variant="danger" icon={<Trash2 className="w-4 h-4" />} onClick={() => setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Restock Modal */}
      <Modal isOpen={restockOpen} onClose={() => setRestockOpen(false)} title={`Restock — ${selected?.name}`} subtitle={`Current stock: ${selected?.quantity} ${selected?.unit}`} size="sm">
        <div className="space-y-4">
          <FormField label="Quantity to Add" required><Input type="number" value={restock.quantity} onChange={e => setR('quantity', e.target.value)} min="0.1" step="0.1" suffix={selected?.unit} autoFocus /></FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="New Unit Cost"><Input type="number" value={restock.cost} onChange={e => setR('cost', e.target.value)} prefix="$" step="0.01" /></FormField>
            <FormField label="Invoice #"><Input value={restock.invoiceNumber} onChange={e => setR('invoiceNumber', e.target.value)} /></FormField>
          </div>
          <FormField label="Supplier"><Select value={restock.supplier} onChange={e => setR('supplier', e.target.value)}><option value="">Same as before</option>{SUPPLIERS.map(s => <option key={s}>{s}</option>)}</Select></FormField>
          <FormField label="Batch / Lot Number"><Input value={restock.batchNumber} onChange={e => setR('batchNumber', e.target.value)} /></FormField>
          <FormField label="Notes"><Textarea value={restock.notes} onChange={e => setR('notes', e.target.value)} rows={2} /></FormField>
          {restock.quantity > 0 && <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 text-xs text-green-700 dark:text-green-400 font-semibold">New total: {(parseFloat(selected?.quantity || 0) + parseFloat(restock.quantity || 0)).toFixed(1)} {selected?.unit}</div>}
          <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setRestockOpen(false)}>Cancel</Button><Button onClick={handleRestock} loading={saving} icon={<PackagePlus className="w-4 h-4" />}>Confirm Restock</Button></div>
        </div>
      </Modal>

      {/* Dispense Modal */}
      <Modal isOpen={dispenseOpen} onClose={() => setDispenseOpen(false)} title={`Dispense — ${selected?.name}`} subtitle={`Available: ${selected?.quantity} ${selected?.unit}`} size="sm">
        <div className="space-y-4">
          <FormField label="Quantity to Dispense" required><Input type="number" value={dispense.quantity} onChange={e => setD('quantity', e.target.value)} min="0.1" step="0.1" max={selected?.quantity} suffix={selected?.unit} autoFocus /></FormField>
          <FormField label="Purpose / Activity"><Input value={dispense.purpose} onChange={e => setD('purpose', e.target.value)} placeholder="e.g. Pest spraying, Planting season" /></FormField>
          <FormField label="Field"><Select value={dispense.fieldName} onChange={e => setD('fieldName', e.target.value)}><option value="">No specific field</option>{FIELD_OPTIONS.map(f => <option key={f}>{f}</option>)}</Select></FormField>
          <FormField label="Notes"><Textarea value={dispense.notes} onChange={e => setD('notes', e.target.value)} rows={2} /></FormField>
          {dispense.quantity > 0 && parseFloat(dispense.quantity) > (selected?.quantity || 0) && <AlertBanner type="error" title="Insufficient stock" message={`Only ${selected?.quantity} ${selected?.unit} available`} />}
          {dispense.quantity > 0 && parseFloat(dispense.quantity) <= (selected?.quantity || 0) && <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3 text-xs text-orange-700 dark:text-orange-400 font-semibold">Remaining after: {((selected?.quantity || 0) - parseFloat(dispense.quantity || 0)).toFixed(1)} {selected?.unit}</div>}
          <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setDispenseOpen(false)}>Cancel</Button><Button variant="warning" onClick={handleDispense} loading={saving} icon={<MinusCircle className="w-4 h-4" />}>Confirm Dispense</Button></div>
        </div>
      </Modal>

      {/* Create / Edit / Delete */}
      {/* PROCUREMENT — v11 */}
      {tab === 'procurement' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">🛒 Procurement Management</h3><p className="text-xs text-[rgb(var(--c-muted))]">Manage purchase orders, supplier quotes, and receiving</p></div>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={() => toast.success('New PO created')}>New Purchase Order</Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Open POs','6','blue'],['Pending Delivery','4','amber'],['Avg Lead Time','5.2 days','teal'],['Month Spend','$8,420','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Purchase Order Register">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['PO #','Supplier','Items','Total','Order Date','Expected','Status','Action'].map(h => <th key={h} className="px-3 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { po:'PO-2411', supplier:'AgroMart Nigeria', items:'NPK 20:10:10 × 20 bags, Urea × 15 bags', total:184000, ordered:'Oct 10', expected:'Oct 14', status:'delivered' },
                    { po:'PO-2412', supplier:'SeedMaster Ltd', items:'Rice Seed (FARO 44) × 50kg, Tomato Hybrid F1 × 5kg', total:42000, ordered:'Oct 12', expected:'Oct 17', status:'in_transit' },
                    { po:'PO-2413', supplier:'ChemCrop Solutions', items:'Lambda-cyhalothrin × 6L, Mancozeb × 10kg', total:28400, ordered:'Oct 13', expected:'Oct 18', status:'pending' },
                    { po:'PO-2414', supplier:'IrriTech Systems', items:'Drip emitters × 500, Pipes 32mm × 200m', total:64200, ordered:'Oct 14', expected:'Oct 20', status:'pending' },
                    { po:'PO-2409', supplier:'AgroMart Nigeria', items:'DAP Fertilizer × 10 bags', total:68000, ordered:'Oct 5', expected:'Oct 9', status:'delivered' },
                    { po:'PO-2408', supplier:'AgriPower Fuels', items:'AGO Diesel × 500L', total:35000, ordered:'Oct 3', expected:'Oct 4', status:'delivered' },
                  ].map(po => (
                    <tr key={po.po} className="hover:bg-[rgb(var(--c-bg))] transition">
                      <td className="px-3 py-2.5 font-mono font-bold text-blue-600">{po.po}</td>
                      <td className="px-3 py-2.5 font-semibold">{po.supplier}</td>
                      <td className="px-3 py-2.5 text-[rgb(var(--c-muted))] max-w-xs truncate">{po.items}</td>
                      <td className="px-3 py-2.5 font-bold">₦{po.total.toLocaleString()}</td>
                      <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{po.ordered}</td>
                      <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{po.expected}</td>
                      <td className="px-3 py-2.5"><Badge color={po.status === 'delivered' ? 'green' : po.status === 'in_transit' ? 'blue' : 'amber'} size="xs">{po.status.replace('_',' ')}</Badge></td>
                      <td className="px-3 py-2.5"><button onClick={() => toast.success(`PO ${po.po} viewed`)} className="text-green-600 text-[10px] font-bold hover:underline">View</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* VALUATION — v11 */}
      {tab === 'valuation' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Inventory Value','$42,840','blue'],['Inputs & Chemicals','$18,200','amber'],['Seeds & Planting','$8,600','green'],['Equipment Parts','$16,040','purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Inventory Value by Category (FIFO)">
              <div className="space-y-3">
                {[
                  { category:'Seeds & Planting Material', items:12, value:8600, change:+14, pct:20 },
                  { category:'Fertilizers & Soil Inputs', items:8, value:12400, change:-8, pct:29 },
                  { category:'Pesticides & Chemicals', items:14, value:5800, change:+2, pct:14 },
                  { category:'Equipment Parts & Filters', items:28, value:9200, change:+6, pct:21 },
                  { category:'Irrigation Supplies', items:6, value:4800, change:0, pct:11 },
                  { category:'Packaging & Post-Harvest', items:9, value:2040, change:-15, pct:5 },
                ].map(c => (
                  <div key={c.category} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex-1">
                      <p className="text-xs font-bold">{c.category}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{c.items} SKUs</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-sm">${c.value.toLocaleString()}</p>
                      <Badge color={c.change > 0 ? 'green' : c.change < 0 ? 'red' : 'gray'} size="xs">{c.change > 0 ? '+' : ''}{c.change}% MoM</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="💹 Inventory Turnover & KPIs">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label:'Inventory Turnover', value:'4.2×', sub:'vs 3.8× industry avg', positive:true },
                    { label:'Days in Inventory', value:'87 days', sub:'vs 96d last season', positive:true },
                    { label:'Carrying Cost', value:'$2,840/mo', sub:'18% of inventory value/yr', positive:false },
                    { label:'Stockout Incidents', value:'3 this month', sub:'Seeds twice, chemicals once', positive:false },
                  ].map(k => (
                    <div key={k.label} className={`p-3 rounded-xl border ${k.positive ? 'border-green-100 bg-green-50/30' : 'border-amber-100 bg-amber-50/30'}`}>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{k.label}</p>
                      <p className="font-extrabold text-sm mt-0.5">{k.value}</p>
                      <p className={`text-[9px] mt-0.5 ${k.positive ? 'text-green-600' : 'text-amber-600'}`}>{k.sub}</p>
                    </div>
                  ))}
                </div>
                <DataCard title="📉 Slow-Moving & Dead Stock">
                  <div className="space-y-1.5">
                    {[
                      { item:'Bordeaux Mixture 500g', qty:'14 units', value:4200, age:'9 months', action:'Mark down 30%' },
                      { item:'Old tractor filter set', qty:'3 sets', value:6800, age:'14 months', action:'Return to supplier' },
                      { item:'Legacy drip emitters', qty:'120 units', value:2400, age:'12 months', action:'Repurpose or sell' },
                    ].map(s => (
                      <div key={s.item} className="flex items-center gap-2 p-2 bg-[rgb(var(--c-bg))] rounded-xl border border-amber-100">
                        <div className="flex-1">
                          <p className="text-[10px] font-bold">{s.item}</p>
                          <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.qty} · ${s.value.toLocaleString()} · {s.age} old</p>
                        </div>
                        <button onClick={() => toast.success(`Action: ${s.action}`)} className="text-[9px] text-blue-600 font-bold hover:underline shrink-0">{s.action}</button>
                      </div>
                    ))}
                  </div>
                </DataCard>
              </div>
            </DataCard>
          </div>
        </div>
      )}


      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add Inventory Item" size="xl"><ItemForm onSave={handleCreate} label="Add Item" /></Modal>
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title={`Edit — ${selected?.name}`} size="xl"><ItemForm onSave={handleEdit} label="Save Changes" /></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Delete Item" message={`Remove "${selected?.name}" from inventory? Movement history will be lost.`} />
      {tab === 'reorder_engine' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔄 Smart Reorder Engine" message="AI-calculated reorder points and quantities based on consumption rates, lead times, and seasonal demand patterns." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Items Below Reorder Point','3','red'],['POs Ready to Send','2','amber'],['Stockout Risk (14d)','1 item','red'],['Avg Lead Time','4.2 days','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔄 Reorder Analysis — All Items">
            <DataTable
              columns={[
                {key:'item',label:'Item'},
                {key:'category',label:'Category',render:v=><Badge color="blue" size="xs">{v}</Badge>},
                {key:'current',label:'Stock',render:(v,r)=><span className={v<=r.reorder_pt?'text-red-500 font-extrabold':v<=r.reorder_pt*1.5?'text-amber-500 font-bold':'text-green-600 font-bold'}>{v} {r.unit}</span>},
                {key:'reorder_pt',label:'Reorder Pt',render:(v,r)=><span className="text-[rgb(var(--c-muted))]">{v} {r.unit}</span>},
                {key:'eoq',label:'Order Qty (EOQ)',render:(v,r)=><span className="font-bold">{v} {r.unit}</span>},
                {key:'supplier',label:'Supplier'},
                {key:'lead',label:'Lead Time'},
                {key:'cost',label:'Order Value',render:v=><span className="font-mono">₦{v?.toLocaleString()}</span>},
                {key:'urgency',label:'Action',render:(v)=><Badge color={v==='order_now'?'red':v==='order_soon'?'amber':'green'} size="xs">{v.replace(/_/g,' ')}</Badge>},
              ]}
              rows={[
                {item:'Urea 46% fertilizer',category:'Fertilizer',current:8,reorder_pt:20,eoq:48,unit:'bags',supplier:'AgroMart',lead:'3 days',cost:360000,urgency:'order_now'},
                {item:'NPK 20:10:10',category:'Fertilizer',current:14,reorder_pt:20,eoq:60,unit:'bags',supplier:'AgroMart',lead:'3 days',cost:480000,urgency:'order_now'},
                {item:'Imidacloprid 200SL',category:'Pesticide',current:2.4,reorder_pt:5,eoq:10,unit:'L',supplier:'Bayer NG',lead:'5 days',cost:48000,urgency:'order_now'},
                {item:'FARO 44 Rice Seed',category:'Seed',current:80,reorder_pt:40,eoq:100,unit:'kg',supplier:'SeedMaster',lead:'4 days',cost:84000,urgency:'sufficient'},
                {item:'Maize seed SAMMAZ 15',category:'Seed',current:24,reorder_pt:20,eoq:40,unit:'kg',supplier:'SeedMaster',lead:'4 days',cost:28000,urgency:'order_soon'},
                {item:'Drip irrigation laterals',category:'Equipment',current:180,reorder_pt:100,eoq:200,unit:'m',supplier:'IrriTech',lead:'7 days',cost:36000,urgency:'sufficient'},
                {item:'Diesel (generator + machinery)',category:'Fuel',current:240,reorder_pt:300,eoq:500,unit:'L',supplier:'NNPC station',lead:'1 day',cost:140000,urgency:'order_soon'},
              ]}
            />
            <Button size="sm" className="mt-3" onClick={() => toast.success('3 Purchase Orders generated from reorder engine')}>Auto-Generate Purchase Orders</Button>
          </DataCard>
        </div>
      )}

      {tab === 'batch_tracking' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📦 Batch & Lot Tracking" message="Track every input from purchase through to field application with full lot-level traceability for compliance and recall purposes." dismissible/>
          <DataCard title="📦 Input Batch Register">
            <div className="space-y-3">
              {[
                {lot:'LOT-2310-042',item:'Tricyclazole 75% WP (500g)',supplier:'Bayer Nigeria',received:'Oct 8',expiry:'Dec 2025',qty_received:12,qty_remaining:8,nafdac:'NAFDAC/PR/2023/4182',applications:[{date:'Oct 8',field:'Field X',amount:'4 sachets',rate:'1g/L',operator:'Emeka Eze'},{date:'Oct 12',field:'Field K',amount:'0 sachets (scheduled)',rate:'—',operator:'Pending'}]},
                {lot:'LOT-2309-031',item:'NPK 20:10:10 (50kg bags)',supplier:'AgroMart Nigeria',received:'Sep 20',expiry:'Sep 2024',qty_received:24,qty_remaining:10,nafdac:'NAFDAC/FR/AGR-042',applications:[{date:'Sep 22',field:'Field X',amount:'8 bags',rate:'120kg/ha',operator:'Mike Obi'},{date:'Sep 25',field:'Field Z',amount:'6 bags',rate:'140kg/ha',operator:'Mike Obi'}]},
              ].map(b => (
                <div key={b.lot} className="bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[rgb(var(--c-border))]">
                    <div>
                      <div className="flex items-center gap-2">
                        <code className="text-[9px] font-mono font-bold">{b.lot}</code>
                        <p className="font-extrabold text-sm">{b.item}</p>
                      </div>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{b.supplier} · Received {b.received} · Expiry {b.expiry} · NAFDAC: {b.nafdac}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-green-600">{b.qty_remaining}/{b.qty_received}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">remaining</p>
                    </div>
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-[9px] font-bold uppercase text-[rgb(var(--c-muted))] mb-2">Application History</p>
                    <div className="space-y-1.5">
                      {b.applications.map(a => (
                        <div key={a.date+a.field} className="flex gap-3 text-[10px]">
                          <span className="text-[rgb(var(--c-muted))] w-14 shrink-0">{a.date}</span>
                          <span className="font-bold w-16 shrink-0">{a.field}</span>
                          <span>{a.amount} at {a.rate}</span>
                          <span className="text-[rgb(var(--c-muted))] ml-auto">{a.operator}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

    </div>
  );
}

const mockInventory = [
  { _id:'i1', category:'seed', name:'Rice Seeds (FARO 44)', sku:'SEED-RC-001', unit:'kg', quantity:120, minStock:50, reorderPoint:60, cost:8.50, supplier:'NASC Abuja', location:'Seed Store', expiryDate:'2024-06-30', batchNumber:'BN-2023-RC-04', isHazardous:false },
  { _id:'i2', category:'fertilizer', name:'NPK 20-20-20', sku:'FERT-NPK-001', unit:'bags', quantity:24, minStock:10, reorderPoint:15, cost:32.00, supplier:'AgriChem Lagos', location:'Chemical Store', expiryDate:'2025-01-01', isHazardous:false },
  { _id:'i3', category:'pesticide', name:'Lambda-cyhalothrin 5% EC', sku:'PEST-LCY-001', unit:'litres', quantity:8, minStock:5, reorderPoint:8, cost:18.50, supplier:'FarmChem Abuja', location:'Chemical Store', expiryDate:'2024-08-15', isHazardous:true },
  { _id:'i4', category:'tool', name:'Motorized Knapsack Sprayer', sku:'TOOL-SPR-002', unit:'units', quantity:3, minStock:2, reorderPoint:2, cost:120.00, supplier:'AgroEquip Ltd', location:'Equipment Shed', isHazardous:false },
  { _id:'i5', category:'fuel', name:'Diesel (AGO)', sku:'FUEL-AGO-001', unit:'litres', quantity:340, minStock:100, reorderPoint:150, cost:0.95, supplier:'NNPC Station', location:'Fuel Tank', isHazardous:true },
  { _id:'i6', category:'seed', name:'Tomato Seeds (UC 82B)', sku:'SEED-TM-003', unit:'grams', quantity:15, minStock:100, reorderPoint:120, cost:0.45, supplier:'HarvestPlus', location:'Seed Store', expiryDate:'2024-03-01', isHazardous:false, notes:'Very low! Reorder ASAP before planting season.' },
  { _id:'i7', category:'herbicide', name:'Glyphosate 41% SL', sku:'HERB-GLY-001', unit:'litres', quantity:22, minStock:5, reorderPoint:10, cost:12.00, supplier:'AgriChem Lagos', location:'Chemical Store', expiryDate:'2025-06-01', isHazardous:true },
  { _id:'i8', category:'fertilizer', name:'Urea 46% N', sku:'FERT-UR-001', unit:'bags', quantity:8, minStock:5, reorderPoint:12, cost:28.00, supplier:'AgriChem Lagos', location:'Chemical Store', isHazardous:false },
  { _id:'i9', category:'packaging', name:'Jute Bags (50kg)', sku:'PACK-JB-001', unit:'units', quantity:240, minStock:50, reorderPoint:100, cost:0.80, supplier:'Lagos Agro Supplies', location:'Main Warehouse', isHazardous:false },
  { _id:'i10', category:'tool', name:'Hand Trowel Set (10pc)', sku:'TOOL-HT-001', unit:'sets', quantity:6, minStock:3, reorderPoint:4, cost:15.00, supplier:'AgroEquip Ltd', location:'Equipment Shed', isHazardous:false },
];
