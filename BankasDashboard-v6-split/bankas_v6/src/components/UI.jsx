import React, { useState, useEffect, useRef } from "react";
import Ic from "./Icon";
import { T } from "../data/constants";

// ── Spin ──────────────────────────────────────────────────────────────────────
export function Spin({ size = 16, color = "white" }) {
  return (
    <span className="sp" style={{
      display:"inline-block", width:size, height:size,
      border:`2px solid ${color}44`, borderTopColor:color, borderRadius:"50%"
    }}/>
  );
}

// ── Toggle ────────────────────────────────────────────────────────────────────
export const Toggle = ({ on, set, color = T.em, size = "md" }) => {
  const w = size === "sm" ? 36 : 46;
  const h = size === "sm" ? 20 : 26;
  const dot = size === "sm" ? 14 : 20;
  const offLeft = 3, onLeft = size === "sm" ? 19 : 23;
  return (
    <button className="sw" onClick={() => set(!on)}
      style={{ width:w, height:h, background: on ? color : "var(--brd2)" }}>
      <span style={{ left: on ? onLeft : offLeft, width:dot, height:dot }}/>
    </button>
  );
};

// ── Skeleton variants ─────────────────────────────────────────────────────────
export const Sk = ({ w = "100%", h = 16, r = 8, style = {} }) => (
  <div className="sk" style={{ width:w, height:h, borderRadius:r, ...style }}/>
);

export function SkCard() {
  return (
    <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:22 }}>
      <Sk w={40} h={40} r={14} style={{ marginBottom:14 }}/>
      <Sk h={26} style={{ marginBottom:8 }}/>
      <Sk h={13} w="60%"/>
    </div>
  );
}

export function SkPage() {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[0,1,2,3].map(i => <SkCard key={i}/>)}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 300px", gap:18 }}>
        {[320,320,280].map((h,i) => (
          <div key={i} style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:22, height:h }}>
            <Sk h={20} w="50%" style={{ marginBottom:16 }}/>
            {[0,1,2,3,4].map(j => <Sk key={j} h={13} style={{ marginBottom:10 }}/>)}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MRow / SBadge ─────────────────────────────────────────────────────────────
export const MRow = ({ k, v, last = false }) => (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
    padding:"11px 0", borderBottom: last ? "none" : "1px solid var(--brd2)" }}>
    <span style={{ fontSize:13, color:"var(--mid)" }}>{k}</span>
    <span style={{ fontSize:13, fontWeight:600, color:"var(--ink)" }}>{v}</span>
  </div>
);

export const SBadge = ({ s }) => {
  const m = {
    completed:{ bg:T.emL,    c:T.em7  },
    pending:  { bg:T.ambL,   c:T.amb  },
    failed:   { bg:T.redL,   c:T.red  },
    active:   { bg:T.emL,    c:T.em7  },
    inactive: { bg:"var(--brd2)", c:"var(--mid)" },
    frozen:   { bg:T.bluL,   c:T.blu  },
  };
  const x = m[s] || m.completed;
  return (
    <span style={{ padding:"3px 9px", borderRadius:20, background:x.bg,
      color:x.c, fontSize:11, fontWeight:700, textTransform:"capitalize" }}>{s}</span>
  );
};

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ name = "?", color = T.em, size = 36, src }) {
  const initials = name.split(" ").map(w => w[0]).slice(0,2).join("").toUpperCase();
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:color,
      color:"white", display:"flex", alignItems:"center", justifyContent:"center",
      fontWeight:700, fontSize:Math.round(size * 0.35), flexShrink:0, overflow:"hidden" }}>
      {src
        ? <img src={src} alt={name} style={{ width:"100%", height:"100%", objectFit:"cover" }}
            onError={e => { e.target.style.display = "none"; }}/>
        : initials}
    </div>
  );
}

