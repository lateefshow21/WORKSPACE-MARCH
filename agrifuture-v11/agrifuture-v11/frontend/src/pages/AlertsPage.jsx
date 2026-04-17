import { useState, useMemo } from 'react';
import { Bell, BellOff, Plus, Trash2, Edit, CheckCircle, AlertTriangle, AlertCircle, Info, Filter, Settings, RefreshCw, Zap, ToggleLeft, ToggleRight, Mail, MessageSquare, Smartphone, Webhook, Volume2 } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { PageHeader, StatCard, Badge, Button, Tabs, DataCard, Modal, FormField, Input, Select, Textarea, AlertBanner, ProgressBar, ConfirmDialog, SearchInput, Toggle, LiveBadge, EmptyState, Timeline } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const SEVERITY_COLOR = { critical:'red', warning:'amber', info:'blue' };
const SEVERITY_ICON = { critical:<AlertCircle className="w-4 h-4"/>, warning:<AlertTriangle className="w-4 h-4"/>, info:<Info className="w-4 h-4"/> };
const CATEGORY_ICON = { financial:'💰', weather:'🌤️', pest:'🐛', equipment:'🔧', sensor:'📡', market:'📈', compliance:'📋', inventory:'📦', drone:'🚁' };

const DEFAULT_RULE = { name:'', category:'sensor', severity:'warning', channels:['email','push'], isActive:true, cooldownMinutes:60, condition:{ metric:'', operator:'gt', threshold:'' } };

