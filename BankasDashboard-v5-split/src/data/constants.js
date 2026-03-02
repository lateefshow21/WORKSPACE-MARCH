/* ─── Bankas Dashboard — shared data, tokens, and config ─────────────────── */

// ── Color tokens ─────────────────────────────────────────────────────────────
const T={
  em:"#10b981",em6:"#059669",em7:"#047857",emL:"#ecfdf5",emM:"#6ee7b7",
  red:"#ef4444",redL:"#fef2f2",redM:"#fca5a5",
  amb:"#f59e0b",ambL:"#fffbeb",ambM:"#fcd34d",
  blu:"#3b82f6",bluL:"#eff6ff",bluM:"#93c5fd",
  vio:"#8b5cf6",vioL:"#f5f3ff",vioM:"#c4b5fd",
  ros:"#f43f5e",rosL:"#fff1f2",
  cyn:"#06b6d4",cynL:"#ecfeff",
  // v4 aliases (direct values)
  amber:"#f59e0b",amberL:"#fffbeb",amberM:"#fcd34d",
  blue:"#3b82f6",blueL:"#eff6ff",blueM:"#93c5fd",
  violet:"#8b5cf6",violetL:"#f5f3ff",violetM:"#c4b5fd",
  cyan:"#06b6d4",cyanL:"#ecfeff",
};

// ── All Data ──────────────────────────────────────────────────────────────────

// ── Formatters ───────────────────────────────────────────────────────────────
const fmt=(n,dec=2)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:dec}).format(n);
const fmtK=(n)=>n>=1000000?`$${(n/1000000).toFixed(1)}M`:n>=1000?`$${(n/1000).toFixed(1)}k`:`$${n}`;
const fmtPct=(n)=>n>0?`+${n.toFixed(1)}%`:`${n.toFixed(1)}%`;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

// ── Mock data ─────────────────────────────────────────────────────────────────
const TXNS=[
  {id:1,  icon:"msg",    cat:"Transfer",  label:"Transfer to Yanuel Erik",    date:"12 Jan 2024",raw:"2024-01-12",amt:-30.00,  status:"completed",type:"debit" },
  {id:2,  icon:"bag",    cat:"Shopping",  label:"Shopping at Okemart",        date:"11 Jan 2024",raw:"2024-01-11",amt:-16.25,  status:"completed",type:"debit" },
  {id:3,  icon:"arDL",   cat:"Income",    label:"Receive from Yuliano Vidi",  date:"07 Jan 2024",raw:"2024-01-07",amt:+10.00,  status:"completed",type:"credit"},
  {id:4,  icon:"bag",    cat:"Shopping",  label:"Netflix Subscription",       date:"05 Jan 2024",raw:"2024-01-05",amt:-15.99,  status:"completed",type:"debit" },
  {id:5,  icon:"msg",    cat:"Transfer",  label:"Transfer to Maria Santos",   date:"03 Jan 2024",raw:"2024-01-03",amt:-250.00, status:"completed",type:"debit" },
  {id:6,  icon:"arDL",   cat:"Income",    label:"Salary Deposit",             date:"01 Jan 2024",raw:"2024-01-01",amt:+4500.00,status:"completed",type:"credit"},
  {id:7,  icon:"bag",    cat:"Shopping",  label:"Amazon Purchase",            date:"29 Dec 2023",raw:"2023-12-29",amt:-89.99,  status:"pending",  type:"debit" },
  {id:8,  icon:"msg",    cat:"Transfer",  label:"Transfer to James Wilson",   date:"27 Dec 2023",raw:"2023-12-27",amt:-120.00, status:"completed",type:"debit" },
  {id:9,  icon:"arDL",   cat:"Income",    label:"Freelance Payment",          date:"24 Dec 2023",raw:"2023-12-24",amt:+850.00, status:"completed",type:"credit"},
  {id:10, icon:"bag",    cat:"Shopping",  label:"Spotify Premium",            date:"20 Dec 2023",raw:"2023-12-20",amt:-9.99,   status:"completed",type:"debit" },
  {id:11, icon:"bag",    cat:"Food",      label:"Uber Eats Order",            date:"19 Dec 2023",raw:"2023-12-19",amt:-34.50,  status:"completed",type:"debit" },
  {id:12, icon:"bank",   cat:"Bills",     label:"Electricity Bill",           date:"15 Dec 2023",raw:"2023-12-15",amt:-89.00,  status:"completed",type:"debit" },
  {id:13, icon:"arDL",   cat:"Income",    label:"Dividend Payment",           date:"12 Dec 2023",raw:"2023-12-12",amt:+240.00, status:"completed",type:"credit"},
  {id:14, icon:"bag",    cat:"Food",      label:"Whole Foods Market",         date:"10 Dec 2023",raw:"2023-12-10",amt:-67.30,  status:"completed",type:"debit" },
  {id:15, icon:"msg",    cat:"Transfer",  label:"Rent Payment",               date:"01 Dec 2023",raw:"2023-12-01",amt:-1200.00,status:"completed",type:"debit" },
];

