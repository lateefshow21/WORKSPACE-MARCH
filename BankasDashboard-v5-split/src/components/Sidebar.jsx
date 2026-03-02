import React from "react";
import Ic from "./Icon";
import { T, NAV_MAIN, NAV_OTHER } from "../data/constants";

export default function Sidebar({ page, setPage, sidebar, setSidebar, onOpenCmd }) {
  return (
    <div style={{width:sidebar?265:72,flexShrink:0,background:"var(--card)",borderRight:"1px solid var(--brd)",display:"flex",flexDirection:"column",transition:"width .3s cubic-bezier(.4,0,.2,1)",overflow:"hidden",position:"relative",zIndex:10}}>

      {/* ── Logo row ─────────────────────────────────────────────────────── */}
      <div style={{padding:"20px 18px 16px",display:"flex",alignItems:"center",gap:12,borderBottom:"1px solid var(--brd)"}}>
        <div style={{width:38,height:38,borderRadius:12,background:`linear-gradient(135deg,${T.em},${T.em6})`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:`0 4px 14px ${T.em}44`}}>
          <Ic n="dollar" s={20} c="white"/>
        </div>
        {sidebar && <span style={{fontFamily:"var(--fd)",fontWeight:800,fontSize:20,color:"var(--ink)",whiteSpace:"nowrap"}}>Bankas</span>}
        <button
          onClick={() => setSidebar(!sidebar)}
          style={{marginLeft:"auto",width:28,height:28,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",border:"none",background:"transparent",cursor:"pointer"}}
          onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        >
          <Ic n={sidebar ? "chevL" : "chevR"} s={15} c="var(--lite)"/>
        </button>
      </div>

      {/* ── Search shortcut ──────────────────────────────────────────────── */}
      {sidebar && (
        <div style={{padding:"12px 14px"}}>
          <button
            onClick={onOpenCmd}
            style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"9px 12px",background:"var(--brd2)",borderRadius:12,cursor:"pointer",border:"none"}}
            onMouseEnter={e => e.currentTarget.style.background = "var(--brd)"}
            onMouseLeave={e => e.currentTarget.style.background = "var(--brd2)"}
          >
            <Ic n="search" s={14} c="var(--lite)"/>
            <span style={{fontSize:13,color:"var(--lite)",flex:1,textAlign:"left"}}>Search...</span>
            <kbd style={{fontSize:10,color:"var(--liter)",background:"var(--card)",padding:"2px 6px",borderRadius:5,fontFamily:"monospace"}}>Ctrl+K</kbd>
          </button>
        </div>
      )}

      {/* ── Nav links ────────────────────────────────────────────────────── */}
      <div style={{flex:1,overflowY:"auto",padding:"4px 10px"}}>
        {NAV_MAIN.map(n => (
          <button
            key={n.id}
            className={`nav-btn${page === n.id ? " active" : ""}`}
            onClick={() => setPage(n.id)}
            title={!sidebar ? n.label : ""}
          >
            <Ic n={n.icon} s={18} c={page === n.id ? "var(--em7)" : "var(--mid)"}/>
            {sidebar && <span style={{whiteSpace:"nowrap"}}>{n.label}</span>}
          </button>
        ))}
        <div className="divider"/>
        {NAV_OTHER.map(n => (
          <button
            key={n.id}
            className={`nav-btn${page === n.id ? " active" : ""}`}
            onClick={() => setPage(n.id)}
            title={!sidebar ? n.label : ""}
          >
            <Ic n={n.icon} s={18} c={page === n.id ? "var(--em7)" : "var(--mid)"}/>
            {sidebar && <span style={{whiteSpace:"nowrap"}}>{n.label}</span>}
          </button>
        ))}
      </div>

      {/* ── User footer ──────────────────────────────────────────────────── */}
      <div style={{padding:"12px 14px",borderTop:"1px solid var(--brd)",display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:36,height:36,borderRadius:"50%",background:T.emL,border:`2px solid ${T.em}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
          <Ic n="user" s={18} c={T.em}/>
        </div>
        {sidebar && (
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:13,fontWeight:700,color:"var(--ink)"}}>Richard Azet</div>
            <div style={{fontSize:11,color:"var(--lite)"}}>Premium</div>
          </div>
        )}
        {sidebar && (
          <button
            onClick={() => setPage("settings")}
            style={{width:28,height:28,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",border:"none",background:"transparent",cursor:"pointer"}}
            onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <Ic n="settings" s={14} c="var(--lite)"/>
          </button>
        )}
      </div>
    </div>
  );
}
