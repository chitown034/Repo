/* app155: Market Read & Client Opportunities — Loan Advisor tab "marketread" (Rate & Lock).
   Rule-based regime summary (every sentence traceable to a metric and date), top drivers, local view, rule-triggered opportunity playbook
   with a documented score, client opportunity matcher (Scenario Log / Review Queue / scenario), DRAFT client market update (copy only),
   optional AI-drafted narrative via the sample capability. Never a forecast; illustrative averages, not quotes. */
const MR={};
const mrE=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
MR.TH={flat:0.05,spreadAvg:1.66,spreadWide:0.5,spreadNorm:0.15,volHi:7,volLo:4,coreHot:3,coreCool:2.5,payStrong:150,paySoft:50,rateHigh:6.5,refiGap:0.75,apprec:2,armGap:0.1};
MR.THDOC=[
 ["Rate trend (1/4/13 weeks)","Change in the Freddie Mac PMMS 30-yr average over 1, 4 and 13 weekly readings. Within ±0.05 pt = flat; above = rising; below = falling."],
 ["10-yr trend","Change in the 10-yr Treasury over 5 and 20 trading days (U.S. Treasury daily par curve); same ±0.05 pt band."],
 ["Spread vs history","PMMS minus the 10-yr vs the 1990–2019 average of 1.66 pts (Freddie Mac/Treasury). More than 0.50 pt above = wide; within 0.15 pt = near normal."],
 ["Volatility","Our calculation: standard deviation of daily 10-yr changes over the last 20 readings, in bp. ≥7 bp = elevated; ≤4 bp = calm. (MOVE/VIX are shown only when the database has them.)"],
 ["Fed stance","Direction of the last target-range change and the SEP median path from the latest FOMC."],
 ["Inflation momentum","Core CPI y/y: ≥3.0% hot; ≤2.5% cooling; otherwise sticky. The m/m print is shown alongside."],
 ["Labor momentum","Payroll change: ≥150K solid; ≤50K soft. Unemployment rate shown alongside."],
 ["Housing","C.A.R. statewide median price and sales m/m, days on market vs a year ago (LOCAL_MKT), FHFA HPI y/y."]];
MR.r=id=>{const r=RFX.read(id);if(!RFX.has(r))return null;return r.date?r:Object.assign({},r,{date:r.rel||"date n/a"})};
MR.num=x=>x!=null&&isFinite(+x)?+x:null;
MR.chgN=(h,n)=>Array.isArray(h)&&h.length>n?+(h[h.length-1]-h[h.length-1-n]).toFixed(3):null;
MR.trendW=d=>d==null?"n/a":Math.abs(d)<MR.TH.flat?"flat":d>0?"rising":"falling";
MR.vol=h=>{if(!Array.isArray(h)||h.length<6)return null;const x=h.slice(-21).map(Number);const d=[];for(let i=1;i<x.length;i++)d.push((x[i]-x[i-1])*100);const m=d.reduce((a,b)=>a+b,0)/d.length;return+Math.sqrt(d.reduce((a,b)=>a+(b-m)*(b-m),0)/(d.length-1||1)).toFixed(1)};
MR.pctS=s=>{const m=/(-?[\d.]+)\s*%/.exec(String(s||"").replace("−","-"));return m?+m[1]:null};
MR.local=()=>{const L=window.LOCAL_MKT||{};const ca=L.ca||{};const C=L.counties||{};const cities=Array.isArray(L.cities)?L.cities:[];const pick=n=>cities.find(c=>c.city===n)||null;
 return{asOf:L.asOf||"",ca:{month:ca.month||"",rel:ca.release||"",src:ca.src||"",median:MR.num(ca.medianSFR),mom:MR.pctS(ca.mom),salesMoM:MR.pctS(ca.salesMoM),salesYoY:MR.pctS(ca.salesYoY),dom:MR.num(ca.medianDOM),domYA:MR.num(ca.domYearAgo),stl:ca.saleToList||""},
  sd:C["San Diego"]||null,riv:C.Riverside||null,tem:pick("Temecula"),mur:pick("Murrieta"),builders:Array.isArray(L.builders)?L.builders.length:0}};
/* metrics snapshot */
MR.metrics=()=>{const p=MR.r("pmms30"),t=MR.r("t10"),sp=MR.r("spread"),fr=MR.r("fedrange"),dots=MR.r("dots"),cc=MR.r("corecpi"),cpi=MR.r("cpi"),pay=MR.r("payrolls"),un=MR.r("unemp"),hpi=MR.r("fhfahpi"),t5=MR.r("t5"),cr=MR.r("ccredit");
 const M={p,t,sp,fr,dots,cc,cpi,pay,un,hpi,t5,cr,loc:MR.local()};
 M.rate=p?+p.v:null;M.rateD=p?p.date:"";M.w1=p?MR.chgN(p.hist,1):null;M.w4=p?MR.chgN(p.hist,4):null;M.w13=p?MR.chgN(p.hist,13):null;
 M.t10=t?+t.v:null;M.t10D=t?t.date:"";M.d5=t?MR.chgN(t.hist,5):null;M.d20=t?MR.chgN(t.hist,20):null;M.vol=t?MR.vol(t.hist):null;
 M.spread=sp?+sp.v:(M.rate!=null&&M.t10!=null?+(M.rate-M.t10).toFixed(2):null);M.spD=sp?sp.date:M.rateD;
 const mv=MR.r("move");M.move=mv?+mv.v:null;
 const ec=RFX.econ&&RFX.econ.reports&&RFX.econ.reports.ccredit;M.ccr=ec&&ec.ok!==false&&isFinite(+ec.v)?{v:+ec.v,period:ec.period||"",rel:ec.rel||""}:null;
 M.nextFomc=typeof ECO!=="undefined"?ECO.next("fomc"):null;
 M.nextHigh=typeof ECO!=="undefined"?ECO.range(ECO.today(),ECO.iso(ECO.add(ECO.p(ECO.today()),7)),e=>e.imp==="H"):[];
 return M};
