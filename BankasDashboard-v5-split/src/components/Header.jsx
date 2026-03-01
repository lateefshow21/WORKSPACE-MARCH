import React from "react";
import Ic from "./Icon";
import { T, PAGE_TITLES } from "../data/constants";
import { LiveClock, NotifPanel, ProfilePanel } from "./UI";

export default function Header({
  page, theme, setTheme, setPage,
  notifs, setNotifs,
  showNotifs, setShowNotifs,
  showProfile, setShowProfile,
  onOpenCmd, unread
}) {
  return (
    <div style={{background:"var(--card)",borderBottom:"1px solid var(--brd)",padding:"0 28px",height:64,display:"flex",alignItems:"center",gap:14,flexShrink:0,position:"relative",zIndex:5}}>

      {/* ── Page title ───────────────────────────────────────────────────── */}
      <div style={{flex:1}}>
        <div style={{fontFamily:"var(--fd)",fontWeight:800,fontSize:20,color:"var(--ink)"}}>
          {PAGE_TITLES[page] || page}
        </div>
      </div>

      <LiveClock/>

      {/* ── Search button ────────────────────────────────────────────────── */}
      <button
        onClick={onOpenCmd}
        style={{width:36,height:36,borderRadius:11,border:"1.5px solid var(--brd)",background:"var(--card)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}
        onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
        onMouseLeave={e => e.currentTarget.style.background = "var(--card)"}
      >
        <Ic n="search" s={15} c="var(--mid)"/>
      </button>

      {/* ── Notifications ────────────────────────────────────────────────── */}
      <div style={{position:"relative"}}>
        <button
          onClick={() => { setShowNotifs(n => !n); setShowProfile(false); }}
          style={{width:36,height:36,borderRadius:11,border:"1.5px solid var(--brd)",background:"var(--card)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",position:"relative"}}
          onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
          onMouseLeave={e => e.currentTarget.style.background = "var(--card)"}
        >
          <Ic n="bell" s={15} c="var(--mid)"/>
          {unread > 0 && <span style={{position:"absolute",top:6,right:6,width:8,height:8,borderRadius:"50%",background:T.red,border:"2px solid var(--card)"}}/>}
        </button>
        {showNotifs && (
          <NotifPanel
            open
            notifs={notifs}
            onClose={() => setShowNotifs(false)}
            onMarkAll={() => { setNotifs(p => p.map(n => ({ ...n, read: true }))); setShowNotifs(false); }}
          />
        )}
      </div>

      {/* ── Profile ──────────────────────────────────────────────────────── */}
      <div style={{position:"relative"}}>
        <button
          onClick={() => { setShowProfile(p => !p); setShowNotifs(false); }}
          style={{width:36,height:36,borderRadius:"50%",background:T.emL,border:`2px solid ${T.em}`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}
        >
          <Ic n="user" s={17} c={T.em}/>
        </button>
        {showProfile && (
          <ProfilePanel
            open
            onClose={() => setShowProfile(false)}
            onSettings={() => { setPage("settings"); setShowProfile(false); }}
          />
        )}
      </div>

      {/* ── Theme switcher ───────────────────────────────────────────────── */}
      <div className="seg-control">
        {[{v:"light",icon:"sun"},{v:"dark",icon:"moon"},{v:"system",icon:"monitor"}].map(t => (
          <button
            key={t.v}
            className={`seg-btn${theme === t.v ? " active" : ""}`}
            onClick={() => setTheme(t.v)}
            style={{padding:"5px 10px"}}
          >
            <Ic n={t.icon} s={14} c={theme === t.v ? "var(--ink)" : "var(--mid)"}/>
          </button>
        ))}
      </div>
    </div>
  );
}
