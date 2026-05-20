import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const DEMO_FARMERS=[
  {_id:'f1',name:'Emeka Obi',farmerProfile:{farmName:'Agrifuture Farm',farmState:'Nasarawa',farmLocation:'Karu, Nasarawa',rating:4.9,totalSales:124,primaryCrops:['grain','spice','herbs'],verified:true,farmSize:45,certifications:['organic','grade_a','globalGAP'],bio:'Expert rice & spice farmer with 12 years experience.',totalRevenue:11080000,sustainabilityScore:82},phone:'0801234001',email:'emeka@agrifuture.ng'},
  {_id:'f2',name:'Adamu Sule',farmerProfile:{farmName:'Plateau Veg Farm',farmState:'Plateau',farmLocation:'Jos, Plateau',rating:4.7,totalSales:68,primaryCrops:['vegetable','fruit'],verified:true,farmSize:12,certifications:['gap'],bio:'Fresh vegetable specialist, supply to major Lagos markets.',totalRevenue:4200000,sustainabilityScore:75},phone:'0802234002',email:'adamu@plateauveg.ng'},
  {_id:'f3',name:'Chinwe Obiora',farmerProfile:{farmName:'Benue Bean Farm',farmState:'Benue',farmLocation:'Makurdi, Benue',rating:4.5,totalSales:42,primaryCrops:['legume','grain'],verified:false,farmSize:28,certifications:[],bio:'Legume specialist. Seasonal availability Jun–Nov.',totalRevenue:2800000,sustainabilityScore:60},phone:'0803234003',email:'chinwe@benuefarm.ng'},
  {_id:'f4',name:'Yakubu Lawan',farmerProfile:{farmName:'Kano Grain Ltd',farmState:'Kano',farmLocation:'Kano, Kano',rating:4.8,totalSales:96,primaryCrops:['grain','oilseed'],verified:true,farmSize:80,certifications:['export','grade_a'],bio:'Northern Nigeria grain exporter with ISO-compliant storage.',totalRevenue:9600000,sustainabilityScore:78},phone:'0804234004',email:'yakubu@kanograin.ng'},
  {_id:'f5',name:'Adeola Fashola',farmerProfile:{farmName:'SpiceWorld Supply',farmState:'Oyo',farmLocation:'Ibadan, Oyo',rating:4.6,totalSales:54,primaryCrops:['spice','herbs'],verified:true,farmSize:18,certifications:['organic'],bio:'Organic spice farm. Export-ready packaging available.',totalRevenue:5400000,sustainabilityScore:88},phone:'0805234005',email:'adeola@spiceworld.ng'},
  {_id:'f6',name:'Ngozi Eze',farmerProfile:{farmName:'Enugu Roots Farm',farmState:'Enugu',farmLocation:'Enugu, Enugu',rating:4.4,totalSales:31,primaryCrops:['tuber','root'],verified:true,farmSize:20,certifications:[],bio:'Yam and cassava specialist. Ready for large contract orders.',totalRevenue:1800000,sustainabilityScore:65},phone:'0806234006',email:'ngozi@enuguroots.ng'},
];

const CROP_ICONS={grain:'🌾',spice:'🌶️',vegetable:'🥦',fruit:'🍎',legume:'🫘',tuber:'🥔',root:'🥕',herbs:'🌿',oilseed:'🫙'};
const STATES=['FCT','Lagos','Kano','Nasarawa','Plateau','Benue','Oyo','Enugu','Rivers','Kaduna','Ogun','Anambra'];