MR.f2=v=>v==null?"n/a":(+v).toFixed(2);
MR.sg=v=>v==null?"n/a":(v>0?"+":v<0?"−":"±")+Math.abs(v).toFixed(2);
/* rule-based narrative — each sentence {t, refs:[[metric,date,source]]} */
MR.read=M=>{M=M||MR.metrics();const S=[];const add=(t,refs)=>S.push({t,refs:refs.filter(Boolean)});const T=MR.TH;
 if(M.rate!=null){add(`The 30-yr fixed average is ${M.rate.toFixed(2)}% (Freddie Mac PMMS, ${M.rateD}) — ${MR.trendW(M.w1)} over 1 week (${MR.sg(M.w1)}), ${MR.trendW(M.w4)} over 4 weeks (${MR.sg(M.w4)}) and ${MR.trendW(M.w13)} over 13 weeks (${MR.sg(M.w13)}).`,[["PMMS 30-yr",M.rateD,M.p.src]])}
 else add("The 30-yr average is not available in the database right now ⚑.",[]);
 if(M.t10!=null)add(`The 10-yr Treasury is ${M.t10.toFixed(2)}% (${M.t10D}): ${MR.trendW(M.d5)} over 5 trading days (${MR.sg(M.d5)}) and ${MR.trendW(M.d20)} over 20 (${MR.sg(M.d20)}).`,[["10-yr Treasury",M.t10D,M.t.src]]);
 if(M.spread!=null){const gap=+(M.spread-T.spreadAvg).toFixed(2);const w=gap>T.spreadWide?"wide versus":Math.abs(gap)<=T.spreadNorm?"near":"above";add(`The mortgage–Treasury spread is ${M.spread.toFixed(2)} pts (${M.spD}), ${w} its 1990–2019 average of ${T.spreadAvg.toFixed(2)} — ${gap>0?"about "+gap.toFixed(2)+" pt of today's rate is spread above that norm":"no excess spread to compress"}.`,[["Spread",M.spD,M.sp?M.sp.src:"PMMS − 10-yr"],["1990–2019 average","1990–2019","Freddie Mac PMMS & U.S. Treasury (VANESSA LXR_HIST)"]])}
 if(M.vol!=null){const lvl=M.vol>=T.volHi?"elevated":M.vol<=T.volLo?"calm":"normal";add(`Rate volatility is ${lvl}: daily 10-yr moves have averaged about ${M.vol.toFixed(1)} bp (standard deviation, last 20 readings — our calculation)${M.move!=null?`; the MOVE index is ${M.move.toFixed(0)}`:""}.`,[["10-yr daily changes",M.t10D,"U.S. Treasury par curve (calculated)"]])}
 if(M.fr){const ch=MR.num(M.fr.chg);const st=ch>0?"hiked":ch<0?"cut":"held";add(`The Fed ${st} at its last move (${M.fr.txt||M.fr.v}, ${M.fr.date})${M.dots?`; the SEP median path is ${M.dots.txt||M.dots.v}`:""}${M.nextFomc?`. Next decision: ${M.nextFomc.d} (${M.nextFomc.st==="c"?"confirmed":"projected"})`:""}.`,[["Fed target range",M.fr.date,M.fr.src],M.dots?["SEP dots",M.dots.date,M.dots.src]:null])}
 if(M.cc){const v=+M.cc.v;const lv=v>=T.coreHot?"hot":v<=T.coreCool?"cooling":"sticky";add(`Inflation is ${lv}: core CPI ${v.toFixed(1)}% y/y${M.cc.mm!=null?` (${(+M.cc.mm>=0?"+":"")+(+M.cc.mm).toFixed(1)}% m/m)`:""} for ${M.cc.date}${M.cpi?`; headline ${(+M.cpi.v).toFixed(1)}%`:""}.`,[["Core CPI",M.cc.date,M.cc.src]])}
 if(M.pay){const v=+M.pay.v;const lv=v>=T.payStrong?"solid":v<=T.paySoft?"soft":"moderate";add(`Hiring is ${lv}: payrolls ${v>=0?"+":""}${v.toFixed(0)}K in ${M.pay.date}${M.un?`, unemployment ${(+M.un.v).toFixed(1)}%`:""}.`,[["Payrolls",M.pay.date,M.pay.src]])}
 const c=M.loc.ca;if(c.month){add(`California housing (${c.month}, C.A.R.): median ${c.median?"$"+c.median.toLocaleString("en-US"):"n/a"} (${c.mom!=null?(c.mom>0?"+":"")+c.mom+"% m/m":"n/a"}), sales ${c.salesMoM!=null?(c.salesMoM>0?"+":"")+c.salesMoM+"% m/m":"n/a"}, median days on market ${c.dom??"n/a"} vs ${c.domYA??"n/a"} a year ago.`,[["C.A.R. statewide",c.rel||c.month,c.src]])}
 if(M.hpi)add(`FHFA purchase-only prices are ${(+M.hpi.v>=0?"+":"")+(+M.hpi.v).toFixed(2)}% y/y (${M.hpi.date}) — equity is still building for most owners.`,[["FHFA HPI",M.hpi.date,M.hpi.src]]);
 return S};
