/* app107: Loan Advisor — Refi & Equity Tests and Rate & Lock tools (extends app98 / app103–105; same ADV_T tab contract).
   Tabs: 1st + 2nd blended rate (HELOC vs fixed second vs cash-out), Lock vs Float & extension cost, ARM cap structures side by side
   (5/6 2/1/5 vs 7/6 and 10/6 5/1/5), PMI / MIP removal planner, VA IRRRL test (NTB, 36-month recoupment, seasoning), FHA streamline
   NTB test, assumable VA/FHA loan + gap second vs a new loan. app108.js adds the qualifying tools; app109.js adds the one-page client
   summary, Coverage/Index rows, search (global "/" and ⌘K) and AI tools.
   Every program rule shows its source with a status: "checked" (web-checked 2026-12-20 against the agency page or several consistent
   industry summaries of it), or "placeholder" (an editable input we could not verify — set it from the current guide, rate sheet or AE).
   All of it: verify against the current guide/AE before quoting. Rates are illustrative, not a quote; APR shown is an estimate.
   Loan officer compensation is never shown or used to rank options (12 CFR 1026.36(e)). Nothing here fetches from the network. */
(function(){if(document.getElementById("lx_css"))return;const s=document.createElement("style");s.id="lx_css";s.textContent=`
.lx-src{margin-top:10px;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--panel);font-size:12px}
.lx-src summary{cursor:pointer;font-weight:650;color:var(--adv-navy)}.lx-src ul{margin:6px 0 2px;padding-left:18px}.lx-src li{margin:2px 0;overflow-wrap:anywhere}
.lx-st{display:inline-block;font-size:10.5px;padding:0 6px;border-radius:99px;border:1px solid var(--line);margin-left:4px;white-space:nowrap}
.lx-st.v{border-color:var(--good);color:var(--good)}.lx-st.p{border-color:var(--warn);color:var(--warn);font-weight:700}
.lx-ph{outline:2px dashed var(--warn);outline-offset:1px;border-radius:6px}
.lx-tl{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.lx-tl>div{flex:1 1 150px;min-width:0;border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--panel)}
.lx-tl>div.ok{border-color:var(--good)}.lx-tl>div.no{border-color:var(--bad)}.lx-tl b{display:block;font-size:15px}.lx-tl span{font-size:11.5px;color:var(--mut)}
.lx-pass{font-weight:700;color:var(--good)}.lx-fail{font-weight:700;color:var(--bad)}
.lx-ill{display:inline-block;font-size:11px;border:1px dashed var(--mut);border-radius:6px;padding:1px 6px;color:var(--mut);margin:2px 0}
@media(max-width:600px){.lx-tl>div{flex-basis:130px}}
`;document.head.appendChild(s)})();

/* ---------- shared helpers ---------- */
const LX={
 n(v,d=0){v=typeof v==="string"?v.replace(/[$,%\s]/g,""):v;if(v===""||v==null)return d;v=+v;return isFinite(v)?v:d},
 p(v,d=0){return Math.max(0,LX.n(v,d))},
 m(x){return x!=null&&isFinite(x)?money(x):"—"},
 m2(x){return x!=null&&isFinite(x)?money2(x):"—"},
 pc(x,d=2){return x!=null&&isFinite(x)?(+x).toFixed(d)+"%":"—"},
 mo(x){return x!=null&&isFinite(x)&&x>=0?(Math.ceil(x-1e-9))+" mo":"never"},
 /* APR estimate (Reg Z-style): amount financed = loan − prepaid finance charges; level payments */
 apr(loan,rate,n,fc){loan=+loan;n=Math.round(+n);if(!(loan>0)||!(n>0))return NaN;const af=loan-Math.max(0,+fc||0);if(!(af>0))return NaN;const pay=ADV.pmt(loan,+rate||0,n);if(!(pay>0))return NaN;const r=ADV.apr(af,new Array(n).fill(pay));return isFinite(r)?r:NaN},
 d(s){if(!s)return null;const t=new Date(String(s)+(String(s).length<=10?"T12:00:00":""));return isNaN(t)?null:t},
 addD(d,k){const t=new Date(d);t.setDate(t.getDate()+k);return t},
 addM(d,k){const t=new Date(d);const day=t.getDate();t.setDate(1);t.setMonth(t.getMonth()+k);const last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(day,last));return t},
 ds(d){return d&&!isNaN(d)?d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):"—"},
 iso(d){return d&&!isNaN(d)?d.toISOString().slice(0,10):""},
 ill:'<span class="lx-ill">Rates illustrative, not a quote · APR is an estimate</span>',
 pill(ok,yes="PASS",no="FAIL"){return ok==null?'<span class="ax-pill mid">check</span>':ok?`<span class="ax-pill ok">${yes}</span>`:`<span class="ax-pill no">${no}</span>`}
};
/* rule sources: [label, citation, status] — status "v" = checked 2026-12-20, "p" = editable placeholder (not verified) */
const LX_SRC={
 va3709:["VA IRRRL: fees and incurred costs recouped through lower payments within 36 months; seasoning = later of 210 days after the first payment due date or 6 consecutive monthly payments; NTB = fixed→fixed rate ≥0.50 pt lower, fixed→ARM ≥2.00 pts lower","38 U.S.C. §3709 (uscode.house.gov); 38 CFR 36.4307; VA Circular 26-19-22; VA Pamphlet 26-7 Ch. 6","v"],
 vaPts:["VA IRRRL: no more than 2 discount points may be financed in the loan amount","38 CFR 36.4307(a)(4)(i) as summarized in the 2022/2024 VA IRRRL rulemaking (Federal Register 2022-23387, 2024-04884)","v"],
 vaFF:["VA funding fee: IRRRL 0.5%; purchase first use 2.15% (<5% down) · 1.5% (5–<10%) · 1.25% (≥10%); subsequent use 3.3% (<5% down); cash-out 2.15% / 3.3%; exempt with VA disability compensation","38 U.S.C. §3729 fee table (VA.gov funding fee page; consistent lender summaries 2026)","v"],
 vaRecoupDef:["IRRRL 36-month recoupment (guaranty test) = all fees, expenses and closing costs, financed or paid outside closing, ÷ the reduction in monthly P&I; the VA funding fee, escrow and prepaid items (insurance, taxes, special assessments, HOA) are excluded; measured from loan closing. If the new P&I is the same or higher, no fees other than taxes, escrow and the funding fee may be charged. The borrower comparison statement shows a second recoupment that includes taxes, escrow and the funding fee (less lender credits) with P&I on the total loan","VA Circular 26-19-22 ¶3.a(3)–(4) and comparison-statement exhibit (benefits.va.gov); 38 CFR 36.4307(a)(8)","v"],
 vaSeason:["IRRRL seasoning: the first payment due date of the loan being refinanced is at least 210 days before closing AND 6 consecutive monthly payments have been made","VA Circular 26-19-22 ¶3.a(1); 38 U.S.C. §3709(c)","v"],
 vaArmFix:["VA IRRRL ARM→fixed: NTB generally met without a set rate reduction","Industry summary of 38 U.S.C. §3709 — confirm in Pamphlet 26-7 Ch. 6","p"],
 fhaNTB:["FHA streamline NTB: fixed→fixed requires a lower combined rate (note rate + annual MIP) by at least 0.5 percentage point (when not using a term reduction)","HUD Handbook 4000.1 II.A.8.d.vi — figure from lender/FDIC summaries; editable","p"],
 fhaTerm:["FHA streamline term-reduction benefit needs a term at least 3 years shorter (plus payment test)","Lender bulletin summarizing 4000.1 (Homebridge 22-04) — editable","p"],
 fhaStreamHUD:["FHA streamline refinance: the mortgage must already be FHA-insured and current, the refinance must give a net tangible benefit, cash back is limited to $500, and closing costs may not be included in the new mortgage amount (they may be paid in cash or covered by premium pricing/lender or seller credits)","HUD.gov 'Streamline Your FHA Mortgage' page; HUD Handbook 4000.1 II.A.8.d","v"],
 fhaSeason:["FHA streamline seasoning: ≥210 days since closing of the mortgage being refinanced, ≥6 payments made, ≥6 full months since its first payment due date","HUD 4000.1 II.A.8.d (FDIC Affordable Mortgage Lending Guide; HUD HOC reference)","v"],
 fhaMIP:["FHA annual MIP: 0.55% (most 30-yr loans ≤ $726,200, LTV >95%), 0.50% at ≤95%; UFMIP 1.75%; MIP lasts 11 years if original LTV ≤90%, otherwise the loan term (case numbers on/after 6/3/2013); no early cancellation by prepayment","HUD ML 2023-05; ML 2013-04; HB 4000.1 II.A.4","v"],
 hpa:["Conventional borrower-paid PMI: borrower may request cancellation when the balance is scheduled to reach 80% of original value (current, good payment history, no value decline/subordinate liens); automatic termination at 78% on the initial schedule; final termination the month after the amortization midpoint","Homeowners Protection Act, 12 U.S.C. §§4901–4910; CFPB PMI guidance; FDIC Compliance Manual V-5","v"],
 fnmaCV:["Fannie Mae current-value MI termination (borrower-initiated): 75% LTV when seasoned 2–5 years","Servicing Guide B-8.1-04 (MI insurer cancellation matrix summary); LL-2026-07 (9/16/2026) now lets servicers solicit eligible borrowers","v"],
 fnmaCV5:["Fannie Mae current-value MI termination when seasoned more than 5 years (80% LTV as understood)","Servicing Guide B-8.1-04 — not confirmed in this session; editable","p"],
 miRate:["Conventional MI premium rate","MI company rate card / lender pricing — editable","p"],
 ipcF:["Conventional IPCs (Fannie Mae): principal/second home CLTV >90% → 3%, 75.01–90% → 6%, ≤75% → 9%; investment → 2%; measured against the lesser of sales price or appraised value; contributions may not exceed the borrower's actual closing costs; excess becomes a sales concession deducted from price","Fannie Mae Selling Guide B3-4.1-02","v"],
 ipcFre:["Freddie Mac IPC limits (same tiers as understood)","Freddie Mac Guide 5501.5 — not confirmed in this session","p"],
 ipcFHA:["FHA interested-party contributions up to 6% of the sales price toward eligible costs; cannot fund the minimum required investment","HUD Handbook 4000.1 (Interested Party Contributions)","v"],
 ipcVA:["VA seller concessions capped at 4% of the reasonable value; normal closing costs are not counted toward the 4%","VA Pamphlet 26-7 Ch. 8 (VA seller-concession guidance; lender summaries 2026)","v"],
 ipcUSDA:["USDA seller / interested-party contributions up to 6% of the sales price; credits cannot exceed actual allowable costs","HB-1-3555 — confirmed only by industry summaries; editable","p"],
 armCaps:["Standard SOFR ARM caps: 5/6 ARM 2/1/5; 7/6 and 10/6 ARMs 5/1/5 (initial/periodic/lifetime); rate adjusts every 6 months; index = 30-day average SOFR","Freddie Mac SOFR ARM fact sheet & eligible-product table; Fannie Mae B2-1.4-02 / Standard ARM Plan Matrix","v"],
 armQual:["ARM qualifying rate (initial fixed period ≤5 years): greater of note rate + 2% or the fully indexed rate","Fannie Mae B2-1.4-02 / B3-6-04 as summarized — verify","v"],
 armFI:["Fully indexed rate = index + margin, rounded to the nearest 0.125% (equidistant values round down); index value taken from within the 90 days before the note date","Fannie Mae Selling Guide B2-1.4-02","v"],
 armMargin:["ARM margin, rounding and floor","Lender rate sheet / note — editable (floor = margin assumed)","p"],
 lockX:["Lock-extension and relock pricing (bps per day, worst-case relock policy)","Lender rate-lock policy — editable","p"],
 lockSens:["Price change per 0.125% of rate","Lender rate sheet — editable","p"],
 fhaAssume:["FHA assumption: servicer fee cap $1,800 (raised from $900 in 2024); release of liability via HUD-92210.1","HUD announcement May 2024 (Inman / American Banker coverage); HUD 4000.1 assumption section","v"],
 vaAssume:["VA assumption: processing fee ≤ $300 (lenders with automatic authority) / $250 otherwise, plus locality variance; funding fee 0.5% charged to the assumer unless exempt","VA Circular 26-24-5; 38 U.S.C. §3729 (assumption rate from VA table)","v"],
 vaEnt:["Seller's VA entitlement stays tied to the loan unless a qualified veteran assumer substitutes entitlement","38 U.S.C. §3713/§3714; Pamphlet 26-7 Ch. 5 — confirm with the servicer","p"],
 gap2:["Whether the servicer/investor allows a second lien behind the assumed loan, and its terms","Servicer and second-lien lender — editable","p"],
 cltv2:["Maximum CLTV for a HELOC / fixed second","Lender guidelines — editable","p"],
 helocApr:["HELOC rate is variable (index + margin); open-end APR excludes most fees","Lender disclosure — compare rates and fees separately","p"]
};
function lxSources(keys,extra=""){const L=keys.map(k=>LX_SRC[k]).filter(Boolean);return`<details class="lx-src" open><summary>Sources &amp; rule check (${L.length})</summary><ul>${L.map(([t,c,s,dt])=>`<li>${esc(t)} — <i>${esc(c)}</i><span class="lx-st ${s}">${s==="v"?"checked "+(dt||"2026-12-20"):"⚑ placeholder — set from guide/AE"}</span></li>`).join("")}</ul><div class="sm mut">${extra?esc(extra)+" ":""}Verify against the current guide/AE before quoting. Rates are illustrative, not a quote. No compensation is shown or used to rank options.</div></details>`}
/* flagged editable placeholder input */
const lxPH=(k,label,v,o={})=>advF(k,"⚑ "+label,v,o).replace('<label class="adv-f"','<label class="adv-f lx-ph" title="Editable placeholder — not verified; set it from the current guide, rate sheet or AE"');
/* groups */
(function(){const add=(g,after)=>{if(ADV_GROUPS.includes(g))return;const i=ADV_GROUPS.indexOf(after);ADV_GROUPS.splice(i>=0?i+1:ADV_GROUPS.length,0,g)};add("Programs & Qualifying","CMA Lab");add("Refi & Equity Tests","Programs & Qualifying");add("Rate & Lock","Refi & Equity Tests")})();
const lxR30=()=>{const m=ADV.mkt();return+(+m.mnd30||+m.pmms30||6.5).toFixed(3)};
const lxVA=()=>{const m=ADV.mkt();return+(+m.vapar30||lxR30()-0.375).toFixed(3)};

