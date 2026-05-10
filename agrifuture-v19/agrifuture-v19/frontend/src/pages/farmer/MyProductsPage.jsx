import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { productsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, ConfirmDialog, Tabs, SearchInput, FilterBar, Pagination } from '../../components/ui/index.jsx';

const CATS = ['grain','vegetable','fruit','legume','tuber','spice','livestock','dairy','processed','herbs','nuts','oilseed','root','other'];
const GRADES = ['A','B','C','export','premium','standard','processing','organic'];
const UNITS = ['kg','tonne','bag (50kg)','bag (25kg)','crate','bunch','piece','litre'];
const STATUS_META = {
  approved:         { color:'green',  icon:'✅', label:'Live' },
  pending_approval: { color:'amber',  icon:'⏳', label:'Pending' },
  rejected:         { color:'red',    icon:'❌', label:'Rejected' },
  archived:         { color:'gray',   icon:'🗄️', label:'Archived' },
};
const DEMO = [
  { _id:'p1', name:'Rice FARO 44 (Milled)', category:'grain', grade:'A', pricePerUnit:4800, unit:'50kg bags', availableQty:120, status:'approved', views:284, totalOrders:18, averageRating:4.8, reviewCount:14, isOrganic:false, location:{state:'Nasarawa'}, harvestDate:'2023-09-01', coverImage:'', negotiable:false, minimumOrder:1, tags:['staple','milled'] },
  { _id:'p2', name:'Dried Red Chilli (Cayenne)', category:'spice', grade:'premium', pricePerUnit:2400, unit:'kg', availableQty:280, status:'approved', views:142, totalOrders:9, averageRating:4.6, reviewCount:7, isOrganic:true, location:{state:'Plateau'}, harvestDate:'2023-09-15', coverImage:'', negotiable:true, minimumOrder:5, tags:['spicy','export'] },
  { _id:'p3', name:'Moringa Powder (Organic)', category:'herbs', grade:'organic', pricePerUnit:3800, unit:'kg', availableQty:60, status:'pending_approval', views:0, totalOrders:0, averageRating:0, reviewCount:0, isOrganic:true, location:{state:'Nasarawa'}, harvestDate:'2023-10-01', coverImage:'', negotiable:false, minimumOrder:1, tags:['organic','health'] },
  { _id:'p4', name:'Irish Potato Grade B', category:'tuber', grade:'B', pricePerUnit:680, unit:'kg', availableQty:4, status:'approved', views:89, totalOrders:5, averageRating:4.2, reviewCount:3, isOrganic:false, location:{state:'Plateau'}, harvestDate:'2023-08-20', coverImage:'', negotiable:false, minimumOrder:50, tags:[] },
  { _id:'p5', name:'Soybean Export Grade', category:'legume', grade:'export', pricePerUnit:1200, unit:'kg', availableQty:0, status:'approved', views:61, totalOrders:3, averageRating:4.5, reviewCount:2, isOrganic:false, location:{state:'Benue'}, harvestDate:'2023-08-10', coverImage:'', negotiable:true, minimumOrder:100, tags:['export'] },
  { _id:'p6', name:'Scotch Bonnet Fresh', category:'spice', grade:'A', pricePerUnit:900, unit:'kg', availableQty:180, status:'rejected', views:0, totalOrders:0, averageRating:0, reviewCount:0, isOrganic:false, location:{state:'Plateau'}, harvestDate:'2023-10-05', coverImage:'', negotiable:false, minimumOrder:10, rejectionReason:'Photos too dark — resubmit with clear daylight photos and moisture certificate', tags:[] },
];
const EMPTY = { name:'', category:'grain', grade:'standard', pricePerUnit:'', unit:'kg', availableQty:'', minimumOrder:'1', description:'', isOrganic:false, negotiable:false, location:{state:'',city:''}, harvestDate:'', moistureContent:'', storageTemp:'ambient', packagingType:'', certifications:'', tags:'' };

const CAT_ICON = {grain:'🌾',spice:'🌶️',tuber:'🥔',herbs:'🌿',legume:'🫘',processed:'🥫',vegetable:'🥦',fruit:'🍎',nuts:'🥜',dairy:'🥛',livestock:'🐄',other:'📦'};

