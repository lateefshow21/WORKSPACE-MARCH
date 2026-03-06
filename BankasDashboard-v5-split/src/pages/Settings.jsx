import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, ACCENTS } from "../data/constants";
import { Toggle, Modal, ModalRow, Spin } from "../components/UI";

function PageSettings({dark,onToggleDark,onOpenPin,toast}){
  const [notifOn,setNotif]=useState(true);const [twoFA,setTwoFA]=useState(true);const [biometric,setBio]=useState(false);const [auto,setAuto]=useState(true);
  const Row=({label,sub,val,set,icon,warn=false})=>(
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"15px 0",borderBottom:"1px solid var(--brd)"}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:38,height:38,borderRadius:11,background:warn?T.redL:T.emL,display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n={icon} s={17} c={warn?T.red:T.em}/></div>
        <div><div style={{fontSize:14,fontWeight:600,color:"var(--ink)"}}>{label}</div><div style={{fontSize:12,color:"var(--lite)",marginTop:1}}>{sub}</div></div>
      </div>
      <button onClick={()=>set(!val)} style={{width:46,height:26,borderRadius:13,background:val?T.em:"var(--brd2)",border:"none",cursor:"pointer",position:"relative",transition:"background .25s",flexShrink:0}}>
        <span style={{position:"absolute",top:3,left:val?22:3,width:20,height:20,borderRadius:"50%",background:"white",boxShadow:"0 1px 4px rgba(0,0,0,.2)",transition:"left .25s"}}/>
      </button>
    </div>
  );
  return(
    <div className="fu" style={{maxWidth:680,margin:"0 auto"}}>
      <div style={{fontSize:24,fontWeight:800,fontFamily:"var(--fd)",color:"var(--ink)",marginBottom:24}}>Settings</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px 24px"}}>
          <div style={{fontSize:14,fontWeight:700,color:"var(--ink)",marginBottom:4}}>Appearance</div>
          <div style={{fontSize:12,color:"var(--lite)",marginBottom:16}}>Customize your visual experience</div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 0"}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:38,height:38,borderRadius:11,background:dark?T.vioL:T.ambL,display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n={dark?"moon":"sun"} s={17} c={dark?T.vio:T.amb}/></div>
              <div><div style={{fontSize:14,fontWeight:600,color:"var(--ink)"}}>{dark?"Dark Mode":"Light Mode"}</div><div style={{fontSize:12,color:"var(--lite)",marginTop:1}}>Toggle theme</div></div>
            </div>
            <button onClick={onToggleDark} style={{width:46,height:26,borderRadius:13,background:dark?T.vio:"var(--brd2)",border:"none",cursor:"pointer",position:"relative",transition:"background .25s"}}>
              <span style={{position:"absolute",top:3,left:dark?22:3,width:20,height:20,borderRadius:"50%",background:"white",boxShadow:"0 1px 4px rgba(0,0,0,.2)",transition:"left .25s"}}/>
            </button>
          </div>
        </div>
        <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px 24px"}}>
          <div style={{fontSize:14,fontWeight:700,color:"var(--ink)",marginBottom:4}}>Notifications</div>
          <div style={{fontSize:12,color:"var(--lite)",marginBottom:4}}>Manage your alerts and updates</div>
          <Row label="Push Notifications" sub="Receive real-time alerts" val={notifOn} set={setNotif} icon="bell2"/>
          <Row label="Auto Refresh" sub="Update data automatically" val={auto} set={setAuto} icon="refresh"/>
        </div>
        <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px 24px"}}>
          <div style={{fontSize:14,fontWeight:700,color:"var(--ink)",marginBottom:4}}>Security</div>
          <div style={{fontSize:12,color:"var(--lite)",marginBottom:4}}>Protect your account</div>
          <Row label="Two-Factor Auth" sub="Extra login protection" val={twoFA} set={setTwoFA} icon="shield"/>
          <Row label="Biometric Login" sub="Face ID / Touch ID" val={biometric} set={setBio} icon="fingerprint"/>
          <div style={{paddingTop:14}}>
            <button className="bg2" style={{width:"100%",justifyContent:"center"}} onClick={onOpenPin}><Ic n="lock" s={14} c="var(--mid)"/>Change PIN</button>
          </div>
        </div>
        <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px 24px"}}>
          <div style={{fontSize:14,fontWeight:700,color:"var(--ink)",marginBottom:4}}>Profile</div>
          <div style={{fontSize:12,color:"var(--lite)",marginBottom:16}}>Manage your account info</div>
          {[["Full Name","Richard Azet"],["Username","@azett."],["Email","richard.azet@email.com"],["Phone","+1 (555) 234-5678"]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid var(--brd2)"}}>
              <span style={{fontSize:12,color:"var(--lite)"}}>{k}</span>
              <span style={{fontSize:13,fontWeight:600,color:"var(--ink)"}}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// PAGE COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

// ── Dashboard KPI Cards ───────────────────────────────────────────────────────

function PageSettingsV4({theme,setTheme,accent,setAccent}){
  const[notifOn,setNotifOn]=useState(true);const[bioOn,setBioOn]=useState(false);const[twoFAOn,setTwoFAOn]=useState(true);
  return(<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
        <div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16}}>Appearance</div>
        <div style={{marginBottom:18}}><div style={{fontSize:12,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:12}}>Theme</div>
        <div className="seg-control">{[{v:"light",icon:"sun"},{v:"dark",icon:"moon"},{v:"system",icon:"monitor"}].map(t=><button key={t.v} className={`seg-btn${theme===t.v?" active":""}`} style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:6}} onClick={()=>setTheme(t.v)}><Ic n={t.icon} s={14} c={theme===t.v?"var(--ink)":"var(--mid)"}/>{t.v[0].toUpperCase()+t.v.slice(1)}</button>)}</div></div>
        <div style={{fontSize:12,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:12}}>Accent Color</div>
        <div style={{display:"flex",gap:10}}>{Object.entries(ACCENTS).map(([name,vals])=><button key={name} onClick={()=>setAccent(name)} style={{width:38,height:38,borderRadius:"50%",background:vals.ac,border:`3px solid ${accent===name?"var(--ink)":"transparent"}`,cursor:"pointer",transition:"all .2s",transform:accent===name?"scale(1.15)":"scale(1)"}} title={name}/>)}</div>
      </div>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
        <div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16}}>Profile</div>
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:16,padding:"14px",background:"var(--brd2)",borderRadius:14}}><div style={{width:52,height:52,borderRadius:"50%",background:T.emL,border:`2px solid ${T.em}`,display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="user" s={24} c={T.em}/></div><div><div style={{fontSize:15,fontWeight:700,color:"var(--ink)"}}>Richard Azet</div><div style={{fontSize:12,color:"var(--lite)"}}>richard.azet@email.com</div><span style={{fontSize:10,fontWeight:700,color:T.em,background:T.emL,padding:"2px 7px",borderRadius:8,display:"inline-block",marginTop:3}}>Premium</span></div></div>
        {[["Full Name","Richard Azet"],["Email","richard.azet@email.com"],["Phone","+1 (555) 234-5678"],["Country","United States"]].map(([k,v])=><div key={k} style={{marginBottom:10}}><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.8,display:"block",marginBottom:5}}>{k}</label><input className="input-field" defaultValue={v} style={{fontSize:13}}/></div>)}
        <button className="btn-primary" style={{width:"100%",marginTop:4}}>Save Changes</button>
      </div>
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
        <div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16}}>Security</div>
        {[{l:"Push Notifications",sub:"Alerts for transactions and updates",on:notifOn,set:setNotifOn},{l:"Biometric Login",sub:"Fingerprint or face unlock",on:bioOn,set:setBioOn},{l:"Two-Factor Auth",sub:"Extra security layer",on:twoFAOn,set:setTwoFAOn}].map((x,i,a)=><div key={x.l} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 0",borderBottom:i<a.length-1?"1px solid var(--brd2)":"none"}}><div><div style={{fontSize:14,fontWeight:600,color:"var(--ink)"}}>{x.l}</div><div style={{fontSize:11,color:"var(--lite)",marginTop:2}}>{x.sub}</div></div><Toggle on={x.on} set={x.set}/></div>)}
      </div>
    </div>
  </div>);
}



export { PageSettings };
export default PageSettingsV4;
