import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, AlertBanner } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const JOBS = [
  {id:'SHIP-002415',route:'Kaduna → Abuja',cargo:'Soybean — 5 tonnes',budget:'₦45,000–₦65,000',distance:'190 km',weight:'5000 kg',farmer:'Kaduna Farms Ltd',deadline:'Oct 17',type:'standard',cold:false,bids:3},
  {id:'SHIP-002416',route:'Benue → Port Harcourt',cargo:'Cassava — 8 tonnes',budget:'₦90,000–₦120,000',distance:'420 km',weight:'8000 kg',farmer:'Benue Harvest Co.',deadline:'Oct 18',type:'standard',cold:false,bids:1},
  {id:'SHIP-002417',route:'Plateau → Kano',cargo:'Tomato — 3 tonnes',budget:'₦55,000–₦75,000',distance:'280 km',weight:'3000 kg',farmer:'Plateau Veg Farm',deadline:'Oct 17',type:'refrigerated',cold:true,bids:2},
  {id:'SHIP-002418',route:'Nasarawa → Lagos',cargo:'Dried Chilli — 500 kg',budget:'₦65,000–₦85,000',distance:'800 km',weight:'500 kg',farmer:'Nasarawa Spice Farm',deadline:'Oct 20',type:'standard',cold:false,bids:0},
];

export default function AvailableJobsPage() {
  const { toast } = useToast();
  const [bids, setBids] = useState({});
  const [filter, setFilter] = useState('all');

  const filtered = filter==='all' ? JOBS : filter==='cold' ? JOBS.filter(j=>j.cold) : JOBS.filter(j=>!j.cold);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">🔍 Available Jobs</h1><p className="text-sm text-[rgb(var(--c-muted))]">Bid on open shipment requests near you</p></div>
        <div className="flex gap-2">
          {['all','cold','standard'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition capitalize ${filter===f?'bg-amber-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{f}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Available Jobs" value={JOBS.length} icon="📦" color="amber"/>
        <KPICard title="New Today" value="2" icon="🆕" color="green"/>
        <KPICard title="Your Active Bids" value={Object.keys(bids).length} icon="💬" color="blue"/>
        <KPICard title="Avg Job Value" value="₦71K" icon="💰" color="teal"/>
      </div>

      <AlertBanner type="info" title="Bidding Tips" message="Competitive bids within 10% of budget get 3× more acceptances. Respond quickly — farmers accept within 2 hours on average." dismissible/>

      <div className="space-y-4">
        {filtered.map(job => (
          <DataCard key={job.id} title={`${job.cold?'❄️':'📦'} ${job.id} — ${job.route}`}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs mb-3">
              {[['Cargo',job.cargo],['Distance',job.distance],['Weight',job.weight],['Budget',job.budget],['Farmer',job.farmer],['Deadline',job.deadline],['Current Bids',`${job.bids} bid(s)`],['Type',job.type+(job.cold?' (COLD CHAIN)':'')]].map(([k,v])=>(
                <div key={k} className={`p-2 rounded-xl ${job.cold?'bg-blue-50 dark:bg-blue-900/10':'bg-[rgb(var(--c-bg))]'}`}>
                  <p className="text-[8px] text-[rgb(var(--c-muted))]">{k}</p>
                  <p className="font-bold">{v}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <input type="number" placeholder={`Your bid (₦) — Budget: ${job.budget}`}
                value={bids[job.id] || ''}
                onChange={e => setBids(b=>({...b,[job.id]:e.target.value}))}
                className="w-64 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30"/>
              <Button onClick={()=>{ if(!bids[job.id]) return toast({type:'error',title:'Enter a bid amount'}); toast({type:'success',title:`Bid of ₦${Number(bids[job.id]).toLocaleString()} placed for ${job.id}!`}); }}>
                Place Bid
              </Button>
              {job.cold && <Badge color="blue" size="sm">❄️ Cold Chain Required</Badge>}
            </div>
          </DataCard>
        ))}
      </div>
    </div>
  );
}