MR.drivers=(n)=>{const B=RFX.board();const rows=(B.rows||[]).filter(x=>x.g&&x.g.p&&!x.stale).sort((a,b)=>Math.abs(b.g.p)*b.c.w-Math.abs(a.g.p)*a.c.w).slice(0,n||5);return rows.map(x=>({id:x.c.id,n:x.c.n,v:RFX.fmt(x.r,x.c.id),date:x.r.date||x.r.rel||"",p:x.g.p,why:x.g.why,src:x.r.src||""}))};
/* ---- opportunity playbook ---- */
MR.clients=()=>{const out=[];try{const rq=typeof P3!=="undefined"?P3.get("rq_clients",[]):[];(Array.isArray(rq)?rq:[]).forEach((c,i)=>{if(c&&typeof c==="object")out.push({key:"rq"+i,src:"Review Queue",name:String(c.name||"Client "+(i+1)),rate:MR.num(parseFloat(c.rate)),bal:MR.num(parseFloat(c.loan0)),value:MR.num(parseFloat(c.est||c.value0)),term:MR.num(parseFloat(c.term))||30,prog:String(c.prog||""),mi:String(c.mi||""),close:String(c.close||"")})})}catch(e){}
 try{const sl=typeof P3!=="undefined"?P3.get("sl_log",[]):[];(Array.isArray(sl)?sl:[]).forEach((c,i)=>{if(c&&typeof c==="object")out.push({key:"sl"+i,src:"Scenario Log",name:String(c.who||"Scenario "+(i+1)),rate:MR.num(parseFloat(c.rate)),bal:MR.num(parseFloat(String(c.loan||"").replace(/[^\d.]/g,""))),value:MR.num(parseFloat(String(c.price||"").replace(/[^\d.]/g,""))),term:MR.num(parseFloat(c.term))||30,prog:String(c.prog||""),mi:"",fees:MR.num(parseFloat(String(c.fees||"").replace(/[^\d.]/g,""))),close:String(c.date||"")})})}catch(e){}
 out.push({key:"demo",src:"Scenario",name:"Example scenario — $500K at 7.875%, 30-yr, conventional (illustrative)",rate:7.875,bal:500000,value:650000,term:30,prog:"conv",mi:"no",close:""});return out};
