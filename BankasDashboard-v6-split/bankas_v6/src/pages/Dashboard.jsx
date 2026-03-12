import React, { useState, useMemo } from "react";
import Ic from "../components/Icon";
import { T, fmt, fmtK, fmtPct, TXNS, CARDS, GOALS, SPEND_CATS, ACTIVITY, LINE_D } from "../data/constants";
import { KpiCard, DonutChart, IncomeChart, SparkLine, WealthForecast } from "../components/Charts";

const SPARK_B = LINE_D.balance.slice(-8);
const SPARK_I = LINE_D.income.slice(-8);
const SPARK_E = LINE_D.expenses.slice(-8);

export default function PageDashboard({ setPage, onTopUp, onTransfer, onRequest, onDetail }) {
  const [cardIdx, setCardIdx] = useState(0);
  const card = CARDS[cardIdx];

  const kpis = [
    { label:"Total Balance", value:"$592,323", change:"+3.5%", up:true,  icon:"wallet",  delay:0,   sparkData:SPARK_B, sub:"vs last month" },
    { label:"Monthly Income", value:"$149,513", change:"-1.2%", up:false, icon:"dollar",  delay:60,  sparkData:SPARK_I, sub:"Jan 2024" },
    { label:"Total Savings",  value:"$79,290",  change:"+8.1%", up:true,  icon:"piggy",   delay:120, sparkData:SPARK_B.map(x=>x*0.13), sub:"18% savings rate" },
    { label:"Expenses",       value:"$41,252",  change:"-4.2%", up:true,  icon:"bar",     delay:180, sparkData:SPARK_E, sub:"Under budget ✓" },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── KPI row ──────────────────────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {kpis.map(k => <KpiCard key={k.label} {...k}/>)}
      </div>

      {/* ── Main grid ────────────────────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 300px", gap:18, alignItems:"start" }}>

        {/* Left column */}
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
          <IncomeChart/>

          {/* Spending breakdown */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
              <div style={{ fontWeight:700, fontSize:16, color:"var(--ink)", fontFamily:"var(--fd)" }}>Spending Breakdown</div>
              <button onClick={() => setPage("analytics")}
                style={{ fontSize:12, color:T.em, fontWeight:700, background:"none", cursor:"pointer" }}>
                Full Analysis →
              </button>
            </div>
            <DonutChart data={SPEND_CATS.slice(0,5)} total={198560}/>
          </div>

          {/* Wealth forecast */}
          <WealthForecast/>
        </div>

        {/* Middle column */}
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

          {/* Recent transactions */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"20px" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
              <span style={{ fontWeight:700, fontSize:16, color:"var(--ink)", fontFamily:"var(--fd)" }}>Recent Transactions</span>
              <button onClick={() => setPage("transactions")}
                style={{ fontSize:12, color:T.em, fontWeight:700, background:"none", cursor:"pointer" }}>
                View All →
              </button>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
              {TXNS.slice(0,8).map((t, i) => {
                const cc = {Shopping:T.amb,Transfer:T.blu,Income:T.em,Food:T.ros,Bills:T.vio,Crypto:T.org,Travel:T.cyn}[t.cat] || T.mid;
                return (
                  <div key={t.id} className="fu" style={{ display:"flex", alignItems:"center", gap:12,
                    padding:"10px 8px", borderRadius:13, cursor:"pointer", transition:"background .15s",
                    animationDelay:`${i*30}ms` }}
                    onClick={() => onDetail(t)}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <div style={{ width:42, height:42, borderRadius:13, background:cc+"22",
                      display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <Ic n={t.icon} s={17} c={cc}/>
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, fontWeight:600, color:"var(--ink)",
                        whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{t.label}</div>
                      <div style={{ fontSize:11, color:"var(--lite)", marginTop:2 }}>{t.date}</div>
                    </div>
                    <div style={{ textAlign:"right", flexShrink:0 }}>
                      <span style={{ fontSize:13, fontWeight:800,
                        color:t.amt>0?T.em:"var(--ink)", fontFamily:"var(--fd)" }}>
                        {t.amt>0?"+":""}{fmt(Math.abs(t.amt))}
                      </span>
                      {t.status === "pending" && (
                        <div style={{ fontSize:10, color:T.amb, fontWeight:700, marginTop:2 }}>Pending</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Activity feed */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"20px" }}>
            <div style={{ fontWeight:700, fontSize:15, color:"var(--ink)", fontFamily:"var(--fd)", marginBottom:14 }}>
              Recent Activity
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
              {ACTIVITY.map((a, i) => (
                <div key={a.id} className="fu" style={{ display:"flex", alignItems:"flex-start", gap:12,
                  padding:"10px 0", borderBottom: i < ACTIVITY.length-1 ? "1px solid var(--brd2)" : "none",
                  animationDelay:`${i*40}ms` }}>
                  <div style={{ width:34, height:34, borderRadius:10, background:a.c+"1a",
                    display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <Ic n={a.icon} s={15} c={a.c}/>
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:"var(--ink)" }}>{a.title}</div>
                    <div style={{ fontSize:11, color:"var(--mid)", marginTop:2 }}>{a.sub}</div>
                  </div>
                  <span style={{ fontSize:10, color:"var(--lite)", whiteSpace:"nowrap", marginTop:2 }}>{a.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Card carousel */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"18px" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
              <span style={{ fontWeight:700, fontSize:15, color:"var(--ink)", fontFamily:"var(--fd)" }}>My Cards</span>
              <button onClick={() => setPage("cards")}
                style={{ fontSize:11, color:T.em, fontWeight:700, background:"none", cursor:"pointer" }}>Manage →</button>
            </div>
            {/* Dot indicators */}
            <div style={{ display:"flex", gap:5, marginBottom:10 }}>
              {CARDS.map((_, i) => (
                <button key={i} onClick={() => setCardIdx(i)}
                  style={{ flex: i===cardIdx?3:1, height:4, borderRadius:4,
                    background: i===cardIdx?T.em:"var(--brd2)", border:"none",
                    cursor:"pointer", transition:"all .3s" }}/>
              ))}
            </div>
            {/* Card visual */}
            <div className="pi" key={card.id} style={{ borderRadius:18, padding:"18px 20px",
              position:"relative", overflow:"hidden",
              background:`linear-gradient(135deg,${card.grad[0]},${card.grad[1]},${card.grad[2]})`,
              minHeight:130 }}>
              <div style={{ position:"absolute",top:-25,right:-25,width:120,height:120,
                borderRadius:"50%",background:"rgba(255,255,255,.08)" }}/>
              <div style={{ position:"absolute",bottom:-35,left:-15,width:130,height:130,
                borderRadius:"50%",background:"rgba(255,255,255,.05)" }}/>
              <div style={{ position:"relative", zIndex:2 }}>
                <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14 }}>
                  <span style={{ color:"white",fontWeight:700,fontSize:12 }}>Bankas</span>
                  <span style={{ color:"white",fontWeight:900,fontSize:13,letterSpacing:2,fontStyle:"italic" }}>
                    {card.brand}
                  </span>
                </div>
                <div style={{ color:"rgba(255,255,255,.9)",fontFamily:"monospace",
                  letterSpacing:"0.15em",fontSize:12,marginBottom:12 }}>
                  **** **** **** {card.last4}
                </div>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-end" }}>
                  <div>
                    <div style={{ color:"rgba(255,255,255,.5)",fontSize:8,textTransform:"uppercase",letterSpacing:1,marginBottom:2 }}>Holder</div>
                    <div style={{ color:"white",fontWeight:700,fontSize:11 }}>{card.holder}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ color:"rgba(255,255,255,.5)",fontSize:8,textTransform:"uppercase",letterSpacing:1,marginBottom:2 }}>Balance</div>
                    <div style={{ color:"white",fontWeight:800,fontSize:13 }}>{fmt(card.bal)}</div>
                  </div>
                </div>
              </div>
            </div>
            {card.frozen && (
              <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:10,
                padding:"8px 12px", background:T.bluL, borderRadius:10 }}>
                <Ic n="lock" s={13} c={T.blu}/>
                <span style={{ fontSize:12, color:T.blu, fontWeight:600 }}>Card is frozen</span>
              </div>
            )}
            {/* Quick action buttons */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:7, marginTop:12 }}>
              {[{l:"Top Up",icon:"arD",f:onTopUp},{l:"Transfer",icon:"send",f:onTransfer},{l:"Request",icon:"arU",f:onRequest}].map(a => (
                <button key={a.l} onClick={a.f}
                  style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:5,
                    padding:"10px 0",border:"1.5px solid var(--brd)",borderRadius:12,
                    background:"var(--card)",cursor:"pointer",fontSize:11,fontWeight:600,
                    color:"var(--ink3)",transition:"all .18s" }}
                  onMouseEnter={e => { e.currentTarget.style.background=T.emL; e.currentTarget.style.borderColor=T.emM; }}
                  onMouseLeave={e => { e.currentTarget.style.background="var(--card)"; e.currentTarget.style.borderColor="var(--brd)"; }}>
                  <Ic n={a.icon} s={16} c="var(--mid)"/>{a.l}
                </button>
              ))}
            </div>
          </div>

          {/* Savings Goals */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"18px" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
              <span style={{ fontWeight:700, fontSize:15, color:"var(--ink)", fontFamily:"var(--fd)" }}>Savings Goals</span>
              <button style={{ width:26,height:26,borderRadius:"50%",border:"1.5px solid var(--brd)",
                display:"flex",alignItems:"center",justifyContent:"center",background:"none",cursor:"pointer",transition:"all .15s" }}
                onMouseEnter={e=>{ e.currentTarget.style.background=T.emL; e.currentTarget.style.borderColor=T.em; }}
                onMouseLeave={e=>{ e.currentTarget.style.background="none"; e.currentTarget.style.borderColor="var(--brd)"; }}>
                <Ic n="plus" s={13} c="var(--mid)"/>
              </button>
            </div>
            {GOALS.slice(0,4).map((g, i) => {
              const pct = Math.round((g.cur / g.tgt) * 100);
              return (
                <div key={g.l} className="fu" style={{ marginBottom: i < 3 ? 14 : 0, animationDelay:`${i*60}ms` }}>
                  <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:6 }}>
                    <div style={{ width:30,height:30,borderRadius:9,background:g.c+"1a",
                      display:"flex",alignItems:"center",justifyContent:"center" }}>
                      <Ic n={g.icon} s={14} c={g.c}/>
                    </div>
                    <span style={{ fontSize:12,fontWeight:600,color:"var(--ink)",flex:1 }}>{g.l}</span>
                    <span style={{ fontSize:12,fontWeight:800,color:g.c }}>{pct}%</span>
                  </div>
                  <div className="pb">
                    <div className="pf" style={{ width:`${pct}%`, background:`linear-gradient(90deg,${g.c},${g.c}bb)` }}/>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", marginTop:4 }}>
                    <span style={{ fontSize:10,color:"var(--lite)" }}>{fmt(g.cur)} of {fmt(g.tgt)}</span>
                    <span style={{ fontSize:10,color:"var(--lite)" }}>Due {g.deadline}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick stats */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"18px" }}>
            <div style={{ fontWeight:700, fontSize:14, color:"var(--ink)", marginBottom:12 }}>Quick Stats</div>
            {[
              ["Net Worth",    "$551,071", T.em  ],
              ["Credit Score", "762",      T.em  ],
              ["Debt Ratio",   "12.4%",    T.amb ],
              ["Savings Rate", "18.3%",    T.em  ],
            ].map(([k, v, c]) => (
              <div key={k} style={{ display:"flex",justifyContent:"space-between",
                alignItems:"center",padding:"9px 0",borderBottom:"1px solid var(--brd2)" }}>
                <span style={{ fontSize:12,color:"var(--mid)" }}>{k}</span>
                <span style={{ fontSize:13,fontWeight:800,color:c,fontFamily:"var(--fd)" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
