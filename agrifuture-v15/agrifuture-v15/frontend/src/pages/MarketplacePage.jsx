import { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, ShoppingCart, Star, Phone, Mail, MapPin, Bell, Calculator, BarChart2, RefreshCw, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PageHeader, StatCard, Badge, Button, Modal, FormField, Input, Select, Tabs, DataCard, AlertBanner } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const CROPS = ['Rice','Maize','Tomato','Cassava','Yam','Sorghum','Cowpea','Groundnut','Soybean'];

const mockPrices = [
  { crop:'Rice', price:320, change:+5.2, trend:'up', forecast:335, volatility:'low', market:'Lagos', unit:'per 50kg bag', color:'#22c55e' },
  { crop:'Maize', price:185, change:-2.1, trend:'down', forecast:180, volatility:'medium', market:'Abuja', unit:'per 50kg bag', color:'#f59e0b' },
  { crop:'Tomato', price:95, change:+12.4, trend:'up', forecast:102, volatility:'high', market:'Kano', unit:'per basket', color:'#ef4444' },
  { crop:'Cassava', price:28, change:+1.8, trend:'up', forecast:30, volatility:'low', market:'Owerri', unit:'per kg', color:'#8b5cf6' },
  { crop:'Yam', price:420, change:-4.5, trend:'down', forecast:410, volatility:'medium', market:'Ibadan', unit:'per tuber', color:'#f97316' },
  { crop:'Sorghum', price:210, change:+3.1, trend:'up', forecast:218, volatility:'low', market:'Kaduna', unit:'per 50kg bag', color:'#0ea5e9' },
  { crop:'Cowpea', price:580, change:+8.9, trend:'up', forecast:605, volatility:'medium', market:'Maiduguri', unit:'per 50kg bag', color:'#10b981' },
  { crop:'Groundnut', price:380, change:-1.2, trend:'down', forecast:375, volatility:'low', market:'Kano', unit:'per 50kg bag', color:'#d97706' },
  { crop:'Soybean', price:490, change:+6.3, trend:'up', forecast:512, volatility:'medium', market:'Ilorin', unit:'per 50kg bag', color:'#6366f1' },
];

const mockBuyers = [
  { id:'b1', name:'Olam Nigeria Ltd', type:'Processor', crops:['Rice','Maize','Sorghum'], location:'Lagos', rating:4.8, deals:142, contact:'info@olam.com', phone:'+234 1 456 7890', verified:true, minQty:'10 tonnes', paymentTerms:'7 days', bio:'Major agricultural commodity trader and processor across West Africa.' },
  { id:'b2', name:'DangCo Foods', type:'Food Company', crops:['Tomato','Cassava'], location:'Kano', rating:4.6, deals:89, contact:'buy@dangco.ng', phone:'+234 64 330 100', verified:true, minQty:'5 tonnes', paymentTerms:'14 days', bio:'One of Nigeria\'s largest food and commodity companies.' },
  { id:'b3', name:'Flour Mills of Nigeria', type:'Manufacturer', crops:['Maize','Sorghum','Soybean'], location:'Apapa', rating:4.9, deals:310, contact:'agri@fmn.com.ng', phone:'+234 1 587 0000', verified:true, minQty:'20 tonnes', paymentTerms:'30 days', bio:'Leading manufacturer of flour and food products in Nigeria.' },
  { id:'b4', name:'FarmFresh Market', type:'Retailer', crops:['Tomato','Yam','Cassava'], location:'Abuja', rating:4.3, deals:44, contact:'buy@farmfresh.ng', phone:'+234 803 456 7890', verified:false, minQty:'500 kg', paymentTerms:'Cash on delivery', bio:'Premium retail chain sourcing directly from farmers.' },
  { id:'b5', name:'AgrExport Ltd', type:'Exporter', crops:['Cowpea','Groundnut','Soybean'], location:'Port Harcourt', rating:4.7, deals:67, contact:'export@agrexport.ng', phone:'+234 80 2200 0000', verified:true, minQty:'50 tonnes', paymentTerms:'Letter of Credit', bio:'Specialised agricultural export company serving EU and Asian markets.' },
  { id:'b6', name:'Sahel Ventures', type:'Trader', crops:['Rice','Sorghum','Groundnut'], location:'Maiduguri', rating:4.4, deals:55, contact:'trade@sahel.ng', phone:'+234 76 234 5678', verified:false, minQty:'2 tonnes', paymentTerms:'Bank transfer', bio:'Regional trader connecting northern farmers with southern markets.' },
];

const mockHistory = {
  Rice: [{m:'Jan',p:290},{m:'Feb',p:298},{m:'Mar',p:305},{m:'Apr',p:295},{m:'May',p:288},{m:'Jun',p:300},{m:'Jul',p:310},{m:'Aug',p:305},{m:'Sep',p:312},{m:'Oct',p:318},{m:'Nov',p:320},{m:'Dec',p:320}],
  Maize: [{m:'Jan',p:200},{m:'Feb',p:195},{m:'Mar',p:190},{m:'Apr',p:188},{m:'May',p:192},{m:'Jun',p:198},{m:'Jul',p:200},{m:'Aug',p:195},{m:'Sep',p:188},{m:'Oct',p:185},{m:'Nov',p:183},{m:'Dec',p:185}],
  Tomato: [{m:'Jan',p:55},{m:'Feb',p:62},{m:'Mar',p:70},{m:'Apr',p:82},{m:'May',p:78},{m:'Jun',p:72},{m:'Jul',p:65},{m:'Aug',p:70},{m:'Sep',p:80},{m:'Oct',p:88},{m:'Nov',p:93},{m:'Dec',p:95}],
  Cowpea: [{m:'Jan',p:480},{m:'Feb',p:490},{m:'Mar',p:510},{m:'Apr',p:520},{m:'May',p:505},{m:'Jun',p:495},{m:'Jul',p:500},{m:'Aug',p:510},{m:'Sep',p:525},{m:'Oct',p:545},{m:'Nov',p:565},{m:'Dec',p:580}],
};