MR.PLAY=[
 {id:"lock",n:"Lock vs float",tool:"lockfloat",fit:"Borrowers in contract or within 30–45 days of closing.",trade:"Locking removes rate risk but gives up any improvement; floating keeps upside but carries the risk of a jump on a hot report.",risk:"Lock extensions cost money; float-downs are lender-specific.",
  t:M=>{const h=M.nextHigh.length,v=M.vol;const on=h>0||(v!=null&&v>=MR.TH.volHi)||(M.w1!=null&&M.w1>MR.TH.flat);return{on,str:Math.min(40,h*10+(v||0)*2),why:`${h} high-impact release(s) in the next 7 days${h?` (${M.nextHigh.slice(0,3).map(e=>e.n.split(" (")[0]+" "+e.d).join("; ")})`:""}; 10-yr daily volatility ${v!=null?v.toFixed(1)+" bp (our calc., "+M.t10D+")":"n/a"}; PMMS 1-week ${MR.sg(M.w1)} (${M.rateD}).`}}},
 {id:"concess",n:"Seller-paid buydown (concessions) when the market is softening",tool:"sellercr",fit:"Buyers in softening segments where sellers are cutting prices or sitting longer.",trade:"A permanent buydown lowers the payment for the life of the loan; a temporary one only for 1–3 years. A price cut lowers the tax base and LTV instead.",risk:"Concession caps by program/LTV (e.g. conventional 3–9%, FHA 6%, VA 4% of value plus normal costs); appraisal must support the price.",
  t:M=>{const c=M.loc.ca;const pd=c.mom!=null&&c.mom<0,sd=c.salesMoM!=null&&c.salesMoM<0,dom=c.dom!=null&&c.domYA!=null&&c.dom>c.domYA;const on=pd||sd||dom||M.loc.builders>0;return{on,str:Math.min(40,(pd?Math.abs(c.mom)*6:0)+(sd?Math.abs(c.salesMoM)*2:0)+(dom?10:0)+(M.loc.builders?6:0)),why:`C.A.R. ${c.month||"n/a"}: median ${c.mom!=null?c.mom+"% m/m":"n/a"}, sales ${c.salesMoM!=null?c.salesMoM+"% m/m":"n/a"}, DOM ${c.dom??"n/a"} vs ${c.domYA??"n/a"} a year ago (released ${c.rel||"n/a"}); ${M.loc.builders} builder incentive listings in LOCAL_MKT (${M.loc.asOf}).`}}},
 {id:"arm",n:"ARM vs fixed (with a cap stress test)",tool:"armcaps",fit:"Borrowers likely to sell or refinance within 5–7 years who can absorb the worst-case cap path.",trade:"Lower start rate when the short end is cheaper than the 10-yr; payment can rise after the fixed period.",risk:"Run the cap stress (e.g. 2/1/5 or 5/1/5) — qualify on the worst case, not the start rate.",
  t:M=>{const t5=M.t5?+M.t5.v:null;const g=t5!=null&&M.t10!=null?M.t10-t5:null;const on=g!=null&&g>=MR.TH.armGap;return{on,str:g!=null?Math.max(0,Math.min(40,g*100)):0,why:`10-yr ${MR.f2(M.t10)}% vs 5-yr ${MR.f2(t5)}% (${M.t10D}) — the 5-yr is ${g!=null?(g*100).toFixed(0)+" bp "+(g>=0?"below":"above"):"n/a vs"} the 10-yr (trigger ≥ ${(MR.TH.armGap*100).toFixed(0)} bp).`}}},
 {id:"refi",n:"Refi watchlist & strike-rate alerts",tool:"strike",page:"reviewq",fit:"Past clients whose note rate is ≥ 0.75 pt above today's average.",trade:"Setting a strike rate lets you act the week rates get there instead of guessing.",risk:"Closing costs, resetting the term, and lost seasoning — always run break-even.",
  t:M=>{const C=MR.clients().filter(c=>c.key!=="demo"&&c.rate!=null&&M.rate!=null&&c.rate-M.rate>=MR.TH.refiGap);const fall=M.w4!=null&&M.w4<=-0.1;return{on:C.length>0||fall,str:Math.min(40,C.length*8+(fall?10:0)),why:`${C.length} saved client(s) at ≥ ${MR.TH.refiGap} pt above the ${MR.f2(M.rate)}% PMMS average (${M.rateD}); PMMS 4-week change ${MR.sg(M.w4)}.`}}},
 {id:"assume",n:"Assumable loan + gap second",tool:"assume",fit:"Buyers of homes with an existing FHA/VA loan at a low rate.",trade:"Keeps the seller's low rate on most of the balance; the equity gap is funded by cash or a second at a higher rate.",risk:"Servicer approval timelines, VA entitlement stays with the seller unless substituted, the second's rate and payment.",
  t:M=>{const on=M.rate!=null&&M.rate>=MR.TH.rateHigh;return{on,str:M.rate!=null?Math.max(0,Math.min(40,(M.rate-MR.TH.rateHigh)*25)):0,why:`PMMS ${MR.f2(M.rate)}% (${M.rateD}) vs the ${MR.TH.rateHigh}% trigger — a wide gap to 2020–2022 note rates makes assumptions valuable.`}}},
 {id:"heloc",n:"Keep the low first: HELOC / second vs cash-out",tool:"blend3",fit:"Owners with a low first-mortgage rate who need cash.",trade:"A second on part of the money usually beats resetting the whole balance at today's rate — compare blended rate and total cost.",risk:"HELOCs are variable; draw/repay periods; combined LTV limits.",
  t:M=>{const h=M.hpi?+M.hpi.v:null;const on=M.rate!=null&&M.rate>=MR.TH.rateHigh&&h!=null&&h>0;return{on,str:on?Math.min(40,(M.rate-MR.TH.rateHigh)*20+h*3):0,why:`PMMS ${MR.f2(M.rate)}% (${M.rateD}); FHFA HPI ${h!=null?h.toFixed(2)+"% y/y ("+M.hpi.date+")":"n/a"} — equity rising while firsts written in 2020–2022 sit far below today's rate.`}}},
 {id:"bridge",n:"Bridge / buy-before-you-sell",tool:"bridge",fit:"Move-up owners who need their equity for the next down payment.",trade:"Lets the buyer make a non-contingent offer in a slower market; carries two housing costs for a while.",risk:"Qualifying with both payments, bridge cost, the old home taking longer to sell.",
  t:M=>{const c=M.loc.ca;const on=c.salesMoM!=null&&c.salesMoM<0;return{on,str:on?Math.min(40,Math.abs(c.salesMoM)*3+(c.salesYoY!=null&&c.salesYoY<0?Math.abs(c.salesYoY):0)):0,why:`C.A.R. ${c.month||"n/a"}: sales ${c.salesMoM!=null?c.salesMoM+"% m/m":"n/a"}, ${c.salesYoY!=null?c.salesYoY+"% y/y":"n/a"} (released ${c.rel||"n/a"}) — sellers with contingent offers lose leverage when sales slow.`}}},
 {id:"va",n:"VA 0-down + concessions now, IRRRL path later",tool:"vaent",fit:"Eligible veterans and service members.",trade:"No down payment and no monthly MI; seller concessions can cover costs; if rates fall, an IRRRL is a streamlined refinance.",risk:"Funding fee (exempt with a disability rating); appraisal; a refinance later is not guaranteed.",
  t:M=>{const c=M.loc.ca;const soft=(c.salesMoM!=null&&c.salesMoM<0)||(c.mom!=null&&c.mom<0);const on=M.rate!=null&&M.rate>=MR.TH.rateHigh&&soft;return{on,str:on?Math.min(40,10+(M.rate-MR.TH.rateHigh)*20):0,why:`PMMS ${MR.f2(M.rate)}% (${M.rateD}) with California sales/prices softening (C.A.R. ${c.month||"n/a"}).${MR.r("hr9237")?" VA funding-fee bill status: "+MR.r("hr9237").txt+".":""}`}}},
 {id:"pmi",n:"PMI / MIP removal and recast",tool:"pmi",fit:"Conventional borrowers with PMI whose value has risen, or anyone with a lump sum who wants a lower payment without a refinance.",trade:"Removing PMI or recasting lowers the payment without changing the rate.",risk:"Servicer appraisal rules and seasoning; FHA MIP often stays for life (refinance to conventional instead).",
  t:M=>{const h=M.hpi?+M.hpi.v:null;const on=h!=null&&h>=MR.TH.apprec;return{on,str:h!=null?Math.max(0,Math.min(40,h*8)):0,why:`FHFA HPI ${h!=null?h.toFixed(2)+"% y/y ("+M.hpi.date+")":"n/a"} vs the ${MR.TH.apprec}% trigger.`}}},
 {id:"debt",n:"Debt consolidation check",tool:"debt",fit:"Owners carrying high-rate revolving debt.",trade:"Rolling cards into a mortgage or second can cut the monthly outlay; it stretches the payoff and secures unsecured debt with the home.",risk:"Re-borrowing on the cards; total interest over the term.",
  t:M=>{const c=M.ccr;const on=!!c&&c.v>0;return{on,str:c?Math.max(0,Math.min(25,c.v*6)):0,why:c?`Consumer credit ${c.v>0?"+":""}${c.v}% annual rate (${c.period}, Fed G.19, released ${c.rel}).`:"Consumer credit (G.19) not available in the database ⚑."}}},
 {id:"wealth",n:"Wealth angle: equity, leverage and payoff choices",tool:null,page:"wealthlab",fit:"Clients weighing extra payments vs investing, rental conversion or long-term equity plans.",trade:"Educational comparisons only.",risk:"Tax and legal questions — consult a CPA or attorney. No securities, insurance or annuity recommendations.",
  t:M=>({on:false,str:5,why:"Always available as an educational follow-up."})}];
