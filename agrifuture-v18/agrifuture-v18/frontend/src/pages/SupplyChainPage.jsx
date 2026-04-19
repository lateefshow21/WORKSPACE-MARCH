import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Eye, Download, Truck, Package, MapPin, Clock, CheckCircle, AlertTriangle, RefreshCw, Search, TrendingUp, DollarSign, BarChart2, Filter, FileText, Phone, Mail, Star, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, Legend, ComposedChart } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState, FilterBar, SearchInput, Pagination, RatingStars, Timeline , DataTable, DataTable } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const ORDER_STATUSES = ['pending','confirmed','processing','shipped','in_transit','delivered','cancelled','returned'];
const SUPPLIER_TYPES = ['seed','fertilizer','pesticide','equipment','packaging','transport','veterinary','general'];
const PAYMENT_TERMS = ['net_7','net_15','net_30','net_60','cod','prepaid'];
const TRANSPORT_MODES = ['road','rail','air','sea'];
const STATUS_COLORS = { pending:'amber', confirmed:'blue', processing:'purple', shipped:'teal', in_transit:'orange', delivered:'green', cancelled:'red', returned:'gray' };
const STATUS_ICONS = { pending:'⏳', confirmed:'✅', processing:'⚙️', shipped:'📦', in_transit:'🚚', delivered:'✔️', cancelled:'❌', returned:'↩️' };

const DEFAULT_SUPPLIER = { name:'', type:'seed', contactPerson:'', phone:'', email:'', address:'', city:'', country:'Nigeria', paymentTerms:'net_30', creditLimit:0, rating:0, notes:'', active:true };
const DEFAULT_ORDER = { supplierId:'', orderDate:new Date().toISOString().split('T')[0], expectedDelivery:'', status:'pending', items:[{description:'',qty:1,unit:'kg',unitPrice:0}], notes:'', deliveryAddress:'', transportMode:'road', trackingNo:'' };