/* ===== 1st + 2nd: blended rate — keep the first + HELOC vs keep the first + fixed second vs cash-out refinance ===== */
ADV.blend=(b1,r1,b2,r2)=>{b1=LX.p(b1);b2=LX.p(b2);return b1+b2>0?(b1*LX.n(r1)+b2*LX.n(r2))/(b1+b2):NaN};
ADV.blend3=s=>{const v=LX.p(s.value),b1=LX.p(s.bal1),r1=LX.n(s.rate1),rem=Math.max(1,Math.round(LX.p(s.rem1,300))),cash=LX.p(s.cash),H=Math.max(1,Math.min(30,Math.round(LX.p(s.horizon,10)))),HM=H*12;
 const first=ADV.pmt(b1,r1,rem),R1=ADV.sched(b1,r1,rem);
 /* HELOC: interest-only draw period then amortizing repayment */
 const hr=LX.n(s.hRate),hd=Math.round(LX.p(s.hDraw,10)*12),hp=Math.max(1,Math.round(LX.p(s.hRepay,20)*12)),hc=LX.p(s.hCost);
 const hIO=cash*hr/1200,hAm=ADV.pmt(cash,hr,hp);const hPay=m=>m<=hd?hIO:hAm;
 /* fixed second (closed-end home-equity loan) */
 const sr=LX.n(s.sRate),sn=Math.max(1,Math.round(LX.p(s.sTerm,15)*12)),sc=LX.p(s.sCost),sPay=ADV.pmt(cash,sr,sn),RS=ADV.sched(cash,sr,sn);
 /* cash-out refi (costs financed) */
 const cr=LX.n(s.coRate),cn=Math.max(1,Math.round(LX.p(s.coTerm,30)*12)),cc=(b1+cash)*LX.p(s.coCostPct)/100,coAmt=b1+cash+cc,coPay=ADV.pmt(coAmt,cr,cn),RC=ADV.sched(coAmt,cr,cn);
 const cum={h:[hc],s:[sc],c:[0]};let ih=hc,is=sc,ic=0,hb=cash;const iF=k=>(R1[k]||{int:0}).int;
 for(let k=0;k<HM;k++){const m=k+1;/* first-mortgage interest counts for the keep-the-first options */
  const hi=hb*hr/1200;if(m>hd&&hb>0){const pr=Math.min(hb,hAm-hi);hb-=pr}ih+=hi+iF(k);is+=(RS[k]||{int:0}).int+iF(k);ic+=(RC[k]||{int:0}).int;cum.h.push(ih);cum.s.push(is);cum.c.push(ic)}
 const bal1H=ADV.balAt(b1,R1,HM);const out=[
  {l:"Keep first + HELOC",pay:first+hPay(1),pay2:first+hPay(hd+1),blended:ADV.blend(b1,r1,cash,hr),cost:ih,owed:bal1H+Math.max(0,hb),cltv:v?(b1+cash)/v*100:NaN,apr:NaN,note:`HELOC ${LX.pc(hr,3)} variable · interest-only ${Math.round(hd/12)} yrs`},
  {l:"Keep first + fixed second",pay:first+sPay,pay2:first+sPay,blended:ADV.blend(b1,r1,cash,sr),cost:is,owed:bal1H+ADV.balAt(cash,RS,HM),cltv:v?(b1+cash)/v*100:NaN,apr:LX.apr(cash,sr,sn,sc),note:`second ${LX.pc(sr,3)} fixed ${Math.round(sn/12)} yrs`},
  {l:"Cash-out refinance",pay:coPay,pay2:coPay,blended:cr,cost:ic+cc,owed:ADV.balAt(coAmt,RC,HM),cltv:v?coAmt/v*100:NaN,apr:LX.apr(coAmt,cr,cn,cc),note:`${LX.m(coAmt)} new first at ${LX.pc(cr,3)}`}];
 /* cash-out cumulative includes its financed costs from day one */
 cum.c=cum.c.map(x=>x+cc);out.forEach(o=>o.total=o.cost+o.owed);const best=out.reduce((b,o,i)=>o.total<out[b].total?i:b,0);
 return{first,out,cum,H,best,hd}};
