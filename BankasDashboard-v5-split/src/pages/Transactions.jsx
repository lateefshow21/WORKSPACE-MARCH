import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, fmt, TXNS } from "../data/constants";
import { StatusBadge } from "../components/UI";

function PageTransactions({onDetail,onExport}){
  const [filt,setFilt]=useState("all");const [q,setQ]=useState("");const [page,setPage]=useState(8);const [sort,setSort]=useState("newest");
  const CAT_C={Shopping:T.amb,Transfer:T.blu,Income:T.em,Food:T.ros,Bills:T.vio};
  const filtered=useMemo(()=>TXNS
    .filter(t=>filt==="all"||t.type===filt||(filt==="pending"&&t.status==="pending"))
    .filter(t=>!q||t.label.toLowerCase().includes(q.toLowerCase())||t.cat.toLowerCase().includes(q.toLowerCase()))
    .sort((a,b)=>sort==="newest"?new Date(b.raw)-new Date(a.raw):sort==="oldest"?new Date(a.raw)-new Date(b.raw):sort==="highest"?Math.abs(b.amt)-Math.abs(a.amt):Math.abs(a.amt)-Math.abs(b.amt))
  ,[filt,q,sort]);
  const shown=filtered.slice(0,page);
  return(
    <div className="fu" style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
        <span style={{fontWeight:800,fontSize:18,color:"var(--ink)",fontFamily:"var(--fd)"}}>All Transactions</span>
        <div style={{display:"flex",gap:8}}>
          <select value={sort} onChange={e=>setSort(e.target.value)}>
            {[["newest","Newest"],["oldest","Oldest"],["highest","Highest"],["lowest","Lowest"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}
          </select>
          <button className="bg2" onClick={onExport}><Ic n="dl" s={14} c="var(--mid)"/>Export</button>
        </div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8,background:"var(--brd2)",borderRadius:12,padding:"9px 14px",marginBottom:14}}>
        <Ic n="search" s={14} c="var(--lite)"/>
        <input style={{flex:1,background:"none",border:"none",outline:"none",fontSize:13,color:"var(--ink)",fontFamily:"var(--fb)"}} placeholder="Search by name, category…" value={q} onChange={e=>setQ(e.target.value)}/>
        {q&&<button onClick={()=>setQ("")} style={{color:"var(--lite)"}}><Ic n="x" s={13} c="var(--lite)"/></button>}
      </div>
      <div className="seg" style={{marginBottom:16}}>{["all","credit","debit","pending"].map(f=><button key={f} className={`tb${filt===f?" on":""}`} onClick={()=>setFilt(f)} style={{flex:1,textTransform:"capitalize"}}>{f==="all"?"All":f}</button>)}</div>
      <div style={{fontSize:12,color:"var(--lite)",marginBottom:12}}>{filtered.length} transaction{filtered.length!==1?"s":""}</div>
      <div style={{display:"flex",flexDirection:"column",gap:2}}>
        {shown.length===0&&<div style={{textAlign:"center",padding:"40px 0",color:"var(--lite)",fontSize:14}}>No transactions found</div>}
        {shown.map((t,i)=>{const cc=CAT_C[t.cat]||T.mid;return(
          <div key={t.id} className="fu" style={{display:"flex",alignItems:"center",gap:12,padding:"11px 10px",borderRadius:14,cursor:"pointer",transition:"background .15s",animationDelay:`${i*25}ms`}} onClick={()=>onDetail(t)} onMouseEnter={e=>e.currentTarget.style.background="var(--brd2)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <div style={{width:44,height:44,borderRadius:14,background:cc+"22",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n={t.icon} s={18} c={cc}/></div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:14,fontWeight:600,color:"var(--ink)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{t.label}</div>
              <div style={{display:"flex",alignItems:"center",gap:6,marginTop:3}}>
                <span style={{fontSize:10,color:"white",background:cc,padding:"1px 8px",borderRadius:8,fontWeight:700}}>{t.cat}</span>
                <span style={{fontSize:11,color:"var(--lite)"}}>{t.date}</span>
                {t.status==="pending"&&<span style={{fontSize:10,color:T.amb,fontWeight:700,background:T.ambL,padding:"1px 7px",borderRadius:8}}>Pending</span>}
              </div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:15,fontWeight:900,color:t.amt>0?T.em:"var(--ink)",fontFamily:"var(--fd)"}}>{t.amt>0?"+":""}{fmt(Math.abs(t.amt))}</div>
              <Ic n="chevR" s={13} c="var(--liter)" st={{display:"block",marginLeft:"auto",marginTop:2}}/>
            </div>
          </div>
        );})}
      </div>
      {page<filtered.length&&<button onClick={()=>setPage(p=>p+8)} style={{width:"100%",marginTop:14,padding:"12px 0",borderRadius:14,border:"1.5px solid var(--brd)",background:"var(--card)",fontSize:13,fontWeight:700,color:"var(--mid)",cursor:"pointer",transition:"all .15s",display:"flex",alignItems:"center",justifyContent:"center",gap:6}} onMouseEnter={e=>{e.currentTarget.style.background="var(--brd2)";e.currentTarget.style.borderColor="var(--lite)";}} onMouseLeave={e=>{e.currentTarget.style.background="var(--card)";e.currentTarget.style.borderColor="var(--brd)";}}>
        <Ic n="refresh" s={14} c="var(--mid)"/>Load More ({filtered.length-page} remaining)
      </button>}
    </div>
  );
}

// ── Investments Page ──────────────────────────────────────────────────────────

export default PageTransactions;
