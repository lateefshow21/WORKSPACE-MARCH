import React, { useState, useEffect, useCallback } from "react";
import "./index.css";

import { T, ACCENTS, NOTIFS, BUDGETS, PAGE_TITLES } from "./data/constants";
import { useLS } from "./hooks/useLS";

import Sidebar          from "./components/Sidebar";
import Header           from "./components/Header";
import CommandPalette   from "./components/CommandPalette";
import OnboardingWizard from "./components/OnboardingWizard";
import FAB              from "./components/FAB";
import { Toasts }       from "./components/UI";

import Dashboard    from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Investments  from "./pages/Investments";
import Cards        from "./pages/Cards";
import Loans        from "./pages/Loans";
import Analytics    from "./pages/Analytics";
import Budgets      from "./pages/Budgets";
import Bills        from "./pages/Bills";
import Recurring    from "./pages/Recurring";
import Tax          from "./pages/Tax";
import Rewards      from "./pages/Rewards";
import Reports      from "./pages/Reports";
import Help         from "./pages/Help";
import Settings     from "./pages/Settings";

import ModalTopUp        from "./modals/ModalTopUp";
import ModalTransfer     from "./modals/ModalTransfer";
import ModalRequest      from "./modals/ModalRequest";
import ModalSplit        from "./modals/ModalSplit";
import ModalVirtual      from "./modals/ModalVirtual";
import ModalSchedule     from "./modals/ModalSchedule";
import Modal2FA          from "./modals/Modal2FA";
import ModalPin          from "./modals/ModalPin";
import ModalStatement    from "./modals/ModalStatement";
import ModalFX           from "./modals/ModalFX";
import ModalSpendAlerts  from "./modals/ModalSpendAlerts";
import ModalBudgetEdit   from "./modals/ModalBudgetEdit";
import ModalAddCard      from "./modals/ModalAddCard";
import ModalTxnDetail    from "./modals/ModalTxnDetail";
import ModalPayBill      from "./modals/ModalPayBill";