// ── Chip / colored tag ────────────────────────────────────────────────────────
export function Chip({ label, color = T.em, bg, icon }) {
  const bg2 = bg || color + "1a";
  return (
    <span className="chip" style={{ background:bg2, color }}>
      {icon && <Ic n={icon} s={11} c={color}/>}
      {label}
    </span>
  );
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
export function Tabs({ tabs, active, onChange, color = T.em }) {
  return (
    <div style={{ display:"flex", borderBottom:"2px solid var(--brd)", gap:0 }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          style={{ padding:"10px 18px", fontSize:13, fontWeight: active === t.id ? 700 : 500,
            color: active === t.id ? color : "var(--mid)",
            borderBottom: active === t.id ? `2px solid ${color}` : "2px solid transparent",
            marginBottom:-2, background:"none", transition:"all .18s",
            display:"flex", alignItems:"center", gap:6 }}>
          {t.icon && <Ic n={t.icon} s={14} c={active === t.id ? color : "var(--mid)"}/>}
          {t.label}
          {t.count !== undefined && (
            <span style={{ background: active === t.id ? color + "1a" : "var(--brd2)",
              color: active === t.id ? color : "var(--mid)",
              borderRadius:20, fontSize:10, fontWeight:700, padding:"1px 6px" }}>
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = "search", title = "Nothing here", sub = "", action, actionLabel }) {
  return (
    <div className="empty">
      <div style={{ width:64, height:64, borderRadius:20, background:"var(--brd2)",
        display:"flex", alignItems:"center", justifyContent:"center" }}>
        <Ic n={icon} s={28} c="var(--lite)"/>
      </div>
      <div>
        <div style={{ fontSize:15, fontWeight:700, color:"var(--ink)", marginBottom:6 }}>{title}</div>
        {sub && <div style={{ fontSize:13, color:"var(--mid)" }}>{sub}</div>}
      </div>
      {action && (
        <button className="bp" style={{ marginTop:4 }} onClick={action}>{actionLabel}</button>
      )}
    </div>
  );
}

// ── Confirm dialog ────────────────────────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, body, confirmLabel = "Confirm", danger = false }) {
  if (!open) return null;
  return (
    <div className="mo" style={{ zIndex:1200 }} onClick={onClose}>
      <div className="mb" style={{ maxWidth:420 }} onClick={e => e.stopPropagation()}>
        <div style={{ padding:"24px 24px 20px" }}>
          <div style={{ fontWeight:700, fontSize:17, color:"var(--ink)", marginBottom:10 }}>{title}</div>
          <div style={{ fontSize:14, color:"var(--mid)", lineHeight:1.7 }}>{body}</div>
        </div>
        <div style={{ display:"flex", gap:10, padding:"0 24px 24px" }}>
          <button className="btn-ghost" style={{ flex:1 }} onClick={onClose}>Cancel</button>
          <button className={danger ? "btn-danger" : "btn-primary"} style={{ flex:2 }} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Toasts (rich — with progress bar + dismiss) ───────────────────────────────
export function Toasts({ list, onDismiss }) {
  const colors = {
    success:{ bg:T.emL,  brd:T.emM,  c:T.em7, icon:"okC"  },
    error:  { bg:T.redL, brd:T.redM, c:T.red,  icon:"warn" },
    info:   { bg:T.bluL, brd:T.bluM, c:T.blu,  icon:"info" },
    warning:{ bg:T.ambL, brd:T.ambM, c:T.amb,  icon:"warn" },
  };
  return (
    <div className="toast-wrap">
      {list.map(t => {
        const s = colors[t.type] || colors.info;
        return (
          <div key={t.id} className="toast-item" style={{
            background:s.bg, border:`1.5px solid ${s.brd}`, color:s.c }}>
            <Ic n={s.icon} s={18} c={s.c} st={{ flexShrink:0, marginTop:1 }}/>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:13 }}>{t.title}</div>
              {t.body && <div style={{ fontSize:12, opacity:.75, marginTop:2 }}>{t.body}</div>}
            </div>
            {onDismiss && (
              <button className="toast-close" onClick={() => onDismiss(t.id)}>
                <Ic n="x" s={13} c={s.c}/>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Modal shell ───────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, wide = false, nopad = false, subtitle }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const h = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="mo" onClick={onClose}>
      <div className="mb" style={{ maxWidth: wide ? 640 : 490 }} onClick={e => e.stopPropagation()}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between",
          padding:"20px 24px 16px", borderBottom:"1px solid var(--brd)", flexShrink:0 }}>
          <div>
            <span style={{ fontFamily:"var(--fd)", fontWeight:700, fontSize:17, color:"var(--ink)" }}>{title}</span>
            {subtitle && <div style={{ fontSize:12, color:"var(--lite)", marginTop:3 }}>{subtitle}</div>}
          </div>
          <button onClick={onClose} style={{ width:32, height:32, borderRadius:10, marginLeft:12,
            display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"background .15s" }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <Ic n="x" s={15} c="var(--mid)"/>
          </button>
        </div>
        <div style={nopad ? {} : { padding:"20px 24px 24px" }}>{children}</div>
      </div>
    </div>
  );
}

export function ModalRow({ k, v, last = false }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", padding:"11px 0",
      borderBottom: last ? "none" : "1px solid var(--brd2)" }}>
      <span style={{ fontSize:13, color:"var(--mid)" }}>{k}</span>
      <span style={{ fontSize:13, fontWeight:600, color:"var(--ink)" }}>{v}</span>
    </div>
  );
}

export function StatusBadge({ s }) {
  const m = {
    completed:{ bg:T.emL,  c:T.em7 },
    pending:  { bg:T.ambL, c:T.amb },
    failed:   { bg:T.redL, c:T.red },
  };
  const x = m[s] || m.completed;
  return (
    <span style={{ padding:"3px 10px", borderRadius:20, background:x.bg,
      color:x.c, fontSize:11, fontWeight:700, textTransform:"capitalize" }}>{s}</span>
  );
}

// ── LiveClock ─────────────────────────────────────────────────────────────────
export function LiveClock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id); }, []);
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", lineHeight:1.2, cursor:"default" }}>
      <span style={{ fontSize:13, fontWeight:700, color:"var(--ink)", fontFamily:"var(--fd)" }}>
        {t.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit", hour12:true })}
      </span>
      <span style={{ fontSize:10, color:"var(--lite)" }}>
        {t.toLocaleDateString([], { weekday:"short", month:"short", day:"numeric" })}
      </span>
    </div>
  );
}

