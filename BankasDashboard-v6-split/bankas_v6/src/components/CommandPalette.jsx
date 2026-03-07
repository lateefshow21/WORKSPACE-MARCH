import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Ic from "./Icon";
import { T, CMD_NAV, CMD_ACT } from "../data/constants";

export default function CommandPalette({ open, onClose, onNav, onAct }) {
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(0);
  const inputRef = useRef();
  const listRef = useRef([]);

  useEffect(() => {
    if (open) {
      setQ("");
      setFocused(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const lq = q.toLowerCase();
    if (!q) return { nav: CMD_NAV.slice(0, 8), act: CMD_ACT.slice(0, 6) };
    return {
      nav: CMD_NAV.filter(i => i.label.toLowerCase().includes(lq)),
      act: CMD_ACT.filter(i => i.label.toLowerCase().includes(lq)),
    };
  }, [q]);

  const allItems = [...filtered.nav.map(i => ({ ...i, kind:"nav" })),
                    ...filtered.act.map(i => ({ ...i, kind:"act" }))];

  const handleKey = useCallback(e => {
    if (e.key === "ArrowDown") { e.preventDefault(); setFocused(f => Math.min(f+1, allItems.length-1)); }
    if (e.key === "ArrowUp")   { e.preventDefault(); setFocused(f => Math.max(f-1, 0)); }
    if (e.key === "Enter") {
      e.preventDefault();
      const item = allItems[focused];
      if (!item) return;
      if (item.kind === "nav") { onNav(item.id || item.page); onClose(); }
      else { onAct(item.act); onClose(); }
    }
    if (e.key === "Escape") onClose();
  }, [allItems, focused, onNav, onAct, onClose]);

  if (!open) return null;

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,.65)",
      backdropFilter:"blur(14px)", zIndex:2000, display:"flex", alignItems:"flex-start",
      justifyContent:"center", paddingTop:80, animation:"fadeIn .15s ease" }} onClick={onClose}>
      <div style={{ background:"var(--card)", borderRadius:20, width:580, maxWidth:"92vw",
        boxShadow:"var(--shadow-2xl)", animation:"popIn .2s ease", overflow:"hidden",
        border:"1px solid var(--brd)" }} onClick={e => e.stopPropagation()}>

        {/* Search input */}
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"14px 18px",
          borderBottom:"1px solid var(--brd)" }}>
          <Ic n="search" s={18} c="var(--mid)"/>
          <input ref={inputRef} style={{ flex:1, fontSize:16, color:"var(--ink)",
            background:"transparent", outline:"none", border:"none", fontFamily:"inherit" }}
            placeholder="Search pages and actions…"
            value={q} onChange={e => { setQ(e.target.value); setFocused(0); }}
            onKeyDown={handleKey}/>
          {q && (
            <button onClick={() => setQ("")} style={{ color:"var(--lite)" }}>
              <Ic n="x" s={14} c="var(--lite)"/>
            </button>
          )}
          <kbd style={{ fontSize:11, color:"var(--lite)", background:"var(--brd2)",
            padding:"3px 7px", borderRadius:6, fontFamily:"monospace", flexShrink:0 }}>ESC</kbd>
        </div>

        {/* Results */}
        <div style={{ maxHeight:420, overflowY:"auto", padding:"6px 0" }}>
          {/* Navigate section */}
          {filtered.nav.length > 0 && (
            <>
              <div style={{ fontSize:10, fontWeight:700, color:"var(--lite)",
                textTransform:"uppercase", letterSpacing:.9, padding:"8px 18px 4px" }}>
                Navigate
              </div>
              {filtered.nav.map((item, idx) => {
                const globalIdx = idx;
                const isFoc = focused === globalIdx;
                return (
                  <button key={item.label}
                    ref={el => listRef.current[globalIdx] = el}
                    style={{ width:"100%", display:"flex", alignItems:"center", gap:12,
                      padding:"10px 18px", background: isFoc ? "var(--brd2)" : "none",
                      cursor:"pointer", transition:"background .1s" }}
                    onClick={() => { onNav(item.id || item.page); onClose(); }}
                    onMouseEnter={() => setFocused(globalIdx)}>
                    <div style={{ width:34, height:34, borderRadius:10, background:"var(--brd2)",
                      display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <Ic n={item.icon} s={16} c="var(--mid)"/>
                    </div>
                    <span style={{ fontSize:14, color:"var(--ink)", fontWeight:500, flex:1, textAlign:"left" }}>
                      {item.label}
                    </span>
                    {isFoc && <kbd style={{ fontSize:10, background:"var(--brd)", color:"var(--mid)",
                      padding:"2px 6px", borderRadius:5, fontFamily:"monospace" }}>↵</kbd>}
                  </button>
                );
              })}
            </>
          )}

          {/* Actions section */}
          {filtered.act.length > 0 && (
            <>
              <div style={{ fontSize:10, fontWeight:700, color:"var(--lite)",
                textTransform:"uppercase", letterSpacing:.9, padding:"10px 18px 4px" }}>
                Quick Actions
              </div>
              {filtered.act.map((item, idx) => {
                const globalIdx = filtered.nav.length + idx;
                const isFoc = focused === globalIdx;
                return (
                  <button key={item.label}
                    ref={el => listRef.current[globalIdx] = el}
                    style={{ width:"100%", display:"flex", alignItems:"center", gap:12,
                      padding:"10px 18px", background: isFoc ? T.emL : "none",
                      cursor:"pointer", transition:"background .1s" }}
                    onClick={() => { onAct(item.act); onClose(); }}
                    onMouseEnter={() => setFocused(globalIdx)}>
                    <div style={{ width:34, height:34, borderRadius:10, background:T.emL,
                      display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <Ic n={item.icon} s={16} c={T.em7}/>
                    </div>
                    <span style={{ fontSize:14, color:"var(--ink)", fontWeight:500, flex:1, textAlign:"left" }}>
                      {item.label}
                    </span>
                    <span style={{ fontSize:11, fontWeight:700, color:T.em,
                      background:T.emL, padding:"2px 8px", borderRadius:8, flexShrink:0 }}>
                      action
                    </span>
                    {isFoc && <kbd style={{ fontSize:10, background:"var(--brd)", color:"var(--mid)",
                      padding:"2px 6px", borderRadius:5, fontFamily:"monospace" }}>↵</kbd>}
                  </button>
                );
              })}
            </>
          )}

          {filtered.nav.length === 0 && filtered.act.length === 0 && (
            <div style={{ textAlign:"center", padding:"40px 0", color:"var(--lite)", fontSize:14 }}>
              <Ic n="search" s={28} c="var(--brd)" st={{ display:"block", margin:"0 auto 12px" }}/>
              No results for "{q}"
            </div>
          )}
        </div>

        {/* Footer hints */}
        <div style={{ padding:"10px 18px", borderTop:"1px solid var(--brd)",
          display:"flex", gap:16, fontSize:11, color:"var(--lite)", alignItems:"center" }}>
          <span style={{ display:"flex", alignItems:"center", gap:4 }}>
            <kbd style={{ background:"var(--brd2)", padding:"1px 5px", borderRadius:4, fontFamily:"monospace" }}>↑↓</kbd>
            navigate
          </span>
          <span style={{ display:"flex", alignItems:"center", gap:4 }}>
            <kbd style={{ background:"var(--brd2)", padding:"1px 5px", borderRadius:4, fontFamily:"monospace" }}>↵</kbd>
            select
          </span>
          <span style={{ display:"flex", alignItems:"center", gap:4 }}>
            <kbd style={{ background:"var(--brd2)", padding:"1px 5px", borderRadius:4, fontFamily:"monospace" }}>ESC</kbd>
            close
          </span>
          <span style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:4 }}>
            <kbd style={{ background:"var(--brd2)", padding:"1px 5px", borderRadius:4, fontFamily:"monospace" }}>⌘K</kbd>
            open
          </span>
        </div>
      </div>
    </div>
  );
}
