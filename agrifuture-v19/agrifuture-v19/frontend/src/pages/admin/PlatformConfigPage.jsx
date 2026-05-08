import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, Tabs } from '../../components/ui/index.jsx';
import { v19Api } from '../../lib/roleApi.js';

const DEFAULT_CONFIG={fees:{transactionFeePct:8,paymentGatewayFeePct:1.5,withdrawalFee:500,expressDeliveryMarkup:25},features:{escrowEnabled:true,aiInsightsEnabled:true,bulkPricingEnabled:true,routeOptimizerEnabled:true,demandPlannerEnabled:true,emailNotifications:true,smsNotifications:true,pushNotifications:true},limits:{maxProductListings:20,maxConcurrentBids:10,maxMonthlyWithdrawals:5,minWithdrawalAmount:10000,maxSingleOrderValue:10000000},maintenance:{isMaintenanceMode:false,maintenanceMessage:'',plannedAt:''}};

export default function PlatformConfigPage() {
  const {toast}=useToast();
  const [config,setConfig]=useState(DEFAULT_CONFIG);
  const [tab,setTab]=useState('fees');
  const [saving,setSaving]=useState(false);
  const [dirty,setDirty]=useState(false);

  useEffect(()=>{ v19Api.platformConfig().then(r=>{if(r.data?.data)setConfig({...DEFAULT_CONFIG,...r.data.data});}); },[]);

  const set=(section,key,value)=>{ setConfig(c=>({...c,[section]:{...c[section],[key]:value}})); setDirty(true); };
  const save=async(section)=>{
    setSaving(true);
    const fn=section==='fees'?v19Api.updateFees:section==='features'?v19Api.updateFeatures:v19Api.updateConfig;
    await fn(section==='fees'?config.fees:section==='features'?config.features:config);
    toast.success(`${section} settings saved!`); setDirty(false); setSaving(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition";
  const F=({label,hint,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}{hint&&<p className="text-[10px] text-[rgb(var(--c-muted))] mt-1">{hint}</p>}</div>);
  const Toggle=({label,hint,value,onChange})=>(
    <div className="flex items-center justify-between p-3 rounded-xl border border-[rgb(var(--c-border))]">
      <div><p className="text-sm font-semibold">{label}</p>{hint&&<p className="text-[10px] text-[rgb(var(--c-muted))]">{hint}</p>}</div>
      <button onClick={()=>onChange(!value)} className={`w-11 h-6 rounded-full transition-colors relative ${value?'bg-green-500':'bg-gray-300 dark:bg-gray-600'}`}><div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${value?'translate-x-5':'translate-x-0.5'}`}/></button>
    </div>
  );

  return (
    <div className="space-y-5 p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">⚙️ Platform Configuration</h1><p className="text-sm text-[rgb(var(--c-muted))]">Fees · Features · Limits · Maintenance — v19 Platinum</p></div>
        {dirty&&<div className="flex items-center gap-2 text-xs text-amber-600 font-semibold"><span>⚠️ Unsaved changes</span></div>}
      </div>

      {config.maintenance?.isMaintenanceMode&&<div className="flex items-center gap-2 px-4 py-3 bg-red-50 border-2 border-red-300 rounded-xl text-red-800 text-sm font-bold dark:bg-red-900/20"><span>🔴</span><span>MAINTENANCE MODE ACTIVE — platform is inaccessible to users</span></div>}

      <Tabs tabs={[{value:'fees',label:'💰 Fees'},{value:'features',label:'🔧 Features'},{value:'limits',label:'📊 Limits'},{value:'maintenance',label:'🛠️ Maintenance'}]} active={tab} onChange={setTab}/>

      {tab==='fees'&&(
        <DataCard title="💰 Fee Configuration">
          <div className="grid grid-cols-2 gap-4">
            <F label="Transaction Fee (%)" hint="Applied to all orders"><input className={inp} type="number" step="0.1" value={config.fees.transactionFeePct} onChange={e=>set('fees','transactionFeePct',Number(e.target.value))}/></F>
            <F label="Payment Gateway Fee (%)" hint="Charged by payment provider"><input className={inp} type="number" step="0.1" value={config.fees.paymentGatewayFeePct} onChange={e=>set('fees','paymentGatewayFeePct',Number(e.target.value))}/></F>
            <F label="Withdrawal Fee (₦)" hint="Fixed fee per withdrawal"><input className={inp} type="number" value={config.fees.withdrawalFee} onChange={e=>set('fees','withdrawalFee',Number(e.target.value))}/></F>
            <F label="Express Delivery Markup (%)" hint="Extra charge for express jobs"><input className={inp} type="number" value={config.fees.expressDeliveryMarkup} onChange={e=>set('fees','expressDeliveryMarkup',Number(e.target.value))}/></F>
          </div>
          <div className="flex justify-end mt-4"><Button loading={saving} onClick={()=>save('fees')}>💾 Save Fee Settings</Button></div>
        </DataCard>
      )}

      {tab==='features'&&(
        <DataCard title="🔧 Feature Toggles">
          <div className="space-y-2">
            {[
              {key:'escrowEnabled',label:'Escrow Payments',hint:'Hold funds until delivery confirmed'},
              {key:'aiInsightsEnabled',label:'AI Crop Insights',hint:'ML-powered farm recommendations'},
              {key:'bulkPricingEnabled',label:'Bulk Pricing & Offers',hint:'Allow volume-based negotiations'},
              {key:'routeOptimizerEnabled',label:'Route Optimizer',hint:'AI route planning for transporters'},
              {key:'demandPlannerEnabled',label:'Demand Planner',hint:'Buyer purchase forecasting tool'},
              {key:'emailNotifications',label:'Email Notifications',hint:'Transactional + marketing emails'},
              {key:'smsNotifications',label:'SMS Notifications',hint:'Order and alert SMS'},
              {key:'pushNotifications',label:'Push Notifications',hint:'In-app push alerts'},
            ].map(f=>(
              <Toggle key={f.key} label={f.label} hint={f.hint} value={config.features[f.key]} onChange={v=>set('features',f.key,v)}/>
            ))}
          </div>
          <div className="flex justify-end mt-4"><Button loading={saving} onClick={()=>save('features')}>💾 Save Features</Button></div>
        </DataCard>
      )}

      {tab==='limits'&&(
        <DataCard title="📊 Platform Limits">
          <div className="grid grid-cols-2 gap-4">
            <F label="Max Products per Farmer" hint="Listing limit"><input className={inp} type="number" value={config.limits.maxProductListings} onChange={e=>set('limits','maxProductListings',Number(e.target.value))}/></F>
            <F label="Max Concurrent Bids" hint="Per transporter at once"><input className={inp} type="number" value={config.limits.maxConcurrentBids} onChange={e=>set('limits','maxConcurrentBids',Number(e.target.value))}/></F>
            <F label="Max Monthly Withdrawals"><input className={inp} type="number" value={config.limits.maxMonthlyWithdrawals} onChange={e=>set('limits','maxMonthlyWithdrawals',Number(e.target.value))}/></F>
            <F label="Min Withdrawal Amount (₦)"><input className={inp} type="number" value={config.limits.minWithdrawalAmount} onChange={e=>set('limits','minWithdrawalAmount',Number(e.target.value))}/></F>
            <F label="Max Single Order Value (₦)"><input className={inp} type="number" value={config.limits.maxSingleOrderValue} onChange={e=>set('limits','maxSingleOrderValue',Number(e.target.value))}/></F>
          </div>
          <div className="flex justify-end mt-4"><Button loading={saving} onClick={()=>save('limits')}>💾 Save Limits</Button></div>
        </DataCard>
      )}

      {tab==='maintenance'&&(
        <DataCard title="🛠️ Maintenance Mode">
          <div className="space-y-4">
            <Toggle label="Enable Maintenance Mode" hint="Blocks all user access — admins only" value={config.maintenance.isMaintenanceMode} onChange={v=>set('maintenance','isMaintenanceMode',v)}/>
            <F label="Maintenance Message" hint="Shown to users during maintenance"><textarea className={inp} rows={2} value={config.maintenance.maintenanceMessage} onChange={e=>set('maintenance','maintenanceMessage',e.target.value)} placeholder="Platform is under scheduled maintenance. We'll be back at 06:00 WAT."/></F>
            <F label="Planned Maintenance Time"><input className={inp} type="datetime-local" value={config.maintenance.plannedAt} onChange={e=>set('maintenance','plannedAt',e.target.value)}/></F>
            {config.maintenance.isMaintenanceMode&&<div className="p-3 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-200 text-sm text-red-700"><p className="font-bold">⚠️ Warning</p><p>Enabling maintenance mode will immediately block access for all farmers, buyers and transporters. Only admins can log in.</p></div>}
            <div className="flex justify-end"><Button variant={config.maintenance.isMaintenanceMode?'danger':'primary'} loading={saving} onClick={()=>save('maintenance')}>💾 Save Maintenance Settings</Button></div>
          </div>
        </DataCard>
      )}
    </div>
  );
}
