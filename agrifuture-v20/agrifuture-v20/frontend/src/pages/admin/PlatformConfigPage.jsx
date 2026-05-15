import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, Tabs } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const DEFAULT_CONFIG={fees:{transactionFeePct:8,paymentGatewayFeePct:1.5,withdrawalFee:500,expressDeliveryMarkup:25,bulkOrderDiscount:2},features:{escrowEnabled:true,aiInsightsEnabled:true,bulkPricingEnabled:true,routeOptimizerEnabled:true,demandPlannerEnabled:true,emailNotifications:true,smsNotifications:true,pushNotifications:false,biometricKyc:true,autoPayouts:false},limits:{maxProductListings:20,maxConcurrentBids:10,maxMonthlyWithdrawals:5,minWithdrawalAmount:10000,maxWithdrawalAmount:5000000,maxOrderValueUnverified:500000},maintenance:{isMaintenanceMode:false,maintenanceMessage:'Platform undergoing scheduled maintenance. Back shortly.',scheduledMaintenanceAt:''}};

export default function PlatformConfigPage() {
  const {toast}=useToast();
  const [config,setConfig]=useState(DEFAULT_CONFIG);
  const [tab,setTab]=useState('fees');
  const [saving,setSaving]=useState(false);
  const [dirty,setDirty]=useState(false);

  const update=(section,key,value)=>{ setConfig(c=>({...c,[section]:{...c[section],[key]:value}})); setDirty(true); };
  const save=async()=>{
    setSaving(true);
    await v20Api.updateConfig(config);
    await new Promise(r=>setTimeout(r,600));
    toast.success('Platform config saved successfully!'); setDirty(false); setSaving(false);
  };
  const reset=()=>{ setConfig(DEFAULT_CONFIG); setDirty(false); toast.success('Config reset to defaults.'); };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";
  const ToggleRow=({label,desc,sectionKey,fieldKey})=>(
    <div className="flex items-start justify-between p-3 rounded-xl border border-[rgb(var(--c-border))]">
      <div className="flex-1 mr-4"><p className="font-semibold text-sm">{label}</p>{desc&&<p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">{desc}</p>}</div>
      <button onClick={()=>update(sectionKey,fieldKey,!config[sectionKey][fieldKey])} className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors ${config[sectionKey][fieldKey]?'bg-green-500':'bg-gray-300 dark:bg-gray-600'}`}>
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${config[sectionKey][fieldKey]?'translate-x-5':'translate-x-0'}`}/>
      </button>
    </div>
  );
  const NumField=({label,sectionKey,fieldKey,suffix,min,max})=>(
    <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>
      <div className="flex items-center gap-2"><input className={inp} type="number" value={config[sectionKey][fieldKey]} min={min} max={max} onChange={e=>update(sectionKey,fieldKey,Number(e.target.value))}/>{suffix&&<span className="text-sm text-[rgb(var(--c-muted))] shrink-0">{suffix}</span>}</div>
    </div>
  );

  return (
    <div className="space-y-5 p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">⚙️ Platform Config</h1><p className="text-sm text-[rgb(var(--c-muted))]">Fees · Features · Limits · Maintenance — v20 Ultimate</p></div>
        <div className="flex items-center gap-2">
          {dirty&&<Badge color="amber" size="sm">Unsaved changes</Badge>}
          <Button variant="secondary" size="sm" onClick={reset}>↩️ Reset</Button>
          <Button size="sm" loading={saving} onClick={save}>💾 Save Config</Button>
        </div>
      </div>

      <Tabs tabs={[{value:'fees',label:'💰 Fees'},{value:'features',label:'🔧 Features'},{value:'limits',label:'📏 Limits'},{value:'maintenance',label:'🔧 Maintenance'}]} active={tab} onChange={setTab}/>

      {tab==='fees'&&(
        <DataCard title="💰 Fee Configuration">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumField label="Transaction Fee (%)" sectionKey="fees" fieldKey="transactionFeePct" suffix="%" min={0} max={25}/>
            <NumField label="Payment Gateway Fee (%)" sectionKey="fees" fieldKey="paymentGatewayFeePct" suffix="%" min={0} max={10}/>
            <NumField label="Withdrawal Fee (₦)" sectionKey="fees" fieldKey="withdrawalFee" suffix="₦" min={0}/>
            <NumField label="Express Delivery Markup (%)" sectionKey="fees" fieldKey="expressDeliveryMarkup" suffix="%" min={0} max={100}/>
            <NumField label="Bulk Order Discount (%)" sectionKey="fees" fieldKey="bulkOrderDiscount" suffix="%" min={0} max={20}/>
          </div>
          <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl text-xs text-amber-700 dark:text-amber-400">
            ⚠️ Fee changes take effect for new transactions immediately. Existing escrow amounts are not affected.
          </div>
        </DataCard>
      )}

      {tab==='features'&&(
        <DataCard title="🔧 Platform Feature Toggles">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ToggleRow label="Escrow Payments" desc="Hold funds until buyer confirms delivery" sectionKey="features" fieldKey="escrowEnabled"/>
            <ToggleRow label="AI Insights" desc="Crop recommendations & demand analysis" sectionKey="features" fieldKey="aiInsightsEnabled"/>
            <ToggleRow label="Bulk Pricing" desc="Allow farmers to set volume discounts" sectionKey="features" fieldKey="bulkPricingEnabled"/>
            <ToggleRow label="Route Optimizer" desc="AI-powered route cost calculator for transporters" sectionKey="features" fieldKey="routeOptimizerEnabled"/>
            <ToggleRow label="Demand Planner" desc="Buyers can forecast procurement needs" sectionKey="features" fieldKey="demandPlannerEnabled"/>
            <ToggleRow label="Email Notifications" desc="Send transactional emails" sectionKey="features" fieldKey="emailNotifications"/>
            <ToggleRow label="SMS Notifications" desc="Send SMS alerts for key events" sectionKey="features" fieldKey="smsNotifications"/>
            <ToggleRow label="Push Notifications" desc="Web push for real-time alerts" sectionKey="features" fieldKey="pushNotifications"/>
            <ToggleRow label="Biometric KYC" desc="Allow BVN/facial verification for KYC" sectionKey="features" fieldKey="biometricKyc"/>
            <ToggleRow label="Auto Payouts" desc="Process payouts automatically on schedule" sectionKey="features" fieldKey="autoPayouts"/>
          </div>
        </DataCard>
      )}

      {tab==='limits'&&(
        <DataCard title="📏 Platform Limits">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumField label="Max Product Listings per Farmer" sectionKey="limits" fieldKey="maxProductListings" min={1} max={100}/>
            <NumField label="Max Concurrent Bids per Transporter" sectionKey="limits" fieldKey="maxConcurrentBids" min={1} max={50}/>
            <NumField label="Max Monthly Withdrawals" sectionKey="limits" fieldKey="maxMonthlyWithdrawals" min={1} max={30}/>
            <NumField label="Min Withdrawal Amount (₦)" sectionKey="limits" fieldKey="minWithdrawalAmount" suffix="₦" min={0}/>
            <NumField label="Max Withdrawal Amount (₦)" sectionKey="limits" fieldKey="maxWithdrawalAmount" suffix="₦" min={0}/>
            <NumField label="Max Order Value for Unverified Users (₦)" sectionKey="limits" fieldKey="maxOrderValueUnverified" suffix="₦" min={0}/>
          </div>
        </DataCard>
      )}

      {tab==='maintenance'&&(
        <DataCard title="🔧 Maintenance Mode">
          <div className="space-y-4">
            <ToggleRow label="Enable Maintenance Mode" desc="When active, all users will see the maintenance page. Admins can still log in." sectionKey="maintenance" fieldKey="isMaintenanceMode"/>
            {config.maintenance.isMaintenanceMode&&<div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-300">⚠️ Maintenance mode is ACTIVE. Users cannot access the platform.</div>}
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Maintenance Message</label><textarea className={inp} rows={3} value={config.maintenance.maintenanceMessage} onChange={e=>update('maintenance','maintenanceMessage',e.target.value)} placeholder="Message displayed to users during maintenance…"/></div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Scheduled End Time</label><input className={inp} type="datetime-local" value={config.maintenance.scheduledMaintenanceAt} onChange={e=>update('maintenance','scheduledMaintenanceAt',e.target.value)}/></div>
          </div>
        </DataCard>
      )}
    </div>
  );
}
