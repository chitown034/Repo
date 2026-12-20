/* app113: Loan Advisor — closing & funds tools (part 3, uses L3 from app112):
   · Closing Date & Prepaid Interest Optimizer — prepaid (per-diem) interest by closing day, first payment date, interest-credit window (⚑ lender),
     and the TRID dates: Closing Disclosure received ≥3 business days before consummation, mailed ≥6, Loan Estimate ≤3rd business day after
     application and ≥7 business days before consummation (12 CFR 1026.19(e)–(f); business days per 1026.2(a)(6), reusing app90's calendar).
   · Appraisal-Gap Coverage Calculator — buyer covers / renegotiate / split, gap-coverage cap, LTV on the lower of price or value.
   · Divorce / Equity Buyout — buyout amount, new loan, LTV, Fannie limited cash-out test (jointly owned ≥12 months + written agreement)
     vs cash-out, payment and APR estimate, sole-income DTI. Legal and tax items: consult an attorney / CPA.
   · Escrow-Waiver Cost — waiver price adjustment (⚑) vs what the borrower keeps (cushion + float), HPML and MI escrow rules.
   Verify against the current guide/AE. Rates illustrative, not a quote. No compensation shown. No network fetches. */
const L3D={
 d(s){if(!s)return null;const m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return null;const t=new Date(+m[1],+m[2]-1,+m[3]);return isNaN(t)?null:t},
 iso(d){return d?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`:""},
 add(d,k){const t=new Date(d);t.setDate(t.getDate()+k);return t},
 fmt(d){return d?d.toLocaleDateString(undefined,{weekday:"short",year:"numeric",month:"short",day:"numeric"}):"—"},
 hol(y){return typeof dlHolidays==="function"?dlHolidays(y):new Set()},
 /* Reg Z "specific" business day: all days except Sundays and federal legal public holidays */
 spec(d){return d.getDay()!==0&&!L3D.hol(d.getFullYear()).has(L3D.iso(d))},
 /* "general" business day for the 3-day LE delivery: days the creditor is open (Mon–Fri, + Sat if open; not holidays) */
 gen(d,sat){const w=d.getDay();return w!==0&&(sat||w!==6)&&!L3D.hol(d.getFullYear()).has(L3D.iso(d))},
 back(d,n,f){let t=new Date(d),k=0;while(k<n){t=L3D.add(t,-1);if(f(t))k++}return t},
 fwd(d,n,f){let t=new Date(d),k=0;while(k<n){t=L3D.add(t,1);if(f(t))k++}return t}
};
Object.assign(LX_SRC,{
 trid19:["Closing Disclosure: consumer must receive it no later than 3 business days before consummation; if not delivered in person it is considered received 3 business days after delivery or mailing. Loan Estimate: delivered or mailed no later than the 3rd business day after application and no later than the 7th business day before consummation","12 CFR 1026.19(e)(1)(iii), (f)(1)(ii)–(iii) (eCFR, current to 2026-12-17)","v"],
 trid2:["Business day for the CD/LE waiting periods = all calendar days except Sundays and the federal legal public holidays (5 U.S.C. 6103(a)); for the 3-day LE delivery it means days the creditor's offices are open for substantially all business","12 CFR 1026.2(a)(6) (eCFR, current to 2026-12-17)","v"],
 perDiem:["Prepaid interest = loan × rate ÷ 365 (or 360) × days from funding through the last day of the month; first payment normally due the 1st of the second month after funding (interest is paid in arrears)","Closing Disclosure Section F practice — confirm the note's day-count basis and funding date with the lender","p"],
 intCredit:["Interest-credit window: closing in the first days of a month with the first payment due the 1st of the next month","Lender policy","p"],
 fmLCOR:["Buying out a co-owner (for example under a divorce settlement) is a limited cash-out refinance if the property was jointly owned for at least 12 months before disbursement and all parties sign a written agreement on the transfer and the disposition of proceeds; limited cash-out cash back ≤ the greater of 1% of the new loan or $2,000","Fannie Mae Selling Guide B2-1.3-02 (12/09/2026)","v"],
 refiLtv:["Maximum LTV for limited cash-out vs cash-out refinance for this occupancy / program","Fannie Eligibility Matrix; HUD 4000.1; VA Pamphlet 26-7 (not reachable 2026-12-20)","p"],
 fmEscW:["Escrow waiver: lenders may waive escrow unless required by law, but not for borrower-paid MI premiums or certain refinances that finance real estate taxes; the lender's policy cannot rest on LTV alone — it must consider the borrower's ability to pay lump sums","Fannie Mae Selling Guide B2-1.5-04 (04/01/2020)","v"],
 hpmlEsc:["Higher-priced mortgage loan (first lien): escrow is required; the consumer may cancel no earlier than 5 years after consummation, and only if the unpaid balance is under 80% of original value and the loan is current","12 CFR 1026.35(b)(1), (b)(3) (eCFR, current to 2026-12-17)","v"],
 escFee:["Escrow-waiver price adjustment (points or rate)","Lender rate sheet","p"],
 gapClause:["Appraisal-gap coverage language, appraisal contingency and the FHA/VA amendatory (escape) clause","Purchase contract (C.A.R. RPA) and HUD 4000.1 / VA Pamphlet 26-7 — confirm current wording with the agent and AE","p"]
});

/* ======================= 4) Closing Date & Prepaid Interest Optimizer ======================= */
ADV.closedate=s=>{const loan=LX.p(s.loan),rate=LX.p(s.rate),basis=+s.basis===360?360:365,close=L3D.d(s.close)||L3D.d(LX.iso(new Date())),lag=Math.max(0,Math.round(LX.p(s.lag))),ic=s.ic===""||s.ic==null?0:Math.max(0,Math.round(LX.p(s.ic)));
 const pd=loan*rate/100/basis;const one=c=>{const f=L3D.add(c,lag);const last=new Date(f.getFullYear(),f.getMonth()+1,0).getDate();const credit=ic&&f.getDate()<=ic;
  const days=credit?-(f.getDate()-1):last-f.getDate()+1;const first=new Date(f.getFullYear(),f.getMonth()+(credit?1:2),1);return{close:c,fund:f,days,prepaid:pd*days,first,wait:Math.round((first-f)/864e5),credit}};
 const R=one(close);const cdRecv=L3D.back(close,3,L3D.spec),cdMail=L3D.back(close,6,L3D.spec);
 const app=L3D.d(s.app);const leDue=app?L3D.fwd(app,3,d=>L3D.gen(d,!!s.sat)):null;const leSent=L3D.d(s.leSent)||leDue;const earliest=leSent?L3D.fwd(leSent,7,L3D.spec):null;const leOK=earliest?close>=earliest:null;
 const y=close.getFullYear(),m=close.getMonth(),dim=new Date(y,m+1,0).getDate();const month=[];for(let d=1;d<=dim;d++){const c=new Date(y,m,d);month.push(Object.assign(one(c),{biz:L3D.spec(c),wk:c.getDay()!==0&&c.getDay()!==6}))}
 return{loan,rate,basis,pd,R,cdRecv,cdMail,leDue,leSent,earliest,leOK,month,apr:LX.apr(loan,rate,360,Math.max(0,R.prepaid)+LX.p(s.fc))}};
ADV_T.push({id:"closedate",g:"Closing & Funds",n:"Closing Date & Prepaid Interest",kw:"closing date prepaid interest per diem first payment date odd days interest credit trid closing disclosure 3 business days loan estimate timing consummation skip payment",
 d:()=>({loan:480000,rate:lxR30(),basis:365,close:LX.iso(L3D.add(new Date(),30)),lag:0,ic:"",app:"",leSent:"",sat:false,fc:4500}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Loan</div>${advF("loan","Loan amount $",s.loan)}${advF("rate","Rate % (illustrative)",s.rate)}${advF("basis","Day-count basis",s.basis,{sel:[["365","365-day year"],["360","360-day year"]]})}${advF("fc","Other prepaid finance charges $ (for APR)",s.fc)}
 <div class="adv-sec">Dates</div>${advF("close","Consummation (signing) date",s.close,{t:"date"})}${advF("lag","Funding lag after signing (days)",s.lag)}${lxPH("ic","Interest-credit window (fund on or before day #)",s.ic)}${advF("app","Application date (optional, for LE timing)",s.app,{t:"date"})}${advF("leSent","LE delivered / mailed (optional)",s.leSent,{t:"date"})}${advF("sat","Creditor open Saturdays (LE 3-day count)",s.sat,{chk:true})}</div>`,
 o:s=>{const R=ADV.closedate(s);const M=R.month;const best=M.filter(x=>x.biz&&x.wk).reduce((a,b)=>!a||b.prepaid>a.prepaid?b:a,null),low=M.filter(x=>x.biz&&x.wk).reduce((a,b)=>!a||b.prepaid<a.prepaid?b:a,null);
  return`<div class="adv-kpis">${advK(LX.m2(R.pd),"per-diem interest ("+R.basis+"-day)","navy")}${advK(LX.m2(R.R.prepaid),(R.R.credit?"interest CREDIT ":"prepaid interest ")+"· "+Math.abs(R.R.days)+" days")}${advK(L3D.fmt(R.R.first),"first payment due")}${advK(R.R.wait+" days","funding → first payment")}</div>
  <div class="l3-steps">
   <div class="${R.leOK===false?"no":R.leOK?"ok":"ph"}"><b>${R.leDue?L3D.fmt(R.leDue):"—"}</b><span>LE due (≤3rd business day after application${s.sat?", Saturdays open":""})</span></div>
   <div class="${R.leOK===false?"no":R.leOK?"ok":"ph"}"><b>${R.earliest?L3D.fmt(R.earliest):"—"}</b><span>earliest consummation after the LE (7 business days)${R.leOK===false?" — signing date is too early":""}</span></div>
   <div class="ok"><b>${L3D.fmt(R.cdMail)}</b><span>CD mailed / e-sent by (deemed received 3 business days later)</span></div>
   <div class="ok"><b>${L3D.fmt(R.cdRecv)}</b><span>CD received by (in person) — 3 business days before consummation</span></div>
   <div class="ok"><b>${L3D.fmt(R.R.close)}</b><span>consummation${R.R.fund-R.R.close?" · funds "+L3D.fmt(R.R.fund):""}</span></div>
  </div>
  <h4 style="margin:10px 0 4px">Prepaid interest by closing day — ${esc(R.R.close.toLocaleDateString(undefined,{month:"long",year:"numeric"}))}</h4>
  ${axChart({labels:M.map(x=>String(x.close.getDate())),series:[{name:"Prepaid interest (credit below zero)",vals:M.map(x=>x.prepaid),color:AX.C[0],area:true}],marks:[{x:R.R.close.getDate()-1,label:"your date"}],fmt:v=>"$"+Math.round(v).toLocaleString(),aria:"Prepaid interest by closing day of the month"})}
  ${advTable(["Close on","Prepaid","First payment","Days to 1st pmt","CD received by"],M.filter(x=>x.wk).filter((x,i,a)=>i%Math.max(1,Math.round(a.length/8))===0||+x.close===+R.R.close||x===a[a.length-1]).map(x=>[L3D.fmt(x.close)+(x.biz?"":" (holiday)"),LX.m2(x.prepaid),L3D.fmt(x.first),String(x.wait),L3D.fmt(L3D.back(x.close,3,L3D.spec))]),r=>r[0]===L3D.fmt(R.R.close)?"best":"")}
  <div class="adv-warn">Late-month closings need less cash for prepaid interest; early-month closings need more but the first payment is the same date either way — the "no payment next month" is interest paid in arrears, not a skipped payment. Most cash at closing: ${low&&best?esc(L3D.fmt(best.close))+" ("+LX.m2(best.prepaid)+"); least: "+esc(L3D.fmt(low.close))+" ("+LX.m2(low.prepaid)+")":"—"}. Business days exclude Sundays and federal holidays (Saturdays count). APR (estimate) ${LX.pc(R.apr,3)} includes the prepaid interest.</div>
  <p class="sm">${LX.ill}</p>${l3Src(["trid19","trid2","perDiem","intCredit"])}`},
 b:()=>L3.after("closedate"),txt:s=>{const R=ADV.closedate(s);return`Closing ${L3D.fmt(R.R.close)}: prepaid interest ${LX.m2(R.R.prepaid)} (${Math.abs(R.R.days)} days × ${LX.m2(R.pd)}); first payment ${L3D.fmt(R.R.first)}.\nClosing Disclosure must be received by ${L3D.fmt(R.cdRecv)} (mailed by ${L3D.fmt(R.cdMail)}).\nRates illustrative, not a quote; verify with the lender.`}});

