import React, { useState, useEffect, useRef } from "react";
import Ic from "./Icon";
import { T, fmt, fmtK, fmtPct, CHART_D, LINE_D, SPEND_CATS, GOALS } from "../data/constants";
import { useCountUp } from "../hooks/useLS";

// ── KPI Card v3 (original) ────────────────────────────────────────────────────
export function KpiCard({ label, value, change, up, icon, delay = 0, sub, sparkData }) {
  return (
    <div className="ch fu" style={{ background:"var(--card)", borderRadius:20,
      border:"1px solid var(--brd)", padding:"20px 20px 16px", cursor:"pointer",
      boxShadow:"0 1px 3px rgba(15,23,42,.05)", animationDelay:`${delay}ms` }}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:14 }}>
        <div style={{ width:46, height:46, borderRadius:14, background: up ? T.emL : T.redL,
          display:"flex", alignItems:"center", justifyContent:"center" }}>
          <Ic n={icon} s={20} c={up ? T.em : T.red}/>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:5, padding:"4px 10px",
          borderRadius:20, background: up ? T.emL : T.redL, border:`1px solid ${up ? T.emM : T.redM}` }}>
          <Ic n={up ? "tUp" : "tDn"} s={11} c={up ? T.em : T.red}/>
          <span style={{ fontSize:11, fontWeight:700, color: up ? T.em7 : T.red }}>{change}</span>
        </div>
      </div>
      <div style={{ fontSize:26, fontWeight:900, color:"var(--ink)", letterSpacing:"-0.6px",
        fontFamily:"var(--fd)", marginBottom:5 }}>{value}</div>
      <div style={{ fontSize:12, color:"var(--lite)", marginBottom: sparkData ? 10 : 12 }}>{label}</div>
      {sparkData
        ? <SparkLine data={sparkData} color={up ? T.em : T.red}/>
        : <div style={{ height:3, borderRadius:3, background:"var(--brd2)", overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${up ? 72 : 40}%`,
              background:`linear-gradient(90deg,${up ? T.em : T.red},${up ? T.em6 : "#dc2626"})`,
              borderRadius:3 }}/>
          </div>
      }
      {sub && <div style={{ fontSize:11, color:"var(--lite)", marginTop:6 }}>{sub}</div>}
    </div>
  );
}

// ── Spark line ────────────────────────────────────────────────────────────────
export function SparkLine({ data, color = T.em, height = 36 }) {
  if (!data || data.length < 2) return null;
  const W = 200, H = height;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * W,
    y: H - ((v - min) / range) * H * 0.85 - H * 0.075,
  }));
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${d} L${pts[pts.length-1].x},${H} L0,${H} Z`;
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`sp-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".2"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sp-${color.replace("#","")})`}/>
      <path d={d} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={pts[pts.length-1].x} cy={pts[pts.length-1].y} r={3} fill={color}/>
    </svg>
  );
}

