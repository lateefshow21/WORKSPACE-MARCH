import { useState, useMemo } from 'react';
import { Plus, Download, DollarSign, TrendingUp, TrendingDown, Filter, Trash2, Edit, Eye, FileText, ArrowUpRight, ArrowDownRight, Calendar, Target, Printer, RefreshCw, CreditCard, PieChart as PieIcon, AlertTriangle, BarChart2, Send, CheckCircle, Wallet, Receipt, Building2, TrendingDown as TrendDown, Landmark, FileBarChart, Lock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, ComposedChart, Line, Legend, ReferenceLine, LineChart, ScatterChart, Scatter } from 'recharts';
import { PageHeader, StatCard, Table, Modal, FormField, Input, Select, Textarea, Button, Badge, Pagination, ConfirmDialog, SearchInput, Tabs, AlertBanner, ProgressBar, DataCard, Toggle, FilterBar, CompareBar, ValueTrend, EmptyState, Timeline, LiveBadge, SplitStat, TagInput , KPICard} from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const INCOME_CATS = ['Crop Sales','Livestock Sales','Government Subsidy','Equipment Rental','Consulting','Agro-processing','Export','Grant','Other Income'];
const EXPENSE_CATS = ['Seeds & Plants','Fertilizer','Pesticides','Equipment Purchase','Equipment Maintenance','Labour','Irrigation','Transport & Logistics','Land Lease','Insurance','Marketing','Utilities','Professional Fees','Bank Charges','Other Expense'];
const PAY_METHODS = ['cash','bank_transfer','card','cheque','mobile_money','crypto'];
const PAY_STATUSES = ['paid','pending','overdue','cancelled','partial'];
const FIELDS = ['Field X','Field M','Field Z','Field K','Field E','Field A','General'];
const CURRENCIES = ['USD','NGN','EUR','GBP'];

