import { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, UserCheck, UserX, Mail, Shield, Eye, Activity, Key, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal, ConfirmDialog, Button, Badge, Table, PageHeader, FormField, Input, Select, Textarea, Pagination, StatCard, SearchInput, Tabs, AlertBanner, ProgressBar, Toggle , DataTable } from '../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ROLE_OPTIONS = ['viewer','surveyor','manager','admin'];
const STATUS_OPTIONS = ['active','inactive','suspended','pending'];
const ROLE_COLOR = { viewer:'gray', surveyor:'blue', manager:'green', admin:'red' };
const STATUS_COLOR = { active:'green', inactive:'gray', suspended:'red', pending:'amber' };
const DEPT_OPTIONS = ['Farm Operations','Management','Finance','IT','Administration','Research','HR'];
const PERMISSIONS = {
  viewer: ['View Dashboard','View Reports'],
  surveyor: ['View Dashboard','Log Field Data','Log Harvest','Log Water Usage','Report Pests','View Reports'],
  manager: ['View Dashboard','Full Field CRUD','Full Harvest CRUD','Full Task CRUD','Full Water CRUD','Full Pest CRUD','View Financial','Invite Users','View Audit'],
  admin: ['ALL PERMISSIONS','User Management','Financial CRUD','Budget Management','System Settings','Audit Admin'],
};
const DEFAULT_INVITE = { name:'', email:'', role:'surveyor', department:'', phone:'', password:'Agrifuture@2024', sendWelcomeEmail:true, notes:'' };
const DEFAULT_EDIT = { role:'surveyor', status:'active', department:'', phone:'', notes:'' };

