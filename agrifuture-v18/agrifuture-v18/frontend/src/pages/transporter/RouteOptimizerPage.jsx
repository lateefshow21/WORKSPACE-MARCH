import { useState } from 'react';
const ROUTES = [
  {id:'rt1',from:'Karu, Nasarawa',to:'Wuse II, FCT',distKm:42,avgTime:'1h 20m',fuelCost:16800,tollCost:900,profit:28300,rating:4.8,jobs:18},
  {id:'rt2',from:'Jos, Plateau',to:'Wuse II, FCT',distKm:320,avgTime:'6h 15m',fuelCost:82000,tollCost:4200,profit:84800,rating:4.6,jobs:7},
  {id:'rt3',from:'Lafia, Nasarawa',to:'Garki, FCT',distKm:85,avgTime:'2h',fuelCost:34000,tollCost:1800,profit:44200,rating:4.9,jobs:12},
  {id:'rt4',from:'Makurdi, Benue',to:'Lagos, Lagos',distKm:850,avgTime:'14h',fuelCost:210000,tollCost:12000,profit:162000,rating:4.5,jobs:3},
];

export default function RouteOptimizerPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [result, setResult] = useState(null);

  const optimize = () => {
    setResult({
      recommended:ROUTES[0],
      alternatives:ROUTES.slice(1,3),
      savings:'₦12,400 vs direct route',
      tips:['Depart before 6am to avoid FCT traffic','Fuel at Keffi Shell — lowest price on route','Combine with return load from Mile 12 market'],
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Route Optimizer <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
        <p className="text-sm text-[rgb(var(--c-muted))]">Optimize delivery routes for cost, time and profitability</p>
      </div>
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-5">
        <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Plan a Route</h3>
        <div className="grid sm:grid-cols-2 gap-3 mb-4">
          <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">From</label><input value={from} onChange={e=>setFrom(e.target.value)} placeholder="Origin city/address" className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/></div>
          <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">To</label><input value={to} onChange={e=>setTo(e.target.value)} placeholder="Destination city/address" className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/></div>
        </div>
        <button onClick={optimize} className="w-full py-2.5 bg-[rgb(var(--c-accent))] text-white rounded-xl font-medium text-sm hover:opacity-90">🗺️ Optimize Route</button>
      </div>
      {result && (
        <div className="space-y-3">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="text-xs font-semibold text-green-700 mb-2">✅ RECOMMENDED ROUTE</div>
            <div className="font-semibold text-[rgb(var(--c-text))]">{result.recommended.from} → {result.recommended.to}</div>
            <div className="grid grid-cols-3 gap-3 mt-3 text-center">
              <div><div className="font-bold text-[rgb(var(--c-text))]">{result.recommended.distKm} km</div><div className="text-xs text-[rgb(var(--c-muted))]">Distance</div></div>
              <div><div className="font-bold text-[rgb(var(--c-text))]">{result.recommended.avgTime}</div><div className="text-xs text-[rgb(var(--c-muted))]">Avg Time</div></div>
              <div><div className="font-bold text-green-600">+₦{result.recommended.profit.toLocaleString()}</div><div className="text-xs text-[rgb(var(--c-muted))]">Est. Profit</div></div>
            </div>
          </div>
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
            <div className="text-xs font-semibold text-[rgb(var(--c-muted))] mb-2">💡 ROUTE TIPS</div>
            {result.tips.map((tip,i)=><div key={i} className="text-sm text-[rgb(var(--c-text))] mb-1">• {tip}</div>)}
          </div>
        </div>
      )}
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[rgb(var(--c-border))]"><h3 className="font-semibold text-[rgb(var(--c-text))]">My Route Performance</h3></div>
        {ROUTES.map(r=>(
          <div key={r.id} className="flex items-center gap-3 px-5 py-4 border-b border-[rgb(var(--c-border))] last:border-0">
            <div className="flex-1"><div className="text-sm font-medium text-[rgb(var(--c-text))]">{r.from} → {r.to}</div><div className="text-xs text-[rgb(var(--c-muted))]">{r.distKm}km · {r.avgTime} · {r.jobs} jobs</div></div>
            <div className="text-right"><div className="font-semibold text-green-600 text-sm">+₦{r.profit.toLocaleString()}</div><div className="text-xs text-[rgb(var(--c-muted))]">avg profit</div></div>
            <div className="text-sm text-yellow-500">⭐ {r.rating}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