/* ======================= 5) Appraisal-Gap Coverage Calculator ======================= */
ADV.apprgap=s=>{const price=LX.p(s.price),appr=LX.p(s.appr),d=Math.min(100,LX.p(s.down))/100,val=appr>0?Math.min(price,appr):price,gap=Math.max(0,price-val),cap=LX.p(s.cap),cash=LX.p(s.cash),split=Math.min(100,LX.p(s.split,50))/100,cc=LX.p(s.cc),rate=LX.p(s.rate);
 const loanV=val*(1-d);const opt=(n,pr,loan,note)=>({n,price:pr,loan,down:pr-loan,cash:pr-loan+cc,ltv:val?loan/val*100:0,pi:ADV.pmt(loan,rate,360),note});
 const covered=Math.min(gap,cap||gap);const A=opt("Buyer covers the gap",price,loanV,cap&&gap>cap?`clause covers ${LX.m(cap)}; ${LX.m(gap-cap)} still open`:"loan stays on the appraised value");
 const B=opt("Renegotiate to appraised value",val,loanV,"seller drops to the appraisal");const C=opt(`Split the gap (${Math.round(split*100)}% buyer)`,val+gap*split,loanV,"buyer pays the agreed share in cash");
 const O=[A,B,C];O.forEach(o=>o.short=cash?Math.max(0,o.cash-cash):0);
 return{price,appr,val,gap,cap,covered,uncovered:Math.max(0,gap-(cap||gap)),O,cash,planned:price*d+cc,extra:A.cash-(price*d+cc)}};