// ── KPI Card v4 (with animated counter) ──────────────────────────────────────
export function KpiCardV4({ icon, label, value, color, trend, animVal, sub }) {
  const count = useCountUp(animVal || 0);
  return (
    <div className="kpi-card ch"
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "var(--shadow-lg)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = ""; e.currentTarget.style.transform = ""; }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ width:44, height:44, borderRadius:14, background:color+"1a",
          display:"flex", alignItems:"center", justifyContent:"center" }}>
          <Ic n={icon} s={22} c={color}/>
        </div>
        {trend !== undefined && (
          <span style={{ fontSize:11, fontWeight:700, color: trend > 0 ? T.em : T.red,
            background: trend > 0 ? T.emL : T.redL, padding:"3px 8px", borderRadius:20,
            display:"flex", alignItems:"center", gap:3 }}>
            <Ic n={trend > 0 ? "tUp" : "tDn"} s={10} c={trend > 0 ? T.em : T.red}/>
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div>
        <div style={{ fontSize:26, fontWeight:900, color:"var(--ink)", fontFamily:"var(--fd)", lineHeight:1 }}>
          {animVal ? `$${count.toLocaleString()}` : value}
        </div>
        <div style={{ fontSize:13, color:"var(--mid)", marginTop:5 }}>{label}</div>
        {sub && <div style={{ fontSize:11, color:"var(--lite)", marginTop:3 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ── Wealth Forecast ───────────────────────────────────────────────────────────
export function WealthForecast() {
  const [rate, setRate] = useState(20);
  const [scenario, setScenario] = useState("moderate");
  const base = 592323;
  const multipliers = { conservative:0.004, moderate:0.008, aggressive:0.014 };
  const colors = { conservative:T.blu, moderate:T.em, aggressive:T.vio };
  const m = multipliers[scenario];
  const projected = Array.from({ length:13 }, (_, i) =>
    Math.round(base * Math.pow(1.006, i) + base * m * (rate / 100) * i)
  );
  const maxP = Math.max(...projected);
  return (
    <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px 24px" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
        <div>
          <span style={{ fontWeight:700, fontSize:15, color:"var(--ink)", fontFamily:"var(--fd)" }}>Wealth Forecast</span>
          <div style={{ fontSize:11, color:"var(--mid)", marginTop:2 }}>12-month projection</div>
        </div>
        <div className="seg" style={{ fontSize:12 }}>
          {["conservative","moderate","aggressive"].map(s => (
            <button key={s} className={`tb${scenario === s ? " on" : ""}`}
              onClick={() => setScenario(s)} style={{ fontSize:11, padding:"5px 10px" }}>
              {s.charAt(0).toUpperCase() + s.slice(0,3)}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14,
        padding:"10px 14px", background:"var(--brd2)", borderRadius:12 }}>
        <span style={{ fontSize:12, color:"var(--mid)", whiteSpace:"nowrap" }}>Savings rate</span>
        <input type="range" min={5} max={50} value={rate} onChange={e => setRate(Number(e.target.value))}
          style={{ flex:1, accentColor: colors[scenario] }}/>
        <span style={{ fontSize:13, fontWeight:700, color:colors[scenario], minWidth:36, textAlign:"right" }}>{rate}%</span>
      </div>
      <div style={{ display:"flex", alignItems:"flex-end", gap:3, height:90, marginBottom:10 }}>
        {projected.slice(1).map((v, i) => (
          <div key={i} style={{ flex:1, borderRadius:"4px 4px 0 0",
            background:`linear-gradient(to top,${colors[scenario]},${colors[scenario]}88)`,
            height:`${(v/maxP)*100}%`, transition:"height .5s", cursor:"default" }}
            title={`$${Math.round(v/1000)}k`}/>
        ))}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end" }}>
        <div>
          <div style={{ fontSize:11, color:"var(--mid)" }}>Current Balance</div>
          <div style={{ fontSize:16, fontWeight:800, color:"var(--ink)", fontFamily:"var(--fd)" }}>${Math.round(base/1000)}k</div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:11, color:"var(--mid)" }}>Projected (12mo)</div>
          <div style={{ fontSize:16, fontWeight:800, color:colors[scenario], fontFamily:"var(--fd)" }}>
            ${Math.round(projected[12]/1000)}k
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Donut chart ───────────────────────────────────────────────────────────────
export function DonutChart({ data, size = 160, total }) {
  const [hov, setHov] = useState(null);
  const cx = size/2, cy = size/2, r = size*0.39, r2 = size*0.26;
  const sum = data.reduce((a,b) => a + b.pct, 0);
  let angle = -90;
  const slices = data.map(d => {
    const start = angle, sweep = (d.pct / sum) * 360;
    angle += sweep;
    const rad = Math.PI / 180;
    const x1=cx+r*Math.cos(rad*start), y1=cy+r*Math.sin(rad*start);
    const x2=cx+r*Math.cos(rad*(start+sweep)), y2=cy+r*Math.sin(rad*(start+sweep));
    const x3=cx+r2*Math.cos(rad*(start+sweep)), y3=cy+r2*Math.sin(rad*(start+sweep));
    const x4=cx+r2*Math.cos(rad*start), y4=cy+r2*Math.sin(rad*start);
    const large = sweep > 180 ? 1 : 0;
    return { ...d, path:`M${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} L${x3},${y3} A${r2},${r2} 0 ${large},0 ${x4},${y4} Z` };
  });
  const hd = hov !== null ? data[hov] : null;
  return (
    <div style={{ display:"flex", alignItems:"center", gap:24, padding:"4px 0" }}>
      <div style={{ position:"relative", flexShrink:0 }}>
        <svg width={size} height={size}>
          {slices.map((s, i) => (
            <path key={i} d={s.path}
              fill={hov===i ? s.c : s.c + (hov===null ? "" : "88")}
              style={{ cursor:"pointer", transition:"opacity .2s, transform .2s", transformOrigin:`${cx}px ${cy}px`,
                transform: hov===i ? "scale(1.04)" : "scale(1)" }}
              onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}/>
          ))}
        </svg>
        <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"center", pointerEvents:"none" }}>
          {hd
            ? <>
                <div style={{ fontSize:12, fontWeight:700, color:hd.c }}>{hd.l}</div>
                <div style={{ fontSize:16, fontWeight:900, color:"var(--ink)", fontFamily:"var(--fd)" }}>{hd.pct}%</div>
              </>
            : <>
                <div style={{ fontSize:10, color:"var(--lite)" }}>Total</div>
                <div style={{ fontSize:14, fontWeight:900, color:"var(--ink)", fontFamily:"var(--fd)" }}>
                  {total ? fmtK(total) : fmtK(198560)}
                </div>
              </>
          }
        </div>
      </div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", gap:7 }}>
        {data.map((d, i) => (
          <div key={d.l} style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer",
            opacity: hov===null || hov===i ? 1 : .4, transition:"opacity .2s" }}
            onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}>
            <span style={{ width:10, height:10, borderRadius:3, background:d.c, flexShrink:0 }}/>
            <span style={{ fontSize:12, flex:1, color:"var(--ink3)", fontWeight:500 }}>{d.l}</span>
            <span style={{ fontSize:12, fontWeight:700, color:"var(--ink)" }}>{d.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Line / Area chart ─────────────────────────────────────────────────────────
export function LineChart({ data, label, color = T.em, showArea = true }) {
  const [hov, setHov] = useState(null);
  const W = 480, H = 140;
  const pad = { l:50, r:20, t:16, b:28 };
  const iW = W-pad.l-pad.r, iH = H-pad.t-pad.b;
  const min = Math.min(...data), max = Math.max(...data), range = max-min||1;
  const pts = data.map((v, i) => ({
    x: pad.l + i*(iW/(data.length-1)),
    y: pad.t + iH - ((v-min)/range)*iH, v,
  }));
  const pathD = pts.map((p,i) => `${i===0?"M":"L"}${p.x},${p.y}`).join(" ");
  const areaD = `${pathD} L${pts[pts.length-1].x},${pad.t+iH} L${pts[0].x},${pad.t+iH} Z`;
  const yTicks = [0,.25,.5,.75,1].map(t => ({ v: min+t*range, y: pad.t+iH-t*iH }));
  const gid = `lg-${label}-${color.replace("#","")}`;
  return (
    <div style={{ position:"relative" }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow:"visible" }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity=".25"/>
            <stop offset="100%" stopColor={color} stopOpacity="0"/>
          </linearGradient>
        </defs>
        {yTicks.map(t => (
          <g key={t.y}>
            <line x1={pad.l} y1={t.y} x2={W-pad.r} y2={t.y} stroke="var(--brd)" strokeWidth={0.8}/>
            <text x={pad.l-8} y={t.y+4} textAnchor="end" fontSize={9} fill="var(--lite)">{fmtK(t.v)}</text>
          </g>
        ))}
        {pts.map((p,i) => (
          <text key={i} x={p.x} y={H-4} textAnchor="middle" fontSize={9} fill="var(--lite)">
            {LINE_D.labels[i]}
          </text>
        ))}
        {showArea && <path d={areaD} fill={`url(#${gid})`}/>}
        <path d={pathD} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"/>
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={hov===i ? 6 : 3.5}
              fill={hov===i ? color : "var(--card)"} stroke={color} strokeWidth={2}
              style={{ cursor:"pointer", transition:"r .15s" }}
              onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}/>
            {hov === i && <>
              <rect x={p.x-40} y={p.y-36} width={80} height={26} rx={7} fill="var(--ink2)"/>
              <text x={p.x} y={p.y-19} textAnchor="middle" fontSize={11} fill="white" fontWeight="700">
                {fmtK(p.v)}
              </text>
            </>}
          </g>
        ))}
      </svg>
    </div>
  );
}

// ── Multi-line comparison chart ───────────────────────────────────────────────
export function MultiLineChart({ series, labels }) {
  const [hov, setHov] = useState(null);
  const W = 480, H = 150, pad = { l:52, r:16, t:16, b:28 };
  const iW = W-pad.l-pad.r, iH = H-pad.t-pad.b;
  const allVals = series.flatMap(s => s.data);
  const min = Math.min(...allVals), max = Math.max(...allVals), range = max-min||1;
  const getY = v => pad.t + iH - ((v-min)/range)*iH;
  const yTicks = [0,.25,.5,.75,1].map(t => ({ v:min+t*range, y:pad.t+iH-t*iH }));
  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow:"visible" }}>
        <defs>
          {series.map(s => (
            <linearGradient key={s.label} id={`ml-${s.label}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity=".15"/>
              <stop offset="100%" stopColor={s.color} stopOpacity="0"/>
            </linearGradient>
          ))}
        </defs>
        {yTicks.map(t => (
          <g key={t.y}>
            <line x1={pad.l} y1={t.y} x2={W-pad.r} y2={t.y} stroke="var(--brd)" strokeWidth={0.7}/>
            <text x={pad.l-6} y={t.y+4} textAnchor="end" fontSize={9} fill="var(--lite)">{fmtK(t.v)}</text>
          </g>
        ))}
        {labels.map((l,i) => (
          <text key={i} x={pad.l+(i/(labels.length-1))*iW} y={H-4}
            textAnchor="middle" fontSize={9} fill="var(--lite)">{l}</text>
        ))}
        {series.map(s => {
          const pts = s.data.map((v,i) => ({ x:pad.l+(i/(s.data.length-1))*iW, y:getY(v), v }));
          const d = pts.map((p,i) => `${i===0?"M":"L"}${p.x},${p.y}`).join(" ");
          const area = `${d} L${pts[pts.length-1].x},${pad.t+iH} L${pts[0].x},${pad.t+iH} Z`;
          return (
            <g key={s.label}>
              <path d={area} fill={`url(#ml-${s.label})`}/>
              <path d={d} fill="none" stroke={s.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/>
            </g>
          );
        })}
      </svg>
      <div style={{ display:"flex", gap:16, justifyContent:"center", marginTop:8 }}>
        {series.map(s => (
          <div key={s.label} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color:"var(--mid)" }}>
            <span style={{ width:12, height:3, borderRadius:2, background:s.color, display:"inline-block" }}/>
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Income bar chart ──────────────────────────────────────────────────────────
export function IncomeChart() {
  const [hov, setHov] = useState(null);
  const [period, setPeriod] = useState("Monthly");
  const maxV = Math.max(...CHART_D.map(d => d.t));
  const yVals = [200000, 150000, 100000, 50000, 0];
  return (
    <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)",
      padding:"22px 24px", boxShadow:"0 1px 3px rgba(15,23,42,.05)" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <div style={{ display:"flex", alignItems:"center", gap:18 }}>
          <span style={{ fontWeight:700, fontSize:16, color:"var(--ink)", fontFamily:"var(--fd)" }}>Income Goals</span>
          <div style={{ display:"flex", gap:12 }}>
            {[{l:"Achieved",c:T.em},{l:"Target",c:"var(--brd)"}].map(x => (
              <span key={x.l} style={{ display:"flex", alignItems:"center", gap:5, fontSize:12, color:"var(--mid)" }}>
                <span style={{ width:10, height:10, borderRadius:3, background:x.c, display:"inline-block" }}/>{x.l}
              </span>
            ))}
          </div>
        </div>
        <div className="seg">
          {["Weekly","Monthly","Yearly"].map(p => (
            <button key={p} className={`tb${period===p?" on":""}`} onClick={() => setPeriod(p)}>{p}</button>
          ))}
        </div>
      </div>
      <div style={{ display:"flex", gap:6, height:200 }}>
        <div style={{ display:"flex", flexDirection:"column", justifyContent:"space-between",
          width:54, paddingBottom:28, textAlign:"right" }}>
          {yVals.map(v => <span key={v} style={{ fontSize:10, color:"var(--lite)" }}>{v===0?"0":fmtK(v)}</span>)}
        </div>
        <div style={{ flex:1, position:"relative" }}>
          <div style={{ position:"absolute", inset:0, paddingBottom:28, pointerEvents:"none" }}>
            {yVals.map((_,i) => (
              <div key={i} style={{ position:"absolute", top:`${(i/(yVals.length-1))*100}%`,
                left:0, right:0, borderTop:"1px dashed var(--brd)", opacity:.7 }}/>
            ))}
          </div>
          <div style={{ display:"flex", alignItems:"flex-end", height:"100%", gap:4, paddingBottom:28, position:"relative" }}>
            {CHART_D.map((d, i) => {
              const isH = hov === i;
              const tH = `${(d.t/maxV)*82}%`, aH = `${(d.a/maxV)*82}%`;
              return (
                <div key={d.m} style={{ flex:1, display:"flex", alignItems:"flex-end", gap:2,
                  position:"relative", cursor:"pointer", height:"100%" }}
                  onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}>
                  {isH && (
                    <div className="pi" style={{ position:"absolute", bottom:"calc(100% + 8px)",
                      left:"50%", transform:"translateX(-50%)", background:"var(--ink2)", color:"white",
                      fontSize:11, borderRadius:10, padding:"8px 12px", whiteSpace:"nowrap", zIndex:20 }}>
                      <div style={{ display:"flex", gap:5, marginBottom:3 }}>
                        <span style={{ width:8, height:8, borderRadius:2, background:T.em, display:"inline-block", marginTop:2 }}/>
                        <span style={{ fontWeight:700 }}>{fmtK(d.a)}</span>
                      </div>
                      <div style={{ display:"flex", gap:5 }}>
                        <span style={{ width:8, height:8, borderRadius:2, background:"#94a3b8", display:"inline-block", marginTop:2 }}/>
                        <span style={{ fontWeight:700 }}>{fmtK(d.t)}</span>
                      </div>
                      <div style={{ position:"absolute", bottom:-5, left:"50%", transform:"translateX(-50%)",
                        width:10, height:10, background:"var(--ink2)", clipPath:"polygon(0 0,100% 0,50% 100%)" }}/>
                    </div>
                  )}
                  <div style={{ flex:1, height:tH, borderRadius:"5px 5px 0 0",
                    background: isH ? "#c4b5fd" : "var(--brd)", transition:"all .2s" }}/>
                  <div style={{ flex:1, height:aH, borderRadius:"5px 5px 0 0",
                    background: isH ? T.em6 : `linear-gradient(180deg,${T.em},${T.em6})`,
                    transition:"all .2s", boxShadow: isH ? `0 -4px 12px ${T.em}44` : "none" }}/>
                  <span style={{ position:"absolute", bottom:6, left:"50%", transform:"translateX(-50%)",
                    fontSize:10, color: isH ? T.em : "var(--lite)", fontWeight: isH ? 700 : 400,
                    transition:"all .2s", whiteSpace:"nowrap" }}>{d.m}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Net-worth area chart (3 series: balance, income, expenses) ────────────────
export function NetWorthChart() {
  const [metric, setMetric] = useState("balance");
  const metricColor = { balance:T.em, income:T.blu, expenses:T.red };
  const data = LINE_D[metric] || LINE_D.balance;
  const color = metricColor[metric];
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:12 }}>
        <div className="seg">
          {["balance","income","expenses"].map(m => (
            <button key={m} className={`tb${metric===m?" on":""}`}
              onClick={() => setMetric(m)} style={{ textTransform:"capitalize" }}>{m}</button>
          ))}
        </div>
      </div>
      <LineChart data={data} label={metric} color={color}/>
    </div>
  );
}
