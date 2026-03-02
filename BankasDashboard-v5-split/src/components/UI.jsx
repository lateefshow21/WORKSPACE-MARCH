import React, { useState, useEffect, useRef } from "react";
import Ic from "./Icon";
import { T } from "../data/constants";

// ── Spin ──────────────────────────────────────────────────────────────────────
function Spin(){return <span className="sp" style={{display:"inline-block",width:16,height:16,border:"2px solid rgba(255,255,255,.3)",borderTopColor:"white",borderRadius:"50%"}}/>;}


// ── Toggle / Sk / SkPage / MRow / SBadge ─────────────────────────────────────
const Toggle=({on,set,color=T.em})=>(<button className="sw" onClick={()=>set(!on)} style={{background:on?color:"var(--brd2)"}}><span style={{left:on?22:3}}/></button>);
const Sk=({w:w2="100%",h=16,r=8,style={}})=><div className="sk" style={{width:w2,height:h,borderRadius:r,...style}}/>;
function SkPage(){return(
  <div style={{display:"flex",flexDirection:"column",gap:16}}>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
      {[0,1,2,3].map(i=><div key={i} style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:22}}><Sk w2={40} h={40} r={14} style={{marginBottom:14}}/><Sk h={26} style={{marginBottom:8}}/><Sk h={13} w2="60%"/></div>)}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 300px",gap:18}}>
      {[320,320,280].map((h,i)=><div key={i} style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:22,height:h}}><Sk h={20} w2="50%" style={{marginBottom:16}}/>{[0,1,2,3,4].map(j=><Sk key={j} h={13} style={{marginBottom:10}}/>)}</div>)}
    </div>
  </div>
);}

