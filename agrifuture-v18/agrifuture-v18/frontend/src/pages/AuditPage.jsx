import { useState, useMemo } from 'react';
import { Search, Download, RefreshCw, Eye, Filter, Calendar, User, Activity, Shield, TrendingUp, Database, Settings, Trash2, Edit, Plus, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, LineChart, Line, ComposedChart, Legend, PieChart, Pie, Cell } from 'recharts';
import { PageHeader, StatCard, Modal, Button, Badge, Tabs, ProgressBar, DataCard, FilterBar, SearchInput, Pagination, AlertBanner, EmptyState, LiveBadge, HeatmapGrid, ActivityFeed } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const ACTION_TYPES = ['create','update','delete','login','logout','export','import','view','approve','reject','assign'];
const MODULES = ['field','financial','equipment','pest','water','harvest','inventory','user','settings','task','livestock','supply_chain','compliance','crop_calendar'];
const SEVERITY_COLORS = { low:'green', medium:'amber', high:'red', critical:'red' };
const ACTION_ICONS = { create:'🟢', update:'🔵', delete:'🔴', login:'🔐', logout:'🚪', export:'📤', import:'📥', view:'👁️', approve:'✅', reject:'❌', assign:'📌' };
const ACTION_COLORS = { create:'green', update:'blue', delete:'red', login:'teal', logout:'gray', export:'purple', import:'purple', view:'gray', approve:'green', reject:'red', assign:'amber' };
const MODULE_ICONS = { field:'🌾', financial:'💰', equipment:'🚜', pest:'🐛', water:'💧', harvest:'🌾', inventory:'📦', user:'👤', settings:'⚙️', task:'✅', livestock:'🐄', supply_chain:'🚚', compliance:'🛡️', crop_calendar:'📅' };

