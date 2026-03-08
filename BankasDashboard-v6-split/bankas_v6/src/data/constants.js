/* ─── Bankas v6 — shared data, tokens & config ───────────────────────────── */

// ── Color tokens ─────────────────────────────────────────────────────────────
export const T = {
  em:"#10b981",em6:"#059669",em7:"#047857",emL:"#ecfdf5",emM:"#6ee7b7",emD:"#d1fae5",
  red:"#ef4444",redL:"#fef2f2",redM:"#fca5a5",
  amb:"#f59e0b",ambL:"#fffbeb",ambM:"#fcd34d",
  blu:"#3b82f6",bluL:"#eff6ff",bluM:"#93c5fd",
  vio:"#8b5cf6",vioL:"#f5f3ff",vioM:"#c4b5fd",
  ros:"#f43f5e",rosL:"#fff1f2",rosM:"#fda4af",
  cyn:"#06b6d4",cynL:"#ecfeff",cynM:"#67e8f9",
  org:"#f97316",orgL:"#fff7ed",orgM:"#fdba74",
  pnk:"#ec4899",pnkL:"#fdf2f8",pnkM:"#f9a8d4",
  // v4 aliases
  amber:"#f59e0b",amberL:"#fffbeb",amberM:"#fcd34d",
  blue:"#3b82f6",blueL:"#eff6ff",blueM:"#93c5fd",
  violet:"#8b5cf6",violetL:"#f5f3ff",violetM:"#c4b5fd",
  cyan:"#06b6d4",cyanL:"#ecfeff",
};

// ── Formatters ───────────────────────────────────────────────────────────────
export const fmt     = (n,dec=2)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:dec}).format(n);
export const fmtK    = (n)=>n>=1000000?`$${(n/1000000).toFixed(1)}M`:n>=1000?`$${(n/1000).toFixed(1)}k`:`$${n}`;
export const fmtPct  = (n)=>n>0?`+${n.toFixed(1)}%`:`${n.toFixed(1)}%`;
export const fmtDate = (d)=>new Date(d).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
export const fmtNum  = (n)=>new Intl.NumberFormat("en-US").format(n);
export const lerp    = (a,b,t)=>a+(b-a)*t;
export const clamp   = (v,mn,mx)=>Math.max(mn,Math.min(mx,v));