ADV_T.push({id:"blend3",g:"Refi & Equity Tests",n:"1st + 2nd: Blended Rate",kw:"blended rate heloc vs cash out vs second mortgage home equity loan heloan keep low rate first",d:()=>({value:900000,bal1:420000,rate1:3.25,rem1:300,cash:100000,hRate:8.25,hDraw:10,hRepay:20,hCost:500,sRate:8.75,sTerm:20,sCost:1500,coRate:lxR30(),coTerm:30,coCostPct:1.5,horizon:10,cltvMax:"",showAll:true}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Today</div>${advF("value","Home value",s.value)}${advF("bal1","First mortgage balance",s.bal1)}${advF("rate1","First mortgage rate %",s.rate1)}${advF("rem1","Months remaining",s.rem1)}${advF("cash","Cash needed",s.cash)}${axR("horizon","Compare over (yrs)",s.horizon,1,30,1)}
 <div class="adv-sec">HELOC (variable)</div>${advF("hRate","HELOC rate % (lender quote)",s.hRate)}${advF("hDraw","Interest-only draw (yrs)",s.hDraw)}${advF("hRepay","Repayment (yrs)",s.hRepay)}${advF("hCost","HELOC costs $",s.hCost)}
 <div class="adv-sec">Fixed second (home-equity loan)</div>${advF("sRate","Fixed second rate %",s.sRate)}${advF("sTerm","Term (yrs)",s.sTerm)}${advF("sCost","Costs $",s.sCost)}
 <div class="adv-sec">Cash-out refinance</div>${advF("coRate","Rate %",s.coRate)}${advF("coTerm","Term (yrs)",s.coTerm)}${advF("coCostPct","Closing costs % (financed)",s.coCostPct)}${lxPH("cltvMax","Max CLTV % for the second (lender)",s.cltvMax,{ph:"e.g. from the lender matrix"})}</div>`,
 o:s=>{const R=ADV.blend3(s);const cm=LX.n(s.cltvMax,NaN);
  return`<div class="adv-kpis">${advK(LX.pc(R.out[0].blended),"blended rate · first + HELOC","navy")}${advK(LX.pc(R.out[1].blended),"blended rate · first + fixed second")}${advK(LX.pc(LX.n(s.coRate)),"cash-out rate (whole balance)")}${advK(LX.pc(R.out[0].cltv,1),"CLTV with the new money")}</div>
  <p class="sm">Blended rate = (first balance × first rate + second balance × second rate) ÷ total balance. When the blended rate stays below the cash-out rate, keeping the low-rate first usually costs less — check the horizon chart.</p>
  ${axHBars(R.out.map((o,i)=>({l:o.l,v:o.blended,c:AX.C[i]})),{fmt:v=>LX.pc(v)})}
  ${axCols(R.out.map(o=>({h:o.l,rows:[["Monthly payment (now)",LX.m(o.pay)],["Monthly payment (later)",LX.m(o.pay2)],["Blended rate",LX.pc(o.blended)],["APR (estimate)",isFinite(o.apr)?LX.pc(o.apr):"variable — see note"],[`Interest + costs, ${R.H} yrs`,LX.m(o.cost)],[`Owed after ${R.H} yrs`,LX.m(o.owed)],["CLTV",LX.pc(o.cltv,1)+(isFinite(cm)&&o.l!=="Cash-out refinance"&&o.cltv>cm?" ⚠ over the entered max":"")]]})),R.best)}
  <h4 style="margin:10px 0 4px">Cumulative interest + costs</h4>${axChart({labels:R.cum.h.map((_,i)=>"yr "+ +(i/12).toFixed(1)),series:[{name:R.out[0].l,vals:R.cum.h,color:AX.C[0]},{name:R.out[1].l,vals:R.cum.s,color:AX.C[1]},{name:R.out[2].l,vals:R.cum.c,color:AX.C[2],dash:true}],aria:"Cumulative interest and costs by month for three options"})}
  <p class="sm">"Best on this measure" = lowest interest + costs + balance still owed after ${R.H} years. It is not a recommendation; liquidity, payment comfort and rate risk matter too. ${LX.ill}</p>
  ${lxSources(["cltv2","helocApr"],"The HELOC payment jumps when the draw period ends ("+LX.m(R.out[0].pay2)+"/mo) and its rate floats.")}`},
 b:()=>axAfter("blend3"),txt:s=>{const R=ADV.blend3(s);return`1st + 2nd blended rate — ${LX.m(LX.p(s.cash))} needed\n`+R.out.map(o=>`${o.l}: blended ${LX.pc(o.blended)}, ${LX.m(o.pay)}/mo, interest+costs ${LX.m(o.cost)} over ${R.H} yrs, owed ${LX.m(o.owed)}`).join("\n")+"\nRates illustrative, not a quote."}});

/* ===== Lock vs Float · lock-extension cost ===== */
ADV.lockfloat=s=>{const L=LX.p(s.loan),r=LX.n(s.rate),sens=LX.p(s.sens,0.375),cost=L/100;/* $ per point */
 const pu=Math.min(100,LX.p(s.pUp)),pd=Math.min(100-pu,LX.p(s.pDown)),pf=Math.max(0,100-pu-pd);const up=LX.p(s.mvUp),dn=LX.p(s.mvDown);
 /* a rate move of x bps changes price by sens points per 12.5 bps; floating keeps the rate and absorbs the price change (positive = costs the borrower) */
 const pts=x=>x/12.5*sens;const cUp=pts(up)*cost,cDn=-pts(dn)*cost;const ev=(pu*cUp+pd*cDn)/100;
 const n=(LX.p(s.term,30)||30)*12,pay=ADV.pmt(L,r,n),payUp=ADV.pmt(L,r+up/100,n),payDn=ADV.pmt(L,Math.max(0,r-dn/100),n);
 const days=Math.round(LX.p(s.days)),bpd=LX.p(s.bpd),extCost=L*bpd*days/10000;const relockW=pts(LX.p(s.relockMv))*cost+L*LX.p(s.relockFee)/10000;
 const curve=[...Array(Math.max(1,Math.min(90,days+15))+1).keys()].map(d=>L*bpd*d/10000);
 const apr=LX.apr(L,r,n,cost*LX.n(s.points));
 return{pu,pd,pf,cUp,cDn,ev,pay,payUp,payDn,extCost,relockW,curve,days,apr,perPt:cost,breakEvenDays:bpd>0?relockW/(L*bpd/10000):Infinity}};
ADV_T.push({id:"lockfloat",g:"Rate & Lock",n:"Lock vs Float · Extension Cost",kw:"lock float rate lock extension relock expire closing delay pricing worst case",d:()=>({loan:600000,rate:lxR30(),term:30,points:0,sens:"",pUp:40,mvUp:25,pDown:30,mvDown:15,days:7,bpd:"",relockMv:25,relockFee:""}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Locked (or available) terms</div>${advF("loan","Loan amount",s.loan)}${advF("rate","Rate % (illustrative)",s.rate)}${advF("term","Term (yrs)",s.term)}${advF("points","Points (− = credit)",s.points)}${lxPH("sens","Points per 0.125% of rate",s.sens,{ph:"from the rate sheet"})}
 <div class="adv-sec">If the client floats — your scenario, not a forecast</div>${axR("pUp","Chance rates rise %",s.pUp,0,100,5)}${advF("mvUp","…by (bps)",s.mvUp)}${axR("pDown","Chance rates fall %",s.pDown,0,100,5)}${advF("mvDown","…by (bps)",s.mvDown)}
 <div class="adv-sec">Lock extension vs relock</div>${advF("days","Days past expiration needed",s.days)}${lxPH("bpd","Extension cost (bps per day)",s.bpd,{ph:"lender policy"})}${advF("relockMv","Market move to price a relock (bps)",s.relockMv)}${lxPH("relockFee","Relock fee / worst-case adder (bps)",s.relockFee,{ph:"lender policy"})}</div>`,
 o:s=>{const R=ADV.lockfloat(s);const need=s.sens===""||s.bpd==="";
  return`${need?`<div class="adv-warn">Enter the two ⚑ lender figures (price per 0.125% and extension bps/day) from the current rate sheet and lock policy. Until then the tool uses 0.375 pts per 0.125% and 0 bps/day so nothing below is a real price.</div>`:""}
  <div class="adv-kpis">${advK(LX.m(R.ev),"expected cost of floating (+ = costs the client)",R.ev>0?"bad":"good")}${advK(LX.m(R.cUp),"if rates rise "+LX.p(s.mvUp)+" bps")}${advK(LX.m(R.cDn),"if rates fall "+LX.p(s.mvDown)+" bps")}${advK(LX.m(R.extCost),"extension for "+R.days+" days")}${advK(LX.m(R.relockW),"relock at the entered move")}</div>
  ${axHBars([{l:`Rates rise (${R.pu}%)`,v:R.cUp,c:"var(--bad)"},{l:`Unchanged (${R.pf}%)`,v:0,c:"var(--mut)"},{l:`Rates fall (${R.pd}%)`,v:R.cDn,c:"var(--good)"},{l:"Expected value",v:R.ev,c:"var(--adv-navy)"}],{fmt:v=>LX.m(v)})}
  <p class="sm">Same outcome as a payment: locked ${LX.m(R.pay)}/mo · +${LX.p(s.mvUp)} bps ${LX.m(R.payUp)}/mo · −${LX.p(s.mvDown)} bps ${LX.m(R.payDn)}/mo. APR at the locked terms ≈ ${LX.pc(R.apr,3)}. ${LX.ill}</p>
  <h4 style="margin:10px 0 4px">Extension cost by day vs a relock</h4>${axChart({labels:R.curve.map((_,i)=>"d"+i),series:[{name:"Extension cost",vals:R.curve,color:AX.C[0]}],hlines:[{v:R.relockW,label:"relock ≈ "+LX.m(R.relockW)}],aria:"Extension cost by day against the relock cost"})}
  <p class="sm">${isFinite(R.breakEvenDays)?`Extending is cheaper than relocking for about the first <b>${Math.floor(R.breakEvenDays)}</b> days at these inputs.`:"Enter an extension cost to compare."} Decide who pays an extension (borrower, seller credit, or a lender cure if the delay is the lender's) before it happens, in writing.</p>
  ${lxSources(["lockSens","lockX"],"Floating is a market bet; the probabilities are your client conversation, not a forecast.")}`},
 b:()=>axAfter("lockfloat"),txt:s=>{const R=ADV.lockfloat(s);return`Lock vs float — ${LX.m(LX.p(s.loan))}\nExpected cost of floating ${LX.m(R.ev)} (rise ${LX.m(R.cUp)}, fall ${LX.m(R.cDn)})\nExtension ${R.days} days: ${LX.m(R.extCost)}; relock ≈ ${LX.m(R.relockW)}\nRates illustrative, not a quote; lender figures from the current rate sheet.`}});

/* ===== ARM cap structures side by side ===== */
ADV.capPath=(o)=>{/* o: loan, term (months), start, margin, idx, fixM, adjM, caps [i,p,l], path: "worst"|"flat"|"best", months */
 const L=LX.p(o.loan),n=Math.max(1,Math.round(o.term||360)),st=LX.n(o.start),mg=LX.n(o.margin),ix=LX.n(o.idx,st-mg),fixM=Math.max(1,Math.round(o.fixM||60)),adj=Math.max(1,Math.round(o.adjM||6));const [ci,cp,cl]=(o.caps||[2,1,5]).map(x=>LX.p(x));
 const life=st+cl,floor=Math.max(0,mg);let rate=st,b=L,pay=ADV.pmt(L,st,n);const P=[],Rt=[];let int=0,firstAdj=true;const M=Math.min(n,o.months||n);
 for(let m=1;m<=M&&b>0.005;m++){if(m>fixM&&(m-fixM-1)%adj===0){const tgt=o.path==="worst"?Infinity:o.path==="best"?-Infinity:Math.round((ix+mg)*8)/8;const cap=firstAdj?ci:cp;firstAdj=false;
   rate=Math.min(life,Math.max(floor,Math.min(rate+cap,Math.max(rate-cap,tgt))));pay=ADV.pmt(b,rate,n-m+1)}
  const i=b*rate/1200;int+=i;b=Math.max(0,b-(pay-i));P.push(pay);Rt.push(rate)}
 return{P,Rt,int,max:Math.max(...P,0),maxM:P.indexOf(Math.max(...P,0))+1,fi:Math.round((ix+mg)*8)/8}};
ADV.armcaps=s=>{const L=LX.p(s.loan),n=(LX.p(s.term,30)||30)*12,mg=LX.n(s.margin),ix=s.idx===""?NaN:LX.n(s.idx,NaN),H=Math.max(1,Math.min(30,Math.round(LX.p(s.yrs,10))))*12;
 const parse=t=>{const x=String(t||"").split("/").map(v=>LX.p(v));return x.length===3?x:[2,1,5]};
 const ST=[{l:"5/6 ARM · 2/1/5",fixM:60,caps:[2,1,5],rate:LX.n(s.r56)},{l:"7/6 ARM · 5/1/5",fixM:84,caps:[5,1,5],rate:LX.n(s.r76)},{l:"10/6 ARM · 5/1/5",fixM:120,caps:[5,1,5],rate:LX.n(s.r106)}];
 if(s.cust&&String(s.cust).trim())ST.push({l:`Custom ${LX.p(s.custFix)}-yr · ${s.cust}`,fixM:Math.max(1,LX.p(s.custFix,5)*12),caps:parse(s.cust),rate:LX.n(s.rCust)});
 const fx=LX.n(s.fixed),fixPay=ADV.pmt(L,fx,n);let fixInt=0;{const R=ADV.sched(L,fx,n);fixInt=ADV.sum(R,H,"int")}
 const C=ST.map(x=>{const idx=isFinite(ix)?ix:x.rate-mg;const W=ADV.capPath({loan:L,term:n,start:x.rate,margin:mg,idx,fixM:x.fixM,adjM:6,caps:x.caps,path:"worst",months:H}),F=ADV.capPath({loan:L,term:n,start:x.rate,margin:mg,idx,fixM:x.fixM,adjM:6,caps:x.caps,path:"flat",months:H});
  const qual=x.fixM<=60?Math.max(x.rate+2,W.fi):null;return{...x,W,F,init:W.P[0]||0,qual,qualPay:qual!=null?ADV.pmt(L,qual,n):null,lifeMax:x.rate+x.caps[2],apr:LX.apr(L,x.rate,n,0)}});
 return{C,fixPay,fixInt,H,n};};
ADV_T.push({id:"armcaps",g:"Rate & Lock",n:"ARM Cap Structures",kw:"arm reset caps 2/1/5 5/1/5 5/6 7/6 10/6 sofr worst case adjustment payment shock fully indexed",d:()=>{const r=lxR30();return{loan:640000,term:30,fixed:r,r56:+(r-0.625).toFixed(3),r76:+(r-0.5).toFixed(3),r106:+(r-0.25).toFixed(3),margin:"",idx:"",yrs:10,cust:"",custFix:5,rCust:""}},
 f:s=>`<div class="adv-form">${advF("loan","Loan amount",s.loan)}${advF("term","Term (yrs)",s.term)}${advF("fixed","30-yr fixed rate % to compare",s.fixed)}${advF("r56","5/6 ARM start rate %",s.r56)}${advF("r76","7/6 ARM start rate %",s.r76)}${advF("r106","10/6 ARM start rate %",s.r106)}${lxPH("margin","Margin % (from the note / rate sheet)",s.margin,{ph:"e.g. lender margin"})}${advF("idx","30-day avg SOFR today % (blank = start − margin)",s.idx)}${axR("yrs","Show years",s.yrs,5,30,1)}
 <div class="adv-sec">Optional custom structure</div>${advF("cust","Caps a/b/c (e.g. 2/2/6)",s.cust,{t:"text"})}${advF("custFix","Fixed years",s.custFix)}${advF("rCust","Start rate %",s.rCust)}</div>`,
 o:s=>{const R=ADV.armcaps(s);const noM=s.margin==="";
  return`${noM?`<div class="adv-warn">Margin is blank (⚑) — enter it from the lender's ARM rate sheet. Shown with margin 0, so the "flat index" path is not meaningful yet; the worst-case path depends only on the caps.</div>`:""}
  ${axCols(R.C.map(c=>({h:c.l,rows:[["Start payment",LX.m(c.init)],["Worst-case max payment",LX.m(c.W.max)],["…first reached","month "+c.W.maxM],["Lifetime rate cap",LX.pc(c.lifeMax,3)],["Flat-index payment, yr "+R.H/12,LX.m(c.F.P[c.F.P.length-1])],[`Interest, ${R.H/12} yrs (worst)`,LX.m(c.W.int)],["Qualifying rate (≤5-yr fixed)",c.qual!=null?LX.pc(c.qual,3):"n/a — see guide"],["APR (estimate, start rate)",LX.pc(c.apr,3)]]})),-1)}
  <p class="sm">30-yr fixed for comparison: ${LX.m(R.fixPay)}/mo; interest over ${R.H/12} yrs ${LX.m(R.fixInt)}. ${LX.ill} ARM APR also depends on the index at closing.</p>
  <h4 style="margin:10px 0 4px">Worst-case payment ladder (index jumps, caps bind)</h4>${axChart({labels:R.C[0].W.P.map((_,i)=>"yr "+ +(i/12).toFixed(1)),series:[...R.C.map((c,i)=>({name:c.l,vals:c.W.P,color:AX.C[i%4]})),{name:"30-yr fixed",vals:R.C[0].W.P.map(()=>R.fixPay),color:"var(--mut)",dash:true}],aria:"Worst-case monthly payment by month for each ARM cap structure"})}
  <h4 style="margin:10px 0 4px">Rate steps at each adjustment (worst case)</h4>${axChart({labels:R.C[0].W.Rt.map((_,i)=>"yr "+ +(i/12).toFixed(1)),series:R.C.map((c,i)=>({name:c.l,vals:c.W.Rt,color:AX.C[i%4]})),fmt:v=>v.toFixed(2)+"%",zero:false,aria:"Worst-case note rate by month"})}
  ${lxSources(["armCaps","armQual","armFI","armMargin"],"The first adjustment uses the initial cap, later ones the periodic cap; the rate never exceeds start + lifetime cap. Fully indexed rate = index + margin, rounded to 1/8.")}`},
 b:()=>axAfter("armcaps"),txt:s=>{const R=ADV.armcaps(s);return"ARM cap structures (worst case):\n"+R.C.map(c=>`${c.l}: start ${LX.m(c.init)}, max ${LX.m(c.W.max)} (month ${c.W.maxM}), life cap ${LX.pc(c.lifeMax,3)}`).join("\n")+`\n30-yr fixed ${LX.m(R.fixPay)}. Rates illustrative, not a quote.`}});

/* ===== PMI / MIP removal planner ===== */
ADV.pmi=s=>{const prog=s.prog==="fha"?"fha":"conv",V0=LX.p(s.value),L=LX.p(s.loan),r=LX.n(s.rate),n=(LX.p(s.term,30)||30)*12,ex=LX.p(s.extra);const ltv0=V0?L/V0*100:NaN;
 const R0=ADV.sched(L,r,n),RX=ADV.sched(L,r,n,{extra:ex});const find=(R,lim)=>{const i=R.findIndex(x=>x.bal<=lim+0.005);return i<0?Infinity:i+1};
 const start=LX.d(s.start)||new Date();const ap=LX.n(s.appr)/100,cv=LX.p(s.curVal)||V0,cvAge=Math.max(0,Math.round(LX.p(s.age)));
 const valAt=m=>cv*Math.pow(1+ap,Math.max(0,m-cvAge)/12);const o={prog,ltv0,R0,RX,n,start};
 const miRate=prog==="fha"?ADV_RULES.fha.mip(L,ltv0,n):LX.p(s.miRate);o.miRate=miRate;o.miMo=L*miRate/1200;
 if(prog==="conv"){o.req80=Math.min(find(R0,0.80*V0),find(RX,0.80*V0));o.auto78=find(R0,0.78*V0);o.mid=Math.floor(n/2)+1;o.final=Math.min(o.auto78,o.mid);
  const t25=LX.p(s.cv25,75),t5=LX.p(s.cv5,80);let cvM=Infinity;for(let m=Math.max(24,1);m<=Math.min(n,480);m++){const b=(RX[m-1]||{bal:0}).bal,lim=(m<60?t25:t5)/100*valAt(m);if(b<=lim){cvM=Math.max(m,cvAge);break}}o.cv=cvM;
  o.best=Math.min(o.req80,o.auto78,o.cv);o.paths=[["Borrower request at 80% (original value)",o.req80],["Automatic at 78% (initial schedule)",o.auto78],["Current-value request (new valuation)",o.cv],["Final termination (midpoint)",o.mid]]}
 else{o.dur=ADV_RULES.fha.mipMonths(ltv0,n);o.end=o.dur>=n?Infinity:o.dur;let rf=Infinity;for(let m=1;m<=Math.min(n,480);m++){const b=(RX[m-1]||{bal:0}).bal;if(b<=0.80*valAt(m)){rf=m;break}}o.refi=rf;o.best=Math.min(o.end,o.refi);o.paths=[["FHA MIP ends by duration rule",o.end],["Refinance to conventional at ≤80% LTV (no MI)",o.refi]]}
 const paidTo=m=>isFinite(m)?o.miMo*Math.min(m,n):o.miMo*n;o.miPaidBest=paidTo(o.best);o.miPaidWorst=paidTo(prog==="conv"?o.final:o.end);o.date=m=>isFinite(m)?LX.ds(LX.addM(start,m)):"—";
 o.bal=RX.map(x=>x.bal);o.val=o.bal.map((_,i)=>valAt(i+1));return o};
ADV_T.push({id:"pmi",g:"Refi & Equity Tests",n:"PMI / MIP Removal Planner",kw:"pmi removal cancel mortgage insurance 80% 78% midpoint appraisal current value fha mip 11 years life of loan refinance out of fha",d:()=>({prog:"conv",value:500000,loan:475000,rate:lxR30(),term:30,start:new Date().toISOString().slice(0,7)+"-01",extra:0,miRate:"",curVal:"",age:0,appr:3,cv25:75,cv5:""}),
 f:s=>`<div class="adv-form">${advF("prog","Program",s.prog,{sel:[["conv","Conventional (borrower-paid PMI)"],["fha","FHA (MIP)"]]})}${advF("value","Original value (lesser of price or appraisal)",s.value)}${advF("loan","Original loan (base)",s.loan)}${advF("rate","Rate %",s.rate)}${advF("term","Term (yrs)",s.term)}${advF("start","First payment date",s.start,{t:"date"})}${advF("extra","Extra principal $/mo",s.extra)}
 <div class="adv-sec">Value path (scenario, not a forecast)</div>${advF("curVal","Current value estimate (blank = original)",s.curVal)}${advF("age","Loan age today (months)",s.age)}${axR("appr","Appreciation %/yr (scenario)",s.appr,-5,8,0.5)}
 ${s.prog==="conv"?`<div class="adv-sec">Conventional inputs</div>${lxPH("miRate","PMI annual rate %",s.miRate,{ph:"MI rate card"})}${advF("cv25","Current-value LTV, seasoned 2–5 yrs %",s.cv25)}${lxPH("cv5","Current-value LTV, seasoned >5 yrs %",s.cv5,{ph:"80 as understood"})}`:""}</div>`,
 o:s=>{const P=ADV.pmi(s);const conv=P.prog==="conv";const L=LX.p(s.loan),V=LX.p(s.value);
  const marks=P.paths.filter(([,m])=>isFinite(m)&&m<=P.n).map(([l,m],i)=>({x:Math.min(P.bal.length-1,m-1),label:l.split(" ")[0]+" "+(m),color:AX.C[i%4]}));
  const yrs=Math.min(P.bal.length,Math.max(...P.paths.map(([,m])=>isFinite(m)?m:0),60)+24);const lab=[...Array(yrs).keys()].map(i=>"yr "+ +(i/12).toFixed(1));
  return`<div class="adv-kpis">${advK(LX.pc(P.ltv0,1),"original LTV","navy")}${advK(LX.m(P.miMo),"mortgage insurance now / mo"+(conv&&s.miRate===""?" (enter ⚑ rate)":""))}${advK(isFinite(P.best)?P.date(P.best):"life of loan","earliest removal path",isFinite(P.best)?"good":"bad")}${advK(LX.m(P.miPaidWorst-P.miPaidBest),"MI saved vs waiting")}</div>
  <div class="lx-tl">${P.paths.map(([l,m])=>`<div class="${isFinite(m)?"ok":"no"}"><span>${esc(l)}</span><b>${isFinite(m)?P.date(m):"not on this path"}</b><span>${isFinite(m)?"month "+m+" · "+ADV.ym(m):""}</span></div>`).join("")}</div>
  ${yrs>1?axChart({labels:lab,series:[{name:"Balance (with extra)",vals:P.bal.slice(0,yrs),color:AX.C[0]},{name:"Value path",vals:P.val.slice(0,yrs),color:AX.C[2],area:true,op:0.08}],hlines:conv?[{v:0.80*V,label:"80% of original"},{v:0.78*V,label:"78%",color:"var(--bad)"}]:[{v:0.80*V,label:"80% of original value"}],marks,aria:"Loan balance against value and removal thresholds"}):'<p class="adv-note">Enter a loan amount and value to chart the balance.</p>'}
  ${conv?`<p class="sm">Borrower-request and current-value paths need a written request, a good payment history and (for current value) a valuation the servicer orders — the earliest date is a plan, not a promise.</p>`:`<p class="sm">FHA: original LTV ${LX.pc(P.ltv0,1)} → annual MIP ${P.end===Infinity?"for the life of the loan":"for 11 years"} (paying extra principal does not end it early). The way out sooner is a refinance to conventional at ≤80% LTV — new rate, costs and qualifying apply.</p>`}
  ${lxSources(conv?["hpa","fnmaCV","fnmaCV5","miRate"]:["fhaMIP"])}`},
 b:()=>axAfter("pmi"),txt:s=>{const P=ADV.pmi(s);return`Mortgage insurance removal plan (${P.prog.toUpperCase()}), original LTV ${LX.pc(P.ltv0,1)}\n`+P.paths.map(([l,m])=>`${l}: ${isFinite(m)?P.date(m):"not on this path"}`).join("\n")+`\nMI now ${LX.m(P.miMo)}/mo. Estimate — servicer approval and valuation rules apply.`}});

/* ===== VA IRRRL test: NTB, 36-month recoupment, seasoning ===== */
ADV.irrrl=s=>{const ob=LX.p(s.oldBal),orr=LX.n(s.oldRate),orem=Math.max(1,Math.round(LX.p(s.oldRem,300))),nr=LX.n(s.newRate),nn=Math.max(1,Math.round(LX.p(s.newTerm,30)*12));
 const costs=LX.p(s.costs),pts=LX.p(s.pts),ex=!!s.exempt,ffPct=ex?0:LX.p(s.ff,0.5),fin=!!s.finance,pre=LX.p(s.prepaids),lc=LX.p(s.credits);
 const ptsAmt=ob*pts/100;const base=ob+(fin?costs+ptsAmt:0);const ff=base*ffPct/100;const loan=base+ff;
 const oldPI=ADV.pmt(ob,orr,orem),newPI=ADV.pmt(loan,nr,nn),save=oldPI-newPI;const rc=Math.max(0,costs+ptsAmt-lc);const recoup=save>0?rc/save:(rc>0?Infinity:0);
 /* comparison statement: includes taxes, escrow (prepaids) and the funding fee, less lender credits */
 const rcCmp=Math.max(0,costs+ptsAmt+ff+pre-lc),recoupCmp=save>0?rcCmp/save:Infinity;const noFeeRule=!(save>0)&&costs+ptsAmt>0;
 const drop=orr-nr;const ot=s.oldType||"fixed",nt=s.newType||"fixed";let ntbReq,ntb;
 if(ot==="fixed"&&nt==="fixed"){ntbReq=0.5;ntb=drop>=0.5-1e-9}else if(ot==="fixed"&&nt==="arm"){ntbReq=2;ntb=drop>=2-1e-9}else{ntbReq=null;ntb=null}
 const fd=LX.d(s.firstDue),made=Math.round(LX.p(s.made));let elig=null,d210=null,d6=null;if(fd){d210=LX.addD(fd,210);d6=LX.addM(fd,5);elig=d210>d6?d210:d6}
 const close=LX.d(s.close);const seasonOK=elig&&close?close>=elig&&made>=6:null;const ptsOK=!fin||pts<=2;
 const cum=[...Array(Math.max(37,Math.min(120,isFinite(recoup)?Math.ceil(recoup)+12:48))+1).keys()].map(m=>save*m);
 return{oldPI,newPI,save,loan,ff,rc,recoup,recoupOK:save>0?recoup<=36:!noFeeRule,rcCmp,recoupCmp,noFeeRule,drop,ntbReq,ntb,elig,d210,d6,seasonOK,made,ptsOK,cum,apr:LX.apr(loan,nr,nn,costs+ptsAmt+ff),term:nn}};
ADV_T.push({id:"irrrl",g:"Refi & Equity Tests",n:"VA IRRRL Test",kw:"va irrrl streamline interest rate reduction net tangible benefit recoupment 36 months seasoning 210 days six payments veteran",d:()=>{const d=new Date();d.setMonth(d.getMonth()-14);return{oldBal:385000,oldRate:7.25,oldRem:346,oldType:"fixed",newRate:lxVA(),newTerm:30,newType:"fixed",costs:4200,pts:0,finance:true,ff:0.5,exempt:false,prepaids:2400,credits:0,firstDue:d.toISOString().slice(0,7)+"-01",made:13,close:new Date(Date.now()+30*864e5).toISOString().slice(0,10)}},
 f:s=>`<div class="adv-form"><div class="adv-sec">Existing VA loan</div>${advF("oldBal","Current balance",s.oldBal)}${advF("oldRate","Current rate %",s.oldRate)}${advF("oldRem","Months remaining",s.oldRem)}${advF("oldType","Type",s.oldType,{sel:[["fixed","Fixed"],["arm","ARM"]]})}${advF("firstDue","First payment due date",s.firstDue,{t:"date"})}${advF("made","Monthly payments made",s.made)}
 <div class="adv-sec">Proposed IRRRL</div>${advF("newRate","New rate % (illustrative)",s.newRate)}${advF("newTerm","Term (yrs)",s.newTerm)}${advF("newType","Type",s.newType,{sel:[["fixed","Fixed"],["arm","ARM"]]})}${advF("close","Planned closing",s.close,{t:"date"})}${advF("costs","Fees & closing costs $",s.costs)}${advF("pts","Discount points %",s.pts)}${advF("ff","Funding fee % (IRRRL)",s.ff)}${advF("exempt","Funding-fee exempt (VA disability comp)",s.exempt,{chk:true})}${advF("finance","Finance costs & points into the loan",s.finance,{chk:true})}${advF("credits","Lender credits $",s.credits)}${advF("prepaids","Escrow & prepaids $ (excluded from the 36-mo test)",s.prepaids)}</div>`,
 o:s=>{const R=ADV.irrrl(s);const ntbTxt=R.ntbReq==null?"⚑ no set rate-reduction test for this type — confirm in Pamphlet 26-7 Ch. 6":`rate drop ${LX.pc(R.drop,3)} vs ≥ ${R.ntbReq.toFixed(2)} pt required`;
  return`<div class="lx-tl"><div class="${R.ntb===false?"no":R.ntb?"ok":""}"><span>Net tangible benefit</span><b>${LX.pill(R.ntb)}</b><span>${esc(ntbTxt)}</span></div>
  <div class="${R.recoupOK?"ok":"no"}"><span>Recoupment ≤ 36 months</span><b>${LX.pill(R.recoupOK)} ${LX.mo(R.recoup)}</b><span>${R.noFeeRule?"P&amp;I does not drop — only taxes, escrow and the funding fee may be charged":`${LX.m(R.rc)} fees & costs ÷ ${LX.m2(R.save)}/mo P&amp;I savings (funding fee, escrow, prepaids excluded)`}</span></div>
  <div class="${R.seasonOK===false?"no":R.seasonOK?"ok":""}"><span>Seasoning</span><b>${LX.pill(R.seasonOK)}</b><span>eligible on/after ${LX.ds(R.elig)} · ${R.made} payments made</span></div>
  <div class="${R.ptsOK?"ok":"no"}"><span>Points financed ≤ 2</span><b>${LX.pill(R.ptsOK)}</b><span>${LX.pc(LX.p(s.pts),3)} points</span></div></div>
  <div class="adv-kpis">${advK(LX.m(R.oldPI),"current P&I","navy")}${advK(LX.m(R.newPI),"new P&I")}${advK(LX.m2(R.save),"monthly savings",R.save>0?"good":"bad")}${advK(LX.m(R.loan),"new loan (incl. "+LX.m(R.ff)+" funding fee)")}${advK(LX.pc(R.apr,3),"APR (estimate)")}${advK(LX.mo(R.recoupCmp),"comparison-statement recoupment (incl. funding fee, escrow, prepaids)")}</div>
  <h4 style="margin:10px 0 4px">Savings vs recouped costs</h4>${axChart({labels:R.cum.map((_,i)=>"m"+i),series:[{name:"Cumulative payment savings",vals:R.cum,color:AX.C[2],area:true,op:0.1}],hlines:[{v:R.rc,label:"costs to recoup "+LX.m(R.rc)}],marks:[{x:36,label:"36 months",color:"var(--bad)"},...(isFinite(R.recoup)&&R.recoup<R.cum.length?[{x:Math.ceil(R.recoup),label:"recouped",color:"var(--good)"}]:[])],aria:"Cumulative IRRRL savings against costs with the 36-month line"})}
  <p class="sm">Seasoning date = later of ${LX.ds(R.d210)} (210 days after the first payment due date) and ${LX.ds(R.d6)} (the 6th monthly payment, if paid on time). ${LX.ill} The official worksheet is in <a href="#worksheets">Worksheets &amp; Calculators</a> and the VA Toolkit.</p>
  ${lxSources(["va3709","vaRecoupDef","vaSeason","vaPts","vaFF","vaArmFix"],"Comparison statement and NTB disclosures are required on every IRRRL.")}`},
 b:()=>axAfter("irrrl"),txt:s=>{const R=ADV.irrrl(s);return`VA IRRRL test\nP&I ${LX.m(R.oldPI)} → ${LX.m(R.newPI)} (saves ${LX.m2(R.save)}/mo)\nRecoupment ${LX.mo(R.recoup)} (limit 36) — ${R.recoupOK?"pass":"fail"}\nNTB: ${R.ntb==null?"confirm":R.ntb?"pass":"fail"} · Seasoning eligible ${LX.ds(R.elig)}\nRates illustrative, not a quote.`}});

/* ===== FHA streamline NTB ===== */
ADV.fhastream=s=>{const ob=LX.p(s.oldBal),orr=LX.n(s.oldRate),om=LX.p(s.oldMip),orem=Math.max(1,Math.round(LX.p(s.oldRem,300))),nr=LX.n(s.newRate),nm=LX.p(s.newMip,0.55),nn=Math.max(1,Math.round(LX.p(s.newTerm,30)*12));
 const up=LX.p(s.ufmip,1.75),refund=LX.p(s.refund),costs=LX.p(s.costs);const ufAmt=Math.max(0,ob*up/100-refund);const loan=ob+ufAmt;/* HUD: closing costs may not be financed on a streamline */
 const oc=orr+om,nc=nr+nm,thr=LX.p(s.thr,0.5);const oldPay=ADV.pmt(ob,orr,orem)+ob*om/1200,newPay=ADV.pmt(loan,nr,nn)+loan*nm/1200;const save=oldPay-newPay;
 const ot=s.oldType||"fixed";const rateTest=ot==="fixed"?nc<=oc-thr+1e-9:null;const termCut=(orem-nn)/12;const termTest=termCut>=LX.p(s.termYrs,3)-1e-9&&newPay<=oldPay+LX.p(s.payTol,50);
 const ntb=rateTest===null?null:(rateTest||termTest);const oc0=LX.d(s.oldClose),fd=LX.d(s.firstDue),made=Math.round(LX.p(s.made)),close=LX.d(s.close);
 const d210=oc0?LX.addD(oc0,210):null,d6=fd?LX.addM(fd,6):null;const elig=d210&&d6?(d210>d6?d210:d6):(d210||d6);const seasonOK=elig&&close?close>=elig&&made>=6:null;
 return{oc,nc,thr,rateTest,termTest,termCut,ntb,oldPay,newPay,save,loan,ufAmt,d210,d6,elig,seasonOK,made,be:save>0?costs/save:Infinity,apr:LX.apr(loan,nr,nn,costs+ufAmt)}};
ADV_T.push({id:"fhastream",g:"Refi & Equity Tests",n:"FHA Streamline Test",kw:"fha streamline refinance net tangible benefit combined rate mip seasoning 210 days ufmip refund",d:()=>{const d=new Date();d.setMonth(d.getMonth()-16);const c=new Date(d);c.setDate(c.getDate()-35);return{oldBal:330000,oldRate:7.125,oldMip:0.55,oldRem:344,oldType:"fixed",oldClose:c.toISOString().slice(0,10),firstDue:d.toISOString().slice(0,7)+"-01",made:15,newRate:+(lxR30()-0.375).toFixed(3),newMip:0.55,newTerm:30,ufmip:1.75,refund:"",costs:3500,close:new Date(Date.now()+30*864e5).toISOString().slice(0,10),thr:0.5,termYrs:3,payTol:50}},
 f:s=>`<div class="adv-form"><div class="adv-sec">Existing FHA loan</div>${advF("oldBal","Current balance",s.oldBal)}${advF("oldRate","Rate %",s.oldRate)}${advF("oldMip","Annual MIP %",s.oldMip)}${advF("oldRem","Months remaining",s.oldRem)}${advF("oldType","Type",s.oldType,{sel:[["fixed","Fixed"],["arm","ARM"]]})}${advF("oldClose","Closing date",s.oldClose,{t:"date"})}${advF("firstDue","First payment due",s.firstDue,{t:"date"})}${advF("made","Payments made",s.made)}
 <div class="adv-sec">Proposed streamline</div>${advF("newRate","New rate % (illustrative)",s.newRate)}${advF("newMip","New annual MIP %",s.newMip)}${advF("newTerm","Term (yrs)",s.newTerm)}${advF("ufmip","UFMIP %",s.ufmip)}${lxPH("refund","UFMIP refund credit $ (HUD refund schedule)",s.refund,{ph:"from FHA Connection"})}${advF("costs","Closing costs $",s.costs)}<div class="sm mut" style="flex-basis:100%">Closing costs cannot be added to a streamline loan amount (HUD) — paid in cash or by lender/seller credit.</div>${advF("close","Planned closing",s.close,{t:"date"})}
 ${lxPH("thr","Combined-rate reduction required (pts)",s.thr)}${lxPH("termYrs","Term-reduction alternative: years shorter",s.termYrs)}${lxPH("payTol","…payment may rise at most $",s.payTol)}</div>`,
 o:s=>{const R=ADV.fhastream(s);
  return`<div class="lx-tl"><div class="${R.ntb===false?"no":R.ntb?"ok":""}"><span>Net tangible benefit</span><b>${LX.pill(R.ntb)}</b><span>combined ${LX.pc(R.oc,3)} → ${LX.pc(R.nc,3)} (needs ≥ ${R.thr} pt drop${R.termTest?"; term-reduction path met":""})</span></div>
  <div class="${R.seasonOK===false?"no":R.seasonOK?"ok":""}"><span>Seasoning</span><b>${LX.pill(R.seasonOK)}</b><span>eligible on/after ${LX.ds(R.elig)} · ${R.made} payments</span></div>
  <div class="${R.save>0?"ok":"no"}"><span>Payment change (P&amp;I + MIP)</span><b>${LX.m2(-R.save)}</b><span>${R.save>0?"lower":"higher"} per month · cost recovered in ${LX.mo(R.be)}</span></div></div>
  ${axHBars([{l:"Old combined rate",v:R.oc,c:AX.C[3]},{l:"New combined rate",v:R.nc,c:AX.C[2]},{l:"Required at most",v:R.oc-R.thr,c:"var(--adv-gold)"}],{fmt:v=>LX.pc(v,3)})}
  <div class="adv-kpis">${advK(LX.m(R.oldPay),"old P&I + MIP","navy")}${advK(LX.m(R.newPay),"new P&I + MIP")}${advK(LX.m(R.loan),"new base + UFMIP ("+LX.m(R.ufAmt)+" net)")}${advK(LX.pc(R.apr,3),"APR (estimate)")}</div>
  <p class="sm">ARM→fixed and other combinations use HUD's NTB matrix — ${R.rateTest===null?"<b>this combination is not computed here; check 4000.1 II.A.8.d.vi</b>":"fixed→fixed shown"}. ${LX.ill} Official worksheet: <a href="#worksheets">Worksheets &amp; Calculators</a>.</p>
  ${lxSources(["fhaStreamHUD","fhaNTB","fhaTerm","fhaSeason","fhaMIP"])}`},
 b:()=>axAfter("fhastream"),txt:s=>{const R=ADV.fhastream(s);return`FHA streamline test\nCombined rate ${LX.pc(R.oc,3)} → ${LX.pc(R.nc,3)}: NTB ${R.ntb==null?"check matrix":R.ntb?"pass":"fail"}\nPayment ${LX.m(R.oldPay)} → ${LX.m(R.newPay)}\nSeasoning eligible ${LX.ds(R.elig)}\nRates illustrative, not a quote.`}});

/* ===== Assumable VA/FHA + gap second vs a new loan ===== */
ADV.assume=s=>{const price=LX.p(s.price),sb=LX.p(s.sBal),sr=LX.n(s.sRate),srem=Math.max(1,Math.round(LX.p(s.sRem,300))),down=LX.p(s.down),prog=s.prog==="fha"?"fha":"va";
 const gap=Math.max(0,price-sb-down);const g2r=LX.n(s.gRate),g2n=Math.max(1,Math.round(LX.p(s.gTerm,20)*12)),g2c=LX.p(s.gCost);
 const fee=prog==="fha"?Math.min(LX.p(s.aFee),1800):LX.p(s.aFee);const ff=prog==="va"&&!s.exempt?sb*LX.p(s.aFF,0.5)/100:0;
 const p1=ADV.pmt(sb,sr,srem),p2=ADV.pmt(gap,g2r,g2n);const cashA=down+fee+ff+g2c+LX.p(s.cc);
 /* new loan alternative */
 const nr=LX.n(s.nRate),nn=Math.max(1,Math.round(LX.p(s.nTerm,30)*12)),ndp=LX.p(s.nDown);const nBase=Math.max(0,price*(1-ndp/100));let nLoan=nBase,nMI=0,nf="";
 if(s.nProg==="va"){const f=ADV_RULES.va.ff(ndp,!s.nSub,!!s.exempt);nLoan=nBase*(1+f/100);nf=`VA FF ${f}% financed`}else if(s.nProg==="fha"){nLoan=nBase*(1+ADV_RULES.fha.ufmip/100);nMI=nBase*ADV_RULES.fha.mip(nBase,100-ndp,nn)/1200;nf="UFMIP 1.75% financed + MIP"}else{nMI=ndp<20?nBase*LX.p(s.nMi)/1200:0;nf=ndp<20?"PMI (⚑ rate)":"no PMI"}
 const pn=ADV.pmt(nLoan,nr,nn)+nMI,cashN=price*ndp/100+LX.p(s.cc)+LX.p(s.nCost);const H=Math.max(1,Math.min(30,Math.round(LX.p(s.hz,7))))*12;
 const RA=ADV.sched(sb,sr,srem),RG=ADV.sched(gap,g2r,g2n),RN=ADV.sched(nLoan,nr,nn);const cA=[cashA-down],cN=[cashN-price*ndp/100];let a=cA[0],b=cN[0];
 for(let k=0;k<H;k++){a+=(RA[k]||{int:0}).int+(RG[k]||{int:0}).int+(prog==="fha"?sb*LX.p(s.sMip)/1200:0);b+=(RN[k]||{int:0}).int+nMI;cA.push(a);cN.push(b)}
 const blended=ADV.blend(sb,sr,gap,g2r);const payA=p1+p2+(prog==="fha"?sb*LX.p(s.sMip)/1200:0);
 return{gap,fee,ff,p1,p2,payA,cashA,blended,nLoan,pn,cashN,nf,cA,cN,H,owedA:ADV.balAt(sb,RA,H)+ADV.balAt(gap,RG,H),owedN:ADV.balAt(nLoan,RN,H),aprN:LX.apr(nLoan,nr,nn,LX.p(s.nCost)),aprG:LX.apr(gap,g2r,g2n,g2c)}};
ADV_T.push({id:"assume",g:"Refi & Equity Tests",n:"Assumable Loan + Gap Second",kw:"assumable assumption va fha low rate assume seller loan gap financing second lien equity gap entitlement",d:()=>({prog:"va",price:650000,sBal:410000,sRate:2.75,sRem:312,sMip:"",down:40000,aFee:300,aFF:0.5,exempt:false,cc:9000,gRate:9.5,gTerm:20,gCost:2500,nProg:"va",nRate:lxVA(),nTerm:30,nDown:0,nSub:false,nMi:"",nCost:4000,hz:7}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Assumable loan</div>${advF("prog","Program",s.prog,{sel:[["va","VA"],["fha","FHA"]]})}${advF("price","Purchase price",s.price)}${advF("sBal","Assumable balance",s.sBal)}${advF("sRate","Assumable rate %",s.sRate)}${advF("sRem","Months remaining",s.sRem)}${s.prog==="fha"?advF("sMip","Existing annual MIP %",s.sMip):""}${advF("down","Buyer cash toward the equity gap $",s.down)}${advF("aFee",s.prog==="fha"?"Assumption fee $ (FHA cap $1,800)":"Processing fee $ (VA ≤ $300 + locality)",s.aFee)}${s.prog==="va"?advF("aFF","Funding fee % on assumption",s.aFF):""}${advF("exempt","Assumer funding-fee exempt",s.exempt,{chk:true})}${advF("cc","Other closing costs $",s.cc)}
 <div class="adv-sec">Gap second (if allowed)</div>${lxPH("gRate","Second rate %",s.gRate)}${advF("gTerm","Second term (yrs)",s.gTerm)}${advF("gCost","Second costs $",s.gCost)}
 <div class="adv-sec">New loan instead</div>${advF("nProg","Program",s.nProg,{sel:[["va","VA"],["fha","FHA"],["conv","Conventional"]]})}${advF("nRate","Rate % (illustrative)",s.nRate)}${advF("nTerm","Term (yrs)",s.nTerm)}${advF("nDown","Down %",s.nDown)}${s.nProg==="va"?advF("nSub","Subsequent VA use",s.nSub,{chk:true}):""}${s.nProg==="conv"?lxPH("nMi","PMI annual %",s.nMi):""}${advF("nCost","Lender/third-party costs $",s.nCost)}${axR("hz","Compare over (yrs)",s.hz,1,30,1)}</div>`,
 o:s=>{const R=ADV.assume(s);const cols=[{h:"Assume + gap second",rows:[["Monthly payment",LX.m(R.payA)],["Blended rate",LX.pc(R.blended,3)],["Equity gap financed",LX.m(R.gap)],["Second-lien APR (estimate)",LX.pc(R.aprG,3)],["Cash to close (approx.)",LX.m(R.cashA)],[`Interest + costs, ${R.H/12} yrs`,LX.m(R.cA[R.cA.length-1])],[`Owed after ${R.H/12} yrs`,LX.m(R.owedA)]]},{h:"New loan",rows:[["Monthly payment",LX.m(R.pn)],["Rate",LX.pc(LX.n(s.nRate),3)],["Loan amount",LX.m(R.nLoan)+" ("+R.nf+")"],["APR (estimate)",LX.pc(R.aprN,3)],["Cash to close (approx.)",LX.m(R.cashN)],[`Interest + costs, ${R.H/12} yrs`,LX.m(R.cN[R.cN.length-1])],[`Owed after ${R.H/12} yrs`,LX.m(R.owedN)]]}];
  const bi=(R.cA[R.cA.length-1]+R.owedA)<=(R.cN[R.cN.length-1]+R.owedN)?0:1;
  return`<div class="adv-kpis">${advK(LX.m(R.gap),"equity gap after the buyer's cash","navy")}${advK(LX.m(R.pn-R.payA),"monthly difference (+ = assumption lower)",R.pn>R.payA?"good":"bad")}${advK(LX.m(R.fee+R.ff),"assumption fee + funding fee")}</div>
  ${axCols(cols,bi)}
  <h4 style="margin:10px 0 4px">Cumulative interest + costs</h4>${axChart({labels:R.cA.map((_,i)=>"yr "+ +(i/12).toFixed(1)),series:[{name:"Assume + gap second",vals:R.cA,color:AX.C[0]},{name:"New loan",vals:R.cN,color:AX.C[1],dash:true}],aria:"Cumulative cost: assumption with a gap second vs a new loan"})}
  <div class="adv-warn">${s.prog==="va"?"VA: the seller's entitlement stays with the assumed loan unless a qualified veteran assumer substitutes entitlement — the seller may not have full entitlement for their next VA loan. ":""}Assumption timing, the buyer's credit approval and whether a second lien is permitted are set by the servicer; get their package before writing the offer.</div>
  <p class="sm">${LX.ill}</p>${lxSources(s.prog==="va"?["vaAssume","vaEnt","gap2","vaFF"]:["fhaAssume","gap2","fhaMIP"])}`},
 b:()=>axAfter("assume"),txt:s=>{const R=ADV.assume(s);return`Assumable ${s.prog==="fha"?"FHA":"VA"} loan vs new loan\nAssume + gap second: ${LX.m(R.payA)}/mo, blended ${LX.pc(R.blended,3)}, cash ≈ ${LX.m(R.cashA)}\nNew loan: ${LX.m(R.pn)}/mo, cash ≈ ${LX.m(R.cashN)}\nServicer approval required. Rates illustrative, not a quote.`}});
