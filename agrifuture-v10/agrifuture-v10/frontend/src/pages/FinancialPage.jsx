import { useState, useMemo } from 'react';
import { Plus, Download, DollarSign, TrendingUp, TrendingDown, Filter, Trash2, Edit, Eye, FileText, ArrowUpRight, ArrowDownRight, Calendar, Target, Printer, RefreshCw, CreditCard, PieChart as PieIcon, AlertTriangle, BarChart2, Send, CheckCircle, Wallet, Receipt, Building2, TrendingDown as TrendDown, Landmark, FileBarChart, Lock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, ComposedChart, Line, Legend, ReferenceLine, LineChart, ScatterChart, Scatter } from 'recharts';
import { PageHeader, StatCard, Table, Modal, FormField, Input, Select, Textarea, Button, Badge, Pagination, ConfirmDialog, SearchInput, Tabs, AlertBanner, ProgressBar, DataCard, Toggle, FilterBar, CompareBar, ValueTrend, EmptyState, Timeline, LiveBadge, SplitStat, TagInput } from '../components/ui/index.jsx';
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
    </div>
  );
}

const mockTransactions = [
  {_id:'t1',type:'income',category:'Crop Sales',description:'Rice harvest sale — Field X',vendor:'Olam Nigeria',invoiceNumber:'INV-001',amount:4200,currency:'USD',date:'2023-10-10',fieldName:'Field X',paymentMethod:'bank_transfer',paymentStatus:'paid',taxRate:0,isCapitalExpenditure:false,notes:''},
  {_id:'t2',type:'expense',category:'Fertilizer',description:'NPK 20-20-20 purchase',vendor:'AgriChem Lagos',invoiceNumber:'PO-0042',amount:768,currency:'USD',date:'2023-10-08',fieldName:'Field M',paymentMethod:'bank_transfer',paymentStatus:'paid',taxRate:7.5,isCapitalExpenditure:false,notes:'24 bags × $32'},
  {_id:'t3',type:'income',category:'Government Subsidy',description:'State farm support grant Q3',vendor:'State Ministry of Agric',invoiceNumber:'GRANT-Q3-2023',amount:1500,currency:'USD',date:'2023-10-05',fieldName:'',paymentMethod:'bank_transfer',paymentStatus:'pending',taxRate:0,isCapitalExpenditure:false},
  {_id:'t4',type:'expense',category:'Labour',description:'Monthly farm worker wages',vendor:'Farm Workers',amount:1200,currency:'USD',date:'2023-10-01',fieldName:'',paymentMethod:'cash',paymentStatus:'paid',taxRate:0,isCapitalExpenditure:false},
  {_id:'t5',type:'expense',category:'Equipment Purchase',description:'Water pump upgrade — 5HP',vendor:'AgroEquip Ltd',invoiceNumber:'INV-EQ-018',amount:980,currency:'USD',date:'2023-09-28',fieldName:'Field Z',paymentMethod:'card',paymentStatus:'paid',taxRate:7.5,isCapitalExpenditure:true,notes:'Replaces aging 3HP pump'},
  {_id:'t6',type:'income',category:'Crop Sales',description:'Cabbage bulk sale — Field Z',vendor:'Fresh Foods Ltd',invoiceNumber:'INV-002',amount:3100,currency:'USD',date:'2023-09-25',fieldName:'Field Z',paymentMethod:'cheque',paymentStatus:'paid',taxRate:0,isCapitalExpenditure:false},
  {_id:'t7',type:'expense',category:'Pesticides',description:'Lambda-cyhalothrin spray — Field K',vendor:'FarmChem Abuja',invoiceNumber:'RC-2023-48',amount:222,currency:'USD',date:'2023-09-20',fieldName:'Field K',paymentMethod:'cash',paymentStatus:'paid',taxRate:0,isCapitalExpenditure:false},
  {_id:'t8',type:'expense',category:'Irrigation',description:'Drip irrigation pipe replacement',vendor:'IrriTech',invoiceNumber:'IT-009',amount:450,currency:'USD',date:'2023-09-15',fieldName:'Field X',paymentMethod:'bank_transfer',paymentStatus:'overdue',taxRate:0,isCapitalExpenditure:false},
  {_id:'t9',type:'income',category:'Crop Sales',description:'Chilli pepper — premium export',vendor:'SpiceWorld Export',invoiceNumber:'EXP-2023-11',amount:5600,currency:'USD',date:'2023-09-10',fieldName:'Field K',paymentMethod:'bank_transfer',paymentStatus:'paid',taxRate:0,isCapitalExpenditure:false},
  {_id:'t10',type:'expense',category:'Transport & Logistics',description:'Delivery to Mile 12 Market',vendor:'FastTruck Logistics',amount:180,currency:'USD',date:'2023-09-10',fieldName:'',paymentMethod:'cash',paymentStatus:'paid',taxRate:0,isCapitalExpenditure:false},
];

const mockMonthly = [
  {month:'Jan',income:5200,expense:2800,profit:2400},{month:'Feb',income:4100,expense:3100,profit:1000},
  {month:'Mar',income:6800,expense:3400,profit:3400},{month:'Apr',income:7200,expense:3200,profit:4000},
  {month:'May',income:9400,expense:4100,profit:5300},{month:'Jun',income:8100,expense:3800,profit:4300},
  {month:'Jul',income:7600,expense:3500,profit:4100},{month:'Aug',income:6900,expense:3300,profit:3600},
  {month:'Sep',income:8800,expense:3900,profit:4900},{month:'Oct',income:10200,expense:4400,profit:5800},
  {month:'Nov',income:7400,expense:3700,profit:3700},{month:'Dec',income:5900,expense:2900,profit:3000},
];

const mockBudgets = [
  {name:'Seeds & Inputs',total:5000,used:3200},{name:'Labour Budget',total:8000,used:7100},{name:'Equipment & Maintenance',total:4000,used:4800},{name:'Marketing & Transport',total:2000,used:980},{name:'Irrigation & Water',total:1500,used:1200},{name:'Contingency Fund',total:3000,used:420},
];