// ── Transactions (expanded — 30 records, richer fields) ──────────────────────
export const TXNS = [
  {id:1,  icon:"msg",    cat:"Transfer",    label:"Transfer to Yanuel Erik",     date:"12 Jan 2024",raw:"2024-01-12",amt:-30.00,   status:"completed",type:"debit",  note:"Dinner split"},
  {id:2,  icon:"bag",    cat:"Shopping",    label:"Shopping at Okemart",         date:"11 Jan 2024",raw:"2024-01-11",amt:-16.25,   status:"completed",type:"debit",  note:"Groceries"},
  {id:3,  icon:"arDL",   cat:"Income",      label:"Receive from Yuliano Vidi",   date:"07 Jan 2024",raw:"2024-01-07",amt:+10.00,   status:"completed",type:"credit", note:"Refund"},
  {id:4,  icon:"bag",    cat:"Shopping",    label:"Netflix Subscription",        date:"05 Jan 2024",raw:"2024-01-05",amt:-15.99,   status:"completed",type:"debit",  note:"Monthly"},
  {id:5,  icon:"msg",    cat:"Transfer",    label:"Transfer to Maria Santos",    date:"03 Jan 2024",raw:"2024-01-03",amt:-250.00,  status:"completed",type:"debit",  note:"Rent share"},
  {id:6,  icon:"arDL",   cat:"Income",      label:"Salary Deposit",              date:"01 Jan 2024",raw:"2024-01-01",amt:+4500.00, status:"completed",type:"credit", note:"January"},
  {id:7,  icon:"bag",    cat:"Shopping",    label:"Amazon Purchase",             date:"29 Dec 2023",raw:"2023-12-29",amt:-89.99,   status:"pending",  type:"debit",  note:"Electronics"},
  {id:8,  icon:"msg",    cat:"Transfer",    label:"Transfer to James Wilson",    date:"27 Dec 2023",raw:"2023-12-27",amt:-120.00,  status:"completed",type:"debit",  note:"Christmas gift"},
  {id:9,  icon:"arDL",   cat:"Income",      label:"Freelance Payment",           date:"24 Dec 2023",raw:"2023-12-24",amt:+850.00,  status:"completed",type:"credit", note:"Design project"},
  {id:10, icon:"bag",    cat:"Shopping",    label:"Spotify Premium",             date:"20 Dec 2023",raw:"2023-12-20",amt:-9.99,    status:"completed",type:"debit",  note:"Monthly"},
  {id:11, icon:"bag",    cat:"Food",        label:"Uber Eats Order",             date:"19 Dec 2023",raw:"2023-12-19",amt:-34.50,   status:"completed",type:"debit",  note:"Dinner"},
  {id:12, icon:"bank",   cat:"Bills",       label:"Electricity Bill",            date:"15 Dec 2023",raw:"2023-12-15",amt:-89.00,   status:"completed",type:"debit",  note:"December"},
  {id:13, icon:"arDL",   cat:"Income",      label:"Dividend Payment",            date:"12 Dec 2023",raw:"2023-12-12",amt:+240.00,  status:"completed",type:"credit", note:"AAPL"},
  {id:14, icon:"bag",    cat:"Food",        label:"Whole Foods Market",          date:"10 Dec 2023",raw:"2023-12-10",amt:-67.30,   status:"completed",type:"debit",  note:"Weekly"},
  {id:15, icon:"msg",    cat:"Transfer",    label:"Rent Payment",                date:"01 Dec 2023",raw:"2023-12-01",amt:-1200.00, status:"completed",type:"debit",  note:"December"},
  {id:16, icon:"coins",  cat:"Crypto",      label:"Bitcoin Purchase",            date:"28 Nov 2023",raw:"2023-11-28",amt:-500.00,  status:"completed",type:"debit",  note:"0.0074 BTC"},
  {id:17, icon:"arDL",   cat:"Income",      label:"Consulting Fee",              date:"25 Nov 2023",raw:"2023-11-25",amt:+1200.00, status:"completed",type:"credit", note:"Q4 project"},
  {id:18, icon:"zap",    cat:"Bills",       label:"Internet Bill",               date:"20 Nov 2023",raw:"2023-11-20",amt:-55.00,   status:"completed",type:"debit",  note:"November"},
  {id:19, icon:"bag",    cat:"Shopping",    label:"Apple Store",                 date:"15 Nov 2023",raw:"2023-11-15",amt:-199.99,  status:"completed",type:"debit",  note:"AirPods"},
  {id:20, icon:"globe",  cat:"Travel",      label:"Airbnb Booking",              date:"10 Nov 2023",raw:"2023-11-10",amt:-320.00,  status:"completed",type:"debit",  note:"Weekend trip"},
  {id:21, icon:"activity",cat:"Health",     label:"Gym Membership",              date:"05 Nov 2023",raw:"2023-11-05",amt:-45.00,   status:"completed",type:"debit",  note:"Monthly"},
  {id:22, icon:"arDL",   cat:"Income",      label:"Referral Bonus",              date:"01 Nov 2023",raw:"2023-11-01",amt:+75.00,   status:"completed",type:"credit", note:"Bankas referral"},
  {id:23, icon:"gift",   cat:"Shopping",    label:"Birthday Gift",               date:"28 Oct 2023",raw:"2023-10-28",amt:-85.00,   status:"completed",type:"debit",  note:"Friend"},
  {id:24, icon:"arDL",   cat:"Income",      label:"Salary Deposit",              date:"01 Nov 2023",raw:"2023-11-01",amt:+4500.00, status:"completed",type:"credit", note:"November"},
  {id:25, icon:"bag",    cat:"Food",        label:"DoorDash Order",              date:"22 Oct 2023",raw:"2023-10-22",amt:-28.75,   status:"failed",   type:"debit",  note:"Cancelled"},
  {id:26, icon:"coins",  cat:"Crypto",      label:"Ethereum Sale",               date:"18 Oct 2023",raw:"2023-10-18",amt:+380.00,  status:"completed",type:"credit", note:"0.15 ETH"},
  {id:27, icon:"zap",    cat:"Bills",       label:"Phone Bill",                  date:"15 Oct 2023",raw:"2023-10-15",amt:-70.00,   status:"completed",type:"debit",  note:"October"},
  {id:28, icon:"book",   cat:"Education",   label:"Udemy Course",                date:"10 Oct 2023",raw:"2023-10-10",amt:-29.99,   status:"completed",type:"debit",  note:"React course"},
  {id:29, icon:"globe",  cat:"Travel",      label:"Flight Booking",              date:"05 Oct 2023",raw:"2023-10-05",amt:-445.00,  status:"completed",type:"debit",  note:"NYC trip"},
  {id:30, icon:"arDL",   cat:"Income",      label:"Stock Dividend",              date:"01 Oct 2023",raw:"2023-10-01",amt:+320.00,  status:"completed",type:"credit", note:"MSFT"},
];