export default function MarketplacePage() {
  const toast = useToast();
  const [tab, setTab] = useState('prices');
  const [alertOpen, setAlertOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState('Rice');
  const [alertForm, setAlertForm] = useState({ crop:'Rice', direction:'above', targetPrice:'', notify:'email' });
  const [calcCrop, setCalcCrop] = useState('Rice');
  const [calcQty, setCalcQty] = useState('');
  const [calcPrice, setCalcPrice] = useState('');
  const [buyerSearch, setBuyerSearch] = useState('');
  const [buyerType, setBuyerType] = useState('');
  const [buyerCrop, setBuyerCrop] = useState('');

  const activeCropData = useMemo(() => mockHistory[selectedCrop] || mockHistory['Rice'], [selectedCrop]);
  const activePriceData = mockPrices.find(p => p.crop === selectedCrop);
  const calcMarketPrice = mockPrices.find(p => p.crop === calcCrop)?.price || 0;
  const effectivePrice = calcPrice ? parseFloat(calcPrice) : calcMarketPrice;
  const revenue = effectivePrice * parseFloat(calcQty || 0);
  const cost = revenue * 0.42;
  const net = revenue - cost;

  const filteredBuyers = useMemo(() => mockBuyers.filter(b => {
    if (buyerSearch && !b.name.toLowerCase().includes(buyerSearch.toLowerCase()) && !b.location.toLowerCase().includes(buyerSearch.toLowerCase())) return false;
    if (buyerType && b.type !== buyerType) return false;
    if (buyerCrop && !b.crops.includes(buyerCrop)) return false;
    return true;
  }), [buyerSearch, buyerType, buyerCrop]);

  const CT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p => <p key={p.name} style={{ color: p.color }}>₦{Number(p.value).toLocaleString()}</p>)}</div>;
  };

  const totalRising = mockPrices.filter(p => p.trend === 'up').length;
  const avgChange = (mockPrices.reduce((a, p) => a + p.change, 0) / mockPrices.length).toFixed(1);

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Marketplace" subtitle="Live commodity prices, verified buyers & revenue calculator"
        actions={<>
          <Button variant="secondary" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={() => toast.success('Prices refreshed!')}>Refresh</Button>
          <Button icon={<Bell className="w-4 h-4" />} onClick={() => setAlertOpen(true)}>Set Price Alert</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard label="Tracked Crops" value={mockPrices.length} icon={<BarChart2 className="w-5 h-5" />} color="green" />
        <StatCard label="Rising Prices" value={totalRising} icon={<TrendingUp className="w-5 h-5" />} color="blue" subtitle={`${mockPrices.length - totalRising} falling`} />
        <StatCard label="Avg. Market Change" value={`${avgChange > 0 ? '+' : ''}${avgChange}%`} color={parseFloat(avgChange) >= 0 ? 'green' : 'red'} subtitle="Last 30 days" />
        <StatCard label="Verified Buyers" value={mockBuyers.filter(b => b.verified).length} icon={<Star className="w-5 h-5" />} color="amber" subtitle={`${mockBuyers.length} total`} />
      </div>

      <div className="mb-5">
        <Tabs tabs={[{ value: 'prices', label: 'Live Prices' }, { value: 'buyers', label: 'Buyers Directory' }, { value: 'trends', label: 'Price Trends' }, { value: 'calculator', label: 'Revenue Calculator' }, { value: 'listings', label: '📢 My Listings' }, { value: 'trades', label: '📦 Trade History' }]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* LIVE PRICES */}
      {tab === 'prices' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockPrices.map(p => (
            <div key={p.crop} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => { setSelectedCrop(p.crop); setTab('trends'); }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-extrabold text-[rgb(var(--c-text))]">{p.crop}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{p.unit} · {p.market}</p>
                </div>
                <Badge color={p.volatility === 'low' ? 'green' : p.volatility === 'medium' ? 'amber' : 'red'} size="xs">{p.volatility} vol.</Badge>
              </div>
              <p className="text-3xl font-extrabold text-[rgb(var(--c-text))] mb-1">₦{p.price.toLocaleString()}</p>
              <div className="flex items-center justify-between">
                <div className={`flex items-center gap-1 text-sm font-bold ${p.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                  {p.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  {p.change > 0 ? '+' : ''}{p.change}%
                </div>
                <div className="text-right text-xs text-[rgb(var(--c-muted))]">
                  <span>Forecast: </span><span className="font-bold text-[rgb(var(--c-text))]">₦{p.forecast}</span>
                </div>
              </div>
              <div className="mt-3 h-12">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={(mockHistory[p.crop] || mockHistory['Rice']).slice(-6)}>
                    <defs><linearGradient id={`g${p.crop}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={p.color} stopOpacity={0.3} /><stop offset="95%" stopColor={p.color} stopOpacity={0} /></linearGradient></defs>
                    <Area type="monotone" dataKey="p" stroke={p.color} fill={`url(#g${p.crop})`} strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BUYERS DIRECTORY */}
      {tab === 'buyers' && (
        <>
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-3 mb-4 flex flex-wrap gap-3">
            <input value={buyerSearch} onChange={e => setBuyerSearch(e.target.value)} placeholder="Search buyers..." className="flex-1 min-w-48 px-4 py-2 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-sm text-[rgb(var(--c-text))] focus:outline-none focus:ring-2 focus:ring-green-500" />
            <Select value={buyerType} onChange={e => setBuyerType(e.target.value)} className="w-36"><option value="">All Types</option>{['Processor','Food Company','Manufacturer','Retailer','Exporter','Trader'].map(t => <option key={t}>{t}</option>)}</Select>
            <Select value={buyerCrop} onChange={e => setBuyerCrop(e.target.value)} className="w-32"><option value="">All Crops</option>{CROPS.map(c => <option key={c}>{c}</option>)}</Select>
            {(buyerSearch || buyerType || buyerCrop) && <Button variant="ghost" size="sm" onClick={() => { setBuyerSearch(''); setBuyerType(''); setBuyerCrop(''); }}>Clear</Button>}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredBuyers.map(buyer => (
              <div key={buyer.id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-extrabold text-[rgb(var(--c-text))]">{buyer.name}</p>
                      {buyer.verified && <Badge color="green" size="xs" dot>Verified</Badge>}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[rgb(var(--c-muted))]">
                      <MapPin className="w-3 h-3" />{buyer.location}
                      <span>·</span><Badge color="blue" size="xs">{buyer.type}</Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-sm"><Star className="w-3.5 h-3.5 fill-amber-400" />{buyer.rating}</div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{buyer.deals} deals</p>
                  </div>
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-3 leading-relaxed">{buyer.bio}</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {buyer.crops.map(c => <Badge key={c} color="gray" size="xs">{c}</Badge>)}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="text-[rgb(var(--c-muted))] text-[10px]">Min Quantity</p><p className="font-bold text-[rgb(var(--c-text))]">{buyer.minQty}</p></div>
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2"><p className="text-[rgb(var(--c-muted))] text-[10px]">Payment Terms</p><p className="font-bold text-[rgb(var(--c-text))]">{buyer.paymentTerms}</p></div>
                </div>
                <Button className="w-full" size="sm" onClick={() => { setSelectedBuyer(buyer); setContactOpen(true); }} icon={<Mail className="w-3.5 h-3.5" />}>Contact Buyer</Button>
              </div>
            ))}
            {filteredBuyers.length === 0 && (
              <div className="col-span-2 text-center py-12 text-[rgb(var(--c-muted))]">
                <p className="text-3xl mb-2">🛒</p><p className="font-semibold">No buyers match your filters.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* PRICE TRENDS */}
      {tab === 'trends' && (
        <div className="space-y-5">
          <DataCard title="12-Month Price History" headerRight={
            <Select value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)} className="w-32 text-xs">
              {Object.keys(mockHistory).map(c => <option key={c}>{c}</option>)}
            </Select>
          }>
            {activePriceData && (
              <div className="flex flex-wrap gap-4 mb-4">
                <div><p className="text-xs text-[rgb(var(--c-muted))]">Current</p><p className="text-2xl font-extrabold text-[rgb(var(--c-text))]">₦{activePriceData.price}</p></div>
                <div><p className="text-xs text-[rgb(var(--c-muted))]">30-day Change</p><p className={`text-2xl font-extrabold ${activePriceData.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>{activePriceData.change > 0 ? '+' : ''}{activePriceData.change}%</p></div>
                <div><p className="text-xs text-[rgb(var(--c-muted))]">12m High</p><p className="text-2xl font-extrabold text-blue-600">₦{Math.max(...activeCropData.map(d => d.p))}</p></div>
                <div><p className="text-xs text-[rgb(var(--c-muted))]">12m Low</p><p className="text-2xl font-extrabold text-amber-500">₦{Math.min(...activeCropData.map(d => d.p))}</p></div>
              </div>
            )}
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={activeCropData}>
                <defs><linearGradient id="gTrend" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} /></linearGradient></defs>
                <XAxis dataKey="m" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `₦${v}`} />
                <Tooltip content={<CT />} />
                <Area type="monotone" dataKey="p" stroke="#22c55e" fill="url(#gTrend)" strokeWidth={2.5} dot={{ fill: '#22c55e', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>

          <DataCard title="All Crops — Price Change Ranking">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={[...mockPrices].sort((a, b) => b.change - a.change)} layout="vertical" barSize={16}>
                <XAxis type="number" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v > 0 ? '+' : ''}${v}%`} />
                <YAxis type="category" dataKey="crop" tick={{ fontSize: 11, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip contentStyle={{ background: 'rgb(var(--c-surface))', border: '1px solid rgb(var(--c-border))', borderRadius: 12, fontSize: 11 }} formatter={v => [`${v > 0 ? '+' : ''}${v}%`, 'Change']} />
                <Bar dataKey="change" radius={[0, 6, 6, 0]}>
                  {mockPrices.sort((a, b) => b.change - a.change).map((p, i) => <Cell key={i} fill={p.change >= 0 ? '#22c55e' : '#ef4444'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {/* REVENUE CALCULATOR */}
      {tab === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="Revenue Calculator" subtitle="Estimate earnings from your harvest">
            <div className="space-y-4">
              <FormField label="Crop">
                <Select value={calcCrop} onChange={e => { setCalcCrop(e.target.value); setCalcPrice(''); }}>
                  {CROPS.map(c => <option key={c}>{c}</option>)}
                </Select>
              </FormField>
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 flex items-center justify-between">
                <p className="text-xs text-[rgb(var(--c-muted))]">Current market price</p>
                <p className="font-extrabold text-green-600 text-lg">₦{calcMarketPrice.toLocaleString()}</p>
              </div>
              <FormField label="Quantity (bags / kg / units)" hint="Enter the amount you plan to sell">
                <input type="number" value={calcQty} onChange={e => setCalcQty(e.target.value)} placeholder="e.g. 100" min="0" className="w-full px-4 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-sm text-[rgb(var(--c-text))] focus:outline-none focus:ring-2 focus:ring-green-500" />
              </FormField>
              <FormField label="Override Price (optional)" hint="Leave blank to use current market price">
                <input type="number" value={calcPrice} onChange={e => setCalcPrice(e.target.value)} placeholder={`₦${calcMarketPrice}`} min="0" className="w-full px-4 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-sm text-[rgb(var(--c-text))] focus:outline-none focus:ring-2 focus:ring-green-500" />
              </FormField>
            </div>
          </DataCard>

          <DataCard title="Projected P&L" subtitle={calcQty ? `${calcQty} units × ₦${effectivePrice}` : 'Enter quantity to calculate'}>
            {calcQty ? (
              <div className="space-y-4">
                <div className="text-center py-4">
                  <p className="text-xs text-[rgb(var(--c-muted))] mb-1">Estimated Revenue</p>
                  <p className="text-5xl font-extrabold text-[rgb(var(--c-text))]">₦{revenue.toLocaleString()}</p>
                </div>
                <div className="space-y-2">
                  {[
                    ['Gross Revenue', `₦${revenue.toLocaleString()}`, 'text-[rgb(var(--c-text))] text-sm font-bold'],
                    ['Est. Production Cost (42%)', `-₦${cost.toFixed(0)}`, 'text-red-500 text-sm font-bold'],
                    ['Net Profit', `₦${net.toFixed(0)}`, 'text-blue-600 text-sm font-bold'],
                    ['Profit Margin', `${((net / revenue) * 100).toFixed(1)}%`, 'text-purple-600 text-sm font-bold'],
                  ].map(([l, v, c]) => (
                    <div key={l} className="flex justify-between items-center py-2 border-b border-[rgb(var(--c-border))] last:border-0">
                      <span className="text-xs text-[rgb(var(--c-muted))]">{l}</span>
                      <span className={c}>{v}</span>
                    </div>
                  ))}
                </div>
                <Button className="w-full" size="sm" onClick={() => toast.success('Revenue projection saved to Financial records!')}>Save to Financial Records</Button>
              </div>
            ) : (
              <div className="text-center py-12 text-[rgb(var(--c-muted))]">
                <Calculator className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Enter a crop and quantity to see your P&L projection.</p>
              </div>
            )}
          </DataCard>
        </div>
      )}

      {/* MY LISTINGS */}
      {tab === 'listings' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm font-bold text-[rgb(var(--c-text))]">Active Crop Listings</p>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={()=>toast.success('Create listing dialog')}>New Listing</Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {crop:'Rice',variety:'Swarna Sub-1',qty:2800,unit:'kg',askPrice:0.45,minQty:100,status:'active',views:34,inquiries:6},
              {crop:'Tomato',variety:'UC82',qty:1500,unit:'kg',askPrice:0.45,minQty:50,status:'active',views:21,inquiries:3},
              {crop:'Chilli',variety:'Sombo Dry',qty:800,unit:'kg',askPrice:1.80,minQty:25,status:'active',views:48,inquiries:12},
              {crop:'Cassava',variety:'TME 419',qty:5000,unit:'kg',askPrice:0.22,minQty:500,status:'draft',views:0,inquiries:0},
            ].map((l,i)=>(
              <div key={i} className={`bg-[rgb(var(--c-surface))] border rounded-2xl p-4 ${l.status==='active'?'border-green-200':'border-dashed border-[rgb(var(--c-border))]'}`}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{l.crop}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{l.variety}</p>
                  </div>
                  <Badge color={l.status==='active'?'green':'gray'} dot size="xs">{l.status}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2 text-center"><p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{(l.qty/1000).toFixed(1)}t</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Available</p></div>
                  <div className="bg-[rgb(var(--c-bg))] rounded-lg p-2 text-center"><p className="text-xl font-extrabold text-green-600">${l.askPrice}/kg</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Ask Price</p></div>
                </div>
                <div className="flex justify-between text-[10px] text-[rgb(var(--c-muted))]">
                  <span>👁 {l.views} views</span><span>💬 {l.inquiries} inquiries</span><span>Min: {l.minQty} kg</span>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button size="xs" variant="secondary" className="flex-1" onClick={()=>toast.success('Edit listing')}>Edit</Button>
                  <Button size="xs" className="flex-1" onClick={()=>toast.success('View inquiries')}>Inquiries ({l.inquiries})</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRADE HISTORY */}
      {tab === 'trades' && (
        <div className="space-y-4">
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">{['Date','Crop','Buyer','Qty','Unit Price','Total','Status','Rating'].map(h=><th key={h} className="px-3 py-2.5 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-[rgb(var(--c-border))]">
                {[
                  {date:'2023-10-01',crop:'Rice',buyer:'Lagos Grain Exchange',qty:'2,800 kg',price:'$0.45',total:'$1,260',status:'completed',rating:5},
                  {date:'2023-09-28',crop:'Tomato',buyer:'West Africa Foods Ltd',qty:'1,500 kg',price:'$0.45',total:'$675',status:'completed',rating:4},
                  {date:'2023-09-20',crop:'Chilli',buyer:'Export Nigeria',qty:'600 kg',price:'$1.80',total:'$1,080',status:'completed',rating:5},
                  {date:'2023-10-08',crop:'Cassava',buyer:'Deli Foods Abuja',qty:'3,000 kg',price:'$0.22',total:'$660',status:'in_transit',rating:null},
                  {date:'2023-10-10',crop:'Maize',buyer:'Premier Feeds',qty:'2,000 kg',price:'$0.28',total:'$560',status:'negotiating',rating:null},
                ].map((t,i)=>(
                  <tr key={i} className="hover:bg-[rgb(var(--c-bg))] transition">
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{t.date}</td>
                    <td className="px-3 py-3 font-bold text-[rgb(var(--c-text))]">{t.crop}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-text))]">{t.buyer}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{t.qty}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{t.price}</td>
                    <td className="px-3 py-3 font-extrabold text-green-600">{t.total}</td>
                    <td className="px-3 py-3"><Badge color={t.status==='completed'?'green':t.status==='in_transit'?'blue':'amber'} dot size="xs">{t.status.replace('_',' ')}</Badge></td>
                    <td className="px-3 py-3">{t.rating?'⭐'.repeat(t.rating):'—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MARKET INTEL TAB */}
      {tab === 'market_intel' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧠 AI Market Intelligence" message="Price signals and demand forecasts powered by v9 Nexus AI. Updated daily from Bodija, Mile 12, and major commodity exchanges." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Price Direction','Bullish ↑','green'],['Best Opportunity','Chilli Pepper','teal'],['Worst Seller','Cassava','red'],['AI Confidence','84%','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🤖 AI Price Signals & Recommendations">
            <div className="space-y-3">
              {[
                { crop:'Rice (50kg bag)', signal:'sell', price:'₦38,500', trend:'+9.1%', reason:'Seasonal demand spike ahead of festivities. Sell before Dec oversupply.', urgency:'high' },
                { crop:'Chilli Pepper (kg)', signal:'hold', price:'₦2,800', trend:'+12.4%', reason:'Price still rising — peak expected in 3 weeks. Hold for better returns.', urgency:'medium' },
                { crop:'Tomato (crate)', signal:'sell', price:'₦4,200', trend:'-2.1%', reason:'Price declining due to glut. Move stock now before further drop.', urgency:'high' },
                { crop:'Maize (50kg)', signal:'buy', price:'₦22,000', trend:'-4.8%', reason:'Off-season low price. Buy forward contracts for Q1 resale.', urgency:'low' },
                { crop:'Cassava (kg)', signal:'hold', price:'₦340', trend:'+1.2%', reason:'Stable price — no urgent action needed. Monitor monthly.', urgency:'low' },
              ].map(s => (
                <div key={s.crop} className={`flex items-start gap-4 p-4 rounded-xl border ${s.signal==='sell'?'border-blue-200 bg-blue-50 dark:bg-blue-900/10':s.signal==='buy'?'border-green-200 bg-green-50 dark:bg-green-900/10':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                  <div className="flex-1">
                    <p className="font-extrabold text-xs">{s.crop}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.reason}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{s.price}</p>
                    <p className={`text-[10px] font-bold ${s.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>{s.trend}</p>
                    <Badge color={s.signal==='sell'?'blue':s.signal==='buy'?'green':'amber'} size="xs" className="mt-1">{s.signal.toUpperCase()}</Badge>
                  </div>
                </div>
              ))}
              <div className="text-center pt-2">
                <Button variant="secondary" onClick={() => window.location.href='/market-intelligence'}>Open Full Market Intelligence Dashboard →</Button>
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {/* CONTRACTS TAB */}
      {tab === 'contracts' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Contracts','4','blue'],['Total Value','$48,200','green'],['Upcoming Deliveries','2','amber'],['Avg Contract Size','$12,050','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Contract Registry">
            <div className="space-y-3">
              {[
                { buyer:'Shoprite Nigeria', crop:'Rice IR64', qty:'5,000 kg/month', price:'$0.48/kg', value:'$2,400/mo', starts:'2023-10-01', ends:'2024-03-31', status:'active', terms:'Monthly delivery; payment within 14 days' },
                { buyer:'Dangote Flour Mills', crop:'Maize Hybrid', qty:'20,000 kg', price:'$0.22/kg', value:'$4,400', starts:'2023-11-01', ends:'2023-12-31', status:'signed', terms:'Single delivery; 50% upfront deposit' },
                { buyer:'Mile 12 Cooperative', crop:'Tomato Roma', qty:'Variable', price:'Market rate', value:'Est. $3,200', starts:'2023-10-08', ends:'Rolling', status:'active', terms:'Weekly; spot price -5% for volume commitment' },
                { buyer:'FGN School Feeding', crop:'Rice + Maize', qty:'10,000 kg/month', price:'$0.38/kg avg', value:'$3,800/mo', starts:'2024-01-01', ends:'2024-12-31', status:'negotiating', terms:'Tender pending — submit bid by Nov 30' },
              ].map(c => (
                <div key={c.buyer} className={`p-4 rounded-2xl border ${c.status==='active'?'border-green-200 bg-green-50/30 dark:bg-green-900/5':c.status==='negotiating'?'border-amber-200 bg-amber-50/30 dark:bg-amber-900/5':'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div><p className="font-extrabold text-sm">{c.buyer}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{c.crop} · {c.starts} → {c.ends}</p></div>
                    <Badge color={c.status==='active'?'green':c.status==='signed'?'blue':c.status==='negotiating'?'amber':'gray'} dot size="xs">{c.status}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[9px] mb-2">
                    {[['Qty',c.qty],['Price',c.price],['Value',c.value]].map(([l,v]) => <div key={l} className="bg-white/60 dark:bg-black/10 rounded p-1.5 text-center"><p className="text-[rgb(var(--c-muted))]">{l}</p><p className="font-bold">{v}</p></div>)}
                  </div>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">📋 Terms: {c.terms}</p>
                  <Button size="xs" className="mt-2" onClick={() => toast.success('Contract details opened')}>View Contract</Button>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}
      <Modal isOpen={alertOpen} onClose={() => setAlertOpen(false)} title="Set Price Alert" subtitle="Get notified when prices hit your target" size="sm">
        <div className="space-y-4">
          <FormField label="Crop"><Select value={alertForm.crop} onChange={e => setAlertForm(p => ({ ...p, crop: e.target.value }))}>{CROPS.map(c => <option key={c}>{c}</option>)}</Select></FormField>
          <FormField label="Alert When Price Is">
            <div className="flex gap-2">
              {['above', 'below'].map(d => (
                <button key={d} onClick={() => setAlertForm(p => ({ ...p, direction: d }))} className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition capitalize ${alertForm.direction === d ? 'bg-green-600 text-white border-green-600' : 'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-green-300'}`}>{d}</button>
              ))}
            </div>
          </FormField>
          <FormField label="Target Price (₦)"><input type="number" value={alertForm.targetPrice} onChange={e => setAlertForm(p => ({ ...p, targetPrice: e.target.value }))} placeholder="e.g. 350" className="w-full px-4 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-sm focus:outline-none focus:ring-2 focus:ring-green-500" /></FormField>
          <FormField label="Notify Via">
            <div className="flex gap-2">
              {['email', 'sms', 'push'].map(n => (
                <button key={n} onClick={() => setAlertForm(p => ({ ...p, notify: n }))} className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition uppercase ${alertForm.notify === n ? 'bg-green-600 text-white border-green-600' : 'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-green-300'}`}>{n}</button>
              ))}
            </div>
          </FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setAlertOpen(false)}>Cancel</Button>
            <Button onClick={() => { setAlertOpen(false); toast.success(`Alert set! You'll be notified when ${alertForm.crop} goes ${alertForm.direction} ₦${alertForm.targetPrice}.`); }} icon={<Bell className="w-4 h-4" />}>Set Alert</Button>
          </div>
        </div>
      </Modal>

      {/* CONTACT BUYER MODAL */}
      <Modal isOpen={contactOpen} onClose={() => setContactOpen(false)} title={selectedBuyer?.name} subtitle={selectedBuyer?.type} size="sm">
        {selectedBuyer && (
          <div className="space-y-4">
            <div className="bg-[rgb(var(--c-bg))] rounded-2xl p-4 space-y-3">
              {[['📧', 'Email', selectedBuyer.contact], ['📞', 'Phone', selectedBuyer.phone], ['📍', 'Location', selectedBuyer.location], ['📦', 'Min Quantity', selectedBuyer.minQty], ['💳', 'Payment Terms', selectedBuyer.paymentTerms]].map(([icon, l, v]) => (
                <div key={l} className="flex items-center gap-3">
                  <span className="text-xl">{icon}</span>
                  <div><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p></div>
                </div>
              ))}
            </div>
            <FormField label="Your Message"><textarea rows={4} placeholder={`Hello ${selectedBuyer.name.split(' ')[0]}, I have [crop] available for sale...`} className="w-full px-4 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-sm text-[rgb(var(--c-text))] focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" /></FormField>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => { setContactOpen(false); toast.success(`Message sent to ${selectedBuyer.name}!`); }} icon={<Mail className="w-4 h-4" />}>Send Message</Button>
              <Button variant="secondary" onClick={() => { toast.success(`Calling ${selectedBuyer.phone}...`); }} icon={<Phone className="w-4 h-4" />}>Call</Button>
            </div>
          </div>
        )}
      </Modal>
      {tab === 'auction' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔨 Live Auction Platform" message="Post crops for competitive bidding. Buyers across Nigeria compete in real-time, driving prices above market average by 8–15%." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Auctions','3 live now','green'],['Registered Buyers','284 buyers','teal'],['Avg Price Premium','12.4% above mkt','blue'],['Settlement Rate','98.8%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-4">
            {[
              { id:'AUC-2411', crop:'Rice (5kg premium branded bags)', qty:'120 bags', grade:'A', startPrice:24500, currentBid:26800, bids:14, endsIn:'2h 34m', leading:'FoodMart Superstores', reserve:25000, met:true },
              { id:'AUC-2412', crop:'Dried Chilli (Grade Export)', qty:'80 kg', grade:'Export A', startPrice:1200, currentBid:1480, bids:8, endsIn:'5h 12m', leading:'SpiceWorld Abuja', reserve:1300, met:true },
              { id:'AUC-2413', crop:'Cabbage (Field Z, Fresh)', qty:'200 heads', grade:'A+', startPrice:280, currentBid:295, bids:3, endsIn:'23h 40m', leading:'FreshMart Lagos', reserve:300, met:false },
            ].map(a => (
              <div key={a.id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-sm">{a.crop}</p>
                      <Badge color="green" dot size="xs">LIVE</Badge>
                      <Badge color={a.grade === 'Export A' ? 'blue' : a.grade === 'A+' ? 'green' : 'teal'} size="xs">{a.grade}</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{a.qty} · {a.id} · Ends in {a.endsIn}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-green-600">₦{a.currentBid.toLocaleString()}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">Current bid · {a.bids} bids</p>
                  </div>
                </div>
                <div className="px-4 py-3 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div><p className="text-[rgb(var(--c-muted))]">Start price</p><p className="font-bold">₦{a.startPrice.toLocaleString()}</p></div>
                  <div><p className="text-[rgb(var(--c-muted))]">Reserve price</p><p className={`font-bold ${a.met ? 'text-green-600' : 'text-amber-500'}`}>₦{a.reserve.toLocaleString()} {a.met ? '✓ Met' : 'Not met'}</p></div>
                  <div><p className="text-[rgb(var(--c-muted))]">Leading bidder</p><p className="font-bold">{a.leading}</p></div>
                  <div className="flex items-end justify-end gap-2">
                    <Button size="xs" variant="secondary" onClick={() => toast.success(`Viewed: ${a.id}`)}>View Bids</Button>
                    <Button size="xs" variant="danger" onClick={() => toast.success(`Auction ${a.id} ended early`)}>End Early</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={() => toast.success('New auction draft created')}>Create New Auction</Button>
        </div>
      )}

      {tab === 'buyers_network' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤝 Verified Buyers Network" message="Connect with 284+ verified buyers across Nigeria and internationally. All buyers are KYC-verified with transaction history." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Verified Buyers','284 active','green'],['Your Preferred Buyers','8','teal'],['Avg Payment Time','4.2 days','blue'],['Dispute Rate','0.8%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="⭐ Your Preferred Buyers">
            <div className="space-y-3">
              {[
                { name:'FoodMart Superstores PLC', type:'Supermarket chain', crops:['Rice','Tomato','Cabbage'], transactions:24, volume:'₦2,840,000', payment:'3 days avg', rating:4.8, badge:'Top Buyer', locations:'Abuja, Lagos, Kano' },
                { name:'Abuja Meat Company Ltd', type:'Livestock processor', crops:['Cattle','Goats'], transactions:12, volume:'₦1,248,000', payment:'5 days avg', rating:4.6, badge:'Verified', locations:'Abuja' },
                { name:'SpiceWorld Nigeria Ltd', type:'Spice processor/exporter', crops:['Chilli','Sesame'], transactions:8, volume:'₦640,000', payment:'7 days avg', rating:4.2, badge:'Exporter', locations:'Lagos' },
                { name:'Emeka Butchery Stores', type:'Retail butchery', crops:['Goats','Cattle'], transactions:6, volume:'₦320,000', payment:'2 days avg', rating:4.9, badge:'Fast Payer', locations:'Abuja' },
              ].map(b => (
                <div key={b.name} className="flex items-start gap-4 p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/20 flex items-center justify-center text-2xl shrink-0">🏢</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="font-extrabold text-sm">{b.name}</p>
                      <Badge color="blue" size="xs">{b.type}</Badge>
                      <Badge color={b.badge === 'Top Buyer' ? 'amber' : b.badge === 'Fast Payer' ? 'green' : 'teal'} size="xs">{b.badge}</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mb-1">📍 {b.locations}</p>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {b.crops.map(c => <Badge key={c} color="green" size="xs">{c}</Badge>)}
                    </div>
                    <div className="flex gap-4 text-[10px]">
                      <span><span className="text-[rgb(var(--c-muted))]">Transactions: </span><span className="font-bold">{b.transactions}</span></span>
                      <span><span className="text-[rgb(var(--c-muted))]">Volume: </span><span className="font-bold text-green-600">{b.volume}</span></span>
                      <span><span className="text-[rgb(var(--c-muted))]">Payment: </span><span className="font-bold">{b.payment}</span></span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1 justify-end mb-2">
                      <span className="text-amber-400">★</span>
                      <span className="font-bold text-sm">{b.rating}</span>
                    </div>
                    <Button size="xs" onClick={() => toast.success(`Message sent to ${b.name}`)}>Message</Button>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}


      {tab === 'order_management' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📦 Order Management Centre" message="Manage all incoming orders, packing lists, dispatch scheduling, and delivery confirmation in one workflow." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Open Orders','4','amber'],['Ready to Pack','2','green'],['Dispatched Today','1','teal'],['Revenue This Week','₦248,000','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📦 Order Pipeline">
            <div className="space-y-3">
              {[
                {id:'ORD-2023-048',buyer:'FoodMart Superstores',items:'Rice 20 bags (Grade A 50kg)',value:'₦96,000',placed:'Oct 13',required:'Oct 15 (TODAY)',status:'ready_to_dispatch',paid:true},
                {id:'ORD-2023-049',buyer:'Abuja Meat Co.',items:'Cattle 2 heads (Grade A Gudali)',value:'₦1,160,000',placed:'Oct 12',required:'Oct 18',status:'packing',paid:false},
                {id:'ORD-2023-050',buyer:'SpiceWorld UK',items:'Chilli dried 400kg Grade A Export',value:'$11,200',placed:'Oct 10',required:'Oct 28',status:'in_preparation',paid:true},
                {id:'ORD-2023-047',buyer:'SPAR Nigeria — Abuja',items:'Cabbage 80 heads (2.5kg+ Grade A)',value:'₦48,000',placed:'Oct 14',required:'Oct 17',status:'harvesting',paid:false},
              ].map(o => (
                <div key={o.id} className={`p-3.5 rounded-2xl border ${o.status==='ready_to_dispatch'?'border-green-200 bg-green-50/10':o.status==='packing'?'border-blue-200':'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <code className="text-[9px] font-mono">{o.id}</code>
                        <Badge color={o.paid?'green':'amber'} size="xs">{o.paid?'✓ Paid':'Payment due'}</Badge>
                        <Badge color={o.status==='ready_to_dispatch'?'green':o.status==='packing'?'blue':o.status==='harvesting'?'amber':'gray'} dot size="xs">{o.status.replace(/_/g,' ')}</Badge>
                      </div>
                      <p className="font-extrabold text-sm mt-1">{o.buyer}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{o.items}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-green-600">{o.value}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Required: {o.required}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {o.status==='ready_to_dispatch' && <Button size="xs" onClick={() => toast.success('Dispatch confirmed')}>Confirm Dispatch</Button>}
                    {o.status==='packing' && <Button size="xs" variant="secondary" onClick={() => toast.success('Packing list opened')}>Packing List</Button>}
                    <Button size="xs" variant="secondary" onClick={() => toast.success('Invoice opened')}>Invoice</Button>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'my_listings' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏪 My Product Listings" message="Manage your active produce listings across all marketplaces — prices, volumes, and buyer inquiries." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Listings','6','green'],['Total Listed Value','₦2,840,000','teal'],['Buyer Inquiries Today','3','blue'],['Avg Time to Sell','4.2 days','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🏪 Active Product Listings">
            <div className="space-y-3">
              {[
                {id:'LST-2411',product:'White Rice FARO 44 (Milled)',qty:'6 bags (50kg)',price_per:'₦4,800/bag',total:'₦28,800',quality:'Grade B Premium',cert:'GlobalG.A.P.',views:48,inquiries:2,listed:'Oct 14',expires:'Oct 28',channel:'Agrifuture + TradeDepot',status:'active'},
                {id:'LST-2408',product:'Dried Red Chilli (Bird's Eye)',qty:'280 kg',price_per:'₦2,400/kg',total:'₦672,000',quality:'Export Grade A',cert:'GlobalG.A.P. + NAQS cert',views:124,inquiries:6,listed:'Oct 10',expires:'Nov 10',channel:'All channels + SpiceWorld direct',status:'active'},
                {id:'LST-2405',product:'Fresh Cabbage (KK Cross F1)',qty:'2,200 kg',price_per:'₦9,200/crate (30kg)',total:'₦675,500',quality:'Grade B (head weight avg 1.8kg)',cert:'NAFDAC registered',views:84,inquiries:4,listed:'Oct 8',expires:'Oct 20',channel:'Abuja wholesale + FoodMart',status:'active'},
              ].map(l => (
                <div key={l.id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <code className="text-[9px] font-mono text-[rgb(var(--c-muted))]">{l.id}</code>
                        <Badge color="green" dot size="xs">{l.status}</Badge>
                      </div>
                      <p className="font-extrabold text-sm">{l.product}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{l.channel}</p>
                    </div>
                    <p className="text-xl font-black text-green-600 shrink-0 ml-2">{l.total}</p>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-[9px] mb-2">
                    <div><p className="text-[rgb(var(--c-muted))]">Quantity</p><p className="font-bold">{l.qty}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Price</p><p className="font-bold text-green-600">{l.price_per}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Views / Inquiries</p><p className="font-bold">{l.views} / {l.inquiries}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Expires</p><p className="font-bold">{l.expires}</p></div>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    <Badge color="blue" size="xs">{l.quality}</Badge>
                    <Badge color="green" size="xs">{l.cert}</Badge>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" className="mt-3" onClick={() => toast.success('New listing created')}>Create New Listing</Button>
          </DataCard>
        </div>
      )}

    </div>
  );
}