export default function MyProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState(DEMO);
  const [stats, setStats]   = useState({ total:6, approved:4, pending:1, lowStock:2, totalViews:576 });
  const [loading, setLoading] = useState(false);
  const [tab, setTab]       = useState('all');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen]   = useState(false);
  const [editP, setEditP]       = useState(null);
  const [deleteP, setDeleteP]   = useState(null);
  const [viewP, setViewP]       = useState(null);
  const [stockModal, setStockModal] = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [stockQty, setStockQty] = useState('');
  const [stockOp, setStockOp]   = useState('set');

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [pRes, sRes] = await Promise.all([productsApi.getMine(), productsApi.getStats()]);
      if (pRes.data?.data?.products?.length) setProducts(pRes.data.data.products);
      if (sRes.data?.data) setStats(sRes.data.data);
      setLoading(false);
    })();
  }, []);

  const filtered = products.filter(p => {
    const matchTab = tab==='all' ? true : tab==='low_stock' ? p.availableQty<20 : p.status===tab;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.tags||[]).some(t=>t.includes(search.toLowerCase()));
    return matchTab && matchSearch;
  });

  const openEdit = (p) => { setEditP(p); setForm({ ...EMPTY, ...p, pricePerUnit:p.pricePerUnit, availableQty:p.availableQty, minimumOrder:p.minimumOrder||1, certifications:(p.certifications||[]).join(', '), tags:(p.tags||[]).join(', '), location:p.location||{state:'',city:''} }); };

  const handleSave = async () => {
    if (!form.name || !form.pricePerUnit || !form.availableQty) return toast.error('Name, price, and quantity are required.');
    setSaving(true);
    const payload = { ...form, pricePerUnit:Number(form.pricePerUnit), availableQty:Number(form.availableQty), minimumOrder:Number(form.minimumOrder||1), certifications:form.certifications?form.certifications.split(',').map(s=>s.trim()).filter(Boolean):[], tags:form.tags?form.tags.split(',').map(s=>s.trim()).filter(Boolean):[] };
    const res = editP ? await productsApi.update(editP._id, payload) : await productsApi.create(payload);
    setSaving(false);
    if (res.error) return toast.error(res.error);
    toast.success(editP ? 'Product updated — resubmitted for approval.' : '🎉 Product submitted for admin approval!');
    const updated = res.data?.data?.product;
    if (updated) setProducts(p => editP ? p.map(x=>x._id===updated._id?updated:x) : [updated,...p]);
    setAddOpen(false); setEditP(null); setForm(EMPTY);
  };

  const handleStock = async () => {
    if (!stockModal || !stockQty) return;
    const res = await productsApi.updateStock(stockModal._id, { qty:Number(stockQty), operation:stockOp });
    if (res.error) return toast.error(res.error);
    const newQty = stockOp==='add' ? stockModal.availableQty + Number(stockQty) : Number(stockQty);
    toast.success(`Stock updated to ${newQty} ${stockModal.unit}`);
    setProducts(p => p.map(x=>x._id===stockModal._id?{...x,availableQty:newQty}:x));
    setStockModal(null); setStockQty(''); setStockOp('set');
  };

  const handleArchive = async () => {
    if (!deleteP) return;
    const res = await productsApi.archive(deleteP._id);
    if (res.error) return toast.error(res.error);
    toast.success('Product archived.');
    setProducts(p => p.map(x=>x._id===deleteP._id?{...x,status:'archived'}:x));
    setDeleteP(null);
  };

  const F = ({ label, name, type='text', required, half, children }) => (
    <div className={half ? '' : ''}>
      <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}{required&&<span className="text-red-500 ml-0.5">*</span>}</label>
      {children || <input type={type} value={form[name]||''} onChange={e=>setForm(f=>({...f,[name]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition"/>}
    </div>
  );

  const Sel = ({ label, name, opts }) => (
    <div>
      <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>
      <select value={form[name]} onChange={e=>setForm(f=>({...f,[name]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition capitalize">
        {opts.map(o=><option key={o} value={o} className="capitalize">{o}</option>)}
      </select>
    </div>
  );

  const statusCounts = { all:products.length, approved:products.filter(p=>p.status==='approved').length, pending_approval:products.filter(p=>p.status==='pending_approval').length, low_stock:products.filter(p=>p.availableQty<20&&p.status==='approved').length, rejected:products.filter(p=>p.status==='rejected').length, archived:products.filter(p=>p.status==='archived').length };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black tracking-tight">🌾 My Products</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage your marketplace listings · All need admin approval before going live</p></div>
        <Button onClick={()=>{setForm(EMPTY);setEditP(null);setAddOpen(true);}}>➕ Add Product</Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPICard title="Total Listings" value={stats.total||products.length} icon="📦" color="blue"/>
        <KPICard title="Live & Approved" value={stats.approved||statusCounts.approved} icon="✅" color="green" trendValue="+2" trend="up"/>
        <KPICard title="Pending Review" value={stats.pending||statusCounts.pending_approval} icon="⏳" color="amber"/>
        <KPICard title="Low / Out of Stock" value={stats.lowStock||statusCounts.low_stock} icon="⚠️" color="red" subtitle="<20 units"/>
        <KPICard title="Total Views" value={(stats.totalViews||products.reduce((s,p)=>s+(p.views||0),0)).toLocaleString()} icon="👁️" color="teal"/>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {[['all','All'],['approved','✅ Live'],['pending_approval','⏳ Pending'],['low_stock','⚠️ Low Stock'],['rejected','❌ Rejected'],['archived','🗄️ Archived']].map(([v,l])=>(
            <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-[11px] font-bold rounded-xl transition ${tab===v?'bg-green-600 text-white shadow-sm':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l} ({statusCounts[v]||0})</button>
          ))}
        </div>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products or tags…" className="flex-1 min-w-40 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
      </div>

      {/* Rejection notices */}
      {filtered.filter(p=>p.status==='rejected'&&p.rejectionReason).map(p=>(
        <div key={p._id} className="bg-red-50 dark:bg-red-900/10 border border-red-200 rounded-2xl p-4">
          <p className="text-sm font-bold text-red-700 mb-1">❌ "{p.name}" was rejected</p>
          <p className="text-xs text-red-600">{p.rejectionReason}</p>
          <button onClick={()=>openEdit(p)} className="mt-2 text-xs font-bold bg-red-100 text-red-700 px-3 py-1 rounded-xl hover:bg-red-200 transition">Fix & Resubmit →</button>
        </div>
      ))}

      {/* Product grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(p => {
          const sm = STATUS_META[p.status] || STATUS_META.archived;
          const isLow = p.availableQty > 0 && p.availableQty < 20;
          return (
          <div key={p._id} className="group bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-lg hover:border-green-200 dark:hover:border-green-800 transition-all duration-200 overflow-hidden">
            <div className={`h-28 flex items-center justify-center relative ${p.status==='approved'?'bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20':p.status==='rejected'?'bg-red-50/50 dark:bg-red-900/10':'bg-[rgb(var(--c-bg))]'}`}>
              <span className="text-5xl opacity-30">{CAT_ICON[p.category]||'📦'}</span>
              <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                <Badge color={sm.color} size="xs" dot>{sm.icon} {sm.label}</Badge>
                {p.isOrganic && <Badge color="lime" size="xs">🌿 Organic</Badge>}
                {p.negotiable && <Badge color="blue" size="xs">💬 Negotiate</Badge>}
              </div>
              {isLow && <div className="absolute bottom-2 left-2"><Badge color="amber" size="xs" pulse>⚠️ Low Stock</Badge></div>}
              {p.availableQty===0 && p.status==='approved' && <div className="absolute bottom-2 left-2"><Badge color="red" size="xs">Out of Stock</Badge></div>}
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1 min-w-0 pr-2">
                  <h3 className="font-extrabold text-sm leading-tight">{p.name}</h3>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] capitalize">{p.category} · Grade {p.grade} · {p.location?.state}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-lg font-extrabold text-green-600">₦{Number(p.pricePerUnit).toLocaleString()}</span>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">/{p.unit}</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1 mb-3">
                {[['📦',`${p.availableQty}`],['👁️',p.views||0],['📋',p.totalOrders||0],['⭐',p.averageRating>0?p.averageRating.toFixed(1):'—']].map(([icon,val],i)=>(
                  <div key={i} className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5 text-center">
                    <p className="text-[8px] text-[rgb(var(--c-muted))]">{icon}</p>
                    <p className="text-[10px] font-bold">{val}</p>
                  </div>
                ))}
              </div>
              {/* min order + tags */}
              <div className="flex gap-1 flex-wrap mb-3">
                <Badge color="gray" size="xs">Min: {p.minimumOrder} {p.unit}</Badge>
                {(p.tags||[]).slice(0,2).map(t=><Badge key={t} color="gray" size="xs">#{t}</Badge>)}
              </div>
              <div className="flex gap-2">
                <button onClick={()=>setViewP(p)} className="flex-1 py-2 text-[10px] font-bold rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">Details</button>
                <button onClick={()=>openEdit(p)} className="flex-1 py-2 text-[10px] font-bold rounded-xl bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 transition">Edit</button>
                {p.status==='approved' && <button onClick={()=>{setStockModal(p);setStockQty(String(p.availableQty));setStockOp('set');}} className="py-2 px-3 text-[10px] font-bold rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 transition">📦 Stock</button>}
                {p.status!=='archived' && <button onClick={()=>setDeleteP(p)} className="py-2 px-2.5 text-[10px] font-bold rounded-xl bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 transition">🗄️</button>}
              </div>
            </div>
          </div>
          );
        })}
        {/* Add card */}
        <button onClick={()=>{setForm(EMPTY);setEditP(null);setAddOpen(true);}} className="border-2 border-dashed border-[rgb(var(--c-border))] rounded-2xl flex flex-col items-center justify-center gap-3 p-8 hover:border-green-400 hover:bg-green-50/30 dark:hover:bg-green-900/10 transition group min-h-[260px]">
          <div className="w-14 h-14 rounded-2xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">➕</div>
          <div className="text-center"><p className="font-bold text-sm">Add New Product</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Submit for admin approval</p></div>
        </button>
      </div>

      {/* ── Add/Edit Modal ── */}
      <Modal isOpen={addOpen||!!editP} onClose={()=>{setAddOpen(false);setEditP(null);}} title={editP?`✏️ Edit: ${editP.name}`:'➕ Add New Product'} size="xl"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>{setAddOpen(false);setEditP(null);}}>Cancel</Button><Button onClick={handleSave} loading={saving}>{editP?'Save Changes':'Submit for Approval'}</Button></div>}>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><F label="Product Name" name="name" required/></div>
          <Sel label="Category" name="category" opts={CATS}/>
          <Sel label="Grade" name="grade" opts={GRADES}/>
          <F label="Price per Unit (₦)" name="pricePerUnit" type="number" required/>
          <Sel label="Unit of Measurement" name="unit" opts={UNITS}/>
          <F label="Available Quantity" name="availableQty" type="number" required/>
          <F label="Minimum Order" name="minimumOrder" type="number"/>
          <F label="State" name=""><input value={form.location?.state||''} onChange={e=>setForm(f=>({...f,location:{...f.location,state:e.target.value}}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/></F>
          <F label="City / LGA" name=""><input value={form.location?.city||''} onChange={e=>setForm(f=>({...f,location:{...f.location,city:e.target.value}}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/></F>
          <F label="Harvest Date" name="harvestDate" type="date"/>
          <F label="Moisture Content (%)" name="moistureContent" type="number"/>
          <div className="col-span-2"><F label="Certifications (comma-separated)" name="certifications"/></div>
          <div className="col-span-2"><F label="Tags (comma-separated, e.g. organic,export,fresh)" name="tags"/></div>
          <div className="col-span-2"><F label="Description" name="description"><textarea value={form.description||''} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={3} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 resize-none"/></F></div>
          <div className="flex gap-6">
            {[['isOrganic','🌿 Certified Organic'],['negotiable','💬 Price Negotiable']].map(([key,label])=>(
              <div key={key} className="flex items-center gap-2">
                <button onClick={()=>setForm(f=>({...f,[key]:!f[key]}))} className={`w-10 h-5 rounded-full transition-colors relative ${form[key]?'bg-green-500':'bg-gray-200 dark:bg-gray-700'}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form[key]?'left-5':'left-0.5'}`}/></button>
                <span className="text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* ── Stock Update Modal ── */}
      <Modal isOpen={!!stockModal} onClose={()=>setStockModal(null)} title={`📦 Update Stock — ${stockModal?.name}`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setStockModal(null)}>Cancel</Button><Button onClick={handleStock}>Update Stock</Button></div>}>
        <div className="space-y-4">
          <div className="flex gap-2">
            {[['set','Set Exact'],['add','Add to Stock']].map(([v,l])=>(
              <button key={v} onClick={()=>setStockOp(v)} className={`flex-1 py-2.5 text-sm font-bold rounded-xl border-2 transition ${stockOp===v?'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700':'border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
            ))}
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{stockOp==='set'?'New Quantity':'Quantity to Add'} ({stockModal?.unit})</label>
            <input type="number" value={stockQty} onChange={e=>setStockQty(e.target.value)} className="w-full px-4 py-3 text-xl font-extrabold rounded-xl border-2 border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:border-green-500 text-center"/>
          </div>
          <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-xs text-[rgb(var(--c-muted))] text-center">Current: <strong>{stockModal?.availableQty} {stockModal?.unit}</strong> → New: <strong className="text-green-600">{stockOp==='add'?(stockModal?.availableQty||0)+Number(stockQty||0):Number(stockQty||0)} {stockModal?.unit}</strong></div>
        </div>
      </Modal>

      {/* ── View Modal ── */}
      <Modal isOpen={!!viewP} onClose={()=>setViewP(null)} title={viewP?.name||''} size="lg">
        {viewP && (
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap"><Badge color={STATUS_META[viewP.status]?.color||'gray'} dot>{STATUS_META[viewP.status]?.icon} {STATUS_META[viewP.status]?.label}</Badge>{viewP.isOrganic&&<Badge color="lime">🌿 Organic</Badge>}{viewP.negotiable&&<Badge color="blue">💬 Negotiable</Badge>}</div>
            <div className="grid grid-cols-2 gap-3">
              {[['Category',viewP.category],['Grade',viewP.grade],['Price',`₦${Number(viewP.pricePerUnit).toLocaleString()}/${viewP.unit}`],['Stock',`${viewP.availableQty} ${viewP.unit}`],['Min Order',`${viewP.minimumOrder} ${viewP.unit}`],['Views',viewP.views||0],['Orders',viewP.totalOrders||0],['Rating',viewP.averageRating>0?`${viewP.averageRating}★ (${viewP.reviewCount})`:'No reviews'],['Location',viewP.location?.state],['Harvest',viewP.harvestDate?new Date(viewP.harvestDate).toLocaleDateString():'—']].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase tracking-wider mb-0.5">{k}</p><p className="font-bold text-sm capitalize">{v}</p></div>
              ))}
            </div>
            {viewP.description&&<div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-1">Description</p><p className="text-sm">{viewP.description}</p></div>}
            {viewP.rejectionReason&&<div className="bg-red-50 dark:bg-red-900/10 border border-red-200 rounded-xl p-3"><p className="text-[9px] text-red-600 uppercase font-bold mb-1">Rejection Reason</p><p className="text-sm text-red-700">{viewP.rejectionReason}</p></div>}
            <div className="flex gap-3"><Button onClick={()=>{setViewP(null);openEdit(viewP);}} fullWidth>✏️ Edit Product</Button></div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={!!deleteP} onClose={()=>setDeleteP(null)} onConfirm={handleArchive} title="Archive Product?" message={`"${deleteP?.name}" will be hidden from the marketplace. Stock and history are preserved.`} confirmLabel="Archive" variant="danger"/>
    </div>
  );
}