// ── Chart data ────────────────────────────────────────────────────────────────
export const CHART_D = [
  {m:"Jan",a:40000,t:75000},{m:"Feb",a:70000,t:100000},{m:"Mar",a:110000,t:140000},
  {m:"Apr",a:130000,t:160000},{m:"May",a:150000,t:175000},{m:"Jun",a:90000,t:150000},
  {m:"Jul",a:25000,t:110000},{m:"Aug",a:50000,t:140000},{m:"Sep",a:90000,t:125000},
];

export const LINE_D = {
  labels:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  balance:[510000,525000,540000,532000,558000,545000,570000,562000,580000,592000,588000,592323],
  income: [120000,135000,140000,128000,149000,137000,145000,142000,151000,149000,155000,149513],
  expenses:[42000,44000,39000,41000,46000,38000,40000,43000,37000,41000,44000,41252],
};

// ── Spending categories ───────────────────────────────────────────────────────
export const SPEND_CATS = [
  {l:"Shopping", pct:32,amt:63552,c:T.em  ,icon:"bag"     },
  {l:"Food",     pct:20,amt:39680,c:T.blu ,icon:"bag"     },
  {l:"Transport",pct:16,amt:31744,c:T.amb ,icon:"globe"   },
  {l:"Bills",    pct:14,amt:27776,c:T.vio ,icon:"receipt" },
  {l:"Crypto",   pct:8, amt:15872,c:T.org ,icon:"coins"   },
  {l:"Health",   pct:5, amt:9920, c:T.cyn ,icon:"activity"},
  {l:"Travel",   pct:3, amt:5952, c:T.ros ,icon:"globe"   },
  {l:"Other",    pct:2, amt:3968, c:T.pnk ,icon:"more"    },
];

// ── Savings goals ─────────────────────────────────────────────────────────────
export const GOALS = [
  {l:"Emergency Fund",  tgt:20000,cur:14200,c:T.em, icon:"shield",  deadline:"Jun 2024"},
  {l:"Vacation Trip",   tgt:8000, cur:3400, c:T.blu,icon:"globe",   deadline:"Aug 2024"},
  {l:"New MacBook",     tgt:3500, cur:3150, c:T.amb,icon:"zap",     deadline:"Mar 2024"},
  {l:"Investment Pool", tgt:50000,cur:12800,c:T.vio,icon:"target",  deadline:"Dec 2024"},
  {l:"Down Payment",    tgt:80000,cur:24500,c:T.cyn,icon:"home",    deadline:"Dec 2025"},
];

// ── Cards ─────────────────────────────────────────────────────────────────────
export const CARDS = [
  {id:1,brand:"VISA",      last4:"2579",holder:"Richard Azet",exp:"12/25",bal:8423.50,  limit:15000,grad:["#10b981","#059669","#047857"],active:true,  frozen:false,contactless:true },
  {id:2,brand:"MASTERCARD",last4:"8821",holder:"Richard Azet",exp:"08/27",bal:2150.00,  limit:10000,grad:["#3b82f6","#2563eb","#1d4ed8"],active:false, frozen:false,contactless:true },
  {id:3,brand:"AMEX",      last4:"3344",holder:"Richard Azet",exp:"03/26",bal:12000.00, limit:25000,grad:["#8b5cf6","#7c3aed","#6d28d9"],active:false, frozen:true, contactless:false},
];

