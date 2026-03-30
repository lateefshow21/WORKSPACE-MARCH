import { useState } from 'react';
import { Plus, DollarSign, TrendingUp, Eye, Edit, Trash2, CheckCircle, AlertTriangle, Download, CreditCard, Building, FileText, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend, ComposedChart, Line } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const APP_TYPES = ['crop_loan','equipment_finance','input_credit','working_capital','land_purchase','infrastructure','insurance','grant','subsidy'];
const LENDER_TYPES = ['commercial_bank','microfinance','government','cooperative','agri_fund','angel','crowdfund'];
const STATUS_COLORS = { draft:'gray', submitted:'blue', under_review:'purple', approved:'green', disbursed:'teal', rejected:'red', withdrawn:'gray', repaying:'blue', closed:'green' };
const COLORS = ['#22c55e','#3b82f6','#f59e0b','#8b5cf6','#ef4444','#06b6d4'];

const DEFAULT_FORM = { applicationType:'crop_loan', lender:'', lenderType:'commercial_bank', amount:'', currency:'USD', purpose:'', collateral:'', interestRate:'', termMonths:'', repaymentFrequency:'monthly', graceMonths:'0', notes:'' };

const mockApps = [
  { _id:'f1', applicationType:'crop_loan', lender:'Access Bank Nigeria', lenderType:'commercial_bank', amount:25000, currency:'USD', purpose:'Purchase of rice seedlings and fertilizer for Q4 planting season', collateral:'Farm Equipment + Land Title', status:'repaying', applicationDate:'2023-07-01', approvalDate:'2023-07-15', disbursementDate:'2023-07-20', maturityDate:'2024-01-20', approvedAmount:25000, interestRate:18, termMonths:6, repaymentFrequency:'monthly', graceMonths:1, monthlyPayment:4820, totalRepayable:28920, totalInterest:3920, amountDisbursed:25000, amountRepaid:14460, amountOutstanding:14460, nextPaymentDate:'2023-11-20', nextPaymentAmount:4820 },
  { _id:'f2', applicationType:'equipment_finance', lender:'Sterling Bank', lenderType:'commercial_bank', amount:42000, currency:'USD', purpose:'Procurement of tractor and irrigation pump for farm mechanisation', collateral:'Equipment (chattel mortgage)', status:'approved', applicationDate:'2023-09-01', approvalDate:'2023-10-05', interestRate:15, termMonths:36, repaymentFrequency:'monthly', approvedAmount:40000, monthlyPayment:1388, totalRepayable:49968, totalInterest:9968, amountDisbursed:0, amountRepaid:0, amountOutstanding:40000 },
  { _id:'f3', applicationType:'input_credit', lender:'Babban Gona Cooperative', lenderType:'cooperative', amount:8500, currency:'USD', purpose:'Fertilizer and pesticide inputs for tomato and chilli cultivation', collateral:'Crop pledge', status:'disbursed', applicationDate:'2023-09-15', approvalDate:'2023-09-20', disbursementDate:'2023-09-22', maturityDate:'2024-03-22', approvedAmount:8500, interestRate:12, termMonths:6, repaymentFrequency:'seasonal', monthlyPayment:0, totalRepayable:9010, totalInterest:510, amountDisbursed:8500, amountRepaid:0, amountOutstanding:8500 },
  { _id:'f4', applicationType:'grant', lender:'Federal Ministry of Agriculture', lenderType:'government', amount:15000, currency:'USD', purpose:'Climate-smart irrigation infrastructure upgrade', collateral:'None (grant)', status:'under_review', applicationDate:'2023-10-01', interestRate:0, termMonths:0 },
];

const CT = ({ active, payload, label }) => {
  if (!active||!payload?.length) return null;
  return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p => <p key={p.name} style={{color:p.color||p.stroke}}>{p.name}: <strong>{p.value}</strong></p>)}</div>;
};

