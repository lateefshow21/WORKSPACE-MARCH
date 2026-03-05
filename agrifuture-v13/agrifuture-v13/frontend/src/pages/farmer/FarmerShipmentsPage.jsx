import { useState } from 'react';
import { StatCard, Badge, Button, DataCard, Tabs, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const SHIPMENTS = [
  {id:'SHIP-002411',order:'ORD-002411',transporter:'ABC Haulage Ltd',driver:'Abubakar Sule',plate:'ABJ-384-HG',phone:'0802-XXX-1234',from:'Farm Nasarawa',to:'FoodMart Garki Abuja',status:'in_transit',eta:'Today 14:00',weight:'10 tonnes',agreed_price:85000,distance:'120 km'},
  {id:'SHIP-002408',order:'ORD-002408',transporter:'DHL Nigeria',driver:'DHL Fleet',plate:'—',phone:'0700-234-000',from:'Farm → Lagos Port',to:'SpiceWorld UK London',status:'picked_up',eta:'Nov 5 (UK)',weight:'280 kg',agreed_price:48000,distance:'1,400 km'},
  {id:'SHIP-002405',order:'ORD-002405',transporter:'Pending — 3 bids',driver:'—',plate:'—',phone:'—',from:'Farm Nasarawa',to:'Mama's Kitchen Abuja',status:'quote_received',eta:'—',weight:'1.5 tonnes',agreed_price:null,distance:'80 km'},
];

const STATUS_COLORS = { quote_received:'amber',accepted:'blue',picked_up:'teal',in_transit:'indigo',delivered:'green',confirmed:'green',failed:'red' };

export default function FarmerShipmentsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('active');
  const [bids, setBids] = useState({
    'SHIP-002405': [
      {transporter:'Swift Agri Logistics',rating:4.6,deliveries:842,bid:32000,vehicle:'Pickup truck',eta:'Same day'},
      {transporter:'Nasarawa Express Haulage',rating:4.2,deliveries:412,bid:28000,vehicle:'Van',eta:'3h'},
      {transporter:'Okeke Transport Co.',rating:3.9,deliveries:284,bid:24000,vehicle:'Pickup truck',eta:'4h'},
    ]
  });

  const acceptBid = (shipId, transporter) => toast({type:'success', title:`Bid accepted!`, message:`${transporter} will handle your shipment`});

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">🚛 Shipments</h1><p className="text-sm text-[rgb(var(--c-muted))]">Track all outgoing produce shipments</p></div>
        <Button onClick={()=>toast({type:'info',title:'Request shipment flow opening…'})}>+ Request Shipment</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Shipments" value="2" icon="🚛" color="blue"/>
        <KPICard title="Pending Bids" value="1" icon="⏳" color="amber"/>
        <KPICard title="On-Time Rate" value="94%" icon="✅" color="green" trendValue="+2%" trend="up"/>
        <KPICard title="Total Shipping Cost (Oct)" value="₦133K" icon="💰" color="teal"/>
      </div>

      <Tabs tabs={[{value:'active',label:'🚛 Active'},{value:'bids',label:'💬 Pending Bids'},{value:'all',label:'All Shipments'}]} active={tab} onChange={setTab}/>

      {tab === 'active' && (
        <div className="space-y-4">
          {SHIPMENTS.filter(s=>['in_transit','picked_up'].includes(s.status)).map(s=>(
            <DataCard key={s.id} title={`🚛 ${s.id} — ${s.from} → ${s.to}`}>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {[['Transporter',s.transporter],['Driver',s.driver],['Plate',s.plate],['Phone',s.phone],['Weight',s.weight],['Distance',s.distance],['Agreed Price',s.agreed_price?`₦${s.agreed_price.toLocaleString()}`:'TBD'],['ETA',s.eta]].map(([k,v])=>(
                  <div key={k} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                    <p className="text-[rgb(var(--c-muted))] text-[8px]">{k}</p>
                    <p className="font-bold">{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge color={STATUS_COLORS[s.status]||'gray'} dot size="sm">{s.status.replace(/_/g,' ')}</Badge>
                <button onClick={()=>toast({type:'info',title:'Live tracking opened'})} className="text-xs text-blue-600 font-bold hover:underline">Track Live</button>
              </div>
            </DataCard>
          ))}
        </div>
      )}

      {tab === 'bids' && (
        <div className="space-y-4">
          {SHIPMENTS.filter(s=>s.status==='quote_received').map(s=>(
            <DataCard key={s.id} title={`📬 Bids for ${s.id} — ${s.from} → ${s.to}`}>
              <p className="text-xs text-[rgb(var(--c-muted))] mb-3">Select a transporter bid to confirm this shipment</p>
              <div className="space-y-3">
                {(bids[s.id]||[]).map((bid,i)=>(
                  <div key={bid.transporter} className={`flex items-center gap-4 p-3.5 rounded-2xl border ${i===0?'border-green-200 bg-green-50/10':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-extrabold text-sm">{bid.transporter}</p>
                        {i===0 && <Badge color="green" size="xs">⭐ Best Value</Badge>}
                      </div>
                      <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                        <span>⭐ {bid.rating} ({bid.deliveries} deliveries)</span>
                        <span>🚗 {bid.vehicle}</span>
                        <span>⏱️ ETA: {bid.eta}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-2xl font-black text-green-600">₦{bid.bid.toLocaleString()}</p>
                      <button onClick={()=>acceptBid(s.id, bid.transporter)} className="text-[9px] bg-green-600 text-white px-3 py-1 rounded-full font-bold hover:bg-green-700 transition mt-1">Accept Bid</button>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          ))}
        </div>
      )}

      {tab === 'all' && (
        <DataCard>
          <DataTable
            columns={[
              {key:'id',label:'Shipment ID',render:v=><code className="text-[9px] font-mono">{v}</code>},
              {key:'order',label:'Order'},
              {key:'transporter',label:'Transporter'},
              {key:'from',label:'From'},
              {key:'to',label:'To'},
              {key:'weight',label:'Weight'},
              {key:'agreed_price',label:'Price',render:v=>v?`₦${v.toLocaleString()}`:'—'},
              {key:'status',label:'Status',render:v=><Badge color={STATUS_COLORS[v]||'gray'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
              {key:'eta',label:'ETA'},
            ]}
            rows={SHIPMENTS}
          />
        </DataCard>
      )}
    </div>
  );
}