// ── Notifications ─────────────────────────────────────────────────────────────
export const NOTIFS = [
  {id:1,type:"success",title:"Payment Received",     body:"You received $850 from Yuliano",        time:"2m ago",    read:false,cat:"transaction"},
  {id:2,type:"warning",title:"Card Expiring Soon",   body:"Card ending 2579 expires Dec 2025",     time:"1h ago",    read:false,cat:"security"  },
  {id:3,type:"info",   title:"Monthly Report Ready", body:"Your Dec 2023 report is available",     time:"3h ago",    read:true, cat:"report"    },
  {id:4,type:"success",title:"Goal Reached 90%!",    body:"MacBook savings goal is almost done",   time:"Yesterday", read:true, cat:"goal"      },
  {id:5,type:"info",   title:"New Feature",          body:"Currency converter is now live",        time:"2 days ago",read:true, cat:"product"   },
  {id:6,type:"warning",title:"Unusual Activity",     body:"Login from new device detected",        time:"3 days ago",read:true, cat:"security"  },
  {id:7,type:"success",title:"Investment Up 12%",    body:"NVDA gained +12.3% this week",          time:"4 days ago",read:true, cat:"investment"},
  {id:8,type:"info",   title:"Bill Due Tomorrow",    body:"Internet bill $55 due on Jan 18",       time:"5 days ago",read:true, cat:"bill"      },
];

// ── Investment portfolio ──────────────────────────────────────────────────────
export const INVEST_PORTFOLIO = [
  {sym:"AAPL",name:"Apple Inc",      qty:12,   buy:145.00,cur:189.50,  c:T.em,  sector:"Tech",     allocation:18},
  {sym:"MSFT",name:"Microsoft Corp", qty:8,    buy:260.00,cur:378.85,  c:T.blu, sector:"Tech",     allocation:24},
  {sym:"TSLA",name:"Tesla Inc",      qty:5,    buy:210.00,cur:248.42,  c:T.amb, sector:"Auto",     allocation:10},
  {sym:"NVDA",name:"Nvidia Corp",    qty:3,    buy:420.00,cur:875.39,  c:T.vio, sector:"Chips",    allocation:21},
  {sym:"BTC", name:"Bitcoin",        qty:0.15, buy:38000, cur:67200,   c:T.org, sector:"Crypto",   allocation:16},
  {sym:"ETH", name:"Ethereum",       qty:0.8,  buy:2200,  cur:3850,    c:T.cyn, sector:"Crypto",   allocation:7 },
  {sym:"AMZN",name:"Amazon",         qty:2,    buy:3200,  cur:3680,    c:T.ros, sector:"Retail",   allocation:4 },
];

// ── Loans ─────────────────────────────────────────────────────────────────────
export const LOANS = [
  {id:1,name:"Home Mortgage", total:320000,paid:87000, rate:3.5, next:"01 Feb 2024",monthly:1520,c:T.blu, startDate:"Jan 2020",term:30,lender:"Chase Bank"  },
  {id:2,name:"Car Loan",      total:28000, paid:16400, rate:5.2, next:"15 Jan 2024",monthly:540, c:T.amb, startDate:"Mar 2021",term:5, lender:"Wells Fargo" },
  {id:3,name:"Student Loan",  total:45000, paid:31000, rate:4.0, next:"01 Feb 2024",monthly:380, c:T.vio, startDate:"Sep 2019",term:10,lender:"Sallie Mae"  },
];