export default function FinancingPage() {
  const [apps, setApps] = useState(mockApps);
  const [tab, setTab] = useState('dashboard');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [repayOpen, setRepayOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [repayAmount, setRepayAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleCreate = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 700));
    const r = form.interestRate ? ((+form.interestRate)/100)/12 : 0;
    const n = +form.termMonths || 12;
    const principal = +form.amount || 0;
    const pmt = r === 0 ? principal/n : (principal * r * Math.pow(1+r,n)) / (Math.pow(1+r,n)-1);
    const totalRepayable = Math.round(pmt * n * 100) / 100;
    const newApp = { ...form, _id: Date.now().toString(), status:'draft', applicationDate: new Date().toISOString().slice(0,10), amount: +form.amount, interestRate: +form.interestRate, termMonths: n, graceMonths: +form.graceMonths||0, monthlyPayment: Math.round(pmt*100)/100, totalRepayable, totalInterest: Math.round((totalRepayable - principal)*100)/100, amountRepaid:0, amountOutstanding:principal };
    setApps(p => [newApp, ...p]);
    setCreateOpen(false);
    setForm(DEFAULT_FORM);
    toast.success('Financing application created!');
    setSaving(false);
  };

  const handleRepay = async () => {
    const amt = +repayAmount;
    if (!amt) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    setApps(p => p.map(a => a._id === selected._id ? {
      ...a,
      amountRepaid: (a.amountRepaid||0) + amt,
      amountOutstanding: Math.max(0, (a.amountOutstanding||0) - amt),
      status: (a.amountOutstanding||0) - amt <= 0 ? 'closed' : a.status,
    } : a));
    setRepayOpen(false);
    setRepayAmount('');
    toast.success(`Repayment of $${amt.toLocaleString()} logged!`);
    setSaving(false);
  };

  const totalBorrowed = apps.filter(a => ['approved','disbursed','repaying','closed'].includes(a.status)).reduce((s,a) => s+(a.approvedAmount||a.amount||0), 0);
  const totalOutstanding = apps.filter(a => ['disbursed','repaying'].includes(a.status)).reduce((s,a) => s+(a.amountOutstanding||0), 0);
  const totalRepaid = apps.reduce((s,a) => s+(a.amountRepaid||0), 0);

  const repaymentData = [
    {month:'Jul',due:4820,paid:4820},{month:'Aug',due:4820,paid:4820},{month:'Sep',due:4820,paid:4820},
    {month:'Oct',due:4820,paid:0},{month:'Nov',due:4820,paid:0},{month:'Dec',due:4820,paid:0},
  ];

  const loanTypeData = Object.entries(apps.reduce((acc, a) => { acc[a.applicationType] = (acc[a.applicationType]||0) + (a.amount||0); return acc; }, {})).map(([type,amt]) => ({ type: type.replace(/_/g,' '), amount: amt }));

  return (
    <div className="space-y-5">
      <PageHeader title="Farm Financing" subtitle="v9.0 Nexus — Loan management, grant tracking and repayment scheduling" badge={{ label:'v9', color:'purple' }}
        actions={<div className="flex gap-2"><Button variant="secondary" icon={<Download className="w-4 h-4"/>} onClick={() => toast.success('Generating financing report...')}>Report</Button><Button icon={<Plus className="w-4 h-4"/>} onClick={() => { setForm(DEFAULT_FORM); setCreateOpen(true); }}>New Application</Button></div>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[['Total Applications', apps.length, 'blue'], ['Total Borrowed', `$${totalBorrowed.toLocaleString()}`, 'green'], ['Outstanding', `$${totalOutstanding.toLocaleString()}`, 'amber'], ['Total Repaid', `$${totalRepaid.toLocaleString()}`, 'teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
      </div>

      {apps.some(a => a.nextPaymentDate && new Date(a.nextPaymentDate) <= new Date(Date.now() + 7*24*3600*1000)) && (
        <AlertBanner type="warning" title="Payment Due Soon" message="You have a loan repayment due within the next 7 days. Review your schedule to avoid penalties." dismissible/>
      )}

      <Tabs
        tabs={[
          {value:'dashboard',label:'Dashboard'},
          {value:'applications',label:'Applications', count: apps.length},
          {value:'repayment',label:'Repayment Schedule'},
          {value:'grants',label:'Grants & Subsidies'},
          {value:'eligibility',label:'Eligibility Check'},
          {value:'calculator',label:'Loan Calculator'},
        ]}
        active={tab} onChange={setTab} variant="underline"
      />

      {/* DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Repayment Performance — Oct 2023">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={repaymentData}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={CT}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Bar dataKey="due" name="Due ($)" fill="#e5e7eb" radius={[4,4,0,0]} barSize={16}/>
                  <Bar dataKey="paid" name="Paid ($)" fill="#22c55e" radius={[4,4,0,0]} barSize={16}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="Borrowing by Type">
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="55%" height={180}>
                  <PieChart><Pie data={loanTypeData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="amount" paddingAngle={2}>{loanTypeData.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip/></PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {loanTypeData.map((d,i) => (
                    <div key={d.type} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{backgroundColor:COLORS[i%COLORS.length]}}/>
                      <span className="text-[rgb(var(--c-muted))] capitalize">{d.type}</span>
                      <span className="font-bold ml-auto">${d.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>
          </div>
          {/* Active Loans Summary */}
          <DataCard title="Active Loans Overview">
            <div className="space-y-4">
              {apps.filter(a => ['repaying','disbursed','approved'].includes(a.status)).map(a => {
                const pct = a.approvedAmount ? Math.round((a.amountRepaid||0)/a.approvedAmount*100) : 0;
                return (
                  <div key={a._id} className="space-y-2 p-4 bg-[rgb(var(--c-bg))] rounded-2xl">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{a.lender}</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))] capitalize">{a.applicationType.replace(/_/g,' ')} · {a.currency} {a.approvedAmount?.toLocaleString()||a.amount?.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-amber-600">${(a.amountOutstanding||0).toLocaleString()} left</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))]">{a.interestRate}% p.a.</p>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] mb-1"><span className="text-[rgb(var(--c-muted))]">Repayment progress</span><span className="font-bold">{pct}%</span></div>
                      <ProgressBar value={pct} max={100} color="green" height="h-2"/>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-[rgb(var(--c-muted))]">
                      {a.nextPaymentDate && <span>Next: <strong className="text-amber-600">{a.nextPaymentDate}</strong> — ${a.nextPaymentAmount?.toLocaleString()}</span>}
                      <Button size="xs" onClick={() => { setSelected(a); setRepayOpen(true); }}>Log Payment</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </DataCard>
        </div>
      )}

      {/* APPLICATIONS */}
      {tab === 'applications' && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-[rgb(var(--c-border))]">
            <table className="w-full text-xs">
              <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                {['Type','Lender','Amount','Rate','Term','Status','Outstanding','Actions'].map(h => <th key={h} className="px-3 py-2.5 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
              </tr></thead>
              <tbody>
                {apps.map((a,i) => (
                  <tr key={a._id} className={`border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition ${i%2===0?'':'bg-[rgb(var(--c-bg))]/30'}`}>
                    <td className="px-3 py-3 font-bold capitalize">{a.applicationType.replace(/_/g,' ')}</td>
                    <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{a.lender}</td>
                    <td className="px-3 py-3 font-extrabold">${(a.approvedAmount||a.amount||0).toLocaleString()}</td>
                    <td className="px-3 py-3">{a.interestRate ? `${a.interestRate}%` : 'N/A'}</td>
                    <td className="px-3 py-3">{a.termMonths ? `${a.termMonths}mo` : 'N/A'}</td>
                    <td className="px-3 py-3"><Badge color={STATUS_COLORS[a.status]||'gray'} dot size="xs">{a.status.replace(/_/g,' ')}</Badge></td>
                    <td className="px-3 py-3 font-bold text-amber-600">{a.amountOutstanding ? `$${a.amountOutstanding.toLocaleString()}` : '—'}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => { setSelected(a); setDetailOpen(true); }} className="p-1 rounded hover:bg-blue-50 text-[rgb(var(--c-muted))] hover:text-blue-500 transition"><Eye className="w-3.5 h-3.5"/></button>
                        {['repaying','disbursed'].includes(a.status) && <button onClick={() => { setSelected(a); setRepayOpen(true); }} className="p-1 rounded hover:bg-green-50 text-[rgb(var(--c-muted))] hover:text-green-500 transition"><CreditCard className="w-3.5 h-3.5"/></button>}
                        <button onClick={() => { setSelected(a); setDeleteOpen(true); }} className="p-1 rounded hover:bg-red-50 text-[rgb(var(--c-muted))] hover:text-red-500 transition"><Trash2 className="w-3.5 h-3.5"/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {apps.length === 0 && <EmptyState icon="💰" title="No applications" message="Apply for your first farm loan or grant." action={() => setCreateOpen(true)} actionLabel="New Application"/>}
          </div>
        </div>
      )}

      {/* REPAYMENT SCHEDULE */}
      {tab === 'repayment' && (
        <div className="space-y-5">
          {apps.filter(a => a.monthlyPayment > 0 && ['repaying','disbursed','approved'].includes(a.status)).map(a => (
            <DataCard key={a._id} title={`${a.lender} — ${a.applicationType.replace(/_/g,' ')}`} headerRight={<Badge color={STATUS_COLORS[a.status]||'gray'} size="sm">${(a.approvedAmount||a.amount||0).toLocaleString()} · {a.interestRate}% p.a.</Badge>}>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                {[['Monthly Payment',`$${a.monthlyPayment?.toLocaleString()}`,'green'],['Total Repayable',`$${a.totalRepayable?.toLocaleString()}`,'blue'],['Repaid',`$${(a.amountRepaid||0).toLocaleString()}`,'teal'],['Outstanding',`$${(a.amountOutstanding||0).toLocaleString()}`,'amber']].map(([l,v,c]) => (
                  <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p><p className={`text-lg font-extrabold text-${c}-600`}>{v}</p></div>
                ))}
              </div>
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1"><span className="text-[rgb(var(--c-muted))]">Progress</span><span className="font-bold">{a.approvedAmount ? Math.round((a.amountRepaid||0)/a.approvedAmount*100) : 0}%</span></div>
                <ProgressBar value={a.amountRepaid||0} max={a.approvedAmount||a.amount||1} color="green" height="h-3"/>
              </div>
              {a.nextPaymentDate && (
                <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl">
                  <div><p className="text-xs font-extrabold text-amber-700">Next Payment</p><p className="text-xs text-amber-600">{a.nextPaymentDate}</p></div>
                  <div className="text-right"><p className="text-xl font-black text-amber-700">${a.nextPaymentAmount?.toLocaleString()}</p><Button size="xs" onClick={() => { setSelected(a); setRepayOpen(true); }}>Pay Now</Button></div>
                </div>
              )}
            </DataCard>
          ))}
        </div>
      )}

      {/* GRANTS & SUBSIDIES */}
      {tab === 'grants' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="Available Agricultural Grants" message="These programmes are available to registered farmers in Nigeria. Requirements and deadlines vary by scheme." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { name:'NIRSAL Agricultural Credit Guarantee', org:'NIRSAL/CBN', amount:'Up to $50,000', deadline:'Rolling', type:'Loan Guarantee', eligibility:'All registered farmers', status:'open' },
              { name:'Anchor Borrowers Programme (ABP)', org:'CBN', amount:'$1,000–$20,000', deadline:'Seasonal', type:'Subsidised Loan', eligibility:'Smallholder rice/wheat farmers', status:'open' },
              { name:'ADP Climate-Smart Grant', org:'Federal Ministry of Agriculture', amount:'Up to $15,000', deadline:'2023-12-31', type:'Grant', eligibility:'Farms <50ha, climate practices', status:'open' },
              { name:'Youth Agripreneur Fund', org:'FMYSD', amount:'$5,000–$25,000', deadline:'2024-03-31', type:'Grant+Loan', eligibility:'18–35 year old farmers', status:'open' },
              { name:'World Bank CARES Initiative', org:'World Bank/FGN', amount:'Up to $100,000', deadline:'2024-06-30', type:'Grant', eligibility:'Cooperative societies ≥20 members', status:'open' },
              { name:'USAID Feed the Future', org:'USAID', amount:'$10,000–$50,000', deadline:'Closed', type:'Grant', eligibility:'Export-ready agribusinesses', status:'closed' },
            ].map(g => (
              <div key={g.name} className={`p-5 rounded-2xl border ${g.status==='open'?'border-green-200 bg-green-50/30 dark:bg-green-900/5':'border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] opacity-70'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div><p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{g.name}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{g.org}</p></div>
                  <div className="flex flex-col gap-1 items-end">
                    <Badge color={g.status==='open'?'green':'gray'} dot size="xs">{g.status}</Badge>
                    <Badge color="blue" size="xs">{g.type}</Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[9px] mb-3">
                  {[['Amount',g.amount],['Deadline',g.deadline],['Eligibility',g.eligibility]].map(([l,v]) => (
                    <div key={l} className="bg-white/60 dark:bg-black/10 rounded-lg p-1.5"><p className="text-[rgb(var(--c-muted))]">{l}</p><p className="font-bold text-[rgb(var(--c-text))]">{v}</p></div>
                  ))}
                </div>
                {g.status==='open' && <Button size="xs" onClick={() => toast.success(`Opening ${g.name} application form...`)} icon={<FileText className="w-3 h-3"/>}>Apply Now</Button>}
              </div>
            ))}
          </div>
          {apps.filter(a => a.applicationType==='grant'||a.applicationType==='subsidy').length > 0 && (
            <DataCard title="Your Grant Applications">
              <div className="space-y-3">
                {apps.filter(a => a.applicationType==='grant'||a.applicationType==='subsidy').map(a => (
                  <div key={a._id} className="flex items-center gap-4 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex-1"><p className="font-bold text-xs">{a.lender}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{a.purpose?.slice(0,60)}{a.purpose?.length > 60 ? '...' : ''}</p></div>
                    <Badge color={STATUS_COLORS[a.status]||'gray'} size="xs">{a.status.replace(/_/g,' ')}</Badge>
                    <p className="font-extrabold text-sm text-green-600">${(a.amount||0).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </DataCard>
          )}
        </div>
      )}

      {/* ELIGIBILITY CHECK */}
      {tab === 'eligibility' && (
        <div className="space-y-5">
          <DataCard title="Credit Eligibility Assessment">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-2xl text-center">
                  <p className="text-4xl font-black text-green-700">742</p>
                  <p className="text-sm font-bold text-green-600">Credit Score</p>
                  <p className="text-[10px] text-green-600 mt-1">Good — Eligible for most farm credit products</p>
                </div>
                <div className="space-y-2">
                  {[['Farm Registration','Valid (FIRS Verified)','green'],['Land Title','Certified C of O','green'],['Tax Compliance','Up to date','green'],['Previous Defaults','None','green'],['Insurance Coverage','Active','green'],['GAP Certification','Certified','green']].map(([l,v,c]) => (
                    <div key={l} className="flex items-center justify-between p-2.5 bg-[rgb(var(--c-bg))] rounded-xl text-xs">
                      <span className="text-[rgb(var(--c-muted))]">{l}</span>
                      <div className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500"/><span className={`font-bold text-${c}-600`}>{v}</span></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase">Eligible Products</p>
                {[
                  { product:'NIRSAL Crop Loan', maxAmount:'$30,000', rate:'9% p.a.', term:'12 months', likelihood:'High' },
                  { product:'ABP Seasonal Credit', maxAmount:'$15,000', rate:'9% p.a.', term:'6 months', likelihood:'High' },
                  { product:'Equipment Finance', maxAmount:'$50,000', rate:'15% p.a.', term:'36 months', likelihood:'Medium' },
                  { product:'Microfinance Input Credit', maxAmount:'$5,000', rate:'24% p.a.', term:'4 months', likelihood:'Very High' },
                ].map(p => (
                  <div key={p.product} className="p-3.5 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-extrabold text-xs">{p.product}</p>
                      <Badge color={p.likelihood==='Very High'||p.likelihood==='High'?'green':'amber'} size="xs">{p.likelihood}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[9px]">
                      {[['Max',p.maxAmount],['Rate',p.rate],['Term',p.term]].map(([l,v]) => (
                        <div key={l} className="text-center"><p className="text-[rgb(var(--c-muted))]">{l}</p><p className="font-bold">{v}</p></div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {/* LOAN CALCULATOR */}
      {tab === 'calculator' && (
        <div className="space-y-5">
          <DataCard title="Loan Repayment Calculator">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <FormField label="Loan Amount ($)"><Input type="number" id="calc-amount" defaultValue="25000" min="0" prefix="$"/></FormField>
                <FormField label="Interest Rate (% p.a.)"><Input type="number" id="calc-rate" defaultValue="18" min="0" max="100" step="0.1" suffix="%"/></FormField>
                <FormField label="Loan Term (months)"><Select id="calc-term" defaultValue="12">{[3,6,12,18,24,36,48,60].map(m => <option key={m} value={m}>{m} months</option>)}</Select></FormField>
                <FormField label="Grace Period (months)"><Input type="number" id="calc-grace" defaultValue="0" min="0" max="12"/></FormField>
                <Button fullWidth onClick={() => toast.success('Calculation updated!')} icon={<BarChart2 className="w-4 h-4"/>}>Calculate</Button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[['Monthly Payment','$4,820','green'],['Total Repayable','$28,920','blue'],['Total Interest','$3,920','amber'],['Effective Rate','18% p.a.','purple']].map(([l,v,c]) => (
                    <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase">{l}</p><p className={`text-lg font-extrabold text-${c}-600`}>{v}</p></div>
                  ))}
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={[{month:'M1',balance:25000},{month:'M2',balance:21000},{month:'M3',balance:17000},{month:'M4',balance:12800},{month:'M5',balance:8400},{month:'M6',balance:0}]}>
                    <defs><linearGradient id="calcGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
                    <XAxis dataKey="month" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                    <Tooltip content={CT}/>
                    <Area type="monotone" dataKey="balance" name="Loan Balance ($)" stroke="#22c55e" fill="url(#calcGrad)" strokeWidth={2}/>
                  </AreaChart>
                </ResponsiveContainer>
                <p className="text-[9px] text-[rgb(var(--c-muted))] text-center">Outstanding balance over loan period</p>
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {/* CREATE MODAL */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="New Financing Application" size="xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Application Type" required>
              <Select value={form.applicationType} onChange={e => setF('applicationType',e.target.value)}>
                {APP_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g,' ')}</option>)}
              </Select>
            </FormField>
            <FormField label="Lender / Organisation"><Input value={form.lender} onChange={e => setF('lender',e.target.value)} placeholder="e.g. Access Bank Nigeria"/></FormField>
            <FormField label="Lender Type"><Select value={form.lenderType} onChange={e => setF('lenderType',e.target.value)}>{LENDER_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g,' ')}</option>)}</Select></FormField>
            <FormField label="Amount Requested" required><Input type="number" value={form.amount} onChange={e => setF('amount',e.target.value)} min="0" prefix="$"/></FormField>
            <FormField label="Interest Rate (% p.a.)"><Input type="number" value={form.interestRate} onChange={e => setF('interestRate',e.target.value)} min="0" step="0.1" suffix="%"/></FormField>
            <FormField label="Term (months)"><Input type="number" value={form.termMonths} onChange={e => setF('termMonths',e.target.value)} min="1" max="360"/></FormField>
            <FormField label="Repayment Frequency"><Select value={form.repaymentFrequency} onChange={e => setF('repaymentFrequency',e.target.value)}>{['weekly','biweekly','monthly','quarterly','seasonal','annual','bullet'].map(f => <option key={f}>{f}</option>)}</Select></FormField>
            <FormField label="Grace Period (months)"><Input type="number" value={form.graceMonths} onChange={e => setF('graceMonths',e.target.value)} min="0" max="24"/></FormField>
          </div>
          <FormField label="Purpose / Description" required><Textarea value={form.purpose} onChange={e => setF('purpose',e.target.value)} rows={2} placeholder="Describe the purpose of the loan..."/></FormField>
          <FormField label="Collateral Offered"><Input value={form.collateral} onChange={e => setF('collateral',e.target.value)} placeholder="e.g. Land Title, Equipment, Crop Pledge"/></FormField>
          <FormField label="Notes"><Textarea value={form.notes} onChange={e => setF('notes',e.target.value)} rows={2}/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving} icon={<DollarSign className="w-4 h-4"/>}>Submit Application</Button>
          </div>
        </div>
      </Modal>

      {/* REPAYMENT MODAL */}
      <Modal isOpen={repayOpen} onClose={() => setRepayOpen(false)} title="Log Repayment" subtitle={selected?.lender} size="sm">
        <div className="space-y-4">
          <div className="p-4 bg-[rgb(var(--c-bg))] rounded-xl">
            <div className="flex justify-between text-xs mb-2"><span className="text-[rgb(var(--c-muted))]">Outstanding</span><span className="font-extrabold text-amber-600">${(selected?.amountOutstanding||0).toLocaleString()}</span></div>
            {selected?.nextPaymentDate && <div className="flex justify-between text-xs"><span className="text-[rgb(var(--c-muted))]">Next payment</span><span className="font-bold">{selected.nextPaymentDate} — ${selected.nextPaymentAmount?.toLocaleString()}</span></div>}
          </div>
          <FormField label="Payment Amount ($)" required><Input type="number" value={repayAmount} onChange={e => setRepayAmount(e.target.value)} min="1" max={selected?.amountOutstanding} prefix="$"/></FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setRepayOpen(false)}>Cancel</Button>
            <Button onClick={handleRepay} loading={saving} icon={<CheckCircle className="w-4 h-4"/>}>Log Payment</Button>
          </div>
        </div>
      </Modal>

      {/* DETAIL MODAL */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.lender} subtitle={selected?.applicationType?.replace(/_/g,' ')} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={STATUS_COLORS[selected.status]||'gray'} dot size="sm">{selected.status.replace(/_/g,' ')}</Badge>
              <Badge color="blue" size="sm" className="capitalize">{selected.lenderType?.replace(/_/g,' ')}</Badge>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[['Amount',`$${(selected.approvedAmount||selected.amount||0).toLocaleString()}`,'green'],['Rate',selected.interestRate ? `${selected.interestRate}%` : 'N/A','amber'],['Term',selected.termMonths ? `${selected.termMonths} mo` : 'N/A','blue'],['Outstanding',`$${(selected.amountOutstanding||0).toLocaleString()}`,'red']].map(([l,v,c]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p><p className={`text-lg font-extrabold text-${c}-600`}>{v}</p></div>
              ))}
            </div>
            {selected.purpose && <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1">PURPOSE</p><p className="text-sm">{selected.purpose}</p></div>}
            {selected.collateral && <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1">COLLATERAL</p><p className="text-sm">{selected.collateral}</p></div>}
            {selected.monthlyPayment > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {[['Monthly Pmt',`$${selected.monthlyPayment?.toLocaleString()}`],['Total Repayable',`$${selected.totalRepayable?.toLocaleString()}`],['Total Interest',`$${selected.totalInterest?.toLocaleString()}`]].map(([l,v]) => (
                  <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[9px] text-[rgb(var(--c-muted))]">{l}</p><p className="text-sm font-extrabold">{v}</p></div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={() => { setApps(p => p.filter(a => a._id !== selected._id)); setDeleteOpen(false); toast.success('Application removed'); }} title="Delete Application" message="Remove this financing application?" confirmLabel="Delete" variant="danger"/>
    </div>
  );
}
