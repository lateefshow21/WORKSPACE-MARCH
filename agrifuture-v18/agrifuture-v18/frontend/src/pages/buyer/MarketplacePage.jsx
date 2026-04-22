import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { productsApi, ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const CATEGORIES = ['All','grain','spice','tuber','herbs','legume','vegetable','fruit','nuts','dairy','processed','other'];
const SORTS = [['featured','⭐ Featured'],['newest','🆕 Newest'],['price_asc','₦ Low→High'],['price_desc','₦ High→Low'],['rating','⭐ Top Rated'],['popular','🔥 Popular']];
const STATES = ['All States','Nasarawa','Plateau','Kaduna','Kano','Benue','Oyo','Lagos','Ogun','Rivers','Enugu','Imo'];
const CAT_ICON = {grain:'🌾',spice:'🌶️',tuber:'🥔',herbs:'🌿',legume:'🫘',vegetable:'🥦',fruit:'🍎',nuts:'🥜',dairy:'🥛',processed:'🥫',other:'📦'};

const DEMO_PRODUCTS = [
  { _id:'p1', name:'Rice FARO 44 (Milled)', category:'grain', grade:'A', pricePerUnit:4800, unit:'50kg bags', availableQty:120, farmer:{name:'Agrifuture Farm',_id:'f1',farmerProfile:{farmName:'Agrifuture Farm',rating:4.9,totalReviews:14,state:'Nasarawa'}}, averageRating:4.8, reviewCount:14, isOrganic:false, negotiable:false, minimumOrder:1, location:{state:'Nasarawa',city:'Karu'}, harvestDate:'2023-09-01', tags:['staple','milled'] },
  { _id:'p2', name:'Dried Red Chilli (Cayenne)', category:'spice', grade:'premium', pricePerUnit:2400, unit:'kg', availableQty:280, farmer:{name:'Agrifuture Farm',_id:'f1',farmerProfile:{farmName:'Agrifuture Farm',rating:4.9,totalReviews:14,state:'Nasarawa'}}, averageRating:4.6, reviewCount:7, isOrganic:true, negotiable:true, minimumOrder:5, location:{state:'Plateau',city:'Lafia'}, harvestDate:'2023-09-15', tags:['spicy','export'] },
  { _id:'p3', name:'Irish Potato Grade A', category:'tuber', grade:'A', pricePerUnit:750, unit:'kg', availableQty:400, farmer:{name:'Plateau Veg Farm',_id:'f2',farmerProfile:{farmName:'Plateau Veg Farm',rating:4.7,totalReviews:9,state:'Plateau'}}, averageRating:4.7, reviewCount:9, isOrganic:false, negotiable:false, minimumOrder:50, location:{state:'Plateau',city:'Jos'}, harvestDate:'2023-09-25', tags:['fresh'] },
  { _id:'p4', name:'Moringa Leaf Powder (Organic)', category:'herbs', grade:'organic', pricePerUnit:3800, unit:'kg', availableQty:60, farmer:{name:'Agrifuture Farm',_id:'f1',farmerProfile:{farmName:'Agrifuture Farm',rating:4.9,totalReviews:14}}, averageRating:4.9, reviewCount:4, isOrganic:true, negotiable:false, minimumOrder:1, location:{state:'Nasarawa',city:'Karu'}, harvestDate:'2023-10-01', tags:['organic','health'] },
  { _id:'p5', name:'Soybeans (Export Grade)', category:'legume', grade:'export', pricePerUnit:1200, unit:'kg', availableQty:800, farmer:{name:'Benue Bean Farm',_id:'f3',farmerProfile:{farmName:'Benue Bean Farm',rating:4.5,totalReviews:6,state:'Benue'}}, averageRating:4.5, reviewCount:6, isOrganic:false, negotiable:true, minimumOrder:100, location:{state:'Benue',city:'Makurdi'}, harvestDate:'2023-08-10', tags:['export','bulk'] },
  { _id:'p6', name:'Scotch Bonnet Fresh', category:'spice', grade:'A', pricePerUnit:950, unit:'kg', availableQty:180, farmer:{name:'Plateau Veg Farm',_id:'f2',farmerProfile:{farmName:'Plateau Veg Farm',rating:4.7,totalReviews:9}}, averageRating:4.4, reviewCount:5, isOrganic:false, negotiable:false, minimumOrder:10, location:{state:'Plateau',city:'Barkin Ladi'}, harvestDate:'2023-10-05', tags:['fresh','hot'] },
  { _id:'p7', name:'Sorghum White (Milled)', category:'grain', grade:'B', pricePerUnit:1800, unit:'50kg bags', availableQty:250, farmer:{name:'Kano Grain Ltd',_id:'f4',farmerProfile:{farmName:'Kano Grain Ltd',rating:4.3,totalReviews:11,state:'Kano'}}, averageRating:4.3, reviewCount:11, isOrganic:false, negotiable:true, minimumOrder:2, location:{state:'Kano',city:'Kano'}, harvestDate:'2023-08-20', tags:['staple'] },
  { _id:'p8', name:'Groundnut (Shelled, Grade A)', category:'nuts', grade:'A', pricePerUnit:1600, unit:'kg', availableQty:500, farmer:{name:'Kano Grain Ltd',_id:'f4',farmerProfile:{farmName:'Kano Grain Ltd',rating:4.3,totalReviews:11}}, averageRating:4.6, reviewCount:8, isOrganic:false, negotiable:true, minimumOrder:20, location:{state:'Kano',city:'Kano'}, harvestDate:'2023-09-05', tags:['protein','bulk'] },
];

const EMPTY_CART = {};

export default function MarketplacePage() {
  const { toast } = useToast();
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [cart, setCart]         = useState(EMPTY_CART); // { productId: { product, qty } }
  const [cartOpen, setCartOpen] = useState(false);
  const [orderModal, setOrderModal] = useState(false);
  const [detailP, setDetailP]   = useState(null);
  const [negotiateP, setNegotiateP] = useState(null);
  const [negOffer, setNegOffer] = useState('');
  const [negMsg, setNegMsg]     = useState('');
  const [cat, setCat]           = useState('All');
  const [sort, setSort]         = useState('featured');
  const [stateFilter, setStateFilter] = useState('All States');
  const [search, setSearch]     = useState('');
  const [organic, setOrganic]   = useState(false);
  const [negotiate, setNegotiate] = useState(false);
  const [deliveryAddr, setDeliveryAddr] = useState({city:'',state:'',street:''});
  const [orderNotes, setOrderNotes] = useState('');
  const [ordering, setOrdering] = useState(false);
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    setLoading(true);
    productsApi.browse({ category:cat==='All'?'':cat, sort, state:stateFilter==='All States'?'':stateFilter, search, organic:organic?'true':'' })
      .then(r => { if (r.data?.data?.products?.length) setProducts(r.data.data.products); setLoading(false); })
      .catch(()=>setLoading(false));
  }, [cat, sort, stateFilter, organic]);

  const cartItems  = Object.values(cart);
  const cartCount  = cartItems.reduce((s,i)=>s+i.qty,0);
  const cartTotal  = cartItems.reduce((s,i)=>s+(i.product.pricePerUnit*i.qty),0);
  const cartByFarmer = cartItems.reduce((acc,i)=>{ const fid=i.product.farmer?._id||'unknown'; if(!acc[fid])acc[fid]={farmer:i.product.farmer,items:[]}; acc[fid].items.push(i); return acc; },{});

  const addToCart = (p, qty=p.minimumOrder||1) => {
    if (qty < (p.minimumOrder||1)) return toast.error(`Minimum order is ${p.minimumOrder} ${p.unit}`);
    setCart(c=>({...c,[p._id]:{product:p,qty:(c[p._id]?.qty||0)+qty}}));
    toast.success(`Added ${qty} ${p.unit} to cart!`);
  };

  const removeFromCart = (pid) => setCart(c=>{ const n={...c}; delete n[pid]; return n; });
  const updateQty = (pid,qty) => { if(qty<=0) return removeFromCart(pid); setCart(c=>({...c,[pid]:{...c[pid],qty}})); };

  const placeOrders = async () => {
    if (!deliveryAddr.city||!deliveryAddr.state) return toast.error('Enter delivery city and state.');
    setOrdering(true);
    const results = [];
    for (const [fid, group] of Object.entries(cartByFarmer)) {
      const subtotal = group.items.reduce((s,i)=>s+(i.product.pricePerUnit*i.qty),0);
      const tax = Math.round(subtotal*0.075);
      const totalAmount = subtotal + tax;
      const res = await ordersApi.create({
        farmer: group.farmer._id||group.farmer,
        items: group.items.map(i=>({ product:i.product._id, productName:i.product.name, quantity:i.qty, unit:i.product.unit, pricePerUnit:i.product.pricePerUnit, totalPrice:i.product.pricePerUnit*i.qty })),
        subtotal, tax, totalAmount,
        deliveryAddress: deliveryAddr,
        deliveryType: 'delivery',
        notes: orderNotes,
      });
      results.push(res);
    }
    setOrdering(false);
    const errors = results.filter(r=>r.error);
    if (errors.length) return toast.error(`${errors.length} order(s) failed. Check your details.`);
    toast.success(`🎉 ${results.length} order(s) placed! Farmers will confirm shortly.`);
    setCart({}); setOrderModal(false); setCartOpen(false);
  };

  const filtered = products.filter(p => {
    const mc = cat==='All'||p.category===cat;
    const ms = stateFilter==='All States'||p.location?.state?.toLowerCase().includes(stateFilter.toLowerCase());
    const mo = !organic||p.isOrganic;
    const mn = !negotiate||p.negotiable;
    const mq = !search||p.name.toLowerCase().includes(search.toLowerCase())||(p.tags||[]).some(t=>t.toLowerCase().includes(search.toLowerCase()));
    return mc&&ms&&mo&&mn&&mq;
  });

  const sortedProducts = [...filtered].sort((a,b)=>{
    if(sort==='price_asc') return a.pricePerUnit-b.pricePerUnit;
    if(sort==='price_desc') return b.pricePerUnit-a.pricePerUnit;
    if(sort==='rating') return b.averageRating-a.averageRating;
    if(sort==='popular') return (b.totalOrders||0)-(a.totalOrders||0);
    if(sort==='newest') return new Date(b.createdAt||0)-new Date(a.createdAt||0);
    return (b.averageRating||0)-(a.averageRating||0);
  });

  const Stars = ({r}) => <div className="flex">{[1,2,3,4,5].map(s=><span key={s} className={`text-[9px] ${r>=s?'text-amber-400':'text-gray-200'}`}>★</span>)}</div>;

  return (
    <div className="space-y-4 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">🛒 Marketplace</h1><p className="text-sm text-[rgb(var(--c-muted))]">Browse {products.length} verified farm products</p></div>
        <button onClick={()=>setCartOpen(true)} className="relative flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm transition">
          🛒 Cart {cartCount>0&&<span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center font-extrabold">{cartCount}</span>}
          {cartTotal>0&&<span className="ml-1 font-extrabold">₦{(cartTotal/1000).toFixed(0)}K</span>}
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search products, tags…" className="flex-1 min-w-40 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
        <select value={sort} onChange={e=>setSort(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none">
          {SORTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}
        </select>
        <select value={stateFilter} onChange={e=>setStateFilter(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none">
          {STATES.map(s=><option key={s}>{s}</option>)}
        </select>
        <div className="flex gap-2">
          {[['organic','🌿 Organic',organic,setOrganic],['negotiate','💬 Negotiable',negotiate,setNegotiate]].map(([k,l,v,set])=>(
            <button key={k} onClick={()=>set(x=>!x)} className={`px-3 py-2 text-xs font-bold rounded-xl border-2 transition ${v?'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700':'border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
          ))}
        </div>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map(c=>(
          <button key={c} onClick={()=>setCat(c)} className={`shrink-0 px-3 py-1.5 text-xs font-bold rounded-xl transition capitalize flex items-center gap-1 ${cat===c?'bg-green-600 text-white shadow-sm':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>
            {c!=='All'&&CAT_ICON[c]} {c}
          </button>
        ))}
      </div>

      <p className="text-xs text-[rgb(var(--c-muted))]">{sortedProducts.length} product(s) found{cat!=='All'?` in ${cat}`:''}  {stateFilter!=='All States'?`· ${stateFilter}`:''}</p>

      {/* Product grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sortedProducts.map(p=>{
          const inCart = cart[p._id];
          return (
          <div key={p._id} className="group bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-xl hover:border-green-200 dark:hover:border-green-800 transition-all duration-200 overflow-hidden flex flex-col">
            <div className={`h-28 flex items-center justify-center relative ${inCart?'bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20':'bg-[rgb(var(--c-bg))]'}`}>
              <span className="text-5xl opacity-20 group-hover:opacity-40 group-hover:scale-110 transition-all">{CAT_ICON[p.category]||'📦'}</span>
              <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                {p.isOrganic&&<Badge color="lime" size="xs">🌿 Organic</Badge>}
                {p.negotiable&&<Badge color="blue" size="xs">💬 Negotiate</Badge>}
              </div>
              {inCart&&<div className="absolute bottom-2 left-2"><Badge color="green" size="xs" pulse>🛒 {inCart.qty} {p.unit} in cart</Badge></div>}
              {p.availableQty<20&&p.availableQty>0&&<div className="absolute bottom-2 right-2"><Badge color="amber" size="xs">⚠️ Low Stock</Badge></div>}
            </div>
            <div className="p-3 flex-1 flex flex-col">
              <div className="mb-auto">
                <p className="font-extrabold text-sm leading-snug mb-0.5">{p.name}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))] capitalize">{p.category} · Grade {p.grade}</p>
                <div className="flex items-center gap-1 my-1"><Stars r={p.averageRating}/><span className="text-[9px] text-[rgb(var(--c-muted))]">{p.averageRating>0?p.averageRating.toFixed(1):''} ({p.reviewCount})</span></div>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">📍 {p.farmer?.farmerProfile?.farmName||p.farmer?.name} · {p.location?.state}</p>
                <div className="flex gap-1 flex-wrap mt-1">
                  {(p.tags||[]).slice(0,2).map(t=><span key={t} className="text-[8px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded-md">#{t}</span>)}
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-[rgb(var(--c-border))]">
                <div className="flex justify-between items-end mb-2">
                  <div>
                    <span className="text-xl font-extrabold text-green-600">₦{Number(p.pricePerUnit).toLocaleString()}</span>
                    <span className="text-[9px] text-[rgb(var(--c-muted))] ml-1">/{p.unit}</span>
                  </div>
                  <span className="text-[9px] text-[rgb(var(--c-muted))]">Stock: {p.availableQty}</span>
                </div>
                <p className="text-[8px] text-[rgb(var(--c-muted))] mb-2">Min: {p.minimumOrder} {p.unit}</p>
                <div className="flex gap-1.5">
                  <button onClick={()=>setDetailP(p)} className="flex-1 py-2 text-[9px] font-bold rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">View</button>
                  {p.negotiable&&<button onClick={()=>{setNegotiateP(p);setNegOffer('');setNegMsg('');}} className="py-2 px-2 text-[9px] font-bold rounded-xl border border-blue-300 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition">💬</button>}
                  <button onClick={()=>addToCart(p)} disabled={p.availableQty===0} className="flex-1 py-2 text-[9px] font-bold rounded-xl bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition">{inCart?'Add More':'Add to Cart'}</button>
                </div>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* ── Cart Drawer ── */}
      {cartOpen&&(
        <div className="fixed inset-0 z-50 flex justify-end" onClick={()=>setCartOpen(false)}>
          <div className="w-full max-w-md bg-[rgb(var(--c-surface))] h-full shadow-2xl flex flex-col" onClick={e=>e.stopPropagation()}>
            <div className="p-5 border-b border-[rgb(var(--c-border))] flex items-center justify-between">
              <h2 className="text-lg font-extrabold">🛒 Your Cart ({cartCount})</h2>
              <button onClick={()=>setCartOpen(false)} className="text-lg hover:text-red-500 transition">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cartItems.length===0&&<div className="text-center py-16 text-[rgb(var(--c-muted))]"><p className="text-4xl mb-3">🛒</p><p>Your cart is empty.</p></div>}
              {Object.entries(cartByFarmer).map(([fid,group])=>(
                <div key={fid}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center text-[10px]">👨‍🌾</div>
                    <p className="text-xs font-bold">{group.farmer?.name||group.farmer?.farmerProfile?.farmName||'Farm'}</p>
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">({group.items.length} items)</span>
                  </div>
                  {group.items.map(item=>(
                    <div key={item.product._id} className="flex items-center gap-3 p-2.5 rounded-xl bg-[rgb(var(--c-bg))] mb-2">
                      <div className="text-xl">{CAT_ICON[item.product.category]||'📦'}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{item.product.name}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">₦{Number(item.product.pricePerUnit).toLocaleString()}/{item.product.unit}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button onClick={()=>updateQty(item.product._id,item.qty-1)} className="w-6 h-6 rounded-lg bg-[rgb(var(--c-border))] flex items-center justify-center text-xs font-bold hover:bg-red-100 transition">-</button>
                        <span className="w-8 text-center text-xs font-extrabold">{item.qty}</span>
                        <button onClick={()=>updateQty(item.product._id,item.qty+1)} className="w-6 h-6 rounded-lg bg-[rgb(var(--c-border))] flex items-center justify-center text-xs font-bold hover:bg-green-100 transition">+</button>
                      </div>
                      <p className="text-xs font-extrabold text-green-600 w-16 text-right shrink-0">₦{(item.product.pricePerUnit*item.qty).toLocaleString()}</p>
                    </div>
                  ))}
                  <div className="flex justify-between text-xs font-bold text-[rgb(var(--c-muted))] px-2 py-1 border-t border-[rgb(var(--c-border))]">
                    <span>Subtotal ({group.items.length} items)</span>
                    <span className="text-green-600">₦{group.items.reduce((s,i)=>s+i.product.pricePerUnit*i.qty,0).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
            {cartItems.length>0&&(
              <div className="p-4 border-t border-[rgb(var(--c-border))] space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-[rgb(var(--c-muted))]">Subtotal</span>
                  <span className="font-bold">₦{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-[rgb(var(--c-muted))]">VAT (7.5%)</span>
                  <span className="font-bold">₦{Math.round(cartTotal*0.075).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold border-t border-[rgb(var(--c-border))] pt-2">
                  <span>Total</span>
                  <span className="text-green-600">₦{Math.round(cartTotal*1.075).toLocaleString()}</span>
                </div>
                <Button fullWidth onClick={()=>{setCartOpen(false);setOrderModal(true);}}>Proceed to Order →</Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Order Placement Modal ── */}
      <Modal isOpen={orderModal} onClose={()=>setOrderModal(false)} title="🛒 Place Order(s)" size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setOrderModal(false)}>Back to Cart</Button><Button onClick={placeOrders} loading={ordering}>✅ Place {Object.keys(cartByFarmer).length} Order(s)</Button></div>}>
        <div className="space-y-4">
          <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-xs space-y-1">
            <div className="flex justify-between font-bold"><span>Orders to place:</span><span>{Object.keys(cartByFarmer).length} (one per farmer)</span></div>
            <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Total items:</span><span>{cartCount}</span></div>
            <div className="flex justify-between font-extrabold text-green-600"><span>Grand Total (incl VAT):</span><span>₦{Math.round(cartTotal*1.075).toLocaleString()}</span></div>
          </div>
          <div>
            <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">📍 Delivery Address *</p>
            <div className="grid grid-cols-2 gap-2">
              {[['city','City / LGA'],['state','State'],['street','Street Address']].map(([k,l])=>(
                <div key={k} className={k==='street'?'col-span-2':''}>
                  <label className="block text-[9px] text-[rgb(var(--c-muted))] mb-0.5">{l}</label>
                  <input value={deliveryAddr[k]||''} onChange={e=>setDeliveryAddr(d=>({...d,[k]:e.target.value}))} className="w-full px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Order Notes (optional)</label>
            <textarea value={orderNotes} onChange={e=>setOrderNotes(e.target.value)} rows={2} placeholder="Delivery preferences, special requirements…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase tracking-wider">Order Summary</p>
            {Object.entries(cartByFarmer).map(([fid,group])=>(
              <div key={fid} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                <p className="text-xs font-extrabold mb-1">👨‍🌾 {group.farmer?.name||'Farm'}</p>
                {group.items.map(i=>(
                  <div key={i.product._id} className="flex justify-between text-[10px] text-[rgb(var(--c-muted))]">
                    <span>{i.product.name} ({i.qty} {i.product.unit})</span>
                    <span className="font-bold text-[rgb(var(--c-text))]">₦{(i.product.pricePerUnit*i.qty).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* ── Product Detail Modal ── */}
      <Modal isOpen={!!detailP} onClose={()=>setDetailP(null)} title={detailP?.name||''} size="lg"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setDetailP(null)}>Close</Button>{detailP&&<Button onClick={()=>{addToCart(detailP);setDetailP(null);}}>🛒 Add to Cart</Button>}</div>}>
        {detailP&&(
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Badge color="green" size="sm" className="capitalize">{detailP.category}</Badge>
              <Badge color="blue" size="sm">Grade {detailP.grade}</Badge>
              {detailP.isOrganic&&<Badge color="lime">🌿 Organic</Badge>}
              {detailP.negotiable&&<Badge color="blue">💬 Negotiable</Badge>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Farm',detailP.farmer?.farmerProfile?.farmName||detailP.farmer?.name],['Location',`${detailP.location?.city}, ${detailP.location?.state}`],['Price',`₦${Number(detailP.pricePerUnit).toLocaleString()}/${detailP.unit}`],['Available',`${detailP.availableQty} ${detailP.unit}`],['Min Order',`${detailP.minimumOrder} ${detailP.unit}`],['Harvest',detailP.harvestDate?new Date(detailP.harvestDate).toLocaleDateString():'—'],['Farm Rating',`${detailP.farmer?.farmerProfile?.rating||'—'}★ (${detailP.farmer?.farmerProfile?.totalReviews||0} reviews)`],['Product Rating',detailP.averageRating>0?`${detailP.averageRating.toFixed(1)}★ (${detailP.reviewCount})`:'No reviews yet']].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold text-sm">{v}</p></div>
              ))}
            </div>
            {detailP.tags?.length>0&&<div className="flex gap-1.5 flex-wrap">{detailP.tags.map(t=><span key={t} className="text-xs bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-2 py-1 rounded-xl">#{t}</span>)}</div>}
          </div>
        )}
      </Modal>

      {/* ── Negotiate Modal ── */}
      <Modal isOpen={!!negotiateP} onClose={()=>setNegotiateP(null)} title={`💬 Negotiate — ${negotiateP?.name}`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setNegotiateP(null)}>Cancel</Button><Button onClick={()=>{toast.info('Offer sent to farmer!');setNegotiateP(null);}}>Send Offer</Button></div>}>
        {negotiateP&&(
          <div className="space-y-3">
            <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl p-3 text-xs">Listed price: <strong>₦{Number(negotiateP.pricePerUnit).toLocaleString()}</strong>/{negotiateP.unit}</div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Your Offer (₦/{negotiateP.unit})</label>
            <input type="number" value={negOffer} onChange={e=>setNegOffer(e.target.value)} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-blue-500/30"/></div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Message to Farmer</label>
            <textarea value={negMsg} onChange={e=>setNegMsg(e.target.value)} rows={3} placeholder="We buy in bulk monthly. Can we get a better rate?" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