MR.SCORE_DOC="Score (0–100) = 60 if the trigger condition is met, plus a strength of 0–40 from how far past its threshold the metric is (each card shows the metrics and dates). Untriggered plays keep only their strength and sit lower as a watchlist. Compensation is never an input.";
MR.plays=M=>{M=M||MR.metrics();return MR.PLAY.map(p=>{let r;try{r=p.t(M)}catch(e){r={on:false,str:0,why:"metric not available ⚑"}}const str=isFinite(r.str)?Math.max(0,Math.min(40,r.str)):0;return Object.assign({},p,{on:!!r.on,why:r.why,score:Math.round((r.on?60:0)+str)})}).sort((a,b)=>b.score-a.score)};
/* ---- client matcher ---- */
MR.amortBal=(P,rate,n,k)=>{const i=rate/1200;if(!(P>0)||!(n>0))return P;if(!i)return Math.max(0,P*(1-k/n));const pm=P*i/(1-Math.pow(1+i,-n));return Math.max(0,P*Math.pow(1+i,k)-pm*(Math.pow(1+i,k)-1)/i)};
MR.match=(c,M)=>{M=M||MR.metrics();if(!c||c.rate==null||c.bal==null||M.rate==null)return{ok:false,msg:"This client needs a note rate and loan amount, and the database needs the PMMS average."};
 const n=Math.round((c.term||30)*12);let k=0;const cd=c.close?new Date(c.close):null;if(cd&&!isNaN(cd)){k=Math.max(0,Math.min(n-1,Math.round((Date.now()-cd)/(30.44*864e5))))}
 const bal=+MR.amortBal(c.bal,c.rate,n,k).toFixed(0);const rem=n-k;const pmt0=ADV.pmt(bal,c.rate,rem),pmt1=ADV.pmt(bal,M.rate,360),pmtSame=ADV.pmt(bal,M.rate,rem);
 const fees=c.fees&&c.fees>0?c.fees:Math.round(bal*0.01);const feesIll=!(c.fees>0);const apr=LX.apr(bal,M.rate,360,fees);
 const save=pmt0-pmt1,saveSame=pmt0-pmtSame;const be=saveSame>0?Math.ceil(fees/saveSame):null;
 const fits=[];if(c.rate-M.rate>=MR.TH.refiGap)fits.push(["refi","Rate-and-term refinance / strike-rate watch",`note ${c.rate.toFixed(3)}% vs PMMS ${M.rate.toFixed(2)}% (${M.rateD})`]);else if(c.rate<M.rate-1)fits.push(["heloc","Keep the low first — use a second for cash needs",`note ${c.rate.toFixed(3)}% is ${(M.rate-c.rate).toFixed(2)} pt below today's average`]);
 if(/va/i.test(c.prog)&&c.rate-M.rate>=0.5)fits.push(["irrrl","VA IRRRL test",`VA loan at ${c.rate.toFixed(3)}%`]);
 if(/yes/i.test(c.mi)&&c.value&&bal/c.value<=0.8)fits.push(["pmi","PMI removal",`LTV ≈ ${(bal/c.value*100).toFixed(0)}% on the estimate`]);
 if(/fha/i.test(c.prog))fits.push(["pmi","FHA MIP — compare a conventional refinance",`FHA loan`]);
 return{ok:true,bal,rem,k,pmt0,pmt1,pmtSame,save,saveSame,fees,feesIll,apr,be,fits}};
