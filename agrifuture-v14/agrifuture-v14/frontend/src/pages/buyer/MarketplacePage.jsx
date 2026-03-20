import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { productsApi, ordersApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';

const CATS = ['all','grain','vegetable','fruit','legume','tuber','spice','herbs','processed','other'];
const DEMO_PRODUCTS = [
  { _id:'p1', name:'Rice FARO 44 (Milled)', category:'grain', grade:'A', pricePerUnit:4800, unit:'50kg bags', availableQty:120, farmer:{name:'Agrifuture Farm', farmerProfile:{farmName:'Agrifuture Farm',farmLocation:'Nasarawa',rating:4.9}}, averageRating:4.8, reviewCount:14, isOrganic:false, location:{state:'Nasarawa'}, harvestDate:'2023-09-01', minimumOrder:1, negotiable:false },
  { _id:'p2', name:'Dried Red Chilli (Cayenne)', category:'spice', grade:'premium', pricePerUnit:2400, unit:'kg', availableQty:280, farmer:{name:'GreenHarvest Ltd', farmerProfile:{farmName:'GreenHarvest',farmLocation:'Plateau',rating:4.7}}, averageRating:4.6, reviewCount:7, isOrganic:true, location:{state:'Plateau'}, harvestDate:'2023-09-15', minimumOrder:5, negotiable:true },
  { _id:'p3', name:'Soybean (Yellow)', category:'legume', grade:'export', pricePerUnit:1200, unit:'kg', availableQty:5000, farmer:{name:'Benue Organic Farms', farmerProfile:{farmName:'Benue Organic',farmLocation:'Benue',rating:4.5}}, averageRating:4.5, reviewCount:11, isOrganic:true, location:{state:'Benue'}, harvestDate:'2023-08-20', minimumOrder:100, negotiable:true },
  { _id:'p4', name:'Irish Potato (Nicola) Grade A', category:'tuber', grade:'A', pricePerUnit:680, unit:'kg', availableQty:1200, farmer:{name:'Plateau Veg Farm', farmerProfile:{farmName:'Plateau Veg',farmLocation:'Plateau',rating:4.6}}, averageRating:4.4, reviewCount:5, isOrganic:false, location:{state:'Plateau'}, harvestDate:'2023-09-10', minimumOrder:50, negotiable:false },
  { _id:'p5', name:'Moringa Leaf Powder (Organic)', category:'herbs', grade:'organic', pricePerUnit:3800, unit:'kg', availableQty:60, farmer:{name:'Agrifuture Farm', farmerProfile:{farmName:'Agrifuture Farm',farmLocation:'Nasarawa',rating:4.9}}, averageRating:0, reviewCount:0, isOrganic:true, location:{state:'Nasarawa'}, harvestDate:'2023-10-01', minimumOrder:1, negotiable:false },
  { _id:'p6', name:'Tomato Paste (Sundried)', category:'processed', grade:'premium', pricePerUnit:850, unit:'kg', availableQty:400, farmer:{name:'Plateau Veg Farm', farmerProfile:{farmName:'Plateau Veg',farmLocation:'Plateau',rating:4.6}}, averageRating:4.7, reviewCount:9, isOrganic:false, location:{state:'Plateau'}, harvestDate:'2023-09-05', minimumOrder:10, negotiable:false },
];

export default function MarketplacePage() {
  const { toast } = useToast();
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [cat, setCat] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [orderModal, setOrderModal] = useState(null);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [deliveryDetails, setDeliveryDetails] = useState({ city:'', state:'', address:'', phone:'', deliveryType:'delivery', requestedDeliveryDate:'' });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    const params = {};
    if (cat !== 'all') params.category = cat;
    if (search) params.search = search;
    params.sort = sort;
    productsApi.browse(params).then(r => { if (r.data?.data?.products?.length) setProducts(r.data.data.products); });
  }, [cat, sort, search]);

  const filtered = products.filter(p =>
    (cat === 'all' || p.category === cat) &&
    (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.farmer?.name?.toLowerCase().includes(search.toLowerCase()))
  );

  const addToCart = (product, qty) => {
    setCart(c => {
      const ex = c.find(i => i._id === product._id);
      if (ex) return c.map(i => i._id === product._id ? { ...i, qty: i.qty + qty } : i);
      return [...c, { ...product, qty }];
    });
    toast.success(`${product.name} added to order!`);
    setOrderModal(null);
  };

  const cartTotal = cart.reduce((s, i) => s + (i.pricePerUnit * i.qty), 0);
  const cartItemCount = cart.reduce((s, i) => s + i.qty, 0);

  const placeOrder = async () => {
    if (!cart.length) return;
    if (!deliveryDetails.city || !deliveryDetails.state) return toast.error('Enter delivery city and state.');
    setPlacing(true);
    // Group by farmer
    const farmerGroups = {};
    cart.forEach(item => {
      const fid = item.farmer?._id || item.farmer;
      if (!farmerGroups[fid]) farmerGroups[fid] = { farmerId: fid, items: [], total: 0 };
      farmerGroups[fid].items.push({ product: item._id, productName: item.name, quantity: item.qty, unit: item.unit, pricePerUnit: item.pricePerUnit, totalPrice: item.pricePerUnit * item.qty, grade: item.grade });
      farmerGroups[fid].total += item.pricePerUnit * item.qty;
    });

    const results = [];
    for (const [fid, g] of Object.entries(farmerGroups)) {
      const res = await ordersApi.create({
        farmer: g.farmerId,
        items: g.items,
        subtotal: g.total,
        totalAmount: g.total + 5000,
        deliveryFee: 5000,
        deliveryAddress: deliveryDetails,
        deliveryType: deliveryDetails.deliveryType,
        requestedDeliveryDate: deliveryDetails.requestedDeliveryDate,
      });
      results.push(res);
    }
    setPlacing(false);
    const failed = results.filter(r => r.error);
    if (failed.length) return toast.error(`${failed.length} order(s) failed. Check details.`);
    toast.success(`🎉 ${results.length} order(s) placed successfully!`);
    setCart([]); setCartOpen(false);
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      {/* Header + search */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1">
          <h1 className="text-2xl font-black">🛒 Marketplace</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Browse fresh produce from verified Nigerian farmers</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={sort} onChange={e=>setSort(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">
            {[['featured','Featured'],['newest','Newest'],['price_asc','Price ↑'],['price_desc','Price ↓'],['rating','Top Rated']].map(([v,l])=><option key={v} value={v}>{l}</option>)}
          </select>
          {cart.length > 0 && (
            <button onClick={() => setCartOpen(true)} className="relative px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition">
              🛒 Order ({cartItemCount} items · ₦{cartTotal.toLocaleString()})
            </button>
          )}
        </div>
      </div>

      {/* Search + filters */}
      <div className="flex gap-3 flex-wrap">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products or farmers…" className="flex-1 min-w-48 px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
        <div className="flex gap-1.5 flex-wrap">
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition capitalize ${cat===c?'bg-blue-600 text-white shadow':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{c}</button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-[rgb(var(--c-muted))]">{filtered.length} product{filtered.length!==1?'s':''} {cat!=='all'?`in ${cat}`:'available'}</p>

      {/* Product grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(p => (
          <div key={p._id} className="group bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-blue-200 hover:shadow-lg transition-all duration-200 overflow-hidden">
            <div className="h-36 bg-gradient-to-br from-emerald-50 to-green-100 dark:from-green-900/20 dark:to-emerald-900/20 flex items-center justify-center relative">
              <span className="text-6xl opacity-30">{p.category==='grain'?'🌾':p.category==='spice'?'🌶️':p.category==='tuber'?'🥔':p.category==='herbs'?'🌿':p.category==='legume'?'🫘':p.category==='processed'?'🥫':'🥦'}</span>
              <div className="absolute top-2 left-2 flex gap-1 flex-wrap">
                {p.isOrganic && <Badge color="lime" size="xs">🌿 Organic</Badge>}
                <Badge color="green" size="xs" className="capitalize">{p.grade}</Badge>
              </div>
              <div className="absolute top-2 right-2">
                <Badge color="gray" size="xs">{p.location?.state}</Badge>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-extrabold leading-tight mb-0.5">{p.name}</h3>
              <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">by <strong>{p.farmer?.farmerProfile?.farmName || p.farmer?.name}</strong> · {p.farmer?.farmerProfile?.farmLocation}</p>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-2xl font-extrabold text-green-600">₦{Number(p.pricePerUnit).toLocaleString()}</span>
                  <span className="text-[10px] text-[rgb(var(--c-muted))]">/{p.unit}</span>
                  {p.negotiable && <Badge color="blue" size="xs" className="ml-1">Negotiable</Badge>}
                </div>
                <div className="text-right text-[10px] text-[rgb(var(--c-muted))]">
                  {p.averageRating > 0 && <p className="text-amber-500 font-bold">⭐ {p.averageRating} ({p.reviewCount})</p>}
                  <p>Stock: {p.availableQty} {p.unit}</p>
                </div>
              </div>
              <p className="text-[9px] text-[rgb(var(--c-muted))] mb-3">Min order: {p.minimumOrder} {p.unit} · Harvest: {p.harvestDate ? new Date(p.harvestDate).toLocaleDateString() : '—'}</p>
              <div className="flex gap-2">
                <button onClick={() => setOrderModal(p)} className="flex-1 py-2.5 text-xs font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition">Add to Order</button>
                {cart.find(i=>i._id===p._id) && <Badge color="green" size="sm" className="self-center">✓ In Order</Badge>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Add to Order Modal ── */}
      <Modal isOpen={!!orderModal} onClose={()=>setOrderModal(null)} title={orderModal?.name||''} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setOrderModal(null)}>Cancel</Button><Button onClick={()=>addToCart(orderModal,qty)}>Add to Order</Button></div>}>
        {orderModal && (
          <div className="space-y-4">
            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-4">
              <div className="flex justify-between mb-1"><span className="font-bold">{orderModal.name}</span><span className="text-green-600 font-extrabold">₦{Number(orderModal.pricePerUnit).toLocaleString()}/{orderModal.unit}</span></div>
              <p className="text-[10px] text-[rgb(var(--c-muted))]">by {orderModal.farmer?.name} · Stock: {orderModal.availableQty} {orderModal.unit} · Min: {orderModal.minimumOrder}</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Quantity ({orderModal.unit})</label>
              <div className="flex items-center gap-3">
                <button onClick={()=>setQty(q=>Math.max(orderModal.minimumOrder||1,q-1))} className="w-9 h-9 rounded-xl border border-[rgb(var(--c-border))] text-xl font-bold flex items-center justify-center hover:bg-[rgb(var(--c-bg))]">−</button>
                <input type="number" value={qty} onChange={e=>setQty(Math.max(orderModal.minimumOrder||1,Number(e.target.value)))} className="w-24 text-center px-3 py-2 text-sm font-bold rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/>
                <button onClick={()=>setQty(q=>Math.min(orderModal.availableQty,q+1))} className="w-9 h-9 rounded-xl border border-[rgb(var(--c-border))] text-xl font-bold flex items-center justify-center hover:bg-[rgb(var(--c-bg))]">+</button>
                <span className="text-sm font-extrabold text-green-600">= ₦{(qty * orderModal.pricePerUnit).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Cart / Place Order Modal ── */}
      <Modal isOpen={cartOpen} onClose={()=>setCartOpen(false)} title="🛒 Review & Place Order" size="xl"
        footer={<div className="flex items-center justify-between w-full"><div><p className="font-extrabold">Total: ₦{(cartTotal+5000).toLocaleString()}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">incl. ₦5,000 delivery fee</p></div><div className="flex gap-3"><Button variant="secondary" onClick={()=>setCartOpen(false)}>Continue Shopping</Button><Button onClick={placeOrder} loading={placing}>🛒 Place Order ({cart.length} seller{cart.length>1?'s':''})</Button></div></div>}>
        <div className="space-y-4">
          {/* Cart items */}
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {cart.map(item => (
              <div key={item._id} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{item.name}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{item.farmer?.name} · {item.qty} {item.unit} × ₦{Number(item.pricePerUnit).toLocaleString()}</p>
                </div>
                <p className="font-extrabold text-green-600 shrink-0">₦{(item.qty*item.pricePerUnit).toLocaleString()}</p>
                <button onClick={()=>setCart(c=>c.filter(i=>i._id!==item._id))} className="text-red-400 hover:text-red-600 text-sm">✕</button>
              </div>
            ))}
          </div>
          {/* Delivery details */}
          <div className="border-t border-[rgb(var(--c-border))] pt-4">
            <p className="text-xs font-bold text-[rgb(var(--c-muted))] mb-3 uppercase tracking-wider">Delivery Details</p>
            <div className="grid grid-cols-2 gap-3">
              {[['Delivery City','city','text'],['Delivery State','state','text'],['Street Address','address','text'],['Contact Phone','phone','tel']].map(([l,k,t])=>(
                <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1">{l}</label>
                <input type={t} value={deliveryDetails[k]||''} onChange={e=>setDeliveryDetails(d=>({...d,[k]:e.target.value}))} className="w-full px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-blue-500/30"/></div>
              ))}
              <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1">Requested Delivery Date</label>
              <input type="date" value={deliveryDetails.requestedDeliveryDate} onChange={e=>setDeliveryDetails(d=>({...d,requestedDeliveryDate:e.target.value}))} className="w-full px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