const fmtCur = (v, cur='USD') => {
  const sym = { USD:'$', NGN:'₦', EUR:'€', GBP:'£' }[cur] || '$';
  return `${sym}${Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
};

const DEFAULT_FORM = { type:'expense', category:'', amount:'', currency:'USD', date:new Date().toISOString().split('T')[0], description:'', vendor:'', invoiceNumber:'', fieldName:'', paymentMethod:'cash', paymentStatus:'paid', taxRate:0, isCapitalExpenditure:false, isRecurring:false, recurringInterval:'monthly', notes:'' };

export default function FinancialPage() {
  const toast = useToast();
  const [transactions, setTransactions] = useState(mockTransactions);
  const [tab, setTab] = useState('overview');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterField, setFilterField] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [chartPeriod, setChartPeriod] = useState('12m');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const income = useMemo(() => transactions.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0), [transactions]);
  const expense = useMemo(() => transactions.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0), [transactions]);
  const netProfit = income - expense;
  const margin = income ? ((netProfit/income)*100).toFixed(1) : 0;
  const pending = useMemo(() => transactions.filter(t=>t.paymentStatus==='pending'), [transactions]);
  const overdue = useMemo(() => transactions.filter(t=>t.paymentStatus==='overdue'), [transactions]);
  const capex = useMemo(() => transactions.filter(t=>t.isCapitalExpenditure).reduce((a,t)=>a+t.amount,0), [transactions]);

  const filtered = useMemo(() => {
    let data = transactions.filter(t => {
      if (filterType && t.type !== filterType) return false;
      if (filterStatus && t.paymentStatus !== filterStatus) return false;
      if (filterCat && t.category !== filterCat) return false;
      if (filterField && t.fieldName !== filterField) return false;
      if (search && !t.description?.toLowerCase().includes(search.toLowerCase()) && !t.vendor?.toLowerCase().includes(search.toLowerCase()) && !t.invoiceNumber?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    data.sort((a,b) => {
      if (sortBy === 'date') return sortDir === 'asc' ? new Date(a.date)-new Date(b.date) : new Date(b.date)-new Date(a.date);
      if (sortBy === 'amount') return sortDir === 'asc' ? a.amount-b.amount : b.amount-a.amount;
      return 0;
    });
    return data;
  }, [transactions, filterType, filterStatus, filterCat, filterField, search, sortBy, sortDir]);

  const expenseByCategory = useMemo(() => {
    const map = {};
    transactions.filter(t=>t.type==='expense').forEach(t => { map[t.category] = (map[t.category]||0) + t.amount; });
    return Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([name,value],i) => ({ name, value, color: ['#ef4444','#f97316','#f59e0b','#22c55e','#3b82f6','#8b5cf6'][i] }));
  }, [transactions]);

  const incomeByCategory = useMemo(() => {
    const map = {};
    transactions.filter(t=>t.type==='income').forEach(t => { map[t.category] = (map[t.category]||0) + t.amount; });
    return Object.entries(map).sort((a,b)=>b[1]-a[1]).map(([name,value],i) => ({ name, value, color: ['#16a34a','#059669','#0d9488','#0891b2','#4f46e5'][i] }));
  }, [transactions]);

  const byField = useMemo(() => {
    const map = {};
    transactions.forEach(t => {
      if (!t.fieldName) return;
      if (!map[t.fieldName]) map[t.fieldName] = { income:0, expense:0 };
      map[t.fieldName][t.type] += t.amount;
    });
    return Object.entries(map).map(([field, v]) => ({ field, income: v.income, expense: v.expense, profit: v.income - v.expense }));
  }, [transactions]);

  const handleCreate = async () => {
    if (!form.description || !form.amount || !form.category) return toast.error('Fill all required fields.');
    setSaving(true);
    try {
      const tx = { ...form, _id: String(Date.now()), amount: parseFloat(form.amount), taxAmount: parseFloat(form.amount)*parseFloat(form.taxRate||0)/100, createdAt: new Date().toISOString() };
      setTransactions(p => [tx, ...p]);
      setCreateOpen(false); setForm(DEFAULT_FORM);
      toast.success('Transaction recorded!');
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      setTransactions(p => p.map(t => t._id === selected._id ? { ...t, ...form, amount: parseFloat(form.amount) } : t));
      setEditOpen(false); setDetailOpen(false);
      toast.success('Transaction updated.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      setTransactions(p => p.filter(t => t._id !== selected._id));
      setDeleteOpen(false); setDetailOpen(false);
      toast.success('Transaction deleted.');
    } finally { setDeleting(false); }
  };

  const handleBulkDelete = async () => {
    setTransactions(p => p.filter(t => !selectedIds.includes(t._id)));
    setSelectedIds([]); setBulkDeleteOpen(false);
    toast.success(`${selectedIds.length} transactions deleted.`);
  };

  const openDetail = (t) => { setSelected(t); setDetailOpen(true); };
  const openEdit = (t) => {
    setSelected(t);
    setForm({ type:t.type, category:t.category||'', amount:String(t.amount), currency:t.currency||'USD', date:t.date?.slice(0,10)||'', description:t.description||'', vendor:t.vendor||'', invoiceNumber:t.invoiceNumber||'', fieldName:t.fieldName||'', paymentMethod:t.paymentMethod||'cash', paymentStatus:t.paymentStatus||'paid', taxRate:t.taxRate||0, isCapitalExpenditure:t.isCapitalExpenditure||false, isRecurring:t.isRecurring||false, recurringInterval:t.recurringInterval||'monthly', notes:t.notes||'' });
    setEditOpen(true);
  };

  const exportCSV = () => {
    const csv = ['Date,Type,Category,Description,Vendor,Amount,Currency,Field,Status,Invoice'].concat(
      filtered.map(t=>`"${t.date}","${t.type}","${t.category}","${t.description}","${t.vendor||''}","${t.amount}","${t.currency||'USD'}","${t.fieldName||''}","${t.paymentStatus}","${t.invoiceNumber||''}"`)
    ).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='financial-records.csv'; a.click();
    toast.success('Exported!');
  };

  const handleSort = (col) => { if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortBy(col); setSortDir('desc'); } };

  const CT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color}}>{p.name}: ${Number(p.value).toLocaleString()}</p>)}</div>;
  };

  const TransactionForm = ({ onSave, label }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {['income','expense'].map(t => (
          <button key={t} onClick={() => setF('type', t)} className={`py-3 rounded-xl text-sm font-extrabold border-2 transition flex items-center justify-center gap-2 ${form.type===t ? (t==='income' ? 'bg-green-600 text-white border-green-600' : 'bg-red-500 text-white border-red-500') : 'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-gray-300'}`}>
            {t==='income'?<TrendingUp className="w-4 h-4"/>:<TrendingDown className="w-4 h-4"/>}{t.charAt(0).toUpperCase()+t.slice(1)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Category" required>
          <Select value={form.category} onChange={e=>setF('category',e.target.value)}>
            <option value="">Select category</option>
            {(form.type==='income'?INCOME_CATS:EXPENSE_CATS).map(c=><option key={c}>{c}</option>)}
          </Select>
        </FormField>
        <FormField label="Date" required><Input type="date" value={form.date} onChange={e=>setF('date',e.target.value)} /></FormField>
      </div>
      <FormField label="Description" required><Input value={form.description} onChange={e=>setF('description',e.target.value)} placeholder="e.g. Rice seed purchase for Field X" /></FormField>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Amount" required><Input type="number" value={form.amount} onChange={e=>setF('amount',e.target.value)} prefix={form.currency==='NGN'?'₦':form.currency==='EUR'?'€':form.currency==='GBP'?'£':'$'} step="0.01" /></FormField>
        <FormField label="Currency"><Select value={form.currency} onChange={e=>setF('currency',e.target.value)}>{CURRENCIES.map(c=><option key={c}>{c}</option>)}</Select></FormField>
        <FormField label="Tax Rate (%)"><Input type="number" value={form.taxRate} onChange={e=>setF('taxRate',e.target.value)} suffix="%" min="0" max="100" /></FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Vendor / Buyer"><Input value={form.vendor} onChange={e=>setF('vendor',e.target.value)} placeholder="Company or person name" /></FormField>
        <FormField label="Invoice / Ref #"><Input value={form.invoiceNumber} onChange={e=>setF('invoiceNumber',e.target.value)} placeholder="INV-001" /></FormField>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="Field / Project"><Select value={form.fieldName} onChange={e=>setF('fieldName',e.target.value)}><option value="">General</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select></FormField>
        <FormField label="Payment Method"><Select value={form.paymentMethod} onChange={e=>setF('paymentMethod',e.target.value)}>{PAY_METHODS.map(m=><option key={m} className="capitalize">{m}</option>)}</Select></FormField>
        <FormField label="Payment Status"><Select value={form.paymentStatus} onChange={e=>setF('paymentStatus',e.target.value)}>{PAY_STATUSES.map(s=><option key={s} className="capitalize">{s}</option>)}</Select></FormField>
      </div>
      {form.type==='expense' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
            <div><p className="text-xs font-bold text-[rgb(var(--c-text))]">Capital Expenditure</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Long-term asset purchase</p></div>
            <Toggle checked={form.isCapitalExpenditure} onChange={v=>setF('isCapitalExpenditure',v)} />
          </div>
          <div className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
            <div><p className="text-xs font-bold text-[rgb(var(--c-text))]">Recurring</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Repeats automatically</p></div>
            <Toggle checked={form.isRecurring} onChange={v=>setF('isRecurring',v)} />
          </div>
        </div>
      )}
      {form.isRecurring && (
        <FormField label="Recurrence"><Select value={form.recurringInterval} onChange={e=>setF('recurringInterval',e.target.value)}>{['weekly','monthly','quarterly','annually'].map(v=><option key={v} className="capitalize">{v}</option>)}</Select></FormField>
      )}
      <FormField label="Notes"><Textarea value={form.notes} onChange={e=>setF('notes',e.target.value)} rows={2} maxLength={500} /></FormField>
      {form.amount && <div className={`text-xs font-bold p-3 rounded-xl text-center ${form.type==='income'?'bg-green-50 text-green-700':'bg-red-50 text-red-700'}`}>
        {form.type==='income'?'+':'-'}{fmtCur(form.amount*(1+parseFloat(form.taxRate||0)/100),form.currency)} total (incl. {form.taxRate||0}% tax)
      </div>}
      <div className="flex justify-end gap-3"><Button variant="ghost" onClick={()=>{setCreateOpen(false);setEditOpen(false);}}>Cancel</Button><Button onClick={onSave} loading={saving}>{label}</Button></div>
    </div>
  );

  const statusColor = { paid:'green', pending:'amber', overdue:'red', cancelled:'gray', partial:'blue' };
  const columns = [
    { key:'date', label:'Date', sortable:true, render: v=><span className="text-xs text-[rgb(var(--c-muted))]">{new Date(v).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'})}</span> },
    { key:'type', label:'', render: v=><div className={`w-2 h-2 rounded-full ${v==='income'?'bg-green-500':'bg-red-500'}`} title={v} /> },
    { key:'description', label:'Description', render:(v,row)=>(
      <div>
        <p className="text-sm font-semibold text-[rgb(var(--c-text))] truncate max-w-[180px]">{v}</p>
        <p className="text-[10px] text-[rgb(var(--c-muted))]">{row.category}{row.vendor?` · ${row.vendor}`:''}{row.invoiceNumber?` · ${row.invoiceNumber}`:''}</p>
      </div>
    )},
    { key:'fieldName', label:'Field', render:v=><span className="text-xs text-[rgb(var(--c-muted))]">{v||'General'}</span> },
    { key:'amount', label:'Amount', sortable:true, render:(v,row)=>(
      <span className={`font-extrabold text-sm ${row.type==='income'?'text-green-600':'text-red-500'}`}>{row.type==='income'?'+':'-'}{fmtCur(v,row.currency)}</span>
    )},
    { key:'paymentMethod', label:'Method', render:v=><span className="text-[10px] capitalize text-[rgb(var(--c-muted))]">{v?.replace('_',' ')}</span> },
    { key:'paymentStatus', label:'Status', render:v=><Badge color={statusColor[v]||'gray'} dot size="xs">{v}</Badge> },
    { key:'_x', label:'', render:(_,row)=>(
      <div className="flex gap-1 justify-end">
        <button onClick={e=>{e.stopPropagation();openDetail(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5" /></button>
        <button onClick={e=>{e.stopPropagation();openEdit(row)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Edit className="w-3.5 h-3.5" /></button>
        <button onClick={e=>{e.stopPropagation();setSelected(row);setDeleteOpen(true)}} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
    )},
  ];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Financial Management" subtitle="Income, expenses, budgets & P&L reports"
        actions={<>
          {selectedIds.length > 0 && <Button variant="danger" size="sm" onClick={()=>setBulkDeleteOpen(true)} icon={<Trash2 className="w-4 h-4"/>}>Delete {selectedIds.length}</Button>}
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4"/>} onClick={exportCSV}>Export CSV</Button>
          <Button icon={<Plus className="w-4 h-4"/>} onClick={()=>{setForm(DEFAULT_FORM);setCreateOpen(true);}}>Add Transaction</Button>
        </>}
      />

      {overdue.length > 0 && <div className="mb-4"><AlertBanner type="error" title={`${overdue.length} overdue payment${overdue.length>1?'s':''}`} message={`${fmtCur(overdue.reduce((a,t)=>a+t.amount,0))} overdue. Act now to avoid penalties.`} /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
        <StatCard label="Total Income" value={fmtCur(income)} color="green" icon={<TrendingUp className="w-5 h-5"/>} change={18} changeType="up" />
        <StatCard label="Total Expense" value={fmtCur(expense)} color="red" icon={<TrendingDown className="w-5 h-5"/>} change={5} changeType="up" />
        <StatCard label="Net Profit" value={fmtCur(netProfit)} color={netProfit>=0?'blue':'red'} change={25} changeType="up" />
        <StatCard label="Profit Margin" value={`${margin}%`} color="purple" subtitle={`${pending.length} pending`} />
        <StatCard label="CapEx" value={fmtCur(capex)} color="amber" subtitle="Long-term assets" />
      </div>

      <div className="mb-5">
        <Tabs tabs={[{value:'overview',label:'Overview'},{value:'transactions',label:'Transactions',count:transactions.length},{value:'analytics',label:'Analytics'},{value:'budgets',label:'Budgets'},{value:'invoices',label:'💳 Invoices'},{value:'cashflow',label:'📊 Cash Flow'},{value:'profitloss',label:'📈 P&L Statement'},{value:'taxes',label:'🧾 Tax Planner'},{value:'invoice_builder',label:'🧾 Invoice Builder'},{value:'multicurrency',label:'💱 Multi-Currency'},{value:'payables',label:'📋 Accounts Payable'}]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* OVERVIEW */}
      {tab==='overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Monthly P&L" headerRight={
              <div className="flex gap-1 bg-[rgb(var(--c-bg))] p-0.5 rounded-lg border border-[rgb(var(--c-border))]">
                {['6m','12m'].map(p=><button key={p} onClick={()=>setChartPeriod(p)} className={`px-2 py-1 rounded-md text-[10px] font-bold transition ${chartPeriod===p?'bg-[rgb(var(--c-surface))] shadow-sm text-[rgb(var(--c-text))]':'text-[rgb(var(--c-muted))]'}`}>{p}</button>)}
              </div>
            }>
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={chartPeriod==='6m'?mockMonthly.slice(-6):mockMonthly}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CT/>}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <ReferenceLine y={0} stroke="rgb(var(--c-border))"/>
                  <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4,4,0,0]} barSize={14}/>
                  <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4,4,0,0]} barSize={14}/>
                  <Line type="monotone" dataKey="profit" name="Net Profit" stroke="#3b82f6" strokeWidth={2.5} dot={false}/>
                </ComposedChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Expense Breakdown">
              <div className="flex items-center gap-4">
                <PieChart width={110} height={110}>
                  <Pie data={expenseByCategory} cx={50} cy={50} innerRadius={30} outerRadius={50} dataKey="value" strokeWidth={0} paddingAngle={2}>
                    {expenseByCategory.map((e,i)=><Cell key={i} fill={e.color}/>)}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1.5">
                  {expenseByCategory.map(c=>(
                    <div key={c.name} className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:c.color}}/>
                      <span className="flex-1 truncate text-[rgb(var(--c-text))]">{c.name}</span>
                      <span className="font-bold text-[rgb(var(--c-muted))]">{fmtCur(c.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>
          </div>

          <DataCard title="P&L by Field">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={byField} barSize={20}>
                <XAxis dataKey="field" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`}/>
                <Tooltip content={<CT/>}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4,4,0,0]}/>
                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4,4,0,0]}/>
                <Bar dataKey="profit" name="Profit" fill="#3b82f6" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>

          {pending.length > 0 && (
            <DataCard title={`Pending Payments (${pending.length})`} headerRight={<Badge color="amber">{fmtCur(pending.reduce((a,t)=>a+t.amount,0))}</Badge>}>
              <div className="space-y-2">
                {pending.slice(0,5).map(t=>(
                  <div key={t._id} className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                    <div>
                      <p className="text-sm font-semibold text-[rgb(var(--c-text))]">{t.description}</p>
                      <p className="text-xs text-[rgb(var(--c-muted))]">{t.vendor||'—'} · {new Date(t.date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-amber-600">{fmtCur(t.amount)}</p>
                      <Button variant="ghost" size="xs" onClick={()=>{setTransactions(p=>p.map(x=>x._id===t._id?{...x,paymentStatus:'paid'}:x));toast.success('Marked as paid!');}}>Mark paid</Button>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          )}
        </div>
      )}

      {/* TRANSACTIONS */}
      {tab==='transactions' && (<>
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 mb-4 flex flex-wrap gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search description, vendor, invoice..." className="flex-1 min-w-52"/>
          <Select value={filterType} onChange={e=>setFilterType(e.target.value)} className="w-28"><option value="">All Types</option><option value="income">Income</option><option value="expense">Expense</option></Select>
          <Select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="w-28"><option value="">All Status</option>{PAY_STATUSES.map(s=><option key={s} className="capitalize">{s}</option>)}</Select>
          <Select value={filterField} onChange={e=>setFilterField(e.target.value)} className="w-28"><option value="">All Fields</option>{FIELDS.map(f=><option key={f}>{f}</option>)}</Select>
          {(search||filterType||filterStatus||filterField) && <Button variant="ghost" size="sm" onClick={()=>{setSearch('');setFilterType('');setFilterStatus('');setFilterField('');}}>Clear</Button>}
          <span className="text-xs text-[rgb(var(--c-muted))] self-center">{filtered.length} results</span>
        </div>
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-sm overflow-hidden">
          <Table columns={columns} data={filtered.slice((page-1)*20,page*20)} onRowClick={openDetail} sortBy={sortBy} sortDir={sortDir} onSort={handleSort} emptyIcon="💰" emptyMessage="No transactions found."
            selectedIds={selectedIds}
            onSelectAll={checked=>setSelectedIds(checked?filtered.slice((page-1)*20,page*20).map(t=>t._id):[])}
            onSelectRow={(id,checked)=>setSelectedIds(p=>checked?[...p,id]:p.filter(x=>x!==id))} />
          <div className="px-4"><Pagination page={page} pages={Math.ceil(filtered.length/20)} total={filtered.length} limit={20} onChange={setPage}/></div>
        </div>
      </>)}

      {/* ANALYTICS */}
      {tab==='analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Income Sources">
              <div className="space-y-3">
                {incomeByCategory.map(c=>(
                  <div key={c.name}>
                    <div className="flex justify-between text-xs mb-1"><span className="font-semibold text-[rgb(var(--c-text))]">{c.name}</span><span className="font-bold text-green-600">{fmtCur(c.value)}</span></div>
                    <ProgressBar value={c.value} max={income||1} color="green" height="h-1.5"/>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="Top Expenses">
              <div className="space-y-3">
                {expenseByCategory.map((c,i)=>(
                  <div key={c.name}>
                    <div className="flex justify-between text-xs mb-1"><span className="font-semibold text-[rgb(var(--c-text))]">{c.name}</span><span className="font-bold" style={{color:c.color}}>{fmtCur(c.value)}</span></div>
                    <ProgressBar value={c.value} max={expense||1} color={['red','orange','amber','green','blue','purple'][i]} height="h-1.5"/>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
          <DataCard title="Income vs Expense Trend">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={mockMonthly}>
                <defs>
                  <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient>
                  <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
                <Tooltip content={<CT/>}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <Area type="monotone" dataKey="income" name="Income" stroke="#22c55e" fill="url(#gI)" strokeWidth={2}/>
                <Area type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" fill="url(#gE)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {/* BUDGETS */}
      {tab==='budgets' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {mockBudgets.map(b=>(
              <DataCard key={b.name} title={b.name} headerRight={<Badge color={b.used/b.total>1?'red':b.used/b.total>0.8?'amber':'green'} size="xs">{Math.round(b.used/b.total*100)}% used</Badge>}>
                <p className="text-2xl font-extrabold text-[rgb(var(--c-text))] mb-1">{fmtCur(b.used)} <span className="text-sm font-medium text-[rgb(var(--c-muted))]">/ {fmtCur(b.total)}</span></p>
                <ProgressBar value={b.used} max={b.total} color={b.used/b.total>1?'red':b.used/b.total>0.8?'amber':'green'} height="h-2.5 mt-2"/>
                <p className="text-xs text-[rgb(var(--c-muted))] mt-2">Remaining: {fmtCur(b.total-b.used)}</p>
              </DataCard>
            ))}
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-5 text-center">
            <p className="text-2xl mb-2">📊</p>
            <p className="font-bold text-green-800 dark:text-green-300">Full Budget Builder Coming Soon</p>
            <p className="text-sm text-green-600 dark:text-green-400 mt-1">Set income targets, expense limits, and get AI-powered spending recommendations</p>
          </div>
        </div>
      )}

      {/* INVOICES TAB */}
      {tab === 'invoices' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Invoiced','$28,400','blue'],['Paid','$19,200','green'],['Outstanding','$7,400','amber'],['Overdue','$1,800','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c} />)}
          </div>
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">{['Invoice #','Buyer','Crop / Service','Amount','Date','Due','Status','Action'].map(h=><th key={h} className="px-3 py-2.5 text-left font-bold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-[rgb(var(--c-border))]">
                {[
                  {id:'INV-001',buyer:'Lagos Grain Exchange',item:'Rice 2,800kg',amount:'$1,260',date:'2023-09-28',due:'2023-10-28',status:'paid'},
                  {id:'INV-002',buyer:'West Africa Foods Ltd',item:'Tomato 1,500kg',amount:'$675',date:'2023-10-01',due:'2023-10-15',status:'paid'},
                  {id:'INV-003',buyer:'Shoprite Nigeria',item:'Cabbage 3,000kg',amount:'$960',date:'2023-10-05',due:'2023-10-20',status:'outstanding'},
                  {id:'INV-004',buyer:'Jumia Food',item:'Chilli 800kg',amount:'$1,440',date:'2023-10-08',due:'2023-10-23',status:'outstanding'},
                  {id:'INV-005',buyer:'Local Market',item:'Mixed vegetables',amount:'$340',date:'2023-09-15',due:'2023-09-30',status:'overdue'},
                  {id:'INV-006',buyer:'Export Nigeria',item:'Rice 5,000kg',amount:'$2,250',date:'2023-10-10',due:'2023-11-09',status:'draft'},
                ].map(inv=>(
                  <tr key={inv.id} className="hover:bg-[rgb(var(--c-bg))] transition cursor-pointer">
                    <td className="px-3 py-3 font-mono font-extrabold text-green-600">{inv.id}</td>
                    <td className="px-3 py-3 font-semibold text-[rgb(var(--c-text))]">{inv.buyer}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{inv.item}</td>
                    <td className="px-3 py-3 font-extrabold text-[rgb(var(--c-text))]">{inv.amount}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{inv.date}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{inv.due}</td>
                    <td className="px-3 py-3"><Badge color={inv.status==='paid'?'green':inv.status==='overdue'?'red':inv.status==='draft'?'gray':'amber'} dot size="xs">{inv.status}</Badge></td>
                    <td className="px-3 py-3"><div className="flex gap-1"><button onClick={()=>toast.success(`Opening ${inv.id}...`)} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-blue-500 hover:bg-blue-50 transition"><Eye className="w-3.5 h-3.5"/></button><button onClick={()=>toast.success('Invoice downloaded!')} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:text-green-500 hover:bg-green-50 transition"><Download className="w-3.5 h-3.5"/></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CASH FLOW TAB */}
      {tab === 'cashflow' && (
        <div className="space-y-5">
          <DataCard title="12-Month Cash Flow — Income vs Expenses vs Net">
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={[
                {month:'Oct 22',income:8200,expense:3100,net:5100},{month:'Nov 22',income:7800,expense:2900,net:4900},
                {month:'Dec 22',income:9100,expense:4200,net:4900},{month:'Jan 23',income:6400,expense:3800,net:2600},
                {month:'Feb 23',income:7200,expense:3200,net:4000},{month:'Mar 23',income:10500,expense:4800,net:5700},
                {month:'Apr 23',income:9800,expense:3600,net:6200},{month:'May 23',income:12400,expense:5100,net:7300},
                {month:'Jun 23',income:11200,expense:4400,net:6800},{month:'Jul 23',income:13600,expense:5800,net:7800},
                {month:'Aug 23',income:11800,expense:4200,net:7600},{month:'Sep 23',income:12840,expense:3100,net:9740},
              ]}>
                <XAxis dataKey="month" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}K`}/>
                <Tooltip content={({active,payload,label})=>active&&payload?.length?<div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p=><p key={p.name} style={{color:p.color||p.stroke||'#22c55e'}}>{p.name}: <strong>${p.value?.toLocaleString()}</strong></p>)}</div>:null}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                <Bar dataKey="income" name="Income" fill="#22c55e" fillOpacity={0.7} radius={[3,3,0,0]} barSize={14}/>
                <Bar dataKey="expense" name="Expenses" fill="#ef4444" fillOpacity={0.7} radius={[3,3,0,0]} barSize={14}/>
                <Line type="monotone" dataKey="net" name="Net Profit" stroke="#3b82f6" strokeWidth={2.5} dot={{r:3}}/>
                <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="3 3"/>
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Top Revenue Sources">
              <div className="space-y-3">
                {[['Rice Sales','$5,600',45,'green'],['Tomato Sales','$2,800',22,'red'],['Chilli Sales','$2,100',17,'orange'],['Cassava Sales','$1,400',11,'purple'],['Labour Hire','$620',5,'blue']].map(([n,v,p,c])=>(
                  <div key={n} className="flex items-center gap-3"><p className="text-xs font-semibold text-[rgb(var(--c-text))] w-32 truncate">{n}</p><div className="flex-1"><ProgressBar value={p} max={100} color={c} height="h-2"/></div><p className="text-xs font-extrabold text-[rgb(var(--c-text))] w-14 text-right">{v}</p></div>
                ))}
              </div>
            </DataCard>
            <DataCard title="Top Expense Categories">
              <div className="space-y-3">
                {[['Fertilizer','$1,200',39,'amber'],['Labour','$820',26,'blue'],['Pesticides','$480',15,'red'],['Irrigation','$340',11,'teal'],['Transport','$260',8,'gray']].map(([n,v,p,c])=>(
                  <div key={n} className="flex items-center gap-3"><p className="text-xs font-semibold text-[rgb(var(--c-text))] w-32 truncate">{n}</p><div className="flex-1"><ProgressBar value={p} max={100} color={c} height="h-2"/></div><p className="text-xs font-extrabold text-[rgb(var(--c-text))] w-14 text-right">{v}</p></div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* P&L STATEMENT TAB */}
      {tab === 'profitloss' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Gross Revenue','$148,420','green'],['Total Expenses','$89,640','red'],['Net Profit','$58,780','teal'],['Profit Margin','39.6%','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="Profit & Loss Statement — Oct 2023 YTD" headerRight={<Button size="xs" onClick={() => toast.success('Exporting P&L...')}>Export PDF</Button>}>
            <div className="space-y-2">
              <div className="bg-green-50 dark:bg-green-900/10 rounded-xl p-4">
                <p className="text-xs font-extrabold text-green-700 mb-3 uppercase">Revenue</p>
                {[['Crop Sales','$112,800'],['Livestock Sales','$18,200'],['Contract Farming','$9,400'],['Grants Received','$8,020']].map(([l,v]) => (
                  <div key={l} className="flex justify-between text-xs py-1 border-b border-green-200/50"><span className="text-green-800">{l}</span><span className="font-bold text-green-700">{v}</span></div>
                ))}
                <div className="flex justify-between text-sm font-extrabold text-green-700 pt-2 mt-1 border-t-2 border-green-300"><span>TOTAL REVENUE</span><span>$148,420</span></div>
              </div>
              <div className="bg-red-50 dark:bg-red-900/10 rounded-xl p-4">
                <p className="text-xs font-extrabold text-red-700 mb-3 uppercase">Expenses</p>
                {[['Seeds & Inputs','$28,400'],['Labour','$22,100'],['Equipment & Fuel','$14,800'],['Fertilizer','$11,200'],['Pesticides','$6,400'],['Irrigation','$4,100'],['Transport','$2,640']].map(([l,v]) => (
                  <div key={l} className="flex justify-between text-xs py-1 border-b border-red-200/50"><span className="text-red-800">{l}</span><span className="font-bold text-red-600">{v}</span></div>
                ))}
                <div className="flex justify-between text-sm font-extrabold text-red-700 pt-2 mt-1 border-t-2 border-red-300"><span>TOTAL EXPENSES</span><span>$89,640</span></div>
              </div>
              <div className="bg-[rgb(var(--c-surface))] border-2 border-green-400 rounded-xl p-4">
                <div className="flex justify-between text-xl font-extrabold text-green-700"><span>NET PROFIT</span><span>$58,780</span></div>
                <p className="text-xs text-green-600 mt-1">Profit Margin: 39.6% · EBITDA: $64,200</p>
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {/* TAX PLANNER TAB */}
      {tab === 'taxes' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Taxable Income','$58,780','blue'],['VAT Collected','$8,420','amber'],['Est. Tax Liability','$14,695','red'],['Tax Payments Made','$8,200','green']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🧾 Tax Obligations — FY 2023">
              <div className="space-y-3">
                {[{tax:'Company Income Tax (CIT)',rate:'30%',base:'$58,780',liability:'$14,695',status:'pending',due:'2024-03-31'},{tax:'Value Added Tax (VAT)',rate:'7.5%',base:'$112,800',liability:'$8,460',status:'partial',due:'Monthly'},{tax:'Withholding Tax',rate:'10%',base:'$18,200',liability:'$1,820',status:'paid',due:'2023-10-31'},{tax:'Capital Gains Tax',rate:'10%',base:'$0',liability:'$0',status:'nil',due:'N/A'}].map(t => (
                  <div key={t.tax} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex-1"><p className="font-bold text-xs">{t.tax}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">{t.rate} · Base: {t.base} · Due: {t.due}</p></div>
                    <div className="text-right"><p className="font-extrabold text-sm">{t.liability}</p><Badge color={t.status==='paid'?'green':t.status==='nil'?'gray':t.status==='partial'?'amber':'red'} size="xs">{t.status}</Badge></div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📋 Tax Deductions Available">
              <div className="space-y-3">
                {[{item:'Agricultural Inputs (100% deductible)',amount:'$46,100'},{item:'Equipment Depreciation (20% p.a.)',amount:'$8,400'},{item:'Research & Development',amount:'$2,100'},{item:'Employee Training',amount:'$1,200'},{item:'Export Incentives',amount:'$4,800'}].map(d => (
                  <div key={d.item} className="flex items-center justify-between p-2.5 bg-green-50 dark:bg-green-900/10 rounded-xl">
                    <span className="text-xs text-green-800">{d.item}</span>
                    <span className="font-extrabold text-sm text-green-700">{d.amount}</span>
                  </div>
                ))}
                <div className="flex justify-between p-3 bg-green-100 dark:bg-green-900/20 rounded-xl border border-green-300">
                  <span className="font-extrabold text-xs text-green-800">Total Deductions</span>
                  <span className="font-extrabold text-sm text-green-700">$62,600</span>
                </div>
                <Button size="sm" fullWidth onClick={() => toast.success('Generating tax report...')}>Generate Tax Report</Button>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* INVOICE BUILDER TAB - v10 */}
      {tab === 'invoice_builder' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Invoiced','$48,920','green'],['Paid Invoices','$41,200','teal'],['Outstanding','$7,720','amber'],['Overdue','$2,100','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📄 Invoice Registry" headerRight={<Button size="xs" icon={<Plus className="w-3 h-3"/>} onClick={() => toast.success('Invoice builder opened!')}>New Invoice</Button>}>
              <div className="space-y-2">
                {[
                  { id:'INV-2023-041', client:'Shoprite Nigeria', amount:4200, date:'2023-10-10', due:'2023-10-24', status:'paid', items:3 },
                  { id:'INV-2023-042', client:'SpiceWorld Export', amount:5600, date:'2023-10-01', due:'2023-10-15', status:'paid', items:1 },
                  { id:'INV-2023-043', client:'Fresh Foods Ltd', amount:3100, date:'2023-09-25', due:'2023-10-09', status:'overdue', items:2 },
                  { id:'INV-2023-044', client:'Mile 12 Cooperative', amount:1820, date:'2023-10-12', due:'2023-10-26', status:'pending', items:4 },
                  { id:'INV-2023-045', client:'FGN School Feeding', amount:2900, date:'2023-10-14', due:'2023-10-28', status:'draft', items:2 },
                ].map(inv => (
                  <div key={inv.id} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl hover:bg-[rgb(var(--c-border))]/20 transition cursor-pointer" onClick={() => toast.success(`Opening ${inv.id}...`)}>
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 text-[10px] font-extrabold shrink-0">INV</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-xs text-[rgb(var(--c-text))] truncate">{inv.id} · {inv.client}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{inv.items} items · Issued: {inv.date} · Due: {inv.due}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-extrabold text-sm">${inv.amount.toLocaleString()}</p>
                      <Badge color={inv.status==='paid'?'green':inv.status==='overdue'?'red':inv.status==='draft'?'gray':'amber'} size="xs">{inv.status}</Badge>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={e => {e.stopPropagation(); toast.success(`PDF generated for ${inv.id}`);}} className="p-1.5 rounded-lg hover:bg-[rgb(var(--c-border))]/40 text-[rgb(var(--c-muted))] hover:text-blue-600 text-[10px]">PDF</button>
                      <button onClick={e => {e.stopPropagation(); toast.success(`Email sent for ${inv.id}`);}} className="p-1.5 rounded-lg hover:bg-[rgb(var(--c-border))]/40 text-[rgb(var(--c-muted))] hover:text-green-600 text-[10px]">Send</button>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🔧 Quick Invoice Builder">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Client Name"><Input placeholder="e.g. Shoprite Nigeria"/></FormField>
                  <FormField label="Due Date"><Input type="date"/></FormField>
                </div>
                <FormField label="Invoice Items">
                  <div className="space-y-2">
                    {[{desc:'Rice IR64 (50kg bags)',qty:20,price:192},{desc:'Delivery & Handling',qty:1,price:80}].map((item,i) => (
                      <div key={i} className="grid grid-cols-5 gap-2 text-xs p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                        <span className="col-span-2 font-medium truncate">{item.desc}</span>
                        <span className="text-center text-[rgb(var(--c-muted))]">×{item.qty}</span>
                        <span className="text-center">${item.price}</span>
                        <span className="text-right font-bold text-green-600">${item.qty*item.price}</span>
                      </div>
                    ))}
                    <button onClick={() => toast.success('Add item row opened')} className="w-full text-[10px] text-blue-600 font-bold hover:underline py-1">+ Add Item</button>
                  </div>
                </FormField>
                <div className="flex justify-between text-sm font-extrabold p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <span>Total Invoice</span><span className="text-green-600">$4,040.00</span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => toast.success('Invoice created!')}>Generate Invoice</Button>
                  <Button size="sm" variant="secondary" onClick={() => toast.success('Saved as draft')}>Save Draft</Button>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* MULTI-CURRENCY TAB - v10 */}
      {tab === 'multicurrency' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💱 Multi-Currency Accounting" message="All transactions are stored in their original currency and converted to USD (base currency) using live exchange rates." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['USD Balance','$28,420','green'],['NGN Balance','₦14,200,000','blue'],['EUR Balance','€2,100','teal'],['Total (USD equiv.)','$46,760','purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📈 Live Exchange Rates" headerRight={<LiveBadge label="Live" color="green"/>}>
              <div className="space-y-3">
                {[
                  { pair:'USD/NGN', rate:1620.50, change:+0.8, direction:'up' },
                  { pair:'USD/EUR', rate:0.924, change:-0.3, direction:'down' },
                  { pair:'USD/GBP', rate:0.787, change:+0.1, direction:'up' },
                  { pair:'USD/ZAR', rate:18.74, change:-0.5, direction:'down' },
                  { pair:'USD/GHS', rate:12.18, change:+1.2, direction:'up' },
                ].map(r => (
                  <div key={r.pair} className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div><p className="font-extrabold text-xs">{r.pair}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Last updated: 2 min ago</p></div>
                    <div className="text-right">
                      <p className="font-extrabold text-sm">{r.rate}</p>
                      <p className={`text-[10px] font-bold ${r.direction==='up'?'text-green-600':'text-red-500'}`}>{r.direction==='up'?'↑':'↓'} {Math.abs(r.change)}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="💱 Currency Converter">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Amount"><Input type="number" defaultValue="1000" prefix="$"/></FormField>
                  <FormField label="From"><Select><option>USD</option><option>NGN</option><option>EUR</option><option>GBP</option></Select></FormField>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-4 text-center">
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mb-1">Converted to NGN</p>
                    <p className="text-2xl font-black text-green-600">₦1,620,500</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">Rate: 1 USD = 1,620.50 NGN</p>
                  </div>
                  <div className="space-y-2">
                    <Button size="sm" fullWidth onClick={() => toast.success('Conversion saved to transaction')}>Apply to Transaction</Button>
                    <Button size="sm" variant="secondary" fullWidth onClick={() => toast.success('Rate history opened')}>View Rate History</Button>
                  </div>
                </div>
                <DataCard title="Recent FX Gains/Losses">
                  <div className="space-y-2">
                    {[{desc:'Export payment USD→NGN',gain:'+$240',date:'Oct 12'},{desc:'Equipment import NGN→USD',gain:'-$85',date:'Sep 28'},{desc:'Grant disbursement EUR→USD',gain:'+$42',date:'Sep 15'}].map(r => (
                      <div key={r.desc} className="flex justify-between text-xs"><span className="text-[rgb(var(--c-muted))]">{r.date} · {r.desc}</span><span className={`font-bold ${r.gain.startsWith('+')?'text-green-600':'text-red-500'}`}>{r.gain}</span></div>
                    ))}
                  </div>
                </DataCard>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* ACCOUNTS PAYABLE TAB - v10 */}
      {tab === 'payables' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Payable','$9,420','red'],['Due This Week','$3,200','amber'],['Overdue','$2,100','red'],['Avg Payment Days','14 days','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📋 Accounts Payable Aging Report">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                  {['Vendor','Invoice','Amount','Issue Date','Due Date','Age (Days)','Status','Action'].map(h => <th key={h} className="px-3 py-2.5 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { vendor:'AgriChem Lagos', inv:'PO-0048', amount:768, issued:'2023-10-08', due:'2023-10-22', age:7, status:'current' },
                    { vendor:'IrriTech Systems', inv:'IT-009', amount:450, issued:'2023-09-15', due:'2023-09-29', age:30, status:'overdue' },
                    { vendor:'FarmChem Abuja', inv:'RC-2023-48', amount:222, issued:'2023-09-20', due:'2023-10-04', age:25, status:'overdue' },
                    { vendor:'FastTruck Logistics', inv:'FT-2023-81', amount:180, issued:'2023-10-10', due:'2023-10-24', age:5, status:'current' },
                    { vendor:'AgroEquip Ltd', inv:'AE-INV-028', amount:1480, issued:'2023-10-01', due:'2023-10-31', age:14, status:'pending' },
                    { vendor:'Seed Depot Nigeria', inv:'SD-2023-112', amount:340, issued:'2023-10-05', due:'2023-10-19', age:10, status:'current' },
                  ].map(p => (
                    <tr key={p.inv} className={`hover:bg-[rgb(var(--c-bg))] transition ${p.status==='overdue'?'bg-red-50/30 dark:bg-red-900/5':''}`}>
                      <td className="px-3 py-2.5 font-bold">{p.vendor}</td>
                      <td className="px-3 py-2.5 font-mono text-[10px] text-blue-600">{p.inv}</td>
                      <td className="px-3 py-2.5 font-extrabold">${p.amount.toLocaleString()}</td>
                      <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{p.issued}</td>
                      <td className="px-3 py-2.5 text-[rgb(var(--c-muted))]">{p.due}</td>
                      <td className={`px-3 py-2.5 font-bold ${p.age > 14 ? 'text-red-600' : p.age > 7 ? 'text-amber-600' : 'text-green-600'}`}>{p.age}d</td>
                      <td className="px-3 py-2.5"><Badge color={p.status==='current'?'green':p.status==='overdue'?'red':'amber'} dot size="xs">{p.status}</Badge></td>
                      <td className="px-3 py-2.5"><button onClick={() => toast.success(`Payment initiated for ${p.inv}`)} className="text-[10px] text-blue-600 font-bold hover:underline">Pay Now</button></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                  <tr><td colSpan={2} className="px-3 py-2.5 font-extrabold text-xs">TOTAL OUTSTANDING</td><td className="px-3 py-2.5 font-extrabold text-red-600">$3,440</td><td colSpan={5}/></tr>
                </tfoot>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      <Modal isOpen={createOpen} onClose={()=>setCreateOpen(false)} title="Add Transaction" subtitle="Record income or expense" size="lg"><TransactionForm onSave={handleCreate} label="Save Transaction"/></Modal>
      <Modal isOpen={editOpen} onClose={()=>setEditOpen(false)} title="Edit Transaction" subtitle={selected?.description} size="lg"><TransactionForm onSave={handleEdit} label="Save Changes"/></Modal>

      <Modal isOpen={detailOpen} onClose={()=>setDetailOpen(false)} title={selected?.description} subtitle={`${selected?.category} · ${selected?.date}`} size="md">
        {selected && (
          <div className="space-y-4">
            <div className={`text-center p-5 rounded-2xl ${selected.type==='income'?'bg-green-50 dark:bg-green-900/20':'bg-red-50 dark:bg-red-900/20'}`}>
              <p className={`text-4xl font-extrabold ${selected.type==='income'?'text-green-600':'text-red-500'}`}>{selected.type==='income'?'+':'-'}{fmtCur(selected.amount,selected.currency)}</p>
              {selected.taxRate>0 && <p className="text-xs text-[rgb(var(--c-muted))] mt-1">Incl. {selected.taxRate}% tax = {fmtCur(selected.amount*selected.taxRate/100,selected.currency)}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Type',<Badge color={selected.type==='income'?'green':'red'}>{selected.type}</Badge>],['Status',<Badge color={statusColor[selected.paymentStatus]||'gray'} dot>{selected.paymentStatus}</Badge>],['Date',new Date(selected.date).toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'})],['Vendor',selected.vendor||'—'],['Invoice',selected.invoiceNumber||'—'],['Payment',selected.paymentMethod?.replace('_',' ')],['Field',selected.fieldName||'General'],['Category',selected.category||'—'],['Currency',selected.currency||'USD'],['CapEx',selected.isCapitalExpenditure?'Yes':'No']].map(([l,v])=>(
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                  <p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase mb-1">{l}</p>
                  <div className="text-sm font-semibold text-[rgb(var(--c-text))]">{v}</div>
                </div>
              ))}
            </div>
            {selected.notes && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-xs text-[rgb(var(--c-muted))]">{selected.notes}</div>}
            <div className="flex gap-2">
              <Button icon={<Edit className="w-4 h-4"/>} onClick={()=>{setDetailOpen(false);openEdit(selected);}}>Edit</Button>
              <Button variant="danger" icon={<Trash2 className="w-4 h-4"/>} onClick={()=>setDeleteOpen(true)}>Delete</Button>
              {selected.paymentStatus==='pending'&&<Button variant="success" onClick={()=>{setTransactions(p=>p.map(t=>t._id===selected._id?{...t,paymentStatus:'paid'}:t));setDetailOpen(false);toast.success('Marked as paid!');}}>Mark Paid</Button>}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={()=>setDeleteOpen(false)} onConfirm={handleDelete} loading={deleting} title="Delete Transaction" message={`Delete "${selected?.description}"? This cannot be undone.`}/>
      <ConfirmDialog isOpen={bulkDeleteOpen} onClose={()=>setBulkDeleteOpen(false)} onConfirm={handleBulkDelete} title={`Delete ${selectedIds.length} Transactions`} message="This will permanently delete all selected records." confirmLabel="Delete All"/>
      {/* CASH FLOW — v11 */}
      {tab === 'cashflow' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Operating Cash Flow','$28,420','green'],['Free Cash Flow','$14,260','teal'],['Cash Burn Rate','$4,200/mo','amber'],['Runway','6.8 months','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📈 12-Month Cash Flow Projection">
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={[
                  {month:'Jan',inflow:12400,outflow:8200,net:4200},{month:'Feb',inflow:10800,outflow:9100,net:1700},
                  {month:'Mar',inflow:14200,outflow:8400,net:5800},{month:'Apr',inflow:16800,outflow:9200,net:7600},
                  {month:'May',inflow:21400,outflow:11800,net:9600},{month:'Jun',inflow:18200,outflow:10400,net:7800},
                  {month:'Jul',inflow:15600,outflow:9800,net:5800},{month:'Aug',inflow:14800,outflow:9400,net:5400},
                  {month:'Sep',inflow:19200,outflow:10200,net:9000},{month:'Oct',inflow:22800,outflow:11400,net:11400},
                  {month:'Nov',inflow:17400,outflow:10800,net:6600},{month:'Dec',inflow:13200,outflow:9600,net:3600},
                ]}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tickFormatter={v=>`$${v/1000}k`} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip formatter={(v)=>`$${v.toLocaleString()}`}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Bar dataKey="inflow" name="Cash In" fill="#22c55e" fillOpacity={0.8} radius={[3,3,0,0]} barSize={12}/>
                  <Bar dataKey="outflow" name="Cash Out" fill="#ef4444" fillOpacity={0.8} radius={[3,3,0,0]} barSize={12}/>
                  <Line type="monotone" dataKey="net" name="Net" stroke="#3b82f6" strokeWidth={2} dot={{r:3}}/>
                </ComposedChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="📋 Cash Flow Statement — October 2023">
              <div className="space-y-1">
                <p className="text-[10px] font-extrabold uppercase text-green-600 mb-2">INFLOWS</p>
                {[
                  { label:'Crop Sales — Rice & Cabbage', amount:14200 },
                  { label:'Livestock Sales — 3 cattle', amount:4800 },
                  { label:'Carbon Credit Payment', amount:1400 },
                  { label:'Government Grant Disbursement', amount:2400 },
                ].map(r => (
                  <div key={r.label} className="flex justify-between text-xs py-1.5 border-b border-[rgb(var(--c-border))]">
                    <span className="text-[rgb(var(--c-muted))]">{r.label}</span>
                    <span className="font-bold text-green-600">+${r.amount.toLocaleString()}</span>
                  </div>
                ))}
                <div className="flex justify-between text-xs py-1.5 font-extrabold border-b-2 border-[rgb(var(--c-border))]">
                  <span>Total Inflows</span><span className="text-green-600">+$22,800</span>
                </div>
                <p className="text-[10px] font-extrabold uppercase text-red-500 my-2">OUTFLOWS</p>
                {[
                  { label:'Inputs (fertilizer, chemicals)', amount:4200 },
                  { label:'Labour & salaries', amount:3800 },
                  { label:'Equipment fuel & maintenance', amount:1600 },
                  { label:'Loan repayment', amount:1800 },
                ].map(r => (
                  <div key={r.label} className="flex justify-between text-xs py-1.5 border-b border-[rgb(var(--c-border))]">
                    <span className="text-[rgb(var(--c-muted))]">{r.label}</span>
                    <span className="font-bold text-red-500">-${r.amount.toLocaleString()}</span>
                  </div>
                ))}
                <div className="flex justify-between text-xs py-1.5 font-extrabold border-b-2 border-[rgb(var(--c-border))]">
                  <span>Total Outflows</span><span className="text-red-500">-$11,400</span>
                </div>
                <div className="flex justify-between text-sm py-2 font-extrabold text-blue-600">
                  <span>Net Cash Flow</span><span>+$11,400</span>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* BUDGETING — v11 */}
      {tab === 'budgeting' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div><h3 className="font-extrabold">🎯 Annual Farm Budget — FY 2023/24</h3><p className="text-xs text-[rgb(var(--c-muted))]">Track budget vs actual spending across all departments</p></div>
            <Button size="sm" onClick={() => toast.success('Budget draft saved')}>Save Budget</Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Budget','$148,000','blue'],['Spent to Date','$92,400','amber'],['Remaining','$55,600','green'],['Variance','+$8,200 under','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="📊 Budget vs Actual by Category">
            <div className="space-y-4">
              {[
                { cat:'Seeds & Planting', budget:24000, actual:21200, pct:88 },
                { cat:'Fertilizer & Chemicals', budget:32000, actual:28400, pct:89 },
                { cat:'Irrigation & Water', budget:18000, actual:14800, pct:82 },
                { cat:'Labour & Wages', budget:28000, actual:31200, pct:111, over:true },
                { cat:'Equipment & Fuel', budget:16000, actual:13600, pct:85 },
                { cat:'Pest & Disease Control', budget:8000, actual:6800, pct:85 },
                { cat:'Logistics & Transport', budget:10000, actual:9400, pct:94 },
                { cat:'Admin & Overhead', budget:12000, actual:7000, pct:58 },
              ].map(b => (
                <div key={b.cat}>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-semibold">{b.cat}</span>
                    <div className="flex gap-3 items-center">
                      <span className="text-[rgb(var(--c-muted))]">Budget: ${b.budget.toLocaleString()}</span>
                      <span className={`font-bold ${b.over ? 'text-red-500' : 'text-green-600'}`}>Actual: ${b.actual.toLocaleString()}</span>
                      <Badge color={b.over ? 'red' : b.pct > 90 ? 'amber' : 'green'} size="xs">{b.pct}%</Badge>
                    </div>
                  </div>
                  <ProgressBar value={Math.min(b.actual, b.budget)} max={b.budget} color={b.over ? 'red' : b.pct > 90 ? 'amber' : 'green'} height="h-2"/>
                  {b.over && <p className="text-[9px] text-red-500 mt-0.5">⚠️ ${(b.actual - b.budget).toLocaleString()} over budget — review labour cost allocation</p>}
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* TAX & VAT — v11 */}
      {tab === 'tax' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏛️ Nigerian Tax Compliance — Agrifuture Tax Module" message="Agricultural income tax rates, VAT obligations, and FIRS compliance for smallholder and commercial farmers in Nigeria." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Tax Year','2023 (Jan–Dec)','blue'],['Estimated Tax','₦2,840,000','amber'],['VAT Collected','₦1,204,000','teal'],['PAYE Deducted','₦480,000','purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Income Tax Computation — FY 2023">
              <div className="space-y-2 text-xs">
                {[
                  { label:'Gross Farm Revenue', amount:186400, type:'income' },
                  { label:'Less: Allowable Deductions', amount:-62800, type:'deduction' },
                  { label:'Less: Capital Allowances', amount:-18400, type:'deduction' },
                  { label:'Assessable Income', amount:105200, type:'total' },
                  { label:'Personal Relief (Agric. exempt. 30%)', amount:-31560, type:'deduction' },
                  { label:'Chargeable Income', amount:73640, type:'total' },
                  { label:'Income Tax @ 24%', amount:17673, type:'tax' },
                  { label:'Education Tax (2%)', amount:2073, type:'tax' },
                  { label:'Total Tax Liability', amount:19746, type:'final' },
                ].map(r => (
                  <div key={r.label} className={`flex justify-between py-1.5 border-b border-[rgb(var(--c-border))] ${r.type === 'final' ? 'font-extrabold text-sm border-t-2' : r.type === 'total' ? 'font-bold' : ''}`}>
                    <span className={r.type === 'deduction' ? 'text-[rgb(var(--c-muted))]' : 'text-[rgb(var(--c-text))]'}>{r.label}</span>
                    <span className={r.amount < 0 ? 'text-red-500' : r.type === 'tax' || r.type === 'final' ? 'text-amber-600' : 'text-green-600'}>
                      ₦{Math.abs(r.amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="📅 Tax Filing Calendar">
                <div className="space-y-2">
                  {[
                    { deadline:'Jan 31, 2024', obligation:'Annual Tax Return (FIRS Form A)', status:'upcoming', daysLeft:82 },
                    { deadline:'Oct 21, 2023', obligation:'Q3 VAT Return (VAT 002)', status:'due', daysLeft:6 },
                    { deadline:'Nov 10, 2023', obligation:'PAYE (Oct) Monthly Remittance', status:'upcoming', daysLeft:26 },
                    { deadline:'Dec 31, 2023', obligation:'Withholding Tax Annual Return', status:'upcoming', daysLeft:76 },
                    { deadline:'Sep 21, 2023', obligation:'Q2 VAT Return', status:'filed', daysLeft:0 },
                  ].map(t => (
                    <div key={t.obligation} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${t.status === 'filed' ? 'bg-green-500' : t.status === 'due' ? 'bg-red-500 animate-pulse' : 'bg-amber-400'}`}/>
                      <div className="flex-1">
                        <p className="text-xs font-semibold">{t.obligation}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">📅 {t.deadline}</p>
                      </div>
                      <Badge color={t.status === 'filed' ? 'green' : t.status === 'due' ? 'red' : 'amber'} size="xs">
                        {t.status === 'filed' ? '✓ Filed' : t.daysLeft <= 14 ? `${t.daysLeft}d left` : 'Upcoming'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="🧾 VAT Summary — Oct 2023">
                <div className="space-y-2 text-xs">
                  {[
                    { label:'Output VAT (Sales)', amount:124400, type:'positive' },
                    { label:'Input VAT (Purchases)', amount:-62200, type:'negative' },
                    { label:'VAT Payable to FIRS', amount:62200, type:'total' },
                  ].map(r => (
                    <div key={r.label} className="flex justify-between py-1.5 border-b border-[rgb(var(--c-border))]">
                      <span>{r.label}</span>
                      <span className={r.type === 'negative' ? 'text-red-500 font-bold' : r.type === 'total' ? 'font-extrabold text-amber-600' : 'text-green-600 font-bold'}>
                        {r.type === 'negative' ? '-' : '+'}₦{Math.abs(r.amount).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  <Button size="sm" fullWidth className="mt-3" onClick={() => toast.success('VAT return prepared for filing')}>Prepare VAT Return</Button>
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}


      {tab === 'working_capital' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⚡ Working Capital Management" message="Monitor cash conversion cycle, receivables aging, payables management, and liquidity ratios in real-time." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPICard title="Current Ratio" value="2.4" unit="x" trend="up" trendValue="+0.3" color="green" icon="💰" subtitle="Healthy (target >1.5)"/>
            <KPICard title="Cash Conversion Cycle" value="28" unit=" days" trend="up" trendValue="-4d" color="teal" icon="⚡" subtitle="Improving"/>
            <KPICard title="Receivables Outstanding" value="₦284K" trendValue="12 invoices" color="amber" icon="📄" subtitle="Avg age: 18 days"/>
            <KPICard title="Payables Due (30d)" value="₦148K" trendValue="5 suppliers" color="blue" icon="🏦" subtitle="On schedule"/>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📄 Receivables Aging Analysis">
              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-2 text-[9px] font-extrabold uppercase tracking-wider text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))] pb-2">
                  {['Customer','Amount','Age','Status'].map(h => <span key={h}>{h}</span>)}
                </div>
                {[
                  {cust:'FoodMart Superstores',amt:124000,age:8,status:'current',inv:'INV-2023-041'},
                  {cust:'Abuja Meat Co.',amt:84000,age:22,status:'due_soon',inv:'INV-2023-038'},
                  {cust:'SpiceWorld Nigeria',amt:48400,age:31,status:'overdue',inv:'INV-2023-034'},
                  {cust:'Emeka Butchery',amt:18200,age:5,status:'current',inv:'INV-2023-043'},
                  {cust:'Shoprite Nigeria',amt:9600,age:45,status:'overdue',inv:'INV-2023-029'},
                ].map(r => (
                  <div key={r.inv} className={`grid grid-cols-4 gap-2 text-xs py-2 items-center ${r.status === 'overdue' ? 'text-red-600' : ''}`}>
                    <div>
                      <p className="font-bold text-[10px] truncate">{r.cust}</p>
                      <p className="text-[8px] text-[rgb(var(--c-muted))]">{r.inv}</p>
                    </div>
                    <p className="font-extrabold">₦{r.amt.toLocaleString()}</p>
                    <p className={`font-bold ${r.age > 30 ? 'text-red-500' : r.age > 20 ? 'text-amber-500' : 'text-green-600'}`}>{r.age}d</p>
                    <Badge color={r.status === 'current' ? 'green' : r.status === 'due_soon' ? 'amber' : 'red'} size="xs">{r.status.replace('_',' ')}</Badge>
                  </div>
                ))}
                <div className="border-t border-[rgb(var(--c-border))] pt-2 flex justify-between font-extrabold text-sm">
                  <span>Total Outstanding</span>
                  <span className="text-green-600">₦284,200</span>
                </div>
              </div>
              <Button size="sm" className="mt-3" onClick={() => toast.success('Payment reminders sent')}>Send Payment Reminders</Button>
            </DataCard>

            <DataCard title="🏦 Payables & Cash Position">
              <div className="space-y-3">
                <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl">
                  <div className="flex justify-between items-center">
                    <p className="font-extrabold text-sm">Available Cash</p>
                    <p className="text-2xl font-black text-green-600">₦842,000</p>
                  </div>
                  <div className="mt-2 space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Operating Account (Wema)</span><span className="font-bold">₦620,000</span></div>
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Reserve Fund (BOA)</span><span className="font-bold">₦180,000</span></div>
                    <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Petty Cash</span><span className="font-bold">₦42,000</span></div>
                  </div>
                </div>
                <p className="font-bold text-xs">Upcoming Payables (30 days)</p>
                {[
                  {vendor:'AgroMart Nigeria',amount:84000,due:'Oct 20',type:'Input supply'},
                  {vendor:'BOA Loan repayment',amount:180000,due:'Oct 30',type:'Loan'},
                  {vendor:'Staff payroll',amount:248000,due:'Oct 31',type:'Labour'},
                  {vendor:'SGS Nigeria (certification)',amount:24000,due:'Nov 1',type:'Service'},
                  {vendor:'IrriTech maintenance',amount:18400,due:'Nov 5',type:'Maintenance'},
                ].map(p => (
                  <div key={p.vendor} className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold">{p.vendor}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{p.type} · Due {p.due}</p>
                    </div>
                    <span className="font-extrabold text-amber-600">₦{p.amount.toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t border-[rgb(var(--c-border))] pt-2 flex justify-between text-sm font-extrabold">
                  <span>Total Payables (30d)</span>
                  <span className="text-red-500">₦554,400</span>
                </div>
                <div className="p-2 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl text-xs">
                  <p className="font-bold text-blue-700">Net cash after payables: <span className="text-green-600">₦287,600</span></p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">Plus expected receivables: ₦284,200 → Projected balance: ₦571,800</p>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'cost_analysis' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔬 Deep Cost Analysis" message="Understand true cost per kilogram, per hectare, and per crop to identify where inputs deliver value and where savings can be made." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Input Cost (YTD)','₦6,556,000','amber'],['Cost/kg Produced','₦0.48 avg','green'],['Highest Cost Crop','Rice ₦0.72/kg','red'],['Best Value Input','Biocontrol (ROI 128%)','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔬 Unit Cost Analysis — By Crop">
            <DataTable
              columns={[
                {key:'crop',label:'Crop',sortable:true},
                {key:'area',label:'Area (ha)',sortable:true},
                {key:'yield',label:'Total Yield',sortable:true},
                {key:'seed',label:'Seed Cost',render:(v)=><span className="font-mono">₦{v?.toLocaleString()}</span>},
                {key:'fertilizer',label:'Fert. Cost',render:(v)=><span className="font-mono">₦{v?.toLocaleString()}</span>},
                {key:'chemicals',label:'Chem. Cost',render:(v)=><span className="font-mono">₦{v?.toLocaleString()}</span>},
                {key:'labour',label:'Labour',render:(v)=><span className="font-mono">₦{v?.toLocaleString()}</span>},
                {key:'total_cost',label:'Total Cost',render:(v)=><span className="font-bold font-mono text-amber-600">₦{v?.toLocaleString()}</span>},
                {key:'cost_per_kg',label:'₦/kg',render:(v,r)=><span className={`font-extrabold ${v>600?'text-red-500':v>400?'text-amber-500':'text-green-600'}`}>₦{v}</span>},
                {key:'margin',label:'Margin',render:(v)=><span className={`font-bold ${v>50?'text-green-600':v>30?'text-blue-500':'text-amber-500'}`}>{v}%</span>},
              ]}
              rows={[
                {crop:'Rice (FARO 44)',area:4.2,yield:'2,184kg',seed:32000,fertilizer:248000,chemicals:84000,labour:184000,total_cost:548000,cost_per_kg:251,margin:27,_highlight:false},
                {crop:'Chilli F1',area:3.9,yield:'1,482kg',seed:8400,fertilizer:184000,chemicals:124000,labour:164000,total_cost:480400,cost_per_kg:324,margin:60,_highlight:false},
                {crop:'Cabbage',area:2.8,yield:'6,160kg',seed:4200,fertilizer:148000,chemicals:48000,labour:124000,total_cost:324200,cost_per_kg:53,margin:40,_highlight:false},
                {crop:'Potato',area:3.1,yield:'5,828kg',seed:28000,fertilizer:196000,chemicals:84000,labour:148000,total_cost:456000,cost_per_kg:78,margin:30,_highlight:false},
                {crop:'Maize',area:2.0,yield:'840kg',seed:12000,fertilizer:124000,chemicals:24000,labour:84000,total_cost:244000,cost_per_kg:290,margin:18,_danger:true},
              ]}
            />
          </DataCard>
        </div>
      )}

      {tab === 'scenarios' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🎲 Financial Scenario Modelling" message="Model different market, yield, and cost scenarios to stress-test your farm finances before committing to decisions." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {[
              {
                name:'Base Case (Current)',color:'green',icon:'📊',
                assumptions:['Rice yield: 5.2 t/ha','Rice price: ₦4,800/bag','Chilli price: ₦2,400/kg','Input costs: ₦6,556,000','No major pest losses'],
                revenue:12840,costs:6556,profit:6284,margin:49,roi:96
              },
              {
                name:'Optimistic (+25%)',color:'blue',icon:'🚀',
                assumptions:['Rice yield: 6.5 t/ha (VRA + drip)','Rice price: ₦5,600/bag (Jan sell)','Chilli export premium +28%','Input costs stable','Biocontrol reduces chemical spend 28%'],
                revenue:16050,costs:6200,profit:9850,margin:61,roi:159
              },
              {
                name:'Downside (Stress)',color:'red',icon:'⚠️',
                assumptions:['Rice yield: 4.0 t/ha (pest/drought)','Price drop -15% post-harvest','Aphid damage: Potato -20%','Input cost surge: +18%','Loan default penalty risk'],
                revenue:9200,costs:7736,profit:1464,margin:16,roi:19
              },
            ].map(s => (
              <div key={s.name} className={`bg-[rgb(var(--c-surface))] border-2 rounded-2xl overflow-hidden ${s.color === 'green' ? 'border-green-200' : s.color === 'blue' ? 'border-blue-200' : 'border-red-200'}`}>
                <div className={`px-4 py-3 flex items-center gap-2 ${s.color === 'green' ? 'bg-green-50/30 dark:bg-green-900/10' : s.color === 'blue' ? 'bg-blue-50/30 dark:bg-blue-900/10' : 'bg-red-50/30 dark:bg-red-900/10'}`}>
                  <span className="text-2xl">{s.icon}</span>
                  <p className="font-extrabold text-sm">{s.name}</p>
                </div>
                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {[['Revenue',`$${s.revenue.toLocaleString()}`,'green'],['Costs',`$${s.costs.toLocaleString()}`,'red'],['Net Profit',`$${s.profit.toLocaleString()}`,s.profit > 5000 ? 'green' : s.profit > 2000 ? 'amber' : 'red'],['Margin',`${s.margin}%`,s.margin > 40 ? 'green' : s.margin > 25 ? 'amber' : 'red'],].map(([k,v,c]) => (
                      <div key={k} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl text-center">
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{k}</p>
                        <p className={`font-extrabold text-sm ${c === 'green' ? 'text-green-600' : c === 'red' ? 'text-red-500' : 'text-amber-500'}`}>{v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold uppercase text-[rgb(var(--c-muted))]">Key Assumptions</p>
                    {s.assumptions.map(a => (
                      <p key={a} className="text-[9px] text-[rgb(var(--c-muted))] flex gap-1"><span>•</span>{a}</p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}