/* ---- draft ---- */
MR.draft=(M)=>{M=M||MR.metrics();const S=MR.read(M).slice(0,6).map(x=>"• "+x.t);const P=MR.plays(M).filter(p=>p.on).slice(0,3);const apr=M.rate!=null?LX.apr(500000,M.rate,360,5000):null;
 return["DRAFT — for review before sending. Nothing has been sent.","","Subject: Mortgage market update — week of "+(M.rateD||ECO.today()),"","Hi [Client name],","","Here's where the mortgage market stands (illustrative national averages, not a quote):",...S,"",
  M.rate!=null?`For reference, a ${M.rate.toFixed(2)}% average rate corresponds to an APR of about ${apr.toFixed(3)}% on an illustrative $500,000, 30-year loan with $5,000 in prepaid finance charges. Your actual rate and APR depend on credit, loan-to-value, property, program and lock period.`:"",
  "","Ideas worth a conversation given today's market:",...(P.length?P.map(p=>"• "+p.n+" — "+p.fit):["• Let's review your goals; nothing in the market data stands out this week."]),
  "","This is general market information, not a forecast, a commitment to lend or a guarantee of any rate or savings. For tax or legal questions, please consult your CPA or attorney.","",
  "Steven Shearrill · NMLS 2449246","Patriot Pacific Financial Corp · NMLS 1921615","Equal Housing Opportunity"].filter((x,i,a)=>!(x===""&&a[i-1]==="")).join("\n")};
