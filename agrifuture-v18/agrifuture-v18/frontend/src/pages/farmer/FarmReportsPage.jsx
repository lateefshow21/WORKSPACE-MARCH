import { useState } from 'react';
const REPORTS = [
  {id:'r1',name:'Q3 2024 Farm Performance Report',type:'performance',period:'Jul–Sep 2024',size:'2.4 MB',generated:'2024-10-01',status:'ready'},
  {id:'r2',name:'Annual Revenue & Expense Summary',type:'financial',period:'Jan–Sep 2024',size:'1.8 MB',generated:'2024-10-05',status:'ready'},
  {id:'r3',name:'Crop Yield vs Forecast Analysis',type:'yield',period:'2024 Season',size:'3.1 MB',generated:'2024-10-10',status:'ready'},
  {id:'r4',name:'Buyer Engagement & Retention Report',type:'buyers',period:'Q1–Q3 2024',size:'1.2 MB',generated:'2024-10-08',status:'ready'},
  {id:'r5',name:'Compliance & Certifications Status',type:'compliance',period:'As of Oct 2024',size:'0.9 MB',generated:'2024-10-12',status:'ready'},
];
const TYPES = {performance:'📊',financial:'💰',yield:'🌾',buyers:'🤝',compliance:'🏅'};

export default function FarmReportsPage() {
  const [gen, setGen] = useState(false);
  const [form, setForm] = useState({name:'',type:'performance',period:'',format:'pdf'});
  const [generating, setGenerating] = useState(false);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => { setGenerating(false); setGen(false); }, 2000);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Farm Reports <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Generate, download and share professional farm reports</p>
        </div>
        <button onClick={()=>setGen(true)} className="px-4 py-2 bg-[rgb(var(--c-accent))] text-white rounded-lg text-sm font-semibold hover:opacity-90">+ Generate Report</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'Total Reports',v:'5',i:'📄'},{l:'This Month',v:'3',i:'📅'},{l:'Downloaded',v:'12',i:'⬇️'},{l:'Scheduled',v:'2',i:'🔄'}].map(k=>(
          <div key={k.l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">{k.i}</div>
            <div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.v}</div>
            <div className="text-xs text-[rgb(var(--c-muted))]">{k.l}</div>
          </div>
        ))}
      </div>

      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[rgb(var(--c-border))] flex items-center justify-between">
          <h3 className="font-semibold text-[rgb(var(--c-text))]">Report Library</h3>
          <select className="border border-[rgb(var(--c-border))] rounded-lg px-3 py-1.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]">
            <option>All Types</option><option>Performance</option><option>Financial</option><option>Yield</option>
          </select>
        </div>
        <div className="divide-y divide-[rgb(var(--c-border))]">
          {REPORTS.map(r=>(
            <div key={r.id} className="flex items-center gap-4 px-5 py-4 hover:bg-[rgb(var(--c-bg))] transition-colors">
              <div className="text-2xl">{TYPES[r.type]}</div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-[rgb(var(--c-text))] truncate">{r.name}</div>
                <div className="text-xs text-[rgb(var(--c-muted))]">{r.period} · Generated {r.generated} · {r.size}</div>
              </div>
              <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full capitalize">{r.status}</span>
              <div className="flex gap-2">
                <button className="p-2 text-sm border border-[rgb(var(--c-border))] rounded-lg hover:bg-gray-50 text-[rgb(var(--c-text))]" title="Download">⬇️</button>
                <button className="p-2 text-sm border border-[rgb(var(--c-border))] rounded-lg hover:bg-gray-50 text-[rgb(var(--c-text))]" title="Share">📤</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {gen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[rgb(var(--c-surface))] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-[rgb(var(--c-text))]">Generate New Report</h3>
            <div className="space-y-3">
              <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">Report Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Q4 2024 Summary" className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/></div>
              <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">Report Type</label>
                <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]">
                  <option value="performance">Farm Performance</option><option value="financial">Financial Summary</option><option value="yield">Crop Yield Analysis</option><option value="buyers">Buyer Insights</option><option value="compliance">Compliance Status</option>
                </select>
              </div>
              <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">Period</label><input value={form.period} onChange={e=>setForm({...form,period:e.target.value})} placeholder="e.g. Jan–Dec 2024" className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/></div>
              <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">Format</label>
                <select value={form.format} onChange={e=>setForm({...form,format:e.target.value})} className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]">
                  <option value="pdf">PDF</option><option value="excel">Excel (.xlsx)</option><option value="csv">CSV</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleGenerate} disabled={generating} className="flex-1 py-2.5 bg-[rgb(var(--c-accent))] text-white rounded-xl font-medium text-sm hover:opacity-90 disabled:opacity-50">
                {generating ? '⏳ Generating...' : 'Generate Report'}
              </button>
              <button onClick={()=>setGen(false)} className="px-4 py-2.5 border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))] rounded-xl text-sm hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