export default function AuditPage() {
  const toast = useToast();
  const [tab, setTab] = useState('trail');
  const [logs, setLogs] = useState(mockLogs);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [filterModule, setFilterModule] = useState('');
  const [filterUser, setFilterUser] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const PER_PAGE = 20;

  const filtered = useMemo(() => logs.filter(l => {
    if (search && !l.description.toLowerCase().includes(search.toLowerCase()) && !l.user.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterAction && l.action !== filterAction) return false;
    if (filterModule && l.module !== filterModule) return false;
    if (filterUser && l.user !== filterUser) return false;
    if (filterSeverity && l.severity !== filterSeverity) return false;
    return true;
  }), [logs, search, filterAction, filterModule, filterUser, filterSeverity]);

  const stats = useMemo(() => ({
    total: logs.length,
    today: logs.filter(l => l.timestamp.startsWith('2023-10')).length,
    critical: logs.filter(l => l.severity === 'critical' || l.severity === 'high').length,
    users: [...new Set(logs.map(l => l.user))].length,
    deletes: logs.filter(l => l.action === 'delete').length,
    exports: logs.filter(l => l.action === 'export').length,
  }), [logs]);

  const uniqueUsers = [...new Set(logs.map(l => l.user))];

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 800));
    setRefreshing(false);
    toast.success('Audit log refreshed!');
  };

  const CT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p => <p key={p.name} style={{ color: p.color || p.stroke }}>{p.name}: <strong>{p.value}</strong></p>)}</div>;
  };
  const COLORS = ['#22c55e', '#3b82f6', '#ef4444', '#f59e0b', '#8b5cf6', '#14b8a6', '#f97316', '#ec4899'];

  const activityByDay = useMemo(() => {
    const days = {};
    logs.forEach(l => {
      const d = l.timestamp.slice(0, 10);
      days[d] = (days[d] || 0) + 1;
    });
    return Object.entries(days).sort().slice(-30).map(([date, count]) => ({ date: date.slice(5), count }));
  }, [logs]);

  const actionBreakdown = useMemo(() => {
    const counts = {};
    logs.forEach(l => { counts[l.action] = (counts[l.action] || 0) + 1; });
    return Object.entries(counts).map(([action, count]) => ({ action, count })).sort((a, b) => b.count - a.count);
  }, [logs]);

  const moduleBreakdown = useMemo(() => {
    const counts = {};
    logs.forEach(l => { counts[l.module] = (counts[l.module] || 0) + 1; });
    return Object.entries(counts).map(([module, count]) => ({ module, count })).sort((a, b) => b.count - a.count);
  }, [logs]);

  const userActivity = useMemo(() => {
    const counts = {};
    logs.forEach(l => { counts[l.user] = (counts[l.user] || 0) + 1; });
    return Object.entries(counts).map(([user, count]) => ({ user, count })).sort((a, b) => b.count - a.count);
  }, [logs]);

  const heatmapData = useMemo(() => {
    const hours = Array.from({ length: 7 }, (_, dayIdx) =>
      Array.from({ length: 24 }, (_, hourIdx) => {
        const count = logs.filter(l => {
          const d = new Date(l.timestamp);
          return d.getDay() === dayIdx && d.getHours() === hourIdx;
        }).length;
        return count;
      })
    );
    return hours;
  }, [logs]);

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Audit Log"
        subtitle="Complete tamper-proof activity trail for all farm system events, user actions, and security events"
        actions={<>
          <LiveBadge label="Logging Active" color="green" />
          <Button variant="secondary" size="sm" icon={<RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />} onClick={handleRefresh} loading={refreshing}>Refresh</Button>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => toast.success('Audit log exported!')}>Export</Button>
        </>}
      />

      {stats.critical > 0 && (
        <div className="mb-4">
          <AlertBanner type="warning" title={`${stats.critical} high-severity events in log`} message="Review critical and high-severity events for security anomalies." dismissible />
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Events" value={stats.total.toLocaleString()} color="blue" />
        <StatCard label="This Month" value={stats.today} color="green" />
        <StatCard label="High Severity" value={stats.critical} color={stats.critical > 0 ? 'red' : 'green'} />
        <StatCard label="Active Users" value={stats.users} color="purple" />
        <StatCard label="Delete Events" value={stats.deletes} color="amber" />
        <StatCard label="Data Exports" value={stats.exports} color="teal" />
      </div>

      <div className="mb-4">
        <Tabs
          tabs={[
            { value: 'trail', label: 'Audit Trail', count: logs.length },
            { value: 'analytics', label: 'Analytics' },
            { value: 'heatmap', label: 'Activity Heatmap' },
            { value: 'security', label: 'Security Events' },
            { value: 'compliance', label: '🛡️ Compliance Audit' },
            { value: 'integrity', label: '🔒 Data Integrity' },
            { value: 'esg', label: '🌍 ESG Audit' },
            { value: 'blockchain_audit', label: '⛓ Blockchain Audit' },
            { value: 'data_governance', label: '🏛️ Data Governance' },
            { value: 'compliance_audit', label: '✅ Compliance Audit Trail' },
          ]}
          active={tab} onChange={setTab} variant="underline"
        />
      </div>

      {/* AUDIT TRAIL */}
      {tab === 'trail' && (<>
        <FilterBar
          filters={[search, filterAction, filterModule, filterUser, filterSeverity]}
          onClear={() => { setSearch(''); setFilterAction(''); setFilterModule(''); setFilterUser(''); setFilterSeverity(''); setPage(1); }}
          resultCount={filtered.length}
        >
          <SearchInput value={search} onChange={v => { setSearch(v); setPage(1); }} placeholder="Search events, users..." className="flex-1 min-w-44" />
          <select value={filterAction} onChange={e => { setFilterAction(e.target.value); setPage(1); }} className="px-3 py-2 text-xs rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] text-[rgb(var(--c-text))]">
            <option value="">All Actions</option>
            {ACTION_TYPES.map(a => <option key={a} className="capitalize">{a}</option>)}
          </select>
          <select value={filterModule} onChange={e => { setFilterModule(e.target.value); setPage(1); }} className="px-3 py-2 text-xs rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] text-[rgb(var(--c-text))]">
            <option value="">All Modules</option>
            {MODULES.map(m => <option key={m} className="capitalize">{m.replace('_', ' ')}</option>)}
          </select>
          <select value={filterUser} onChange={e => { setFilterUser(e.target.value); setPage(1); }} className="px-3 py-2 text-xs rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] text-[rgb(var(--c-text))]">
            <option value="">All Users</option>
            {uniqueUsers.map(u => <option key={u}>{u}</option>)}
          </select>
          <select value={filterSeverity} onChange={e => { setFilterSeverity(e.target.value); setPage(1); }} className="px-3 py-2 text-xs rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] text-[rgb(var(--c-text))]">
            <option value="">All Severity</option>
            {['low', 'medium', 'high', 'critical'].map(s => <option key={s} className="capitalize">{s}</option>)}
          </select>
        </FilterBar>

        <div className="mt-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                {['Time', 'User', 'Action', 'Module', 'Description', 'Severity', 'IP', ''].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgb(var(--c-border))]">
              {paginated.map(log => (
                <tr key={log._id} className="hover:bg-[rgb(var(--c-bg))] transition-colors cursor-pointer" onClick={() => { setSelected(log); setDetailOpen(true); }}>
                  <td className="px-3 py-3 font-mono text-[rgb(var(--c-muted))] whitespace-nowrap">
                    <p className="text-[10px]">{log.timestamp.split('T')[0]}</p>
                    <p className="text-[10px] font-bold">{log.timestamp.split('T')[1]?.split('.')[0]}</p>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center text-white text-[9px] font-extrabold shrink-0">
                        {log.user.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-semibold text-[rgb(var(--c-text))] whitespace-nowrap">{log.user}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <Badge color={ACTION_COLORS[log.action] || 'gray'} size="xs">
                      {ACTION_ICONS[log.action]} {log.action}
                    </Badge>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-[rgb(var(--c-muted))]">{MODULE_ICONS[log.module]} {log.module?.replace('_', ' ')}</span>
                  </td>
                  <td className="px-3 py-3 text-[rgb(var(--c-text))] max-w-64">
                    <p className="truncate">{log.description}</p>
                  </td>
                  <td className="px-3 py-3">
                    <Badge color={SEVERITY_COLORS[log.severity] || 'gray'} dot size="xs">{log.severity}</Badge>
                  </td>
                  <td className="px-3 py-3 font-mono text-[rgb(var(--c-muted))]">{log.ip}</td>
                  <td className="px-3 py-3" onClick={e => e.stopPropagation()}>
                    <button onClick={() => { setSelected(log); setDetailOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-8 text-center">
              <EmptyState icon="🔍" title="No events found" message="Try adjusting your filters." />
            </div>
          )}
          <div className="px-4 border-t border-[rgb(var(--c-border))]">
            <Pagination page={page} pages={Math.ceil(filtered.length / PER_PAGE)} total={filtered.length} limit={PER_PAGE} onChange={setPage} />
          </div>
        </div>
      </>)}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Daily Activity (Last 30 Days)">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={activityByDay}>
                  <defs>
                    <linearGradient id="gAudit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 8, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} interval={4} />
                  <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CT />} />
                  <Area type="monotone" dataKey="count" name="Events" stroke="#22c55e" fill="url(#gAudit)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Actions by Type">
              <div className="flex items-center gap-4">
                <PieChart width={110} height={110}>
                  <Pie data={actionBreakdown} cx={50} cy={50} innerRadius={30} outerRadius={50} dataKey="count" nameKey="action" strokeWidth={0} paddingAngle={2}>
                    {actionBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1">
                  {actionBreakdown.slice(0, 6).map((a, i) => (
                    <div key={a.action} className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="flex-1 capitalize">{a.action}</span>
                      <span className="font-extrabold text-[rgb(var(--c-text))]">{a.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>

            <DataCard title="Activity by Module">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={moduleBreakdown} layout="vertical" barSize={12}>
                  <XAxis type="number" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="module" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} width={80} tickFormatter={v => v.replace('_', ' ')} />
                  <Tooltip content={<CT />} />
                  <Bar dataKey="count" name="Events" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Top Active Users">
              <div className="space-y-3">
                {userActivity.slice(0, 6).map((u, i) => (
                  <div key={u.user} className="flex items-center gap-3">
                    <div className="w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center text-white text-[10px] font-extrabold shrink-0">
                      {u.user.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-bold text-[rgb(var(--c-text))]">{u.user}</span>
                        <span className="font-extrabold text-blue-600">{u.count}</span>
                      </div>
                      <ProgressBar value={u.count} max={Math.max(...userActivity.map(x => x.count), 1)} height="h-1.5" color="blue" />
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* HEATMAP */}
      {tab === 'heatmap' && (
        <div className="space-y-5">
          <DataCard title="Activity Heatmap — Hour of Day vs Day of Week">
            <div className="overflow-x-auto">
              <div className="min-w-[600px]">
                <div className="flex items-center gap-1 mb-2">
                  <div className="w-10" />
                  {Array.from({ length: 24 }, (_, h) => (
                    <div key={h} className="w-6 text-center text-[9px] text-[rgb(var(--c-muted))]">{h}</div>
                  ))}
                </div>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, dayIdx) => (
                  <div key={day} className="flex items-center gap-1 mb-1">
                    <div className="w-10 text-[9px] font-bold text-[rgb(var(--c-muted))] text-right pr-1">{day}</div>
                    {heatmapData[dayIdx]?.map((count, hourIdx) => {
                      const maxCount = Math.max(...heatmapData.flat(), 1);
                      const intensity = count / maxCount;
                      const bg = count === 0 ? 'bg-[rgb(var(--c-border))]'
                        : intensity > 0.75 ? 'bg-green-700'
                        : intensity > 0.5 ? 'bg-green-500'
                        : intensity > 0.25 ? 'bg-green-300'
                        : 'bg-green-100 dark:bg-green-900/30';
                      return (
                        <div key={hourIdx} title={`${day} ${hourIdx}:00 — ${count} events`}
                          className={`w-6 h-6 rounded-sm ${bg} transition-all hover:ring-2 hover:ring-green-400 cursor-pointer`} />
                      );
                    })}
                  </div>
                ))}
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-[9px] text-[rgb(var(--c-muted))]">Less</span>
                  {['bg-[rgb(var(--c-border))]', 'bg-green-100', 'bg-green-300', 'bg-green-500', 'bg-green-700'].map((bg, i) => (
                    <div key={i} className={`w-4 h-4 rounded-sm ${bg}`} />
                  ))}
                  <span className="text-[9px] text-[rgb(var(--c-muted))]">More</span>
                </div>
              </div>
            </div>
          </DataCard>

          <DataCard title="Peak Activity Hours">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={Array.from({ length: 24 }, (_, h) => ({ hour: `${String(h).padStart(2, '0')}:00`, count: heatmapData.reduce((s, day) => s + (day[h] || 0), 0) }))} barSize={18}>
                <XAxis dataKey="hour" tick={{ fontSize: 8, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} interval={2} />
                <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CT />} />
                <Bar dataKey="count" name="Events" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {/* SECURITY EVENTS */}
      {tab === 'security' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Failed Logins" value={logs.filter(l => l.action === 'login' && l.severity === 'high').length} color="red" />
            <StatCard label="Data Exports" value={logs.filter(l => l.action === 'export').length} color="amber" />
            <StatCard label="Bulk Deletes" value={logs.filter(l => l.action === 'delete' && l.severity !== 'low').length} color="red" />
            <StatCard label="Config Changes" value={logs.filter(l => l.module === 'settings').length} color="purple" />
          </div>
          <DataCard title="Critical & High Severity Events">
            <div className="space-y-2">
              {logs.filter(l => l.severity === 'critical' || l.severity === 'high').map(log => (
                <div key={log._id} className={`flex items-start gap-3 p-3.5 rounded-xl border ${log.severity === 'critical' ? 'border-red-200 bg-red-50 dark:bg-red-900/10' : 'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                  <span className="text-xl shrink-0">{log.severity === 'critical' ? '🚨' : '⚠️'}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-extrabold text-[rgb(var(--c-text))]">{log.description}</p>
                      <Badge color={SEVERITY_COLORS[log.severity]} size="xs">{log.severity}</Badge>
                    </div>
                    <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))]">
                      <span>👤 {log.user}</span>
                      <span>⚙️ {log.module?.replace('_', ' ')}</span>
                      <span>🕐 {log.timestamp.split('T')[0]} {log.timestamp.split('T')[1]?.slice(0, 5)}</span>
                      <span>🌐 {log.ip}</span>
                    </div>
                  </div>
                  <button onClick={() => { setSelected(log); setDetailOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition shrink-0">
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {logs.filter(l => l.severity === 'critical' || l.severity === 'high').length === 0 && (
                <div className="text-center py-8">
                  <p className="text-3xl">✅</p>
                  <p className="text-sm font-bold text-green-600 mt-2">No critical security events</p>
                  <p className="text-xs text-[rgb(var(--c-muted))] mt-1">All clear — no anomalies detected</p>
                </div>
              )}
            </div>
          </DataCard>
          <DataCard title="Recent Login History">
            <div className="space-y-2">
              {logs.filter(l => l.action === 'login' || l.action === 'logout').slice(0, 10).map(log => (
                <div key={log._id} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                  <span className="text-xl">{log.action === 'login' ? '🔐' : '🚪'}</span>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[rgb(var(--c-text))]">{log.user} — {log.action}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{log.timestamp.replace('T', ' ').slice(0, 16)} · {log.ip} · {log.userAgent || 'Chrome/Mac'}</p>
                  </div>
                  <Badge color={log.action === 'login' ? 'green' : 'gray'} size="xs">{log.action}</Badge>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* COMPLIANCE AUDIT */}
      {tab === 'compliance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Audit Score','94/100','green'],['Controls Passed','47/50','green'],['High Risk Items','2','red'],['Last Full Audit','30 days ago','blue']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="Compliance Control Framework">
            <div className="space-y-3">
              {[
                {control:'Data Access Control',status:'pass',detail:'Role-based access enforced for all 12 users. No unauthorized access in 90 days.',risk:'low'},
                {control:'Audit Trail Completeness',status:'pass',detail:'100% of data mutations logged with user, timestamp and IP.',risk:'low'},
                {control:'Data Retention Policy',status:'pass',detail:'7-year retention configured. Auto-archiving active for records >3 years.',risk:'low'},
                {control:'Password Policy Enforcement',status:'fail',detail:'3 users have not changed passwords in >180 days. Action required.',risk:'high'},
                {control:'Session Timeout Controls',status:'pass',detail:'30-minute session timeout active across all login sessions.',risk:'low'},
                {control:'Two-Factor Authentication',status:'warning',detail:'Only 8 of 12 users have 2FA enabled. Recommend enforcing for all.',risk:'medium'},
                {control:'Backup and Recovery',status:'pass',detail:'Daily automated backups to encrypted S3 storage. Last tested 14 days ago.',risk:'low'},
                {control:'GDPR / Data Privacy',status:'pass',detail:'No personal data exported outside region in audit period.',risk:'low'},
              ].map(c=>(
                <div key={c.control} className={`flex items-start gap-3 p-3.5 rounded-xl border ${c.status==='pass'?'border-green-200 bg-green-50 dark:bg-green-900/10':c.status==='fail'?'border-red-200 bg-red-50 dark:bg-red-900/10':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                  <span className="text-lg shrink-0">{c.status==='pass'?'✅':c.status==='fail'?'❌':'⚠️'}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-extrabold text-xs text-[rgb(var(--c-text))]">{c.control}</p>
                      <Badge color={c.risk==='low'?'green':c.risk==='medium'?'amber':'red'} size="xs">{c.risk} risk</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{c.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* DATA INTEGRITY */}
      {tab === 'integrity' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Records','24,847','blue'],['Integrity Checks','100%','green'],['Anomalies','3','amber'],['Last Scan','2h ago','teal']].map(([l,v,c])=><StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Database Integrity Summary">
              <div className="space-y-3">
                {[
                  {module:'Fields',records:24,issues:0,lastCheck:'2h ago',status:'pass'},
                  {module:'Transactions',records:847,issues:0,lastCheck:'2h ago',status:'pass'},
                  {module:'Inventory',records:156,issues:1,lastCheck:'2h ago',status:'warning'},
                  {module:'Harvest Plans',records:82,issues:0,lastCheck:'2h ago',status:'pass'},
                  {module:'Pest Incidents',records:43,issues:0,lastCheck:'2h ago',status:'pass'},
                  {module:'Compliance Certs',records:18,issues:2,lastCheck:'2h ago',status:'warning'},
                  {module:'Sensor Readings',records:15420,issues:0,lastCheck:'2h ago',status:'pass'},
                  {module:'Users',records:12,issues:0,lastCheck:'2h ago',status:'pass'},
                ].map(m=>(
                  <div key={m.module} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <span className="text-base">{m.status==='pass'?'✅':'⚠️'}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-extrabold text-[rgb(var(--c-text))]">{m.module}</span>
                        <span className="text-[rgb(var(--c-muted))]">{m.records.toLocaleString()} records</span>
                      </div>
                      {m.issues>0&&<p className="text-[10px] text-amber-600 font-bold">{m.issues} integrity issue{m.issues>1?'s':''} detected</p>}
                    </div>
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">{m.lastCheck}</span>
                  </div>
                ))}
              </div>
              <Button className="mt-4" size="sm" onClick={()=>toast.success('Full integrity scan started!')} icon={<Database className="w-4 h-4"/>}>Run Full Scan</Button>
            </DataCard>
            <DataCard title="Detected Anomalies">
              <div className="space-y-3">
                {[
                  {id:'ANO-001',type:'Duplicate Reference',module:'Inventory',detail:'SKU SEED-TOM-01 appears in 2 records with identical batch numbers',severity:'medium',status:'open'},
                  {id:'ANO-002',type:'Orphaned Record',module:'Compliance',detail:'Certificate cert-8821 references deleted field Field-D (no longer exists)',severity:'low',status:'open'},
                  {id:'ANO-003',type:'Data Gap',module:'Compliance',detail:'Compliance cert NAFDAC-001 missing renewal cost value',severity:'low',status:'resolved'},
                ].map(a=>(
                  <div key={a.id} className={`p-3.5 rounded-xl border ${a.status==='resolved'?'border-green-200 bg-green-50/50 dark:bg-green-900/10 opacity-70':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] text-[rgb(var(--c-muted))]">{a.id}</span>
                        <Badge color={a.severity==='medium'?'amber':'gray'} size="xs">{a.severity}</Badge>
                        <Badge color={a.status==='resolved'?'green':'blue'} size="xs">{a.status}</Badge>
                      </div>
                      <span className="text-[10px] font-bold text-[rgb(var(--c-muted))]">{a.module}</span>
                    </div>
                    <p className="font-extrabold text-xs text-[rgb(var(--c-text))]">{a.type}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{a.detail}</p>
                    {a.status==='open'&&<button onClick={()=>toast.success('Anomaly resolved!')} className="mt-2 text-[10px] font-bold text-green-600 hover:underline">Mark Resolved →</button>}
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* ESG AUDIT TAB */}
      {tab === 'esg' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['ESG Score','78/100','green'],['Environmental','82','green'],['Social','74','amber'],['Governance','78','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌍 ESG Pillar Assessment">
              <div className="space-y-4">
                {[
                  { pillar:'Environmental', icon:'🌿', items:[
                    ['Carbon Footprint Tracking','Implemented',85,'green'],
                    ['Water Usage Monitoring','Active',90,'green'],
                    ['Pesticide Use Reduction','-18% YoY',72,'amber'],
                    ['Biodiversity Practices','Partial',60,'amber'],
                  ]},
                  { pillar:'Social', icon:'👥', items:[
                    ['Worker Fair Wages','Above minimum',88,'green'],
                    ['Health & Safety Training','Annual certified',82,'green'],
                    ['Community Engagement','Quarterly',65,'amber'],
                    ['Gender Equity in Hiring','41% female',74,'amber'],
                  ]},
                  { pillar:'Governance', icon:'📋', items:[
                    ['Financial Transparency','Audited annually',90,'green'],
                    ['Anti-Corruption Policy','Written & signed',85,'green'],
                    ['Data Privacy Compliance','NDPR Compliant',78,'blue'],
                    ['Board Oversight','Owner-managed',70,'amber'],
                  ]},
                ].map(p => (
                  <div key={p.pillar} className="p-4 bg-[rgb(var(--c-bg))] rounded-xl">
                    <p className="font-extrabold text-xs mb-3">{p.icon} {p.pillar}</p>
                    <div className="space-y-2">
                      {p.items.map(([metric,value,score,color]) => (
                        <div key={metric}>
                          <div className="flex justify-between text-[10px] mb-1">
                            <span className="text-[rgb(var(--c-muted))]">{metric}</span>
                            <div className="flex items-center gap-2"><span className={`text-${color}-600 font-bold`}>{value}</span><span className="font-extrabold">{score}</span></div>
                          </div>
                          <ProgressBar value={score} max={100} color={color} height="h-1.5"/>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 ESG Trend & Benchmarking">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[
                  {period:'Q1 2023',score:71},{period:'Q2 2023',score:74},{period:'Q3 2023',score:76},{period:'Q4 2023',score:78},
                ]}>
                  <XAxis dataKey="period" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[60,100]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip/>
                  <Bar dataKey="score" name="ESG Score" fill="#22c55e" radius={[4,4,0,0]} barSize={24}/>
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-200">
                <p className="text-xs font-extrabold text-blue-700 mb-2">📋 ESG Improvement Actions</p>
                <div className="space-y-1 text-[10px] text-blue-700">
                  <p>• Enrol in UNDP Nature-Based Solutions programme (+5 pts)</p>
                  <p>• Hire female farm manager to improve gender equity (+4 pts)</p>
                  <p>• Publish annual sustainability report to stakeholders (+3 pts)</p>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* BLOCKCHAIN AUDIT TAB */}
      {tab === 'blockchain_audit' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⛓ Immutable Audit Trail" message="All batch transactions are hashed and recorded on Ethereum. This provides a tamper-proof record of all farm-to-fork supply chain events." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['On-Chain Events','24','purple'],['Verified Hashes','24','green'],['Total Gas Used','0.048 ETH','blue'],['Last Block','19,284,102','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="⛓ Blockchain Transaction Audit Log">
            <div className="space-y-3">
              {[
                { event:'Batch BATCH-L8K2M-A1B2C3 — Rice Harvested', hash:'0x7f3a...e42b', block:19284099, gas:'0.012 ETH', time:'2023-10-05 08:14', status:'confirmed' },
                { event:'Batch BATCH-L8K2M-A1B2C3 — Processed & Graded', hash:'0x2e9d...a71c', block:19284100, gas:'0.011 ETH', time:'2023-10-07 14:02', status:'confirmed' },
                { event:'Batch BATCH-M9N3P-D4E5F6 — Tomato Harvested', hash:'0x4c2d...91af', block:19284101, gas:'0.012 ETH', time:'2023-10-08 07:30', status:'confirmed' },
                { event:'Batch BATCH-L8K2M-A1B2C3 — Sold to Shoprite Nigeria', hash:'0x8b1f...d34e', block:19284102, gas:'0.013 ETH', time:'2023-10-12 11:45', status:'confirmed' },
                { event:'Batch BATCH-Q1R5S-G7H8I9 — Maize Stored (pending)', hash:'Pending submission', block:'—', gas:'—', time:'Awaiting', status:'pending' },
              ].map((tx, i) => (
                <div key={i} className={`p-4 rounded-2xl border font-mono ${tx.status==='confirmed'?'border-purple-200 bg-purple-50/30 dark:bg-purple-900/10':'border-dashed border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-sans font-extrabold text-xs text-[rgb(var(--c-text))]">{tx.event}</p>
                    <Badge color={tx.status==='confirmed'?'purple':'gray'} dot size="xs">{tx.status}</Badge>
                  </div>
                  {tx.status==='confirmed' && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[9px] text-purple-700">
                      <div><p className="text-[rgb(var(--c-muted))]">TX Hash</p><p className="font-bold">{tx.hash}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Block</p><p className="font-bold">{tx.block}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Gas</p><p className="font-bold">{tx.gas}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Time</p><p className="font-bold text-[rgb(var(--c-text))]">{tx.time}</p></div>
                    </div>
                  )}
                  {tx.status==='confirmed' && <button onClick={() => toast.success('Opening Etherscan...')} className="mt-2 text-[9px] text-purple-600 font-bold hover:underline">View on Etherscan →</button>}
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title="Event Detail" subtitle={`ID: ${selected?._id}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={ACTION_COLORS[selected.action] || 'gray'} size="sm">{ACTION_ICONS[selected.action]} {selected.action}</Badge>
              <Badge color={SEVERITY_COLORS[selected.severity] || 'gray'} dot size="sm">{selected.severity}</Badge>
              <Badge color="blue" size="sm">{MODULE_ICONS[selected.module]} {selected.module?.replace('_', ' ')}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ['User', selected.user],
                ['Timestamp', selected.timestamp?.replace('T', ' ').slice(0, 19)],
                ['Module', selected.module?.replace('_', ' ')],
                ['Action', selected.action],
                ['IP Address', selected.ip],
                ['User Agent', selected.userAgent || 'Chrome/MacOS'],
                ['Session ID', selected.sessionId || 'sess-' + selected._id?.slice(-8)],
                ['Record ID', selected.recordId || 'N/A'],
              ].map(([l, v]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p>
                  <p className="text-sm font-semibold text-[rgb(var(--c-text))] break-all">{v}</p>
                </div>
              ))}
            </div>
            <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
              <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-1">Description</p>
              <p className="text-sm text-[rgb(var(--c-text))]">{selected.description}</p>
            </div>
            {selected.metadata && (
              <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-1">Metadata</p>
                <pre className="text-xs text-[rgb(var(--c-text))] font-mono whitespace-pre-wrap">{JSON.stringify(selected.metadata, null, 2)}</pre>
              </div>
            )}
          </div>
        )}
      </Modal>
      {tab === 'data_governance' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏛️ Data Governance Framework" message="Manage data ownership, access rights, retention policies, and data quality standards across all farm information systems." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Data Assets Catalogued','38 datasets','green'],['Data Quality Score','84/100','teal'],['Retention Policies','12 active','blue'],['Privacy Compliance','NDPR ready','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 Farm Data Asset Inventory">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Dataset','Category','Volume','Owner','Access','Retention','Backup','Quality'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[8px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { ds:'Field sensor readings', cat:'IoT Data', vol:'8.4M records/yr', owner:'Operations', access:'Internal', ret:'7 years', backup:'Daily cloud', qual:96 },
                    { ds:'Financial transactions', cat:'Finance', vol:'2,840 records/yr', owner:'Finance', access:'Restricted', ret:'10 years', backup:'Daily + offsite', qual:98 },
                    { ds:'Employee records', cat:'HR', vol:'24 employees', owner:'HR/Admin', access:'Restricted', ret:'5yr post-exit', backup:'Weekly', qual:88 },
                    { ds:'Crop activity logs', cat:'Agronomy', vol:'12,400 events/yr', owner:'Agronomy', access:'Internal', ret:'7 years', backup:'Daily cloud', qual:92 },
                    { ds:'Customer/buyer data', cat:'Sales', vol:'284 contacts', owner:'Admin', access:'Internal', ret:'7 years', backup:'Weekly', qual:84 },
                    { ds:'Drone imagery (raw)', cat:'GIS', vol:'480 GB/season', owner:'Operations', access:'Internal', ret:'5 years', backup:'Monthly archive', qual:100 },
                    { ds:'Lab test results', cat:'Agronomy', vol:'240 results/yr', owner:'Agronomy', access:'Internal + Regulators', ret:'7 years', backup:'Daily cloud', qual:98 },
                    { ds:'Carbon MRV data', cat:'Sustainability', vol:'4 reports/yr', owner:'Farm Manager', access:'External (Verra)', ret:'10 years', backup:'Daily + external', qual:100 },
                  ].map(r => (
                    <tr key={r.ds} className="hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-2 py-2.5 font-bold">{r.ds}</td>
                      <td className="px-2 py-2.5 text-[9px]"><Badge color="blue" size="xs">{r.cat}</Badge></td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.vol}</td>
                      <td className="px-2 py-2.5">{r.owner}</td>
                      <td className="px-2 py-2.5"><Badge color={r.access === 'Restricted' ? 'red' : r.access.includes('External') ? 'amber' : 'green'} size="xs">{r.access}</Badge></td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.ret}</td>
                      <td className="px-2 py-2.5 text-[9px]">{r.backup}</td>
                      <td className="px-2 py-2.5"><span className={r.qual >= 95 ? 'text-green-600 font-bold' : r.qual >= 85 ? 'text-blue-500 font-bold' : 'text-amber-500 font-bold'}>{r.qual}%</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'compliance_audit' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="✅ Compliance Audit Trail" message="Immutable record of all compliance actions, attestations, and regulatory submissions with timestamps and user signatures." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Compliance Events (YTD)','248','green'],['Regulators Engaged','5','teal'],['Submissions Made','18','blue'],['Overdue Actions','1','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Compliance Event Log">
            <div className="space-y-2">
              {[
                { event:'GlobalG.A.P. IFA v6 Annual Audit', date:'Jul 14, 2023', action:'Passed — Score 88/100. Certificate #GGN-4049816000044', regulator:'SGS Nigeria', user:'Farm Manager', type:'certification', status:'done' },
                { event:'NAFDAC Farm Registration Renewal', date:'Mar 28, 2023', action:'Certificate renewed. Valid until Mar 2025. Ref NAFDAC/FR/2023/0842', regulator:'NAFDAC', user:'Admin', type:'license', status:'done' },
                { event:'FIRS VAT Return — Q2 2023', date:'Jul 21, 2023', action:'VAT return submitted online. ₦84,200 paid. Receipt #FIRS-0284420', regulator:'FIRS Nigeria', user:'Accountant', type:'tax', status:'done' },
                { event:'Pesticide Application Record — NAFDAC compliance', date:'Oct 13, 2023', action:'Monthly spray records signed and filed. 2 applications recorded.', regulator:'NAFDAC', user:'Chukwudi A.', type:'record', status:'done' },
                { event:'NSITF Registration (overdue)', date:'Due: Oct 15', action:'Application not yet submitted. Registration with NSITF required.', regulator:'NSITF', user:'—', type:'license', status:'overdue' },
                { event:'FIRS PAYE Monthly Return — Sep 2023', date:'Oct 20, 2023', action:'Payroll submitted. ₦48,200 PAYE remitted.', regulator:'FIRS Nigeria', user:'Accountant', type:'tax', status:'pending' },
              ].map((e, i) => (
                <div key={i} className={`flex items-start gap-3 p-3.5 rounded-xl border ${e.status === 'overdue' ? 'border-red-200 bg-red-50/10' : e.status === 'pending' ? 'border-amber-100' : 'border-[rgb(var(--c-border))]'}`}>
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${e.status === 'done' ? 'bg-green-500' : e.status === 'overdue' ? 'bg-red-500 animate-pulse' : 'bg-amber-400 animate-pulse'}`}/>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className="font-extrabold text-xs">{e.event}</p>
                      <Badge color={e.type === 'certification' ? 'green' : e.type === 'license' ? 'blue' : e.type === 'tax' ? 'amber' : 'gray'} size="xs">{e.type}</Badge>
                      <Badge color={e.status === 'done' ? 'green' : e.status === 'overdue' ? 'red' : 'amber'} size="xs">{e.status}</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{e.action}</p>
                    <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                      <span>📅 {e.date}</span><span>👤 {e.user}</span><span>🏛 {e.regulator}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}


    </div>
  );
}

// Mock data
const users = ['James Mason', 'Sarah Johnson', 'Ngozi Adeyemi', 'Emeka Eze', 'Admin'];
const generateLogs = () => {
  const events = [
    { action: 'create', module: 'field', description: 'Created new field "Field N" (3.2 ha, loam soil)', severity: 'low' },
    { action: 'update', module: 'financial', description: 'Updated transaction #TXN-2890 — amount changed from $1,200 to $1,450', severity: 'medium' },
    { action: 'delete', module: 'inventory', description: 'Deleted inventory item "Mancozeb 80WP 25kg" from stock', severity: 'medium' },
    { action: 'login', module: 'user', description: 'Successful login from Lagos, Nigeria', severity: 'low' },
    { action: 'export', module: 'financial', description: 'Exported financial report Q3 2023 as PDF (248KB)', severity: 'medium' },
    { action: 'create', module: 'task', description: 'Created task: "Apply NPK fertilizer to Field M" — priority: high', severity: 'low' },
    { action: 'update', module: 'settings', description: 'Changed notification settings — SMS alerts enabled for all critical events', severity: 'high' },
    { action: 'delete', module: 'user', description: 'Removed team member "Peter Obi" from farm account', severity: 'high' },
    { action: 'create', module: 'livestock', description: 'Added new cattle TAG-0024 (Ndama breed, 180kg)', severity: 'low' },
    { action: 'update', module: 'compliance', description: 'Updated pesticide applicator license — status changed to valid', severity: 'medium' },
    { action: 'approve', module: 'supply_chain', description: 'Approved purchase order PO-00023 ($45,000) from Yara Nigeria', severity: 'high' },
    { action: 'login', module: 'user', description: 'Failed login attempt — incorrect password (3rd attempt)', severity: 'high' },
    { action: 'create', module: 'pest', description: 'Reported pest alert: Aphids on Field X — severity: medium', severity: 'medium' },
    { action: 'update', module: 'equipment', description: 'Logged service record for John Deere Tractor — oil change completed', severity: 'low' },
    { action: 'export', module: 'harvest', description: 'Exported harvest report for Season 2023 as Excel', severity: 'low' },
    { action: 'create', module: 'crop_calendar', description: 'Added planting event for Field K — Chilli pepper, Oct 15', severity: 'low' },
    { action: 'update', module: 'water', description: 'Updated irrigation schedule for Field Z — drip system 6h/day', severity: 'low' },
    { action: 'reject', module: 'supply_chain', description: 'Rejected purchase order PO-00025 — price too high', severity: 'medium' },
    { action: 'logout', module: 'user', description: 'User logged out after 45min session', severity: 'low' },
    { action: 'create', module: 'financial', description: 'Recorded income: Rice sales $8,400 — Buyer: Lagos Grain Exchange', severity: 'low' },
  ];
  return Array.from({ length: 120 }, (_, i) => {
    const e = events[i % events.length];
    const daysAgo = Math.floor(i / 4);
    const d = new Date(Date.now() - daysAgo * 86400000 - (i % 4) * 3600000);
    return {
      _id: `log${String(i + 1).padStart(4, '0')}`,
      user: users[i % users.length],
      ...e,
      timestamp: d.toISOString(),
      ip: `192.168.${Math.floor(i / 10) % 255}.${(i * 7 + 10) % 255}`,
      userAgent: ['Chrome/Mac', 'Firefox/Win', 'Safari/iPhone', 'Chrome/Android'][i % 4],
      sessionId: `sess-${Math.random().toString(36).slice(2, 10)}`,
      recordId: `rec-${Math.random().toString(36).slice(2, 8)}`,
      metadata: i % 3 === 0 ? { prevValue: 'old_data', newValue: 'new_data', fieldId: `field_${i % 6}` } : null,
    };
  });
};
const mockLogs = generateLogs();
