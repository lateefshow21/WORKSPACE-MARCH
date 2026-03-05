import React from "react";
import Ic from "../components/Icon";
import { T, fmt, BILLS } from "../data/constants";
import { KpiCard } from "../components/Charts";

function PageBills({onPayBill}){
  const unpaid=BILLS.filter(b=>!b.paid);const paid=BILLS.filter(b=>b.paid);
  const totalDue=unpaid.reduce((a,b)=>a+b.amt,0);
  return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
        {[{l:"Total Due",v:fmt(totalDue),c:T.red,icon:"receipt"},{l:"Upcoming Bills",v:`${unpaid.length}`,c:T.amb,icon:"bell2"},{l:"Paid This Month",v:`${paid.length}`,c:T.em,icon:"okC"}].map(k=>(
          <div key={k.l} className="ch" style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px"}}>
            <div style={{width:44,height:44,borderRadius:13,background:k.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}><Ic n={k.icon} s={20} c={k.c}/></div>
            <div style={{fontSize:26,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4}}>{k.v}</div>
            <div style={{fontSize:12,color:"var(--lite)"}}>{k.l}</div>
          </div>
        ))}
      </div>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px"}}>
        <div style={{fontWeight:800,fontSize:17,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:18}}>Upcoming Bills</div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {unpaid.map((bill,i)=>(
            <div key={bill.id} className="fu ch" style={{display:"flex",alignItems:"center",gap:14,padding:"14px 16px",borderRadius:16,border:"1px solid var(--brd)",background:"var(--card)",animationDelay:`${i*60}ms`}}>
              <div style={{width:46,height:46,borderRadius:14,background:bill.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n={bill.icon} s={20} c={bill.c}/></div>
              <div style={{flex:1}}>
                <div style={{fontSize:15,fontWeight:700,color:"var(--ink)"}}>{bill.name}</div>
                <div style={{fontSize:12,color:"var(--lite)",marginTop:2}}>Due: <strong style={{color:T.amb}}>{bill.due}</strong></div>
              </div>
              <div style={{fontSize:20,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginRight:14}}>{fmt(bill.amt)}</div>
              <button className="bp" style={{padding:"9px 18px",fontSize:13}} onClick={()=>onPayBill(bill)}>Pay Now</button>
            </div>
          ))}
        </div>
        {paid.length>0&&<>
          <div style={{height:1,background:"var(--brd)",margin:"18px 0"}}/>
          <div style={{fontWeight:700,fontSize:14,color:"var(--mid)",marginBottom:12}}>Paid</div>
          {paid.map(bill=>(
            <div key={bill.id} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 16px",borderRadius:14,background:"var(--brd2)",marginBottom:8,opacity:.65}}>
              <div style={{width:40,height:40,borderRadius:12,background:T.emL,display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="okC" s={18} c={T.em}/></div>
              <div style={{flex:1}}><div style={{fontSize:14,fontWeight:600,color:"var(--ink)"}}>{bill.name}</div><div style={{fontSize:11,color:"var(--lite)"}}>Paid</div></div>
              <div style={{fontSize:15,fontWeight:700,color:"var(--mid)"}}>{fmt(bill.amt)}</div>
            </div>
          ))}
        </>}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// DASHBOARD HOME
// ═════════════════════════════════════════════════════════════════════════════

export default PageBills;