// ── NotifPanel ────────────────────────────────────────────────────────────────
export function NotifPanel({ open, onClose, notifs, onMarkAll, onMarkOne }) {
  if (!open) return null;
  const tc = { success:T.em, warning:T.amb, info:T.blu, error:T.red };
  const ti = { success:"okC", warning:"warn", info:"info", error:"warn" };
  const unread = notifs.filter(n => !n.read).length;
  return (
    <>
      <div style={{ position:"fixed", inset:0, zIndex:400 }} onClick={onClose}/>
      <div className="pi" style={{ position:"absolute", top:50, right:0, width:380,
        background:"var(--card)", borderRadius:20, boxShadow:"var(--shadow-xl)",
        zIndex:500, border:"1px solid var(--brd)", overflow:"hidden" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"16px 20px", borderBottom:"1px solid var(--brd)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontWeight:700, fontSize:15, color:"var(--ink)" }}>Notifications</span>
            {unread > 0 && (
              <span style={{ background:T.red, color:"white", borderRadius:20,
                fontSize:10, fontWeight:700, padding:"1px 7px" }}>{unread}</span>
            )}
          </div>
          <button onClick={onMarkAll} style={{ fontSize:12, color:T.em, fontWeight:700, background:"none", cursor:"pointer" }}>
            Mark all read
          </button>
        </div>
        <div style={{ maxHeight:380, overflowY:"auto" }}>
          {notifs.length === 0 && (
            <div style={{ textAlign:"center", padding:"36px 0", color:"var(--lite)", fontSize:14 }}>
              All caught up! 🎉
            </div>
          )}
          {notifs.map(n => (
            <div key={n.id}
              style={{ display:"flex", gap:12, padding:"13px 20px",
                borderBottom:"1px solid var(--brd2)",
                background: n.read ? "var(--card)" : "var(--emL)",
                cursor:"pointer", transition:"background .15s" }}
              onClick={() => onMarkOne && onMarkOne(n.id)}
              onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
              onMouseLeave={e => e.currentTarget.style.background = n.read ? "var(--card)" : "var(--emL)"}>
              <div style={{ width:36, height:36, borderRadius:10, background:(tc[n.type] || T.blu)+"1a",
                display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <Ic n={ti[n.type] || "info"} s={16} c={tc[n.type] || T.blu}/>
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight: n.read ? 500 : 700, color:"var(--ink)" }}>{n.title}</div>
                <div style={{ fontSize:12, color:"var(--mid)", marginTop:2,
                  whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{n.body}</div>
                <div style={{ fontSize:11, color:"var(--lite)", marginTop:3 }}>{n.time}</div>
              </div>
              {!n.read && (
                <div style={{ width:8, height:8, borderRadius:"50%", background:T.em,
                  flexShrink:0, marginTop:6 }}/>
              )}
            </div>
          ))}
        </div>
        <div style={{ padding:"12px 20px", borderTop:"1px solid var(--brd)" }}>
          <button onClick={onClose} style={{ width:"100%", padding:"9px 0", borderRadius:12,
            border:"1.5px solid var(--brd)", fontSize:13, fontWeight:600, color:"var(--mid)",
            background:"none", cursor:"pointer", transition:"all .15s" }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}>
            View All Notifications
          </button>
        </div>
      </div>
    </>
  );
}

// ── ProfilePanel ──────────────────────────────────────────────────────────────
export function ProfilePanel({ open, onClose, onSettings }) {
  if (!open) return null;
  const menuItems = [
    { icon:"user",    label:"My Profile",   f: onClose },
    { icon:"shield",  label:"Security",     f: onClose },
    { icon:"settings",label:"Settings",     f: () => { onSettings(); onClose(); } },
    { icon:"star",    label:"Rewards",      f: onClose },
    { icon:"phone",   label:"Support",      f: onClose },
  ];
  return (
    <>
      <div style={{ position:"fixed", inset:0, zIndex:400 }} onClick={onClose}/>
      <div className="pi" style={{ position:"absolute", top:50, right:0, width:250,
        background:"var(--card)", borderRadius:18, boxShadow:"var(--shadow-xl)",
        zIndex:500, border:"1px solid var(--brd)", overflow:"hidden" }}>
        <div style={{ padding:"16px 18px 12px", borderBottom:"1px solid var(--brd)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:44, height:44, borderRadius:"50%", overflow:"hidden", flexShrink:0,
              background:T.emL, border:`2px solid ${T.em}`,
              display:"flex", alignItems:"center", justifyContent:"center" }}>
              <Ic n="user" s={20} c={T.em}/>
            </div>
            <div>
              <div style={{ fontSize:14, fontWeight:700, color:"var(--ink)" }}>Richard Azet</div>
              <div style={{ fontSize:11, color:"var(--lite)" }}>@azett. · Premium</div>
              <div style={{ marginTop:4, display:"flex", gap:4 }}>
                <span style={{ fontSize:10, fontWeight:700, color:T.em,
                  background:T.emL, padding:"1px 7px", borderRadius:8 }}>Gold Member</span>
              </div>
            </div>
          </div>
        </div>
        {menuItems.map(item => (
          <button key={item.label} onClick={item.f}
            style={{ width:"100%", display:"flex", alignItems:"center", gap:10,
              padding:"11px 18px", fontSize:14, color:"var(--ink3)",
              background:"none", transition:"background .15s", cursor:"pointer", textAlign:"left" }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--brd2)"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}>
            <Ic n={item.icon} s={15} c="var(--mid)"/>{item.label}
          </button>
        ))}
        <div style={{ borderTop:"1px solid var(--brd)", padding:"6px 0" }}>
          <button onClick={onClose}
            style={{ width:"100%", display:"flex", alignItems:"center", gap:10,
              padding:"11px 18px", fontSize:14, color:T.red,
              background:"none", cursor:"pointer" }}
            onMouseEnter={e => e.currentTarget.style.background = T.redL}
            onMouseLeave={e => e.currentTarget.style.background = "none"}>
            <Ic n="logout" s={15} c={T.red}/>Sign Out
          </button>
        </div>
      </div>
    </>
  );
}
