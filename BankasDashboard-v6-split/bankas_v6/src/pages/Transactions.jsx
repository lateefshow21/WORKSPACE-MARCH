import React, { useState, useMemo } from "react";
import Ic from "../components/Icon";
import { T, fmt, TXNS } from "../data/constants";
import { StatusBadge, EmptyState } from "../components/UI";
import { useDebounce } from "../hooks/useLS";

const CAT_COLORS = {
  Shopping:T.amb, Transfer:T.blu, Income:T.em, Food:T.ros,
  Bills:T.vio, Crypto:T.org, Travel:T.cyn, Health:T.pnk, Education:T.em,
};
const ALL_CATS = ["All", ...new Set(TXNS.map(t => t.cat))];

export default function PageTransactions({ onDetail, onExport }) {
  const [filt,    setFilt]    = useState("all");
  const [cat,     setCat]     = useState("All");
  const [q,       setQ]       = useState("");
  const [page,    setPageN]   = useState(10);
  const [sort,    setSort]    = useState("newest");
  const [selected,setSelected]= useState(new Set());
  const [bulk,    setBulk]    = useState(false);
  const dq = useDebounce(q, 250);

  const filtered = useMemo(() => TXNS
    .filter(t => filt === "all" || t.type === filt || (filt === "pending" && t.status === "pending"))
    .filter(t => cat === "All" || t.cat === cat)
    .filter(t => !dq || t.label.toLowerCase().includes(dq.toLowerCase()) || t.cat.toLowerCase().includes(dq.toLowerCase()))
    .sort((a,b) => {
      if (sort === "newest")  return new Date(b.raw) - new Date(a.raw);
      if (sort === "oldest")  return new Date(a.raw) - new Date(b.raw);
      if (sort === "highest") return Math.abs(b.amt) - Math.abs(a.amt);
      return Math.abs(a.amt) - Math.abs(b.amt);
    }), [filt, cat, dq, sort]);

  const shown    = filtered.slice(0, page);
  const totalIn  = filtered.filter(t => t.amt > 0).reduce((a,t) => a + t.amt, 0);
  const totalOut = filtered.filter(t => t.amt < 0).reduce((a,t) => a + Math.abs(t.amt), 0);

  const toggleSelect = id => setSelected(s => {
    const n = new Set(s);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });
  const selectAll = () => setSelected(new Set(shown.map(t => t.id)));
  const clearSel  = () => setSelected(new Set());

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

      {/* ── Summary bar ────────────────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[
          { l:"Total In",    v:fmt(totalIn),    c:T.em,  icon:"arDL" },
          { l:"Total Out",   v:fmt(totalOut),   c:T.red, icon:"send"  },
          { l:"Net",         v:fmt(totalIn-totalOut), c:totalIn-totalOut>=0?T.em:T.red, icon:"bar" },
        ].map(k => (
          <div key={k.l} className="ch fu" style={{ background:"var(--card)", borderRadius:16,
            border:"1px solid var(--brd)", padding:"16px 18px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:38,height:38,borderRadius:11,background:k.c+"1a",
                display:"flex",alignItems:"center",justifyContent:"center" }}>
                <Ic n={k.icon} s={18} c={k.c}/>
              </div>
              <div>
                <div style={{ fontSize:18,fontWeight:900,color:k.c,fontFamily:"var(--fd)" }}>{k.v}</div>
                <div style={{ fontSize:11,color:"var(--lite)" }}>{k.l} · {filtered.length} txns</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main table ─────────────────────────────────────────────────── */}
      <div className="fu" style={{ background:"var(--card)", borderRadius:20,
        border:"1px solid var(--brd)", padding:"22px" }}>

        {/* Header row */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
          <span style={{ fontWeight:800, fontSize:18, color:"var(--ink)", fontFamily:"var(--fd)" }}>
            All Transactions
          </span>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            {selected.size > 0 && (
              <>
                <span style={{ fontSize:12, color:T.em, fontWeight:700 }}>{selected.size} selected</span>
                <button className="bg2" style={{ fontSize:12, padding:"7px 14px" }} onClick={clearSel}>
                  Clear
                </button>
                <button className="bp" style={{ fontSize:12, padding:"7px 14px" }}>
                  <Ic n="dl" s={13} c="white"/>Export Selected
                </button>
              </>
            )}
            <select value={sort} onChange={e => setSort(e.target.value)} style={{ fontSize:12 }}>
              {[["newest","Newest"],["oldest","Oldest"],["highest","Highest"],["lowest","Lowest"]].map(([v,l]) =>
                <option key={v} value={v}>{l}</option>)}
            </select>
            <button className="bg2" onClick={onExport}>
              <Ic n="dl" s={14} c="var(--mid)"/>Export
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div style={{ display:"flex", alignItems:"center", gap:8, background:"var(--brd2)",
          borderRadius:12, padding:"9px 14px", marginBottom:12 }}>
          <Ic n="search" s={14} c="var(--lite)"/>
          <input style={{ flex:1, background:"none", border:"none", outline:"none",
            fontSize:13, color:"var(--ink)", fontFamily:"var(--fb)" }}
            placeholder="Search transactions…"
            value={q} onChange={e => setQ(e.target.value)}/>
          {q && (
            <button onClick={() => setQ("")}>
              <Ic n="x" s={13} c="var(--lite)"/>
            </button>
          )}
        </div>

        {/* Type filter */}
        <div className="seg" style={{ marginBottom:10 }}>
          {["all","credit","debit","pending"].map(f => (
            <button key={f} className={`tb${filt===f?" on":""}`}
              onClick={() => setFilt(f)} style={{ flex:1, textTransform:"capitalize" }}>
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>

        {/* Category pills */}
        <div className="h-scroll" style={{ marginBottom:14 }}>
          {ALL_CATS.map(c => (
            <button key={c} onClick={() => setCat(c)}
              style={{ padding:"5px 14px", borderRadius:20, fontSize:12, fontWeight:600,
                border:`1.5px solid ${cat===c ? (CAT_COLORS[c]||T.em) : "var(--brd)"}`,
                background: cat===c ? (CAT_COLORS[c]||T.em)+"1a" : "var(--card)",
                color: cat===c ? (CAT_COLORS[c]||T.em) : "var(--mid)",
                cursor:"pointer", transition:"all .15s", whiteSpace:"nowrap", flexShrink:0 }}>
              {c}
            </button>
          ))}
        </div>

        {/* Results count + select all */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
          marginBottom:10 }}>
          <span style={{ fontSize:12, color:"var(--lite)" }}>
            {filtered.length} transaction{filtered.length!==1?"s":""}
            {dq && ` matching "${dq}"`}
          </span>
          {bulk && (
            <button style={{ fontSize:12, color:T.em, fontWeight:700, background:"none", cursor:"pointer" }}
              onClick={selectAll}>Select all {shown.length}</button>
          )}
        </div>

        {/* Transaction list */}
        <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
          {shown.length === 0 && (
            <EmptyState icon="search" title="No transactions found"
              sub={dq ? `No results for "${dq}"` : "Try adjusting your filters"}/>
          )}
          {shown.map((t, i) => {
            const cc = CAT_COLORS[t.cat] || T.mid;
            const isSel = selected.has(t.id);
            return (
              <div key={t.id} className="fu"
                style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 10px",
                  borderRadius:14, cursor:"pointer", transition:"background .15s",
                  animationDelay:`${i*20}ms`,
                  background: isSel ? T.emL : "transparent",
                  border:`1px solid ${isSel ? T.emM : "transparent"}` }}
                onClick={() => onDetail(t)}
                onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = "var(--brd2)"; }}
                onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = "transparent"; }}>

                {bulk && (
                  <input type="checkbox" checked={isSel}
                    onChange={e => { e.stopPropagation(); toggleSelect(t.id); }}
                    style={{ width:16, height:16, accentColor:T.em, flexShrink:0 }}/>
                )}

                <div style={{ width:44,height:44,borderRadius:14,background:cc+"22",
                  display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                  <Ic n={t.icon} s={18} c={cc}/>
                </div>

                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:14,fontWeight:600,color:"var(--ink)",
                    whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{t.label}</div>
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:3 }}>
                    <span style={{ fontSize:10,color:"white",background:cc,
                      padding:"1px 8px",borderRadius:8,fontWeight:700 }}>{t.cat}</span>
                    <span style={{ fontSize:11,color:"var(--lite)" }}>{t.date}</span>
                    {t.note && <span style={{ fontSize:11,color:"var(--lite)",fontStyle:"italic" }}>"{t.note}"</span>}
                  </div>
                </div>

                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontSize:15,fontWeight:900,color:t.amt>0?T.em:"var(--ink)",fontFamily:"var(--fd)" }}>
                    {t.amt>0?"+":""}{fmt(Math.abs(t.amt))}
                  </div>
                  <StatusBadge s={t.status}/>
                </div>
              </div>
            );
          })}
        </div>

        {/* Load more */}
        {page < filtered.length && (
          <button onClick={() => setPageN(p => p + 10)}
            style={{ width:"100%", marginTop:14, padding:"12px 0", borderRadius:14,
              border:"1.5px solid var(--brd)", background:"var(--card)", fontSize:13,
              fontWeight:700, color:"var(--mid)", cursor:"pointer", transition:"all .15s",
              display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
            onMouseLeave={e => e.currentTarget.style.background = "var(--card)"}>
            <Ic n="refresh" s={14} c="var(--mid)"/>
            Load More ({filtered.length - page} remaining)
          </button>
        )}
      </div>
    </div>
  );
}