ADV_T.push({id:"apprgap",g:"Closing & Funds",n:"Appraisal-Gap Coverage",kw:"appraisal gap coverage low appraisal came in low appraised value under contract price gap clause escalation cash needed renegotiate",
 d:()=>({price:650000,appr:625000,down:10,cap:15000,cash:90000,split:50,cc:14000,rate:lxR30(),prog:"conv"}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Contract and appraisal</div>${advF("price","Contract price $",s.price)}${advF("appr","Appraised value $",s.appr)}${advF("down","Planned down %",s.down)}${advF("prog","Program",s.prog,{sel:[["conv","Conventional"],["fha","FHA"],["va","VA"],["usda","USDA"]]})}${advF("cap","Gap-coverage clause cap $ (0 = none)",s.cap)}${advF("split","Split: buyer share %",s.split)}
 <div class="adv-sec">Buyer funds</div>${advF("cash","Cash available $",s.cash)}${advF("cc","Closing costs + prepaids $",s.cc)}${advF("rate","Rate % (illustrative)",s.rate)}</div>`,
 o:s=>{const R=ADV.apprgap(s);const cols=R.O.map(o=>({h:o.n,rows:[["Price",LX.m(o.price)],["Loan (on appraised value)",LX.m(o.loan)],["Down + gap",LX.m(o.down)],["Cash to close (est.)",LX.m(o.cash)],["LTV",LX.pc(o.ltv,2)],["P&I",LX.m(o.pi)],["Short of cash available",R.cash?LX.m(o.short):"—"],["Note",esc(o.note)]]}));const bi=R.O.reduce((b,o,i)=>o.cash<R.O[b].cash?i:b,0);
  return`<div class="adv-kpis">${advK(LX.m(R.gap),"appraisal gap",R.gap?"bad":"good")}${advK(LX.m(R.covered),"covered by the clause")}${advK(LX.m(R.uncovered),"left to negotiate",R.uncovered?"bad":"")}${advK(LX.m(R.extra),"extra cash vs plan if buyer covers")}</div>
  ${axCols(cols,bi)}${axHBars(R.O.map((o,i)=>({l:o.n,v:o.cash,c:AX.C[i%4],note:R.cash&&o.short?"short "+LX.m(o.short):""})))}
  <div class="adv-warn">The lender lends on the lower of price or appraised value, so the gap is cash on top of the planned down payment — it cannot be financed. ${s.prog==="fha"||s.prog==="va"?"FHA and VA contracts carry an amendatory (escape) clause: the buyer may walk away or proceed and pay the difference in cash — confirm current wording ⚑. ":""}${s.prog==="conv"?"Conventional: a lower price also lowers LTV-based MI and LLPAs. ":""}Consider a reconsideration of value with stronger comps before paying a gap.</div>
  <p class="sm">${LX.ill}</p>${l3Src(["fmLtvVal","gapClause"])}`},
 b:()=>L3.after("apprgap"),txt:s=>{const R=ADV.apprgap(s);return`Appraisal gap ${LX.m(R.gap)} (price ${LX.m(R.price)} vs value ${LX.m(R.appr)})\n`+R.O.map(o=>`${o.n}: cash ≈ ${LX.m(o.cash)}`).join("\n")+"\nEstimates — verify with the lender."}});

/* ======================= 6) Divorce / Equity Buyout ======================= */
ADV.buyout=s=>{const v=LX.p(s.value),b1=LX.p(s.bal),sh=Math.min(100,LX.p(s.share,50))/100,eq=Math.max(0,v-b1),ov=s.agreed===""||s.agreed==null?null:LX.p(s.agreed);const buy=ov!=null?ov:eq*sh,cc=LX.p(s.cc),loan=b1+buy+cc,ltv=v?loan/v*100:0,n=Math.max(12,Math.round(LX.p(s.term,30)||30)*12);
 const lcor=LX.p(s.months)>=12&&!!s.agree;const mL=LX.p(s.maxL),mC=LX.p(s.maxC);
 const mk=(nm,rate,maxL,ok)=>({nm,rate,pi:ADV.pmt(loan,rate,n),apr:LX.apr(loan,rate,n,cc),ltvOK:maxL?ltv<=maxL:null,maxL,ok});
 const O=[mk("Limited cash-out (buyout)",LX.p(s.rateL),mL,lcor),mk("Cash-out refinance",LX.p(s.rateC),mC,true)];
 const inc=LX.p(s.income),debts=LX.p(s.debts)+LX.p(s.support),ti=LX.p(s.ti);const dti=inc?(O[0].pi+ti+debts)/inc*100:NaN;
 return{v,b1,eq,buy,cc,loan,ltv,lcor,O,dti,keep:eq-buy}};
ADV_T.push({id:"buyout",g:"Refi & Equity Tests",n:"Divorce / Equity Buyout",kw:"divorce buyout equity buyout co-owner spouse settlement refinance remove ex limited cash-out marital settlement agreement dissolution",
 d:()=>({value:850000,bal:420000,share:50,agreed:"",cc:9000,months:60,agree:true,term:30,rateL:lxR30(),rateC:"",maxL:"",maxC:"",income:14000,debts:600,support:0,ti:900}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Property and settlement</div>${advF("value","Current value $",s.value)}${advF("bal","Existing loan balance $",s.bal)}${advF("share","Departing owner's share %",s.share)}${advF("agreed","Buyout per agreement $ (optional)",s.agreed)}${advF("cc","Closing costs financed $",s.cc)}${advF("months","Months jointly owned",s.months)}${advF("agree","Signed written agreement",s.agree,{chk:true})}
 <div class="adv-sec">New loan</div>${advF("term","Term (yrs)",s.term)}${advF("rateL","Rate % limited cash-out (illustrative)",s.rateL)}${lxPH("rateC","Rate % cash-out (illustrative, LLPA)",s.rateC)}${lxPH("maxL","Max LTV % limited cash-out",s.maxL)}${lxPH("maxC","Max LTV % cash-out",s.maxC)}
 <div class="adv-sec">Staying owner qualifies alone</div>${advF("income","Monthly income $",s.income)}${advF("debts","Other monthly debts $",s.debts)}${advF("support","Support paid $/mo",s.support)}${advF("ti","Taxes + insurance + HOA $/mo",s.ti)}</div>`,
 o:s=>{const R=ADV.buyout(s);const cols=R.O.map(o=>({h:o.nm,rows:[["Eligible structure",o.nm.startsWith("Limited")?(R.lcor?"yes — jointly owned ≥12 mo + agreement":"no — needs 12 months joint ownership and a written agreement"):"yes (cash-out pricing)"],["New loan",LX.m(R.loan)],["LTV",LX.pc(R.ltv,2)+(o.maxL?" vs max "+o.maxL+"%":" (⚑ set max)")],["Rate",o.rate?LX.pc(o.rate,3):"⚑ enter"],["APR (estimate)",LX.pc(o.apr,3)],["P&I",o.rate?LX.m(o.pi):"—"]]}));
  return`<div class="adv-kpis">${advK(LX.m(R.eq),"total equity","navy")}${advK(LX.m(R.buy),"buyout to departing owner")}${advK(LX.m(R.loan),"new loan")}${advK(LX.pc(R.ltv,1),"LTV",R.ltv>80?"bad":"good")}${advK(isFinite(R.dti)?LX.pc(R.dti,1):"—","DTI on sole income")}</div>
  ${axDonut([{l:"Existing loan",v:R.b1,c:AX.C[3]},{l:"Buyout",v:R.buy,c:AX.C[1]},{l:"Costs",v:R.cc,c:"var(--warn)"},{l:"Equity kept",v:Math.max(0,R.v-R.loan),c:"var(--good)"}],{center:"value",aria:"Value split after the buyout"})}
  ${axCols(cols,R.lcor?0:1)}
  <div class="adv-warn">Fannie Mae treats a co-owner buyout as a limited cash-out refinance only when the home was jointly owned ≥12 months and all parties signed a written agreement — otherwise it is a cash-out (more LLPA, lower max LTV ⚑). Support paid counts as a debt; support received may count as income once documented. The settlement, title transfer and tax effects (transfer between spouses, basis) are legal/tax questions — consult the client's attorney and CPA. Educational, not legal or tax advice.</div>
  <p class="sm">${LX.ill}</p>${l3Src(["fmLCOR","refiLtv"])}`},
 b:()=>L3.after("buyout"),txt:s=>{const R=ADV.buyout(s);return`Equity buyout: equity ${LX.m(R.eq)}, buyout ${LX.m(R.buy)}, new loan ${LX.m(R.loan)} (LTV ${LX.pc(R.ltv,1)}). Limited cash-out eligible: ${R.lcor?"yes":"no"}.\nConsult attorney/CPA. Rates illustrative, not a quote.`}});

/* ======================= 7) Escrow-Waiver Cost ======================= */
ADV.escwaive=s=>{const loan=LX.p(s.loan),tax=LX.p(s.tax),ins=LX.p(s.ins),ann=tax+ins,fee=LX.p(s.fee),r=LX.p(s.yld)/100,cm=LX.p(s.cush,2),Y=Math.max(1,Math.min(30,Math.round(LX.p(s.yrs,7)||7)));
 const cost=loan*fee/100;const cushion=ann/12*cm;const yearly=r*(ann/2+cushion);const be=yearly>0?cost/yearly:Infinity;
 const blocked=[];if(s.hpml)blocked.push("Higher-priced mortgage loan: escrow required for at least 5 years after consummation.");if(s.bpmi)blocked.push("Borrower-paid MI: the MI premium escrow cannot be waived (taxes/insurance may be).");if(s.finTax)blocked.push("Refinance financing the property taxes: escrow required.");
 const C=[],B=[];for(let y=0;y<=Y;y++){C.push(cost);B.push(yearly*y)}return{loan,ann,cost,cushion,yearly,be,blocked,C,B,Y,mo:ann/12}};
ADV_T.push({id:"escwaive",g:"Closing & Funds",n:"Escrow-Waiver Cost",kw:"escrow waiver impound waiver waive escrow cost taxes insurance pay myself hpml escrow required",
 d:()=>({loan:520000,tax:7800,ins:2400,fee:"",yld:4,cush:2,yrs:7,hpml:false,bpmi:false,finTax:false}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Escrow</div>${advF("loan","Loan amount $",s.loan)}${advF("tax","Property taxes $/yr",s.tax)}${advF("ins","Homeowners insurance $/yr",s.ins)}${lxPH("fee","Waiver price adjustment % of loan",s.fee)}${advF("cush","Cushion months held",s.cush)}${advF("yld","Savings yield % (borrower's account)",s.yld)}${axR("yrs","Compare over (yrs)",s.yrs,1,30,1)}
 <div class="adv-sec">Rules</div>${advF("hpml","Higher-priced mortgage loan (HPML)",s.hpml,{chk:true})}${advF("bpmi","Borrower-paid MI",s.bpmi,{chk:true})}${advF("finTax","Refi financing property taxes",s.finTax,{chk:true})}</div>`,
 o:s=>{const R=ADV.escwaive(s);return`<div class="adv-kpis">${advK(R.cost?LX.m(R.cost):"⚑ enter fee","waiver cost (one time)","navy")}${advK(LX.m(R.mo),"to set aside each month")}${advK(LX.m(R.yearly),"interest the borrower keeps / yr")}${advK(isFinite(R.be)?R.be.toFixed(1)+" yrs":"—","break-even",isFinite(R.be)&&R.be<=R.Y?"good":"bad")}</div>
  ${R.blocked.length?`<div class="adv-alert"><b>Waiver not available:</b><ul style="margin:4px 0 0 18px">${R.blocked.map(b=>`<li>${esc(b)}</li>`).join("")}</ul></div>`:""}
  ${axChart({labels:R.C.map((_,i)=>"yr "+i),series:[{name:"Waiver cost",vals:R.C,color:"var(--bad)",dash:true},{name:"Interest kept on the float + cushion",vals:R.B,color:"var(--good)",area:true}],aria:"Escrow waiver cost vs interest kept"})}
  <div class="adv-warn">Without escrow the borrower pays taxes and insurance in lump sums (California: property-tax installments Nov 1 and Feb 1). A missed insurance payment can trigger force-placed coverage and the lender can re-impose escrow. Fannie Mae requires the lender's waiver policy to look at the borrower's ability to handle lump sums, not LTV alone.</div>
  ${l3Src(["fmEscW","hpmlEsc","escFee","escrowAgg","caInst"])}`},
 b:()=>L3.after("escwaive"),txt:s=>{const R=ADV.escwaive(s);return`Escrow waiver: cost ${LX.m(R.cost)}; set aside ${LX.m(R.mo)}/mo; break-even ${isFinite(R.be)?R.be.toFixed(1)+" yrs":"—"}.${R.blocked.length?" Not available: "+R.blocked.join(" "):""}\nVerify with the lender.`}});
(function(){const add=(g,after)=>{if(ADV_GROUPS.includes(g))return;const i=ADV_GROUPS.indexOf(after);ADV_GROUPS.splice(i>=0?i+1:ADV_GROUPS.length,0,g)};add("Closing & Funds","Rate & Lock")})();