const CHART_D=[
  {m:"Jan",a:40000,t:75000},{m:"Feb",a:70000,t:100000},{m:"Mar",a:110000,t:140000},
  {m:"Apr",a:130000,t:160000},{m:"May",a:150000,t:175000},{m:"Jun",a:90000,t:150000},
  {m:"Jul",a:25000,t:110000},{m:"Aug",a:50000,t:140000},{m:"Sep",a:90000,t:125000},
];

const LINE_D={
  labels:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  balance:[510000,525000,540000,532000,558000,545000,570000,562000,580000,592000,588000,592323],
  income: [120000,135000,140000,128000,149000,137000,145000,142000,151000,149000,155000,149513],
};

const SPEND_CATS=[
  {l:"Shopping", pct:38,amt:75393,c:T.em  },
  {l:"Food",     pct:22,amt:43640,c:T.blu },
  {l:"Transport",pct:18,amt:35724,c:T.amb },
  {l:"Bills",    pct:14,amt:27773,c:T.vio },
  {l:"Other",    pct:8, amt:15885,c:T.ros },
];

const GOALS=[
  {l:"Emergency Fund",  tgt:20000,cur:14200,c:T.em, icon:"shield" },
  {l:"Vacation Trip",   tgt:8000, cur:3400, c:T.blu,icon:"globe"  },
  {l:"New MacBook",     tgt:3500, cur:3150, c:T.amb,icon:"zap"    },
  {l:"Investment Pool", tgt:50000,cur:12800,c:T.vio,icon:"target" },
];

const CARDS=[
  {id:1,brand:"VISA",      last4:"2579",holder:"Richard Azet",exp:"12/25",bal:8423.50, grad:["#10b981","#059669","#047857"],active:true },
  {id:2,brand:"MASTERCARD",last4:"8821",holder:"Richard Azet",exp:"08/27",bal:2150.00, grad:["#3b82f6","#2563eb","#1d4ed8"],active:false},
  {id:3,brand:"AMEX",      last4:"3344",holder:"Richard Azet",exp:"03/26",bal:12000.00,grad:["#8b5cf6","#7c3aed","#6d28d9"],active:false},
];

const NOTIFS=[
  {id:1,type:"success",title:"Payment Received",    body:"You received $850 from Yuliano",   time:"2m ago",   read:false},
  {id:2,type:"warning",title:"Card Expiring Soon",  body:"Card ending 2579 expires Dec 2025",time:"1h ago",   read:false},
  {id:3,type:"info",   title:"Monthly Report Ready",body:"Your Dec 2023 report is available",time:"3h ago",   read:true },
  {id:4,type:"success",title:"Goal Reached 90%!",   body:"MacBook savings goal is almost done",time:"Yesterday",read:true},
  {id:5,type:"info",   title:"New Feature",         body:"Currency converter is now live",   time:"2 days ago",read:true},
];