// ── Bills ─────────────────────────────────────────────────────────────────────
export const BILLS = [
  {id:1,name:"Electricity", due:"15 Jan",amt:89.00, icon:"zap",    paid:false,c:T.amb, cat:"Utilities",autopay:false},
  {id:2,name:"Internet",    due:"18 Jan",amt:55.00, icon:"globe",  paid:false,c:T.blu, cat:"Utilities",autopay:true },
  {id:3,name:"Netflix",     due:"05 Jan",amt:15.99, icon:"star",   paid:true, c:T.red, cat:"Streaming", autopay:true },
  {id:4,name:"Gym",         due:"20 Jan",amt:45.00, icon:"activity",paid:false,c:T.em, cat:"Health",   autopay:false},
  {id:5,name:"Phone Bill",  due:"22 Jan",amt:70.00, icon:"phone",  paid:false,c:T.vio, cat:"Telecom",  autopay:false},
  {id:6,name:"Spotify",     due:"20 Jan",amt:9.99,  icon:"activity",paid:true,c:T.em,  cat:"Streaming", autopay:true },
  {id:7,name:"AWS",         due:"01 Feb",amt:142.00,icon:"globe",  paid:false,c:T.amb, cat:"Cloud",    autopay:true },
  {id:8,name:"iCloud",      due:"10 Jan",amt:2.99,  icon:"coins",  paid:true, c:T.blu, cat:"Cloud",    autopay:true },
];

// ── Budgets ───────────────────────────────────────────────────────────────────
export const BUDGETS = [
  {cat:"Food & Dining",     budget:500,  spent:340, c:T.em,  icon:"bag"     },
  {cat:"Shopping",          budget:800,  spent:753, c:T.blu, icon:"bag"     },
  {cat:"Transport",         budget:300,  spent:178, c:T.amb, icon:"globe"   },
  {cat:"Entertainment",     budget:200,  spent:210, c:T.red, icon:"star"    },
  {cat:"Bills & Utilities", budget:400,  spent:314, c:T.vio, icon:"receipt" },
  {cat:"Healthcare",        budget:150,  spent:60,  c:T.cyn, icon:"activity"},
  {cat:"Travel",            budget:600,  spent:320, c:T.org, icon:"globe"   },
  {cat:"Crypto",            budget:500,  spent:500, c:T.pnk, icon:"coins"   },
];

// ── Currency rates ────────────────────────────────────────────────────────────
export const CURRENCIES = {
  USD:1, EUR:0.92, GBP:0.79, NGN:1550, JPY:148.5,
  CAD:1.34, AUD:1.53, INR:83.1, CHF:0.88, CNY:7.19,
  MXN:17.1, BRL:4.97, SGD:1.34, ZAR:18.6, AED:3.67,
};

// ── Accent themes ─────────────────────────────────────────────────────────────
export const ACCENTS = {
  emerald:{ac:"#10b981",ac6:"#059669",ac7:"#047857",acL:"#ecfdf5",acM:"#6ee7b7"},
  blue:   {ac:"#3b82f6",ac6:"#2563eb",ac7:"#1d4ed8",acL:"#eff6ff",acM:"#93c5fd"},
  violet: {ac:"#8b5cf6",ac6:"#7c3aed",ac7:"#6d28d9",acL:"#f5f3ff",acM:"#c4b5fd"},
  rose:   {ac:"#f43f5e",ac6:"#e11d48",ac7:"#be123c",acL:"#fff1f2",acM:"#fda4af"},
  amber:  {ac:"#f59e0b",ac6:"#d97706",ac7:"#b45309",acL:"#fffbeb",acM:"#fcd34d"},
  cyan:   {ac:"#06b6d4",ac6:"#0891b2",ac7:"#0e7490",acL:"#ecfeff",acM:"#67e8f9"},
  orange: {ac:"#f97316",ac6:"#ea580c",ac7:"#c2410c",acL:"#fff7ed",acM:"#fdba74"},
};

// ── Recurring payments ────────────────────────────────────────────────────────
export const RECURRING_INIT = [
  {id:1,name:"Netflix",       amt:15.99,freq:"Monthly",next:"05 Feb",icon:"star",    c:T.red,  active:true, cat:"Streaming"},
  {id:2,name:"Spotify",       amt:9.99, freq:"Monthly",next:"20 Feb",icon:"activity",c:T.em,   active:true, cat:"Streaming"},
  {id:3,name:"AWS Services",  amt:142,  freq:"Monthly",next:"01 Feb",icon:"globe",   c:T.amber,active:true, cat:"Cloud"    },
  {id:4,name:"Gym Membership",amt:45,   freq:"Monthly",next:"22 Feb",icon:"zap",     c:T.blue, active:false,cat:"Health"   },
  {id:5,name:"iCloud Storage",amt:2.99, freq:"Monthly",next:"10 Feb",icon:"coins",   c:T.violet,active:true,cat:"Cloud"   },
  {id:6,name:"Phone Bill",    amt:70,   freq:"Monthly",next:"22 Feb",icon:"phone",   c:T.cyan, active:true, cat:"Telecom"  },
  {id:7,name:"Adobe CC",      amt:54.99,freq:"Monthly",next:"15 Feb",icon:"star",    c:T.ros,  active:true, cat:"Software" },
  {id:8,name:"GitHub Pro",    amt:4,    freq:"Monthly",next:"12 Feb",icon:"target",  c:T.pnk,  active:false,cat:"Software" },
];

