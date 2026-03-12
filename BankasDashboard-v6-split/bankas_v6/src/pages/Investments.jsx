import React, { useState, useMemo } from "react";
import Ic from "../components/Icon";
import { T, fmt, fmtPct, fmtK, INVEST_PORTFOLIO } from "../data/constants";
import { DonutChart, SparkLine } from "../components/Charts";

const SECTOR_COLORS = { Tech:T.em, Auto:T.amb, Chips:T.vio, Crypto:T.org, Retail:T.ros };

const SPARK_DATA = {
  AAPL:[180,175,183,178,185,189,187,190,189.5],
  MSFT:[365,370,368,375,372,378,376,380,378.85],
  TSLA:[240,235,242,239,245,248,244,250,248.42],
  NVDA:[820,840,835,860,855,870,865,878,875.39],
  BTC: [64000,62000,65000,63500,66000,67000,66500,67500,67200],
  ETH: [3600,3700,3650,3800,3750,3900,3820,3870,3850],
  AMZN:[3500,3550,3520,3600,3580,3650,3640,3680,3680],
};

export default function PageInvestments() {
  const [hov,    setHov]    = useState(null);
  const [tab,    setTab]    = useState("holdings");
  const [sortBy, setSortBy] = useState("value");

  const totalVal  = INVEST_PORTFOLIO.reduce((a,s) => a + s.qty*s.cur, 0);
  const totalCost = INVEST_PORTFOLIO.reduce((a,s) => a + s.qty*s.buy, 0);
  const totalGain = totalVal - totalCost;
  const totalPct  = (totalGain / totalCost) * 100;

  const sortedPortfolio = useMemo(() => [...INVEST_PORTFOLIO].sort((a,b) => {
    if (sortBy === "value")  return (b.qty*b.cur) - (a.qty*a.cur);
    if (sortBy === "gain")   return ((b.qty*b.cur-b.qty*b.buy)) - ((a.qty*a.cur-a.qty*a.buy));
    if (sortBy === "pct")    return (((b.cur-b.buy)/b.buy)) - (((a.cur-a.buy)/a.buy));
    return a.sym.localeCompare(b.sym);
  }), [sortBy]);

  const donutData = INVEST_PORTFOLIO.map(s => ({
    l:s.sym, pct:s.allocation, c:s.c
  }));

  const sectorMap = {};
  INVEST_PORTFOLIO.forEach(s => {
    const val = s.qty * s.cur;
    sectorMap[s.sector] = (sectorMap[s.sector] || 0) + val;
  });
  const sectors = Object.entries(sectorMap).map(([l,v]) => ({
    l, v, pct:Math.round((v/totalVal)*100), c:SECTOR_COLORS[l]||T.em
  })).sort((a,b) => b.v - a.v);

  return (
    <div className="fu" style={{ display:"flex", flexDirection:"column", gap:18 }}>

      {/* ── KPI row ─────────────────────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          { l:"Portfolio Value",  v:fmt(totalVal),    icon:"coins",   c:T.em,  up:true  },
          { l:"Total Gain/Loss",  v:fmt(totalGain),   icon:"tUp",     c:totalGain>=0?T.em:T.red, up:totalGain>=0 },
          { l:"Return Rate",      v:fmtPct(totalPct), icon:"percent", c:totalPct>=0?T.em:T.red,  up:totalPct>=0  },
          { l:"Total Invested",   v:fmt(totalCost),   icon:"target",  c:T.blu, up:true  },
        ].map(k => (
          <div key={k.l} className="ch fu" style={{ background:"var(--card)", borderRadius:20,
            border:"1px solid var(--brd)", padding:"20px" }}>
            <div style={{ width:44,height:44,borderRadius:13,background:k.c+"1a",
              display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12 }}>
              <Ic n={k.icon} s={20} c={k.c}/>
            </div>
            <div style={{ fontSize:22,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4 }}>{k.v}</div>
            <div style={{ fontSize:12,color:"var(--lite)" }}>{k.l}</div>
          </div>
        ))}
      </div>

      {/* ── Allocation + Sectors ─────────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>

        {/* Portfolio allocation donut */}
        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
          <div style={{ fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16 }}>
            Portfolio Allocation
          </div>
          <DonutChart data={donutData} total={totalVal}/>
        </div>

        {/* Sector breakdown */}
        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
          <div style={{ fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16 }}>
            By Sector
          </div>
          {sectors.map((s,i) => (
            <div key={s.l} style={{ marginBottom:14 }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                  <span style={{ width:10,height:10,borderRadius:3,background:s.c,display:"inline-block" }}/>
                  <span style={{ fontSize:13,fontWeight:600,color:"var(--ink)" }}>{s.l}</span>
                </div>
                <div style={{ display:"flex",gap:12,alignItems:"center" }}>
                  <span style={{ fontSize:11,color:"var(--lite)" }}>{s.pct}%</span>
                  <span style={{ fontSize:13,fontWeight:700,color:"var(--ink)" }}>{fmtK(s.v)}</span>
                </div>
              </div>
              <div className="pb">
                <div className="pf" style={{ width:`${s.pct}%`,background:`linear-gradient(90deg,${s.c},${s.c}bb)` }}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Holdings table ───────────────────────────────────────────────── */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
          <span style={{ fontWeight:800,fontSize:17,color:"var(--ink)",fontFamily:"var(--fd)" }}>Holdings</span>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ fontSize:12 }}>
              {[["value","By Value"],["gain","By Gain"],["pct","By Return"],["alpha","A-Z"]].map(([v,l]) =>
                <option key={v} value={v}>{l}</option>)}
            </select>
            <button className="bp" style={{ fontSize:12, padding:"8px 16px" }}>
              <Ic n="plus" s={13} c="white"/>Add Position
            </button>
          </div>
        </div>

        {/* Column headers */}
        <div style={{ display:"grid", gridTemplateColumns:"2fr 80px 110px 110px 130px 120px",
          gap:0, marginBottom:8, padding:"0 10px" }}>
          {["Asset","Qty","Avg Cost","Current","Gain/Loss","7d Trend"].map(h => (
            <span key={h} style={{ fontSize:11,fontWeight:700,color:"var(--lite)",
              textTransform:"uppercase",letterSpacing:.8,padding:"0 0 10px" }}>{h}</span>
          ))}
        </div>
        <div style={{ height:1,background:"var(--brd)",marginBottom:4 }}/>

        {sortedPortfolio.map((s, i) => {
          const val  = s.qty * s.cur;
          const cost = s.qty * s.buy;
          const gain = val - cost;
          const pct  = (gain / cost) * 100;
          const isH  = hov === i;
          return (
            <div key={s.sym} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}
              style={{ display:"grid", gridTemplateColumns:"2fr 80px 110px 110px 130px 120px",
                gap:0, padding:"13px 10px", borderRadius:12, cursor:"pointer",
                background: isH ? "var(--brd2)" : "transparent",
                transition:"background .15s", marginLeft:-10, marginRight:-10 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:38,height:38,borderRadius:10,background:s.c+"1a",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontWeight:800,fontSize:12,color:s.c }}>{s.sym.slice(0,2)}</div>
                <div>
                  <div style={{ fontSize:14,fontWeight:700,color:"var(--ink)" }}>{s.sym}</div>
                  <div style={{ fontSize:11,color:"var(--lite)",marginTop:1 }}>{s.name}</div>
                </div>
              </div>
              <div style={{ fontSize:14,fontWeight:600,color:"var(--ink)",display:"flex",alignItems:"center" }}>{s.qty}</div>
              <div style={{ fontSize:14,color:"var(--mid)",display:"flex",alignItems:"center" }}>{fmt(s.buy)}</div>
              <div style={{ fontSize:14,fontWeight:700,color:"var(--ink)",display:"flex",alignItems:"center" }}>{fmt(s.cur)}</div>
              <div style={{ display:"flex",flexDirection:"column",justifyContent:"center" }}>
                <div style={{ fontSize:14,fontWeight:700,color:gain>=0?T.em:T.red }}>
                  {gain>=0?"+":""}{fmt(gain)}
                </div>
                <div style={{ fontSize:11,color:gain>=0?T.em:T.red }}>{fmtPct(pct)}</div>
              </div>
              <div style={{ display:"flex", alignItems:"center" }}>
                <SparkLine data={SPARK_DATA[s.sym]||[]} color={gain>=0?T.em:T.red} height={36}/>
              </div>
            </div>
          );
        })}

        {/* Portfolio totals footer */}
        <div style={{ height:1,background:"var(--brd)",margin:"12px 0" }}/>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 80px 110px 110px 130px 120px",
          padding:"10px 10px" }}>
          <span style={{ fontSize:13,fontWeight:700,color:"var(--ink)" }}>Total Portfolio</span>
          <span/>
          <span style={{ fontSize:13,color:"var(--mid)",display:"flex",alignItems:"center" }}>{fmtK(totalCost)}</span>
          <span style={{ fontSize:13,fontWeight:700,color:"var(--ink)",display:"flex",alignItems:"center" }}>{fmtK(totalVal)}</span>
          <div>
            <div style={{ fontSize:14,fontWeight:800,color:totalGain>=0?T.em:T.red }}>{fmtK(totalGain)}</div>
            <div style={{ fontSize:11,color:totalGain>=0?T.em:T.red }}>{fmtPct(totalPct)}</div>
          </div>
          <span/>
        </div>
      </div>
    </div>
  );
}
