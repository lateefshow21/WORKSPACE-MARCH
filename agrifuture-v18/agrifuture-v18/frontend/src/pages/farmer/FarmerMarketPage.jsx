import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
const PRICES = [
  {m:'Apr',rice:4200,chilli:2000,moringa:3200},{m:'May',rice:4400,chilli:2200,moringa:3400},{m:'Jun',rice:4600,chilli:2300,moringa:3600},
  {m:'Jul',rice:4750,chilli:2350,moringa:3700},{m:'Aug',rice:4800,chilli:2400,moringa:3800},{m:'Sep',rice:4700,chilli:2350,moringa:3750},{m:'Oct',rice:4850,chilli:2400,moringa:3800},
];
const DEMAND = [
  {state:'FCT',rice:8400,chilli:4200,moringa:1800},{state:'Lagos',rice:22000,chilli:12000,moringa:5200},{state:'Kano',rice:18000,chilli:9000,moringa:2800},
  {state:'PH',rice:7200,chilli:5400,moringa:2100},{state:'Ibadan',rice:9600,chilli:6800,moringa:3200},
];
const OPPS = [
  {buyer:'Lagos Food Hub',product:'Rice FARO 44',qty:'2,000 kg',priceOffer:'₦5,100/kg',above:'+6.3%',deadline:'Oct 25',verified:true},
  {buyer:'NatSpice Exports',product:'Dried Red Chilli',qty:'500 kg',priceOffer:'₦2,800/kg',above:'+16.7%',deadline:'Oct 28',verified:true},
  {buyer:'HealthMart NG',product:'Moringa Powder',qty:'100 kg',priceOffer:'₦4,500/kg',above:'+18.4%',deadline:'Nov 1',verified:false},
];

export default function FarmerMarketPage() {
  const [tab, setTab] = useState('prices');
  const [showEnquiry, setShowEnquiry] = useState(null);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Market Intelligence <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Live market prices, demand analysis & buyer opportunities</p>
        </div>
        <button className="px-4 py-2 bg-[rgb(var(--c-accent))] text-white rounded-lg text-sm font-semibold hover:opacity-90">Set Price Alert</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{label:'Rice FARO 44',val:'₦4,850/kg',change:'+3.2%',up:true},{label:'Dried Chilli',val:'₦2,400/kg',change:'+2.1%',up:true},{label:'Moringa Powder',val:'₦3,800/kg',change:'-0.8%',up:false},{label:'Market Opp.',val:'3 Active',change:'₦40K premium',up:true}].map(k=>(
          <div key={k.label} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
            <div className="text-xs text-[rgb(var(--c-muted))] mb-1">{k.label}</div>
            <div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.val}</div>
            <div className={`text-xs font-medium ${k.up?'text-green-600':'text-red-500'}`}>{k.change}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 border-b border-[rgb(var(--c-border))]">
        {['prices','demand','opportunities'].map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px transition-colors ${tab===t?'border-[rgb(var(--c-accent))] text-[rgb(var(--c-accent))]':'border-transparent text-[rgb(var(--c-muted))]'}`}>{t}</button>
        ))}
      </div>

      {tab==='prices' && (
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Price Trends (₦/kg) — Last 7 Months</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={PRICES}><CartesianGrid strokeDasharray="3 3" opacity={0.3}/><XAxis dataKey="m" tick={{fontSize:12}}/><YAxis tick={{fontSize:12}}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
              <Line type="monotone" dataKey="rice" stroke="#10b981" name="Rice FARO 44" dot={false} strokeWidth={2}/>
              <Line type="monotone" dataKey="chilli" stroke="#f59e0b" name="Dried Chilli" dot={false} strokeWidth={2}/>
              <Line type="monotone" dataKey="moringa" stroke="#6366f1" name="Moringa" dot={false} strokeWidth={2}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {tab==='demand' && (
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Demand by State (kg/month)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={DEMAND}><CartesianGrid strokeDasharray="3 3" opacity={0.3}/><XAxis dataKey="state" tick={{fontSize:12}}/><YAxis tick={{fontSize:12}}/><Tooltip/>
              <Bar dataKey="rice" fill="#10b981" name="Rice"/>
              <Bar dataKey="chilli" fill="#f59e0b" name="Chilli"/>
              <Bar dataKey="moringa" fill="#6366f1" name="Moringa"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {tab==='opportunities' && (
        <div className="space-y-3">
          {OPPS.map((o,i)=>(
            <div key={i} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[rgb(var(--c-text))]">{o.buyer}</span>
                    {o.verified && <span className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded-full">✓ Verified</span>}
                  </div>
                  <div className="text-sm text-[rgb(var(--c-muted))]">{o.product} · {o.qty}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[rgb(var(--c-text))]">{o.priceOffer}</div>
                  <div className="text-xs text-green-600 font-medium">{o.above} market</div>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-[rgb(var(--c-muted))]">Deadline: {o.deadline}</span>
                <div className="flex gap-2">
                  <button onClick={()=>setShowEnquiry(o)} className="px-3 py-1.5 text-xs bg-[rgb(var(--c-accent))] text-white rounded-lg hover:opacity-90">Respond</button>
                  <button className="px-3 py-1.5 text-xs border border-[rgb(var(--c-border))] rounded-lg text-[rgb(var(--c-text))]">Decline</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showEnquiry && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[rgb(var(--c-surface))] rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-1 text-[rgb(var(--c-text))]">Respond to {showEnquiry.buyer}</h3>
            <p className="text-sm text-[rgb(var(--c-muted))] mb-4">{showEnquiry.product} · {showEnquiry.qty} at {showEnquiry.priceOffer}</p>
            <textarea className="w-full border border-[rgb(var(--c-border))] rounded-lg p-3 text-sm mb-4 bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]" rows={3} placeholder="Your response message..."/>
            <div className="flex gap-2">
              <button onClick={()=>setShowEnquiry(null)} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">Accept & Respond</button>
              <button onClick={()=>setShowEnquiry(null)} className="px-4 py-2 border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))] rounded-lg text-sm hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
