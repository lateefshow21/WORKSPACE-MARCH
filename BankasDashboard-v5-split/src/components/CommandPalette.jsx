import React, { useState, useEffect, useRef } from "react";
import Ic from "./Icon";
import { T, CMD_NAV, CMD_ACT } from "../data/constants";

function CommandPalette({open,onClose,onNav,onAct}){
  const[q,setQ]=useState("");const ref=useRef();
  useEffect(()=>{if(open){setQ("");setTimeout(()=>ref.current?.focus(),60);}},[open]);
  const f=useMemo(()=>{if(!q)return{nav:CMD_NAV,act:CMD_ACT};const lq=q.toLowerCase();return{nav:CMD_NAV.filter(i=>i.label.toLowerCase().includes(lq)),act:CMD_ACT.filter(i=>i.label.toLowerCase().includes(lq))};},[q]);
  if(!open)return null;
  return(<div style={{position:"fixed",inset:0,background:"rgba(15,23,42,.6)",backdropFilter:"blur(12px)",zIndex:2000,display:"flex",alignItems:"flex-start",justifyContent:"center",paddingTop:80,animation:"fadeIn .15s ease"}} onClick={onClose}>
    <div style={{background:"var(--card)",borderRadius:20,width:560,maxWidth:"92vw",boxShadow:"var(--shadow-xl)",animation:"popIn .2s ease",overflow:"hidden",border:"1px solid var(--brd)"}} onClick={e=>e.stopPropagation()}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 18px",borderBottom:"1px solid var(--brd)"}}>
        <Ic n="search" s={18} c="var(--mid)"/>
        <input ref={ref} style={{flex:1,fontSize:16,color:"var(--ink)",background:"transparent",outline:"none",border:"none",fontFamily:"inherit"}} placeholder="Search pages and actions..." value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==="Escape"&&onClose()}/>
        <kbd style={{fontSize:11,color:"var(--lite)",background:"var(--brd2)",padding:"3px 7px",borderRadius:6,fontFamily:"monospace",flexShrink:0}}>ESC</kbd>
      </div>
      <div style={{maxHeight:400,overflowY:"auto",padding:"8px 0"}}>
        {f.nav.length>0&&<><div style={{fontSize:10,fontWeight:700,color:"var(--lite)",textTransform:"uppercase",letterSpacing:.9,padding:"6px 18px 4px"}}>Navigate</div>
          {f.nav.map(item=><button key={item.label} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"10px 18px",background:"none",cursor:"pointer",transition:"background .12s"}} onClick={()=>{onNav(item.id||item.page);onClose();}} onMouseEnter={e=>e.currentTarget.style.background="var(--brd2)"} onMouseLeave={e=>e.currentTarget.style.background="none"}>
            <div style={{width:34,height:34,borderRadius:10,background:"var(--brd2)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n={item.icon} s={16} c="var(--mid)"/></div>
            <span style={{fontSize:14,color:"var(--ink)",fontWeight:500,flex:1}}>{item.label}</span>
          </button>)}</>}
        {f.act.length>0&&<><div style={{fontSize:10,fontWeight:700,color:"var(--lite)",textTransform:"uppercase",letterSpacing:.9,padding:"10px 18px 4px"}}>Actions</div>
          {f.act.map(item=><button key={item.label} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"10px 18px",background:"none",cursor:"pointer",transition:"background .12s"}} onClick={()=>{onAct(item.act);onClose();}} onMouseEnter={e=>e.currentTarget.style.background="var(--brd2)"} onMouseLeave={e=>e.currentTarget.style.background="none"}>
            <div style={{width:34,height:34,borderRadius:10,background:T.emL,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n={item.icon} s={16} c={T.em7}/></div>
            <span style={{fontSize:14,color:"var(--ink)",fontWeight:500,flex:1}}>{item.label}</span>
            <span style={{fontSize:11,fontWeight:700,color:T.em,background:T.emL,padding:"2px 8px",borderRadius:8,flexShrink:0}}>action</span>
          </button>)}</>}
        {f.nav.length===0&&f.act.length===0&&<div style={{textAlign:"center",padding:"36px 0",color:"var(--lite)",fontSize:14}}>No results for "{q}"</div>}
      </div>
      <div style={{padding:"10px 18px",borderTop:"1px solid var(--brd)",display:"flex",gap:16,fontSize:11,color:"var(--lite)"}}><span>navigate up/down</span><span>select enter</span><span>close ESC</span><span style={{marginLeft:"auto"}}>Ctrl+K</span></div>
    </div>
  </div>);
}



export default CommandPalette;