export default function AlertsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('events');
  const [rules, setRules] = useState(mockRules);
  const [events, setEvents] = useState(mockEvents);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_RULE);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterRead, setFilterRead] = useState('');

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const unread = useMemo(() => events.filter(e => !e.isRead).length, [events]);
  const critical = useMemo(() => events.filter(e => e.severity === 'critical' && !e.isAcknowledged).length, [events]);

  const filteredEvents = useMemo(() => events.filter(e => {
    if (filterSeverity && e.severity !== filterSeverity) return false;
    if (filterCat && e.category !== filterCat) return false;
    if (filterRead === 'unread' && e.isRead) return false;
    if (filterRead === 'read' && !e.isRead) return false;
    if (search && !e.title?.toLowerCase().includes(search.toLowerCase()) && !e.message?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [events, filterSeverity, filterCat, filterRead, search]);

  const handleMarkRead = (id) => setEvents(p => p.map(e => e._id === id ? { ...e, isRead: true } : e));
  const handleAcknowledge = (id) => { setEvents(p => p.map(e => e._id === id ? { ...e, isAcknowledged: true, isRead: true } : e)); toast.success('Alert acknowledged.'); };
  const handleMarkAllRead = () => { setEvents(p => p.map(e => ({ ...e, isRead: true }))); toast.success('All alerts marked as read.'); };
  const handleDismissAll = () => { setEvents(p => p.filter(e => e.severity !== 'info')); toast.success('Info alerts cleared.'); };

  const handleToggleRule = (id) => {
    setRules(p => p.map(r => r._id === id ? { ...r, isActive: !r.isActive } : r));
    const rule = rules.find(r => r._id === id);
    toast.success(`Rule "${rule?.name}" ${rule?.isActive ? 'disabled' : 'enabled'}.`);
  };

  const handleCreateRule = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setRules(p => [{ ...form, _id: Date.now().toString(), triggerCount: 0, lastTriggered: null }, ...p]);
    setCreateOpen(false);
    setForm(DEFAULT_RULE);
    setSaving(false);
    toast.success('Alert rule created!');
  };

  const handleEditRule = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setRules(p => p.map(r => r._id === selected._id ? { ...r, ...form } : r));
    setEditOpen(false);
    setSaving(false);
    toast.success('Rule updated.');
  };

  const handleDeleteRule = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 400));
    setRules(p => p.filter(r => r._id !== selected._id));
    setDeleteOpen(false);
    setSaving(false);
    toast.success('Rule deleted.');
  };

  const openEdit = (rule) => { setSelected(rule); setForm({ ...rule }); setEditOpen(true); };
  const openDelete = (rule) => { setSelected(rule); setDeleteOpen(true); };

  function RuleForm({ onSave, label }) {
    return (
      <div className="space-y-4 p-1">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Rule Name" required><Input value={form.name} onChange={e => setF('name', e.target.value)} placeholder="e.g. Low Soil Moisture Alert"/></FormField>
          <FormField label="Category"><Select value={form.category} onChange={e => setF('category', e.target.value)}>
            {['financial','weather','pest','equipment','sensor','market','compliance','inventory','drone'].map(c => <option key={c} value={c}>{CATEGORY_ICON[c]} {c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
          </Select></FormField>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Severity"><Select value={form.severity} onChange={e => setF('severity', e.target.value)}>
            <option value="info">ℹ️ Info</option><option value="warning">⚠️ Warning</option><option value="critical">🚨 Critical</option>
          </Select></FormField>
          <FormField label="Cooldown (minutes)"><Input type="number" value={form.cooldownMinutes} onChange={e => setF('cooldownMinutes', parseInt(e.target.value))} min={5}/></FormField>
        </div>
        <FormField label="Trigger Condition">
          <div className="grid grid-cols-3 gap-2">
            <Input value={form.condition?.metric} onChange={e => setF('condition', { ...form.condition, metric: e.target.value })} placeholder="Metric (e.g. soil_moisture)"/>
            <Select value={form.condition?.operator} onChange={e => setF('condition', { ...form.condition, operator: e.target.value })}>
              <option value="gt">&gt; greater than</option><option value="lt">&lt; less than</option><option value="gte">≥ greater or equal</option>
              <option value="lte">≤ less or equal</option><option value="eq">= equals</option>
            </Select>
            <Input value={form.condition?.threshold} onChange={e => setF('condition', { ...form.condition, threshold: e.target.value })} placeholder="Value"/>
          </div>
        </FormField>
        <FormField label="Alert Channels">
          <div className="flex gap-2 flex-wrap">
            {[{id:'email',icon:<Mail className="w-3 h-3"/>,label:'Email'},{id:'push',icon:<Bell className="w-3 h-3"/>,label:'Push'},{id:'sms',icon:<MessageSquare className="w-3 h-3"/>,label:'SMS'},{id:'telegram',icon:<MessageSquare className="w-3 h-3"/>,label:'Telegram'},{id:'webhook',icon:<Webhook className="w-3 h-3"/>,label:'Webhook'}].map(ch => {
              const checked = form.channels?.includes(ch.id);
              return (
                <button key={ch.id} onClick={() => setF('channels', checked ? form.channels.filter(c=>c!==ch.id) : [...(form.channels||[]),ch.id])}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border-2 transition ${checked ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20' : 'border-[rgb(var(--c-border))]'}`}>
                  {ch.icon}{ch.label}
                </button>
              );
            })}
          </div>
        </FormField>
        <div className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
          <Toggle checked={form.isActive} onChange={v => setF('isActive', v)} label="Enable this rule immediately" labelPos="right"/>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
          <Button variant="ghost" onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</Button>
          <Button onClick={onSave} loading={saving}>{label}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-5">
      <PageHeader title="Alert Center" subtitle="Smart notifications, rule engine & incident management"
        badge={unread > 0 ? { label: `${unread} unread`, color: 'red' } : null}
        actions={<>
          {unread > 0 && <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>Mark All Read</Button>}
          <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={() => setCreateOpen(true)}>New Rule</Button>
        </>}
      />

      {critical > 0 && <AlertBanner type="error" title={`🚨 ${critical} Critical Alert${critical > 1 ? 's' : ''} Require Attention`} message="Critical alerts are active. Review and acknowledge to clear." action={() => { setTab('events'); setFilterSeverity('critical'); }} actionLabel="View Critical"/>}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard label="Total Events" value={events.length} color="blue" icon={<Bell className="w-5 h-5"/>}/>
        <StatCard label="Unread" value={unread} color="red" icon={<Bell className="w-5 h-5"/>} subtitle="Need attention"/>
        <StatCard label="Critical" value={critical} color="red" icon={<AlertCircle className="w-5 h-5"/>}/>
        <StatCard label="Active Rules" value={rules.filter(r=>r.isActive).length} color="green" icon={<Zap className="w-5 h-5"/>}/>
        <StatCard label="Rules Total" value={rules.length} color="gray" icon={<Settings className="w-5 h-5"/>}/>
      </div>

      <div>
        <Tabs tabs={[
          { value:'events', label:'🔔 Alert Feed', count: unread },
          { value:'rules', label:'⚙️ Alert Rules', count: rules.length },
          { value:'channels', label:'📢 Channels' },
          { value:'analytics', label:'📊 Analytics' },
          { value:'digest', label:'📧 Daily Digest' },
        ]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {/* ALERT FEED */}
      {tab === 'events' && (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <SearchInput value={search} onChange={setSearch} placeholder="Search alerts..." className="flex-1 min-w-48"/>
            <Select value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)} className="w-32">
              <option value="">All Severity</option><option value="critical">Critical</option><option value="warning">Warning</option><option value="info">Info</option>
            </Select>
            <Select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="w-36">
              <option value="">All Categories</option>
              {['financial','weather','pest','equipment','sensor','market','compliance','inventory','drone'].map(c => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Select value={filterRead} onChange={e => setFilterRead(e.target.value)} className="w-28">
              <option value="">All</option><option value="unread">Unread</option><option value="read">Read</option>
            </Select>
            {(search || filterSeverity || filterCat || filterRead) && <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterSeverity(''); setFilterCat(''); setFilterRead(''); }}>Clear</Button>}
          </div>

          {filteredEvents.length === 0 ? (
            <EmptyState icon="🔔" title="No alerts match your filters" message="Try adjusting your search or filter criteria."/>
          ) : (
            <div className="space-y-2">
              {filteredEvents.map(evt => (
                <div key={evt._id} onClick={() => handleMarkRead(evt._id)}
                  className={`flex items-start gap-4 p-4 rounded-2xl border transition cursor-pointer hover:shadow-md ${!evt.isRead ? 'border-l-4 ' + (evt.severity==='critical'?'border-l-red-500 bg-red-50/30 dark:bg-red-900/5 border-red-200':evt.severity==='warning'?'border-l-amber-500 bg-amber-50/20 dark:bg-amber-900/5 border-amber-200':'border-l-blue-500 bg-blue-50/20 dark:bg-blue-900/5 border-blue-200') : 'border-[rgb(var(--c-border))] opacity-70 hover:opacity-100'}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${evt.severity==='critical'?'bg-red-100 text-red-600 dark:bg-red-900/30':evt.severity==='warning'?'bg-amber-100 text-amber-600 dark:bg-amber-900/30':'bg-blue-100 text-blue-600 dark:bg-blue-900/30'}`}>
                    {SEVERITY_ICON[evt.severity]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className={`font-extrabold text-sm ${evt.isRead ? 'text-[rgb(var(--c-muted))]' : 'text-[rgb(var(--c-text))]'}`}>{evt.title}</p>
                      {!evt.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0"/>}
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))] mb-2 leading-relaxed">{evt.message}</p>
                    <div className="flex items-center gap-2">
                      <Badge color={SEVERITY_COLOR[evt.severity]} dot size="xs">{evt.severity}</Badge>
                      {evt.category && <Badge color="gray" size="xs">{CATEGORY_ICON[evt.category]} {evt.category}</Badge>}
                      {evt.fieldName && <Badge color="teal" size="xs">📍 {evt.fieldName}</Badge>}
                      {evt.isAcknowledged && <Badge color="green" size="xs">✓ Acknowledged</Badge>}
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1.5">
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{evt.createdAt ? new Date(evt.createdAt).toLocaleTimeString() : ''}</p>
                    {!evt.isAcknowledged && evt.severity !== 'info' && (
                      <Button size="xs" variant="secondary" onClick={(e) => { e.stopPropagation(); handleAcknowledge(evt._id); }} icon={<CheckCircle className="w-3 h-3"/>}>Ack</Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ALERT RULES */}
      {tab === 'rules' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-[rgb(var(--c-muted))]">{rules.filter(r=>r.isActive).length} of {rules.length} rules active</p>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={() => setCreateOpen(true)}>Create Rule</Button>
          </div>
          {rules.map(rule => (
            <div key={rule._id} className={`flex items-start gap-4 p-4 rounded-2xl border ${rule.isActive ? 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))]' : 'border-[rgb(var(--c-border))] opacity-60 bg-[rgb(var(--c-bg))]'}`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-base ${rule.isActive ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                {CATEGORY_ICON[rule.category] || '📣'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{rule.name}</p>
                  <Badge color={SEVERITY_COLOR[rule.severity]} size="xs">{rule.severity}</Badge>
                  {rule.isActive && <Badge color="green" dot size="xs">active</Badge>}
                </div>
                <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">
                  IF {rule.condition?.metric} {rule.condition?.operator} {rule.condition?.threshold} · Cooldown: {rule.cooldownMinutes}min
                </p>
                <div className="flex items-center gap-1">
                  <span className="text-[9px] text-[rgb(var(--c-muted))]">Channels:</span>
                  {rule.channels?.map(ch => <Badge key={ch} color="gray" size="xs">{ch}</Badge>)}
                  <span className="text-[9px] text-[rgb(var(--c-muted))] ml-2">Triggered: {rule.triggerCount}×</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => handleToggleRule(rule._id)} className={`text-xl transition ${rule.isActive ? 'text-green-500 hover:text-amber-500' : 'text-gray-400 hover:text-green-500'}`}>
                  {rule.isActive ? <ToggleRight className="w-6 h-6"/> : <ToggleLeft className="w-6 h-6"/>}
                </button>
                <Button size="xs" variant="secondary" icon={<Edit className="w-3 h-3"/>} onClick={() => openEdit(rule)}>Edit</Button>
                <Button size="xs" variant="danger" icon={<Trash2 className="w-3 h-3"/>} onClick={() => openDelete(rule)}/>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CHANNELS */}
      {tab === 'channels' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📢 Notification Channels">
              <div className="space-y-3">
                {[
                  { id:'email', icon:<Mail className="w-5 h-5"/>, name:'Email Notifications', desc:'Critical and warning alerts sent to your email', configured:true, status:'active' },
                  { id:'push', icon:<Smartphone className="w-5 h-5"/>, name:'Push Notifications', desc:'Real-time push to mobile and desktop app', configured:true, status:'active' },
                  { id:'sms', icon:<MessageSquare className="w-5 h-5"/>, name:'SMS Alerts', desc:'SMS to +234-XXX-XXXX for critical alerts only', configured:false, status:'inactive' },
                  { id:'telegram', icon:<MessageSquare className="w-5 h-5"/>, name:'Telegram Bot', desc:'@AgriFutureFarmBot · Critical + daily digest', configured:true, status:'active' },
                  { id:'webhook', icon:<Webhook className="w-5 h-5"/>, name:'Webhook (REST)', desc:'POST to your endpoint on every alert event', configured:false, status:'inactive' },
                ].map(ch => (
                  <div key={ch.id} className="flex items-center gap-4 p-4 bg-[rgb(var(--c-bg))] rounded-2xl">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${ch.configured ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : 'bg-gray-100 text-gray-400'}`}>{ch.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2"><p className="font-bold text-sm">{ch.name}</p><Badge color={ch.status==='active'?'green':'gray'} dot size="xs">{ch.status}</Badge></div>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{ch.desc}</p>
                    </div>
                    <Button size="xs" variant={ch.configured?'secondary':'primary'} onClick={() => toast.success(`${ch.configured ? 'Edit' : 'Configure'} ${ch.name}`)}>
                      {ch.configured ? 'Edit' : 'Configure'}
                    </Button>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📋 Alert Preference Matrix">
              <p className="text-[10px] text-[rgb(var(--c-muted))] mb-3">Choose which channels receive which severity levels</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-[rgb(var(--c-border))]">
                    <th className="px-2 py-2 text-left font-bold text-[rgb(var(--c-muted))]">Channel</th>
                    <th className="px-2 py-2 text-center font-bold text-red-500">Critical</th>
                    <th className="px-2 py-2 text-center font-bold text-amber-500">Warning</th>
                    <th className="px-2 py-2 text-center font-bold text-blue-500">Info</th>
                    <th className="px-2 py-2 text-center font-bold text-[rgb(var(--c-muted))]">Digest</th>
                  </tr></thead>
                  <tbody className="divide-y divide-[rgb(var(--c-border))]">
                    {[['Email','✓','✓','✗','✓'],['Push','✓','✓','✓','✗'],['SMS','✓','✗','✗','✗'],['Telegram','✓','✓','✗','✓'],['Webhook','✓','✓','✓','✗']].map(([ch,...vals]) => (
                      <tr key={ch}>
                        <td className="px-2 py-2 font-semibold">{ch}</td>
                        {vals.map((v, i) => (
                          <td key={i} className="px-2 py-2 text-center">
                            <button onClick={() => toast.success(`Toggle ${ch} ${['critical','warning','info','digest'][i]}`)}>
                              <span className={`text-base ${v==='✓'?'text-green-500':'text-gray-300'}`}>{v}</span>
                            </button>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Alerts This Month','24','blue'],['Avg Resolution Time','2.4 hrs','amber'],['False Positive Rate','8.2%','red'],['Rules Triggered','68 times','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Alert Volume by Category">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[
                  {cat:'Sensor',count:8},{cat:'Pest',count:5},{cat:'Financial',count:4},{cat:'Equipment',count:3},{cat:'Market',count:2},{cat:'Weather',count:2},
                ]} margin={{top:4,right:4,bottom:4,left:0}}>
                  <XAxis dataKey="cat" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip/>
                  <Bar dataKey="count" name="Alerts" fill="#22c55e" radius={[4,4,0,0]} barSize={28}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="📈 Alert Severity Trend — 30 Days">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={[
                  {day:'Oct 1',critical:1,warning:3,info:2},{day:'Oct 5',critical:0,warning:2,info:1},{day:'Oct 10',critical:2,warning:4,info:3},
                  {day:'Oct 15',critical:1,warning:2,info:2},{day:'Oct 20',critical:0,warning:3,info:4},{day:'Oct 25',critical:1,warning:2,info:1},{day:'Oct 31',critical:2,warning:3,info:2},
                ]} margin={{top:4,right:4,bottom:4,left:0}}>
                  <XAxis dataKey="day" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Line type="monotone" dataKey="critical" name="Critical" stroke="#ef4444" strokeWidth={2} dot={false}/>
                  <Line type="monotone" dataKey="warning" name="Warning" stroke="#f59e0b" strokeWidth={2} dot={false}/>
                  <Line type="monotone" dataKey="info" name="Info" stroke="#3b82f6" strokeWidth={2} dot={false}/>
                </LineChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        </div>
      )}

      {/* DAILY DIGEST */}
      {tab === 'digest' && (
        <div className="space-y-5">
          <DataCard title="📧 Daily Digest Preview — October 15, 2023">
            <div className="border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
              <div className="bg-green-700 p-5 text-white">
                <p className="text-lg font-extrabold">🌾 Agrifuture Daily Farm Report</p>
                <p className="text-green-200 text-sm">October 15, 2023 · Farm: Adeyemi Agrofarms</p>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <p className="font-bold text-sm mb-2">🚨 Critical Actions Required (1)</p>
                  <div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 rounded-xl text-xs">
                    <p className="font-bold text-red-700">Leaf Blight Outbreak — Field X</p>
                    <p className="text-red-600 mt-0.5">Detected yesterday. Immediate treatment required. Potential yield loss: 15–22%.</p>
                  </div>
                </div>
                <div>
                  <p className="font-bold text-sm mb-2">⚠️ Warnings (2)</p>
                  <div className="space-y-2">
                    {['Soil Moisture Field M — 28% (below 30% threshold). Schedule irrigation.','Invoice IT-009 overdue by 30 days. Contact IrriTech Systems.'].map((w,i) => (
                      <div key={i} className="p-2.5 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl text-xs text-amber-700">{w}</div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[["Today's Revenue","$1,240","↑8%"],["Tasks Completed","3/5","60%"],["Fields Active","4/6","—"]].map(([l,v,s]) => (
                    <div key={l} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{l}</p>
                      <p className="font-extrabold text-sm">{v}</p>
                      <p className="text-[9px] text-green-600">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DataCard>
          <DataCard title="⚙️ Digest Settings">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <FormField label="Send Time"><Input type="time" defaultValue="06:30"/></FormField>
              <FormField label="Frequency"><Select><option>Daily</option><option>Mon, Wed, Fri</option><option>Weekly</option></Select></FormField>
              <FormField label="Recipients"><Input defaultValue="farmer@example.com" placeholder="Comma-separated emails"/></FormField>
              <FormField label="Include"><Select><option>All alerts + KPIs</option><option>Critical only</option><option>KPIs only</option></Select></FormField>
            </div>
            <Button className="mt-4" onClick={() => toast.success('Digest settings saved!')}>Save Digest Settings</Button>
          </DataCard>
        </div>
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Alert Rule" subtitle="Define trigger conditions and notification channels" size="lg">
        <RuleForm onSave={handleCreateRule} label="Create Rule"/>
      </Modal>
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Alert Rule" subtitle={selected?.name} size="lg">
        <RuleForm onSave={handleEditRule} label="Save Changes"/>
      </Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDeleteRule} loading={saving} title="Delete Alert Rule" message={`Delete "${selected?.name}"? This cannot be undone.`} icon="🗑"/>
      {tab === 'escalation' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📶 Alert Escalation Policy" message="Define escalation paths so that unacknowledged alerts automatically escalate to supervisors and management." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Escalation Rules','6 active','green'],['Escalated (30d)','4 alerts','amber'],['Avg Escalation Time','47 min','blue'],['Auto-Resolved','82%','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📶 Escalation Rules">
            <div className="space-y-3">
              {[
                { trigger:'Critical alert unacknowledged', delay:'15 min', level1:'Farm Manager (SMS + Call)', level2:'Farm Owner (WhatsApp)', level3:'Emergency response team', categories:'Sensor fault, Water emergency, Security breach' },
                { trigger:'High alert unacknowledged', delay:'30 min', level1:'Agronomist (SMS)', level2:'Farm Manager (Call)', level3:'Farm Owner (WhatsApp)', categories:'Pest outbreak, Disease detected, Irrigation failure' },
                { trigger:'Financial alert unacknowledged', delay:'2 hours', level1:'Farm Manager (Email)', level2:'Accountant (Email)', level3:'Farm Owner (WhatsApp)', categories:'Budget overrun, Payment due, Cash flow alert' },
                { trigger:'Equipment fault unacknowledged', delay:'1 hour', level1:'Equipment team (SMS)', level2:'Farm Manager (Call)', level3:'External contractor', categories:'Tractor fault, Irrigation pump failure' },
              ].map(r => (
                <div key={r.trigger} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:border-amber-200 transition">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-extrabold text-sm">{r.trigger}</p>
                    <Badge color="amber" size="xs">+{r.delay}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[9px] mb-2">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/10 rounded-lg"><p className="font-bold text-blue-700 dark:text-blue-400 mb-1">Level 1</p><p>{r.level1}</p></div>
                    <div className="p-2 bg-amber-50 dark:bg-amber-900/10 rounded-lg"><p className="font-bold text-amber-700 dark:text-amber-400 mb-1">Level 2</p><p>{r.level2}</p></div>
                    <div className="p-2 bg-red-50 dark:bg-red-900/10 rounded-lg"><p className="font-bold text-red-700 dark:text-red-400 mb-1">Level 3</p><p>{r.level3}</p></div>
                  </div>
                  <p className="text-[8px] text-[rgb(var(--c-muted))]">Applies to: {r.categories}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'incident_log' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">🗂 Incident Log</h3><p className="text-xs text-[rgb(var(--c-muted))]">All escalated and manually created incidents with resolution tracking</p></div>
            <Button size="sm" onClick={() => toast?.success('New incident created')}>Create Incident</Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Open Incidents','2','red'],['Resolved (30d)','14','green'],['Avg Resolution','2.4 hours','blue'],['MTTR','2.4h','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-3">
            {[
              { id:'INC-2024', title:'Soil sensor SM-FE-01 offline — Field E', severity:'high', status:'open', opened:'Oct 15 06:12', assignee:'Equipment Team', description:'Device offline for 2+ hours. Battery 8%. Critical data gap for Field E maize.', actions:[{time:'06:12',by:'System',action:'Auto-created from sensor fault alert'},{ time:'06:18',by:'Farm Manager',action:'Acknowledged — notified equipment team'},{ time:'06:45',by:'Mike Obi',action:'Dispatched to Field E to replace battery'}], resolution:null },
              { id:'INC-2021', title:'Aphid infestation exceeds economic threshold — Field M', severity:'critical', status:'open', opened:'Oct 14 09:30', assignee:'Head Agronomist', description:'Potato aphid count 38/leaf vs ET of 25/leaf. Yield loss risk 15–25%.', actions:[{time:'09:30',by:'System',action:'Auto-created from pest monitoring threshold breach'},{time:'09:45',by:'Chukwudi A.',action:'Confirmed — visual scouting matches sensor data'},{time:'10:15',by:'Chukwudi A.',action:'Spray order issued. Imidacloprid + Emamectin mix prepared.'}], resolution:null },
              { id:'INC-2018', title:'Irrigation pump failure — Field X zone 2', severity:'high', status:'resolved', opened:'Oct 12 14:22', assignee:'Operations', description:'Zone 2 pump not responding to controller commands. Drip irrigation suspended for 3.8ha.', actions:[{time:'14:22',by:'System',action:'Auto-alert from irrigation controller'},{time:'14:35',by:'Farm Manager',action:'Confirmed pump failure. Backup pump activated.'},{time:'16:40',by:'IrriTech Ltd',action:'Technician arrived. Faulty capacitor replaced.'},{time:'17:10',by:'Farm Manager',action:'Zone 2 fully restored. Delayed irrigation completed.'}], resolution:'Faulty capacitor replaced. Zone 2 back online within 3 hours. No yield impact.' },
            ].map(inc => (
              <div key={inc.id} className={`rounded-2xl border overflow-hidden ${inc.status === 'open' ? (inc.severity === 'critical' ? 'border-red-200' : 'border-amber-200') : 'border-[rgb(var(--c-border))]'}`}>
                <div className={`flex items-center justify-between p-4 ${inc.status === 'open' ? (inc.severity === 'critical' ? 'bg-red-50/20' : 'bg-amber-50/10') : 'bg-[rgb(var(--c-bg))]'}`}>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <code className="text-[9px] font-mono text-[rgb(var(--c-muted))]">{inc.id}</code>
                      <Badge color={inc.severity === 'critical' ? 'red' : 'amber'} size="xs">{inc.severity}</Badge>
                      <Badge color={inc.status === 'open' ? 'red' : 'green'} dot size="xs">{inc.status}</Badge>
                    </div>
                    <p className="font-extrabold text-sm">{inc.title}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">Opened: {inc.opened} · Assignee: {inc.assignee}</p>
                  </div>
                  {inc.status === 'open' && <Button size="xs" onClick={() => toast?.success(`Incident ${inc.id} resolved`)}>Resolve</Button>}
                </div>
                <div className="px-4 py-3">
                  <p className="text-xs text-[rgb(var(--c-muted))] mb-3">{inc.description}</p>
                  <div className="space-y-1.5">
                    {inc.actions.map((a, i) => (
                      <div key={i} className="flex items-start gap-2 text-[10px]">
                        <span className="text-[rgb(var(--c-muted))] w-14 shrink-0">{a.time}</span>
                        <span className="text-blue-600 font-bold w-24 shrink-0">{a.by}</span>
                        <span>{a.action}</span>
                      </div>
                    ))}
                  </div>
                  {inc.resolution && <div className="mt-3 p-2.5 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl text-[10px]"><p className="font-bold text-green-700">✅ Resolution: </p><p>{inc.resolution}</p></div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


    </div>
  );
}

const mockRules = [
  { _id:'r1', name:'Low Soil Moisture', category:'sensor', condition:{ metric:'soil_moisture', operator:'lt', threshold:'30' }, severity:'warning', channels:['email','push'], isActive:true, triggerCount:4, cooldownMinutes:60 },
  { _id:'r2', name:'Critical Pest Outbreak', category:'pest', condition:{ metric:'severity', operator:'eq', threshold:'critical' }, severity:'critical', channels:['email','sms','push','telegram'], isActive:true, triggerCount:1, cooldownMinutes:30 },
  { _id:'r3', name:'Rice Price Spike', category:'market', condition:{ metric:'price_change_pct', operator:'gte', threshold:'8' }, severity:'info', channels:['push'], isActive:true, triggerCount:2, cooldownMinutes:240 },
  { _id:'r4', name:'Overdue Invoice', category:'financial', condition:{ metric:'days_overdue', operator:'gte', threshold:'7' }, severity:'warning', channels:['email'], isActive:true, triggerCount:3, cooldownMinutes:1440 },
  { _id:'r5', name:'Equipment Battery Low', category:'equipment', condition:{ metric:'battery_pct', operator:'lt', threshold:'20' }, severity:'warning', channels:['push'], isActive:false, triggerCount:0, cooldownMinutes:120 },
  { _id:'r6', name:'Heavy Rain Forecast', category:'weather', condition:{ metric:'rainfall_forecast_mm', operator:'gte', threshold:'20' }, severity:'info', channels:['push','telegram'], isActive:true, triggerCount:6, cooldownMinutes:720 },
];

const mockEvents = [
  { _id:'e1', ruleName:'Low Soil Moisture', category:'sensor', severity:'warning', title:'Soil Moisture Critical — Field M', message:'Soil moisture in Field M dropped to 28% — below 30% threshold. Irrigation recommended within 24 hours to prevent crop stress.', fieldName:'Field M', isRead:false, isAcknowledged:false, createdAt:new Date(Date.now()-3600000*2) },
  { _id:'e2', ruleName:'Critical Pest Outbreak', category:'pest', severity:'critical', title:'🚨 CRITICAL: Leaf Blight Outbreak — Field X', message:'Leaf blight detected at critical severity on Field X. Immediate fungicide treatment required. Estimated impact: 15–22% yield loss if untreated within 48 hours.', fieldName:'Field X', isRead:false, isAcknowledged:false, createdAt:new Date(Date.now()-3600000*24) },
  { _id:'e3', ruleName:'Rice Price Spike', category:'market', severity:'info', title:'Rice Price Up 9.1% — Consider Selling', message:'Rice price at Bodija Market increased 9.1% to ₦38,500/bag. AI model recommends selling 60% of current stock within 5 days for optimal returns.', isRead:true, isAcknowledged:false, createdAt:new Date(Date.now()-3600000*48) },
  { _id:'e4', ruleName:'Overdue Invoice', category:'financial', severity:'warning', title:'Invoice IT-009 Overdue by 30 Days', message:'IrriTech Systems invoice PO $450 is 30 days past due. Initiate contact and escalate to accounts if no response within 48 hours.', isRead:true, isAcknowledged:true, createdAt:new Date(Date.now()-3600000*72) },
  { _id:'e5', ruleName:'Heavy Rain Forecast', category:'weather', severity:'info', title:'Heavy Rain Alert — Tuesday & Wednesday', message:'80mm of rain expected Tuesday–Wednesday. Delay Field K pesticide application by 3 days. Ensure Field Z drainage channels are clear.', isRead:true, isAcknowledged:false, createdAt:new Date(Date.now()-3600000*12) },
];