const MRow=({k,v,last=false})=>(<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 0",borderBottom:last?"none":"1px solid var(--brd2)"}}><span style={{fontSize:13,color:"var(--mid)"}}>{k}</span><span style={{fontSize:13,fontWeight:600,color:"var(--ink)"}}>{v}</span></div>);
const SBadge=({s})=>{const m={completed:{bg:T.emL,c:T.em7},pending:{bg:T.amberL,c:T.amber},failed:{bg:T.redL,c:T.red}};const x=m[s]||m.completed;return<span style={{padding:"3px 9px",borderRadius:20,background:x.bg,color:x.c,fontSize:11,fontWeight:700,textTransform:"capitalize"}}>{s}</span>;};



// ── Toasts ───────────────────────────────────────────────────────────────────
function Toasts({list}){
  const colors={success:{bg:T.emL,brd:T.emM,c:T.em7,icon:"okC"},error:{bg:T.redL,brd:T.redM,c:T.red,icon:"warn"},info:{bg:T.bluL,brd:T.bluM,c:T.blu,icon:"info"},warning:{bg:T.ambL,brd:T.ambM,c:T.amb,icon:"warn"}};
  return(
    <div className="toast-wrap">
      {list.map(t=>{const s=colors[t.type]||colors.info;return(
        <div key={t.id} className="toast-item" style={{background:s.bg,border:`1.5px solid ${s.brd}`,color:s.c}}>
          <Ic n={s.icon} s={18} c={s.c}/><div><div style={{fontWeight:700,fontSize:13}}>{t.title}</div>{t.body&&<div style={{fontSize:12,opacity:.75,marginTop:2}}>{t.body}</div>}</div>
        </div>
      );})}
    </div>
  );
}


// ── Modal shell ───────────────────────────────────────────────────────────────
function Modal({open,onClose,title,children,wide=false,nopad=false}){
  useEffect(()=>{document.body.style.overflow=open?"hidden":"";return()=>{document.body.style.overflow="";};},[open]);
  if(!open)return null;
  return(
    <div className="mo" onClick={onClose}>
      <div className="mb" style={{maxWidth:wide?620:490}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 24px 16px",borderBottom:"1px solid var(--brd)",flexShrink:0}}>
          <span style={{fontFamily:"var(--fd)",fontWeight:700,fontSize:17,color:"var(--ink)"}}>{title}</span>
          <button onClick={onClose} style={{width:32,height:32,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background="var(--brd2)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><Ic n="x" s={15} c="var(--mid)"/></button>
        </div>
        <div style={nopad?{}:{padding:"20px 24px 24px"}}>{children}</div>
      </div>
    </div>
  );
}

function ModalRow({k,v,last=false}){return(
  <div style={{display:"flex",justifyContent:"space-between",padding:"11px 0",borderBottom:last?"none":"1px solid var(--brd2)"}}>
    <span style={{fontSize:13,color:"var(--mid)"}}>{k}</span>
    <span style={{fontSize:13,fontWeight:600,color:"var(--ink)"}}>{v}</span>
  </div>
);}

function StatusBadge({s}){
  const m={completed:{bg:T.emL,c:T.em7},pending:{bg:T.ambL,c:T.amb},failed:{bg:T.redL,c:T.red}};
  const x=m[s]||m.completed;
  return <span style={{padding:"3px 10px",borderRadius:20,background:x.bg,color:x.c,fontSize:11,fontWeight:700,textTransform:"capitalize"}}>{s}</span>;
}

// ═════════════════════════════════════════════════════════════════════════════
// MODALS — Full Feature Set
// ═════════════════════════════════════════════════════════════════════════════

// ── Top-Up ────────────────────────────────────────────────────────────────────

// ── LiveClock ─────────────────────────────────────────────────────────────────
function LiveClock(){
  const [t,setT]=useState(new Date());
  useEffect(()=>{const id=setInterval(()=>setT(new Date()),1000);return()=>clearInterval(id);},[]);
  const opts={hour:"2-digit",minute:"2-digit",hour12:true};
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",lineHeight:1.2,cursor:"default"}}>
      <span style={{fontSize:13,fontWeight:700,color:"var(--ink)",fontFamily:"var(--fd)"}}>{t.toLocaleTimeString([],opts)}</span>
      <span style={{fontSize:10,color:"var(--lite)"}}>{t.toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})}</span>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// APP ROOT
// ═════════════════════════════════════════════════════════════════════════════

// ── v4 Additions ──────────────────────────────────────────────────────────────


// ── NotifPanel / ProfilePanel ─────────────────────────────────────────────────
function NotifPanel({open,onClose,notifs,onMarkAll}){
  if(!open)return null;
  const tc={success:T.em,warning:T.amb,info:T.blu};
  const ti={success:"okC",warning:"warn",info:"info"};
  return(<>
    <div style={{position:"fixed",inset:0,zIndex:400}} onClick={onClose}/>
    <div className="pi" style={{position:"absolute",top:64,right:24,width:360,background:"var(--card)",borderRadius:20,boxShadow:"0 16px 50px rgba(15,23,42,.18)",zIndex:500,border:"1px solid var(--brd)",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 20px",borderBottom:"1px solid var(--brd)"}}><span style={{fontWeight:700,fontSize:15,color:"var(--ink)"}}>Notifications</span><button onClick={onMarkAll} style={{fontSize:12,color:T.em,fontWeight:700,background:"none",cursor:"pointer"}}>Mark all read</button></div>
      <div style={{maxHeight:340,overflowY:"auto"}}>
        {notifs.map(n=>(
          <div key={n.id} style={{display:"flex",gap:12,padding:"13px 20px",borderBottom:"1px solid var(--brd2)",background:n.read?"var(--card)":"var(--emL)",cursor:"pointer",transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background="var(--brd2)"} onMouseLeave={e=>e.currentTarget.style.background=n.read?"var(--card)":"var(--emL)"}>
            <div style={{width:36,height:36,borderRadius:10,background:tc[n.type]+"1a",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n={ti[n.type]} s={16} c={tc[n.type]}/></div>
            <div style={{flex:1,minWidth:0}}><div style={{fontSize:13,fontWeight:n.read?500:700,color:"var(--ink)"}}>{n.title}</div><div style={{fontSize:12,color:"var(--mid)",marginTop:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{n.body}</div><div style={{fontSize:11,color:"var(--lite)",marginTop:3}}>{n.time}</div></div>
            {!n.read&&<div style={{width:8,height:8,borderRadius:"50%",background:T.em,flexShrink:0,marginTop:5}}/>}
          </div>
        ))}
      </div>
      <div style={{padding:"12px 20px",borderTop:"1px solid var(--brd)"}}><button onClick={onClose} style={{width:"100%",padding:"9px 0",borderRadius:12,border:"1.5px solid var(--brd)",fontSize:13,fontWeight:600,color:"var(--mid)",background:"none",cursor:"pointer",transition:"all .15s"}} onMouseEnter={e=>e.currentTarget.style.background="var(--brd2)"} onMouseLeave={e=>e.currentTarget.style.background="none"}>View All</button></div>
    </div>
  </>);
}

function ProfilePanel({open,onClose,onSettings}){
  if(!open)return null;
  return(<>
    <div style={{position:"fixed",inset:0,zIndex:400}} onClick={onClose}/>
    <div className="pi" style={{position:"absolute",top:64,right:24,width:240,background:"var(--card)",borderRadius:18,boxShadow:"0 16px 50px rgba(15,23,42,.18)",zIndex:500,border:"1px solid var(--brd)",overflow:"hidden"}}>
      <div style={{padding:"16px 18px 12px",borderBottom:"1px solid var(--brd)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:40,height:40,borderRadius:"50%",overflow:"hidden",flexShrink:0}}><img src="https://i.pravatar.cc/40?img=12" alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.target.style.display="none"}/></div>
          <div><div style={{fontSize:14,fontWeight:700,color:"var(--ink)"}}>Richard Azet</div><div style={{fontSize:11,color:"var(--lite)"}}>@azett. · Premium</div></div>
        </div>
      </div>
      {[{icon:"user",l:"Profile",f:onClose},{icon:"shield",l:"Security",f:onClose},{icon:"settings",l:"Settings",f:()=>{onSettings();onClose();}},{icon:"phone",l:"Support",f:onClose}].map(i=>(
        <button key={i.l} onClick={i.f} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"11px 18px",fontSize:14,color:"var(--ink3)",background:"none",transition:"background .15s",cursor:"pointer",textAlign:"left"}} onMouseEnter={e=>e.currentTarget.style.background="var(--brd2)"} onMouseLeave={e=>e.currentTarget.style.background="none"}><Ic n={i.icon} s={15} c="var(--mid)"/>{i.l}</button>
      ))}
      <div style={{borderTop:"1px solid var(--brd)",padding:"8px 0"}}>
        <button onClick={onClose} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"11px 18px",fontSize:14,color:T.red,background:"none",cursor:"pointer"}} onMouseEnter={e=>e.currentTarget.style.background=T.redL} onMouseLeave={e=>e.currentTarget.style.background="none"}><Ic n="logout" s={15} c={T.red}/>Sign Out</button>
      </div>
    </div>
  </>);
}

// ═════════════════════════════════════════════════════════════════════════════
// LIVE CLOCK WIDGET
// ═════════════════════════════════════════════════════════════════════════════

export { Spin, Toggle, Sk, SkPage, MRow, SBadge, Toasts,
         Modal, ModalRow, StatusBadge, LiveClock,
         NotifPanel, ProfilePanel };