/* ---- UI ---- */
function mrSummary(M){const S=MR.read(M);return`<ol class="mr-read">${S.map((x,i)=>`<li>${mrE(x.t)} <span class="mr-ref">${x.refs.map(r=>`${mrE(r[0])} · ${mrE(r[1])}`).join(" | ")}</span></li>`).join("")}</ol>`}
function mrBody(s){const M=MR.metrics();const D=MR.drivers(5);const P=MR.plays(M);const C=MR.clients();const sel=C.find(c=>c.key===s.client)||C[C.length-1];const X=MR.match(sel,M);const L=M.loc;
 const loc=[["San Diego County",L.sd?`median (all types) ${L.sd.medianAllTypes?"$"+(+L.sd.medianAllTypes).toLocaleString("en-US"):"n/a"} ${mrE(L.sd.medianAllYoY||"")}; closed sales ${mrE(L.sd.salesYoY||"n/a")} y/y; pendings ${mrE(L.sd.pendingsYoY||"n/a")} (${mrE(L.sd.month||"")})`:"not available ⚑",L.sd&&L.sd.srcGSDAR],
  ["Riverside County",L.riv?`median SFR ${L.riv.medianSFR?"$"+(+L.riv.medianSFR).toLocaleString("en-US"):"n/a"} (${mrE(L.riv.medianYoY||"n/a")} y/y), sales ${mrE(L.riv.salesYoY||"n/a")} (${mrE(L.riv.month||"")}) — ${mrE(L.riv.status||"")}`:"not available ⚑",L.riv&&L.riv.src],
  ["Temecula",L.tem?mrE(typeof L.tem.median==="number"?"$"+L.tem.median.toLocaleString("en-US"):L.tem.median)+(L.tem.alt?" · "+mrE(L.tem.alt):""):"not available ⚑",L.tem&&L.tem.src],
  ["Murrieta",L.mur?(typeof L.mur.median==="number"?"$"+L.mur.median.toLocaleString("en-US"):mrE(L.mur.median))+" · "+mrE(L.mur.yoy||"")+" · "+mrE(L.mur.month||""):"not available ⚑",L.mur&&L.mur.src]];
 const asOf=RFX.doc&&RFX.doc.at?new Date(RFX.doc.at).toLocaleString():"";
 return`<div id="mr_root"><div class="mr-asof sm">As of ${mrE(asOf||"the saved snapshot")} · sources: Rate Factors database (${mrE(RFX.src)}), LOCAL_MKT ${mrE(L.asOf)} · educational, never a forecast · illustrative averages, not a quote.</div>
 <h4 class="eco-h">1 · Market read</h4>${mrSummary(M)}
 <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ghost sm" type="button" id="mr_ai">AI narrative (optional)</button><span class="sm mut">AI-drafted text is labelled and must be checked against the numbers above.</span></div><div id="mr_ai_out" class="mr-ai" hidden></div>
 <h4 class="eco-h">Top drivers right now</h4>${D.length?`<ul class="mr-drv">${D.map(d=>`<li><b>${mrE(d.n)}</b>: ${mrE(d.v)} (${mrE(d.date)}) — ${mrE(RFX.dirTxt(d.p))}<br><span class="sm mut">${mrE(d.why)}</span></li>`).join("")}</ul>`:`<p class="sm mut">No fresh directional readings in the database.</p>`}
 <h4 class="eco-h">Local view</h4><div class="mr-loc">${loc.map(([n,t,u])=>`<div><b>${mrE(n)}</b><span class="sm">${t}</span>${RFX.safeUrl(u)?`<a class="sm" href="${mrE(RFX.safeUrl(u))}" target="_blank" rel="noopener">source</a>`:""}</div>`).join("")}</div>
 <h4 class="eco-h">2 · Opportunity playbook</h4><p class="sm mut">${mrE(MR.SCORE_DOC)}</p>
 <div class="mr-plays">${P.map(p=>`<article class="mr-play ${p.on?"on":""}"><header><b>${mrE(p.n)}</b><span class="mr-score" aria-label="score ${p.score} of 100">${p.score}</span></header><div class="mr-bar"><i style="width:${p.score}%"></i></div>
  <p class="sm"><b>${p.on?"Triggered":"Watch"}:</b> ${mrE(p.why)}</p><p class="sm"><b>Fits:</b> ${mrE(p.fit)}</p><details><summary class="sm">Trade-offs & risks</summary><p class="sm">${mrE(p.trade)}</p><p class="sm">${mrE(p.risk)}</p></details>
  <div class="row" style="gap:6px;flex-wrap:wrap">${p.tool?`<button class="btn ghost sm" type="button" data-mrtool="${mrE(p.tool)}">Open tool →</button><button class="btn sm" type="button" data-mrrun="${mrE(p.tool)}">Run for client</button>`:""}${p.page?`<button class="btn ghost sm" type="button" data-mrpage="${mrE(p.page)}">${p.page==="wealthlab"?"Wealth Lab →":"Review Queue →"}</button>`:""}</div></article>`).join("")}</div>
 <h4 class="eco-h">3 · Client opportunity matcher</h4>
 <label class="adv-f" style="max-width:520px"><span>Client or scenario</span><select id="mr_client">${C.map(c=>`<option value="${mrE(c.key)}" ${c===sel?"selected":""}>${mrE(c.src+" · "+c.name)}</option>`).join("")}</select></label>
 ${X.ok?`<div class="adv-kpis">${advK(LX.m(X.bal),"est. balance today ("+X.k+" payments made)")}${advK(LX.m(X.pmt0),"current P&I at "+sel.rate.toFixed(3)+"%")}${advK(LX.m(X.pmt1),"P&I at "+M.rate.toFixed(2)+"% / 30 yr (APR "+X.apr.toFixed(3)+"%)","navy")}${advK((X.saveSame>=0?"":"−")+LX.m(Math.abs(X.saveSame))+"/mo","same remaining term",X.saveSame>0?"good":"bad")}${advK(X.be?X.be+" mo":"n/a","break-even on "+LX.m(X.fees)+(X.feesIll?" (illustrative 1% costs)":""))}</div>
  <p class="sm">${X.fits.length?"Plays that fit: "+X.fits.map(f=>`<button type="button" class="eco-lnk" data-mrtool="${mrE(f[0])}">${mrE(f[1])}</button> <span class="mut">(${mrE(f[2])})</span>`).join("; "):"No play is triggered for this client at today's average."}</p>
  <p class="sm mut">Illustrative averages, not a quote: uses the PMMS average (${mrE(M.rateD)}) and ${X.feesIll?"an illustrative 1% of the balance":"the scenario's entered fees"} as prepaid finance charges for the APR. Actual pricing depends on credit, LTV, program and lock. No compensation is shown or used.</p>`:`<p class="sm adv-warn">${mrE(X.msg)}</p>`}
 <h4 class="eco-h">4 · Draft client market update</h4><pre class="lx1-pre mr-draft" id="mr_draft">${mrE(MR.draft(M))}</pre><button class="btn ghost sm" type="button" id="mr_copy">Copy draft</button> <span class="sm mut">Copy only — nothing is sent.</span>
 <details class="eco-rules"><summary>Thresholds behind every sentence</summary><ul class="sm">${MR.THDOC.map(t=>`<li><b>${mrE(t[0])}:</b> ${mrE(t[1])}</li>`).join("")}</ul></details>
 <p class="adv-note sm">${mrE(ADV_DISC)}<br>${mrE(ADV_NMLS)}</p></div>`}