const INVEST_PORTFOLIO=[
  {sym:"AAPL",name:"Apple Inc",      qty:12,  buy:145.00,cur:189.50,c:T.em  },
  {sym:"MSFT",name:"Microsoft Corp", qty:8,   buy:260.00,cur:378.85,c:T.blu },
  {sym:"TSLA",name:"Tesla Inc",      qty:5,   buy:210.00,cur:248.42,c:T.amb },
  {sym:"NVDA",name:"Nvidia Corp",    qty:3,   buy:420.00,cur:875.39,c:T.vio },
  {sym:"BTC",name:"Bitcoin",         qty:0.15,buy:38000, cur:67200, c:T.ros },
];

const LOANS=[
  {id:1,name:"Home Mortgage", total:320000,paid:87000, rate:3.5, next:"01 Feb 2024",monthly:1520,c:T.blu},
  {id:2,name:"Car Loan",      total:28000, paid:16400, rate:5.2, next:"15 Jan 2024",monthly:540, c:T.amb},
  {id:3,name:"Student Loan",  total:45000, paid:31000, rate:4.0, next:"01 Feb 2024",monthly:380, c:T.vio},
];

const BILLS=[
  {id:1,name:"Electricity",  due:"15 Jan",amt:89.00, icon:"zap",   paid:false,c:T.amb},
  {id:2,name:"Internet",     due:"18 Jan",amt:55.00, icon:"globe",  paid:false,c:T.blu},
  {id:3,name:"Netflix",      due:"05 Jan",amt:15.99, icon:"star",   paid:true, c:T.red},
  {id:4,name:"Gym Membership",due:"20 Jan",amt:45.00,icon:"activity",paid:false,c:T.em},
  {id:5,name:"Phone Bill",   due:"22 Jan",amt:70.00, icon:"phone",  paid:false,c:T.vio},
];

const BUDGETS=[
  {cat:"Food & Dining",  budget:500,  spent:340, c:T.em},
  {cat:"Shopping",       budget:800,  spent:753, c:T.blu},
  {cat:"Transport",      budget:300,  spent:178, c:T.amb},
  {cat:"Entertainment",  budget:200,  spent:210, c:T.red},
  {cat:"Bills & Utilities",budget:400,spent:314, c:T.vio},
  {cat:"Healthcare",     budget:150,  spent:60,  c:T.cyn},
];


// ── Currency rates ───────────────────────────────────────────────────────────
const CURRENCIES={USD:1,EUR:0.92,GBP:0.79,NGN:1550,JPY:148.5,CAD:1.34,AUD:1.53,INR:83.1};

// ── v4: Accent themes ────────────────────────────────────────────────────────
const ACCENTS={
  emerald:{ac:"#10b981",ac6:"#059669",ac7:"#047857",acL:"#ecfdf5",acM:"#6ee7b7"},
  blue:   {ac:"#3b82f6",ac6:"#2563eb",ac7:"#1d4ed8",acL:"#eff6ff",acM:"#93c5fd"},
  violet: {ac:"#8b5cf6",ac6:"#7c3aed",ac7:"#6d28d9",acL:"#f5f3ff",acM:"#c4b5fd"},
  rose:   {ac:"#f43f5e",ac6:"#e11d48",ac7:"#be123c",acL:"#fff1f2",acM:"#fda4af"},
  amber:  {ac:"#f59e0b",ac6:"#d97706",ac7:"#b45309",acL:"#fffbeb",acM:"#fcd34d"},
};


