import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalStatement({open,onClose,onOk}){
  const [format,setFormat]=useState("pdf");const [period,setPeriod]=useState("last30");const [loading,setLoad]=useState(false);
  const export_=()=>{setLoad(true);setTimeout(()=>{setLoad(false);onOk(`Statement exported as ${format.toUpperCase()}`);onClose();},1500);};
  return(
    <Modal open={open} onClose={onClose} title="Export Statement">
      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <div>
          <div style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:10}}>Date Range</div>
          <div className="seg">
            {[["last30","Last 30 Days"],["last90","Last 90 Days"],["thisYear","This Year"],["custom","Custom"]].map(([v,l])=><button key={v} className={`tb${period===v?" on":""}`} onClick={()=>setPeriod(v)} style={{flex:1,fontSize:12}}>{l}</button>)}
          </div>
        </div>
        <div>
          <div style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:10}}>Format</div>
          <div style={{display:"flex",gap:10}}>
            {[{v:"pdf",l:"PDF",icon:"report"},{v:"csv",l:"CSV",icon:"planning"},{v:"xlsx",l:"Excel",icon:"bar"}].map(f=>(
              <button key={f.v} onClick={()=>setFormat(f.v)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"14px 0",border:`1.5px solid ${format===f.v?T.em:"var(--brd)"}`,borderRadius:14,background:format===f.v?T.emL:"var(--card)",cursor:"pointer",transition:"all .15s"}}>
                <Ic n={f.icon} s={20} c={format===f.v?T.em:"var(--mid)"}/><span style={{fontSize:12,fontWeight:700,color:format===f.v?T.em7:"var(--ink3)"}}>{f.l}</span>
              </button>
            ))}
          </div>
        </div>
        <div style={{padding:"12px 16px",background:"var(--brd2)",borderRadius:12}}>
          <div style={{fontSize:13,fontWeight:600,color:"var(--ink)",marginBottom:4}}>Summary</div>
          <div style={{fontSize:12,color:"var(--mid)"}}>15 transactions · {period==="last30"?"Last 30 days":period==="last90"?"Last 90 days":period==="thisYear"?"2024":"Custom range"} · {format.toUpperCase()} format</div>
        </div>
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={onClose}>Cancel</button><button className="bp" style={{flex:2,justifyContent:"center"}} onClick={export_} disabled={loading}>{loading?<><Spin/>Exporting…</>:<><Ic n="dl" s={14} c="white"/>Export Statement</>}</button></div>
      </div>
    </Modal>
  );
}

// ─── Settings Page Component ──────────────────────────────────────────────────

export default ModalStatement;
