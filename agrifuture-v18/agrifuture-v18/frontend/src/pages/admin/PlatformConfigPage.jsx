import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';

const api = (url,m='GET',b) => { const t=localStorage.getItem('agri_token'); return fetch(url,{method:m,headers:{'Content-Type':'application/json',Authorization:`Bearer ${t}`},body:b?JSON.stringify(b):undefined}).then(r=>r.json()).catch(()=>({})); };

const DEFAULTS = {
  fees:{ farmerCommission:3, transporterFee:8, vatRate:7.5, minOrderNGN:5000 },
  marketplace:{ productApprovalRequired:true, autoApproveVerified:false, maxNegotiationRounds:5, offerExpiryHours:48, maxProductImages:8 },
  disputes:{ sla:{ critical:4, high:24, medium:72, low:168 }, autoEscalateAfterHours:72 },
  payments:{ escrowEnabled:true, payoutDelayDays:3, gateways:['paystack','flutterwave','bank_transfer','ussd'], minPayoutNGN:10000 },
  limits:{ maxOrderItemsPerOrder:50, maxProductsPerFarmer:200, maxActiveBidsPerTransporter:10 },
};

export default function PlatformConfigPage() {
  const { toast } = useToast();
  const [config, setConfig] = useState(DEFAULTS);
  const [tab, setTab] = useState('fees');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => { api('/api/platform-config').then(r=>{ if(r.data?.config) setConfig(r.data.config); }); }, []);

  const update = (section, key, value) => {
    setConfig(c=>({ ...c, [section]:{ ...c[section], [key]:value } }));
    setDirty(true);
  };
  const updateNested = (section, parent, key, value) => {
    setConfig(c=>({ ...c, [section]:{ ...c[section], [parent]:{ ...c[section][parent], [key]:value } } }));
    setDirty(true);
  };

  const saveConfig = async () => {
    setSaving(true);
    await api('/api/platform-config','PATCH',config);
    setSaving(false);
    setDirty(false);
    toast.success('✅ Platform configuration saved!');
  };

  const F = ({ label, section, field, type='number', min, max, step, nested, nestedField }) => {
    const val = nested ? config[section]?.[nested]?.[nestedField] : config[section]?.[field];
    const onChange = e => {
      const v = type==='number' ? Number(e.target.value) : type==='checkbox' ? e.target.checked : e.target.value;
      nested ? updateNested(section,nested,nestedField,v) : update(section,field,v);
    };
    return (
      <div className="flex items-center justify-between p-3 rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] hover:border-indigo-300 transition">
        <label className="text-sm font-medium">{label}</label>
        {type==='checkbox'
          ? <button onClick={()=>nested?updateNested(section,nested,nestedField,!val):update(section,field,!val)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${val?'bg-indigo-600':'bg-gray-300 dark:bg-gray-600'}`}><span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition ${val?'translate-x-[18px]':'translate-x-1'}`}/></button>
          : <input type={type} value={val??''} onChange={onChange} min={min} max={max} step={step} className="w-24 px-2 py-1.5 text-sm font-bold rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] text-right focus:outline-none focus:border-indigo-400"/>
        }
      </div>
    );
  };

  return (
    <div className="space-y-5 p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">⚙️ Platform Configuration</h1><p className="text-sm text-[rgb(var(--c-muted))]">Fees · Marketplace rules · Dispute SLA · Payment settings</p></div>
        {dirty&&<Button onClick={saveConfig} loading={saving}>💾 Save Changes</Button>}
      </div>

      {dirty&&<div className="bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-300 rounded-xl p-3 text-sm text-amber-700 font-bold">⚠️ You have unsaved changes. Click "Save Changes" to apply.</div>}

      <div className="flex gap-1.5 flex-wrap">
        {[['fees','💰 Fees'],['marketplace','🛍️ Marketplace'],['disputes','⚖️ Disputes'],['payments','💳 Payments'],['limits','📊 Limits']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-indigo-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab==='fees' && (
        <DataCard title="💰 Commission & Fee Structure">
          <div className="space-y-2">
            <F label="Farmer Commission (%)" section="fees" field="farmerCommission" min={0} max={20} step={0.5}/>
            <F label="Transporter Fee (%)" section="fees" field="transporterFee" min={0} max={25} step={0.5}/>
            <F label="VAT Rate (%)" section="fees" field="vatRate" min={0} max={20} step={0.5}/>
            <F label="Minimum Order (₦)" section="fees" field="minOrderNGN" min={1000} step={500}/>
          </div>
          <div className="mt-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl p-3 text-xs">
            <p className="font-bold text-blue-700">💡 Current effective rates:</p>
            <p>Farmer nets {100-config.fees?.farmerCommission}% of order value after {config.fees?.farmerCommission}% commission + {config.fees?.vatRate}% VAT.</p>
            <p>Transporter nets {100-config.fees?.transporterFee}% of shipment value after {config.fees?.transporterFee}% fee.</p>
          </div>
        </DataCard>
      )}

      {tab==='marketplace' && (
        <DataCard title="🛍️ Marketplace Rules">
          <div className="space-y-2">
            <F label="Require Admin Approval for Products" section="marketplace" field="productApprovalRequired" type="checkbox"/>
            <F label="Auto-approve Verified Farmers" section="marketplace" field="autoApproveVerified" type="checkbox"/>
            <F label="Max Negotiation Rounds per Offer" section="marketplace" field="maxNegotiationRounds" min={1} max={20}/>
            <F label="Offer Expiry (hours)" section="marketplace" field="offerExpiryHours" min={1} max={168}/>
            <F label="Max Product Images per Listing" section="marketplace" field="maxProductImages" min={1} max={20}/>
          </div>
        </DataCard>
      )}

      {tab==='disputes' && (
        <DataCard title="⚖️ Dispute SLA Configuration">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">SLA Response Times</p>
            {['critical','high','medium','low'].map(level=>(
              <F key={level} label={`${level.charAt(0).toUpperCase()+level.slice(1)} Priority (hours)`} section="disputes" field={level} nested="sla" nestedField={level}/>
            ))}
            <F label="Auto-escalate After (hours)" section="disputes" field="autoEscalateAfterHours" min={1} max={200}/>
          </div>
        </DataCard>
      )}

      {tab==='payments' && (
        <DataCard title="💳 Payment Configuration">
          <div className="space-y-2">
            <F label="Escrow Enabled" section="payments" field="escrowEnabled" type="checkbox"/>
            <F label="Payout Delay After Delivery (days)" section="payments" field="payoutDelayDays" min={0} max={30}/>
            <F label="Minimum Payout Amount (₦)" section="payments" field="minPayoutNGN" min={1000} step={1000}/>
          </div>
          <div className="mt-4">
            <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Active Payment Gateways</p>
            <div className="flex flex-wrap gap-2">{config.payments?.gateways?.map(g=><Badge key={g} color="green">{g.replace('_',' ')}</Badge>)}</div>
          </div>
        </DataCard>
      )}

      {tab==='limits' && (
        <DataCard title="📊 Platform Limits">
          <div className="space-y-2">
            <F label="Max Items per Order" section="limits" field="maxOrderItemsPerOrder" min={1} max={200}/>
            <F label="Max Products per Farmer" section="limits" field="maxProductsPerFarmer" min={1} max={1000}/>
            <F label="Max Active Bids per Transporter" section="limits" field="maxActiveBidsPerTransporter" min={1} max={50}/>
          </div>
        </DataCard>
      )}
    </div>
  );
}