// ── v4: Navigation & page config ─────────────────────────────────────────────
const RECURRING_INIT=[
  {id:1,name:"Netflix",amt:15.99,freq:"Monthly",next:"05 Feb",icon:"star",c:T.red,active:true},
  {id:2,name:"Spotify",amt:9.99,freq:"Monthly",next:"20 Feb",icon:"activity",c:T.em,active:true},
  {id:3,name:"AWS Services",amt:142,freq:"Monthly",next:"01 Feb",icon:"globe",c:T.amber,active:true},
  {id:4,name:"Gym Membership",amt:45,freq:"Monthly",next:"22 Feb",icon:"zap",c:T.blue,active:false},
  {id:5,name:"iCloud Storage",amt:2.99,freq:"Monthly",next:"10 Feb",icon:"coins",c:T.violet,active:true},
  {id:6,name:"Phone Bill",amt:70,freq:"Monthly",next:"22 Feb",icon:"phone",c:T.cyan,active:true},
];
const NAV_MAIN=[
  {id:"dashboard",icon:"home",label:"Dashboard"},
  {id:"transactions",icon:"transfer",label:"Transactions"},
  {id:"investments",icon:"invest",label:"Investments"},
  {id:"cards",icon:"card",label:"Cards"},
  {id:"loans",icon:"bank",label:"Loans"},
  {id:"analytics",icon:"linec",label:"Analytics"},
  {id:"budgets",icon:"sliders",label:"Budgets"},
  {id:"bills",icon:"receipt",label:"Bills"},
  {id:"recurring",icon:"repeat",label:"Recurring"},
  {id:"tax",icon:"tax",label:"Tax Summary"},
  {id:"rewards",icon:"gift",label:"Rewards"},
];
const NAV_OTHER=[
  {id:"reports",icon:"report",label:"Reports"},
  {id:"help",icon:"help",label:"Help & Support"},
  {id:"settings",icon:"settings",label:"Settings"},
];
const PAGE_TITLES={
  dashboard:"Dashboard",transactions:"Transactions",investments:"Investments",
  cards:"Cards",loans:"Loans",analytics:"Analytics",budgets:"Budgets",
  bills:"Bills",recurring:"Recurring Payments",tax:"Tax Summary",
  rewards:"Rewards & Referrals",reports:"Reports",help:"Help & Support",settings:"Settings",
};
const CMD_NAV=NAV_MAIN.concat(NAV_OTHER);
const CMD_ACT=[
  {icon:"arD",label:"Top Up Account",act:"topup"},{icon:"send",label:"Send Money",act:"transfer"},
  {icon:"arU",label:"Request Money",act:"request"},{icon:"split",label:"Split Payment",act:"split"},
  {icon:"card",label:"Add New Card",act:"addcard"},{icon:"zap",label:"Virtual Card",act:"virtual"},
  {icon:"calendar",label:"Schedule Transfer",act:"schedule"},{icon:"qr",label:"Setup 2FA",act:"twofa"},
  {icon:"dl",label:"Export Statement",act:"statement"},{icon:"lock",label:"Change PIN",act:"pin"},
  {icon:"flag",label:"Spend Alerts",act:"alerts"},{icon:"forex",label:"Currency FX",act:"fx"},
];


// ── Legacy nav (v3 refs) ─────────────────────────────────────────────────────
const NAV=[
  {id:"dashboard",  icon:"dashboard",label:"Dashboard"},
  {id:"transactions",icon:"transfer",label:"Transactions"},
  {id:"investments",icon:"invest",   label:"Investments"},
  {id:"cards",      icon:"card2",    label:"Cards"},
  {id:"loans",      icon:"bank",     label:"Loans"},
  {id:"analytics",  icon:"linechart",label:"Analytics"},
  {id:"budgets",    icon:"sliders",  label:"Budgets"},
  {id:"bills",      icon:"receipt",  label:"Bills"},
];
const NAV2=[
  {id:"settings",icon:"settings",label:"Settings"},
  {id:"help",    icon:"help",    label:"Help & Support"},
  {id:"report",  icon:"report",  label:"Reports"},
];

// ═════════════════════════════════════════════════════════════════════════════
// UI PRIMITIVES
// ═════════════════════════════════════════════════════════════════════════════