// ── Navigation ────────────────────────────────────────────────────────────────
export const NAV_MAIN = [
  {id:"dashboard",   icon:"home",     label:"Dashboard"},
  {id:"transactions",icon:"transfer", label:"Transactions"},
  {id:"investments", icon:"invest",   label:"Investments"},
  {id:"cards",       icon:"card",     label:"Cards"},
  {id:"loans",       icon:"bank",     label:"Loans"},
  {id:"analytics",   icon:"linec",    label:"Analytics"},
  {id:"budgets",     icon:"sliders",  label:"Budgets"},
  {id:"bills",       icon:"receipt",  label:"Bills"},
  {id:"recurring",   icon:"repeat",   label:"Recurring"},
  {id:"tax",         icon:"tax",      label:"Tax Summary"},
  {id:"rewards",     icon:"gift",     label:"Rewards"},
];

export const NAV_OTHER = [
  {id:"reports",  icon:"report",  label:"Reports"},
  {id:"help",     icon:"help",    label:"Help & Support"},
  {id:"settings", icon:"settings",label:"Settings"},
];

export const PAGE_TITLES = {
  dashboard:"Dashboard",transactions:"Transactions",investments:"Investments",
  cards:"Cards",loans:"Loans",analytics:"Analytics",budgets:"Budgets",
  bills:"Bills",recurring:"Recurring Payments",tax:"Tax Summary",
  rewards:"Rewards & Referrals",reports:"Reports",help:"Help & Support",settings:"Settings",
};

export const CMD_NAV = NAV_MAIN.concat(NAV_OTHER);

export const CMD_ACT = [
  {icon:"arD",    label:"Top Up Account",      act:"topup"     },
  {icon:"send",   label:"Send Money",           act:"transfer"  },
  {icon:"arU",    label:"Request Money",        act:"request"   },
  {icon:"split",  label:"Split Payment",        act:"split"     },
  {icon:"card",   label:"Add New Card",         act:"addcard"   },
  {icon:"zap",    label:"Virtual Card",         act:"virtual"   },
  {icon:"calendar",label:"Schedule Transfer",  act:"schedule"  },
  {icon:"qr",     label:"Setup 2FA",            act:"twofa"     },
  {icon:"dl",     label:"Export Statement",     act:"statement" },
  {icon:"lock",   label:"Change PIN",           act:"pin"       },
  {icon:"flag",   label:"Spend Alerts",         act:"alerts"    },
  {icon:"forex",  label:"Currency FX",          act:"fx"        },
  {icon:"target", label:"Add Savings Goal",     act:"goal"      },
  {icon:"users",  label:"Manage Contacts",      act:"contacts"  },
];

// ── Activity feed (recent cross-platform events) ──────────────────────────────
export const ACTIVITY = [
  {id:1,type:"txn",    icon:"arDL", title:"Received $850",          sub:"From Yuliano Vidi",       time:"2m ago",   c:T.em  },
  {id:2,type:"security",icon:"shield",title:"New login detected",   sub:"Chrome · New York",       time:"14m ago",  c:T.amb },
  {id:3,type:"goal",   icon:"target",title:"Goal 90% reached",      sub:"MacBook Pro savings",     time:"1h ago",   c:T.vio },
  {id:4,type:"invest", icon:"invest",title:"NVDA up +4.2%",         sub:"$10.50 unrealized gain",  time:"2h ago",   c:T.em  },
  {id:5,type:"bill",   icon:"receipt",title:"Bill due tomorrow",    sub:"Electricity $89.00",      time:"3h ago",   c:T.red },
  {id:6,type:"txn",    icon:"send",  title:"Sent $250.00",          sub:"To Maria Santos",         time:"Yesterday",c:T.blu },
];

