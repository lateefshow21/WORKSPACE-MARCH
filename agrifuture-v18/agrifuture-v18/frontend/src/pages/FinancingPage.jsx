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
      {/* CREDIT SCORE — v11 */}
      {tab === 'credit_score' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-1 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/10 border border-green-200 rounded-2xl">
              <p className="text-sm font-bold text-green-700 mb-2">Farm Credit Score</p>
              <div className="relative w-36 h-36">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="rgb(var(--c-border))" strokeWidth="12"/>
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#22c55e" strokeWidth="12"
                    strokeDasharray={`${(742/850)*314} 314`} strokeLinecap="round"/>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-green-600">742</span>
                  <span className="text-[9px] text-green-700 font-bold">GOOD</span>
                </div>
              </div>
              <p className="text-xs text-[rgb(var(--c-muted))] mt-3 text-center">Score range: 300–850</p>
              <p className="text-[10px] font-bold text-green-600 mt-1">↑ +28 pts since Jan 2023</p>
            </div>
            <div className="lg:col-span-2 space-y-4">
              <DataCard title="📊 Credit Score Breakdown">
                <div className="space-y-3">
                  {[
                    { factor:'Payment History', score:96, weight:'35%', status:'excellent', detail:'No missed payments in 36 months' },
                    { factor:'Credit Utilization', score:72, weight:'30%', status:'good', detail:'₦580k of ₦800k limit used (72%)' },
                    { factor:'Farm Revenue Stability', score:84, weight:'15%', status:'good', detail:'3-year consistent revenue growth' },
                    { factor:'Collateral Value', score:88, weight:'10%', status:'excellent', detail:'Land + equipment valued at ₦14.2M' },
                    { factor:'Industry Risk (Agriculture)', score:64, weight:'10%', status:'fair', detail:'Seasonal risk flagged by lenders' },
                  ].map(f => (
                    <div key={f.factor} className="flex items-start gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-bold text-xs">{f.factor}</p>
                          <Badge color={f.status === 'excellent' ? 'green' : f.status === 'good' ? 'blue' : 'amber'} size="xs">{f.status}</Badge>
                          <span className="text-[9px] text-[rgb(var(--c-muted))] ml-auto">Weight: {f.weight}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <ProgressBar value={f.score} max={100} color={f.score >= 85 ? 'green' : f.score >= 70 ? 'blue' : 'amber'} height="h-1.5" className="flex-1"/>
                          <span className="text-[9px] font-bold w-8">{f.score}/100</span>
                        </div>
                        <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">{f.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="💡 Score Improvement Tips">
              {[
                { action:'Reduce credit utilization to below 60%', impact:'+18 pts', effort:'Medium', timeline:'2–3 months' },
                { action:'Register additional collateral (tractor + drone)', impact:'+12 pts', effort:'Low', timeline:'2–4 weeks' },
                { action:'Add farm insurance coverage', impact:'+9 pts', effort:'Low', timeline:'1 week' },
                { action:'Connect bank statement (12 months)', impact:'+8 pts', effort:'Very Low', timeline:'Immediate' },
                { action:'Link NIRSAL profile & certification docs', impact:'+6 pts', effort:'Low', timeline:'1–2 weeks' },
              ].map(tip => (
                <div key={tip.action} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl mb-2">
                  <div className="flex-1">
                    <p className="text-xs font-semibold">{tip.action}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">Effort: {tip.effort} · Timeline: {tip.timeline}</p>
                  </div>
                  <Badge color="green" size="xs">{tip.impact}</Badge>
                </div>
              ))}
            </DataCard>
            <DataCard title="🏦 Credit Score History">
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={[
                  {month:'Jan 23',score:714},{month:'Mar 23',score:718},{month:'May 23',score:724},
                  {month:'Jul 23',score:728},{month:'Sep 23',score:736},{month:'Oct 23',score:742},
                ]}>
                  <XAxis dataKey="month" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[700,770]} tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip/>
                  <Line type="monotone" dataKey="score" name="Credit Score" stroke="#22c55e" strokeWidth={2.5} dot={{r:4,fill:'#22c55e'}}/>
                </LineChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        </div>
      )}

      {/* LENDER NETWORK — v11 */}
      {tab === 'lenders' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏦 Agrifuture Lender Marketplace" message="Compare loan products from 14 verified agricultural lenders. Your credit score of 742 qualifies you for premium rates." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Pre-Qualified Lenders','8 of 14','green'],['Best Rate Offer','8.5% p.a.','teal'],['Max Loan Available','₦15,000,000','blue'],['Avg Approval Time','3–5 days','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-3">
            {[
              { name:'NIRSAL Microfinance Bank', logo:'🏦', type:'Government', rate:'6–9%', max:'₦20M', tenor:'12–60 mo', security:'Group/Land', features:['No collateral for <₦2M','Government backed','Grace period available','Agriculture specialist'], eligible:true, rating:4.8, reviews:2840 },
              { name:'BOA Nigeria (Bank of Agriculture)', logo:'🌾', type:'Development Bank', rate:'8–12%', max:'₦50M', tenor:'12–84 mo', security:'Land/Equipment', features:['Longest tenor','Largest amounts','Needs land title','Input financing available'], eligible:true, rating:4.2, reviews:1240 },
              { name:'AgriCredit Ltd', logo:'💳', type:'Fintech', rate:'14–18%', max:'₦5M', tenor:'6–24 mo', security:'None (digital)', features:['Instant approval 15min','No land title needed','Mobile app','Higher rates'], eligible:true, rating:4.5, reviews:8420 },
              { name:'Wema Bank AgriLoan', logo:'🏛️', type:'Commercial Bank', rate:'18–22%', max:'₦10M', tenor:'6–36 mo', security:'Equipment/Stock', features:['Existing customers only','Fast disbursement','Flexible repayment','Commodity-backed option'], eligible:false, rating:3.8, reviews:482 },
              { name:'FarmFund Cooperative', logo:'🤝', type:'Cooperative', rate:'4–6%', max:'₦2M', tenor:'6–18 mo', security:'Peer guarantee', features:['Lowest rates','Members only','Community backed','Slow process'], eligible:true, rating:4.0, reviews:380 },
            ].map(l => (
              <div key={l.name} className={`flex items-start gap-4 p-4 rounded-2xl border ${l.eligible ? 'border-green-200 bg-green-50/5' : 'border-[rgb(var(--c-border))] opacity-60'}`}>
                <div className="w-12 h-12 rounded-2xl bg-[rgb(var(--c-bg))] flex items-center justify-center text-3xl shrink-0">{l.logo}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-extrabold text-sm">{l.name}</p>
                    <Badge color="blue" size="xs">{l.type}</Badge>
                    {l.eligible && <Badge color="green" size="xs">✓ Pre-qualified</Badge>}
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[10px] mb-2">
                    {[['Rate',l.rate],['Max Amount',l.max],['Tenor',l.tenor],['Security',l.security]].map(([k,v]) => (
                      <div key={k}><span className="text-[rgb(var(--c-muted))]">{k}: </span><span className="font-bold">{v}</span></div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {l.features.map(f => <span key={f} className="text-[8px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded-full text-[rgb(var(--c-muted))]">{f}</span>)}
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-2">
                  <div className="flex items-center gap-1 justify-end">
                    <span className="text-amber-400">★</span>
                    <span className="text-xs font-bold">{l.rating}</span>
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">({l.reviews})</span>
                  </div>
                  {l.eligible && <Button size="xs" onClick={() => toast.success(`Application started: ${l.name}`)}>Apply Now</Button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INSURANCE — v11 */}
      {tab === 'insurance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Policies','3','green'],['Total Coverage','₦28,400,000','blue'],['Annual Premium','₦284,000','amber'],['Pending Claims','1 (₦840,000)','red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🛡️ Active Insurance Policies">
              <div className="space-y-3">
                {[
                  { type:'Multi-Peril Crop Insurance (MPCI)', provider:'NIA / AIICO', coverage:'₦12,000,000', premium:'₦120,000/yr', crops:'Rice, Maize, Cassava', perils:'Drought, Flood, Hail, Pest', status:'active', expiry:'Dec 31, 2023', claimStatus:null },
                  { type:'Livestock Mortality Insurance', provider:'AIICO Agriculture', coverage:'₦8,400,000', premium:'₦84,000/yr', crops:'18 Cattle, 24 Goats', perils:'Death, Theft, Disease', status:'active', expiry:'Mar 31, 2024', claimStatus:null },
                  { type:'Farm Equipment Insurance', provider:'Leadway Assurance', coverage:'₦8,000,000', premium:'₦80,000/yr', crops:'Tractors, Drone, Pumps', perils:'Theft, Damage, Fire', status:'active', expiry:'Jun 30, 2024', claimStatus:'claim_pending' },
                ].map(p => (
                  <div key={p.type} className={`p-4 rounded-2xl border ${p.claimStatus ? 'border-amber-200 bg-amber-50/10' : 'border-green-200 bg-green-50/5'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-extrabold text-xs">{p.type}</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))]">{p.provider} · Expires {p.expiry}</p>
                      </div>
                      <div className="text-right">
                        <Badge color={p.claimStatus ? 'amber' : 'green'} size="xs">{p.claimStatus ? 'Claim pending' : '✓ Active'}</Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[9px]">
                      <div><span className="text-[rgb(var(--c-muted))]">Coverage: </span><span className="font-bold text-blue-600">{p.coverage}</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Premium: </span><span className="font-bold text-amber-600">{p.premium}</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Covers: </span><span className="font-bold">{p.crops}</span></div>
                      <div><span className="text-[rgb(var(--c-muted))]">Perils: </span><span className="font-bold">{p.perils}</span></div>
                    </div>
                    {p.claimStatus && <div className="mt-2 flex gap-2"><Button size="xs" variant="warning" onClick={() => toast.success('Claim status viewed')}>View Claim</Button><Button size="xs" variant="secondary" onClick={() => toast.success('Documents uploaded')}>Upload Docs</Button></div>}
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="📋 Insurance Gaps & Recommendations">
                <div className="space-y-3">
                  {[
                    { type:'Parametric Weather Insurance', gap:'No drought/rain index cover', recommendation:'Index-based insurance pays when rainfall drops below 30mm/week — no loss adjustment needed. Cost: ~₦42,000/yr', priority:'high' },
                    { type:'Carbon Credits Insurance', gap:'Carbon credit reversal risk uninsured', recommendation:'Emerging product: protects against buffer pool deductions. Recommended for Verra VCS projects.', priority:'medium' },
                    { type:'Business Interruption Insurance', gap:'No revenue cover if production stops', recommendation:'Covers up to 6 months lost revenue due to insurable events. Useful for large operations.', priority:'low' },
                  ].map(g => (
                    <div key={g.type} className={`p-3.5 rounded-2xl border ${g.priority === 'high' ? 'border-red-200 bg-red-50/10' : g.priority === 'medium' ? 'border-amber-200 bg-amber-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-extrabold text-xs">{g.type}</p>
                        <Badge color={g.priority === 'high' ? 'red' : g.priority === 'medium' ? 'amber' : 'gray'} size="xs">{g.priority} priority</Badge>
                      </div>
                      <p className="text-[10px] text-red-500 mb-1.5">Gap: {g.gap}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{g.recommendation}</p>
                      <Button size="xs" variant="secondary" className="mt-2" onClick={() => toast.success(`Quote requested: ${g.type}`)}>Get Quote</Button>
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="📊 Claims History">
                <div className="space-y-2">
                  {[
                    { date:'Oct 2023', type:'Equipment theft — drone', amount:420000, status:'pending', payout:null },
                    { date:'Aug 2023', type:'Flood damage — Field Z 0.4ha', amount:280000, status:'paid', payout:260000 },
                    { date:'Feb 2023', type:'Cattle death — 2 head', amount:180000, status:'paid', payout:172000 },
                  ].map(c => (
                    <div key={c.date+c.type} className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="text-xs font-bold">{c.type}</p>
                        <Badge color={c.status === 'paid' ? 'green' : 'amber'} size="xs">{c.status}</Badge>
                      </div>
                      <div className="flex gap-3 text-[9px] text-[rgb(var(--c-muted))]">
                        <span>📅 {c.date}</span>
                        <span>Claimed: ₦{c.amount.toLocaleString()}</span>
                        {c.payout && <span className="text-green-600 font-bold">Paid: ₦{c.payout.toLocaleString()}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}


      {tab === 'loan_calculator' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧮 Agricultural Loan Calculator" message="Model loan scenarios, compare interest rates, and understand true cost of borrowing before committing to any facility." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🧮 Loan Comparison Engine">
              <div className="space-y-4">
                {[
                  {lender:'BOA AgriSMEIS (existing)',principal:5000000,rate:5,tenure:36,payment:149700,total:5389200,interest:389200,collateral:'Farm title + GlobalG.A.P. cert',status:'active'},
                  {lender:'NIRSAL AgriSMEIS (applying)',principal:8000000,rate:5,tenure:48,payment:184200,total:8841600,interest:841600,collateral:'Farm assets + NIRSAL guarantee',status:'recommended'},
                  {lender:'Commercial Bank (Zenith)',principal:5000000,rate:24,tenure:24,payment:272600,total:6542400,interest:1542400,collateral:'Real estate required',status:'expensive'},
                  {lender:'BoI SME Loan',principal:5000000,rate:9,tenure:36,payment:159000,total:5724000,interest:724000,collateral:'Equipment + inventory',status:'alternative'},
                ].map(l => (
                  <div key={l.lender} className={`p-3.5 rounded-2xl border ${l.status==='active'?'border-green-200 bg-green-50/10':l.status==='recommended'?'border-blue-200 bg-blue-50/10':l.status==='expensive'?'border-red-200 bg-red-50/10':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-extrabold text-xs">{l.lender}</p>
                      <Badge color={l.status==='active'?'green':l.status==='recommended'?'blue':l.status==='expensive'?'red':'gray'} size="xs">{l.status}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[9px]">
                      <div><p className="text-[rgb(var(--c-muted))]">Principal</p><p className="font-bold">₦{l.principal.toLocaleString()}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Rate / Tenure</p><p className="font-bold">{l.rate}% / {l.tenure}mo</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Monthly Payment</p><p className="font-bold">₦{l.payment.toLocaleString()}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Total Repayment</p><p className="font-bold">₦{l.total.toLocaleString()}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Total Interest</p><p className={`font-extrabold ${l.interest>1000000?'text-red-500':'text-amber-500'}`}>₦{l.interest.toLocaleString()}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Collateral</p><p className="font-semibold text-[8px]">{l.collateral}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 Loan Portfolio — Current Position">
              <div className="space-y-3">
                <div className="p-3.5 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-2xl">
                  <p className="font-bold text-sm mb-2 text-blue-700">Current Debt Summary</p>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between"><span>BOA AgriSMEIS balance</span><span className="font-bold">₦4,620,000</span></div>
                    <div className="flex justify-between"><span>Monthly payment</span><span className="font-bold">₦149,700</span></div>
                    <div className="flex justify-between"><span>Remaining tenure</span><span className="font-bold">31 months</span></div>
                    <div className="flex justify-between"><span>Interest rate</span><span className="font-bold text-green-600">5% (subsidised)</span></div>
                    <div className="flex justify-between border-t mt-2 pt-2"><span className="font-bold">Debt Service Coverage Ratio</span><span className="font-extrabold text-green-600">3.8x</span></div>
                  </div>
                </div>
                <div className="p-3.5 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-2xl">
                  <p className="font-bold text-sm mb-2 text-green-700">Borrowing Capacity</p>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between"><span>NIRSAL pre-approval (est.)</span><span className="font-bold text-green-600">₦5–8M</span></div>
                    <div className="flex justify-between"><span>Commercial capacity</span><span className="font-bold">₦3–5M (collateral)</span></div>
                    <div className="flex justify-between"><span>Recommended new debt</span><span className="font-bold">≤ ₦8M (DSCR stays &gt;2x)</span></div>
                  </div>
                </div>
                <div className="p-3.5 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-2xl">
                  <p className="font-bold text-sm mb-2 text-amber-700">Planned Use of NIRSAL Loan</p>
                  {[
                    {use:'Drip irrigation — Field E + Field A',amount:'₦840,000'},
                    {use:'Grain storage silo (200 tonne)',amount:'₦1,200,000'},
                    {use:'Moringa processing equipment',amount:'₦480,000'},
                    {use:'Working capital reserve',amount:'₦480,000'},
                  ].map(u => (
                    <div key={u.use} className="flex justify-between text-xs mb-1.5"><span className="text-[rgb(var(--c-muted))]">{u.use}</span><span className="font-bold">{u.amount}</span></div>
                  ))}
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'grant_finder' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🎁 Agricultural Grant & Subsidy Finder" message="Available grants, subsidies, and non-repayable funding for Nigerian farmers from government, development banks, and international organisations." dismissible/>
          <div className="space-y-4">
            {[
              {grant:'AFEX Agri-SME Climate Fund',type:'Grant + Loan',amount:'$5,000–$50,000',eligibility:'Smallholder + commercial. Climate-smart practices required.',deadline:'Rolling (quarterly)',source:'AFEX + FMF',status:'eligible',requirements:['GlobalG.A.P. certification ✓','Active bank account ✓','Farm size 5+ ha ✓','Climate-smart practice evidence needed']},
              {grant:'NABDA Bioeconomy Grant',type:'Grant',amount:'₦500,000–₦2,000,000',eligibility:'Farms adopting biocontrol, biofertilizer, or biotechnology products.',deadline:'Nov 30, 2023',source:'NABDA Nigeria',status:'eligible',requirements:['Biocontrol use documented ✓','Submit application + farm profile','Vet inspector visit required']},
              {grant:'AFDB Agriculture Transformation Fund (Nigeria)',type:'Concessional loan',amount:'$10,000–$500,000',eligibility:'Commercial farms with export potential, GlobalG.A.P. cert.',deadline:'Open applications',source:'African Development Bank',status:'eligible',requirements:['Export track record ✓','Certification ✓','Business plan required']},
              {grant:'FMoA Presidential Fertilizer Initiative',type:'Subsidy',amount:'50% fertilizer subsidy',eligibility:'Registered farmers, NIRSAL profile active.',deadline:'Annual — register by Dec 1',source:'FMoA Nigeria',status:'apply_now',requirements:['NIRSAL registration ✓','Farmer registration — complete Nov 2023']},
              {grant:'GIZ SEDIN Agri-Business Support',type:'Technical Assistance + Grant',amount:'€5,000–€25,000',eligibility:'Agri-SMEs in North-Central Nigeria.',deadline:'Applications: Q1 2024',source:'GIZ Nigeria',status:'watch',requirements:['Nasarawa/Abuja location ✓','3+ years in operation ✓','Job creation demonstrated needed']},
            ].map(g => (
              <div key={g.grant} className={`p-4 rounded-2xl border ${g.status==='apply_now'?'border-green-300 bg-green-50/20':g.status==='eligible'?'border-blue-200':'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-extrabold text-sm">{g.grant}</p>
                      <Badge color={g.type==='Grant'?'green':g.type.includes('loan')||g.type.includes('Loan')?'blue':'teal'} size="xs">{g.type}</Badge>
                      <Badge color={g.status==='apply_now'?'green':g.status==='eligible'?'blue':'gray'} dot size="xs">{g.status.replace('_',' ')}</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{g.source} · Deadline: {g.deadline}</p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="font-extrabold text-green-600 text-sm">{g.amount}</p>
                  </div>
                </div>
                <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2">{g.eligibility}</p>
                <div className="flex flex-wrap gap-1">
                  {g.requirements.map(r => <span key={r} className={`text-[8px] px-1.5 py-0.5 rounded-full border ${r.includes('✓')?'border-green-200 text-green-600 bg-green-50 dark:bg-green-900/10':'border-amber-200 text-amber-600 bg-amber-50 dark:bg-amber-900/10'}`}>{r}</span>)}
                </div>
                {(g.status==='eligible'||g.status==='apply_now') && <button onClick={() => toast.success(`Starting application: ${g.grant}`)} className="mt-2 text-[9px] font-bold text-green-600 hover:underline">Start Application →</button>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'loan_calculator' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🧮 Agricultural Loan Calculator" message="Compare loan products and calculate true cost of borrowing, repayment schedules, and impact on farm profitability." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🧮 Loan Comparison Calculator">
              <div className="space-y-3">
                {[
                  {product:'NIRSAL AgriSMEIS',rate:5,amount:5000000,tenor:5,type:'Single digit',monthly:94350,total_interest:659100,total_cost:5659100,available:true,eligible:true},
                  {product:'BOA Agricultural Loan',rate:9,amount:5000000,tenor:3,type:'Development finance',monthly:159008,total_interest:724288,total_cost:5724288,available:true,eligible:true},
                  {product:'Commercial Bank (CBN Agri Fund)',rate:9,amount:5000000,tenor:7,type:'CBN facility',monthly:79944,total_interest:1715296,total_cost:6715296,available:true,eligible:true},
                  {product:'Commercial Bank (Open Market)',rate:28,amount:5000000,tenor:3,type:'Commercial',monthly:217620,total_interest:2834320,total_cost:7834320,available:true,eligible:true},
                  {product:'AgroFin Microfinance',rate:42,amount:500000,tenor:1,type:'Microfinance',monthly:52458,total_interest:129496,total_cost:629496,available:true,eligible:true},
                ].map(loan => (
                  <div key={loan.product} className={`p-3.5 rounded-2xl border ${loan.rate<=9?'border-green-200 bg-green-50/10':'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-extrabold text-sm">{loan.product}</p>
                          {loan.rate<=9 && <Badge color="green" size="xs">✓ Recommended</Badge>}
                        </div>
                        <Badge color="blue" size="xs">{loan.type}</Badge>
                      </div>
                      <p className={`text-2xl font-black shrink-0 ml-2 ${loan.rate<=9?'text-green-600':loan.rate<=15?'text-blue-500':loan.rate<=25?'text-amber-500':'text-red-500'}`}>{loan.rate}%</p>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-[9px]">
                      <div><p className="text-[rgb(var(--c-muted))]">Principal</p><p className="font-bold">₦{loan.amount.toLocaleString()}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Tenor</p><p className="font-bold">{loan.tenor} years</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Monthly</p><p className="font-bold">₦{loan.monthly.toLocaleString()}</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Total Interest</p><p className={`font-bold ${loan.total_interest<1000000?'text-green-600':'text-red-500'}`}>₦{loan.total_interest.toLocaleString()}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 Debt Service vs Farm Income Capacity">
              <div className="space-y-3">
                <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl text-xs">
                  <p className="font-bold text-green-700 mb-2">✅ Current Debt Service Coverage</p>
                  <div className="space-y-1.5">
                    {[['Annual Net Farm Income','$6,284 (₦9,426,000)'],['Existing BOA Repayment','₦180,000/year'],['DSCR (current)','52.4x — Excellent'],['Max new debt capacity','₦4,000,000/year (comfortable)'],].map(([k,v]) => (
                      <div key={k} className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">{k}</span><span className="font-bold">{v}</span></div>
                    ))}
                  </div>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl text-xs">
                  <p className="font-bold text-blue-700 mb-2">🏦 If NIRSAL ₦5M Loan Taken</p>
                  <div className="space-y-1.5">
                    {[['New monthly repayment','₦94,350/month'],['Annual debt service','₦1,132,200/year'],['New DSCR','8.3x — Still excellent'],['Breakeven revenue','₦1,312,200 (14% of income)'],['Recommended use','Drip system + storage silo'],].map(([k,v]) => (
                      <div key={k} className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">{k}</span><span className="font-bold">{v}</span></div>
                    ))}
                  </div>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

    </div>
  );
}