export default function App() {
  const [page,    setPage]    = useState("dashboard");
  const [sidebar, setSidebar] = useState(true);

  const [theme,  setTheme]  = useLS("bk_theme",  "light");
  const [accent, setAccent] = useLS("bk_accent", "emerald");

  const [toasts, setToasts]  = useState([]);
  const [notifs, setNotifs]  = useState(NOTIFS);
  const [showNotifs,  setShowNotifs]  = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [cmdOpen,     setCmdOpen]     = useState(false);
  const [onboardOpen, setOnboardOpen] = useState(true);

  const [budgets,    setBudgets]    = useState(BUDGETS);
  const [activeTxn,  setActiveTxn]  = useState(null);
  const [activeBill, setActiveBill] = useState(null);

  const [m, setM] = useState({
    topup:false, transfer:false, request:false, addcard:false,
    txn:false,   bill:false,     fx:false,      pin:false,
    statement:false, split:false, virtual:false, schedule:false,
    twofa:false,    alerts:false, budgetEdit:false,
  });
  const openM  = useCallback(k => setM(p => ({...p,[k]:true })), []);
  const closeM = useCallback(k => setM(p => ({...p,[k]:false})), []);

  const toast = useCallback((type, title, body="") => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, {id, type, title, body}]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4200);
  }, []);

  const dismissToast = id => setToasts(p => p.filter(t => t.id !== id));

  // Theme
  useEffect(() => {
    const root = document.documentElement;
    let dark = theme === "dark";
    if (theme === "system") dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "dark" : "");
  }, [theme]);

  // Accent vars
  useEffect(() => {
    const vals = ACCENTS[accent] || ACCENTS.emerald;
    const root = document.documentElement;
    Object.entries({ em:vals.ac, em6:vals.ac6, em7:vals.ac7, emL:vals.acL, emM:vals.acM })
      .forEach(([k,v]) => root.style.setProperty(`--${k}`, v));
  }, [accent]);

  // Keyboard shortcuts
  useEffect(() => {
    const h = e => {
      if ((e.ctrlKey||e.metaKey) && e.key === "k") { e.preventDefault(); setCmdOpen(true);  }
      if ((e.ctrlKey||e.metaKey) && e.key === "d") { e.preventDefault(); setPage("dashboard"); }
      if ((e.ctrlKey||e.metaKey) && e.key === "t") { e.preventDefault(); setPage("transactions"); }
      if (e.key === "Escape") { setCmdOpen(false); setShowNotifs(false); setShowProfile(false); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const handleAction = act => {
    const map = {
      topup:"topup", transfer:"transfer", request:"request",
      split:"split", addcard:"addcard",   virtual:"virtual",
      schedule:"schedule", twofa:"twofa", statement:"statement",
      pin:"pin", alerts:"alerts", fx:"fx",
    };
    if (map[act]) openM(map[act]);
    if (act === "goal")     { setPage("budgets"); toast("info","Navigate to Savings Goals"); }
    if (act === "contacts") toast("info","Contacts manager coming soon");
  };

  const unread = notifs.filter(n => !n.read).length;

  return (
    <div style={{ display:"flex", height:"100vh", overflow:"hidden" }}>

      <Sidebar
        page={page} setPage={setPage}
        sidebar={sidebar} setSidebar={setSidebar}
        onOpenCmd={() => setCmdOpen(true)}
      />

      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        <Header
          page={page}
          theme={theme} setTheme={setTheme}
          setPage={setPage}
          notifs={notifs} setNotifs={setNotifs}
          showNotifs={showNotifs} setShowNotifs={setShowNotifs}
          showProfile={showProfile} setShowProfile={setShowProfile}
          onOpenCmd={() => setCmdOpen(true)}
          unread={unread}
        />

        <div style={{ flex:1, overflowY:"auto", padding:"22px 28px" }}
          onClick={() => { setShowNotifs(false); setShowProfile(false); }}>

          {page==="dashboard"    && <Dashboard    setPage={setPage}
            onTopUp={()=>openM("topup")} onTransfer={()=>openM("transfer")}
            onRequest={()=>openM("request")}
            onDetail={t=>{setActiveTxn(t);openM("txn");}}/>}
          {page==="transactions" && <Transactions
            onDetail={t=>{setActiveTxn(t);openM("txn");}}
            onExport={()=>openM("statement")}/>}
          {page==="investments"  && <Investments/>}
          {page==="cards"        && <Cards
            onAddCard={()=>openM("addcard")} onTopUp={()=>openM("topup")}
            onTransfer={()=>openM("transfer")} onVirtual={()=>openM("virtual")}
            toast={toast}/>}
          {page==="loans"        && <Loans/>}
          {page==="analytics"    && <Analytics/>}
          {page==="budgets"      && <Budgets budgets={budgets} onEditBudgets={()=>openM("budgetEdit")}/>}
          {page==="bills"        && <Bills onPayBill={b=>{setActiveBill(b);openM("bill");}}/>}
          {page==="recurring"    && <Recurring onOk={msg=>toast("success",msg)}/>}
          {page==="tax"          && <Tax/>}
          {page==="rewards"      && <Rewards/>}
          {page==="reports"      && <Reports onExport={()=>openM("statement")}/>}
          {page==="help"         && <Help onOk={msg=>toast("success",msg)}/>}
          {page==="settings"     && <Settings theme={theme} setTheme={setTheme} accent={accent} setAccent={setAccent}/>}
        </div>
      </div>

      <FAB onAction={handleAction}/>

      <CommandPalette
        open={cmdOpen} onClose={()=>setCmdOpen(false)}
        onNav={p=>{setPage(p);toast("success",`Navigated to ${PAGE_TITLES[p]||p}`);}}
        onAct={handleAction}
      />

      <OnboardingWizard open={onboardOpen} onClose={()=>setOnboardOpen(false)}/>

      <ModalTopUp        open={m.topup}      onClose={()=>closeM("topup")}      onOk={msg=>toast("success",msg)}/>
      <ModalTransfer     open={m.transfer}   onClose={()=>closeM("transfer")}   onOk={msg=>toast("success",msg)}/>
      <ModalRequest      open={m.request}    onClose={()=>closeM("request")}    onOk={msg=>toast("info",   msg)}/>
      <ModalSplit        open={m.split}      onClose={()=>closeM("split")}      onOk={msg=>toast("success",msg)}/>
      <ModalVirtual      open={m.virtual}    onClose={()=>closeM("virtual")}    onOk={msg=>toast("success",msg)}/>
      <ModalSchedule     open={m.schedule}   onClose={()=>closeM("schedule")}   onOk={msg=>toast("success",msg)}/>
      <Modal2FA          open={m.twofa}      onClose={()=>closeM("twofa")}      onOk={msg=>toast("success",msg)}/>
      <ModalPin          open={m.pin}        onClose={()=>closeM("pin")}        onOk={msg=>toast("success",msg)}/>
      <ModalStatement    open={m.statement}  onClose={()=>closeM("statement")}  onOk={msg=>toast("success",msg)}/>
      <ModalFX           open={m.fx}         onClose={()=>closeM("fx")}/>
      <ModalSpendAlerts  open={m.alerts}     onClose={()=>closeM("alerts")}     onOk={msg=>toast("success",msg)}/>
      <ModalBudgetEdit   open={m.budgetEdit} onClose={()=>closeM("budgetEdit")} onOk={msg=>toast("success",msg)} budgets={budgets} setBudgets={setBudgets}/>
      <ModalAddCard      open={m.addcard}    onClose={()=>closeM("addcard")}    onOk={msg=>toast("success",msg)}/>
      <ModalTxnDetail    open={m.txn}        onClose={()=>closeM("txn")}        txn={activeTxn}/>
      <ModalPayBill      open={m.bill}       onClose={()=>closeM("bill")}       onOk={msg=>toast("success",msg)} bill={activeBill}/>

      <Toasts list={toasts} onDismiss={dismissToast}/>
    </div>
  );
}
