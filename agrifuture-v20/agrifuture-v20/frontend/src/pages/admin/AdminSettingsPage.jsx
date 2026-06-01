import { useState } from 'react';
import { Badge, Button, DataCard, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('platform');
  const [settings, setSettings] = useState({
    platformName:'Agrifuture',version:'v13.0 Apex',currency:'NGN',country:'Nigeria',
    commissionRate:3,transactionFee:1.5,paymentGateway:'Paystack',
    autoVerify:false,requireDocuments:true,maxProductsPerFarmer:50,
    maintenanceMode:false,allowRegistration:true,
  });
  const save = () => toast({type:'success',title:'System settings saved'});
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">⚙️ System Settings</h1><p className="text-sm text-[rgb(var(--c-muted))]">Platform-wide configuration and admin preferences</p></div>
      <Tabs tabs={[{value:'platform',label:'🌐 Platform'},{value:'payments',label:'💳 Payments'},{value:'roles',label:'👥 Roles & Permissions'},{value:'security',label:'🔒 Security'}]} active={tab} onChange={setTab}/>
      {tab === 'platform' && (
        <DataCard title="🌐 Platform Settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-2xl">
            {[['Platform Name','platformName','text'],['Currency','currency','text'],['Country','country','text'],['Max Products per Farmer','maxProductsPerFarmer','number']].map(([l,k,t])=>(
              <div key={k}>
                <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">{l}</label>
                <input type={t} value={settings[k]} onChange={e=>setSettings(s=>({...s,[k]:t==='number'?Number(e.target.value):e.target.value}))} className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm"/>
              </div>
            ))}
            <div className="lg:col-span-2 space-y-3">
              {[['autoVerify','Auto-verify new users (disable for manual review)'],['requireDocuments','Require document upload for verification'],['allowRegistration','Allow new user registration'],['maintenanceMode','Maintenance Mode (locks all user access)']].map(([k,l])=>(
                <div key={k} className={`flex items-center justify-between p-3 rounded-xl border ${settings[k]&&k==='maintenanceMode'?'border-red-300 bg-red-50/10':'border-[rgb(var(--c-border))]'}`}>
                  <span className="text-xs font-semibold">{l}</span>
                  <button onClick={()=>setSettings(s=>({...s,[k]:!s[k]}))} className={`relative w-10 h-5 rounded-full transition ${settings[k]?'bg-purple-600':'bg-gray-200 dark:bg-gray-700'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${settings[k]?'left-5':'left-0.5'}`}/>
                  </button>
                </div>
              ))}
            </div>
          </div>
          <Button className="mt-4 bg-purple-600 hover:bg-purple-700" onClick={save}>Save Settings</Button>
        </DataCard>
      )}
      {tab === 'payments' && (
        <DataCard title="💳 Payment Settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-2xl">
            {[['Commission Rate (%)','commissionRate','number'],['Transaction Fee (%)','transactionFee','number']].map(([l,k,t])=>(
              <div key={k}>
                <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">{l}</label>
                <input type={t} value={settings[k]} onChange={e=>setSettings(s=>({...s,[k]:Number(e.target.value)}))} className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none text-sm"/>
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Payment Gateway</label>
              <select value={settings.paymentGateway} onChange={e=>setSettings(s=>({...s,paymentGateway:e.target.value}))} className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none text-sm">
                {['Paystack','Flutterwave','Both','Manual'].map(g=><option key={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <Button className="mt-4 bg-purple-600 hover:bg-purple-700" onClick={save}>Save Payment Settings</Button>
        </DataCard>
      )}
      {tab === 'roles' && (
        <DataCard title="👥 Role Permissions Matrix">
          <p className="text-xs text-[rgb(var(--c-muted))] mb-4">Default permissions assigned to each role. Individual overrides can be set per user.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[9px]">
              <thead><tr className="border-b border-[rgb(var(--c-border))]"><th className="text-left py-2 font-bold">Permission</th><th className="py-2">Farmer</th><th className="py-2">Buyer</th><th className="py-2">Transporter</th><th className="py-2">Admin</th></tr></thead>
              <tbody>
                {[
                  ['Browse Marketplace','✅','✅','✅','✅'],
                  ['Place Orders','❌','✅','❌','✅'],
                  ['Create Product Listing','✅','❌','❌','✅'],
                  ['Manage Farm','✅','❌','❌','✅'],
                  ['Bid on Shipments','❌','❌','✅','✅'],
                  ['View All Orders','❌','Own only','❌','✅'],
                  ['Approve Products','❌','❌','❌','✅'],
                  ['Verify Users','❌','❌','❌','✅'],
                  ['System Config','❌','❌','❌','✅'],
                ].map(([perm,...roles])=>(
                  <tr key={perm} className="border-b border-[rgb(var(--c-border))] last:border-0">
                    <td className="py-2 font-semibold">{perm}</td>
                    {roles.map((r,i)=><td key={i} className="py-2 text-center">{r}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataCard>
      )}
      {tab === 'security' && (
        <DataCard title="🔒 Security Settings">
          <div className="space-y-3 max-w-lg">
            {[['Require email verification','✅ Enabled'],['Force 2FA for admins','✅ Enabled'],['Session timeout (hours)','24'],['Max login attempts','10'],['Require strong passwords','✅ Enabled'],['Log all admin actions','✅ Enabled']].map(([l,v])=>(
              <div key={l} className="flex items-center justify-between p-3 rounded-xl border border-[rgb(var(--c-border))]">
                <span className="text-xs font-semibold">{l}</span>
                <span className="text-xs font-bold text-green-600">{v}</span>
              </div>
            ))}
          </div>
          <Button className="mt-4 bg-purple-600 hover:bg-purple-700" onClick={()=>toast({type:'success',title:'Security settings saved'})}>Save Security Settings</Button>
        </DataCard>
      )}
    </div>
  );
}