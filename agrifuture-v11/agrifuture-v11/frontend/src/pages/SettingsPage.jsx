import { useState } from 'react';
import { User, Lock, Bell, Palette, Globe, Shield, Database, Smartphone, Key, Save, Eye, EyeOff, Upload, RefreshCw, LogOut, Trash2, Download, Server, Zap, Webhook, Activity, CheckCircle, AlertTriangle, CreditCard, Code, Link, Plus } from 'lucide-react';
import { PageHeader, Button, Badge, FormField, Input, Select, Textarea, Tabs, Toggle, AlertBanner, ProgressBar, DataCard, CopyButton, AccordionList, TagInput, LiveBadge } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const TIMEZONES = ['UTC','Africa/Lagos','Africa/Nairobi','Africa/Accra','Africa/Cairo','Europe/London','America/New_York','America/Los_Angeles','Asia/Dubai'];
const CURRENCIES = ['USD','NGN','EUR','GBP','KES','GHS','ZAR'];
const LANGUAGES = ['English','French','Hausa','Yoruba','Igbo','Swahili'];
const DATE_FORMATS = ['DD/MM/YYYY','MM/DD/YYYY','YYYY-MM-DD','D MMM YYYY'];

export default function SettingsPage() {
  const toast = useToast();
  const { dark, toggleDark } = useTheme();
  const { user } = useAuth();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Profile
  const [profile, setProfile] = useState({ name:user?.name||'James Mason', email:user?.email||'james@agrifuture.com', phone:'+234 803 001 2345', department:'Farm Operations', location:'Abuja, Nigeria', bio:'Senior farm manager with 12+ years in precision agriculture and crop science.', employeeId:'EMP-001' });

  // Preferences
  const [prefs, setPrefs] = useState({ theme:'auto', accentColor:'green', currency:'USD', timezone:'Africa/Lagos', language:'English', dateFormat:'DD/MM/YYYY', unitSystem:'metric', density:'comfortable', sidebarCollapsed:false });

  // Notifications
  const [notifPrefs, setNotifPrefs] = useState({ email:true, push:true, sms:false, harvest:true, pest:true, weather:true, tasks:true, financial:true, weeklyReport:true, dailyDigest:false, marketAlerts:true, equipmentAlerts:true });

  // Security
  const [security, setSecurity] = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });
  const [twoFA, setTwoFA] = useState(false);
  const [sessions] = useState([
    { id:'s1', device:'Chrome on Windows 11', ip:'102.89.23.45', location:'Abuja, NG', lastUsed:'Just now', current:true },
    { id:'s2', device:'Safari on iPhone 14', ip:'102.89.23.46', location:'Lagos, NG', lastUsed:'2 hours ago', current:false },
    { id:'s3', device:'Firefox on Ubuntu', ip:'196.24.11.88', location:'Kano, NG', lastUsed:'3 days ago', current:false },
  ]);

  // API Keys
  const [apiKeys] = useState([
    { id:'k1', name:'Production API Key', key:'af_live_sk_xX4kM...', scope:'read,write', created:'2023-09-01', lastUsed:'Today' },
    { id:'k2', name:'Weather Integration', key:'af_live_sk_wK9mN...', scope:'read', created:'2023-08-15', lastUsed:'1 hour ago' },
  ]);

  const setP = (k,v) => setProfile(p=>({...p,[k]:v}));
  const setPr = (k,v) => setPrefs(p=>({...p,[k]:v}));
  const setN = (k,v) => setNotifPrefs(p=>({...p,[k]:v}));
  const setSec = (k,v) => setSecurity(p=>({...p,[k]:v}));

  const save = async (label) => {
    setSaving(true);
    await new Promise(r=>setTimeout(r,700));
    setSaving(false);
    toast.success(`${label} saved successfully!`);
  };

  const accentColors = ['green','orange','blue','purple','teal'];
  const accentHex = { green:'#16a34a', orange:'#ea580c', blue:'#2563eb', purple:'#7c3aed', teal:'#0d9488' };

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Settings" subtitle="Manage your account, preferences, and security" />

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Vertical Tab Nav */}
        <div className="lg:w-52 shrink-0">
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-2 space-y-0.5 sticky top-6">
            {[
              { value:'profile', icon:<User className="w-4 h-4"/>, label:'Profile' },
              { value:'preferences', icon:<Palette className="w-4 h-4"/>, label:'Preferences' },
              { value:'notifications', icon:<Bell className="w-4 h-4"/>, label:'Notifications' },
              { value:'security', icon:<Lock className="w-4 h-4"/>, label:'Security' },
              { value:'api', icon:<Key className="w-4 h-4"/>, label:'API & Integrations' },
              { value:'farm', icon:<Database className="w-4 h-4"/>, label:'Farm Settings' },
              { value:'billing', icon:<Zap className="w-4 h-4"/>, label:'Billing & Plan' },
              { value:'sustainability', icon:<Zap className="w-4 h-4"/>, label:'🌍 Sustainability' },
              { value:'v9_integrations', icon:<Key className="w-4 h-4"/>, label:'🔗 Integrations' },
              { value:'webhooks', icon:<Webhook className="w-4 h-4"/>, label:'⚡ Webhooks' },
              { value:'data_privacy', icon:<Shield className="w-4 h-4"/>, label:'🔐 Data & Privacy' },
              { value:'alert_rules', icon:<Bell className="w-4 h-4"/>, label:'🔔 Alert Rules' },
              { value:'subscription', icon:<Zap className="w-4 h-4"/>, label:'💎 Subscription' },
              { value:'audit_log', icon:<Shield className="w-4 h-4"/>, label:'📋 Audit Log' },
              { value:'integrations', icon:<Globe className="w-4 h-4"/>, label:'🔌 Integrations' },
              { value:'notification_templates', icon:<Bell className="w-4 h-4"/>, label:'📨 Notification Templates' },
            ].map(item=>(
              <button key={item.value} onClick={()=>setTab(item.value)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${tab===item.value?'bg-green-600 text-white shadow-sm':'text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))]'}`}>
                {item.icon}<span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5">

          {/* PROFILE */}
          {tab==='profile' && (
            <>
              <DataCard title="Avatar & Identity">
                <div className="flex items-center gap-4 mb-5">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-2xl font-extrabold shadow-lg">
                      {profile.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                    </div>
                    <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-600 rounded-xl flex items-center justify-center shadow-md hover:bg-green-700 transition">
                      <Upload className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                  <div>
                    <p className="font-extrabold text-lg text-[rgb(var(--c-text))]">{profile.name}</p>
                    <p className="text-sm text-[rgb(var(--c-muted))]">{profile.email}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge color="green" size="xs" dot>{user?.role||'admin'}</Badge>
                      <Badge color="orange" size="xs">PRO</Badge>
                      <Badge color="blue" size="xs">{profile.employeeId}</Badge>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <FormField label="Full Name" required><Input value={profile.name} onChange={e=>setP('name',e.target.value)} /></FormField>
                  <FormField label="Email Address" required><Input type="email" value={profile.email} onChange={e=>setP('email',e.target.value)} /></FormField>
                  <FormField label="Phone Number"><Input value={profile.phone} onChange={e=>setP('phone',e.target.value)} /></FormField>
                  <FormField label="Department"><Input value={profile.department} onChange={e=>setP('department',e.target.value)} /></FormField>
                  <FormField label="Location"><Input value={profile.location} onChange={e=>setP('location',e.target.value)} /></FormField>
                  <FormField label="Employee ID"><Input value={profile.employeeId} onChange={e=>setP('employeeId',e.target.value)} /></FormField>
                </div>
                <div className="mt-4">
                  <FormField label="Bio" hint="Brief description of your role (max 300 chars)">
                    <Textarea value={profile.bio} onChange={e=>setP('bio',e.target.value)} rows={3} maxLength={300} />
                  </FormField>
                </div>
                <div className="flex justify-end mt-4">
                  <Button onClick={()=>save('Profile')} loading={saving} icon={<Save className="w-4 h-4"/>}>Save Profile</Button>
                </div>
              </DataCard>
            </>
          )}

          {/* PREFERENCES */}
          {tab==='preferences' && (
            <>
              <DataCard title="Appearance">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div><p className="text-sm font-bold text-[rgb(var(--c-text))]">Dark Mode</p><p className="text-xs text-[rgb(var(--c-muted))]">Toggle dark/light theme</p></div>
                    <Toggle checked={dark} onChange={toggleDark} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[rgb(var(--c-text))] mb-2 uppercase tracking-wide">Accent Color</p>
                    <div className="flex gap-3">
                      {accentColors.map(c=>(
                        <button key={c} onClick={()=>setPr('accentColor',c)}
                          className={`w-9 h-9 rounded-xl transition-all ${prefs.accentColor===c?'ring-2 ring-offset-2 ring-offset-[rgb(var(--c-surface))] scale-110':''}`}
                          style={{backgroundColor:accentHex[c]}} title={c} />
                      ))}
                    </div>
                  </div>
                  <FormField label="UI Density">
                    <div className="grid grid-cols-3 gap-2">
                      {['comfortable','compact','spacious'].map(d=>(
                        <button key={d} onClick={()=>setPr('density',d)} className={`py-2.5 rounded-xl text-xs font-bold border transition capitalize ${prefs.density===d?'bg-green-600 text-white border-green-600':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-green-300'}`}>{d}</button>
                      ))}
                    </div>
                  </FormField>
                </div>
              </DataCard>

              <DataCard title="Regional & Language">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <FormField label="Language"><Select value={prefs.language} onChange={e=>setPr('language',e.target.value)}>{LANGUAGES.map(l=><option key={l}>{l}</option>)}</Select></FormField>
                  <FormField label="Timezone"><Select value={prefs.timezone} onChange={e=>setPr('timezone',e.target.value)}>{TIMEZONES.map(t=><option key={t}>{t}</option>)}</Select></FormField>
                  <FormField label="Currency"><Select value={prefs.currency} onChange={e=>setPr('currency',e.target.value)}>{CURRENCIES.map(c=><option key={c}>{c}</option>)}</Select></FormField>
                  <FormField label="Date Format"><Select value={prefs.dateFormat} onChange={e=>setPr('dateFormat',e.target.value)}>{DATE_FORMATS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
                  <FormField label="Unit System">
                    <div className="flex gap-2">
                      {['metric','imperial'].map(u=>(
                        <button key={u} onClick={()=>setPr('unitSystem',u)} className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition capitalize ${prefs.unitSystem===u?'bg-green-600 text-white border-green-600':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-green-300'}`}>{u}</button>
                      ))}
                    </div>
                  </FormField>
                </div>
                <div className="flex justify-end mt-4">
                  <Button onClick={()=>save('Preferences')} loading={saving} icon={<Save className="w-4 h-4"/>}>Save Preferences</Button>
                </div>
              </DataCard>
            </>
          )}

          {/* NOTIFICATIONS */}
          {tab==='notifications' && (
            <DataCard title="Notification Preferences">
              <div className="space-y-3">
                <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase tracking-wide mb-3">Delivery Channels</p>
                {[['email','📧','Email Notifications','Receive alerts via email'],['push','📱','Push Notifications','Browser and mobile push alerts'],['sms','💬','SMS Alerts','Text message notifications (premium)']].map(([k,icon,label,desc])=>(
                  <div key={k} className="flex items-center justify-between p-4 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                    <div className="flex items-center gap-3"><span className="text-xl">{icon}</span><div><p className="text-sm font-bold text-[rgb(var(--c-text))]">{label}</p><p className="text-xs text-[rgb(var(--c-muted))]">{desc}</p></div></div>
                    <Toggle checked={notifPrefs[k]} onChange={v=>setN(k,v)} />
                  </div>
                ))}
                <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase tracking-wide mt-5 mb-3">Alert Categories</p>
                {[['harvest','🌾','Harvest Alerts'],['pest','🐛','Pest & Disease Alerts'],['weather','🌤','Weather Warnings'],['tasks','✅','Task Reminders'],['financial','💰','Financial Alerts'],['marketAlerts','📈','Market Price Alerts'],['equipmentAlerts','🔧','Equipment Maintenance Alerts'],['weeklyReport','📊','Weekly Summary Report'],['dailyDigest','📋','Daily Activity Digest']].map(([k,icon,label])=>(
                  <div key={k} className="flex items-center justify-between py-3 border-b border-[rgb(var(--c-border))] last:border-0">
                    <span className="flex items-center gap-2 text-sm text-[rgb(var(--c-text))]"><span>{icon}</span>{label}</span>
                    <Toggle checked={notifPrefs[k]} onChange={v=>setN(k,v)} size="sm" />
                  </div>
                ))}
                <div className="flex justify-end mt-4">
                  <Button onClick={()=>save('Notification settings')} loading={saving} icon={<Save className="w-4 h-4"/>}>Save Notifications</Button>
                </div>
              </div>
            </DataCard>
          )}

          {/* SECURITY */}
          {tab==='security' && (
            <>
              <DataCard title="Change Password">
                <div className="space-y-4">
                  <FormField label="Current Password"><Input type="password" value={security.currentPassword} onChange={e=>setSec('currentPassword',e.target.value)} placeholder="Enter current password" /></FormField>
                  <FormField label="New Password" hint="Min 8 characters, mix of letters, numbers and symbols"><Input type="password" value={security.newPassword} onChange={e=>setSec('newPassword',e.target.value)} placeholder="Enter new password" /></FormField>
                  <FormField label="Confirm New Password"><Input type="password" value={security.confirmPassword} onChange={e=>setSec('confirmPassword',e.target.value)} placeholder="Repeat new password" /></FormField>
                  {security.newPassword && security.confirmPassword && security.newPassword!==security.confirmPassword && <AlertBanner type="error" message="Passwords do not match." />}
                  {security.newPassword && (
                    <div>
                      <p className="text-xs font-bold text-[rgb(var(--c-muted))] mb-2">Password Strength</p>
                      {[['Length ≥ 8',security.newPassword.length>=8],['Uppercase letter',/[A-Z]/.test(security.newPassword)],['Lowercase letter',/[a-z]/.test(security.newPassword)],['Number',/\d/.test(security.newPassword)],['Special character',/[!@#$%^&*]/.test(security.newPassword)]].map(([label,passed])=>(
                        <div key={label} className="flex items-center gap-2 text-xs mb-1">
                          <span className={passed?'text-green-500':'text-gray-400'}>{passed?'✓':'○'}</span>
                          <span className={passed?'text-[rgb(var(--c-text))]':'text-[rgb(var(--c-muted))]'}>{label}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <Button onClick={()=>save('Password')} loading={saving} disabled={!security.currentPassword||!security.newPassword||security.newPassword!==security.confirmPassword} icon={<Lock className="w-4 h-4"/>}>Update Password</Button>
                </div>
              </DataCard>

              <DataCard title="Two-Factor Authentication">
                <div className="flex items-center justify-between p-4 bg-[rgb(var(--c-bg))] rounded-xl mb-4">
                  <div><p className="font-bold text-[rgb(var(--c-text))]">Enable 2FA</p><p className="text-xs text-[rgb(var(--c-muted))]">Secure your account with an authenticator app</p></div>
                  <Toggle checked={twoFA} onChange={v=>{setTwoFA(v);toast.success(v?'2FA enabled!':'2FA disabled');}} />
                </div>
                {twoFA && <AlertBanner type="success" title="2FA is active" message="Your account is protected with two-factor authentication." />}
              </DataCard>

              <DataCard title="Active Sessions">
                <div className="space-y-3">
                  {sessions.map(s=>(
                    <div key={s.id} className="flex items-center justify-between p-3.5 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${s.current?'bg-green-100':'bg-gray-100 dark:bg-gray-800'}`}>{s.device.includes('iPhone')||s.device.includes('iPad')?'📱':'💻'}</div>
                        <div>
                          <p className="text-sm font-bold text-[rgb(var(--c-text))]">{s.device}{s.current&&<span className="ml-2 text-[9px] bg-green-500 text-white px-1.5 py-0.5 rounded-full">CURRENT</span>}</p>
                          <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.ip} · {s.location} · {s.lastUsed}</p>
                        </div>
                      </div>
                      {!s.current && <Button variant="danger" size="xs" onClick={()=>toast.success('Session revoked.')}>Revoke</Button>}
                    </div>
                  ))}
                  <Button variant="secondary" className="w-full" onClick={()=>toast.success('All other sessions revoked.')}>Revoke All Other Sessions</Button>
                </div>
              </DataCard>
            </>
          )}

          {/* API */}
          {tab==='api' && (
            <>
              <DataCard title="API Keys">
                <div className="space-y-3 mb-4">
                  {apiKeys.map(k=>(
                    <div key={k.id} className="p-4 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-bold text-sm text-[rgb(var(--c-text))]">{k.name}</p>
                        <Badge color="green" size="xs">{k.scope}</Badge>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <code className="text-xs font-mono bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] px-3 py-1.5 rounded-lg flex-1">{k.key}</code>
                        <button onClick={()=>toast.success('Copied!')} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 transition text-xs font-bold">Copy</button>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[rgb(var(--c-muted))]">
                        <span>Created: {k.created}</span><span>Last used: {k.lastUsed}</span>
                        <button onClick={()=>toast.success('Key revoked.')} className="text-red-500 hover:underline font-semibold">Revoke</button>
                      </div>
                    </div>
                  ))}
                  <Button variant="secondary" icon={<Key className="w-4 h-4"/>} onClick={()=>toast.success('New API key generated!')}>Generate New Key</Button>
                </div>
              </DataCard>

              <DataCard title="Connected Integrations">
                <div className="space-y-3">
                  {[
                    {name:'OpenWeatherMap', desc:'Live weather data for your farm fields', icon:'🌤', connected:true},
                    {name:'Google Maps', desc:'Field boundary mapping and location services', icon:'🗺', connected:true},
                    {name:'Stripe', desc:'Payment processing for sales orders', icon:'💳', connected:false},
                    {name:'Twilio SMS', desc:'SMS alerts and notifications', icon:'📱', connected:false},
                    {name:'Slack', desc:'Team notifications in Slack workspace', icon:'💬', connected:false},
                    {name:'QuickBooks', desc:'Sync financial data with accounting', icon:'📊', connected:false},
                  ].map(i=>(
                    <div key={i.name} className="flex items-center justify-between p-4 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{i.icon}</span>
                        <div>
                          <p className="font-bold text-sm text-[rgb(var(--c-text))]">{i.name}</p>
                          <p className="text-xs text-[rgb(var(--c-muted))]">{i.desc}</p>
                        </div>
                      </div>
                      {i.connected ? <Badge color="green" dot size="xs">Connected</Badge> : <Button variant="secondary" size="xs" onClick={()=>toast.success(`Connecting to ${i.name}...`)}>Connect</Button>}
                    </div>
                  ))}
                </div>
              </DataCard>
            </>
          )}

          {/* FARM SETTINGS */}
          {tab==='farm' && (
            <>
              <DataCard title="Farm Information">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <FormField label="Farm Name"><Input defaultValue="Green Acres Farm" /></FormField>
                  <FormField label="Farm Code"><Input defaultValue="GAF-2023" /></FormField>
                  <FormField label="Registration Number"><Input defaultValue="AGR-NG-004812" /></FormField>
                  <FormField label="Total Hectares"><Input type="number" defaultValue="21.1" suffix="ha" /></FormField>
                  <FormField label="Primary Crops"><Input defaultValue="Rice, Maize, Tomato, Cassava" /></FormField>
                  <FormField label="State / Region"><Select defaultValue="FCT"><option>FCT</option><option>Lagos</option><option>Kano</option><option>Ogun</option><option>Rivers</option></Select></FormField>
                  <FormField label="Farming Type">
                    <div className="flex flex-wrap gap-2">
                      {['Arable','Horticulture','Aquaculture','Livestock','Mixed'].map(t=><button key={t} className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-green-300 hover:text-green-600 transition">{t}</button>)}
                    </div>
                  </FormField>
                </div>
                <div className="flex justify-end mt-4"><Button onClick={()=>save('Farm settings')} loading={saving} icon={<Save className="w-4 h-4"/>}>Save Farm Info</Button></div>
              </DataCard>

              <DataCard title="Data & Privacy">
                <div className="space-y-3">
                  {[{icon:'📦',label:'Export All Data',desc:'Download all your farm data as JSON / CSV',action:'Export Data',variant:'secondary'},{icon:'🗑',label:'Delete Account',desc:'Permanently delete your account and all data',action:'Delete Account',variant:'danger'}].map(item=>(
                    <div key={item.label} className="flex items-center justify-between p-4 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))]">
                      <div className="flex items-center gap-3"><span className="text-2xl">{item.icon}</span><div><p className="font-bold text-sm text-[rgb(var(--c-text))]">{item.label}</p><p className="text-xs text-[rgb(var(--c-muted))]">{item.desc}</p></div></div>
                      <Button variant={item.variant} size="sm" onClick={()=>toast.success(`${item.label} initiated...`)}>{item.action}</Button>
                    </div>
                  ))}
                </div>
              </DataCard>
            </>
          )}

          {/* BILLING */}
          {tab==='billing' && (
            <>
              <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-6 text-white shadow-xl mb-5">
                <div className="flex items-center justify-between mb-3">
                  <div><p className="text-sm opacity-80 font-medium">Current Plan</p><p className="text-3xl font-extrabold">Pro</p></div>
                  <Badge color="lime" size="lg">Active</Badge>
                </div>
                <p className="text-sm opacity-80 mb-4">Renews January 1, 2025 · $29/month</p>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[['Users','10 / 10'],['Fields','24 / Unlimited'],['Storage','4.2 / 20 GB']].map(([l,v])=>(
                    <div key={l} className="bg-white/15 rounded-xl py-2"><p className="text-sm font-extrabold">{v}</p><p className="text-[10px] opacity-70">{l}</p></div>
                  ))}
                </div>
              </div>
              <DataCard title="Usage">
                <div className="space-y-4">
                  {[['Storage', 4.2, 20, 'GB'],['API Calls', 8240, 50000, 'calls/mo'],['Team Members', 10, 10, 'users'],['Fields', 24, 999, 'fields']].map(([l,used,max,unit])=>(
                    <div key={l}>
                      <div className="flex justify-between text-xs mb-1"><span className="font-semibold text-[rgb(var(--c-text))]">{l}</span><span className="text-[rgb(var(--c-muted))]">{used} / {max} {unit}</span></div>
                      <ProgressBar value={used} max={max} color={used/max>0.9?'red':used/max>0.7?'amber':'green'} height="h-2" />
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="Payment History">
                <div className="space-y-2">
                  {[{date:'Dec 1, 2023',amount:'$29.00',status:'paid',invoice:'#INV-2023-12'},{date:'Nov 1, 2023',amount:'$29.00',status:'paid',invoice:'#INV-2023-11'},{date:'Oct 1, 2023',amount:'$29.00',status:'paid',invoice:'#INV-2023-10'}].map(p=>(
                    <div key={p.invoice} className="flex items-center justify-between py-3 border-b border-[rgb(var(--c-border))] last:border-0">
                      <div><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{p.date}</p><p className="text-xs text-[rgb(var(--c-muted))]">{p.invoice}</p></div>
                      <div className="flex items-center gap-3"><span className="font-extrabold text-[rgb(var(--c-text))]">{p.amount}</span><Badge color="green" size="xs">{p.status}</Badge><button className="text-xs text-green-600 hover:underline font-semibold">PDF</button></div>
                    </div>
                  ))}
                </div>
              </DataCard>
            </>
          )}

          {tab==='sustainability' && (
            <div className="space-y-5">
              <DataCard title="🌍 Sustainability Goals & Targets">
                <div className="space-y-4">
                  {[
                    { goal:'Carbon Neutral by 2027', progress:38, target:'100%', color:'green' },
                    { goal:'Reduce Water Usage by 25%', progress:62, target:'25%', color:'blue' },
                    { goal:'Zero Chemical Pesticide by 2026', progress:28, target:'100%', color:'teal' },
                    { goal:'100% Renewable Energy', progress:15, target:'100%', color:'amber' },
                    { goal:'50% Organic Certified Area', progress:0, target:'50%', color:'purple' },
                  ].map(g => (
                    <div key={g.goal}>
                      <div className="flex justify-between text-xs mb-1"><span className="font-bold">{g.goal}</span><span className="font-extrabold text-[rgb(var(--c-text))]">{g.progress}%</span></div>
                      <ProgressBar value={g.progress} max={100} color={g.color} height="h-2"/>
                    </div>
                  ))}
                  <Button size="sm" onClick={() => toast.success('Sustainability plan updated!')} className="mt-2">Save Sustainability Targets</Button>
                </div>
              </DataCard>
              <DataCard title="📊 Sustainability Reporting Preferences">
                <div className="space-y-3">
                  {[
                    { label:'GHG Emissions Reporting (ISO 14064)', enabled:true },
                    { label:'ESG Disclosure to Buyers', enabled:true },
                    { label:'Annual Sustainability Report', enabled:false },
                    { label:'Real-time Carbon Tracking Dashboard', enabled:true },
                    { label:'Share Sustainability Data with Certifiers', enabled:false },
                  ].map(s => (
                    <div key={s.label} className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                      <p className="text-sm text-[rgb(var(--c-text))]">{s.label}</p>
                      <Toggle checked={s.enabled} onChange={() => toast.success('Setting updated!')}/>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          )}

          {tab==='v9_integrations' && (
            <div className="space-y-5">
              <DataCard title="🔗 v9 Nexus External Integrations">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {[
                    { name:'DJI FlightHub', desc:'Connect DJI drone fleet for live telemetry and mission sync', icon:'🚁', status:'connected' },
                    { name:'Ethereum Network', desc:'Blockchain integration for immutable supply chain records', icon:'⛓', status:'connected' },
                    { name:'NIRSAL API', desc:'Agricultural credit and loan guarantee integration', icon:'🏦', status:'disconnected' },
                    { name:'Planet Labs Satellite', desc:'High-resolution satellite imagery for field mapping', icon:'🛰️', status:'connected' },
                    { name:'OpenWeather Pro', desc:'Hyperlocal weather forecasts and crop advisory', icon:'🌤️', status:'connected' },
                    { name:'Carbon Registry (NBS)', desc:'Nigeria voluntary carbon market registry integration', icon:'🌍', status:'pending' },
                    { name:'Telegram Bot Alerts', desc:'Real-time farm alerts and notifications via Telegram', icon:'📱', status:'connected' },
                    { name:'USAID MarketLinks', desc:'Export market intelligence and price data feed', icon:'📊', status:'disconnected' },
                  ].map(i => (
                    <div key={i.name} className="flex items-start gap-3 p-4 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-2xl">
                      <span className="text-2xl">{i.icon}</span>
                      <div className="flex-1">
                        <p className="font-extrabold text-xs">{i.name}</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">{i.desc}</p>
                        <Badge color={i.status==='connected'?'green':i.status==='pending'?'amber':'gray'} dot size="xs">{i.status}</Badge>
                      </div>
                      <Button size="xs" variant={i.status==='connected'?'ghost':'secondary'} onClick={() => toast.success(`${i.name} ${i.status==='connected'?'disconnected':'connected'}!`)}>
                        {i.status==='connected' ? 'Disconnect' : 'Connect'}
                      </Button>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          )}

          {/* WEBHOOKS TAB - v10 */}
          {tab === 'webhooks' && (
            <div className="space-y-5">
              <AlertBanner type="info" title="⚡ Webhook Endpoints" message="Configure webhook URLs to receive real-time farm events in your own systems. Secure with HMAC-SHA256 signatures." dismissible/>
              <DataCard title="🔌 Registered Webhooks" headerRight={<Button size="xs" icon={<Plus className="w-3 h-3"/>} onClick={() => toast.success('Add webhook endpoint')}>Add Webhook</Button>}>
                <div className="space-y-3">
                  {[
                    { name:'Harvest Events', url:'https://erp.adeyemifarms.com/webhooks/harvest', events:['harvest.created','harvest.completed'], active:true, deliveries:142 },
                    { name:'Financial Alerts', url:'https://accounting.adeyemifarms.com/webhooks/agrifuture', events:['financial.transaction','financial.overdue'], active:true, deliveries:58 },
                    { name:'Pest Alerts (Slack)', url:'https://hooks.slack.com/services/T00/B00/XXXX', events:['pest.reported','pest.critical'], active:false, deliveries:12 },
                  ].map((wh, i) => (
                    <div key={i} className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))]">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2"><p className="font-extrabold text-xs">{wh.name}</p><Badge color={wh.active?'green':'gray'} dot size="xs">{wh.active?'active':'inactive'}</Badge></div>
                          <p className="font-mono text-[9px] text-blue-600 mt-0.5 break-all">{wh.url}</p>
                        </div>
                        <div className="flex gap-1 shrink-0 ml-2">
                          <Button size="xs" variant="secondary" onClick={() => toast.success('Test delivery sent')}>Test</Button>
                          <Button size="xs" variant="ghost" onClick={() => toast.success(`${wh.active?'Disabled':'Enabled'} webhook`)}>{wh.active?'Disable':'Enable'}</Button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {wh.events.map(e => <Badge key={e} color="blue" size="xs">{e}</Badge>)}
                        <span className="text-[9px] text-[rgb(var(--c-muted))] ml-auto">{wh.deliveries} deliveries</span>
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="📋 Available Webhook Events">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                  {['harvest.created','harvest.completed','pest.reported','pest.critical','financial.transaction','financial.overdue','sensor.alert','equipment.service_due','task.completed','inventory.low_stock','drone.mission_complete','carbon.credit_earned'].map(e => (
                    <div key={e} className="flex items-center gap-2 p-2 bg-[rgb(var(--c-bg))] rounded-xl text-[10px]">
                      <span className="w-2 h-2 bg-blue-400 rounded-full shrink-0"/>
                      <code className="font-mono text-blue-600">{e}</code>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          )}

          {/* DATA & PRIVACY TAB - v10 */}
          {tab === 'data_privacy' && (
            <div className="space-y-5">
              <AlertBanner type="info" title="🔐 Your Data Rights" message="Agrifuture respects your data sovereignty. You own all your farm data. We never sell or share your data without consent." dismissible/>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <DataCard title="📦 Data Export">
                  <div className="space-y-4">
                    <p className="text-xs text-[rgb(var(--c-muted))]">Download a complete copy of all your farm data including fields, transactions, sensor readings, tasks, and more.</p>
                    <div className="space-y-2">
                      {[{format:'JSON (Complete)',size:'~12 MB',desc:'Full data export for migration or backup'},{format:'CSV (Spreadsheet)',size:'~8 MB',desc:'All tables in CSV format for Excel analysis'},{format:'PDF Report',size:'~2 MB',desc:'Formatted annual farm summary report'}].map(e => (
                        <div key={e.format} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                          <div className="flex-1"><p className="font-bold text-xs">{e.format}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">{e.desc} · {e.size}</p></div>
                          <Button size="xs" onClick={() => toast.success(`Preparing ${e.format} export...`)}>Export</Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </DataCard>
                <DataCard title="🛡️ Privacy Controls">
                  <div className="space-y-4">
                    {[
                      { label:'Share anonymized data for AI training', desc:'Help improve Agrifuture AI models. All data is anonymized.', enabled:true },
                      { label:'Regional benchmarking participation', desc:'Include your farm in anonymous network comparisons.', enabled:true },
                      { label:'Usage analytics collection', desc:'Allow us to collect UI usage data to improve the product.', enabled:false },
                      { label:'Marketing communications', desc:'Receive product updates, tips and feature announcements.', enabled:true },
                    ].map(ctrl => (
                      <div key={ctrl.label} className="flex items-start gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                        <Toggle checked={ctrl.enabled} onChange={v => toast.success(`${ctrl.label} ${v?'enabled':'disabled'}`)}/>
                        <div className="flex-1">
                          <p className="font-bold text-xs">{ctrl.label}</p>
                          <p className="text-[9px] text-[rgb(var(--c-muted))]">{ctrl.desc}</p>
                        </div>
                      </div>
                    ))}
                    <div className="pt-3 border-t border-[rgb(var(--c-border))]">
                      <Button variant="danger" size="sm" fullWidth onClick={() => toast.error('Account deletion requires email confirmation.')}>Request Account Deletion</Button>
                      <p className="text-[9px] text-[rgb(var(--c-muted))] text-center mt-1.5">All data will be permanently deleted after 30-day grace period</p>
                    </div>
                  </div>
                </DataCard>
              </div>
            </div>
          )}

          {/* ALERT RULES TAB - v10 */}
          {tab === 'alert_rules' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-[rgb(var(--c-text))]">🔔 Smart Alert Rules</h3>
                  <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">Configure automated alerts for farm conditions, markets, and operations.</p>
                </div>
                <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={() => toast.success('Alert rule builder opened!')}>New Rule</Button>
              </div>
              <div className="space-y-3">
                {[
                  { name:'Critical Pest Alert', category:'Pest Control', trigger:'severity = critical', channels:['Email','SMS','Telegram','Push'], active:true, triggered:12, lastTrigger:'2 days ago' },
                  { name:'Low Soil Moisture', category:'Irrigation', trigger:'moisture < 30%', channels:['Push','Email'], active:true, triggered:28, lastTrigger:'2 hours ago' },
                  { name:'Rice Price Opportunity', category:'Market', trigger:'price_change > 8%', channels:['Push'], active:true, triggered:5, lastTrigger:'3 days ago' },
                  { name:'Equipment Maintenance Due', category:'Equipment', trigger:'next_service_days ≤ 7', channels:['Email','Push'], active:true, triggered:3, lastTrigger:'1 week ago' },
                  { name:'Harvest Readiness', category:'Crop', trigger:'maturity_index > 92%', channels:['Email','Push','Telegram'], active:true, triggered:4, lastTrigger:'2 weeks ago' },
                  { name:'Overdue Payment Alert', category:'Finance', trigger:'days_overdue ≥ 7', channels:['Email'], active:true, triggered:7, lastTrigger:'5 days ago' },
                  { name:'Drone Battery Low', category:'Drone Ops', trigger:'battery < 20%', channels:['Push'], active:false, triggered:0, lastTrigger:'—' },
                  { name:'Carbon Threshold Met', category:'Carbon', trigger:'monthly_sequestration > 2 tCO₂e', channels:['Email'], active:true, triggered:1, lastTrigger:'1 month ago' },
                ].map(rule => (
                  <div key={rule.name} className={`flex items-center gap-4 p-4 rounded-2xl border ${rule.active?'border-green-200 bg-green-50/10':'border-[rgb(var(--c-border))] opacity-60'}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="font-extrabold text-sm">{rule.name}</span>
                        <Badge color="blue" size="xs">{rule.category}</Badge>
                        {rule.active ? <Badge color="green" dot size="xs">active</Badge> : <Badge color="gray" size="xs">disabled</Badge>}
                      </div>
                      <p className="text-[10px] text-[rgb(var(--c-muted))] mb-1">IF: {rule.trigger}</p>
                      <div className="flex items-center gap-1.5">{rule.channels.map(c => <Badge key={c} color="gray" size="xs">{c}</Badge>)}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold">{rule.triggered}× triggered</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">Last: {rule.lastTrigger}</p>
                      <div className="flex gap-2 mt-1 justify-end">
                        <button onClick={() => toast.success(`Editing ${rule.name}`)} className="text-[10px] text-blue-600 hover:underline">Edit</button>
                        <button onClick={() => toast.success(`${rule.active?'Disabled':'Enabled'} ${rule.name}`)} className="text-[10px] text-amber-600 hover:underline">{rule.active?'Disable':'Enable'}</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBSCRIPTION TAB - v10 */}
          {tab === 'subscription' && (
            <div className="space-y-5">
              <div className="bg-gradient-to-br from-green-500 to-emerald-700 rounded-2xl p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge color="green" className="bg-white/20 text-white border-0 mb-2">CURRENT PLAN</Badge>
                    <h3 className="text-2xl font-extrabold">Professional</h3>
                    <p className="opacity-80 text-sm">$79/month · Billed monthly</p>
                    <p className="text-xs opacity-60 mt-1">Next billing: October 31, 2023</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-extrabold">$79</p>
                    <p className="text-xs opacity-70">/month</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/20">
                  {[['25 Fields','6 used'],['10 Users','3 used'],['AI Advisor','Included']].map(([l,v]) => <div key={l}><p className="font-bold text-sm">{l}</p><p className="text-xs opacity-70">{v}</p></div>)}
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {[
                  { plan:'Starter', price:29, color:'gray', features:['5 Fields','2 Users','Basic Analytics','Email Support'], current:false, highlight:false },
                  { plan:'Professional', price:79, color:'green', features:['25 Fields','10 Users','AI Advisor','Drone Integration','Priority Support'], current:true, highlight:true },
                  { plan:'Enterprise', price:199, color:'purple', features:['Unlimited Fields','Unlimited Users','All AI Models','Blockchain','24/7 Dedicated Support'], current:false, highlight:false },
                ].map(p => (
                  <div key={p.plan} className={`rounded-2xl border p-5 ${p.highlight?'border-green-400 bg-green-50/30 dark:bg-green-900/10':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-extrabold">{p.plan}</h4>
                      {p.current && <Badge color="green" size="xs">Current</Badge>}
                    </div>
                    <p className="text-2xl font-extrabold mb-3">${p.price}<span className="text-sm font-normal text-[rgb(var(--c-muted))]">/mo</span></p>
                    <div className="space-y-1.5 mb-4">
                      {p.features.map(f => <p key={f} className="text-xs flex items-center gap-1.5"><span className="text-green-500">✓</span>{f}</p>)}
                    </div>
                    {!p.current ? <Button size="sm" fullWidth variant={p.highlight?'primary':'secondary'} onClick={() => toast.success(`Upgrade to ${p.plan} initiated`)}>Upgrade to {p.plan}</Button>
                      : <div className="text-center text-xs text-green-600 font-bold py-2">✓ Active Plan</div>}
                  </div>
                ))}
              </div>
              <DataCard title="📊 API Usage This Month">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm"><span className="text-[rgb(var(--c-muted))]">API Calls Used</span><span className="font-extrabold">2,840 / 10,000</span></div>
                  <ProgressBar value={2840} max={10000} color="blue" height="h-3" showPct/>
                  <div className="grid grid-cols-3 gap-3 text-xs text-center">
                    {[['Sensor reads','1,420'],['AI queries','840'],['Webhook events','580']].map(([l,v]) => <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="font-extrabold text-lg">{v}</p><p className="text-[rgb(var(--c-muted))]">{l}</p></div>)}
                  </div>
                </div>
              </DataCard>
            </div>
          )}

          {/* AUDIT LOG TAB - v10 */}
          {tab === 'audit_log' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-[rgb(var(--c-text))]">📋 Settings Audit Log</h3>
                  <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">Track all configuration changes, login events, and administrative actions.</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => toast.success('Audit log exported')}>Export Log</Button>
              </div>
              <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl divide-y divide-[rgb(var(--c-border))]">
                {[
                  { user:'Admin (You)', action:'update', module:'Security', desc:'Changed password reset policy: lockout duration 30m → 60m', time:'Today 14:22', ip:'197.211.58.4' },
                  { user:'Sarah Johnson', action:'login', module:'Auth', desc:'Successful login — Chrome/Windows 10', time:'Today 09:14', ip:'197.211.60.2' },
                  { user:'Admin (You)', action:'create', module:'Integrations', desc:'Added DJI FlightHub integration', time:'Yesterday 16:48', ip:'197.211.58.4' },
                  { user:'Admin (You)', action:'update', module:'Notifications', desc:'Enabled Telegram alerts for pest outbreak events', time:'Oct 12, 11:30', ip:'197.211.58.4' },
                  { user:'Mike Obi', action:'update', module:'Profile', desc:'Updated phone number and farm address', time:'Oct 11, 09:22', ip:'192.168.1.5' },
                  { user:'Admin (You)', action:'delete', module:'API Keys', desc:'Revoked API key ending in ...x8a2', time:'Oct 10, 17:55', ip:'197.211.58.4' },
                  { user:'System', action:'create', module:'Backup', desc:'Automatic weekly backup completed — 48.2 MB', time:'Oct 9, 03:00', ip:'internal' },
                  { user:'Admin (You)', action:'update', module:'Billing', desc:'Upgraded plan from Starter to Professional', time:'Oct 8, 15:20', ip:'197.211.58.4' },
                ].map((entry, i) => (
                  <div key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-[rgb(var(--c-bg))] transition">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[9px] font-extrabold ${entry.action==='login'?'bg-teal-100 text-teal-600':entry.action==='create'?'bg-green-100 text-green-600':entry.action==='delete'?'bg-red-100 text-red-600':'bg-blue-100 text-blue-600'}`}>
                      {entry.action.slice(0,2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-xs">{entry.user}</span>
                        <Badge color={entry.action==='delete'?'red':entry.action==='login'?'teal':entry.action==='create'?'green':'blue'} size="xs">{entry.action}</Badge>
                        <Badge color="gray" size="xs">{entry.module}</Badge>
                      </div>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{entry.desc}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{entry.time}</p>
                      <p className="text-[8px] font-mono text-[rgb(var(--c-muted))]">{entry.ip}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {activeTab === 'integrations' && (
        <DataCard title="🔌 Integrations Hub">
          <div className="space-y-4">
            <p className="text-xs text-[rgb(var(--c-muted))]">Connect Agrifuture with third-party services, APIs, and platforms for seamless data exchange.</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[
                { name:'Google Workspace', desc:'Sync reports and data to Google Sheets, Docs, Drive', status:'connected', icon:'📊', type:'Productivity' },
                { name:'WhatsApp Business API', desc:'Send automated alerts and summaries via WhatsApp', status:'connected', icon:'💬', type:'Communication' },
                { name:'NIRSAL AGSMEIS Portal', desc:'Submit loan applications and progress reports', status:'available', icon:'🏦', type:'Finance' },
                { name:'NAFDAC Digital Platform', desc:'Submit compliance reports and certification applications', status:'connected', icon:'🏛', type:'Regulatory' },
                { name:'Verra Carbon Registry', desc:'Submit carbon credit MRV data for verification', status:'connected', icon:'🌿', type:'Carbon' },
                { name:'DJI FlightHub 2', desc:'Sync drone missions and NDVI data from DJI platform', status:'connected', icon:'🚁', type:'Drone' },
                { name:'Quickbooks Online', desc:'Sync financial transactions with accounting software', status:'available', icon:'💼', type:'Finance' },
                { name:'TradeDepot', desc:'B2B marketplace for selling produce to retailers', status:'available', icon:'🛒', type:'Sales' },
                { name:'AgroMart API', desc:'Live pricing and ordering from AgroMart Nigeria', status:'available', icon:'🌱', type:'Procurement' },
                { name:'NiMet Weather API', desc:'Nigeria Met Service local weather data feed', status:'connected', icon:'🌤️', type:'Weather' },
              ].map(intg => (
                <div key={intg.name} className="flex items-center gap-4 p-3.5 rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                  <div className="w-10 h-10 rounded-xl bg-[rgb(var(--c-bg))] flex items-center justify-center text-2xl shrink-0 border border-[rgb(var(--c-border))]">{intg.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-xs">{intg.name}</p>
                      <Badge color="gray" size="xs">{intg.type}</Badge>
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{intg.desc}</p>
                  </div>
                  <Badge color={intg.status === 'connected' ? 'green' : 'gray'} dot size="xs">{intg.status}</Badge>
                  <button onClick={() => toast?.success(intg.status === 'connected' ? `${intg.name} settings` : `Connecting ${intg.name}...`)} className="text-[9px] font-bold text-blue-600 hover:underline shrink-0">{intg.status === 'connected' ? 'Config' : 'Connect'}</button>
                </div>
              ))}
            </div>
          </div>
        </DataCard>
      )}

      {activeTab === 'notification_templates' && (
        <DataCard title="📨 Notification Templates">
          <div className="space-y-4">
            <p className="text-xs text-[rgb(var(--c-muted))]">Customize the message templates sent for automated alerts via SMS, WhatsApp, and Email.</p>
            <div className="space-y-4">
              {[
                { name:'Daily Farm Summary (WhatsApp)', vars:['{{farm_name}}','{{date}}','{{weather}}','{{tasks_today}}','{{alerts}}'], template:'🌾 *{{farm_name}} Daily Briefing — {{date}}*\n\nWeather: {{weather}}\nTasks today: {{tasks_today}}\n\n{{alerts}}\n\n_Agrifuture v11 Meridian_', channel:'whatsapp', time:'07:00 WAT daily' },
                { name:'Pest Alert (SMS)', vars:['{{pest}}','{{field}}','{{severity}}','{{action}}'], template:'⚠️ AGRIFUTURE ALERT: {{pest}} detected in {{field}}. Severity: {{severity}}. Action needed: {{action}}', channel:'sms', time:'Triggered' },
                { name:'Invoice Due Reminder (Email)', vars:['{{buyer_name}}','{{invoice_no}}','{{amount}}','{{due_date}}'], template:'Subject: Payment Reminder — {{invoice_no}}\n\nDear {{buyer_name}},\n\nThis is a reminder that invoice {{invoice_no}} for ₦{{amount}} is due on {{due_date}}.\n\nAgrifuture Farm', channel:'email', time:'3 days before due' },
              ].map(tmpl => (
                <div key={tmpl.name} className="p-4 rounded-2xl border border-[rgb(var(--c-border))]">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-extrabold text-sm">{tmpl.name}</p>
                    <div className="flex gap-1.5">
                      <Badge color={tmpl.channel === 'whatsapp' ? 'green' : tmpl.channel === 'sms' ? 'teal' : 'blue'} size="xs">{tmpl.channel}</Badge>
                      <Badge color="gray" size="xs">{tmpl.time}</Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {tmpl.vars.map(v => <code key={v} className="text-[8px] bg-blue-50 dark:bg-blue-900/20 text-blue-600 px-1.5 py-0.5 rounded font-mono">{v}</code>)}
                  </div>
                  <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl font-mono text-[9px] whitespace-pre-wrap border border-[rgb(var(--c-border))]">{tmpl.template}</div>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => toast?.success(`${tmpl.name} edited`)} className="text-[9px] font-bold text-blue-600 hover:underline">Edit Template</button>
                    <button onClick={() => toast?.success(`Test notification sent`)} className="text-[9px] font-bold text-green-600 hover:underline">Send Test</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DataCard>
      )}


    </div>
  );
}