export default function UserManagementPage() {
  const { user: currentUser, isManager } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(mockUsers);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState('list');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [permOpen, setPermOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [inviteForm, setInviteForm] = useState(DEFAULT_INVITE);
  const [editForm, setEditForm] = useState(DEFAULT_EDIT);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const setIF = (k, v) => setInviteForm(p => ({ ...p, [k]: v }));
  const setEF = (k, v) => setEditForm(p => ({ ...p, [k]: v }));

  const filtered = useMemo(() => users.filter(u => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase()) && !u.department?.toLowerCase().includes(search.toLowerCase())) return false;
    if (roleFilter && u.role !== roleFilter) return false;
    if (statusFilter && u.status !== statusFilter) return false;
    return true;
  }), [users, search, roleFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: users.length, active: users.filter(u => u.status === 'active').length,
    admins: users.filter(u => u.role === 'admin').length, pending: users.filter(u => u.status === 'pending').length,
  }), [users]);

  const byRole = ROLE_OPTIONS.map((r, i) => ({ role: r, count: users.filter(u => u.role === r).length, color: ['#9ca3af','#3b82f6','#22c55e','#ef4444'][i] })).filter(r => r.count > 0);
  const byDept = DEPT_OPTIONS.map((d, i) => ({ dept: d, count: users.filter(u => u.department === d).length, color: ['#f97316','#3b82f6','#22c55e','#a78bfa','#f59e0b','#06b6d4','#ec4899'][i] })).filter(d => d.count > 0);

  const handleInvite = async () => {
    if (!inviteForm.name || !inviteForm.email) return toast.error('Name and email required.');
    if (!inviteForm.email.includes('@')) return toast.error('Invalid email address.');
    if (users.find(u => u.email === inviteForm.email)) return toast.error('User with this email already exists.');
    setSaving(true);
    try {
      const nu = { ...inviteForm, _id: String(Date.now()), status: 'pending', createdAt: new Date().toISOString(), loginCount: 0, lastLogin: null };
      setUsers(p => [nu, ...p]);
      setInviteOpen(false); setInviteForm(DEFAULT_INVITE);
      toast.success(`${inviteForm.name} invited!${inviteForm.sendWelcomeEmail ? ' Welcome email sent.' : ''}`);
    } finally { setSaving(false); }
  };

  const handleEditUser = async () => {
    setSaving(true);
    try {
      setUsers(p => p.map(u => u._id === selected._id ? { ...u, ...editForm } : u));
      setEditOpen(false); setDetailOpen(false);
      toast.success('User updated.');
    } finally { setSaving(false); }
  };

  const handleToggleStatus = (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    setUsers(p => p.map(u => u._id === userId ? { ...u, status: newStatus } : u));
    toast.success(`User ${newStatus === 'active' ? 'activated' : 'suspended'}.`);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setUsers(p => p.filter(u => u._id !== selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('User removed.');
    } finally { setDeleting(false); }
  };

  const handleExport = () => {
    const csv = ['Name,Email,Role,Department,Status,Joined,Last Login,Logins'].concat(
      filtered.map(u => `"${u.name}","${u.email}","${u.role}","${u.department || ''}","${u.status}","${u.createdAt?.slice(0,10)||''}","${u.lastLogin?.slice(0,10)||''}","${u.loginCount||0}"`)
    ).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'users.csv'; a.click();
    toast.success('Users exported!');
  };

  const columns = [
    { key: 'name', label: 'User', render: (v, row) => (
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-extrabold shrink-0 shadow-sm ${row._id === currentUser?.id ? 'bg-gradient-to-br from-orange-400 to-orange-600' : 'bg-gradient-to-br from-green-400 to-green-600'}`}>
          {v.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <p className="font-semibold text-sm text-[rgb(var(--c-text))]">{v}</p>
            {row._id === currentUser?.id && <Badge color="blue" size="xs">You</Badge>}
          </div>
          <p className="text-xs text-[rgb(var(--c-muted))]">{row.email}</p>
          {row.department && <p className="text-[10px] text-[rgb(var(--c-muted))]">{row.department}</p>}
        </div>
      </div>
    )},
    { key: 'role', label: 'Role', render: v => (
      <div className="flex items-center gap-1.5">
        <Shield className="w-3 h-3 text-[rgb(var(--c-muted))]" />
        <Badge color={ROLE_COLOR[v]}>{v}</Badge>
      </div>
    )},
    { key: 'status', label: 'Status', render: v => <Badge color={STATUS_COLOR[v]} dot>{v}</Badge> },
    { key: 'loginCount', label: 'Activity', render: (v, row) => (
      <div>
        <p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v || 0} logins</p>
        {row.lastLogin && <p className="text-[10px] text-[rgb(var(--c-muted))]">Last: {new Date(row.lastLogin).toLocaleDateString()}</p>}
      </div>
    )},
    { key: 'createdAt', label: 'Joined', render: v => <span className="text-xs text-[rgb(var(--c-muted))]">{v ? new Date(v).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</span> },
    { key: '_id', label: '', render: (_, row) => row._id === currentUser?.id ? null : (
      <div className="flex gap-1 justify-end">
        <button onClick={e => { e.stopPropagation(); setSelected(row); setDetailOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5" /></button>
        <button onClick={e => { e.stopPropagation(); setSelected(row); setEditForm({ role: row.role, status: row.status, department: row.department || '', phone: row.phone || '', notes: row.notes || '' }); setEditOpen(true); }}
          className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Edit className="w-3.5 h-3.5" /></button>
        <button onClick={e => { e.stopPropagation(); handleToggleStatus(row._id, row.status); }}
          className={`p-1.5 rounded-lg transition ${row.status === 'active' ? 'text-[rgb(var(--c-muted))] hover:text-amber-500 hover:bg-amber-50' : 'text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50'}`}>
          {row.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
        </button>
        {isManager && <button onClick={e => { e.stopPropagation(); setSelected(row); setDeleteOpen(true); }} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5" /></button>}
      </div>
    )},
  ];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="User Management" subtitle={`${stats.total} users · ${stats.active} active · ${stats.pending} pending`}
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={handleExport}>Export</Button>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setInviteForm(DEFAULT_INVITE); setInviteOpen(true); }}>Invite User</Button>
        </>}
      />

      {stats.pending > 0 && <div className="mb-4"><AlertBanner type="info" title={`${stats.pending} pending invitation${stats.pending > 1 ? 's' : ''}`} message="Users have been invited but haven't logged in yet." /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard label="Total Users" value={stats.total} color="blue" />
        <StatCard label="Active" value={stats.active} color="green" />
        <StatCard label="Admins" value={stats.admins} color="red" />
        <StatCard label="Pending" value={stats.pending} color="amber" />
      </div>

      <div className="mb-5">
        <Tabs tabs={[{ value: 'list', label: 'All Users' }, { value: 'analytics', label: 'Analytics' }, { value: 'roles', label: 'Roles & Permissions' }, { value: 'payroll', label: '💵 Payroll' }, { value: 'onboarding', label: '🎯 Onboarding' }]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* ANALYTICS TAB */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[rgb(var(--c-text))] mb-4">Users by Role</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byRole} barSize={40}>
                <XAxis dataKey="role" tick={{ fontSize: 11, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'rgb(var(--c-surface))', border: '1px solid rgb(var(--c-border))', borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="count" name="Users" radius={[8, 8, 0, 0]}>{byRole.map((e, i) => <Cell key={i} fill={e.color} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[rgb(var(--c-text))] mb-4">Users by Department</h3>
            <div className="space-y-3">
              {byDept.map(d => (
                <div key={d.dept}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} /><span className="font-semibold text-[rgb(var(--c-text))]">{d.dept}</span></div>
                    <span className="font-bold text-[rgb(var(--c-text))]">{d.count}</span>
                  </div>
                  <ProgressBar value={d.count} max={users.length} height="h-1.5" />
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[rgb(var(--c-text))] mb-4">Top Active Users (by logins)</h3>
            <div className="space-y-3">
              {[...users].sort((a, b) => (b.loginCount || 0) - (a.loginCount || 0)).slice(0, 5).map((u, i) => (
                <div key={u._id} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-[rgb(var(--c-muted))] w-4">{i + 1}</span>
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xs font-extrabold shrink-0">
                    {u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[rgb(var(--c-text))] truncate">{u.name}</p>
                    <ProgressBar value={u.loginCount || 0} max={Math.max(...users.map(x => x.loginCount || 0)) || 1} height="h-1" />
                  </div>
                  <span className="text-xs font-bold text-[rgb(var(--c-text))] shrink-0">{u.loginCount || 0}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[rgb(var(--c-text))] mb-4">Status Breakdown</h3>
            <div className="grid grid-cols-2 gap-3">
              {STATUS_OPTIONS.map((s, i) => {
                const count = users.filter(u => u.status === s).length;
                return (
                  <div key={s} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                    <p className="text-2xl font-extrabold text-[rgb(var(--c-text))]">{count}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))] capitalize">{s}</p>
                    <ProgressBar value={count} max={users.length || 1} height="h-1 mt-2" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ROLES & PERMISSIONS TAB */}
      {tab === 'roles' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          {ROLE_OPTIONS.map(role => (
            <div key={role} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-[rgb(var(--c-muted))]" />
                  <div>
                    <p className="font-bold text-[rgb(var(--c-text))] capitalize">{role}</p>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{users.filter(u => u.role === role).length} user{users.filter(u => u.role === role).length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <Badge color={ROLE_COLOR[role]}>{role}</Badge>
              </div>
              <div className="space-y-2">
                {PERMISSIONS[role]?.map(p => (
                  <div key={p} className="flex items-center gap-2 text-xs text-[rgb(var(--c-text))]">
                    <span className="text-green-500 font-bold">✓</span> {p}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* USER LIST TAB */}
      {tab === 'list' && (<>
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 mb-4 flex flex-wrap gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, department..." className="flex-1 min-w-48" />
          <Select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="w-32">
            <option value="">All Roles</option>
            {ROLE_OPTIONS.map(r => <option key={r}>{r}</option>)}
          </Select>
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-32">
            <option value="">All Status</option>
            {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
          </Select>
          {(search || roleFilter || statusFilter) && <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setRoleFilter(''); setStatusFilter(''); }}>Clear</Button>}
          <span className="text-xs text-[rgb(var(--c-muted))] self-center">{filtered.length} users</span>
        </div>
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-sm overflow-hidden">
          <Table columns={columns} data={filtered.slice((page - 1) * 10, page * 10)} loading={false} emptyMessage="No users found." emptyIcon="👤" onRowClick={u => { setSelected(u); setDetailOpen(true); }} />
          <div className="px-4"><Pagination page={page} pages={Math.ceil(filtered.length / 10)} total={filtered.length} limit={10} onChange={setPage} /></div>
        </div>
      </>)}

      {/* DETAIL MODAL */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.name} subtitle={selected ? `${selected.email} · ${selected.role}` : ''} size="md">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xl font-extrabold shrink-0">
                {selected.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-lg font-extrabold text-[rgb(var(--c-text))]">{selected.name}</p>
                <p className="text-sm text-[rgb(var(--c-muted))]">{selected.email}</p>
                <div className="flex items-center gap-2 mt-1"><Badge color={ROLE_COLOR[selected.role]}>{selected.role}</Badge><Badge color={STATUS_COLOR[selected.status]} dot>{selected.status}</Badge></div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Department', selected.department || '—'], ['Phone', selected.phone || '—'], ['Login Count', `${selected.loginCount || 0} times`], ['Last Login', selected.lastLogin ? new Date(selected.lastLogin).toLocaleDateString() : '—'], ['Joined', selected.createdAt ? new Date(selected.createdAt).toLocaleDateString() : '—'], ['2FA', selected.twoFactorEnabled ? 'Enabled' : 'Disabled']].map(([l, v]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-1">{l}</p>
                  <p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Permissions</p>
              <div className="flex flex-wrap gap-1.5">
                {PERMISSIONS[selected.role]?.map(p => (
                  <span key={p} className="text-[10px] bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-1 rounded-full font-semibold">{p}</span>
                ))}
              </div>
            </div>
            {selected.notes && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-xs text-[rgb(var(--c-muted))]">{selected.notes}</div>}
            {selected._id !== currentUser?.id && (
              <div className="flex flex-wrap gap-2 pt-2">
                <Button variant="secondary" icon={<Edit className="w-4 h-4" />} onClick={() => { setDetailOpen(false); setEditForm({ role: selected.role, status: selected.status, department: selected.department || '', phone: selected.phone || '', notes: selected.notes || '' }); setEditOpen(true); }}>Edit</Button>
                <Button variant="secondary" icon={<Key className="w-4 h-4" />} onClick={() => toast.success(`Password reset email sent to ${selected.email}`)}>Reset Password</Button>
                <Button variant="secondary" icon={selected.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />} onClick={() => { handleToggleStatus(selected._id, selected.status); setDetailOpen(false); }}>{selected.status === 'active' ? 'Suspend' : 'Activate'}</Button>
                {isManager && <Button variant="danger" icon={<Trash2 className="w-4 h-4" />} onClick={() => setDeleteOpen(true)}>Delete</Button>}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* INVITE MODAL */}
      <Modal isOpen={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Team Member" subtitle="Send an invitation to a new user" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Full Name" required><Input value={inviteForm.name} onChange={e => setIF('name', e.target.value)} placeholder="e.g. Amaka Obi" /></FormField>
            <FormField label="Email Address" required><Input type="email" value={inviteForm.email} onChange={e => setIF('email', e.target.value)} placeholder="amaka@farm.com" /></FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Role"><Select value={inviteForm.role} onChange={e => setIF('role', e.target.value)}>{ROLE_OPTIONS.map(r => <option key={r}>{r}</option>)}</Select></FormField>
            <FormField label="Department"><Select value={inviteForm.department} onChange={e => setIF('department', e.target.value)}><option value="">No department</option>{DEPT_OPTIONS.map(d => <option key={d}>{d}</option>)}</Select></FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Phone"><Input type="tel" value={inviteForm.phone} onChange={e => setIF('phone', e.target.value)} placeholder="+234..." /></FormField>
            <FormField label="Temporary Password"><Input type="text" value={inviteForm.password} onChange={e => setIF('password', e.target.value)} /></FormField>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
            <p className="text-xs font-bold text-blue-700 dark:text-blue-400 mb-2">Role Permissions: {inviteForm.role}</p>
            <div className="flex flex-wrap gap-1.5">
              {PERMISSIONS[inviteForm.role]?.map(p => <span key={p} className="text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full">{p}</span>)}
            </div>
          </div>
          <FormField label="Notes"><Textarea value={inviteForm.notes} onChange={e => setIF('notes', e.target.value)} rows={2} placeholder="Additional notes for this user..." /></FormField>
          <div className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
            <div><p className="text-sm font-bold text-[rgb(var(--c-text))]">Send Welcome Email</p><p className="text-xs text-[rgb(var(--c-muted))]">Sends login credentials and onboarding guide</p></div>
            <Toggle checked={inviteForm.sendWelcomeEmail} onChange={v => setIF('sendWelcomeEmail', v)} />
          </div>
          <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setInviteOpen(false)}>Cancel</Button><Button onClick={handleInvite} loading={saving} icon={<Mail className="w-4 h-4" />}>Send Invitation</Button></div>
        </div>
      </Modal>

      {/* EDIT MODAL */}
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title={`Edit User — ${selected?.name}`} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Role"><Select value={editForm.role} onChange={e => setEF('role', e.target.value)}>{ROLE_OPTIONS.map(r => <option key={r}>{r}</option>)}</Select></FormField>
            <FormField label="Status"><Select value={editForm.status} onChange={e => setEF('status', e.target.value)}>{STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}</Select></FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Department"><Select value={editForm.department} onChange={e => setEF('department', e.target.value)}><option value="">No department</option>{DEPT_OPTIONS.map(d => <option key={d}>{d}</option>)}</Select></FormField>
            <FormField label="Phone"><Input type="tel" value={editForm.phone} onChange={e => setEF('phone', e.target.value)} placeholder="+234..." /></FormField>
          </div>
          <FormField label="Notes"><Textarea value={editForm.notes} onChange={e => setEF('notes', e.target.value)} rows={2} /></FormField>
          <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button><Button onClick={handleEditUser} loading={saving} icon={<Shield className="w-4 h-4" />}>Save Changes</Button></div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Remove User" message={`Permanently remove "${selected?.name}" from the system? This cannot be undone.`} />
    </div>
  );
}

const mockUsers = [
  { _id: 'u1', name: 'James Mba', email: 'james@agrifuture.com', role: 'admin', status: 'active', department: 'Management', phone: '+234 810 001 001', loginCount: 245, lastLogin: '2023-10-15T08:00:00Z', createdAt: '2022-01-10T00:00:00Z', twoFactorEnabled: true, notes: 'Farm owner and primary admin' },
  { _id: 'u2', name: 'Amaka Obi', email: 'amaka@agrifuture.com', role: 'manager', status: 'active', department: 'Farm Operations', phone: '+234 811 002 002', loginCount: 189, lastLogin: '2023-10-14T15:30:00Z', createdAt: '2022-03-15T00:00:00Z', twoFactorEnabled: false },
  { _id: 'u3', name: 'Chidi Eze', email: 'chidi@agrifuture.com', role: 'surveyor', status: 'active', department: 'Farm Operations', phone: '+234 812 003 003', loginCount: 122, lastLogin: '2023-10-13T11:00:00Z', createdAt: '2022-06-20T00:00:00Z', twoFactorEnabled: false },
  { _id: 'u4', name: 'Ngozi Adeyemi', email: 'ngozi@agrifuture.com', role: 'surveyor', status: 'active', department: 'Research', phone: '+234 813 004 004', loginCount: 88, lastLogin: '2023-10-12T09:45:00Z', createdAt: '2022-09-01T00:00:00Z' },
  { _id: 'u5', name: 'Tunde Bakare', email: 'tunde@agrifuture.com', role: 'manager', status: 'active', department: 'Finance', phone: '+234 814 005 005', loginCount: 156, lastLogin: '2023-10-15T07:20:00Z', createdAt: '2023-01-05T00:00:00Z' },
  { _id: 'u6', name: 'Fatima Sule', email: 'fatima@agrifuture.com', role: 'viewer', status: 'active', department: 'Administration', loginCount: 34, lastLogin: '2023-10-10T14:00:00Z', createdAt: '2023-04-12T00:00:00Z' },
  { _id: 'u7', name: 'Emeka Nwosu', email: 'emeka@agrifuture.com', role: 'surveyor', status: 'suspended', department: 'Farm Operations', loginCount: 67, lastLogin: '2023-09-01T00:00:00Z', createdAt: '2022-11-20T00:00:00Z', notes: 'Suspended pending HR review' },
  { _id: 'u8', name: 'Bisi Lawal', email: 'bisi@agrifuture.com', role: 'surveyor', status: 'pending', department: 'Farm Operations', loginCount: 0, lastLogin: null, createdAt: '2023-10-14T00:00:00Z' },
];
    toast.success(`${u.name} ${newStatus === 'active' ? 'activated' : 'deactivated'}.`);
  };

  const handleResetPw = () => {
    if (!newPw || newPw.length < 8) return toast.error('Password must be at least 8 characters.');
    setResetPwOpen(false); setNewPw('');
    toast.success(`Password reset for ${selected?.name}.`);
  };

  const handleRevoke2FA = (u) => {
    setUsers(p=>p.map(x=>x._id===u._id?{...x,twoFAEnabled:false}:x));
    toast.success(`2FA revoked for ${u.name}.`);
  };

  const exportCSV = () => {
    const csv = ['Name,Email,Role,Department,Status,Tasks,Hours,Efficiency%,2FA,Hire Date'].concat(
      users.map(u=>`"${u.name}","${u.email}","${u.role}","${u.department}","${u.status}","${u.tasksThisMonth}","${u.hoursThisMonth}","${u.efficiency}","${u.twoFAEnabled}","${u.hireDate||''}"`)
    ).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='team.csv';a.click();
    toast.success('Exported!');
  };

  const UserForm = ({ onSave, label }) => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">👤 Personal Information</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Full Name" required><Input value={form.name} onChange={e=>setF('name',e.target.value)} placeholder="e.g. James Mason" autoFocus /></FormField>
          <FormField label="Email Address" required><Input type="email" value={form.email} onChange={e=>setF('email',e.target.value)} placeholder="james@farm.com" /></FormField>
          <FormField label="Phone"><Input value={form.phone} onChange={e=>setF('phone',e.target.value)} placeholder="+234 803..." /></FormField>
          <FormField label="Employee ID"><Input value={form.employeeId} onChange={e=>setF('employeeId',e.target.value)} placeholder="EMP-001" /></FormField>
          <FormField label="Hire Date"><Input type="date" value={form.hireDate} onChange={e=>setF('hireDate',e.target.value)} /></FormField>
          <FormField label="Status"><Select value={form.status} onChange={e=>setF('status',e.target.value)}><option value="active">Active</option><option value="inactive">Inactive</option><option value="on_leave">On Leave</option></Select></FormField>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🔐 Role & Access</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Role" required>
            <Select value={form.role} onChange={e=>setF('role',e.target.value)}>
              {ROLES.map(r=><option key={r} value={r}>{r.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
            </Select>
          </FormField>
          <FormField label="Department"><Select value={form.department} onChange={e=>setF('department',e.target.value)}>{DEPTS.map(d=><option key={d}>{d}</option>)}</Select></FormField>
        </div>
        <div className="mt-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))] text-xs">
          <p className="font-bold text-[rgb(var(--c-text))] mb-1">Role Permissions</p>
          <p className="text-[rgb(var(--c-muted))]">{
            {admin:'Full system access. Can manage users, settings, and all farm data.',farm_manager:'Access to all farm operations. Cannot manage billing or system settings.',agronomist:'Read/write access to fields, soil, crops, and pest reports.',field_worker:'Can log activities, update tasks, and view assigned fields.',irrigation_specialist:'Full access to water usage and irrigation scheduling.',equipment_operator:'Access to equipment records and maintenance logs.',accountant:'Full access to financial records and reports.',viewer:'Read-only access to all non-sensitive farm data.'}[form.role]||'Standard access.'
          }</p>
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-3">🌾 Farm Assignment</p>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Assigned Fields"><MultiSelect options={FIELDS} value={form.assignedFields} onChange={v=>setF('assignedFields',v)} placeholder="Select fields..." /></FormField>
          <FormField label="Skills"><MultiSelect options={SKILLS} value={form.skills} onChange={v=>setF('skills',v)} placeholder="Select skills..." /></FormField>
          <FormField label="Salary"><Input type="number" value={form.salary} onChange={e=>setF('salary',e.target.value)} min="0" prefix="$" /></FormField>
          <FormField label="Currency"><Select value={form.salaryCurrency} onChange={e=>setF('salaryCurrency',e.target.value)}>{['USD','NGN','GHS','KES','ZAR'].map(c=><option key={c}>{c}</option>)}</Select></FormField>
        </div>
      </div>
      <FormField label="Notes"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={2} maxLength={400} placeholder="Role-specific notes, access restrictions..." /></FormField>
      {label === 'Create User' && (
        <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
          <div><p className="text-sm font-bold text-blue-800 dark:text-blue-300">📧 Send Email Invitation</p><p className="text-xs text-blue-600 dark:text-blue-400">User will receive setup link to create their password</p></div>
          <Toggle checked={form.sendInvite} onChange={v=>setF('sendInvite',v)} />
        </div>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving}>{label}</Button>
      </div>
    </div>
  );

  const columns = [
    { key:'name', label:'Member', render:(v,row)=>(
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0 bg-${ROLE_COLORS[row.role]||'gray'}-600`}>{v.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}</div>
        <div>
          <p className="font-semibold text-sm text-[rgb(var(--c-text))]">{v}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{row.email}</p>
        </div>
      </div>
    )},
    { key:'role', label:'Role', render:v=><Badge color={ROLE_COLORS[v]||'gray'} size="xs">{v.replace(/_/g,' ')}</Badge> },
    { key:'department', label:'Dept', render:v=><span className="text-xs text-[rgb(var(--c-muted))]">{v}</span> },
    { key:'status', label:'Status', render:v=><Badge color={v==='active'?'green':v==='on_leave'?'amber':'gray'} dot size="xs">{v.replace('_',' ')}</Badge> },
    { key:'efficiency', label:'Efficiency', sortable:true, render:v=>(
      <div className="w-20"><ProgressBar value={v} max={100} color={v>=85?'green':v>=70?'amber':'red'} height="h-1.5"/><p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">{v}%</p></div>
    )},
    { key:'tasksThisMonth', label:'Tasks/mo', sortable:true, render:v=><span className="text-xs font-semibold text-blue-600">{v}</span> },
    { key:'hoursThisMonth', label:'Hours/mo', sortable:true, render:v=><span className="text-xs font-semibold">{v}h</span> },
    { key:'twoFAEnabled', label:'2FA', render:v=><Badge color={v?'green':'gray'} size="xs">{v?'✓ On':'Off'}</Badge> },
    { key:'lastActive', label:'Last Active', render:v=><span className="text-[10px] text-[rgb(var(--c-muted))]">{v?new Date(v).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}):'-'}</span> },
    { key:'_a', label:'', render:(_,row)=>(
      <div className="flex gap-1 justify-end">
        <button onClick={e=>{e.stopPropagation();openDetail(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();openEdit(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();toggleStatus(row)}} className={`p-1.5 rounded-lg transition ${row.status==='active'?'text-[rgb(var(--c-muted))] hover:text-amber-500 hover:bg-amber-50':'text-amber-500 hover:text-green-500 hover:bg-green-50'}`}>{row.status==='active'?<UserX className="w-3.5 h-3.5"/>:<UserCheck className="w-3.5 h-3.5"/>}</button>
        {row._id !== currentUser?._id && <button onClick={e=>{e.stopPropagation();setSelected(row);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>}
      </div>
    )},
  ];

  const CT = ({active,payload,label}) => { if (!active||!payload?.length) return null; return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 text-xs shadow-xl"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: {p.value}</p>)}</div>; };
  const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#f97316'];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Team Management" subtitle="Manage staff, roles, permissions, performance & access control"
        actions={<>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={exportCSV}>Export</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>{setForm(DEFAULT_FORM);setCreateOpen(true);}}>Add Member</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <StatCard label="Team Size" value={stats.total} color="green" />
        <StatCard label="Active" value={stats.active} color="blue" />
        <StatCard label="Admins" value={stats.admins} color="red" />
        <StatCard label="2FA Enabled" value={`${stats.twoFA}/${stats.total}`} color={stats.twoFA===stats.total?'green':'amber'} />
        <StatCard label="Avg Efficiency" value={`${stats.avgEfficiency}%`} color={stats.avgEfficiency>=85?'green':'amber'} />
        <StatCard label="Total Hours/mo" value={stats.totalHours} color="purple" />
      </div>

      <div className="mb-4">
        <Tabs tabs={[{value:'team',label:'Team Members'},{value:'performance',label:'Performance'},{value:'access',label:'Access & Security'}]} active={tab} onChange={setTab} variant="underline"/>
      </div>

      {tab === 'team' && (<>
        <FilterBar filters={[search,filterRole,filterStatus,filterDept]} onClear={()=>{setSearch('');setFilterRole('');setFilterStatus('');setFilterDept('');}} resultCount={filtered.length}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search team..." className="flex-1 min-w-44"/>
          <Select value={filterRole} onChange={e=>setFilterRole(e.target.value)} className="w-36"><option value="">All Roles</option>{ROLES.map(r=><option key={r} value={r}>{r.replace(/_/g,' ')}</option>)}</Select>
          <Select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-28"><option value="">All Status</option>{['active','inactive','on_leave'].map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}</Select>
          <Select value={filterDept} onChange={e=>setFilterDept(e.target.value)} className="w-36"><option value="">All Depts</option>{DEPTS.map(d=><option key={d}>{d}</option>)}</Select>
        </FilterBar>
        <div className="mt-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
          <Table columns={columns} data={filtered.slice((page-1)*15,page*15)} onRowClick={openDetail} emptyMessage="No team members found." emptyIcon="👤"/>
          <div className="px-4"><Pagination page={page} pages={Math.ceil(filtered.length/15)} total={filtered.length} limit={15} onChange={setPage}/></div>
        </div>
      </>)}

      {tab === 'performance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Tasks Completed This Month">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[...users].sort((a,b)=>b.tasksThisMonth-a.tasksThisMonth)} barSize={24}>
                  <XAxis dataKey="name" tickFormatter={v=>v.split(' ')[0]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CT/>}/>
                  <Bar dataKey="tasksThisMonth" name="Tasks" fill="#22c55e" radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Efficiency Scores">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[...users].sort((a,b)=>b.efficiency-a.efficiency)} barSize={24}>
                  <XAxis dataKey="name" tickFormatter={v=>v.split(' ')[0]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[0,100]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CT/>}/>
                  <Bar dataKey="efficiency" name="Efficiency %" radius={[6,6,0,0]}>
                    {[...users].sort((a,b)=>b.efficiency-a.efficiency).map((u,i)=><rect key={i} fill={u.efficiency>=85?'#22c55e':u.efficiency>=70?'#f59e0b':'#ef4444'}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
          <DataCard title="Team Performance Leaderboard">
            <div className="space-y-3">
              {[...users].sort((a,b)=>b.efficiency-a.efficiency).map((u,i)=>(
                <div key={u._id} className="flex items-center gap-4 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-white text-sm shrink-0 ${i===0?'bg-amber-400':i===1?'bg-gray-400':i===2?'bg-amber-600':'bg-[rgb(var(--c-muted))]'}`}>{i+1}</span>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0 bg-${ROLE_COLORS[u.role]||'gray'}-600`}>{u.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-sm font-bold text-[rgb(var(--c-text))]">{u.name}</p>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[rgb(var(--c-muted))]">{u.tasksThisMonth} tasks</span>
                        <span className="text-[rgb(var(--c-muted))]">{u.hoursThisMonth}h</span>
                        <span className={`font-extrabold ${u.efficiency>=85?'text-green-600':u.efficiency>=70?'text-amber-500':'text-red-500'}`}>{u.efficiency}%</span>
                      </div>
                    </div>
                    <ProgressBar value={u.efficiency} max={100} color={u.efficiency>=85?'green':u.efficiency>=70?'amber':'red'} height="h-1.5"/>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
          <DataCard title="Role Distribution">
            <div className="flex items-center gap-6">
              <PieChart width={140} height={140}>
                <Pie data={ROLES.map(r=>({name:r,value:users.filter(u=>u.role===r).length})).filter(d=>d.value>0)} cx={65} cy={65} innerRadius={38} outerRadius={60} dataKey="value" strokeWidth={0} paddingAngle={2}>
                  {ROLES.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
              </PieChart>
              <div className="flex-1 grid grid-cols-2 gap-1.5">
                {ROLES.map((r,i)=>{ const n=users.filter(u=>u.role===r).length; if(!n) return null; return (
                  <div key={r} className="flex items-center gap-1.5 text-xs"><span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:COLORS[i%COLORS.length]}}/><span className="text-[rgb(var(--c-text))] capitalize flex-1">{r.replace(/_/g,' ')}</span><span className="font-bold text-[rgb(var(--c-muted))]">{n}</span></div>
                );})}
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'access' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="Security Overview" message="Monitor 2FA status, active sessions, and access patterns across the team." />
          <DataCard title="Security Status">
            <div className="space-y-3">
              {users.map(u=>(
                <div key={u._id} className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-extrabold bg-${ROLE_COLORS[u.role]||'gray'}-600`}>{u.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                    <div>
                      <p className="text-sm font-bold text-[rgb(var(--c-text))]">{u.name}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{u.role.replace(/_/g,' ')} · Last active: {u.lastActive?new Date(u.lastActive).toLocaleDateString():'Never'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge color={u.twoFAEnabled?'green':'red'} size="xs">{u.twoFAEnabled?'🔐 2FA On':'⚠ No 2FA'}</Badge>
                    <Badge color={u.status==='active'?'green':'gray'} size="xs" dot>{u.status}</Badge>
                    <div className="flex gap-1">
                      <button onClick={()=>{setSelected(u);setResetPwOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition" title="Reset Password"><Key className="w-3.5 h-3.5"/></button>
                      {u.twoFAEnabled && <button onClick={()=>handleRevoke2FA(u)} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-amber-500 hover:bg-amber-50 transition" title="Revoke 2FA"><Shield className="w-3.5 h-3.5"/></button>}
                      <button onClick={()=>toggleStatus(u)} className={`p-1.5 rounded-lg transition ${u.status==='active'?'text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50':'text-green-500 hover:text-green-700'}`} title={u.status==='active'?'Deactivate':'Activate'}>{u.status==='active'?<Lock className="w-3.5 h-3.5"/>:<Unlock className="w-3.5 h-3.5"/>}</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* DETAIL MODAL */}
      <Modal isOpen={detailOpen} onClose={()=>setDetailOpen(false)} title={selected?.name} subtitle={`${selected?.role?.replace(/_/g,' ')} · ${selected?.department}`} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-extrabold bg-${ROLE_COLORS[selected.role]||'gray'}-600 shrink-0`}>{selected.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
              <div>
                <div className="flex flex-wrap gap-2 mb-1">
                  <Badge color={ROLE_COLORS[selected.role]||'gray'} size="sm">{selected.role.replace(/_/g,' ')}</Badge>
                  <Badge color={selected.status==='active'?'green':'gray'} dot size="sm">{selected.status}</Badge>
                  {selected.twoFAEnabled && <Badge color="green" size="sm">🔐 2FA</Badge>}
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))]">{selected.email} · {selected.phone||'No phone'}</p>
                {selected.employeeId && <p className="text-xs text-[rgb(var(--c-muted))]">ID: {selected.employeeId}</p>}
              </div>
            </div>

            <Tabs tabs={[{value:'profile',label:'Profile'},{value:'performance',label:'Performance'},{value:'access',label:'Access'}]} active={detailTab} onChange={setDetailTab} variant="pills"/>

            {detailTab === 'profile' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                  {[['Department',selected.department||'—'],['Hire Date',selected.hireDate?new Date(selected.hireDate).toLocaleDateString():'Not set'],['Salary',selected.salary?`${selected.salaryCurrency||'$'} ${Number(selected.salary).toLocaleString()}`:'Confidential'],['Tasks This Month',selected.tasksThisMonth],['Hours This Month',`${selected.hoursThisMonth}h`],['Efficiency',`${selected.efficiency}%`]].map(([l,v])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                      <p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{l}</p>
                      <p className="text-lg font-extrabold text-[rgb(var(--c-text))] capitalize">{v}</p>
                    </div>
                  ))}
                </div>
                {selected.assignedFields?.length > 0 && (
                  <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                    <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Assigned Fields</p>
                    <div className="flex flex-wrap gap-1.5">{selected.assignedFields.map(f=><Badge key={f} color="green" size="xs">📍 {f}</Badge>)}</div>
                  </div>
                )}
                {selected.skills?.length > 0 && (
                  <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                    <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Skills</p>
                    <div className="flex flex-wrap gap-1.5">{selected.skills.map(s=><Badge key={s} color="blue" size="xs">{s}</Badge>)}</div>
                  </div>
                )}
                {selected.notes && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-sm text-[rgb(var(--c-muted))]">{selected.notes}</div>}
              </div>
            )}

            {detailTab === 'performance' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4"><p className="text-3xl font-extrabold text-green-600">{selected.efficiency}%</p><p className="text-xs text-[rgb(var(--c-muted))] mt-1">Efficiency</p></div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4"><p className="text-3xl font-extrabold text-blue-600">{selected.tasksThisMonth}</p><p className="text-xs text-[rgb(var(--c-muted))] mt-1">Tasks/Month</p></div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4"><p className="text-3xl font-extrabold text-purple-600">{selected.hoursThisMonth}h</p><p className="text-xs text-[rgb(var(--c-muted))] mt-1">Hours/Month</p></div>
                </div>
                <DataCard title="Monthly Performance Trend">
                  <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={mockPerfHistory}>
                      <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                      <YAxis domain={[0,100]} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                      <Tooltip content={<CT/>}/>
                      <Line type="monotone" dataKey="efficiency" name="Efficiency %" stroke="#22c55e" strokeWidth={2.5} dot={{fill:'#22c55e',r:3}}/>
                    </LineChart>
                  </ResponsiveContainer>
                </DataCard>
              </div>
            )}

            {detailTab === 'access' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[['2FA Status',selected.twoFAEnabled?'Enabled':'Disabled',selected.twoFAEnabled?'green':'red'],['Account Status',selected.status,selected.status==='active'?'green':'gray'],['Active Sessions',`${selected.sessions||0} device(s)`,'blue'],['Last Login',selected.lastActive?new Date(selected.lastActive).toLocaleString():'Never','gray']].map(([l,v,c])=>(
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                      <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-0.5">{l}</p>
                      <p className={`text-sm font-bold capitalize text-${c}-600`}>{v}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="secondary" icon={<Key className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);setResetPwOpen(true);}}>Reset Password</Button>
                  {selected.twoFAEnabled && <Button variant="warning" icon={<Shield className="w-4 h-4"/>} onClick={()=>{handleRevoke2FA(selected);setDetailOpen(false);}}>Revoke 2FA</Button>}
                  <Button variant={selected.status==='active'?'danger':'success'} icon={selected.status==='active'?<Lock className="w-4 h-4"/>:<Unlock className="w-4 h-4"/>} onClick={()=>{toggleStatus(selected);setDetailOpen(false);}}>{selected.status==='active'?'Deactivate':'Activate'}</Button>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openEdit(selected);}}>Edit</Button>
              {selected._id !== currentUser?._id && <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Remove</Button>}
            </div>
          </div>
        )}
      </Modal>

      {/* RESET PASSWORD MODAL */}
      <Modal isOpen={resetPwOpen} onClose={()=>{setResetPwOpen(false);setNewPw('');}} title="Reset Password" subtitle={`User: ${selected?.name}`} size="sm">
        <div className="space-y-4">
          <AlertBanner type="warning" message="This will immediately invalidate the user's current password." />
          <FormField label="New Password" required hint="Minimum 8 characters, include numbers and symbols">
            <div className="relative">
              <Input type={showPw?'text':'password'} value={newPw} onChange={e=>setNewPw(e.target.value)} placeholder="Enter new password" />
              <button type="button" onClick={()=>setShowPw(p=>!p)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition">{showPw?<EyeOff className="w-4 h-4"/>:<Eye className="w-4 h-4"/>}</button>
            </div>
          </FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={()=>{setResetPwOpen(false);setNewPw('');}}>Cancel</Button>
            <Button onClick={handleResetPw} icon={<Key className="w-4 h-4"/>}>Reset Password</Button>
          </div>
        </div>
      </Modal>

      {/* API KEYS — v11 */}
      {tab === 'api_keys' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">🔑 API Key Management</h3><p className="text-xs text-[rgb(var(--c-muted))]">Manage programmatic access to your farm data via the Agrifuture REST API</p></div>
            <Button size="sm" icon={<Plus className="w-4 h-4"/>} onClick={() => toast.success('New API key generated')}>Generate New Key</Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active API Keys','4','blue'],['Total API Calls (30d)','12,840','teal'],['Rate Limit','10,000/day','amber'],['Last Used','2 min ago','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔑 Active API Keys">
            <div className="space-y-3">
              {[
                { name:'Production App', key:'af_live_sk_...x8a2', created:'Mar 15, 2023', lastUsed:'2 min ago', calls:8420, scope:['sensors:read','fields:read','financial:read','alerts:write'], status:'active' },
                { name:'DJI FlightHub Integration', key:'af_live_sk_...4k9q', created:'Jun 2, 2023', lastUsed:'1h ago', calls:2840, scope:['drone:read','drone:write','fields:read'], status:'active' },
                { name:'Reporting Dashboard', key:'af_live_sk_...m2p1', created:'Aug 18, 2023', lastUsed:'3h ago', calls:1240, scope:['analytics:read','reports:read'], status:'active' },
                { name:'Telegram Bot', key:'af_live_sk_...n7r8', created:'Sep 1, 2023', lastUsed:'4d ago', calls:340, scope:['alerts:read','notifications:write'], status:'active' },
                { name:'Old ERP Integration', key:'af_live_sk_...REVOKED', created:'Jan 4, 2023', lastUsed:'60d ago', calls:18400, scope:['*:read','*:write'], status:'revoked' },
              ].map(k => (
                <div key={k.name} className={`p-4 rounded-2xl border ${k.status === 'revoked' ? 'border-red-200 bg-red-50/5 opacity-60' : 'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-extrabold text-sm">{k.name}</p>
                        <Badge color={k.status === 'active' ? 'green' : 'red'} dot size="xs">{k.status}</Badge>
                      </div>
                      <code className="text-[10px] text-[rgb(var(--c-muted))] font-mono">{k.key}</code>
                    </div>
                    <div className="flex items-center gap-2">
                      {k.status === 'active' && <button onClick={() => toast.success(`Key ${k.name} revoked`)} className="text-[10px] text-red-500 hover:underline font-bold">Revoke</button>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {k.scope.map(s => <code key={s} className="text-[8px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded text-[rgb(var(--c-muted))] font-mono">{s}</code>)}
                  </div>
                  <div className="flex gap-4 text-[9px] text-[rgb(var(--c-muted))]">
                    <span>Created: {k.created}</span>
                    <span>Last used: {k.lastUsed}</span>
                    <span>Calls: {k.calls.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
          <DataCard title="📊 API Usage by Endpoint">
            <div className="space-y-2">
              {[
                { endpoint:'GET /api/sensors/readings', calls:4820, pct:38 },
                { endpoint:'GET /api/fields', calls:2240, pct:17 },
                { endpoint:'POST /api/alerts', calls:1840, pct:14 },
                { endpoint:'GET /api/analytics/dashboard', calls:1420, pct:11 },
                { endpoint:'GET /api/drones/operations', calls:1240, pct:10 },
                { endpoint:'Other endpoints', calls:1280, pct:10 },
              ].map(ep => (
                <div key={ep.endpoint}>
                  <div className="flex justify-between text-[10px] mb-0.5">
                    <code className="font-mono text-blue-600">{ep.endpoint}</code>
                    <span className="font-bold">{ep.calls.toLocaleString()} ({ep.pct}%)</span>
                  </div>
                  <ProgressBar value={ep.pct} max={100} color="blue" height="h-1.5"/>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* ROLE EDITOR — v11 */}
      {tab === 'role_editor' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">🛡️ Role & Permission Editor</h3><p className="text-xs text-[rgb(var(--c-muted))]">Define granular permissions per role. Changes apply to all users with that role immediately.</p></div>
            <Button size="sm" onClick={() => toast.success('New role created')}>Create New Role</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px]">
              <thead><tr className="border-b border-[rgb(var(--c-border))]">
                <th className="px-3 py-2 text-left font-extrabold uppercase text-[rgb(var(--c-muted))]">Module</th>
                {['Admin','Farm Manager','Agronomist','Operator','Viewer','External'].map(r => (
                  <th key={r} className="px-3 py-2 text-center font-extrabold uppercase text-[rgb(var(--c-muted))]">{r}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-[rgb(var(--c-border))]">
                {[
                  { module:'Fields & Crops', admin:'RW', manager:'RW', agronomist:'RW', operator:'R', viewer:'R', external:'—' },
                  { module:'Financial', admin:'RW', manager:'RW', agronomist:'—', operator:'—', viewer:'R', external:'—' },
                  { module:'Pest & Disease', admin:'RW', manager:'RW', agronomist:'RW', operator:'R', viewer:'R', external:'R' },
                  { module:'Sensor Hub', admin:'RW', manager:'RW', agronomist:'R', operator:'RW', viewer:'R', external:'—' },
                  { module:'Equipment', admin:'RW', manager:'RW', agronomist:'—', operator:'RW', viewer:'R', external:'—' },
                  { module:'Livestock', admin:'RW', manager:'RW', agronomist:'R', operator:'R', viewer:'R', external:'—' },
                  { module:'Reports', admin:'RW', manager:'RW', agronomist:'R', operator:'—', viewer:'R', external:'R' },
                  { module:'User Management', admin:'RW', manager:'R', agronomist:'—', operator:'—', viewer:'—', external:'—' },
                  { module:'Settings', admin:'RW', manager:'R', agronomist:'—', operator:'—', viewer:'—', external:'—' },
                  { module:'Audit Log', admin:'R', manager:'R', agronomist:'—', operator:'—', viewer:'—', external:'—' },
                  { module:'Drone Operations', admin:'RW', manager:'RW', agronomist:'R', operator:'RW', viewer:'R', external:'—' },
                  { module:'API Keys', admin:'RW', manager:'—', agronomist:'—', operator:'—', viewer:'—', external:'—' },
                ].map(row => {
                  const cols = ['admin','manager','agronomist','operator','viewer','external'];
                  return (
                    <tr key={row.module} className="hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-3 py-2.5 font-bold">{row.module}</td>
                      {cols.map(col => (
                        <td key={col} className="px-3 py-2.5 text-center">
                          <span className={`font-bold ${row[col] === 'RW' ? 'text-green-600' : row[col] === 'R' ? 'text-blue-500' : 'text-[rgb(var(--c-border))]'}`}>
                            {row[col]}
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex gap-3 text-[10px]">
            {[['text-green-600','RW = Read & Write'],['text-blue-500','R = Read Only'],['text-[rgb(var(--c-border))]','— = No Access']].map(([c,l]) => <span key={l} className={`${c} font-bold`}>{l}</span>)}
          </div>
        </div>
      )}

      {/* SSO & AUTH — v11 */}
      {tab === 'sso' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Auth Method','Email + Password','blue'],['2FA Enabled','4 of 6 users','green'],['Failed Logins (7d)','3','amber'],['Active Sessions','8','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🔐 Authentication Settings">
              <div className="space-y-4">
                {[
                  { label:'Two-Factor Authentication (2FA)', desc:'Require TOTP for all admin accounts', enabled:true },
                  { label:'Password complexity enforcement', desc:'Min 12 chars, uppercase, number, symbol', enabled:true },
                  { label:'Automatic session timeout', desc:'Log out inactive users after 60 minutes', enabled:true },
                  { label:'Single Sign-On (SSO)', desc:'Google Workspace / Microsoft 365 login', enabled:false },
                  { label:'IP whitelist for admin accounts', desc:'Restrict admin login to office IPs only', enabled:false },
                  { label:'Login attempt lockout', desc:'Lock after 5 failed attempts for 30 min', enabled:true },
                ].map(s => (
                  <div key={s.label} className="flex items-start gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <Toggle checked={s.enabled} onChange={v => toast.success(`${s.label}: ${v ? 'enabled' : 'disabled'}`)}/>
                    <div>
                      <p className="font-bold text-xs">{s.label}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📱 Active Sessions">
              <div className="space-y-2">
                {[
                  { user:'Admin (You)', device:'Chrome / MacBook Pro', ip:'197.211.58.4', location:'Abuja, Nigeria', time:'Now', current:true },
                  { user:'Sarah Johnson', device:'Safari / iPhone 15', ip:'197.211.60.2', location:'Lagos, Nigeria', time:'12 min ago', current:false },
                  { user:'Mike Obi', device:'Chrome / Windows 11', ip:'192.168.1.5', location:'On-farm (LAN)', time:'28 min ago', current:false },
                  { user:'Emeka Eze', device:'Chrome Android', ip:'129.204.12.8', location:'Nasarawa, Nigeria', time:'1h ago', current:false },
                  { user:'Admin (You)', device:'Firefox / Ubuntu', ip:'197.211.58.4', location:'Abuja, Nigeria', time:'2h ago', current:false },
                ].map((s, i) => (
                  <div key={i} className={`flex items-center gap-3 p-2.5 rounded-xl border ${s.current ? 'border-green-200 bg-green-50/20' : 'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2"><p className="text-xs font-bold">{s.user}</p>{s.current && <Badge color="green" size="xs">Current</Badge>}</div>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.device} · {s.ip} · {s.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.time}</p>
                      {!s.current && <button onClick={() => toast.success(`Session terminated: ${s.user}`)} className="text-[9px] text-red-500 hover:underline font-bold">Terminate</button>}
                    </div>
                  </div>
                ))}
              </div>
              <Button size="sm" variant="danger" fullWidth className="mt-3" onClick={() => toast.success('All other sessions terminated')}>Terminate All Other Sessions</Button>
            </DataCard>
          </div>
        </div>
      )}


      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Add Team Member" subtitle="Create a new user account" size="xl"><UserForm onSave={handleCreate} label="Create User"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Team Member" subtitle={selected?.name} size="xl"><UserForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Remove Team Member" message={`Remove "${selected?.name}" from the system? Their account and data will be permanently deleted.`} icon="⚠️"/>
      {tab === 'activity_audit' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔍 User Activity Audit Log" message="Complete immutable log of all user actions across the platform for security, compliance, and accountability." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Events Today','284 events','blue'],['Unique Users Active','6/8','green'],['Suspicious Events','0','teal'],['Data Exports','2 today','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔍 Live Activity Feed" stickyHeader>
            <div className="space-y-1 max-h-96 overflow-y-auto">
              {[
                {time:'10:42:18',user:'Chukwudi A.',action:'Updated pest report — Field M aphid count 38/leaf',module:'Pest & Disease',type:'write',ip:'192.168.1.42'},
                {time:'10:38:52',user:'Farm Manager',action:'Approved spray task TSK-0428 — Imidacloprid Field M',module:'Tasks',type:'approve',ip:'192.168.1.10'},
                {time:'10:22:14',user:'System (IoT)',action:'Sensor alert triggered — SM-FM-01 moisture 22%',module:'IoT Hub',type:'system',ip:'10.0.0.12'},
                {time:'10:15:08',user:'Farm Manager',action:'Viewed Financial Dashboard — Revenue YTD',module:'Finance',type:'read',ip:'192.168.1.10'},
                {time:'09:58:41',user:'Emeka Eze',action:'Logged irrigation activity — Field X Zone 1+3 start',module:'Tasks',type:'write',ip:'192.168.1.48'},
                {time:'09:44:32',user:'Farm Owner',action:'Downloaded investor summary PDF',module:'Farm Intelligence',type:'export',ip:'41.58.24.180'},
                {time:'09:30:15',user:'Ngozi Ibe',action:'Submitted daily scout report — Fields Z, K',module:'Pest & Disease',type:'write',ip:'192.168.1.55'},
                {time:'08:12:44',user:'System',action:'Daily farm briefing WhatsApp sent to 6 recipients',module:'Notifications',type:'system',ip:'system'},
                {time:'07:00:00',user:'System',action:'Automated ET forecast calculated — all fields',module:'Weather',type:'system',ip:'system'},
                {time:'06:35:01',user:'System (Drone)',action:'Drone morning NDVI scan completed — Fields X, M, Z',module:'Drone Ops',type:'system',ip:'10.0.0.22'},
              ].map((e,i) => (
                <div key={i} className="flex items-start gap-3 py-2 px-2 hover:bg-[rgb(var(--c-bg))] rounded-lg text-xs border-b border-[rgb(var(--c-border))]/50 last:border-0">
                  <span className="text-[9px] font-mono text-[rgb(var(--c-muted))] w-16 shrink-0">{e.time}</span>
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${e.type==='write'?'bg-blue-500':e.type==='approve'?'bg-green-500':e.type==='export'?'bg-amber-500':e.type==='system'?'bg-gray-400':'bg-teal-500'}`}/>
                  <span className="font-bold text-blue-600 w-24 shrink-0 truncate">{e.user}</span>
                  <span className="flex-1">{e.action}</span>
                  <Badge color="gray" size="xs">{e.module}</Badge>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'permissions_matrix' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔐 Role Permissions Matrix" message="Fine-grained access control — define exactly what each role can read, write, approve, and export across every module." dismissible/>
          <div className="overflow-x-auto rounded-2xl border border-[rgb(var(--c-border))]">
            <table className="w-full text-[9px]">
              <thead>
                <tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                  <th className="px-3 py-2.5 text-left font-extrabold uppercase">Module</th>
                  {['Farm Owner','Farm Manager','Head Agronomist','Field Supervisor','Finance','Readonly Guest'].map(role => (
                    <th key={role} className="px-2 py-2.5 text-center font-extrabold uppercase text-[8px]" style={{minWidth:'80px'}}>{role}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgb(var(--c-border))]">
                {[
                  ['Dashboard',['all','all','read','read','read','read']],
                  ['Financial Data',['all','all','none','none','all','read']],
                  ['Crop Management',['all','all','all','write','read','none']],
                  ['Pest & Disease',['all','all','all','write','none','none']],
                  ['Contracts',['all','all','read','none','all','none']],
                  ['User Management',['all','manage','none','none','none','none']],
                  ['Reports & Export',['all','all','read','none','read','none']],
                  ['IoT & Sensors',['all','all','read','read','none','none']],
                  ['Compliance Docs',['all','all','read','none','read','read']],
                  ['Carbon Credits',['all','read','read','none','read','none']],
                  ['Livestock',['all','all','write','write','none','none']],
                  ['Equipment',['all','all','read','write','none','none']],
                ].map(([mod, perms]) => (
                  <tr key={mod} className="hover:bg-[rgb(var(--c-bg))]">
                    <td className="px-3 py-2 font-semibold">{mod}</td>
                    {perms.map((p, i) => (
                      <td key={i} className="px-2 py-2 text-center">
                        {p==='all'?<span className="text-green-500 font-black text-[10px]">●ALL</span>
                        :p==='read'?<span className="text-blue-400 font-bold text-[10px]">◯R</span>
                        :p==='write'?<span className="text-teal-500 font-bold text-[10px]">◑RW</span>
                        :p==='manage'?<span className="text-amber-500 font-bold text-[10px]">◕MGR</span>
                        :<span className="text-[rgb(var(--c-border))] text-[10px]">✕</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-4 text-[9px]">
            {[['●ALL','Full access (read/write/approve/export)','text-green-500'],['◑RW','Read + Write','text-teal-500'],['◯R','Read only','text-blue-400'],['◕MGR','Manage team','text-amber-500'],['✕','No access','text-[rgb(var(--c-muted))]']].map(([sym,label,c]) => (
              <span key={sym} className="flex items-center gap-1"><span className={`font-bold ${c}`}>{sym}</span><span>{label}</span></span>
            ))}
          </div>
        </div>
      )}

      {tab === 'activity_audit' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📋 User Activity Audit Trail" message="Complete log of all user actions — logins, data changes, approvals, and system access — with timestamp and IP address." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Events (30d)','8,420','green'],['Unique Users Active','6','teal'],['Suspicious Events','0','green'],['Failed Logins','2 (auto-blocked)','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Audit Trail — Last 50 Events">
            <DataTable
              columns={[
                {key:'time',label:'Time'},
                {key:'user',label:'User',render:v=><span className="font-bold">{v}</span>},
                {key:'action',label:'Action'},
                {key:'resource',label:'Resource',render:v=><Badge color="blue" size="xs">{v}</Badge>},
                {key:'details',label:'Details'},
                {key:'ip',label:'IP',render:v=><code className="text-[8px] font-mono">{v}</code>},
                {key:'status',label:'Status',render:v=><Badge color={v==='success'?'green':v==='blocked'?'red':'amber'} size="xs">{v}</Badge>},
              ]}
              rows={[
                {time:'Oct 15 09:42',user:'Chukwudi A.',action:'UPDATE',resource:'Pest Report',details:'Aphid count updated — Field M',ip:'192.168.1.42',status:'success'},
                {time:'Oct 15 08:30',user:'Mike O.',action:'CREATE',resource:'Task',details:'Irrigation task created for Field E',ip:'192.168.1.48',status:'success'},
                {time:'Oct 15 08:12',user:'Farm Manager',action:'APPROVE',resource:'Spray Order',details:'SO-2023-042 approved — Field M',ip:'192.168.1.40',status:'success'},
                {time:'Oct 15 07:58',user:'System',action:'SEND',resource:'WhatsApp Alert',details:'Daily briefing sent to 4 contacts',ip:'10.0.0.1',status:'success'},
                {time:'Oct 15 07:02',user:'Admin',action:'EXPORT',resource:'Financial Report',details:'Q3 financial data exported as PDF',ip:'192.168.1.40',status:'success'},
                {time:'Oct 14 22:14',user:'Unknown',action:'LOGIN_FAIL',resource:'Auth',details:'Failed login — wrong password',ip:'41.204.23.88',status:'blocked'},
                {time:'Oct 14 18:42',user:'Farm Owner',action:'VIEW',resource:'Investor View',details:'Investor dashboard accessed',ip:'196.202.48.12',status:'success'},
                {time:'Oct 14 14:22',user:'Emeka E.',action:'CREATE',resource:'Harvest Batch',details:'BATCH-2411 recorded — 560kg rice',ip:'192.168.1.52',status:'success'},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'permissions_matrix' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔐 Permissions Matrix" message="Fine-grained access control — define exactly what each role can view, create, edit, and delete across every module." dismissible/>
          <DataCard title="🔐 Role Permission Matrix">
            <div className="overflow-x-auto">
              <table className="w-full text-[9px]">
                <thead>
                  <tr className="border-b border-[rgb(var(--c-border))]">
                    <th className="px-3 py-2 text-left font-extrabold uppercase text-[rgb(var(--c-muted))] w-32">Module</th>
                    {['Farm Owner','Farm Manager','Senior Agronomist','Field Worker','Accountant','Read Only'].map(role => (
                      <th key={role} className="px-2 py-2 text-center font-extrabold uppercase text-[rgb(var(--c-muted))] text-[8px] w-20">{role}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    {module:'Dashboard',permissions:['full','full','view','view','view','view']},
                    {module:'Financial',permissions:['full','view','none','none','full','view']},
                    {module:'Contracts',permissions:['full','edit','view','none','view','view']},
                    {module:'Crop/Field Data',permissions:['full','full','full','edit','view','view']},
                    {module:'Inventory',permissions:['full','full','edit','view','view','view']},
                    {module:'Livestock',permissions:['full','full','edit','edit','view','view']},
                    {module:'IoT Devices',permissions:['full','full','view','view','none','view']},
                    {module:'User Management',permissions:['full','none','none','none','none','none']},
                    {module:'Reports (export)',permissions:['full','full','edit','none','full','view']},
                    {module:'Compliance Docs',permissions:['full','full','view','none','view','view']},
                    {module:'AI Advisor',permissions:['full','full','full','view','none','view']},
                    {module:'Carbon Credits',permissions:['full','view','view','none','view','view']},
                  ].map(row => (
                    <tr key={row.module} className="hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-3 py-2 font-bold">{row.module}</td>
                      {row.permissions.map((p,i) => (
                        <td key={i} className="px-2 py-2 text-center">
                          <span className={`inline-flex items-center justify-center w-12 py-0.5 rounded-full text-[8px] font-extrabold ${p==='full'?'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400':p==='edit'?'bg-blue-100 text-blue-700 dark:bg-blue-900/20':p==='view'?'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400':'bg-red-50 text-red-400 dark:bg-red-900/10'}`}>{p}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

    </div>
  );
}

const mockUsers = [
  {_id:'u1',name:'James Mason',email:'james@farm.ng',phone:'+234 803 001 2345',role:'admin',department:'Operations',status:'active',employeeId:'EMP-001',hireDate:'2020-01-15',salary:4500,salaryCurrency:'USD',assignedFields:['Field X','Field Z'],skills:['GPS Surveying','Record Keeping'],twoFAEnabled:true,sessions:2,lastActive:new Date().toISOString(),tasksThisMonth:18,hoursThisMonth:142,efficiency:94,notes:'Farm owner and main administrator',createdAt:'2020-01-15T10:00:00Z'},
  {_id:'u2',name:'Sarah Johnson',email:'sarah@farm.ng',phone:'+234 803 001 2346',role:'agronomist',department:'Field Science',status:'active',employeeId:'EMP-002',hireDate:'2021-03-01',salary:2800,salaryCurrency:'USD',assignedFields:['Field M','Field K'],skills:['Soil Testing','Pest ID','Organic Farming'],twoFAEnabled:true,sessions:1,lastActive:new Date(Date.now()-3600000).toISOString(),tasksThisMonth:12,hoursThisMonth:128,efficiency:91,notes:'',createdAt:'2021-03-01T10:00:00Z'},
  {_id:'u3',name:'Emeka Eze',email:'emeka@farm.ng',phone:'+234 803 001 2347',role:'field_worker',department:'Operations',status:'active',employeeId:'EMP-003',hireDate:'2021-06-15',salary:800,salaryCurrency:'USD',assignedFields:['Field X','Field M'],skills:['Irrigation','Machinery'],twoFAEnabled:false,sessions:1,lastActive:new Date(Date.now()-86400000).toISOString(),tasksThisMonth:22,hoursThisMonth:160,efficiency:88,notes:'Most reliable field worker',createdAt:'2021-06-15T10:00:00Z'},
  {_id:'u4',name:'Aisha Bello',email:'aisha@farm.ng',phone:'+234 803 001 2348',role:'irrigation_specialist',department:'Water Management',status:'active',employeeId:'EMP-004',hireDate:'2022-01-10',salary:1600,salaryCurrency:'USD',assignedFields:['Field Z','Field A'],skills:['Irrigation','Aquaculture'],twoFAEnabled:true,sessions:1,lastActive:new Date(Date.now()-7200000).toISOString(),tasksThisMonth:9,hoursThisMonth:96,efficiency:86,notes:'',createdAt:'2022-01-10T10:00:00Z'},
  {_id:'u5',name:'Chidi Okeke',email:'chidi@farm.ng',phone:'+234 803 001 2349',role:'equipment_operator',department:'Machinery',status:'active',employeeId:'EMP-005',hireDate:'2022-04-20',salary:1200,salaryCurrency:'USD',assignedFields:['Field K','Field E'],skills:['Machinery'],twoFAEnabled:false,sessions:0,lastActive:new Date(Date.now()-2*86400000).toISOString(),tasksThisMonth:14,hoursThisMonth:150,efficiency:82,notes:'',createdAt:'2022-04-20T10:00:00Z'},
  {_id:'u6',name:'Ngozi Adeyemi',email:'ngozi@farm.ng',phone:'+234 803 001 2350',role:'accountant',department:'Finance',status:'active',employeeId:'EMP-006',hireDate:'2022-09-01',salary:2200,salaryCurrency:'USD',assignedFields:[],skills:['Record Keeping'],twoFAEnabled:true,sessions:1,lastActive:new Date(Date.now()-3600000).toISOString(),tasksThisMonth:8,hoursThisMonth:120,efficiency:95,notes:'Handles all financial reporting',createdAt:'2022-09-01T10:00:00Z'},
];
const mockPerfHistory = [{month:'May',efficiency:78},{month:'Jun',efficiency:82},{month:'Jul',efficiency:79},{month:'Aug',efficiency:85},{month:'Sep',efficiency:88},{month:'Oct',efficiency:91}];
