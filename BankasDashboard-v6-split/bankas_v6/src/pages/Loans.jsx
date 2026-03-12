import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, fmt, LOANS } from "../data/constants";

export default function PageLoans() {
  const [sel, setSel] = useState(null);

  const totalDebt    = LOANS.reduce((a,l) => a + l.total, 0);
  const totalPaid    = LOANS.reduce((a,l) => a + l.paid,  0);
  const totalMonthly = LOANS.reduce((a,l) => a + l.monthly, 0);

  return (
    <div className="fu" style={{ display:"flex", flexDirection:"column", gap:18 }}>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[
          { l:"Total Debt",        v:fmt(totalDebt),           c:T.red, icon:"bank"   },
          { l:"Total Paid",        v:fmt(totalPaid),           c:T.em,  icon:"okC"    },
          { l:"Monthly Payments",  v:fmt(totalMonthly),        c:T.amb, icon:"calendar"},
        ].map(k => (
          <div key={k.l} className="ch" style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
            <div style={{ display:"flex",alignItems:"center",gap:12 }}>
              <div style={{ width:48,height:48,borderRadius:14,background:k.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Ic n={k.icon} s={22} c={k.c}/>
              </div>
              <div>
                <div style={{ fontSize:22,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)" }}>{k.v}</div>
                <div style={{ fontSize:12,color:"var(--lite)",marginTop:3 }}>{k.l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Debt overview bar */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:14 }}>
          Overall Debt Progress
        </div>
        <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
          <span style={{ fontSize:13,color:"var(--mid)" }}>
            Paid <strong style={{ color:T.em }}>{fmt(totalPaid)}</strong> of {fmt(totalDebt)}
          </span>
          <span style={{ fontSize:13,fontWeight:800,color:T.em }}>
            {Math.round((totalPaid/totalDebt)*100)}%
          </span>
        </div>
        <div className="pb" style={{ height:12,borderRadius:8 }}>
          <div className="pf" style={{ width:`${(totalPaid/totalDebt)*100}%`,
            background:`linear-gradient(90deg,${T.em},${T.em6})` }}/>
        </div>
        <div style={{ fontSize:11,color:"var(--lite)",marginTop:6 }}>
          {fmt(totalDebt - totalPaid)} remaining across {LOANS.length} loans
        </div>
      </div>

      {/* Loan cards */}
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {LOANS.map((l,i) => {
          const pct     = Math.round((l.paid/l.total)*100);
          const remain  = l.total - l.paid;
          const isOpen  = sel === l.id;
          const moLeft  = Math.round(remain / l.monthly);
          const interest= Math.round(remain * (l.rate/100/12) * moLeft);
          return (
            <div key={l.id} className="fu ch" style={{ background:"var(--card)", borderRadius:20,
              border:`1px solid var(--brd)`, padding:"22px",
              animationDelay:`${i*80}ms` }}>
              <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:16 }}>
                <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                  <div style={{ width:46,height:46,borderRadius:14,background:l.c+"1a",
                    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                    <Ic n="bank" s={20} c={l.c}/>
                  </div>
                  <div>
                    <div style={{ fontSize:15,fontWeight:700,color:"var(--ink)" }}>{l.name}</div>
                    <div style={{ fontSize:12,color:"var(--lite)",marginTop:2 }}>
                      {l.lender} · {l.rate}% APR · Started {l.startDate}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:18,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)" }}>{fmt(l.total)}</div>
                  <div style={{ fontSize:12,color:"var(--lite)",marginTop:2 }}>Original Amount</div>
                </div>
              </div>

              {/* Progress */}
              <div style={{ marginBottom:14 }}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                  <span style={{ fontSize:12,color:"var(--mid)" }}>
                    Paid: <strong style={{ color:T.em }}>{fmt(l.paid)}</strong>
                  </span>
                  <span style={{ fontSize:12,fontWeight:700,color:l.c }}>{pct}% paid off</span>
                </div>
                <div className="pb" style={{ height:9 }}>
                  <div className="pf" style={{ width:`${pct}%`,background:`linear-gradient(90deg,${l.c},${l.c}aa)` }}/>
                </div>
                <div style={{ fontSize:11,color:"var(--lite)",marginTop:4 }}>
                  {fmt(remain)} remaining
                </div>
              </div>

              {/* Key stats */}
              <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:14 }}>
                {[
                  { l:"Monthly",    v:fmt(l.monthly) },
                  { l:"Next Due",   v:l.next         },
                  { l:"Est. Payoff",v:`${moLeft} mo` },
                ].map(s => (
                  <div key={s.l} style={{ background:"var(--brd2)",borderRadius:12,padding:"10px 12px",textAlign:"center" }}>
                    <div style={{ fontSize:11,color:"var(--lite)",marginBottom:4 }}>{s.l}</div>
                    <div style={{ fontSize:14,fontWeight:800,color:"var(--ink)" }}>{s.v}</div>
                  </div>
                ))}
              </div>

              {/* Expand / collapse amortization detail */}
              <button onClick={() => setSel(isOpen ? null : l.id)}
                style={{ display:"flex",alignItems:"center",gap:6,fontSize:12,fontWeight:600,
                  color:T.em,background:"none",cursor:"pointer" }}>
                <Ic n={isOpen?"chevU":"chevD"} s={14} c={T.em}/>
                {isOpen ? "Hide Details" : "Show Breakdown"}
              </button>

              {isOpen && (
                <div className="fu" style={{ marginTop:14,padding:"16px",background:"var(--brd2)",borderRadius:14 }}>
                  <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                    {[
                      ["Principal Remaining", fmt(remain)             ],
                      ["Est. Interest Left",  fmt(interest)           ],
                      ["Loan Term",          `${l.term} years`        ],
                      ["Interest Rate",      `${l.rate}% per year`    ],
                      ["Est. Payoff Date",   `${moLeft} months`       ],
                      ["Lender",             l.lender                 ],
                    ].map(([k,v]) => (
                      <div key={k} style={{ display:"flex",justifyContent:"space-between",
                        padding:"8px 0",borderBottom:"1px solid var(--brd)" }}>
                        <span style={{ fontSize:12,color:"var(--mid)" }}>{k}</span>
                        <span style={{ fontSize:12,fontWeight:700,color:"var(--ink)" }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  <button className="bp" style={{ width:"100%",justifyContent:"center",marginTop:14 }}>
                    Make Extra Payment
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