export default function SupplyChainPage() {
  const toast = useToast();
  const [tab, setTab] = useState('orders');
  const [suppliers, setSuppliers] = useState(mockSuppliers);
  const [orders, setOrders] = useState(mockOrders);
  const [createSupOpen, setCreateSupOpen] = useState(false);
  const [editSupOpen, setEditSupOpen] = useState(false);
  const [supDetailOpen, setSupDetailOpen] = useState(false);
  const [createOrdOpen, setCreateOrdOpen] = useState(false);
  const [ordDetailOpen, setOrdDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selSup, setSelSup] = useState(null);
  const [selOrd, setSelOrd] = useState(null);
  const [supForm, setSupForm] = useState(DEFAULT_SUPPLIER);
  const [ordForm, setOrdForm] = useState(DEFAULT_ORDER);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const [ordPage, setOrdPage] = useState(1);
  const [detailTab, setDetailTab] = useState('info');
  const [ordDetailTab, setOrdDetailTab] = useState('details');

  const setSF = (k,v) => setSupForm(p=>({...p,[k]:v}));
  const setOF = (k,v) => setOrdForm(p=>({...p,[k]:v}));

  const filteredSuppliers = useMemo(() => suppliers.filter(s => {
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.contactPerson?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterType && s.type !== filterType) return false;
    return true;
  }), [suppliers, search, filterType]);

  const filteredOrders = useMemo(() => orders.filter(o => {
    if (search && !o.supplierName?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && o.status !== filterStatus) return false;
    return true;
  }), [orders, search, filterStatus]);

  const stats = useMemo(() => ({
    totalOrders: orders.length,
    pending: orders.filter(o=>o.status==='pending'||o.status==='confirmed').length,
    inTransit: orders.filter(o=>o.status==='in_transit'||o.status==='shipped').length,
    totalSpend: orders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+(o.total||0),0),
    activeSuppliers: suppliers.filter(s=>s.active).length,
    avgRating: suppliers.length ? (suppliers.reduce((s,x)=>s+(x.rating||0),0)/suppliers.length).toFixed(1) : 0,
  }), [orders, suppliers]);

  const orderTotal = (items=[]) => items.reduce((s,i)=>s+(parseFloat(i.qty)||0)*(parseFloat(i.unitPrice)||0),0);

  const handleCreateSupplier = async () => {
    if (!supForm.name) return toast.error('Supplier name required.');
    setSaving(true);
    try {
      setSuppliers(p=>[{...supForm,_id:String(Date.now()),orderCount:0,totalSpend:0,createdAt:new Date().toISOString()},...p]);
      setCreateSupOpen(false); setSupForm(DEFAULT_SUPPLIER);
      toast.success('Supplier added!');
    } finally { setSaving(false); }
  };

  const handleEditSupplier = async () => {
    setSaving(true);
    try {
      setSuppliers(p=>p.map(s=>s._id===selSup._id?{...s,...supForm}:s));
      setEditSupOpen(false); setSupDetailOpen(false);
      toast.success('Supplier updated!');
    } finally { setSaving(false); }
  };

  const handleCreateOrder = async () => {
    if (!ordForm.supplierId) return toast.error('Select a supplier.');
    setSaving(true);
    try {
      const sup = suppliers.find(s=>s._id===ordForm.supplierId);
      const total = orderTotal(ordForm.items);
      const o = {...ordForm,_id:String(Date.now()),supplierName:sup?.name||'',total,createdAt:new Date().toISOString()};
      setOrders(p=>[o,...p]);
      setCreateOrdOpen(false); setOrdForm(DEFAULT_ORDER);
      toast.success('Purchase order created!');
    } finally { setSaving(false); }
  };

  const updateStatus = (ordId, status) => {
    setOrders(p=>p.map(o=>o._id===ordId?{...o,status,updatedAt:new Date().toISOString()}:o));
    toast.success(`Order marked as ${status}!`);
    setOrdDetailOpen(false);
  };

  const CT = ({active,payload,label}) => { if(!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {typeof p.value==='number'?p.value.toLocaleString():p.value}</p>)}</div>; };
  const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#14b8a6','#f97316'];

  const SupplierForm = ({onSave,label}) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🏢 Supplier Identity</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Company Name" required className="col-span-2"><Input value={supForm.name} onChange={e=>setSF('name',e.target.value)} placeholder="e.g. GreenSeed Nigeria Ltd"/></FormField>
          <FormField label="Supplier Type"><Select value={supForm.type} onChange={e=>setSF('type',e.target.value)}>{SUPPLIER_TYPES.map(t=><option key={t} className="capitalize">{t}</option>)}</Select></FormField>
          <FormField label="Contact Person"><Input value={supForm.contactPerson} onChange={e=>setSF('contactPerson',e.target.value)} placeholder="Full name"/></FormField>
          <FormField label="Phone"><Input value={supForm.phone} onChange={e=>setSF('phone',e.target.value)} prefix="📞"/></FormField>
          <FormField label="Email"><Input type="email" value={supForm.email} onChange={e=>setSF('email',e.target.value)}/></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">📍 Address & Terms</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Address" className="col-span-2"><Input value={supForm.address} onChange={e=>setSF('address',e.target.value)}/></FormField>
          <FormField label="City"><Input value={supForm.city} onChange={e=>setSF('city',e.target.value)}/></FormField>
          <FormField label="Country"><Input value={supForm.country} onChange={e=>setSF('country',e.target.value)}/></FormField>
          <FormField label="Payment Terms"><Select value={supForm.paymentTerms} onChange={e=>setSF('paymentTerms',e.target.value)}>{PAYMENT_TERMS.map(t=><option key={t}>{t.replace('_',' ')}</option>)}</Select></FormField>
          <FormField label="Credit Limit ($)"><Input type="number" value={supForm.creditLimit} onChange={e=>setSF('creditLimit',e.target.value)} prefix="$" min="0"/></FormField>
          <FormField label="Rating (1–5)"><Input type="number" value={supForm.rating} onChange={e=>setSF('rating',e.target.value)} min="0" max="5" step="0.5"/></FormField>
        </div>
      </div>
      <FormField label="Notes"><Textarea value={supForm.notes} onChange={e=>setSF('notes',e.target.value)} rows={2} maxLength={400}/></FormField>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={()=>{setCreateSupOpen(false);setEditSupOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  const addItem = () => setOrdForm(p=>({...p,items:[...p.items,{description:'',qty:1,unit:'kg',unitPrice:0}]}));
  const removeItem = (i) => setOrdForm(p=>({...p,items:p.items.filter((_,idx)=>idx!==i)}));
  const setItem = (i,k,v) => setOrdForm(p=>({...p,items:p.items.map((it,idx)=>idx===i?{...it,[k]:v}:it)}));

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Supply Chain" subtitle="Manage suppliers, purchase orders, deliveries, and procurement spend"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={()=>toast.success('Exported!')}>Export</Button>
          <Button variant="secondary" size="sm" icon={<Plus className="w-4 h-4"/>} onClick={()=>{setSupForm(DEFAULT_SUPPLIER);setCreateSupOpen(true);}}>Add Supplier</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>{setOrdForm(DEFAULT_ORDER);setCreateOrdOpen(true);}}>New Order</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Orders" value={stats.totalOrders} color="blue"/>
        <StatCard label="Pending / Confirmed" value={stats.pending} color="amber"/>
        <StatCard label="In Transit" value={stats.inTransit} color="orange"/>
        <StatCard label="Total Spend" value={`$${stats.totalSpend.toLocaleString()}`} color="green"/>
        <StatCard label="Active Suppliers" value={stats.activeSuppliers} color="teal"/>
        <StatCard label="Avg Rating" value={`${stats.avgRating}★`} color="purple"/>
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'orders',label:'Purchase Orders',count:orders.length},{value:'suppliers',label:'Suppliers',count:suppliers.length},{value:'analytics',label:'Analytics'},{value:'scorecard',label:'⭐ Vendor Scorecard'},{value:'logistics',label:'🚚 Logistics'},{value:'blockchain',label:'🔗 Blockchain'},{value:'carbon_footprint',label:'🌍 Carbon Footprint'},{value:'supplier_dev',label:'🤝 Supplier Dev.'},{value:'risk_intel',label:'⚠️ Risk Intelligence'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {/* ORDERS TAB */}
      {tab === 'orders' && (<>
        <FilterBar filters={[search,filterStatus]} onClear={()=>{setSearch('');setFilterStatus('');}} resultCount={filteredOrders.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search orders..." className="flex-1 min-w-44"/>
          <Select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-36"><option value="">All Status</option>{ORDER_STATUSES.map(s=><option key={s} className="capitalize">{s.replace('_',' ')}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">{['Order #','Supplier','Items','Total','Order Date','Expected','Status','Actions'].map(h=><th key={h} className="px-3 py-2.5 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[rgb(var(--c-border))]">
              {filteredOrders.slice((ordPage-1)*15,ordPage*15).map(o=>(
                <tr key={o._id} className="hover:bg-[rgb(var(--c-bg))] transition cursor-pointer" onClick={()=>{setSelOrd(o);setOrdDetailTab('details');setOrdDetailOpen(true);}}>
                  <td className="px-3 py-3 font-mono font-bold text-[rgb(var(--c-text))]">PO-{o._id.slice(-5).toUpperCase()}</td>
                  <td className="px-3 py-3 font-semibold text-[rgb(var(--c-text))]">{o.supplierName}</td>
                  <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{o.items?.length} item{o.items?.length!==1?'s':''}</td>
                  <td className="px-3 py-3 font-extrabold text-green-600">${(o.total||0).toLocaleString()}</td>
                  <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{o.orderDate}</td>
                  <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{o.expectedDelivery||'—'}</td>
                  <td className="px-3 py-3"><Badge color={STATUS_COLORS[o.status]||'gray'} size="xs">{STATUS_ICONS[o.status]} {o.status.replace('_',' ')}</Badge></td>
                  <td className="px-3 py-3" onClick={e=>e.stopPropagation()}>
                    <div className="flex gap-1">
                      <button onClick={()=>{setSelOrd(o);setOrdDetailTab('details');setOrdDetailOpen(true);}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
                      <button onClick={()=>{setSelOrd(o);setDeleteOpen(true);}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredOrders.length === 0 && <div className="p-8 text-center"><EmptyState icon="📦" title="No orders found" message="Create your first purchase order." action={()=>{setOrdForm(DEFAULT_ORDER);setCreateOrdOpen(true);}} actionLabel="New Order"/></div>}
          <div className="px-4"><Pagination page={ordPage} pages={Math.ceil(filteredOrders.length/15)} total={filteredOrders.length} limit={15} onChange={setOrdPage}/></div>
        </div>
      </>)}

      {/* SUPPLIERS TAB */}
      {tab === 'suppliers' && (<>
        <FilterBar filters={[search,filterType]} onClear={()=>{setSearch('');setFilterType('');}} resultCount={filteredSuppliers.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search suppliers..." className="flex-1 min-w-44"/>
          <Select value={filterType} onChange={e=>setFilterType(e.target.value)} className="w-32"><option value="">All Types</option>{SUPPLIER_TYPES.map(t=><option key={t} className="capitalize">{t}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSuppliers.slice((page-1)*9,page*9).map(s=>(
            <div key={s._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 hover:shadow-lg transition-all group cursor-pointer" onClick={()=>{setSelSup(s);setDetailTab('info');setSupDetailOpen(true);}}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0">{s.name.slice(0,2).toUpperCase()}</div>
                  <div>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{s.name}</p>
                    <Badge color="teal" size="xs" className="capitalize">{s.type}</Badge>
                  </div>
                </div>
                <Badge color={s.active?'green':'gray'} dot size="xs">{s.active?'Active':'Inactive'}</Badge>
              </div>
              <div className="space-y-1.5 text-xs text-[rgb(var(--c-muted))] mb-3">
                {s.contactPerson && <p className="flex items-center gap-1.5"><span>👤</span>{s.contactPerson}</p>}
                {s.phone && <p className="flex items-center gap-1.5"><span>📞</span>{s.phone}</p>}
                {s.city && <p className="flex items-center gap-1.5"><MapPin className="w-3 h-3 shrink-0"/>{s.city}, {s.country}</p>}
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(i=><span key={i} className={i<=Math.round(s.rating||0)?'text-amber-400':'text-gray-300'}>★</span>)}
                  <span className="text-[rgb(var(--c-muted))] ml-1">({s.rating||0})</span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition" onClick={e=>e.stopPropagation()}>
                  <Button variant="secondary" size="xs" icon={<Edit className="w-3 h-3"/>} onClick={()=>{setSelSup(s);setSupForm({...s});setEditSupOpen(true);}}>Edit</Button>
                </div>
              </div>
            </div>
          ))}
          {filteredSuppliers.length===0 && <div className="col-span-full"><EmptyState icon="🏢" title="No suppliers" message="Add your first supplier." action={()=>{setSupForm(DEFAULT_SUPPLIER);setCreateSupOpen(true);}} actionLabel="Add Supplier"/></div>}
        </div>
        {filteredSuppliers.length>9 && <div className="mt-4"><Pagination page={page} pages={Math.ceil(filteredSuppliers.length/9)} total={filteredSuppliers.length} limit={9} onChange={setPage}/></div>}
      </>)}

      {/* ANALYTICS TAB */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Monthly Procurement Spend">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockSpendTrend} barSize={28}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v/1000}k`}/>
                  <Tooltip content={<CT/>}/>
                  <Bar dataKey="spend" name="Spend ($)" fill="#22c55e" radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Spend by Supplier Type">
              <div className="flex items-center gap-6">
                <PieChart width={120} height={120}><Pie data={SUPPLIER_TYPES.map(t=>({name:t,value:orders.filter(o=>{const s=suppliers.find(x=>x._id===o.supplierId);return s?.type===t;}).reduce((s,o)=>s+(o.total||0),0)})).filter(d=>d.value>0)} cx={55} cy={55} innerRadius={32} outerRadius={55} dataKey="value" strokeWidth={0} paddingAngle={2}>{SUPPLIER_TYPES.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie></PieChart>
                <div className="flex-1 space-y-1.5">
                  {SUPPLIER_TYPES.map((t,i)=>{const v=orders.filter(o=>{const s=suppliers.find(x=>x._id===o.supplierId);return s?.type===t;}).reduce((s,o)=>s+(o.total||0),0);if(!v)return null;return(
                    <div key={t} className="flex items-center gap-1.5 text-xs"><span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:COLORS[i%COLORS.length]}}/><span className="capitalize flex-1">{t}</span><span className="font-bold">${v.toLocaleString()}</span></div>
                  );})}
                </div>
              </div>
            </DataCard>
          </div>
          <DataCard title="Order Status Breakdown">
            <div className="grid grid-cols-4 lg:grid-cols-8 gap-3">
              {ORDER_STATUSES.map(s=>{const n=orders.filter(o=>o.status===s).length;return(
                <div key={s} className={`text-center p-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]`}>
                  <p className="text-xl mb-1">{STATUS_ICONS[s]}</p>
                  <p className={`text-xl font-extrabold text-${STATUS_COLORS[s]||'gray'}-600`}>{n}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))] capitalize mt-0.5">{s.replace('_',' ')}</p>
                </div>
              );})}
            </div>
          </DataCard>
          <DataCard title="Top Suppliers by Spend">
            <div className="space-y-3">
              {suppliers.map(s=>{const spend=orders.filter(o=>o.supplierId===s._id&&o.status!=='cancelled').reduce((t,o)=>t+(o.total||0),0);return{...s,spend};}).sort((a,b)=>b.spend-a.spend).slice(0,6).map((s,i)=>(
                <div key={s._id} className="flex items-center gap-3">
                  <span className="text-xs font-extrabold text-[rgb(var(--c-muted))] w-4">#{i+1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-0.5"><span className="font-bold text-[rgb(var(--c-text))]">{s.name}</span><span className="font-extrabold text-green-600">${s.spend.toLocaleString()}</span></div>
                    <ProgressBar value={s.spend} max={Math.max(...suppliers.map(x=>orders.filter(o=>o.supplierId===x._id).reduce((t,o)=>t+(o.total||0),0)),1)} height="h-1.5" color="green"/>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* VENDOR SCORECARD */}
      {tab === 'scorecard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {suppliers.map((sup,i)=>{
              const supOrders=orders.filter(o=>o.supplierId===sup._id);
              const onTime=supOrders.filter(o=>o.status==='delivered'&&(!o.actualDelivery||o.actualDelivery<=o.expectedDelivery)).length;
              const totalDelivered=supOrders.filter(o=>o.status==='delivered').length;
              const deliveryRate=totalDelivered?Math.round((onTime/totalDelivered)*100):0;
              const qualityScore=[92,85,78,94,88,71][i%6];
              const responseScore=[88,92,75,95,82,68][i%6];
              const overallScore=Math.round((deliveryRate+qualityScore+responseScore)/3);
              return(
                <div key={sup._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{sup.name}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{sup.category}</p>
                    </div>
                    <div className="text-center">
                      <p className={`text-3xl font-black ${overallScore>=85?'text-green-600':overallScore>=70?'text-amber-600':'text-red-600'}`}>{overallScore}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Overall</p>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {[['On-Time Delivery',deliveryRate,'green'],['Quality Score',qualityScore,'blue'],['Response Rate',responseScore,'purple']].map(([l,v,c])=>(
                      <div key={l}>
                        <div className="flex justify-between text-[10px] mb-1"><span className="text-[rgb(var(--c-muted))]">{l}</span><span className="font-bold text-[rgb(var(--c-text))]">{v}%</span></div>
                        <ProgressBar value={v} max={100} color={c} height="h-1.5"/>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-[rgb(var(--c-border))] text-[10px]">
                    <span className="text-[rgb(var(--c-muted))]">{supOrders.length} orders</span>
                    <Badge color={overallScore>=85?'green':overallScore>=70?'amber':'red'} size="xs">{overallScore>=85?'Preferred':'Active'}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LOGISTICS TRACKER */}
      {tab === 'logistics' && (
        <div className="space-y-4">
          <DataCard title="🚚 Active Shipments — Real-Time Tracking">
            <div className="space-y-4">
              {orders.filter(o=>o.status==='in_transit'||o.status==='confirmed').slice(0,5).map((o,i)=>{
                const steps=['Order Placed','Supplier Confirmed','Processing','In Transit','Delivered'];
                const currentStep=[1,2,3,4,5][i%5];
                return(
                  <div key={o._id} className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">PO-{o._id?.slice(-5).toUpperCase()} · {o.supplierName}</p>
                        <p className="text-xs text-[rgb(var(--c-muted))]">{o.items?.length||1} items · ${(o.total||0).toLocaleString()}</p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-bold text-[rgb(var(--c-text))]">ETA: {o.expectedDelivery||'TBD'}</p>
                        <Badge color="blue" size="xs">{o.transportMode||'Road'}</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {steps.map((s,idx)=>(
                        <div key={s} className="flex items-center flex-1">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-extrabold shrink-0 ${idx<currentStep?'bg-green-600 text-white':idx===currentStep?'bg-blue-600 text-white':'bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>
                            {idx<currentStep?'✓':idx+1}
                          </div>
                          {idx<steps.length-1&&<div className={`flex-1 h-0.5 mx-1 ${idx<currentStep-1?'bg-green-600':idx===currentStep-1?'bg-blue-400':'bg-[rgb(var(--c-border))]'}`}/>}
                        </div>
                      ))}
                    </div>
                    <p className="text-[9px] text-blue-600 font-bold mt-2">📍 {steps[currentStep-1] || steps[0]}</p>
                  </div>
                );
              })}
              {orders.filter(o=>o.status==='in_transit'||o.status==='confirmed').length===0&&(
                <div className="text-center py-8"><p className="text-3xl">🚚</p><p className="font-bold text-sm mt-2">No active shipments</p></div>
              )}
            </div>
          </DataCard>
        </div>
      )}

      {/* BLOCKCHAIN TAB */}
      {tab === 'blockchain' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔗 Blockchain Purchase Order Verification" message="All purchase orders and supplier contracts can be recorded on-chain for immutable audit trail and dispute resolution." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['On-Chain Orders','4','purple'],['Verified Suppliers','3','green'],['Smart Contracts','2 Active','blue'],['Avg Settlement','1.4 days','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="⛓ Supplier Blockchain Registry">
            <div className="space-y-3">
              {suppliers.slice(0,4).map((s, i) => {
                const verified = i < 3;
                const hash = `0x${Math.abs(s._id?.charCodeAt(0)*997).toString(16).padEnd(4,'a')}...${Math.abs(s._id?.charCodeAt(2)*317).toString(16).padEnd(4,'b')}`;
                return (
                  <div key={s._id} className={`flex items-start gap-4 p-4 rounded-xl border ${verified?'border-purple-200 bg-purple-50/30 dark:bg-purple-900/10':'border-dashed border-[rgb(var(--c-border))]'}`}>
                    <div className="flex-1">
                      <p className="font-extrabold text-xs">{s.name}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.type} · Rating: {s.rating}/5</p>
                      {verified && <p className="text-[9px] font-mono text-purple-600 mt-0.5">Hash: {hash}</p>}
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <Badge color={verified?'purple':'gray'} dot size="xs">{verified?'Verified':'Unverified'}</Badge>
                      {!verified && <Button size="xs" onClick={() => toast.success(`${s.name} recorded on blockchain!`)}>Record</Button>}
                    </div>
                  </div>
                );
              })}
            </div>
          </DataCard>
          <DataCard title="📋 Smart Contract Templates">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {[
                { name:'Standard Purchase Contract', description:'Automated payment release upon delivery confirmation', active:true },
                { name:'Dispute Escrow Contract', description:'Third-party arbitration with automated fund release', active:true },
                { name:'Quality Assurance Bond', description:'Supplier penalty if quality grade falls below threshold', active:false },
              ].map(c => (
                <div key={c.name} className={`p-4 rounded-xl border ${c.active?'border-green-200 bg-green-50 dark:bg-green-900/10':'border-[rgb(var(--c-border))]'}`}>
                  <p className="font-extrabold text-xs mb-1">{c.name}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mb-3">{c.description}</p>
                  <Badge color={c.active?'green':'gray'} size="xs">{c.active?'Deployed':'Template'}</Badge>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* CARBON FOOTPRINT TAB */}
      {tab === 'carbon_footprint' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Supply Chain Footprint','8.4 tCO₂e','red'],['Supplier Emissions','6.1 tCO₂e','amber'],['Transport Emissions','1.8 tCO₂e','orange'],['Scope 3 Offset','2.1 tCO₂e','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌍 Supply Chain Emission Sources">
              <div className="space-y-3 pt-2">
                {[
                  ['Fertilizer Production (Scope 3)','3.2 tCO₂e',38,'red'],
                  ['Pesticide Manufacturing','1.1 tCO₂e',13,'amber'],
                  ['Farm-to-Market Transport','1.8 tCO₂e',21,'orange'],
                  ['Seed & Planting Material','0.8 tCO₂e',10,'amber'],
                  ['Packaging Materials','0.5 tCO₂e',6,'gray'],
                  ['Carbon Sequestration (offset)','-2.1 tCO₂e',0,'green'],
                ].map(([l,v,pct,c]) => (
                  <div key={l}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[rgb(var(--c-muted))]">{l}</span>
                      <span className={`font-bold text-${c}-600`}>{v}</span>
                    </div>
                    {pct > 0 && <ProgressBar value={pct} max={100} color={c} height="h-1.5"/>}
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📈 Supplier Carbon Scorecard">
              <div className="space-y-3">
                {suppliers.slice(0,4).map((s, i) => {
                  const scores = [72, 85, 61, 78];
                  const score = scores[i] || 70;
                  return (
                    <div key={s._id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-bold text-[rgb(var(--c-text))]">{s.name}</span>
                        <span className={`font-extrabold ${score >= 80 ? 'text-green-600' : score >= 65 ? 'text-amber-600' : 'text-red-600'}`}>{score}/100</span>
                      </div>
                      <ProgressBar value={score} max={100} color={score >= 80 ? 'green' : score >= 65 ? 'amber' : 'red'} height="h-2"/>
                    </div>
                  );
                })}
                <p className="text-[10px] text-[rgb(var(--c-muted))] mt-2">Scores based on renewable energy use, packaging practices, and transport emissions.</p>
              </div>
            </DataCard>
          </div>
        </div>
      )}
      <Modal isOpen={ordDetailOpen} onClose={()=>setOrdDetailOpen(false)} title={`Purchase Order: PO-${selOrd?._id?.slice(-5).toUpperCase()}`} subtitle={`Supplier: ${selOrd?.supplierName} · Status: ${selOrd?.status?.replace('_',' ')}`} size="xl">
        {selOrd && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selOrd.status]||'gray'} size="sm">{STATUS_ICONS[selOrd.status]} {selOrd.status.replace('_',' ')}</Badge>
              {selOrd.transportMode && <Badge color="blue" size="sm">🚚 {selOrd.transportMode}</Badge>}
            </div>
            <Tabs tabs={[{value:'details',label:'Details'},{value:'tracking',label:'Tracking'},{value:'actions',label:'Actions'}]} active={ordDetailTab} onChange={setOrdDetailTab} variant="pills"/>
            {ordDetailTab === 'details' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
                  {[['Order Date',selOrd.orderDate,'green'],['Expected',selOrd.expectedDelivery||'—','blue'],['Total',`$${(selOrd.total||0).toLocaleString()}`,'amber'],['Items',selOrd.items?.length,'purple']].map(([l,v,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p><p className={`text-xl font-extrabold text-${c}-600`}>{v}</p></div>
                  ))}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">{['Description','Qty','Unit','Unit Price','Total'].map(h=><th key={h} className="px-3 py-2 text-left font-bold text-[10px] text-[rgb(var(--c-muted))]">{h}</th>)}</tr></thead>
                    <tbody className="divide-y divide-[rgb(var(--c-border))]">
                      {selOrd.items?.map((item,i)=>(
                        <tr key={i} className="hover:bg-[rgb(var(--c-bg))]">
                          <td className="px-3 py-2.5 font-semibold">{item.description}</td>
                          <td className="px-3 py-2.5">{item.qty}</td>
                          <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{item.unit}</td>
                          <td className="px-3 py-2.5">${parseFloat(item.unitPrice||0).toFixed(2)}</td>
                          <td className="px-3 py-2.5 font-extrabold text-green-600">${((parseFloat(item.qty)||0)*(parseFloat(item.unitPrice)||0)).toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="bg-green-50 dark:bg-green-900/20 font-extrabold"><td colSpan={4} className="px-3 py-2.5 text-right text-sm">Total</td><td className="px-3 py-2.5 text-green-600 text-sm">${(selOrd.total||0).toLocaleString()}</td></tr>
                    </tbody>
                  </table>
                </div>
                {selOrd.notes && <p className="text-sm text-[rgb(var(--c-muted))] bg-[rgb(var(--c-bg))] p-3 rounded-xl">{selOrd.notes}</p>}
              </div>
            )}
            {ordDetailTab === 'tracking' && (
              <div className="space-y-3">
                {selOrd.trackingNo && <div className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl"><span className="font-bold text-xs text-[rgb(var(--c-muted))]">Tracking #</span><span className="font-mono text-sm text-[rgb(var(--c-text))]">{selOrd.trackingNo}</span></div>}
                <div className="space-y-2">
                  {ORDER_STATUSES.slice(0, ORDER_STATUSES.indexOf(selOrd.status)+1).map((s,i)=>(
                    <div key={s} className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i===ORDER_STATUSES.indexOf(selOrd.status)?'bg-green-600 text-white':'bg-green-100 dark:bg-green-900/30 text-green-700'}`}>{STATUS_ICONS[s]}</div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-[rgb(var(--c-text))] capitalize">{s.replace('_',' ')}</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))]">{i===ORDER_STATUSES.indexOf(selOrd.status)?'Current status':'Completed'}</p>
                      </div>
                      {i===ORDER_STATUSES.indexOf(selOrd.status) && <Badge color="green" dot size="xs">Current</Badge>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {ordDetailTab === 'actions' && (
              <div className="space-y-3">
                <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase">Update Order Status</p>
                <div className="grid grid-cols-2 gap-2">
                  {ORDER_STATUSES.filter(s=>s!==selOrd.status).map(s=>(
                    <button key={s} onClick={()=>updateStatus(selOrd._id,s)}
                      className={`p-3 rounded-xl border border-[rgb(var(--c-border))] hover:border-${STATUS_COLORS[s]||'gray'}-400 hover:bg-${STATUS_COLORS[s]||'gray'}-50 dark:hover:bg-${STATUS_COLORS[s]||'gray'}-900/20 transition text-left`}>
                      <p className="text-sm">{STATUS_ICONS[s]}</p>
                      <p className="text-xs font-bold text-[rgb(var(--c-text))] capitalize mt-0.5">{s.replace('_',' ')}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* SUPPLIER DETAIL MODAL */}
      <Modal isOpen={supDetailOpen} onClose={()=>setSupDetailOpen(false)} title={selSup?.name} subtitle={`${selSup?.type} · ${selSup?.city||''}`} size="lg">
        {selSup && (
          <div className="space-y-4">
            <Tabs tabs={[{value:'info',label:'Info'},{value:'orders',label:'Orders',count:orders.filter(o=>o.supplierId===selSup._id).length}]} active={detailTab} onChange={setDetailTab} variant="pills"/>
            {detailTab === 'info' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[['Contact',selSup.contactPerson||'—'],['Phone',selSup.phone||'—'],['Email',selSup.email||'—'],['Address',`${selSup.address||'—'}, ${selSup.city||''}`],['Payment Terms',selSup.paymentTerms?.replace('_',' ')||'—'],['Credit Limit',`$${(selSup.creditLimit||0).toLocaleString()}`]].map(([l,v])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p></div>
                  ))}
                </div>
                <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                  <span className="text-2xl">⭐</span>
                  <div><p className="text-xs font-bold text-[rgb(var(--c-text))]">Supplier Rating</p>
                  <div className="flex items-center gap-1">{[1,2,3,4,5].map(i=><span key={i} className={i<=(selSup.rating||0)?'text-amber-400 text-xl':'text-gray-300 text-xl'}>★</span>)}<span className="text-sm font-bold text-amber-600 ml-1">{selSup.rating||0}/5</span></div></div>
                </div>
                {selSup.notes && <p className="text-sm text-[rgb(var(--c-muted))] bg-[rgb(var(--c-bg))] p-3 rounded-xl">{selSup.notes}</p>}
              </div>
            )}
            {detailTab === 'orders' && (
              <div className="space-y-2">
                {orders.filter(o=>o.supplierId===selSup._id).map(o=>(
                  <div key={o._id} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <span className="text-xl">{STATUS_ICONS[o.status]}</span>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-[rgb(var(--c-text))]">PO-{o._id.slice(-5).toUpperCase()}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{o.orderDate} · {o.items?.length} items · <Badge color={STATUS_COLORS[o.status]||'gray'} size="xs">{o.status.replace('_',' ')}</Badge></p>
                    </div>
                    <p className="text-sm font-extrabold text-green-600">${(o.total||0).toLocaleString()}</p>
                  </div>
                ))}
                {orders.filter(o=>o.supplierId===selSup._id).length===0 && <EmptyState icon="📦" title="No orders yet" message={`No purchase orders from ${selSup.name}.`}/>}
              </div>
            )}
            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button icon={<Edit className="w-4 h-4"/>} onClick={()=>{setSupDetailOpen(false);setSupForm({...selSup});setEditSupOpen(true);}}>Edit</Button>
              <Button variant="secondary" icon={<Plus className="w-4 h-4"/>} onClick={()=>{setOrdForm({...DEFAULT_ORDER,supplierId:selSup._id});setSupDetailOpen(false);setCreateOrdOpen(true);}}>New Order</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* CREATE ORDER MODAL */}
      <Modal isOpen={createOrdOpen} onClose={()=>setCreateOrdOpen(false)} title="Create Purchase Order" size="xl">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Supplier" required className="col-span-2">
              <Select value={ordForm.supplierId} onChange={e=>setOF('supplierId',e.target.value)}>
                <option value="">Select Supplier...</option>
                {suppliers.filter(s=>s.active).map(s=><option key={s._id} value={s._id}>{s.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Order Date"><Input type="date" value={ordForm.orderDate} onChange={e=>setOF('orderDate',e.target.value)}/></FormField>
            <FormField label="Expected Delivery"><Input type="date" value={ordForm.expectedDelivery} onChange={e=>setOF('expectedDelivery',e.target.value)}/></FormField>
            <FormField label="Transport Mode"><Select value={ordForm.transportMode} onChange={e=>setOF('transportMode',e.target.value)}>{TRANSPORT_MODES.map(t=><option key={t} className="capitalize">{t}</option>)}</Select></FormField>
            <FormField label="Tracking Number"><Input value={ordForm.trackingNo} onChange={e=>setOF('trackingNo',e.target.value)} placeholder="Optional"/></FormField>
            <FormField label="Delivery Address" className="col-span-2"><Input value={ordForm.deliveryAddress} onChange={e=>setOF('deliveryAddress',e.target.value)} placeholder="Farm address or delivery point"/></FormField>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase">Order Items</p>
              <Button size="xs" variant="secondary" icon={<Plus className="w-3 h-3"/>} onClick={addItem}>Add Item</Button>
            </div>
            <div className="space-y-2">
              {ordForm.items.map((item,i)=>(
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-4"><Input value={item.description} onChange={e=>setItem(i,'description',e.target.value)} placeholder="Item description" className="text-xs"/></div>
                  <div className="col-span-2"><Input type="number" value={item.qty} onChange={e=>setItem(i,'qty',e.target.value)} min="0" step="0.01" placeholder="Qty" className="text-xs"/></div>
                  <div className="col-span-2"><Select value={item.unit} onChange={e=>setItem(i,'unit',e.target.value)} className="text-xs">{['kg','bags','litres','units','tonnes','boxes'].map(u=><option key={u}>{u}</option>)}</Select></div>
                  <div className="col-span-2"><Input type="number" value={item.unitPrice} onChange={e=>setItem(i,'unitPrice',e.target.value)} min="0" step="0.01" prefix="$" placeholder="Price" className="text-xs"/></div>
                  <div className="col-span-1 text-xs font-bold text-green-600">${((parseFloat(item.qty)||0)*(parseFloat(item.unitPrice)||0)).toFixed(0)}</div>
                  <div className="col-span-1 flex justify-end">{ordForm.items.length>1 && <button onClick={()=>removeItem(i)} className="p-1 text-[rgb(var(--c-muted))] hover:text-red-500 transition"><Trash2 className="w-3.5 h-3.5"/></button>}</div>
                </div>
              ))}
            </div>
            <div className="mt-2 pt-2 border-t border-[rgb(var(--c-border))] text-right">
              <span className="text-sm font-extrabold text-green-600">Total: ${orderTotal(ordForm.items).toFixed(2)}</span>
            </div>
          </div>
          <FormField label="Notes"><Textarea value={ordForm.notes} onChange={e=>setOF('notes',e.target.value)} rows={2}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>setCreateOrdOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateOrder} loading={saving} icon={<Package className="w-4 h-4"/>}>Create Order</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={createSupOpen} onClose={()=>setCreateSupOpen(false)} title="Add Supplier" size="xl"><SupplierForm onSave={handleCreateSupplier} label="Add Supplier"/></Modal>
      <Modal isOpen={editSupOpen} onClose={()=>setEditSupOpen(false)} title="Edit Supplier" subtitle={selSup?.name} size="xl"><SupplierForm onSave={handleEditSupplier} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={()=>{setOrders(p=>p.filter(o=>o._id!==selOrd?._id));setDeleteOpen(false);toast.success('Order deleted.');}} title="Delete Order" message={`Delete PO-${selOrd?._id?.slice(-5).toUpperCase()}?`} icon="🗑"/>
      {tab === 'supplier_dev' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤝 Supplier Development Programme" message="Build long-term supplier partnerships, run capacity development programmes, and improve supply reliability." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Strategic Suppliers','8','green'],['In Development','3','teal'],['Avg Supplier Score','84/100','blue'],['Local Sourcing Rate','82%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 Supplier Development Plans">
            <div className="space-y-4">
              {[
                {
                  supplier:'AgroMart Nigeria Ltd', category:'Fertilizer & Chemicals', tier:'Strategic', score:88,
                  initiatives:[
                    { initiative:'Joint bulk purchasing cooperative', status:'active', benefit:'12% cost reduction achieved' },
                    { initiative:'Pre-season price lock-in agreement', status:'active', benefit:'Price stability for 6 months' },
                    { initiative:'Quality certification support (NAFDAC)', status:'in_progress', benefit:'Better product traceability' },
                  ],
                  nextReview:'Nov 15, 2023'
                },
                {
                  supplier:'SeedMaster Ltd', category:'Seeds', tier:'Strategic', score:82,
                  initiatives:[
                    { initiative:'Exclusive FARO 44 seed variety supply', status:'active', benefit:'Consistent rice variety quality' },
                    { initiative:'Trial: New drought-tolerant varieties', status:'in_progress', benefit:'Potential 15% yield uplift' },
                  ],
                  nextReview:'Jan 2024'
                },
                {
                  supplier:'Local Farmers Co-op (organic compost)', category:'Organic Inputs', tier:'Development', score:64,
                  initiatives:[
                    { initiative:'Compost quality improvement training', status:'active', benefit:'Higher organic matter consistency' },
                    { initiative:'Delivery reliability improvement plan', status:'in_progress', benefit:'Reduce lead time from 14d to 5d' },
                    { initiative:'NAFDAC organic certification pathway', status:'planned', benefit:'Premium price eligibility' },
                  ],
                  nextReview:'Oct 30, 2023'
                },
              ].map(s => (
                <div key={s.supplier} className="bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))] overflow-hidden">
                  <div className="flex items-center justify-between p-3.5 border-b border-[rgb(var(--c-border))]">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-extrabold text-sm">{s.supplier}</p>
                        <Badge color={s.tier === 'Strategic' ? 'blue' : 'amber'} size="xs">{s.tier}</Badge>
                      </div>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.category} · Next review: {s.nextReview}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xl font-black ${s.score >= 80 ? 'text-green-600' : 'text-amber-500'}`}>{s.score}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Supplier Score</p>
                    </div>
                  </div>
                  <div className="divide-y divide-[rgb(var(--c-border))]">
                    {s.initiatives.map(i => (
                      <div key={i.initiative} className="flex items-center gap-3 px-3.5 py-2.5">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${i.status === 'active' ? 'bg-green-500' : i.status === 'in_progress' ? 'bg-blue-500 animate-pulse' : 'bg-[rgb(var(--c-border))]'}`}/>
                        <div className="flex-1">
                          <p className="text-[10px] font-semibold">{i.initiative}</p>
                          <p className="text-[9px] text-green-600">{i.benefit}</p>
                        </div>
                        <Badge color={i.status === 'active' ? 'green' : i.status === 'in_progress' ? 'blue' : 'gray'} size="xs">{i.status.replace('_',' ')}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'risk_intel' && (
        <div className="space-y-5">
          <AlertBanner type="warning" title="⚠️ Supply Chain Risk Intelligence" message="Real-time monitoring of risks across your supply chain: supplier financial health, logistics disruptions, geopolitical events, and price volatility." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Risk Alerts','4','red'],['Critical Risks','1','amber'],['Supply Chain Score','72/100','blue'],['Risk Coverage','84% monitored','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-3">
            {[
              { title:'Urea price surge — 28% increase in 3 weeks', category:'Price Risk', severity:'critical', impact:'₦184,000 additional cost if not hedged', affected:'All fields — Q4 fertilizer plans', recommendation:'Lock in current price with AgroMart NOW. Request 6-month price contract.', source:'Global commodity markets + NASC data', time:'Today' },
              { title:'AgroMart Nigeria — delivery delays reported', category:'Supplier Risk', severity:'high', impact:'Planting delayed up to 12 days for Field M', affected:'Field M — Nov planting schedule', recommendation:'Qualify backup supplier (AgriSupply Ltd) for emergency. Expedite Oct order.', source:'Supplier feedback + delivery log', time:'2 days ago' },
              { title:'Fuel shortage reported in Nasarawa State', category:'Logistics Risk', severity:'medium', impact:'Equipment operations cost +15% this week', affected:'Field operations, transport', recommendation:'Top up fuel tanks now (500L minimum reserve). Explore diesel delivery contract.', source:'NNPC bulletin + field reports', time:'3 days ago' },
              { title:'Heavy rains forecast — transport disruption risk', category:'Weather Risk', severity:'medium', impact:'Delayed deliveries to buyers Oct 17–19', affected:'Rice delivery — FoodMart Oct 18', recommendation:'Advance FoodMart delivery to Oct 16. Confirm with logistics partner.', source:'NiMet forecast', time:'Today' },
            ].map(r => (
              <div key={r.title} className={`p-4 rounded-2xl border ${r.severity === 'critical' ? 'border-red-300 bg-red-50/20' : r.severity === 'high' ? 'border-amber-200 bg-amber-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-lg">{r.severity === 'critical' ? '🚨' : r.severity === 'high' ? '⚠️' : 'ℹ️'}</span>
                    <p className="font-extrabold text-sm">{r.title}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0 ml-2">
                    <Badge color={r.severity === 'critical' ? 'red' : r.severity === 'high' ? 'amber' : 'blue'} size="xs">{r.severity}</Badge>
                    <Badge color="gray" size="xs">{r.category}</Badge>
                  </div>
                </div>
                <div className="space-y-1 text-xs mb-2">
                  <p><span className="text-[rgb(var(--c-muted))]">Impact: </span><span className="font-bold text-red-500">{r.impact}</span></p>
                  <p><span className="text-[rgb(var(--c-muted))]">Affected: </span><span>{r.affected}</span></p>
                </div>
                <div className="p-2.5 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl text-[10px] mb-2">
                  <span className="font-bold text-green-700">💡 Action: </span>{r.recommendation}
                </div>
                <div className="flex items-center justify-between text-[9px] text-[rgb(var(--c-muted))]">
                  <span>Source: {r.source}</span>
                  <span>{r.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


      {tab === 'logistics_tracker' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🚚 Logistics & Delivery Tracker" message="Real-time tracking of all outbound deliveries, inbound input supplies, and transport cost management." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Shipments','3','green'],['Deliveries This Week','2 completed','teal'],['Transport Cost/tonne','₦12,400/t avg','amber'],['On-Time Delivery Rate','94.8%','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🚚 Live Delivery Tracking">
            <div className="space-y-4">
              {[
                {id:'DEL-2023-048',type:'outbound',desc:'Rice — 20 bags to FoodMart Garki',vehicle:'Chukwudi Transport — KJA 482 XA',driver:'Ibrahim Musa',departed:'Today 09:15',eta:'Today 11:30',status:'in_transit',lat:9.042,customer:'FoodMart Superstores',value:'₦96,000'},
                {id:'DEL-2023-046',type:'inbound',desc:'AgroMart: Urea 48 bags + NPK 60 bags',vehicle:'AgroMart delivery — AKJ 284 EA',driver:'AgroMart driver',departed:'Today 08:00',eta:'Today 10:00',status:'delivered',customer:'AgroMart Nigeria',value:'₦840,000'},
                {id:'DEL-2023-049',type:'outbound',desc:'Chilli 400kg — export shipment to APC Logistics',vehicle:'Express Haulage — ABC 123 XY',driver:'Tunde Adeyemi',departed:null,eta:'Oct 20 08:00',status:'scheduled',customer:'SpiceWorld UK via APC',value:'$11,200'},
              ].map(d => (
                <div key={d.id} className={`p-4 rounded-2xl border ${d.status==='in_transit'?'border-green-200 bg-green-50/10':d.status==='delivered'?'border-[rgb(var(--c-border))]':'border-blue-200 bg-blue-50/10'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <code className="text-[9px] font-mono">{d.id}</code>
                        <Badge color={d.type==='outbound'?'green':'blue'} size="xs">{d.type}</Badge>
                        <Badge color={d.status==='in_transit'?'green':d.status==='delivered'?'teal':'blue'} dot size="xs">{d.status.replace('_',' ')}</Badge>
                      </div>
                      <p className="font-extrabold text-sm">{d.desc}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{d.vehicle} · Driver: {d.driver}</p>
                    </div>
                    <p className="font-extrabold text-green-600 shrink-0 ml-2">{d.value}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-[10px]">
                    <div><p className="text-[rgb(var(--c-muted))]">Departed</p><p className="font-bold">{d.departed || 'Not yet'}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">ETA</p><p className={`font-bold ${d.status==='in_transit'?'text-green-600':''}`}>{d.eta}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Customer/Supplier</p><p className="font-bold text-[10px] truncate">{d.customer}</p></div>
                  </div>
                  {d.status==='in_transit' && (
                    <div className="mt-2">
                      <div className="flex justify-between text-[9px] mb-1"><span>Farm</span><span className="text-green-600 font-bold">En route</span><span>Destination</span></div>
                      <div className="h-2 bg-[rgb(var(--c-border))] rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full animate-pulse" style={{width:'45%'}}/>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'supplier_scorecard' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⭐ Supplier Performance Scorecard" message="Evaluate supplier performance on quality, delivery reliability, pricing, and relationship to make better procurement decisions." dismissible/>
          <DataCard title="⭐ Supplier Scorecard — Annual Review">
            <DataTable
              columns={[
                {key:'supplier',label:'Supplier'},
                {key:'category',label:'Category',render:v=><Badge color="blue" size="xs">{v}</Badge>},
                {key:'orders',label:'Orders'},
                {key:'on_time',label:'On-Time %',render:v=><span className={`font-bold ${v>=95?'text-green-600':v>=85?'text-amber-500':'text-red-500'}`}>{v}%</span>},
                {key:'quality',label:'Quality Score',render:v=><span className={`font-bold ${v>=9?'text-green-600':v>=7?'text-amber-500':'text-red-500'}`}>{v}/10</span>},
                {key:'price_comp',label:'Price vs Market',render:v=><Badge color={v.startsWith('-')||v==='market'?'green':'red'} size="xs">{v}</Badge>},
                {key:'relationship',label:'Relationship',render:v=><span className="text-amber-400">{'★'.repeat(Math.floor(v))}</span>},
                {key:'recommend',label:'Status',render:v=><Badge color={v==='preferred'?'green':v==='approved'?'blue':'amber'} size="xs">{v}</Badge>},
              ]}
              rows={[
                {supplier:'AgroMart Nigeria',category:'Inputs',orders:18,on_time:89,quality:8.2,price_comp:'+4% vs market',relationship:4.2,recommend:'approved'},
                {supplier:'Bayer CropScience Nigeria',category:'Chemicals',orders:6,on_time:100,quality:9.8,price_comp:'+12% premium',relationship:4.6,recommend:'preferred'},
                {supplier:'SeedMaster Ltd',category:'Seeds',orders:4,on_time:100,quality:9.4,price_comp:'-2% vs market',relationship:4.8,recommend:'preferred'},
                {supplier:'IrriTech Nigeria',category:'Irrigation',orders:3,on_time:96,quality:9.2,price_comp:'market',relationship:4.6,recommend:'preferred'},
                {supplier:'BOA Nigeria (AgriSMEIS)',category:'Finance',orders:1,on_time:100,quality:9.0,price_comp:'5% (best available)',relationship:4.4,recommend:'preferred'},
                {supplier:'Chukwudi Transport',category:'Logistics',orders:24,on_time:92,quality:8.4,price_comp:'-8% vs market',relationship:4.4,recommend:'approved'},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'supplier_scorecard' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⭐ Supplier Performance Scorecards" message="Objective, data-driven evaluation of every supplier based on delivery, quality, pricing, and responsiveness." dismissible/>
          <DataCard title="⭐ Supplier Scorecard — Current Season">
            <DataTable
              columns={[
                {key:'supplier',label:'Supplier',render:(v,r)=><div><p className="font-bold text-xs">{v}</p><p className="text-[8px] text-[rgb(var(--c-muted))]">{r.category}</p></div>},
                {key:'on_time',label:'On-Time Delivery',render:v=><span className={`font-bold ${v>=95?'text-green-600':v>=85?'text-blue-500':'text-red-500'}`}>{v}%</span>},
                {key:'quality',label:'Quality Score',render:v=><span className={`font-bold ${v>=90?'text-green-600':v>=80?'text-blue-500':'text-amber-500'}`}>{v}/100</span>},
                {key:'price_index',label:'Price vs Market',render:v=><span className={`font-bold ${v<=102?'text-green-600':v<=108?'text-amber-500':'text-red-500'}`}>{v}%</span>},
                {key:'response_hrs',label:'Response Time',render:v=><span className={v<=4?'text-green-600':v<=12?'text-amber-500':'text-red-500'}>{v}h avg</span>},
                {key:'issues',label:'Issues (YTD)'},
                {key:'overall',label:'Overall',render:v=><span className={`text-xl font-black ${v>=85?'text-green-600':v>=75?'text-blue-500':'text-amber-500'}`}>{v}</span>},
                {key:'action',sortable:false,label:'Rec.',render:v=><Badge color={v==='preferred'?'green':v==='review'?'amber':'red'} size="xs">{v}</Badge>},
              ]}
              rows={[
                {supplier:'AgroMart Nigeria',category:'Inputs',on_time:96,quality:92,price_index:101,response_hrs:2,issues:1,overall:91,action:'preferred'},
                {supplier:'SeedMaster Ltd',category:'Seeds',on_time:100,quality:98,price_index:104,response_hrs:4,issues:0,overall:94,action:'preferred'},
                {supplier:'Bayer Nigeria',category:'Chemicals',on_time:88,quality:99,price_index:112,response_hrs:8,issues:0,overall:88,action:'preferred'},
                {supplier:'IrriTech Solutions',category:'Equipment',on_time:82,quality:94,price_index:98,response_hrs:12,issues:2,overall:81,action:'review'},
                {supplier:'NNPC Petrol Station',category:'Fuel',on_time:100,quality:100,price_index:100,response_hrs:1,issues:0,overall:97,action:'preferred'},
                {supplier:'DJI Nigeria Distributor',category:'Drone',on_time:74,quality:96,price_index:108,response_hrs:24,issues:1,overall:76,action:'review'},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'logistics_tracker' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🚛 Logistics & Delivery Tracker" message="Real-time tracking of incoming input deliveries and outgoing produce shipments." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Shipments','3','blue'],['Pending Deliveries','2','amber'],['On-Time Rate (30d)','94%','green'],['Delayed Alerts','0','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🚛 Shipment Tracker — Live">
            <div className="space-y-3">
              {[
                {id:'SHIP-OUT-2023-041',type:'outbound',description:'FoodMart delivery — 400 bags rice, 200kg chilli',carrier:'ABC Haulage Ltd',origin:'Farm (Nasarawa)',dest:'FoodMart Garki, Abuja',status:'in_transit',eta:'Today 14:00',driver:'Abubakar Sule',plate:'ABJ-384-HG',contact:'0802-XXX-1234',value:'₦912,000'},
                {id:'SHIP-IN-2023-088',type:'inbound',description:'AgroMart input delivery — 48 bags Urea + 60 bags NPK',carrier:'AgroMart own fleet',origin:'AgroMart Depot, Karu',dest:'Farm (Nasarawa)',status:'scheduled',eta:'Oct 20 10:00',driver:'Pending',plate:'Pending',contact:'0803-XXX-4321',value:'₦840,000'},
                {id:'SHIP-OUT-2023-040',type:'outbound',description:'SpiceWorld UK — 400kg dried chilli (export)',carrier:'DHL Nigeria',origin:'Farm cold store → Lagos port',dest:'SpiceWorld UK, London',status:'customs_clearance',eta:'Nov 5 (UK)',driver:'DHL tracking: 8428482840',plate:'—',contact:'DHL 0700-234-000',value:'$12,000'},
              ].map(s => (
                <div key={s.id} className={`p-4 rounded-2xl border ${s.type==='outbound'?'border-green-200 bg-green-50/10':'border-blue-100'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{s.type==='outbound'?'📤':'📥'}</span>
                      <div>
                        <code className="text-[9px] font-mono text-[rgb(var(--c-muted))]">{s.id}</code>
                        <p className="font-extrabold text-sm">{s.description}</p>
                      </div>
                    </div>
                    <Badge color={s.status==='in_transit'?'blue':s.status==='scheduled'?'teal':s.status==='customs_clearance'?'amber':'green'} dot size="xs">{s.status.replace(/_/g,' ')}</Badge>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[9px]">
                    <div><p className="text-[rgb(var(--c-muted))]">Carrier</p><p className="font-semibold">{s.carrier}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">ETA</p><p className="font-bold text-green-600">{s.eta}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Driver/Tracking</p><p className="font-semibold">{s.driver}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Value</p><p className="font-bold">{s.value}</p></div>
                  </div>
                  <div className="flex gap-1 mt-1.5 text-[9px]">
                    <span className="text-[rgb(var(--c-muted))]">{s.origin}</span>
                    <span className="text-[rgb(var(--c-muted))]">→</span>
                    <span className="font-semibold">{s.dest}</span>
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

const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#14b8a6','#f97316'];
const mockSuppliers = [
  {_id:'sup1',name:'GreenSeed Nigeria Ltd',type:'seed',contactPerson:'Olumide Adewale',phone:'+234 803 111 2222',email:'olumide@greenseed.ng',address:'12 Agric Road',city:'Ibadan',country:'Nigeria',paymentTerms:'net_30',creditLimit:500000,rating:4.5,notes:'Preferred seed supplier. Always delivers on time.',active:true,orderCount:8,totalSpend:128000,createdAt:'2023-01-01T10:00:00Z'},
  {_id:'sup2',name:'Yara Fertilizers West Africa',type:'fertilizer',contactPerson:'Blessing Okafor',phone:'+234 805 333 4444',email:'b.okafor@yara.com',address:'Industrial Zone, Plot 5',city:'Lagos',country:'Nigeria',paymentTerms:'net_15',creditLimit:2000000,rating:4.8,notes:'International supplier. Premium quality NPK.',active:true,orderCount:12,totalSpend:340000,createdAt:'2023-01-10T10:00:00Z'},
  {_id:'sup3',name:'AgroChemicals Ltd',type:'pesticide',contactPerson:'Emmanuel Dike',phone:'+234 806 555 6666',email:'sales@agrochemng.com',address:'42 Chemical Avenue',city:'Kano',country:'Nigeria',paymentTerms:'cod',creditLimit:150000,rating:3.8,notes:'Decent product range. Sometimes slow delivery.',active:true,orderCount:5,totalSpend:68000,createdAt:'2023-02-15T10:00:00Z'},
  {_id:'sup4',name:'FarmTech Equipment Co.',type:'equipment',contactPerson:'Sarah Chen',phone:'+234 807 777 8888',email:'sarah@farmtech.ng',address:'Tech Hub, Unit 7',city:'Abuja',country:'Nigeria',paymentTerms:'net_60',creditLimit:3000000,rating:4.2,notes:'Equipment supplier for tractors and irrigation systems.',active:true,orderCount:3,totalSpend:520000,createdAt:'2023-03-01T10:00:00Z'},
  {_id:'sup5',name:'PackRight Solutions',type:'packaging',contactPerson:'Fatima Musa',phone:'+234 808 999 0000',email:'fatima@packright.ng',address:'Packaging Estate',city:'Port Harcourt',country:'Nigeria',paymentTerms:'prepaid',creditLimit:80000,rating:4.0,notes:'PP bags and cartons for harvest packaging.',active:true,orderCount:6,totalSpend:42000,createdAt:'2023-04-01T10:00:00Z'},
];
const mockOrders = [
  {_id:'ord001',supplierId:'sup1',supplierName:'GreenSeed Nigeria Ltd',orderDate:'2023-10-01',expectedDelivery:'2023-10-08',status:'delivered',items:[{description:'Hybrid Maize Seed',qty:200,unit:'kg',unitPrice:180},{description:'Tomato Seedlings',qty:1000,unit:'units',unitPrice:0.5}],total:36500,transportMode:'road',trackingNo:'TRK-2023-001',notes:'Priority order for Q4 planting season.',deliveryAddress:'Farm Gate, Ibadan Road',createdAt:'2023-10-01T10:00:00Z'},
  {_id:'ord002',supplierId:'sup2',supplierName:'Yara Fertilizers West Africa',orderDate:'2023-10-02',expectedDelivery:'2023-10-12',status:'in_transit',items:[{description:'NPK 15-15-15',qty:2000,unit:'kg',unitPrice:220},{description:'Urea 46%',qty:1000,unit:'kg',unitPrice:185}],total:625000,transportMode:'road',trackingNo:'TRK-2023-002',notes:'Main fertilizer order for Oct–Nov season.',deliveryAddress:'Farm Store, Main Gate',createdAt:'2023-10-02T10:00:00Z'},
  {_id:'ord003',supplierId:'sup3',supplierName:'AgroChemicals Ltd',orderDate:'2023-10-03',expectedDelivery:'2023-10-10',status:'confirmed',items:[{description:'Cypermethrin 10%',qty:50,unit:'litres',unitPrice:1200},{description:'Mancozeb Fungicide',qty:100,unit:'kg',unitPrice:850}],total:145000,transportMode:'road',trackingNo:'',notes:'',deliveryAddress:'',createdAt:'2023-10-03T10:00:00Z'},
  {_id:'ord004',supplierId:'sup5',supplierName:'PackRight Solutions',orderDate:'2023-09-28',expectedDelivery:'2023-10-05',status:'delivered',items:[{description:'PP Bags 50kg',qty:500,unit:'units',unitPrice:80}],total:40000,transportMode:'road',trackingNo:'TRK-2023-003',notes:'For harvest packaging.',deliveryAddress:'Farm Store',createdAt:'2023-09-28T10:00:00Z'},
  {_id:'ord005',supplierId:'sup1',supplierName:'GreenSeed Nigeria Ltd',orderDate:'2023-10-05',expectedDelivery:'2023-10-15',status:'pending',items:[{description:'Cabbage F1 Seeds',qty:5,unit:'kg',unitPrice:45000},{description:'Chilli Pepper Seeds',qty:3,unit:'kg',unitPrice:32000}],total:321000,transportMode:'road',trackingNo:'',notes:'For Q4 planting.',deliveryAddress:'',createdAt:'2023-10-05T10:00:00Z'},
];
const mockSpendTrend = [{month:'Jun',spend:82000},{month:'Jul',spend:124000},{month:'Aug',spend:96000},{month:'Sep',spend:185000},{month:'Oct',spend:47500}];