// ── Contacts (for transfers/splits) ──────────────────────────────────────────
export const CONTACTS = [
  {name:"Yanuel Erik",  handle:"@yanuel",  av:"YE",c:T.em,  favorite:true },
  {name:"Maria Santos", handle:"@maria.s", av:"MS",c:T.blu, favorite:true },
  {name:"Yuliano Vidi", handle:"@yvidi",   av:"YV",c:T.vio, favorite:true },
  {name:"James Wilson", handle:"@jwilson", av:"JW",c:T.amb, favorite:false},
  {name:"Alex Obi",     handle:"@alexobi", av:"AO",c:T.ros, favorite:false},
  {name:"Sara Chen",    handle:"@sarachen",av:"SC",c:T.cyn, favorite:false},
  {name:"David Nwosu",  handle:"@dnwosu",  av:"DN",c:T.org, favorite:false},
];

// ── Tax data ──────────────────────────────────────────────────────────────────
export const TAX_DATA = {
  year:2024,
  income:149513,
  deductions:12400,
  credits:2500,
  withheld:18000,
  sources:[
    {l:"Salary",       v:120000,c:T.em  },
    {l:"Freelance",    v:18000, c:T.blue},
    {l:"Dividends",    v:7600,  c:T.violet},
    {l:"Crypto Gains", v:1913,  c:T.orange},
    {l:"Interest",     v:2000,  c:T.amber},
  ],
  brackets:[
    {range:"$0 – $11,000",   rate:10,tax:1100},
    {range:"$11,001 – $44,725",rate:12,tax:4047},
    {range:"$44,726 – $95,375",rate:22,tax:11133},
    {range:"$95,376 – $137,113",rate:24,tax:1476},
  ],
};

// ── Reward perks & tiers ──────────────────────────────────────────────────────
export const REWARD_TIERS = [
  {name:"Bronze",  pts:0,     icon:"award",  c:T.amb,  perks:["1% cashback","No foreign fees"]},
  {name:"Silver",  pts:5000,  icon:"star",   c:T.lite, perks:["1.5% cashback","Priority support","Travel insurance"]},
  {name:"Gold",    pts:10000, icon:"trophy", c:T.amb,  perks:["2% cashback","Lounge access","Concierge","Crypto rewards"]},
  {name:"Platinum",pts:20000, icon:"diamond",c:T.vio,  perks:["3% cashback","Dedicated advisor","Private banking","Metal card"]},
];

export const REWARD_HISTORY = [
  {l:"Salary bonus cashback",  pts:"+250",c:T.em, t:"Today"   },
  {l:"Bill payment reward",    pts:"+50", c:T.em, t:"2d ago"  },
  {l:"Amazon cashback",        pts:"+180",c:T.em, t:"5d ago"  },
  {l:"Card upgrade fee",       pts:"-500",c:T.red,t:"1w ago"  },
  {l:"Referral bonus",         pts:"+500",c:T.em, t:"2w ago"  },
  {l:"Investment milestone",   pts:"+200",c:T.em, t:"3w ago"  },
  {l:"Welcome bonus",          pts:"+1000",c:T.vio,t:"1mo ago"},
];

// ── Report data ───────────────────────────────────────────────────────────────
export const REPORT_DATA = [
  {month:"January 2024", income:149513,expenses:41252,savings:108261,sr:72.5,txnCount:30},
  {month:"December 2023",income:155000,expenses:38900,savings:116100,sr:74.9,txnCount:28},
  {month:"November 2023",income:142000,expenses:44200,savings:97800, sr:68.9,txnCount:32},
  {month:"October 2023", income:148000,expenses:39700,savings:108300,sr:73.2,txnCount:25},
  {month:"September 2023",income:137000,expenses:42100,savings:94900,sr:69.3,txnCount:29},
  {month:"August 2023",  income:145000,expenses:43800,savings:101200,sr:69.8,txnCount:27},
];

// ── Legacy nav refs ───────────────────────────────────────────────────────────
export const NAV  = NAV_MAIN;
export const NAV2 = NAV_OTHER;
