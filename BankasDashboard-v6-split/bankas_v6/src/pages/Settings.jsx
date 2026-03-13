import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, ACCENTS } from "../data/constants";
import { Toggle } from "../components/UI";

export default function PageSettings({ theme, setTheme, accent, setAccent }) {
  const [notifOn,  setNotif]  = useState(true);
  const [twoFA,    setTwoFA]  = useState(true);
  const [biometric,setBio]    = useState(false);
  const [auto,     setAuto]   = useState(true);
  const [txnAlerts,setTxnAlerts] = useState(true);
  const [email,    setEmail]  = useState(true);
  const [profile,  setProfile] = useState({
    name:"Richard Azet", username:"@azett.", email:"richard.azet@email.com",
    phone:"+1 (555) 234-5678", country:"United States", currency:"USD",
  });
  const [saved, setSaved] = useState(false);

  const saveProfile = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const SettingRow = ({ label, sub, val, set, icon, warn = false }) => (
    <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",
      padding:"14px 0",borderBottom:"1px solid var(--brd2)" }}>
      <div style={{ display:"flex",alignItems:"center",gap:11 }}>
        <div style={{ width:36,height:36,borderRadius:10,background:warn?T.redL:T.emL,
          display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
          <Ic n={icon} s={16} c={warn?T.red:T.em}/>
        </div>
        <div>
          <div style={{ fontSize:14,fontWeight:600,color:"var(--ink)" }}>{label}</div>
          <div style={{ fontSize:11,color:"var(--lite)",marginTop:1 }}>{sub}</div>
        </div>
      </div>
      <Toggle on={val} set={set} color={warn?T.red:T.em}/>
    </div>
  );

  return (
    <div className="fu" style={{ maxWidth:800, margin:"0 auto", display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Appearance ─────────────────────────────────────────────────── */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px 24px" }}>
        <div style={{ fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:18 }}>
          Appearance
        </div>

        {/* Theme */}
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:12,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:12 }}>
            Theme
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10 }}>
            {[
              { v:"light",  icon:"sun",     label:"Light",  bg:"#f8fafc",  fg:"#0f172a" },
              { v:"dark",   icon:"moon",    label:"Dark",   bg:"#0f172a",  fg:"#f1f5f9" },
              { v:"system", icon:"monitor", label:"System", bg:"linear-gradient(135deg,#f8fafc 50%,#0f172a 50%)", fg:"#64748b" },
            ].map(t => (
              <button key={t.v} onClick={() => setTheme(t.v)}
                style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:8,
                  padding:"16px 12px",borderRadius:14,cursor:"pointer",transition:"all .2s",
                  border:`2px solid ${theme===t.v?T.em:"var(--brd)"}`,
                  background:theme===t.v?T.emL:"var(--card)" }}>
                <div style={{ width:48,height:32,borderRadius:8,background:t.bg,border:"1px solid var(--brd)",
                  display:"flex",alignItems:"center",justifyContent:"center" }}>
                  <Ic n={t.icon} s={16} c={t.fg}/>
                </div>
                <span style={{ fontSize:13,fontWeight:theme===t.v?700:500,color:theme===t.v?T.em:"var(--ink3)" }}>
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Accent color */}
        <div>
          <div style={{ fontSize:12,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:12 }}>
            Accent Color
          </div>
          <div style={{ display:"flex",gap:10,flexWrap:"wrap" }}>
            {Object.entries(ACCENTS).map(([name,vals]) => (
              <button key={name} onClick={() => setAccent(name)}
                data-tip={name.charAt(0).toUpperCase()+name.slice(1)}
                style={{ width:42,height:42,borderRadius:"50%",background:vals.ac,
                  border:`3px solid ${accent===name?"var(--ink)":"transparent"}`,
                  cursor:"pointer",transition:"all .2s",
                  transform:accent===name?"scale(1.2)":"scale(1)",
                  boxShadow:accent===name?`0 0 0 3px ${vals.ac}44`:"none" }}/>
            ))}
          </div>
          <div style={{ fontSize:11,color:"var(--lite)",marginTop:8 }}>
            Selected: <span style={{ color:"var(--em)",fontWeight:700,textTransform:"capitalize" }}>{accent}</span>
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>

        {/* Notifications */}
        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px 24px" }}>
          <div style={{ fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4 }}>
            Notifications
          </div>
          <div style={{ fontSize:12,color:"var(--lite)",marginBottom:14 }}>Manage alerts and updates</div>
          <SettingRow label="Push Notifications"  sub="Real-time mobile alerts"       val={notifOn}    set={setNotif}    icon="bell2"   />
          <SettingRow label="Transaction Alerts"  sub="Alert on every transaction"    val={txnAlerts}  set={setTxnAlerts} icon="receipt" />
          <SettingRow label="Email Reports"       sub="Weekly digest emails"           val={email}      set={setEmail}    icon="msg"     />
          <SettingRow label="Auto Refresh"        sub="Live data updates"              val={auto}       set={setAuto}     icon="refresh" />
        </div>

        {/* Security */}
        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px 24px" }}>
          <div style={{ fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4 }}>
            Security
          </div>
          <div style={{ fontSize:12,color:"var(--lite)",marginBottom:14 }}>Protect your account</div>
          <SettingRow label="Two-Factor Auth"  sub="TOTP / SMS verification"  val={twoFA}    set={setTwoFA}  icon="shield"     />
          <SettingRow label="Biometric Login"  sub="Face ID / Touch ID"        val={biometric} set={setBio}   icon="fingerprint"/>
          <div style={{ paddingTop:16,display:"flex",flexDirection:"column",gap:8 }}>
            <button className="bg2" style={{ justifyContent:"flex-start" }}>
              <Ic n="lock" s={14} c="var(--mid)"/>Change PIN
            </button>
            <button className="bg2" style={{ justifyContent:"flex-start" }}>
              <Ic n="qr" s={14} c="var(--mid)"/>Manage 2FA Devices
            </button>
            <button className="bg2" style={{ justifyContent:"flex-start" }}>
              <Ic n="report" s={14} c="var(--mid)"/>View Security Log
            </button>
          </div>
        </div>

        {/* Profile */}
        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px 24px", gridColumn:"1 / -1" }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18 }}>
            <div>
              <div style={{ fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)" }}>Profile</div>
              <div style={{ fontSize:12,color:"var(--lite)",marginTop:2 }}>Manage your account information</div>
            </div>
            {saved && (
              <span className="pi" style={{ fontSize:12,fontWeight:700,color:T.em,
                background:T.emL,padding:"4px 12px",borderRadius:20 }}>Saved ✓</span>
            )}
          </div>

          {/* Avatar */}
          <div style={{ display:"flex",alignItems:"center",gap:14,marginBottom:20,
            padding:"14px",background:"var(--brd2)",borderRadius:14 }}>
            <div style={{ width:56,height:56,borderRadius:"50%",background:T.emL,
              border:`2px solid ${T.em}`,display:"flex",alignItems:"center",
              justifyContent:"center",flexShrink:0,position:"relative" }}>
              <Ic n="user" s={26} c={T.em}/>
              <div style={{ position:"absolute",bottom:0,right:0,width:18,height:18,
                borderRadius:"50%",background:T.em,border:"2px solid var(--card)",
                display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer" }}>
                <Ic n="plus" s={10} c="white"/>
              </div>
            </div>
            <div>
              <div style={{ fontSize:15,fontWeight:700,color:"var(--ink)" }}>{profile.name}</div>
              <div style={{ fontSize:12,color:"var(--lite)" }}>{profile.email}</div>
              <span style={{ fontSize:10,fontWeight:700,color:T.em,background:T.emL,
                padding:"2px 8px",borderRadius:8,display:"inline-block",marginTop:4 }}>Gold Member</span>
            </div>
            <button className="bg2" style={{ marginLeft:"auto",fontSize:12,padding:"7px 14px" }}>
              <Ic n="user" s={13} c="var(--mid)"/>Edit Photo
            </button>
          </div>

          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
            {[
              ["Full Name",     "name",    "text",     "Richard Azet"             ],
              ["Username",      "username","text",     "@azett."                  ],
              ["Email Address", "email",   "email",    "richard.azet@email.com"   ],
              ["Phone Number",  "phone",   "tel",      "+1 (555) 234-5678"        ],
              ["Country",       "country", "text",     "United States"            ],
              ["Currency",      "currency","text",     "USD"                      ],
            ].map(([label, key, type]) => (
              <div key={key}>
                <label style={{ fontSize:11,fontWeight:700,color:"var(--mid)",
                  textTransform:"uppercase",letterSpacing:.8,display:"block",marginBottom:6 }}>
                  {label}
                </label>
                <input className="input-field" type={type}
                  value={profile[key]}
                  onChange={e => setProfile(p => ({...p,[key]:e.target.value}))}/>
              </div>
            ))}
          </div>

          <div style={{ display:"flex",gap:10,marginTop:18 }}>
            <button className="btn-ghost" style={{ flex:1 }}
              onClick={() => setProfile({ name:"Richard Azet",username:"@azett.",
                email:"richard.azet@email.com",phone:"+1 (555) 234-5678",
                country:"United States",currency:"USD" })}>
              Discard Changes
            </button>
            <button className="btn-primary" style={{ flex:2 }} onClick={saveProfile}>
              Save Profile
            </button>
          </div>
        </div>

        {/* Danger zone */}
        <div style={{ background:"var(--card)", borderRadius:20, border:`1px solid ${T.redM}`,
          padding:"22px 24px", gridColumn:"1 / -1" }}>
          <div style={{ fontWeight:700,fontSize:15,color:T.red,fontFamily:"var(--fd)",marginBottom:4 }}>
            Danger Zone
          </div>
          <div style={{ fontSize:12,color:"var(--lite)",marginBottom:16 }}>
            Irreversible actions — proceed with caution
          </div>
          <div style={{ display:"flex",gap:10 }}>
            <button className="bg2" style={{ fontSize:13,padding:"9px 18px" }}>
              <Ic n="dl" s={14} c="var(--mid)"/>Export All Data
            </button>
            <button style={{ background:T.redL,color:T.red,border:`1.5px solid ${T.redM}`,
              borderRadius:12,padding:"9px 18px",fontSize:13,fontWeight:700,
              cursor:"pointer",display:"flex",alignItems:"center",gap:7 }}>
              <Ic n="logout" s={14} c={T.red}/>Deactivate Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
