import React, { useState } from "react";
import { T, fmt, fmtK, fmtPct, SPEND_CATS, LINE_D } from "../data/constants";
import { DonutChart, LineChart, MultiLineChart, KpiCardV4 } from "../components/Charts";
import Ic from "../components/Icon";

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS_SHORT = ["J","F","M","A","M","J","J","A","S","O","N","D"];

// Simulated spending by day-of-week × hour heat data
const HEATMAP = Array.from({length:7}, (_,d) =>
  Array.from({length:12}, (_,h) => Math.floor(Math.random()*100 + (d>0&&d<6?30:0) + (h>2&&h<8?40:0)))
);

export default function PageAnalytics() {
  const [metric,  setMetric]  = useState("balance");
  const [period,  setPeriod]  = useState("12m");
  const [hovCell, setHovCell] = useState(null);

  const data = LINE_D[metric] || LINE_D.balance;
  const color = { balance:T.em, income:T.blu, expenses:T.red }[metric];
  const last = data[data.length-1], first = data[0];
  const yoy = ((last-first)/first)*100;

  const multiSeries = [
    { label:"Income",   data:LINE_D.income,   color:T.em  },
    { label:"Expenses", data:LINE_D.expenses, color:T.red },
  ];

  return (
    <div className="fu" style={{ display:"flex", flexDirection:"column", gap:18 }}>

      {/* ── KPI strip ──────────────────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        <KpiCardV4 icon="wallet"  label="Net Worth"      value="$551,071"  color={T.em}  trend={+3.5}/>
        <KpiCardV4 icon="bar"     label="Avg Monthly Exp" value="$41,252"  color={T.red} trend={-4.2}/>
        <KpiCardV4 icon="piggy"   label="Savings Rate"   value="18.3%"     color={T.vio} trend={+1.1}/>
        <KpiCardV4 icon="invest"  label="Portfolio ROI"  value="+32.4%"    color={T.blu} trend={+2.3}/>
      </div>

      {/* ── Wealth overview ─────────────────────────────────────────────── */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
          <div>
            <span style={{ fontWeight:800,fontSize:17,color:"var(--ink)",fontFamily:"var(--fd)" }}>
              Wealth Overview
            </span>
            <div style={{ fontSize:12,color:"var(--lite)",marginTop:2 }}>12-month rolling window</div>
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <div className="seg">
              {["balance","income","expenses"].map(m => (
                <button key={m} className={`tb${metric===m?" on":""}`}
                  onClick={() => setMetric(m)} style={{ textTransform:"capitalize" }}>{m}</button>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:20 }}>
          {[
            { l:"Current",    v:fmtK(last),                c:color  },
            { l:"Peak",       v:fmtK(Math.max(...data)),   c:T.em   },
            { l:"Average",    v:fmtK(Math.round(data.reduce((a,b)=>a+b,0)/data.length)), c:"var(--mid)" },
            { l:"YoY Change", v:fmtPct(yoy),               c:yoy>=0?T.em:T.red },
          ].map(s => (
            <div key={s.l} style={{ background:"var(--brd2)",borderRadius:14,padding:"14px 16px" }}>
              <div style={{ fontSize:11,color:"var(--lite)",marginBottom:6 }}>{s.l}</div>
              <div style={{ fontSize:20,fontWeight:900,color:s.c,fontFamily:"var(--fd)" }}>{s.v}</div>
            </div>
          ))}
        </div>
        <LineChart data={data} label={metric} color={color}/>
      </div>

      {/* ── Income vs Expenses chart ─────────────────────────────────────── */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16 }}>
          Income vs Expenses
        </div>
        <MultiLineChart series={multiSeries} labels={LINE_D.labels}/>
      </div>

      {/* ── Spending breakdown + category detail ─────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
          <div style={{ fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:18 }}>
            Spending Breakdown
          </div>
          <DonutChart data={SPEND_CATS} total={198560}/>
        </div>

        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
          <div style={{ fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:18 }}>
            Category Detail
          </div>
          {SPEND_CATS.map((c,i) => (
            <div key={c.l} className="fu" style={{ marginBottom:12, animationDelay:`${i*50}ms` }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5,alignItems:"center" }}>
                <div style={{ display:"flex",alignItems:"center",gap:7 }}>
                  <span style={{ width:10,height:10,borderRadius:3,background:c.c,display:"inline-block" }}/>
                  <span style={{ fontSize:13,fontWeight:600,color:"var(--ink)" }}>{c.l}</span>
                </div>
                <div style={{ display:"flex",gap:10,alignItems:"center" }}>
                  <span style={{ fontSize:11,color:"var(--lite)" }}>{c.pct}%</span>
                  <span style={{ fontSize:13,fontWeight:700,color:"var(--ink)" }}>{fmt(c.amt)}</span>
                </div>
              </div>
              <div className="pb">
                <div className="pf" style={{ width:`${c.pct}%`,background:`linear-gradient(90deg,${c.c},${c.c}bb)` }}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Spending heatmap ─────────────────────────────────────────────── */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4 }}>
          Spending Activity Heatmap
        </div>
        <div style={{ fontSize:12,color:"var(--lite)",marginBottom:16 }}>
          Simulated hourly spend intensity by day of week
        </div>
        <div style={{ overflowX:"auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:`60px repeat(12,1fr)`, gap:4, minWidth:520 }}>
            <div/>
            {["6am","7","8","9","10","11","12pm","1","2","3","4","5pm"].map(h => (
              <div key={h} style={{ fontSize:10,color:"var(--lite)",textAlign:"center" }}>{h}</div>
            ))}
            {HEATMAP.map((row, d) => (
              <React.Fragment key={d}>
                <div style={{ fontSize:11,color:"var(--mid)",display:"flex",alignItems:"center" }}>{DAYS[d]}</div>
                {row.map((val, h) => {
                  const intensity = val / 170;
                  const isHov = hovCell && hovCell[0]===d && hovCell[1]===h;
                  return (
                    <div key={h}
                      style={{ height:22,borderRadius:4,cursor:"pointer",
                        background: `rgba(16,185,129,${intensity.toFixed(2)})`,
                        border: isHov ? `2px solid ${T.em}` : "2px solid transparent",
                        transition:"border-color .1s" }}
                      title={`${DAYS[d]} — ${val} pts`}
                      onMouseEnter={() => setHovCell([d,h])}
                      onMouseLeave={() => setHovCell(null)}/>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:6,marginTop:12,justifyContent:"flex-end" }}>
            <span style={{ fontSize:11,color:"var(--lite)" }}>Less</span>
            {[.1,.25,.45,.65,.9].map(v => (
              <div key={v} style={{ width:14,height:14,borderRadius:3,
                background:`rgba(16,185,129,${v})` }}/>
            ))}
            <span style={{ fontSize:11,color:"var(--lite)" }}>More</span>
          </div>
        </div>
      </div>

      {/* ── Monthly comparison table ─────────────────────────────────────── */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16 }}>
          Monthly Comparison
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"100px repeat(12,1fr)", gap:4 }}>
          <div/>
          {MONTHS_SHORT.map(m => (
            <div key={m} style={{ fontSize:11,fontWeight:700,color:"var(--lite)",textAlign:"center" }}>{m}</div>
          ))}
          {["Balance","Income","Expenses"].map((label, ri) => {
            const series = [LINE_D.balance, LINE_D.income, LINE_D.expenses][ri];
            const color2 = [T.em, T.blu, T.red][ri];
            const maxV = Math.max(...series);
            return (
              <React.Fragment key={label}>
                <div style={{ fontSize:12,color:"var(--mid)",display:"flex",alignItems:"center",fontWeight:600 }}>{label}</div>
                {series.map((v,i) => (
                  <div key={i} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:3 }}>
                    <div style={{ fontSize:10,fontWeight:700,color:color2 }}>{fmtK(v)}</div>
                    <div style={{ width:"100%",borderRadius:3,
                      height:Math.max(4, Math.round((v/maxV)*32)),
                      background:color2,opacity:.7 }}/>
                  </div>
                ))}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
