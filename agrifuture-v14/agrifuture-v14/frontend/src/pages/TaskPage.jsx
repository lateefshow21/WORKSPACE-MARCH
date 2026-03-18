import { useState, useMemo } from 'react';
import { Plus, Filter, LayoutGrid, List, CheckSquare, Trash2, Edit, MessageCircle, Clock, Tag, User, Calendar, AlertCircle, Download, ChevronDown, Zap, Target, BarChart2, Timer } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { Modal, Button, Badge, Table, PageHeader, FormField, Input, Select, Textarea, ConfirmDialog, Pagination, KanbanCard, SearchInput, Tabs, AlertBanner, ProgressBar, DataCard, Toggle, EmptyState , DataTable, DataTable } from '../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const PRIORITY = ['low','medium','high','urgent'];
const TYPE = ['planting','irrigation','harvesting','maintenance','inspection','spraying','fertilizing','scouting','soil_prep','record_keeping','general'];
const STATUS = ['todo','in_progress','review','done','cancelled'];
const STATUS_LABELS = { todo:'To Do', in_progress:'In Progress', review:'In Review', done:'Done', cancelled:'Cancelled' };
const STATUS_COLORS = { todo:'gray', in_progress:'blue', review:'amber', done:'green', cancelled:'red' };
const PRIORITY_COLORS = { low:'gray', medium:'blue', high:'orange', urgent:'red' };
const TYPE_EMOJI = { planting:'🌱', irrigation:'💧', harvesting:'🌾', maintenance:'🔧', inspection:'🔍', spraying:'🌿', fertilizing:'⚗️', scouting:'👁', soil_prep:'🪱', record_keeping:'📝', general:'📋' };
const FIELDS = ['Field X','Field M','Field E','Field Z','Field K','Field A'];
const ASSIGNEES = ['James Mason','Sarah Johnson','Emeka Eze','Aisha Bello','Chidi Okeke'];

const DEFAULT_FORM = { title:'', description:'', type:'general', priority:'medium', status:'todo', fieldName:'', dueDate:'', estimatedHours:'', assignedTo:[], checklist:[], tags:'', storyPoints:'', sprintId:'', isRecurring:false, recurringInterval:'weekly', parentTask:'' };