MR.runFor=(tool,c)=>{try{const t=ADV_T.find(x=>x.id===tool);if(!t)return advGo(tool);const d=t.d();const st=Object.assign({},store.get("adv_"+tool,null)||{});const map={rate:c.rate,curRate:c.rate,cur:c.rate,oldRate:c.rate,loan:c.bal,bal:c.bal,balance:c.bal,price:c.value,value:c.value,home:c.value,term:c.term};Object.keys(map).forEach(k=>{if(k in d&&map[k]!=null&&isFinite(map[k]))st[k]=map[k]});store.set("adv_"+tool,st);if(c.key!=="demo")try{store.set("adv_client",c.name)}catch(e){}advGo(tool)}catch(e){advGo(tool)}};
function mrBind(root,s){if(!root)return;s=s||advS("marketread");const M=()=>MR.metrics();
 $$("[data-mrtool]",root).forEach(b=>b.onclick=()=>advGo(b.dataset.mrtool));
 $$("[data-mrpage]",root).forEach(b=>b.onclick=()=>{location.hash=b.dataset.mrpage});
 const sel=()=>{const C=MR.clients();return C.find(c=>c.key===(($("#mr_client",root)||{}).value))||C[C.length-1]};
 $$("[data-mrrun]",root).forEach(b=>b.onclick=()=>MR.runFor(b.dataset.mrrun,sel()));
 const cs=$("#mr_client",root);if(cs)cs.onchange=()=>{store.set("adv_marketread",Object.assign({},s,{client:cs.value}));mrRepaint()};
 const cp=$("#mr_copy",root);if(cp)cp.onclick=()=>copy(MR.draft(M()));
 const ai=$("#mr_ai",root);if(ai)ai.onclick=async()=>{const out=$("#mr_ai_out",root);out.hidden=false;out.textContent="Asking for an AI draft…";
  try{const sample=window.claude&&window.claude.use?await window.claude.use("sample"):null;if(!sample){out.textContent="AI narrative isn't available in this view.";return}
   const facts=MR.read(M()).map(x=>x.t).join("\n");const r=await sample("You are drafting a short, plain-English mortgage market summary for a loan officer's own use. Use ONLY these facts; do not add numbers, do not forecast, do not give investment, insurance, tax or legal advice, do not mention compensation. 4–6 sentences.\n\nFacts:\n"+facts,{modelTier:"default"});
   out.textContent="";const h=document.createElement("b");h.textContent="AI-drafted — check every figure against the rule-based read above. ";out.appendChild(h);out.appendChild(document.createTextNode(String(r&&r.text||"")))}
  catch(e){out.textContent=e&&e.code==="not_granted"?"AI narrative was not allowed in this view.":"AI narrative unavailable right now ("+((e&&e.code)||"error")+")."}};
 try{axAfter&&axAfter("marketread")}catch(e){}}
function mrRepaint(){const r=document.getElementById("mr_root");if(!r)return;const s=advS("marketread");const w=document.createElement("div");w.innerHTML=mrBody(s);r.replaceWith(w.firstElementChild);mrBind(document.getElementById("mr_root"),s)}
(function(){if(typeof ADV_T==="undefined"||ADV_T.some(x=>x.id==="marketread"))return;
 ADV_T.push({id:"marketread",g:"Rate & Lock",n:"Market Read & Opportunities",kw:"market read what is going on with the market opportunities strategy playbook client opportunity matcher lock float buydown arm assumable heloc bridge va irrrl pmi recast debt consolidation market update draft",
  d:()=>({client:""}),f:s=>`<div class="adv-form"><p class="sm">Everything here is computed from the Rate Factors database, the economic calendar and LOCAL_MKT. Pick a client in section 3.</p><div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-rfxgo2="ratefactors">Rate factors →</button><button type="button" class="btn ghost sm" data-rfxgo2="econreports">Economic reports →</button></div></div>`,
  o:s=>mrBody(s),b:s=>{mrBind(document.getElementById("mr_root"),s);$$("[data-rfxgo2]").forEach(b=>b.onclick=()=>advGo(b.dataset.rfxgo2))},
  txt:s=>MR.read().map(x=>x.t).join("\n")+"\n\n"+MR.plays().filter(p=>p.on).map(p=>"• "+p.n+" ("+p.score+"): "+p.why).join("\n")+"\nEducational; illustrative averages, not a quote; not a forecast."})})();
try{RFX.listeners.push(()=>{try{mrRepaint()}catch(e){}})}catch(e){}
(function(){if(document.getElementById("mr_css"))return;const c=document.createElement("style");c.id="mr_css";c.textContent=`
.mr-asof{padding:6px 10px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px}
.mr-read{margin:4px 0 8px;padding-left:20px}.mr-read li{margin:4px 0;overflow-wrap:anywhere}
.mr-ref{display:block;font-size:11px;color:var(--mut,#667)}
.mr-ai{padding:8px 10px;border-left:3px solid var(--adv-gold,#c9a227);margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.mr-drv{padding-left:18px;margin:4px 0}.mr-drv li{margin:4px 0;overflow-wrap:anywhere}
.mr-loc{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}.mr-loc>div{border:1px solid var(--line);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:3px;min-width:0;overflow-wrap:anywhere}
.mr-plays{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
.mr-play{border:1px solid var(--line);border-radius:12px;padding:10px;min-width:0;opacity:.85}.mr-play.on{opacity:1;border-color:color-mix(in srgb,var(--adv-gold,#c9a227) 60%,var(--line))}
.mr-play header{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.mr-score{font-weight:700;font-variant-numeric:tabular-nums;padding:1px 8px;border-radius:9px;background:color-mix(in srgb,var(--adv-navy,#1f3a5f) 14%,transparent)}
.mr-bar{height:6px;border-radius:3px;background:color-mix(in srgb,var(--line) 70%,transparent);margin:6px 0;overflow:hidden}.mr-bar i{display:block;height:100%;background:var(--adv-gold,#c9a227);transform-origin:left;animation:mrGrow .6s ease-out}
@keyframes mrGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.mr-draft{border:1px solid var(--line);border-radius:10px;padding:8px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%}
@media (max-width:600px){.mr-plays,.mr-loc{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.mr-bar i{animation:none}}`;document.head.appendChild(c)})();