export default function SupplierDirectoryPage() {
  const {toast}=useToast();
  const [farmers,setFarmers]=useState(DEMO_FARMERS);
  const [search,setSearch]=useState('');
  const [stateFilter,setStateFilter]=useState('');
  const [cropFilter,setCropFilter]=useState('');
  const [verifiedOnly,setVerifiedOnly]=useState(false);
  const [sortBy,setSortBy]=useState('rating');
  const [profile,setProfile]=useState(null);
  const [enquireModal,setEnquireModal]=useState(null);
  const [quoteModal,setQuoteModal]=useState(null);
  const [enquireForm,setEnquireForm]=useState({message:'',phone:'',preferredContact:'email'});
  const [quoteForm,setQuoteForm]=useState({product:'',qtyKg:'',neededBy:'',deliveryState:'',notes:''});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{
    const params=new URLSearchParams();
    if(search)params.set('search',search); if(stateFilter)params.set('state',stateFilter); if(cropFilter)params.set('crop',cropFilter); if(verifiedOnly)params.set('verified','true'); params.set('sort',sortBy);
    fetch(`/api/supplier-directory?${params}`,{credentials:'include'}).then(r=>r.json()).then(d=>{if(d.data?.farmers?.length)setFarmers(d.data.farmers);}).catch(()=>{});
  },[search,stateFilter,cropFilter,verifiedOnly,sortBy]);

  const filtered=farmers.filter(f=>{
    const fp=f.farmerProfile||{};
    return (!search||(f.name+' '+(fp.farmName||'')).toLowerCase().includes(search.toLowerCase()))&&(!stateFilter||fp.farmState===stateFilter)&&(!cropFilter||(fp.primaryCrops||[]).includes(cropFilter))&&(!verifiedOnly||fp.verified);
  }).sort((a,b)=>{
    if(sortBy==='rating') return (b.farmerProfile?.rating||0)-(a.farmerProfile?.rating||0);
    if(sortBy==='sales')  return (b.farmerProfile?.totalSales||0)-(a.farmerProfile?.totalSales||0);
    return 0;
  });

  const sendEnquiry=async()=>{
    if(!enquireModal||!enquireForm.message) return toast.error('Please enter a message');
    setSaving(true);
    await fetch(`/api/supplier-directory/${enquireModal._id}/enquire`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(enquireForm)});
    toast.success(`Enquiry sent to ${enquireModal.name}!`); setEnquireModal(null); setEnquireForm({message:'',phone:'',preferredContact:'email'}); setSaving(false);
  };
  const sendQuote=async()=>{
    if(!quoteModal||!quoteForm.product||!quoteForm.qtyKg) return toast.error('Product and quantity required');
    setSaving(true);
    await fetch(`/api/supplier-directory/${quoteModal._id}/request-quote`,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(quoteForm)});
    toast.success(`Quote request sent to ${quoteModal.name}!`); setQuoteModal(null); setQuoteForm({product:'',qtyKg:'',neededBy:'',deliveryState:'',notes:''}); setSaving(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🌾 Supplier Directory</h1><p className="text-sm text-[rgb(var(--c-muted))]">Find verified farmers · Request quotes · Build supply relationships</p></div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[rgb(var(--c-muted))]">{filtered.length} supplier{filtered.length!==1?'s':''} found</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-blue-500/30 w-44" placeholder="🔍 Search name or farm…" value={search} onChange={e=>setSearch(e.target.value)}/>
        <select className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]" value={stateFilter} onChange={e=>setStateFilter(e.target.value)}><option value="">All States</option>{STATES.map(s=><option key={s}>{s}</option>)}</select>
        <select className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]" value={cropFilter} onChange={e=>setCropFilter(e.target.value)}><option value="">All Crops</option>{Object.keys(CROP_ICONS).map(c=><option key={c} value={c}>{CROP_ICONS[c]} {c}</option>)}</select>
        <select className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]" value={sortBy} onChange={e=>setSortBy(e.target.value)}><option value="rating">Sort: Rating</option><option value="sales">Sort: Orders</option></select>
        <button onClick={()=>setVerifiedOnly(v=>!v)} className={`px-3 py-2 text-sm rounded-xl border-2 font-semibold transition ${verifiedOnly?'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/30':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>✅ Verified Only</button>
      </div>

      {/* Supplier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(f=>{
          const fp=f.farmerProfile||{};
          return (
            <div key={f._id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-md transition flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white font-black text-lg shrink-0">{f.name[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap"><span className="font-bold truncate">{fp.farmName||f.name}</span>{fp.verified&&<Badge color="green" size="xs">✅ Verified</Badge>}</div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{f.name} · 📍 {fp.farmLocation||fp.farmState}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold text-amber-600">{'★'.repeat(Math.round(fp.rating||0))}</span>
                    <span className="text-xs font-bold">{fp.rating}</span>
                    <span className="text-[10px] text-[rgb(var(--c-muted))]">({fp.totalSales||0} orders)</span>
                  </div>
                </div>
              </div>
              {fp.bio&&<p className="text-xs text-[rgb(var(--c-muted))] line-clamp-2">{fp.bio}</p>}
              <div className="flex flex-wrap gap-1">
                {(fp.primaryCrops||[]).map(c=><span key={c} className="text-[10px] px-2 py-0.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full">{CROP_ICONS[c]||'🌿'} {c}</span>)}
              </div>
              <div className="flex gap-2 text-[10px]">
                <span className="px-2 py-1 bg-[rgb(var(--c-bg))] rounded-lg">{fp.farmSize||'—'} ha</span>
                {fp.sustainabilityScore&&<span className="px-2 py-1 bg-[rgb(var(--c-bg))] rounded-lg">🌿 {fp.sustainabilityScore} eco score</span>}
                {fp.certifications?.length>0&&<span className="px-2 py-1 bg-[rgb(var(--c-bg))] rounded-lg">🏅 {fp.certifications.length} cert{fp.certifications.length>1?'s':''}</span>}
              </div>
              <div className="flex gap-2 pt-1">
                <Button variant="secondary" size="xs" onClick={()=>setProfile(f)}>👁 Profile</Button>
                <Button variant="secondary" size="xs" onClick={()=>setEnquireModal(f)}>✉️ Enquire</Button>
                <Button size="xs" onClick={()=>setQuoteModal(f)}>📋 Quote</Button>
              </div>
            </div>
          );
        })}
        {filtered.length===0&&<div className="col-span-3 text-center py-16 text-[rgb(var(--c-muted))]"><div className="text-5xl mb-3">🌾</div><p>No suppliers match your filters.</p></div>}
      </div>

      {/* PROFILE MODAL */}
      <Modal isOpen={!!profile} onClose={()=>setProfile(null)} title={`🌾 ${profile?.farmerProfile?.farmName||profile?.name}`} size="lg">
        {profile&&(()=>{const fp=profile.farmerProfile||{};return (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white font-black text-2xl">{profile.name[0]}</div>
              <div><p className="text-lg font-bold">{profile.name}</p><p className="text-sm text-[rgb(var(--c-muted))]">📍 {fp.farmLocation||fp.farmState}</p><div className="flex items-center gap-1 mt-1"><span className="text-amber-500 text-sm">{'★'.repeat(Math.round(fp.rating||0))}</span><span className="text-sm font-bold">{fp.rating}</span><span className="text-xs text-[rgb(var(--c-muted))]">· {fp.totalSales} orders</span></div></div>
            </div>
            {fp.bio&&<p className="text-sm text-[rgb(var(--c-muted))] p-3 bg-[rgb(var(--c-bg))] rounded-xl">{fp.bio}</p>}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-lg font-black text-green-600">{fp.farmSize||'—'}<span className="text-xs ml-0.5">ha</span></p><p className="text-[10px] text-[rgb(var(--c-muted))]">Farm Size</p></div>
              <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-lg font-black">{fp.totalSales||0}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Total Orders</p></div>
              <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-lg font-black text-green-600">{fp.sustainabilityScore||'—'}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Eco Score</p></div>
            </div>
            <div><p className="text-xs font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">Crops</p><div className="flex flex-wrap gap-1">{(fp.primaryCrops||[]).map(c=><span key={c} className="text-xs px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 rounded-lg">{CROP_ICONS[c]||'🌿'} {c}</span>)}</div></div>
            {fp.certifications?.length>0&&<div><p className="text-xs font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">Certifications</p><div className="flex flex-wrap gap-1">{fp.certifications.map(c=><Badge key={c} color="purple" size="xs">🏅 {c}</Badge>)}</div></div>}
            <div className="flex gap-2 pt-2">
              <Button fullWidth variant="secondary" onClick={()=>{setProfile(null);setEnquireModal(profile);}}>✉️ Send Enquiry</Button>
              <Button fullWidth onClick={()=>{setProfile(null);setQuoteModal(profile);}}>📋 Request Quote</Button>
            </div>
          </div>
        );})()}
      </Modal>

      {/* ENQUIRY MODAL */}
      <Modal isOpen={!!enquireModal} onClose={()=>setEnquireModal(null)} title={`✉️ Enquire — ${enquireModal?.farmerProfile?.farmName||enquireModal?.name}`} size="sm">
        <div className="space-y-3">
          <F label="Your Message *"><textarea className={inp} rows={4} value={enquireForm.message} onChange={e=>setEnquireForm(f=>({...f,message:e.target.value}))} placeholder={`Hi ${enquireModal?.name?.split(' ')[0]}, I'm interested in your products and would like to discuss...`}/></F>
          <div className="grid grid-cols-2 gap-3">
            <F label="Your Phone"><input className={inp} value={enquireForm.phone} onChange={e=>setEnquireForm(f=>({...f,phone:e.target.value}))} placeholder="08012345678"/></F>
            <F label="Preferred Contact"><select className={inp} value={enquireForm.preferredContact} onChange={e=>setEnquireForm(f=>({...f,preferredContact:e.target.value}))}><option value="email">Email</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option></select></F>
          </div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setEnquireModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={sendEnquiry}>Send Enquiry</Button></div>
        </div>
      </Modal>

      {/* QUOTE MODAL */}
      <Modal isOpen={!!quoteModal} onClose={()=>setQuoteModal(null)} title={`📋 Request Quote — ${quoteModal?.farmerProfile?.farmName||quoteModal?.name}`} size="md">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <F label="Product *"><input className={inp} value={quoteForm.product} onChange={e=>setQuoteForm(f=>({...f,product:e.target.value}))} placeholder="e.g. Rice FARO 44"/></F>
            <F label="Quantity (kg) *"><input className={inp} type="number" value={quoteForm.qtyKg} onChange={e=>setQuoteForm(f=>({...f,qtyKg:e.target.value}))} placeholder="500"/></F>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <F label="Needed By (date)"><input className={inp} type="date" value={quoteForm.neededBy} onChange={e=>setQuoteForm(f=>({...f,neededBy:e.target.value}))}/></F>
            <F label="Delivery State"><select className={inp} value={quoteForm.deliveryState} onChange={e=>setQuoteForm(f=>({...f,deliveryState:e.target.value}))}><option value="">Select state…</option>{STATES.map(s=><option key={s}>{s}</option>)}</select></F>
          </div>
          <F label="Additional Notes"><textarea className={inp} rows={3} value={quoteForm.notes} onChange={e=>setQuoteForm(f=>({...f,notes:e.target.value}))} placeholder="e.g. Grade A only, export packaging, monthly supply needed…"/></F>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setQuoteModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={sendQuote}>Send Quote Request</Button></div>
        </div>
      </Modal>
    </div>
  );
}