export default function TaskPage() {
  const toast = useToast();
  const [tasks, setTasks] = useState(mockTasks);
  const [view, setView] = useState('kanban');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [timeLogOpen, setTimeLogOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [checkInput, setCheckInput] = useState('');
  const [commentText, setCommentText] = useState('');
  const [timeLog, setTimeLog] = useState({ hours:'', notes:'' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterField, setFilterField] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [page, setPage] = useState(1);
  const [dragOver, setDragOver] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [tab, setTab] = useState('board');

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = useMemo(() => tasks.filter(t => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.description?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    if (filterType && t.type !== filterType) return false;
    if (filterField && t.fieldName !== filterField) return false;
    if (filterAssignee && !t.assignedTo?.includes(filterAssignee)) return false;
    return true;
  }), [tasks, search, filterPriority, filterType, filterField, filterAssignee]);

  const kanban = useMemo(() => STATUS.reduce((acc, s) => { acc[s] = filtered.filter(t=>t.status===s); return acc; }, {}), [filtered]);

  const stats = useMemo(() => ({
    total: tasks.length,
    done: tasks.filter(t=>t.status==='done').length,
    inProgress: tasks.filter(t=>t.status==='in_progress').length,
    overdue: tasks.filter(t=>t.dueDate && new Date(t.dueDate)<new Date() && !['done','cancelled'].includes(t.status)).length,
    urgent: tasks.filter(t=>t.priority==='urgent' && t.status!=='done').length,
    totalHours: tasks.reduce((s,t)=>s+(t.estimatedHours||0),0),
    loggedHours: tasks.reduce((s,t)=>s+(t.loggedHours||0),0),
  }), [tasks]);

  const openCreate = () => { setForm(DEFAULT_FORM); setCheckInput(''); setCreateOpen(true); };
  const openDetail = (task) => { setSelected(task); setDetailOpen(true); };
  const openEdit = (task) => {
    setSelected(task);
    setForm({ title:task.title, description:task.description||'', type:task.type, priority:task.priority, status:task.status, fieldName:task.fieldName||'', dueDate:task.dueDate?.slice(0,10)||'', estimatedHours:task.estimatedHours||'', assignedTo:task.assignedTo||[], checklist:[...(task.checklist||[])], tags:task.tags?.join(', ')||'', storyPoints:task.storyPoints||'', isRecurring:task.isRecurring||false, recurringInterval:task.recurringInterval||'weekly' });
    setEditOpen(true);
  };

  const addCheckItem = () => {
    if (!checkInput.trim()) return;
    setForm(p => ({ ...p, checklist: [...p.checklist, { text:checkInput.trim(), done:false, id:Date.now().toString() }] }));
    setCheckInput('');
  };

  const handleCreate = async () => {
    if (!form.title.trim()) return toast.error('Task title is required.');
    setSaving(true);
    try {
      const t = { ...form, _id:String(Date.now()), checklist:form.checklist||[], comments:[], tags:form.tags?form.tags.split(',').map(t=>t.trim()).filter(Boolean):[], estimatedHours:parseFloat(form.estimatedHours)||0, loggedHours:0, storyPoints:parseFloat(form.storyPoints)||0, createdAt:new Date().toISOString() };
      setTasks(p => [t, ...p]);
      setCreateOpen(false); setForm(DEFAULT_FORM);
      toast.success('Task created!');
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setTasks(p => p.map(t => t._id===selected._id ? { ...t, ...form, estimatedHours:parseFloat(form.estimatedHours)||0, storyPoints:parseFloat(form.storyPoints)||0, tags:form.tags?form.tags.split(',').map(x=>x.trim()).filter(Boolean):[] } : t));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Task updated!');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setTasks(p => p.filter(t=>t._id!==selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Task deleted.');
    } finally { setDeleting(false); }
  };

  const handleStatusChange = (taskId, newStatus) => {
    setTasks(p => p.map(t => t._id===taskId ? { ...t, status:newStatus, ...(newStatus==='done'?{completedAt:new Date().toISOString()}:{}) } : t));
    toast.success(`Task moved to ${STATUS_LABELS[newStatus]}`);
  };

  const handleAddComment = () => {
    if (!commentText.trim() || !selected) return;
    const comment = { id:Date.now().toString(), text:commentText.trim(), author:'James Mason', createdAt:new Date().toISOString() };
    setTasks(p => p.map(t => t._id===selected._id ? { ...t, comments:[...t.comments, comment] } : t));
    setSelected(p => ({ ...p, comments:[...p.comments, comment] }));
    setCommentText('');
    toast.success('Comment added.');
  };

  const handleToggleChecklist = (taskId, itemId) => {
    setTasks(p => p.map(t => {
      if (t._id!==taskId) return t;
      const checklist = t.checklist.map(c => c.id===itemId ? { ...c, done:!c.done } : c);
      return { ...t, checklist };
    }));
    if (selected?._id===taskId) {
      setSelected(p => ({ ...p, checklist:p.checklist.map(c=>c.id===itemId?{...c,done:!c.done}:c) }));
    }
  };

  const handleLogTime = async () => {
    if (!timeLog.hours || parseFloat(timeLog.hours)<=0) return toast.error('Enter hours.');
    const h = parseFloat(timeLog.hours);
    setTasks(p => p.map(t => t._id===selected._id ? { ...t, loggedHours:(t.loggedHours||0)+h } : t));
    setTimeLogOpen(false); setTimeLog({ hours:'', notes:'' });
    toast.success(`${h}h logged on "${selected.title}"`);
  };

  const handleBulkStatusUpdate = () => {
    if (!bulkStatus || selectedIds.length===0) return;
    setTasks(p => p.map(t => selectedIds.includes(t._id) ? { ...t, status:bulkStatus } : t));
    toast.success(`${selectedIds.length} tasks updated to ${STATUS_LABELS[bulkStatus]}`);
    setSelectedIds([]); setBulkStatus('');
  };

  const handleDrop = (targetStatus) => {
    if (!dragging) return;
    handleStatusChange(dragging, targetStatus);
    setDragging(null); setDragOver(null);
  };

  const exportCSV = () => {
    const csv = ['Title,Type,Priority,Status,Field,Due Date,Estimated Hrs,Logged Hrs,Tags'].concat(
      tasks.map(t=>`"${t.title}","${t.type}","${t.priority}","${t.status}","${t.fieldName||''}","${t.dueDate||''}","${t.estimatedHours||0}","${t.loggedHours||0}","${t.tags?.join(';')||''}"`)
    ).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='tasks.csv'; a.click();
    toast.success('Tasks exported!');
  };

  const TaskForm = ({ onSave, label }) => (
    <div className="space-y-4">
      <FormField label="Task Title" required><Input value={form.title} onChange={e=>setF('title',e.target.value)} placeholder="e.g. Apply NPK fertilizer to Field M" autoFocus /></FormField>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <FormField label="Type"><Select value={form.type} onChange={e=>setF('type',e.target.value)}>{TYPE.map(t=><option key={t} className="capitalize">{t.replace('_',' ')}</option>)}</Select></FormField>
        <FormField label="Priority"><Select value={form.priority} onChange={e=>setF('priority',e.target.value)}>{PRIORITY.map(p=><option key={p} className="capitalize">{p}</option>)}</Select></FormField>
        <FormField label="Status"><Select value={form.status} onChange={e=>setF('status',e.target.value)}>{STATUS.map(s=><option key={s}>{STATUS_LABELS[s]}</option>)}</Select></FormField>
        <FormField label="Field"><Select value={form.fieldName} onChange={e=>setF('fieldName',e.target.value)}><option value="">No field</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
      </div>
      <FormField label="Description"><Textarea value={form.description} onChange={e=>setF('description',e.target.value)} rows={3} placeholder="Detailed instructions, materials needed..." maxLength={1000} /></FormField>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <FormField label="Due Date"><Input type="date" value={form.dueDate} onChange={e=>setF('dueDate',e.target.value)} /></FormField>
        <FormField label="Est. Hours"><Input type="number" value={form.estimatedHours} onChange={e=>setF('estimatedHours',e.target.value)} min="0" step="0.5" suffix="hrs" /></FormField>
        <FormField label="Story Points"><Input type="number" value={form.storyPoints} onChange={e=>setF('storyPoints',e.target.value)} min="0" max="100" /></FormField>
        <FormField label="Tags (comma-separated)"><Input value={form.tags} onChange={e=>setF('tags',e.target.value)} placeholder="urgent, fieldwork" /></FormField>
      </div>
      <FormField label="Assign To">
        <div className="flex flex-wrap gap-2">
          {ASSIGNEES.map(a=>(
            <button key={a} type="button" onClick={()=>setF('assignedTo', form.assignedTo.includes(a) ? form.assignedTo.filter(x=>x!==a) : [...form.assignedTo,a])}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${form.assignedTo.includes(a)?'bg-green-600 text-white border-green-600':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-green-300'}`}>{a}</button>
          ))}
        </div>
      </FormField>
      <div>
        <label className="block text-xs font-bold text-[rgb(var(--c-text))] mb-2 uppercase tracking-wide">Checklist ({form.checklist.length} items)</label>
        <div className="space-y-1.5 mb-2">
          {form.checklist.map((item,i)=>(
            <div key={item.id} className="flex items-center gap-2 bg-[rgb(var(--c-bg))] rounded-xl px-3 py-2">
              <input type="checkbox" checked={item.done} onChange={()=>setF('checklist',form.checklist.map((c,ci)=>ci===i?{...c,done:!c.done}:c))} className="rounded text-green-600" />
              <span className={`text-sm flex-1 ${item.done?'line-through text-[rgb(var(--c-muted))]':'text-[rgb(var(--c-text))]'}`}>{item.text}</span>
              <button type="button" onClick={()=>setF('checklist',form.checklist.filter((_,ci)=>ci!==i))} className="text-[rgb(var(--c-muted))] hover:text-red-500 transition">✕</button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input value={checkInput} onChange={e=>setCheckInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&(e.preventDefault(),addCheckItem())} placeholder="Add checklist item..." className="flex-1" />
          <Button variant="secondary" size="sm" onClick={addCheckItem} type="button">Add</Button>
        </div>
      </div>
      <div className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
        <div><p className="text-xs font-bold text-[rgb(var(--c-text))]">Recurring Task</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Auto-create on schedule</p></div>
        <Toggle checked={form.isRecurring} onChange={v=>setF('isRecurring',v)} />
      </div>
      {form.isRecurring && <FormField label="Repeat Every"><Select value={form.recurringInterval} onChange={e=>setF('recurringInterval',e.target.value)}>{['daily','weekly','biweekly','monthly'].map(v=><option key={v} className="capitalize">{v}</option>)}</Select></FormField>}
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button>
        <Button onClick={onSave} loading={saving} icon={<CheckSquare className="w-4 h-4"/>}>{label}</Button>
      </div>
    </div>
  );

  const tableColumns = [
    { key:'title', label:'Task', render:(v,row)=>(
      <div className="flex items-center gap-3">
        <span className="text-lg shrink-0">{TYPE_EMOJI[row.type]||'📋'}</span>
        <div>
          <p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p>
          {row.fieldName && <p className="text-[10px] text-green-600 font-semibold">📍 {row.fieldName}</p>}
        </div>
      </div>
    )},
    { key:'priority', label:'Priority', render:v=><Badge color={PRIORITY_COLORS[v]||'gray'} size="xs">{v}</Badge> },
    { key:'status', label:'Status', render:v=><Badge color={STATUS_COLORS[v]||'gray'} dot size="xs">{STATUS_LABELS[v]}</Badge> },
    { key:'dueDate', label:'Due', render:v=>{
      if (!v) return <span className="text-xs text-[rgb(var(--c-muted))]">—</span>;
      const overdue = new Date(v)<new Date();
      return <span className={`text-xs font-semibold ${overdue?'text-red-500':''}`}>{overdue?'⚠ ':''}{new Date(v).toLocaleDateString('en-GB',{day:'2-digit',month:'short'})}</span>;
    }},
    { key:'estimatedHours', label:'Hours', render:(v,row)=>(
      <div className="text-xs">
        <span className="font-semibold text-[rgb(var(--c-text))]">{row.loggedHours||0}</span>
        <span className="text-[rgb(var(--c-muted))]">/{v||0}h</span>
      </div>
    )},
    { key:'checklist', label:'Progress', render:v=>{
      if (!v?.length) return <span className="text-xs text-[rgb(var(--c-muted))]">—</span>;
      const done = v.filter(c=>c.done).length;
      return <div><span className="text-[10px] text-[rgb(var(--c-muted))]">{done}/{v.length}</span><ProgressBar value={done} max={v.length} height="h-1 mt-0.5" className="w-16" /></div>;
    }},
    { key:'assignedTo', label:'Assigned', render:v=><span className="text-xs text-[rgb(var(--c-muted))]">{v?.length ? v.slice(0,2).map(n=>n.split(' ')[0]).join(', ')+(v.length>2?` +${v.length-2}`:'') : '—'}</span> },
    { key:'_a', label:'', render:(_,row)=>(
      <div className="flex gap-1 justify-end">
        <button onClick={e=>{e.stopPropagation();openEdit(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5"/></button>
        <button onClick={e=>{e.stopPropagation();setSelected(row);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5"/></button>
      </div>
    )},
  ];

  const analyticsData = {
    byStatus: STATUS.map(s=>({ name:STATUS_LABELS[s], count:tasks.filter(t=>t.status===s).length, color:{todo:'#94a3b8',in_progress:'#3b82f6',review:'#f59e0b',done:'#22c55e',cancelled:'#ef4444'}[s] })).filter(s=>s.count>0),
    byPriority: PRIORITY.map(p=>({ name:p, count:tasks.filter(t=>t.priority===p).length, color:{low:'#94a3b8',medium:'#3b82f6',high:'#f97316',urgent:'#ef4444'}[p] })).filter(p=>p.count>0),
    byType: TYPE.map(t=>({ name:t.replace('_',' '), count:tasks.filter(tk=>tk.type===t).length })).filter(t=>t.count>0).sort((a,b)=>b.count-a.count).slice(0,6),
    completion: Math.round((stats.done/Math.max(stats.total,1))*100),
  };

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Task Board" subtitle={`${stats.total} tasks · ${stats.done} done · ${stats.overdue} overdue`}
        actions={<>
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <Select value={bulkStatus} onChange={e=>setBulkStatus(e.target.value)} className="w-32 text-xs">
                <option value="">Move to...</option>{STATUS.map(s=><option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </Select>
              <Button variant="secondary" size="sm" onClick={handleBulkStatusUpdate} disabled={!bulkStatus}>Apply to {selectedIds.length}</Button>
            </div>
          )}
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={exportCSV}>Export</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={openCreate}>New Task</Button>
        </>}
      />

      {stats.overdue > 0 && <div className="mb-4"><AlertBanner type="error" title={`${stats.overdue} overdue task${stats.overdue>1?'s':''}`} message="These tasks missed their due dates. Review and reassign priorities." /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {[['Total',stats.total,'gray'],['In Progress',stats.inProgress,'blue'],['Done',stats.done,'green'],['Overdue',stats.overdue,'red'],['Urgent',stats.urgent,'orange']].map(([l,v,c])=>(
          <div key={l} className={`bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-3.5 text-center shadow-sm ${c==='red'&&v>0?'border-red-200':''}`}>
            <p className={`text-2xl font-extrabold ${c==='red'?'text-red-500':c==='blue'?'text-blue-600':c==='green'?'text-green-600':c==='orange'?'text-orange-500':'text-[rgb(var(--c-text))]'}`}>{v}</p>
            <p className="text-[10px] font-semibold text-[rgb(var(--c-muted))] mt-0.5">{l}</p>
          </div>
        ))}
      </div>

      <div className="mb-5">
        <Tabs tabs={[{value:'board',label:'Kanban Board'},{value:'list',label:'List View'},{value:'calendar',label:'📅 Calendar'},{value:'analytics',label:'Analytics'},{value:'teamload',label:'👥 Team Load'},{value:'ai_tasks',label:'🤖 AI Suggestions'},{value:'productivity',label:'📈 Productivity'},{value:'contracts_task',label:'📋 Contracts'},{value:'okrs',label:'🎯 Farm OKRs'},{value:'gantt',label:'📊 Gantt Chart'},{value:'workforce',label:'👥 Workforce'}]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* Filters */}
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-3 mb-4 flex flex-wrap gap-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search tasks..." className="flex-1 min-w-48" />
        <Select value={filterPriority} onChange={e=>setFilterPriority(e.target.value)} className="w-28"><option value="">Priority</option>{PRIORITY.map(p=><option key={p} className="capitalize">{p}</option>)}</Select>
        <Select value={filterType} onChange={e=>setFilterType(e.target.value)} className="w-32"><option value="">All Types</option>{TYPE.map(t=><option key={t} className="capitalize">{t.replace('_',' ')}</option>)}</Select>
        <Select value={filterField} onChange={e=>setFilterField(e.target.value)} className="w-28"><option value="">All Fields</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select>
        <Select value={filterAssignee} onChange={e=>setFilterAssignee(e.target.value)} className="w-32"><option value="">All Team</option>{ASSIGNEES.map(a=><option key={a}>{a.split(' ')[0]}</option>)}</Select>
        {(search||filterPriority||filterType||filterField||filterAssignee) && <Button variant="ghost" size="sm" onClick={()=>{setSearch('');setFilterPriority('');setFilterType('');setFilterField('');setFilterAssignee('');}}>Clear</Button>}
        <span className="text-xs text-[rgb(var(--c-muted))] self-center">{filtered.length} tasks</span>
      </div>

      {/* KANBAN */}
      {tab === 'board' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 overflow-x-auto pb-2">
          {STATUS.map(s => (
            <div key={s} onDragOver={e=>{e.preventDefault();setDragOver(s);}} onDrop={()=>handleDrop(s)} onDragLeave={()=>setDragOver(null)}
              className={`flex flex-col min-w-[220px] bg-[rgb(var(--c-bg))] rounded-2xl border-2 transition-all ${dragOver===s?'border-green-400 bg-green-50/50 dark:bg-green-900/10':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-center justify-between p-3 pb-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${STATUS_COLORS[s]==='gray'?'bg-gray-400':STATUS_COLORS[s]==='blue'?'bg-blue-500':STATUS_COLORS[s]==='amber'?'bg-amber-400':STATUS_COLORS[s]==='green'?'bg-green-500':'bg-red-500'}`}/>
                  <p className="text-xs font-extrabold text-[rgb(var(--c-text))] uppercase tracking-wide">{STATUS_LABELS[s]}</p>
                </div>
                <span className="text-[10px] font-bold bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] px-2 py-0.5 rounded-full text-[rgb(var(--c-muted))]">{kanban[s]?.length||0}</span>
              </div>
              <div className="flex-1 px-2 pb-3 space-y-2 overflow-y-auto max-h-[calc(100vh-360px)]">
                {kanban[s]?.length === 0 && (
                  <div className="text-center py-8 text-[rgb(var(--c-muted))] text-xs opacity-60">Drop tasks here</div>
                )}
                {kanban[s]?.map(task => (
                  <KanbanCard key={task._id} task={task} onClick={()=>openDetail(task)} onDrag={()=>setDragging(task._id)} />
                ))}
                {s==='todo' && <button onClick={openCreate} className="w-full py-2 rounded-xl border-2 border-dashed border-[rgb(var(--c-border))] text-xs text-[rgb(var(--c-muted))] hover:border-green-300 hover:text-green-600 transition flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5"/>Add task</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LIST */}
      {tab === 'list' && (
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-sm overflow-hidden">
          <Table columns={tableColumns} data={filtered.slice((page-1)*20,page*20)} onRowClick={openDetail} emptyIcon="✅" emptyMessage="No tasks match your filters."
            selectedIds={selectedIds}
            onSelectAll={checked=>setSelectedIds(checked?filtered.slice((page-1)*20,page*20).map(t=>t._id):[])}
            onSelectRow={(id,checked)=>setSelectedIds(p=>checked?[...p,id]:p.filter(x=>x!==id))} />
          <div className="px-4"><Pagination page={page} pages={Math.ceil(filtered.length/20)} total={filtered.length} limit={20} onChange={setPage}/></div>
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="Tasks by Status">
            <div className="flex items-center gap-4">
              <PieChart width={110} height={110}>
                <Pie data={analyticsData.byStatus} cx={50} cy={50} innerRadius={30} outerRadius={50} dataKey="count" strokeWidth={0} paddingAngle={2}>
                  {analyticsData.byStatus.map((e,i)=><Cell key={i} fill={e.color}/>)}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-2">
                {analyticsData.byStatus.map(s=>(
                  <div key={s.name} className="flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:s.color}}/>
                    <span className="flex-1 text-[rgb(var(--c-text))]">{s.name}</span>
                    <span className="font-extrabold text-[rgb(var(--c-text))]">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1"><span className="text-[rgb(var(--c-muted))]">Completion rate</span><span className="font-bold text-green-600">{analyticsData.completion}%</span></div>
              <ProgressBar value={analyticsData.completion} max={100} color="green" height="h-2.5" animated={analyticsData.completion<100} />
            </div>
          </DataCard>

          <DataCard title="Tasks by Priority">
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={analyticsData.byPriority} barSize={40}>
                <XAxis dataKey="name" tick={{fontSize:11,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} className="capitalize"/>
                <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{background:'rgb(var(--c-surface))',border:'1px solid rgb(var(--c-border))',borderRadius:12,fontSize:11}}/>
                <Bar dataKey="count" radius={[6,6,0,0]}>{analyticsData.byPriority.map((e,i)=><Cell key={i} fill={e.color}/>)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>

          <DataCard title="Tasks by Type">
            <div className="space-y-2.5">
              {analyticsData.byType.map(t=>(
                <div key={t.name}>
                  <div className="flex justify-between text-xs mb-1"><span className="capitalize font-semibold text-[rgb(var(--c-text))]">{TYPE_EMOJI[t.name.replace(' ','_')]||'📋'} {t.name}</span><span className="font-bold text-[rgb(var(--c-text))]">{t.count}</span></div>
                  <ProgressBar value={t.count} max={Math.max(...analyticsData.byType.map(x=>x.count),1)} height="h-1.5"/>
                </div>
              ))}
            </div>
          </DataCard>

          <DataCard title="Time Tracking">
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[['Estimated Total',`${stats.totalHours}h`,'text-[rgb(var(--c-text))]'],['Hours Logged',`${stats.loggedHours}h`,'text-blue-600'],['Efficiency',stats.totalHours>0?`${Math.round(stats.loggedHours/stats.totalHours*100)}%`:'N/A','text-green-600'],['Remaining',`${Math.max(0,stats.totalHours-stats.loggedHours)}h`,'text-amber-500']].map(([l,v,c])=>(
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                  <p className={`text-xl font-extrabold ${c}`}>{v}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p>
                </div>
              ))}
            </div>
            {stats.totalHours > 0 && <ProgressBar value={stats.loggedHours} max={stats.totalHours} color="blue" height="h-3" label="Hours logged vs estimated" showPct />}
          </DataCard>
        </div>
      )}

      {/* CALENDAR VIEW */}
      {tab === 'calendar' && (
        <div className="space-y-4">
          <div className="grid grid-cols-7 gap-1">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} className="text-center text-[10px] font-extrabold text-[rgb(var(--c-muted))] uppercase py-2">{d}</div>)}
            {Array.from({length: 35}, (_, i) => {
              const day = i - 1;
              const dayTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate).getDate() === day + 1 && new Date(t.dueDate).getMonth() === 9);
              return (
                <div key={i} className={`min-h-20 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-1.5 ${day < 0 || day > 30 ? 'opacity-30' : ''}`}>
                  <p className={`text-[10px] font-bold mb-1 ${day + 1 === new Date().getDate() ? 'w-5 h-5 bg-green-600 text-white rounded-full flex items-center justify-center' : 'text-[rgb(var(--c-muted))]'}`}>{day >= 0 && day <= 30 ? day + 1 : ''}</p>
                  {dayTasks.slice(0,3).map(t => (
                    <div key={t._id} className={`text-[8px] font-bold px-1 py-0.5 rounded mb-0.5 truncate ${PRIORITY_COLORS[t.priority] === 'red' ? 'bg-red-100 text-red-700' : PRIORITY_COLORS[t.priority] === 'orange' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 3 && <p className="text-[8px] text-[rgb(var(--c-muted))] font-bold">+{dayTasks.length - 3} more</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TEAM LOAD */}
      {tab === 'teamload' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {['James Mason','Sarah Johnson','Ngozi Adeyemi','Emeka Eze','Admin'].map((member, i) => {
              const memberTasks = tasks.filter(t => t.assignedTo?.includes(member));
              const overdue = memberTasks.filter(t => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < new Date()).length;
              const totalHrs = memberTasks.reduce((a, t) => a + (t.estimatedHours || 0), 0);
              return (
                <div key={member} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center text-white font-extrabold">{member.slice(0,2).toUpperCase()}</div>
                    <div>
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{member}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{memberTasks.length} tasks · {totalHrs}h est.</p>
                    </div>
                    {overdue > 0 && <Badge color="red" size="xs" className="ml-auto">{overdue} overdue</Badge>}
                  </div>
                  <ProgressBar value={memberTasks.filter(t=>t.status==='done').length} max={Math.max(memberTasks.length,1)} color={overdue>0?'red':'green'} height="h-2" />
                  <p className="text-[10px] text-[rgb(var(--c-muted))] mt-1">{memberTasks.filter(t=>t.status==='done').length}/{memberTasks.length} completed</p>
                  <div className="mt-2 space-y-1">
                    {memberTasks.filter(t=>t.status!=='done').slice(0,3).map(t => (
                      <div key={t._id} className="flex items-center gap-2 text-[10px]">
                        <Badge color={PRIORITY_COLORS[t.priority]} size="xs">{t.priority}</Badge>
                        <span className="truncate text-[rgb(var(--c-text))]">{t.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI TASK SUGGESTIONS */}
      {tab === 'ai_tasks' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤖 AI-Generated Task Recommendations" message="Based on field data, weather forecasts, crop stage and historical patterns. Accept to add to your task board." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { title:'Apply Nitrogen Fertilizer — Field M', reason:'Soil N at 30% of optimal. Rice in tillering stage — critical window.', priority:'high', field:'Field M', crop:'Rice', deadline:'2023-10-18', confidence:91, category:'fertilization', time:'3h' },
              { title:'Pre-harvest Scouting — Field X', reason:'Rice at 94% maturity. Pest pressure assessment needed before harvest window opens.', priority:'medium', field:'Field X', crop:'Rice', deadline:'2023-10-20', confidence:87, category:'scouting', time:'2h' },
              { title:'Fungicide Application — Field Z', reason:'Blight conditions forecast for this week. Proactive application reduces yield loss risk by 40%.', priority:'urgent', field:'Field Z', crop:'Tomato', deadline:'2023-10-17', confidence:84, category:'pest_control', time:'4h' },
              { title:'Drip Irrigation Check — Field Z', reason:'Soil moisture at 70% — near upper threshold. Check emitter flow rates to prevent waterlogging.', priority:'medium', field:'Field Z', crop:'Tomato', deadline:'2023-10-19', confidence:78, category:'irrigation', time:'1h' },
              { title:'Cover Crop Planting — Field E', reason:'Field E is fallow. Planting legume cover crop now will fix 80kg N/ha for next season.', priority:'low', field:'Field E', crop:'Cover Crop', deadline:'2023-11-01', confidence:75, category:'planting', time:'6h' },
              { title:'Equipment Preventive Maintenance', reason:'John Deere S780 at 847h — approaching 900h service interval. Schedule before harvest peak.', priority:'medium', field:'—', crop:'—', deadline:'2023-10-25', confidence:99, category:'equipment', time:'4h' },
            ].map((t, i) => (
              <div key={i} className={`p-5 rounded-2xl border ${t.priority==='urgent'?'border-red-200 bg-red-50 dark:bg-red-900/10':t.priority==='high'?'border-amber-200 bg-amber-50 dark:bg-amber-900/10':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))]'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 pr-2"><p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{t.title}</p></div>
                  <div className="flex flex-col gap-1 items-end shrink-0">
                    <Badge color={t.priority==='urgent'?'red':t.priority==='high'?'amber':t.priority==='medium'?'blue':'gray'} size="xs">{t.priority}</Badge>
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">{t.confidence}% confident</span>
                  </div>
                </div>
                <p className="text-[10px] text-[rgb(var(--c-muted))] mb-3">{t.reason}</p>
                <div className="flex flex-wrap gap-2 mb-3 text-[9px]">
                  {t.field !== '—' && <Badge color="green" size="xs">📍 {t.field}</Badge>}
                  {t.crop !== '—' && <Badge color="teal" size="xs">🌱 {t.crop}</Badge>}
                  <Badge color="gray" size="xs">⏱ {t.time}</Badge>
                  <Badge color="amber" size="xs">📅 Due {t.deadline}</Badge>
                </div>
                <div className="flex gap-2">
                  <Button size="xs" onClick={() => toast.success(`Task "${t.title}" added to board!`)}>Accept Task</Button>
                  <Button size="xs" variant="ghost" onClick={() => toast.success('Dismissed')}>Dismiss</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRODUCTIVITY TAB */}
      {tab === 'productivity' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Tasks Completed','47 this month','green'],['On-Time Rate','82%','teal'],['Avg Completion','1.4 days','blue'],['Team Efficiency','91%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📈 Task Completion Trend">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[{week:'W1',completed:9,late:2},{week:'W2',completed:12,late:1},{week:'W3',completed:11,late:3},{week:'W4',completed:15,late:1}]}>
                  <XAxis dataKey="week" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip/>
                  <Bar dataKey="completed" name="Completed" fill="#22c55e" radius={[4,4,0,0]} barSize={20}/>
                  <Bar dataKey="late" name="Late" fill="#ef4444" radius={[4,4,0,0]} barSize={20}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="👥 Team Performance">
              <div className="space-y-3 pt-2">
                {[['James Okafor','Farm Manager',21,95,'green'],['Grace Obi','Field Worker',18,88,'green'],['John Eze','Equipment Op',14,82,'teal'],['Sarah Adeyemi','QA Officer',16,90,'green'],['Michael Bello','Field Worker',12,75,'blue']].map(([n,r,tasks,pct,c]) => (
                  <div key={n}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div><span className="font-bold">{n}</span><span className="text-[rgb(var(--c-muted))] ml-1">· {r}</span></div>
                      <span className="text-[rgb(var(--c-muted))]">{tasks} tasks · <span className="font-bold">{pct}%</span></span>
                    </div>
                    <ProgressBar value={pct} max={100} color={c} height="h-2"/>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      <Modal isOpen={detailOpen} onClose={()=>setDetailOpen(false)} title={selected?.title} subtitle={`${TYPE_EMOJI[selected?.type]||'📋'} ${selected?.type?.replace('_',' ')} ${selected?.fieldName?`· ${selected.fieldName}`:''}`} size="xl">
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge color={PRIORITY_COLORS[selected.priority]} size="sm">{selected.priority} priority</Badge>
              <Badge color={STATUS_COLORS[selected.status]} dot size="sm">{STATUS_LABELS[selected.status]}</Badge>
              {selected.tags?.map(tag=><Badge key={tag} color="gray" size="xs">{tag}</Badge>)}
              {selected.isRecurring && <Badge color="purple" size="xs">🔄 {selected.recurringInterval}</Badge>}
              {selected.storyPoints>0 && <Badge color="indigo" size="xs">⚡ {selected.storyPoints} SP</Badge>}
            </div>
            {selected.description && <p className="text-sm text-[rgb(var(--c-text))] leading-relaxed bg-[rgb(var(--c-bg))] rounded-xl p-4">{selected.description}</p>}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[['Due Date',selected.dueDate?new Date(selected.dueDate).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'Not set'],['Est. Hours',`${selected.estimatedHours||0}h`],['Logged Hours',`${selected.loggedHours||0}h`],['Created',new Date(selected.createdAt||Date.now()).toLocaleDateString()]].map(([l,v])=>(
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-1">{l}</p><p className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</p></div>
              ))}
            </div>
            {selected.assignedTo?.length>0 && (
              <div><p className="text-xs font-bold text-[rgb(var(--c-text))] mb-2">👥 Assigned To</p><div className="flex flex-wrap gap-2">{selected.assignedTo.map(a=><span key={a} className="text-xs bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-3 py-1 rounded-full font-semibold text-[rgb(var(--c-text))]">{a}</span>)}</div></div>
            )}
            {selected.estimatedHours>0 && (
              <div>
                <div className="flex justify-between text-xs mb-1"><span className="font-bold text-[rgb(var(--c-text))]">⏱ Time Progress</span><span className="text-[rgb(var(--c-muted))]">{selected.loggedHours||0}h / {selected.estimatedHours}h</span></div>
                <ProgressBar value={selected.loggedHours||0} max={selected.estimatedHours} color="blue" height="h-2" />
              </div>
            )}
            {selected.checklist?.length>0 && (
              <div>
                <div className="flex justify-between text-xs mb-2"><span className="font-bold text-[rgb(var(--c-text))]">☑ Checklist</span><span className="text-[rgb(var(--c-muted))]">{selected.checklist.filter(c=>c.done).length}/{selected.checklist.length} done</span></div>
                <ProgressBar value={selected.checklist.filter(c=>c.done).length} max={selected.checklist.length} color="green" height="h-1.5 mb-3" />
                <div className="space-y-1.5">
                  {selected.checklist.map(item=>(
                    <div key={item.id} className="flex items-center gap-2.5 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl cursor-pointer hover:bg-[rgb(var(--c-border))]/30 transition" onClick={()=>handleToggleChecklist(selected._id, item.id)}>
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${item.done?'bg-green-500 border-green-500':'border-[rgb(var(--c-border))]'}`}>
                        {item.done && <span className="text-white text-xs font-extrabold">✓</span>}
                      </div>
                      <span className={`text-sm ${item.done?'line-through text-[rgb(var(--c-muted))]':'text-[rgb(var(--c-text))]'}`}>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold text-[rgb(var(--c-text))] uppercase tracking-wide">Move to Status</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {STATUS.map(s=>(
                  <button key={s} onClick={()=>{handleStatusChange(selected._id,s);setSelected(p=>({...p,status:s}));}} className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${selected.status===s?'bg-green-600 text-white border-green-600':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-green-300'}`}>{STATUS_LABELS[s]}</button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-[rgb(var(--c-text))] mb-2 uppercase tracking-wide">💬 Comments ({selected.comments?.length||0})</p>
              <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                {selected.comments?.map(c=>(
                  <div key={c.id} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1"><span className="text-xs font-bold text-[rgb(var(--c-text))]">{c.author}</span><span className="text-[10px] text-[rgb(var(--c-muted))]">{new Date(c.createdAt).toLocaleDateString()}</span></div>
                    <p className="text-xs text-[rgb(var(--c-muted))] leading-relaxed">{c.text}</p>
                  </div>
                ))}
                {!selected.comments?.length && <p className="text-xs text-[rgb(var(--c-muted))] py-2">No comments yet.</p>}
              </div>
              <div className="flex gap-2">
                <Input value={commentText} onChange={e=>setCommentText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleAddComment()} placeholder="Add a comment..." className="flex-1" />
                <Button variant="secondary" size="sm" onClick={handleAddComment} icon={<MessageCircle className="w-3.5 h-3.5"/>}>Post</Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[rgb(var(--c-border))]">
              <Button icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openEdit(selected);}}>Edit</Button>
              <Button variant="secondary" icon={<Timer className="w-4 h-4"/>} onClick={()=>setTimeLogOpen(true)}>Log Time</Button>
              <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* TIME LOG MODAL */}
      <Modal isOpen={timeLogOpen} onClose={()=>setTimeLogOpen(false)} title="Log Time" subtitle={`Task: ${selected?.title}`} size="sm">
        <div className="space-y-4">
          <FormField label="Hours Worked" required><Input type="number" value={timeLog.hours} onChange={e=>setTimeLog(p=>({...p,hours:e.target.value}))} min="0.25" step="0.25" suffix="hours" autoFocus /></FormField>
          <FormField label="Work Notes"><Textarea value={timeLog.notes} onChange={e=>setTimeLog(p=>({...p,notes:e.target.value}))} rows={3} placeholder="What did you accomplish? Any blockers?" /></FormField>
          <div className="flex justify-end gap-3"><Button variant="ghost" onClick={()=>setTimeLogOpen(false)}>Cancel</Button><Button onClick={handleLogTime} loading={saving} icon={<Timer className="w-4 h-4"/>}>Log Time</Button></div>
        </div>
      </Modal>

      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Create Task" subtitle="Add a new farm task or activity" size="xl"><TaskForm onSave={handleCreate} label="Create Task"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Task" subtitle={selected?.title} size="xl"><TaskForm onSave={handleEdit} label="Save Changes"/></Modal>
      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Delete Task" message={`Delete "${selected?.title}"? This cannot be undone.`}/>
      {tab === 'contracts_task' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">📋 Contract Task Tracker</h3><p className="text-xs text-[rgb(var(--c-muted))]">Tasks linked to contract milestones and delivery obligations</p></div>
            <Button size="sm" onClick={() => toast.success('Contract task created')}>New Contract Task</Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Contracts','3','blue'],['Contract Milestones Due','5 this month','amber'],['Overdue Obligations','1','red'],['On-Track Rate','91%','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-4">
            {[
              {
                contract:'Abuja Meat Co. — Cattle Offtake',
                type:'Offtake Agreement',
                milestones:[
                  { task:'Prepare 4 cattle for delivery — batch Oct 18', due:'Oct 18', assignee:'Mike Obi', status:'in_progress' },
                  { task:'Arrange transport truck (Abuja Livestock Ltd)', due:'Oct 17', assignee:'Admin', status:'done' },
                  { task:'Request vet health certificate', due:'Oct 16', assignee:'Chukwudi', status:'done' },
                  { task:'Issue sales invoice CNT-OCT-001', due:'Oct 19', assignee:'Admin', status:'pending' },
                ]
              },
              {
                contract:'FoodMart Superstores — Goat Supply',
                type:'Monthly Supply',
                milestones:[
                  { task:'Select 8 market-ready goats', due:'Oct 25', assignee:'Mike Obi', status:'pending' },
                  { task:'Arrange Garki Abattoir booking', due:'Oct 24', assignee:'Admin', status:'pending' },
                  { task:'Deliver processed goat meat — FoodMart Garki', due:'Oct 26', assignee:'Driver', status:'pending' },
                ]
              },
              {
                contract:'BOA Nigeria Loan CNT-2023-041',
                type:'Loan Agreement',
                milestones:[
                  { task:'Monthly repayment — Oct 2023 (₦180,000)', due:'Oct 30', assignee:'Admin', status:'pending' },
                  { task:'Submit quarterly farm progress report to BOA', due:'Oct 31', assignee:'Farm Manager', status:'in_progress' },
                  { task:'Upload updated land title document', due:'Oct 20', assignee:'Admin', status:'overdue' },
                ]
              },
            ].map(c => (
              <div key={c.contract} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                  <div>
                    <p className="font-extrabold text-sm">{c.contract}</p>
                    <Badge color="blue" size="xs">{c.type}</Badge>
                  </div>
                  <span className="text-[9px] text-[rgb(var(--c-muted))]">{c.milestones.length} milestones</span>
                </div>
                <div className="divide-y divide-[rgb(var(--c-border))]">
                  {c.milestones.map(m => (
                    <div key={m.task} className={`flex items-center gap-3 px-4 py-2.5 ${m.status === 'overdue' ? 'bg-red-50/20 dark:bg-red-900/5' : ''}`}>
                      <div className={`w-2 h-2 rounded-full shrink-0 ${m.status === 'done' ? 'bg-green-500' : m.status === 'in_progress' ? 'bg-blue-500 animate-pulse' : m.status === 'overdue' ? 'bg-red-500 animate-pulse' : 'bg-[rgb(var(--c-border))]'}`}/>
                      <p className="text-xs flex-1">{m.task}</p>
                      <span className="text-[9px] text-[rgb(var(--c-muted))] w-14 shrink-0 text-right">{m.due}</span>
                      <span className="text-[9px] text-[rgb(var(--c-muted))] w-20 shrink-0 text-right">{m.assignee}</span>
                      <Badge color={m.status === 'done' ? 'green' : m.status === 'in_progress' ? 'blue' : m.status === 'overdue' ? 'red' : 'gray'} size="xs">{m.status.replace('_',' ')}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'okrs' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🎯 Farm OKRs — Objectives & Key Results" message="Set and track measurable farm goals at strategic, operational and sustainability levels. Updated quarterly." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Overall OKR Score','74%','green'],['On-Track OKRs','8 of 12','teal'],['Behind Schedule','3','amber'],['At Risk','1','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-5">
            {[
              {
                objective:'🌾 Increase farm revenue to $180,000 by Dec 2023',
                owner:'Farm Manager', quarter:'Q4 2023', score:72,
                krs:[
                  { kr:'Achieve rice yield of 6 t/ha on Field X', target:'6 t/ha', current:'5.2 t/ha', pct:87, status:'on_track' },
                  { kr:'Complete 3 export shipments (chilli, sesame)', target:'3 shipments', current:'1 completed', pct:33, status:'behind' },
                  { kr:'Negotiate offtake contracts totaling $60,000', target:'$60,000', current:'$48,000', pct:80, status:'on_track' },
                  { kr:'Add 2 new high-value crops (moringa, hibiscus)', target:'2 crops', current:'0 planted', pct:0, status:'at_risk' },
                ]
              },
              {
                objective:'💧 Reduce water consumption by 25% vs 2022 baseline',
                owner:'Operations Lead', quarter:'Q4 2023', score:84,
                krs:[
                  { kr:'Install drip irrigation on all 6 fields', target:'6 fields', current:'4 fields done', pct:67, status:'on_track' },
                  { kr:'Reduce average ET from 8.4 to 6.3 mm/day', target:'6.3 mm/day', current:'7.2 mm/day', pct:75, status:'on_track' },
                  { kr:'Capture 80% of rainfall for irrigation', target:'80%', current:'68%', pct:85, status:'on_track' },
                ]
              },
              {
                objective:'🌍 Achieve 3 tCO₂e carbon credits sold by year end',
                owner:'Farm Manager', quarter:'Annual 2023', score:58,
                krs:[
                  { kr:'Complete MRV verification for all 4 quarters', target:'4 quarters', current:'3 verified', pct:75, status:'on_track' },
                  { kr:'Sell 3 tCO₂e to verified buyers', target:'3 tCO₂e', current:'1.4 tCO₂e sold', pct:47, status:'behind' },
                  { kr:'Achieve price ≥ $20/tCO₂e average', target:'$20/tCO₂e', current:'$18.50 avg', pct:93, status:'on_track' },
                ]
              },
            ].map(obj => (
              <div key={obj.objective} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                <div className="flex items-start justify-between p-4 border-b border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                  <div className="flex-1">
                    <p className="font-extrabold text-sm mb-1">{obj.objective}</p>
                    <div className="flex gap-2"><Badge color="blue" size="xs">Owner: {obj.owner}</Badge><Badge color="teal" size="xs">{obj.quarter}</Badge></div>
                  </div>
                  <div className="text-right ml-4">
                    <p className={`text-2xl font-black ${obj.score >= 80 ? 'text-green-600' : obj.score >= 60 ? 'text-blue-500' : 'text-amber-500'}`}>{obj.score}%</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">OKR Score</p>
                  </div>
                </div>
                <div className="divide-y divide-[rgb(var(--c-border))]">
                  {obj.krs.map(kr => (
                    <div key={kr.kr} className="px-4 py-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold flex-1">{kr.kr}</p>
                        <Badge color={kr.status === 'on_track' ? 'green' : kr.status === 'behind' ? 'amber' : 'red'} size="xs">{kr.status.replace('_',' ')}</Badge>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] text-[rgb(var(--c-muted))]">Target: {kr.target}</span>
                        <span className="text-[9px] font-bold text-blue-600">Now: {kr.current}</span>
                        <ProgressBar value={kr.pct} max={100} color={kr.status === 'on_track' ? 'green' : kr.status === 'behind' ? 'amber' : 'red'} height="h-1.5" className="flex-1"/>
                        <span className="text-[9px] font-extrabold w-8 text-right">{kr.pct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


      {tab === 'time_tracking' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⏱️ Time Tracking & Labour Analytics" message="Track time spent per task, field, and worker to understand true labour costs, identify inefficiencies, and improve farm profitability." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Hours (Oct)','484h across team','blue'],['Labour Cost (Oct)','₦248,000','amber'],['Hours/Ha','27.7h/ha avg','teal'],['Most Time: Activity','Irrigation monitoring','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="👷 Worker Time Log — Oct 1–15, 2023">
              <DataTable
                columns={[
                  {key:'worker',label:'Worker'},
                  {key:'role',label:'Role'},
                  {key:'hours',label:'Hours'},
                  {key:'tasks',label:'Tasks Done'},
                  {key:'top_activity',label:'Top Activity'},
                  {key:'cost',label:'Labour Cost',render:v=><span className="font-mono text-amber-600">₦{v?.toLocaleString()}</span>},
                  {key:'efficiency',label:'Efficiency',render:v=><Badge color={v>90?'green':v>75?'blue':'amber'} size="xs">{v}%</Badge>},
                ]}
                rows={[
                  {worker:'Emeka Eze',role:'Field Supervisor',hours:124,tasks:28,top_activity:'Irrigation + spray ops',cost:62000,efficiency:94},
                  {worker:'Chukwudi Adeyemi',role:'Head Agronomist',hours:88,tasks:18,top_activity:'Scouting + lab work',cost:68000,efficiency:96},
                  {worker:'Mike Obi',role:'Tractor Operator',hours:92,tasks:14,top_activity:'Land prep + transport',cost:42000,efficiency:88},
                  {worker:'Ngozi Ibe',role:'Field Worker',hours:80,tasks:24,top_activity:'Planting + weeding',cost:28000,efficiency:82},
                  {worker:'Fatima Hassan',role:'Field Worker',hours:80,tasks:22,top_activity:'Harvesting + sorting',cost:28000,efficiency:84},
                  {worker:'Abiodun Sule',role:'Security/Guard',hours:120,tasks:8,top_activity:'Farm security + access log',cost:20000,efficiency:78},
                ]}
              />
            </DataCard>
            <DataCard title="🗂️ Time Allocation by Activity">
              <div className="space-y-2">
                {[
                  {activity:'Irrigation monitoring & operation',hours:88,pct:18,color:'blue'},
                  {activity:'Crop scouting & monitoring',hours:72,pct:15,color:'teal'},
                  {activity:'Harvesting',hours:64,pct:13,color:'green'},
                  {activity:'Fertilizer & chemical application',hours:56,pct:12,color:'amber'},
                  {activity:'Equipment operation',hours:48,pct:10,color:'blue'},
                  {activity:'Land preparation',hours:44,pct:9,color:'gray'},
                  {activity:'Planting & transplanting',hours:40,pct:8,color:'green'},
                  {activity:'Administration & records',hours:36,pct:7,color:'gray'},
                  {activity:'Security & farm watch',hours:36,pct:7,color:'gray'},
                ].map(a => (
                  <div key={a.activity}>
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="text-[rgb(var(--c-muted))]">{a.activity}</span>
                      <span className="font-bold">{a.hours}h ({a.pct}%)</span>
                    </div>
                    <ProgressBar value={a.pct} max={20} color={a.color} height="h-1.5"/>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'sop_library' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📚 Standard Operating Procedures Library" message="Document and access SOPs for every farm operation — ensure consistent quality, reduce training time, and meet GlobalG.A.P. documentation requirements." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['SOPs Documented','28 procedures','green'],['SOPs Pending Review','3','amber'],['Worker Training Completion','84%','teal'],['GlobalG.A.P. Docs Required','All covered','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {[
              {sop:'SOP-001: Rice Transplanting Procedure',cat:'Crop Mgmt',version:'v2.1',updated:'Sep 2023',steps:12,owner:'Agronomist',gcap:true},
              {sop:'SOP-002: Pesticide Application Safety',cat:'Safety',version:'v3.0',updated:'Oct 2023',steps:18,owner:'Farm Manager',gcap:true},
              {sop:'SOP-003: Irrigation System Operation',cat:'Irrigation',version:'v1.4',updated:'Aug 2023',steps:9,owner:'Field Supervisor',gcap:true},
              {sop:'SOP-004: Harvest & Post-Harvest Handling',cat:'Harvest',version:'v2.0',updated:'Sep 2023',steps:14,owner:'Farm Manager',gcap:true},
              {sop:'SOP-005: Chemical Storage & Handling',cat:'Safety',version:'v2.2',updated:'Jul 2023',steps:11,owner:'Agronomist',gcap:true},
              {sop:'SOP-006: Drone Operation & Safety',cat:'Technology',version:'v1.2',updated:'Oct 2023',steps:16,owner:'Drone Operator',gcap:false},
              {sop:'SOP-007: Livestock Health Checks',cat:'Livestock',version:'v1.1',updated:'Jun 2023',steps:8,owner:'Farm Manager',gcap:true},
              {sop:'SOP-008: Equipment Maintenance Log',cat:'Equipment',version:'v1.3',updated:'Aug 2023',steps:10,owner:'Equipment Team',gcap:false},
              {sop:'SOP-009: Visitor & Worker Hygiene',cat:'Food Safety',version:'v2.0',updated:'Oct 2023',steps:7,owner:'Farm Manager',gcap:true},
            ].map(s => (
              <div key={s.sop} className="p-3.5 bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 transition group">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-extrabold text-xs group-hover:text-green-600 transition leading-tight">{s.sop}</p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      <Badge color="blue" size="xs">{s.cat}</Badge>
                      <Badge color="gray" size="xs">{s.version}</Badge>
                      {s.gcap && <Badge color="green" size="xs">GlobalG.A.P. ✓</Badge>}
                    </div>
                  </div>
                  <span className="text-2xl">📄</span>
                </div>
                <div className="flex justify-between text-[9px] text-[rgb(var(--c-muted))]">
                  <span>{s.steps} steps · Owner: {s.owner}</span>
                  <span>Updated {s.updated}</span>
                </div>
                <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition">
                  <button onClick={() => toast.success(`Opening ${s.sop}`)} className="text-[9px] font-bold text-green-600 hover:underline">View SOP</button>
                  <button onClick={() => toast.success('Edit mode')} className="text-[9px] font-bold text-blue-600 hover:underline">Edit</button>
                </div>
              </div>
            ))}
          </div>
          <Button size="sm" onClick={() => toast.success('New SOP created')}>Create New SOP</Button>
        </div>
      )}

      {tab === 'gantt' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 Gantt Chart — Season Plan" message="Visual timeline of all planned farm activities for the season. Drag and drop to reschedule." dismissible/>
          <DataCard title="📊 Activity Timeline — Oct–Dec 2023">
            <div className="overflow-x-auto">
              <table className="w-full text-[9px]">
                <thead>
                  <tr className="border-b border-[rgb(var(--c-border))]">
                    <th className="px-3 py-2 text-left font-bold text-[rgb(var(--c-muted))] w-40">Activity</th>
                    {['Oct W1','Oct W2','Oct W3','Oct W4','Nov W1','Nov W2','Nov W3','Nov W4','Dec W1','Dec W2','Dec W3','Dec W4'].map(w => (
                      <th key={w} className="px-1 py-2 text-center font-bold text-[rgb(var(--c-muted))] text-[8px] w-12">{w}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    {activity:'Rice Harvest (Field X)',bars:[1,1,0,0,0,0,0,0,0,0,0,0],color:'bg-green-500'},
                    {activity:'Rice Post-Harvest',bars:[0,1,1,0,0,0,0,0,0,0,0,0],color:'bg-green-300'},
                    {activity:'Potato Harvest (Field M)',bars:[0,0,0,0,1,1,0,0,0,0,0,0],color:'bg-amber-500'},
                    {activity:'Cabbage Harvest (Field Z)',bars:[0,1,1,0,0,0,0,0,0,0,0,0],color:'bg-teal-500'},
                    {activity:'Chilli Harvest (Field K)',bars:[0,0,0,0,1,1,1,0,0,0,0,0],color:'bg-red-500'},
                    {activity:'Field E Rehabilitation',bars:[0,0,1,1,1,0,0,0,0,0,0,0],color:'bg-brown-500 bg-amber-800'},
                    {activity:'Next Season Land Prep',bars:[0,0,0,0,0,0,0,1,1,0,0,0],color:'bg-gray-400'},
                    {activity:'Next Season Planting',bars:[0,0,0,0,0,0,0,0,0,1,1,1],color:'bg-blue-500'},
                    {activity:'Moringa Establishment',bars:[0,0,0,1,1,0,0,0,0,0,0,0],color:'bg-lime-500'},
                    {activity:'Carbon MRV Submission',bars:[0,0,0,0,0,1,0,0,0,0,0,0],color:'bg-purple-500'},
                    {activity:'GlobalG.A.P. Surveillance',bars:[0,0,0,1,0,0,0,0,0,0,0,0],color:'bg-blue-600'},
                    {activity:'NIRSAL Loan Application',bars:[0,1,1,1,0,0,0,0,0,0,0,0],color:'bg-indigo-500'},
                  ].map(row => (
                    <tr key={row.activity} className="hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-3 py-2 font-semibold text-[10px] leading-tight">{row.activity}</td>
                      {row.bars.map((b,i) => (
                        <td key={i} className="px-0.5 py-1">
                          {b ? <div className={`h-5 ${row.color} rounded-sm opacity-80`}/> : <div className="h-5"/>}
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

      {tab === 'workforce' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="👥 Workforce Planning & Attendance" message="Manage labour allocation, track attendance, calculate payroll, and plan seasonal labour requirements." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Staff','24 (8 perm, 16 casual)','green'],['On Farm Today','18','teal'],['Labour Cost/ha (Oct)','₦8,400/ha','blue'],['Overtime This Week','12h (3 workers)','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="👥 Labour Allocation — This Week">
            <DataTable
              columns={[
                {key:'name',label:'Worker'},
                {key:'role',label:'Role',render:v=><Badge color="blue" size="xs">{v}</Badge>},
                {key:'field',label:'Assigned Field'},
                {key:'task',label:'Current Task'},
                {key:'hours_week',label:'Hrs/Week'},
                {key:'rate',label:'Daily Rate',render:v=><span className="font-mono">₦{v?.toLocaleString()}</span>},
                {key:'attendance',label:'Attendance',render:v=><span className={v==='present'?'text-green-600 font-bold':'text-amber-500'}>{v}</span>},
              ]}
              rows={[
                {name:'Emeka Eze',role:'Field Supervisor',field:'Field X',task:'Rice harvest coordination',hours_week:48,rate:4800,attendance:'present'},
                {name:'Mike Obi',role:'Irrigation Tech',field:'All fields',task:'Drip system monitoring',hours_week:46,rate:4200,attendance:'present'},
                {name:'Aisha Ibrahim',role:'Spray Operator',field:'Field M',task:'Aphid spray preparation',hours_week:40,rate:3600,attendance:'present'},
                {name:'Chidi Nwankwo',role:'Casual Labour',field:'Field X',task:'Rice harvesting',hours_week:40,rate:2400,attendance:'present'},
                {name:'Grace Okonkwo',role:'Casual Labour',field:'Field Z',task:'Cabbage harvest',hours_week:40,rate:2400,attendance:'present'},
                {name:'Ibrahim Musa',role:'Driver',field:'Road',task:'Produce delivery — FoodMart',hours_week:44,rate:3200,attendance:'present'},
                {name:'Fatima Bello',role:'Admin',field:'Office',task:'Invoice processing + payroll',hours_week:40,rate:3800,attendance:'present'},
                {name:'Samuel Adeyemi',role:'Watchman',field:'Farm perimeter',task:'Security patrol',hours_week:56,rate:2800,attendance:'present'},
              ]}
            />
            <div className="mt-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl border text-xs flex justify-between">
              <span>Week total payroll estimate:</span>
              <span className="font-extrabold text-amber-600">₦248,000</span>
            </div>
          </DataCard>
        </div>
      )}

    </div>
  );
}

const mockTasks = [
  {_id:'ta1',title:'Apply NPK fertilizer — Field M',description:'Apply 50kg NPK 20-20-20 across Field M. Use knapsack sprayer. Focus on eastern quadrant first.',type:'fertilizing',priority:'high',status:'todo',fieldName:'Field M',dueDate:new Date(Date.now()-86400000).toISOString().split('T')[0],estimatedHours:4,loggedHours:0,storyPoints:3,assignedTo:['Emeka Eze','Chidi Okeke'],checklist:[{id:'c1',text:'Prepare NPK solution (ratio 1:5)',done:false},{id:'c2',text:'Charge sprayer battery',done:true},{id:'c3',text:'Apply eastern quadrant',done:false},{id:'c4',text:'Log usage in inventory',done:false}],tags:['fertilizer','urgent'],comments:[{id:'cm1',author:'James Mason',text:'Use the motorized sprayer, not the manual one',createdAt:new Date().toISOString()}],isRecurring:false,createdAt:new Date().toISOString()},
  {_id:'ta2',title:'Irrigation system check — Field Z',description:'Inspect all drip lines for blockages. Replace any damaged emitters.',type:'irrigation',priority:'urgent',status:'in_progress',fieldName:'Field Z',dueDate:new Date().toISOString().split('T')[0],estimatedHours:3,loggedHours:1.5,storyPoints:2,assignedTo:['Sarah Johnson'],checklist:[{id:'c5',text:'Check main supply valve',done:true},{id:'c6',text:'Inspect lateral lines',done:true},{id:'c7',text:'Replace damaged emitters',done:false},{id:'c8',text:'Test water pressure',done:false}],tags:['irrigation'],comments:[],isRecurring:true,recurringInterval:'weekly',createdAt:new Date().toISOString()},
  {_id:'ta3',title:'Weekly pest scouting — all fields',type:'scouting',priority:'medium',status:'todo',fieldName:'',dueDate:new Date(Date.now()+2*86400000).toISOString().split('T')[0],estimatedHours:5,loggedHours:0,storyPoints:2,assignedTo:['James Mason'],checklist:[{id:'c9',text:'Scout Field X',done:false},{id:'c10',text:'Scout Field M',done:false},{id:'c11',text:'Scout Field Z',done:false},{id:'c12',text:'File pest report',done:false}],tags:['scouting','weekly'],comments:[],isRecurring:true,recurringInterval:'weekly',createdAt:new Date().toISOString()},
  {_id:'ta4',title:'Harvest planning — Field Z cabbage',description:'Prepare harvest team and transport for Field Z cabbage crop. 5 days to maturity.',type:'harvesting',priority:'high',status:'review',fieldName:'Field Z',dueDate:new Date(Date.now()+5*86400000).toISOString().split('T')[0],estimatedHours:8,loggedHours:5,storyPoints:5,assignedTo:['James Mason','Sarah Johnson','Aisha Bello'],checklist:[{id:'c13',text:'Book transport truck',done:true},{id:'c14',text:'Notify buyer (Fresh Foods Ltd)',done:true},{id:'c15',text:'Arrange cutting crew (6 workers)',done:false},{id:'c16',text:'Prepare weighing station',done:false}],tags:['harvest','planning'],comments:[{id:'cm2',author:'Sarah Johnson',text:'Buyer confirmed 6am pickup. Truck is booked.',createdAt:new Date().toISOString()}],isRecurring:false,createdAt:new Date().toISOString()},
  {_id:'ta5',title:'Equipment oil change — Kubota M7',type:'maintenance',priority:'medium',status:'done',fieldName:'',dueDate:new Date(Date.now()-5*86400000).toISOString().split('T')[0],estimatedHours:2,loggedHours:2.5,storyPoints:1,assignedTo:['Chidi Okeke'],checklist:[{id:'c17',text:'Drain old oil',done:true},{id:'c18',text:'Replace oil filter',done:true},{id:'c19',text:'Add new 15W-40 oil',done:true},{id:'c20',text:'Log in maintenance record',done:true}],tags:['equipment','maintenance'],comments:[],isRecurring:false,completedAt:new Date().toISOString(),createdAt:new Date().toISOString()},
  {_id:'ta6',title:'Soil pH testing — Field E',type:'inspection',priority:'low',status:'todo',fieldName:'Field E',dueDate:new Date(Date.now()+7*86400000).toISOString().split('T')[0],estimatedHours:2,loggedHours:0,storyPoints:1,assignedTo:['James Mason'],checklist:[{id:'c21',text:'Collect 5 soil samples',done:false},{id:'c22',text:'Test pH at lab',done:false},{id:'c23',text:'Record and file results',done:false}],tags:['soil','testing'],comments:[],isRecurring:false,createdAt:new Date().toISOString()},
  {_id:'ta7',title:'Chilli pepper spraying — Field K',type:'spraying',priority:'high',status:'in_progress',fieldName:'Field K',dueDate:new Date(Date.now()+1*86400000).toISOString().split('T')[0],estimatedHours:3,loggedHours:1,storyPoints:2,assignedTo:['Emeka Eze'],checklist:[{id:'c24',text:'Mix lambda-cyhalothrin solution',done:true},{id:'c25',text:'Spray rows 1-10',done:true},{id:'c26',text:'Spray rows 11-20',done:false},{id:'c27',text:'Record in pest log',done:false}],tags:['spraying','pest'],comments:[],isRecurring:false,createdAt:new Date().toISOString()},
];
