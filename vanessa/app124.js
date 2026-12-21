/* app124: CMA Advisor — conference-slide tools: data + pure engine (window.CMAS), no DOM.
   1) "Time to Cash-In on Cash-Out": debt-consolidation cash-out refinance vs keep the low-rate first, HELOC/2nd lien, paying
      debts down directly, and cash-out with the savings redirected to principal; Monte Carlo of re-accumulating debt.
   2) "Power of Leverage — when 3% > 10%": down payment + appreciation vs the same cash in an investment account; all-in costs
      (interest, taxes, insurance, MI, maintenance, rent avoided, principal paydown, buy/sell costs); down-market path;
      Monte Carlo of home appreciation vs stock returns (P10/P50/P90).
   3) Net Worth Tiers reference: the slide's thresholds (flagged ⚑ where a primary source could not confirm them), where a client
      falls, and a Monte Carlo "years to reach each tier" projection.
   The concept was presented at an MBS Highway session; the math, wording and layout here are our own. No affiliation implied.
   Seedable RNG (mulberry32 + Box–Muller) so every simulation is reproducible; defaults run 2,000 paths. */
(function(G){
const R={};
/* ---------- primitives ---------- */
R.num=(v,d=0)=>{if(v===""||v==null)return d;const x=typeof v==="number"?v:+String(v).replace(/[$,%\s]/g,"");return isFinite(x)?x:d};
R.pos=(v,d=0)=>Math.max(0,R.num(v,d));
R.pmt=(P,ratePct,n)=>{const r=ratePct/1200;if(!(n>0)||!(P>0))return 0;return r?P*r/(1-Math.pow(1+r,-n)):P/n};
R.balAfter=(P,ratePct,pay,k)=>{const r=ratePct/1200;if(!r)return Math.max(0,P-pay*k);const g=Math.pow(1+r,k);return Math.max(0,P*g-pay*(g-1)/r)};
R.nper=(B,ratePct,pay)=>{const r=ratePct/1200;if(!(B>0))return 0;if(!(pay>0))return Infinity;if(!r)return Math.ceil(B/pay);if(pay<=B*r)return Infinity;return -Math.log(1-B*r/pay)/Math.log(1+r)};
/* APR by IRR: amount financed vs the payment stream (prepaid finance charges = af gap). Monthly rate ×12. */
R.apr=(af,pay,n)=>{if(!(af>0)||!(pay>0)||!(n>0))return null;const pv=i=>i?pay*(1-Math.pow(1+i,-n))/i:pay*n;let lo=0,hi=0.05;for(let t=0;t<90;t++){const m=(lo+hi)/2;pv(m)>af?lo=m:hi=m}return(lo+hi)/2*1200};
/* seedable RNG */
R.rng=seed=>{let a=(R.num(seed,1)>>>0)||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
R.normal=rand=>{let u=0,v=0;while(u===0)u=rand();while(v===0)v=rand();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
R.pct=(sorted,p)=>{const n=sorted.length;if(!n)return null;const x=(n-1)*p,lo=Math.floor(x),hi=Math.ceil(x),a=sorted[lo],b=sorted[hi];if(a===b||!isFinite(a)||!isFinite(b))return x-lo>0.5?b:a;return a+(b-a)*(x-lo)};
R.bands=arr=>{const a=Float64Array.from(arr).sort();const f=[...a].filter(isFinite);return{p10:R.pct(a,.1),p50:R.pct(a,.5),p90:R.pct(a,.9),mean:f.length?f.reduce((s,x)=>s+x,0)/f.length:null}};
R.clampPaths=n=>Math.min(20000,Math.max(100,Math.round(R.num(n,2000))||2000));
R.SRC_NOTE="Concept presented at an MBS Highway session; math, wording and layout re-implemented independently — no affiliation or endorsement implied.";
R.EDU="Educational, not tax/investment advice — consult a CPA/licensed advisor.";
R.ILL="Illustrative, not a quote.";

/* =====================================================================================================
   1) CASH-IN ON CASH-OUT
   ===================================================================================================== */
R.cashDef=()=>({purchase:500000,yearsAgo:5,origLoan:400000,origRate:3.5,origTerm:30,value:700000,bal:362000,rate:3.5,remY:25,pi:"",ti:1034,
 debts:[{n:"Car payments",bal:60000,pay:1500,rate:7,inc:true},{n:"Revolving (credit cards)",bal:55000,pay:2000,rate:22,inc:true},{n:"",bal:"",pay:"",rate:"",inc:true}],
 newRate:7.25,newTerm:30,closing:3000,cap:80,prog:"conv",cashOut:0,income:15000,helRate:8.5,helTerm:15,helCost:500,redirect:100,
 sim:{p:30,lo:50,hi:100,rate:22,payPct:3,years:10,paths:2000,seed:2026}});
R.CAPS={conv:[80,"Conventional cash-out: 80% LTV max (1-unit primary; Fannie Eligibility Matrix — verify with AE)"],va:[90,"VA cash-out: up to 90% LTV with many lenders, 100% at some ⚑ verify with AE (VA allows up to 100% per 38 CFR 36.4306; lender overlays commonly cap at 90%)"],fha:[80,"FHA cash-out: 80% LTV (HUD 4000.1 II.A.8.d) — verify with AE"],custom:[null,"Custom LTV cap"]};
const debtList=i=>(i.debts||[]).map(d=>({n:String(d.n||"Debt"),bal:R.pos(d.bal),pay:R.pos(d.pay),rate:R.pos(d.rate),inc:d.inc!==false})).filter(d=>d.bal>0||d.pay>0);
/* month-by-month run of a set of loans. loans: [{bal,rate,pay}]; mode "fixed" (each loan its own payment, stops at payoff) or
   "roll" (constant total budget; freed payments roll to the highest-rate remaining loan). Returns cumulative cost series. */
R.run=(loans,{mode="fixed",budget=0,upfront=0,maxM=480,seriesM=360}={})=>{
 const L=loans.map(l=>({bal:R.pos(l.bal),r:R.pos(l.rate)/1200,pay:R.pos(l.pay)})).filter(l=>l.bal>0.005);
 let cum=upfront,int=0,paid=0,m=0;const cost=[upfront],debt=[L.reduce((s,l)=>s+l.bal,0)],out=[0];let freeM=L.length?null:0;
 while(m<maxM&&L.some(l=>l.bal>0.005)){m++;let spend=0;
  L.forEach(l=>{if(l.bal<=0.005)return;const i=l.bal*l.r;int+=i;cum+=i;l.bal+=i});
  if(mode==="roll"){let avail=budget;L.forEach(l=>{if(l.bal<=0.005)return;const p=Math.min(l.pay,l.bal,avail);l.bal-=p;avail-=p;spend+=p});
   const order=L.filter(l=>l.bal>0.005).sort((a,b)=>b.r-a.r);for(const l of order){if(avail<=0)break;const p=Math.min(avail,l.bal);l.bal-=p;avail-=p;spend+=p}}
  else L.forEach(l=>{if(l.bal<=0.005)return;const p=Math.min(l.pay,l.bal);l.bal-=p;spend+=p});
  paid+=spend;if(m<=seriesM){cost.push(cum);debt.push(L.reduce((s,l)=>s+Math.max(0,l.bal),0));out.push(spend)}
  if(freeM==null&&!L.some(l=>l.bal>0.005))freeM=m}
 while(cost.length<=seriesM){cost.push(cum);debt.push(L.reduce((s,l)=>s+Math.max(0,l.bal),0));out.push(0)}
 const stuck=L.some(l=>l.bal>0.005);
 return{interest:int,total:int+upfront,paid,months:stuck?Infinity:(freeM??m),cost,debt,out,stuck}};
R.cashout=(inp={})=>{const i=Object.assign(R.cashDef(),inp);const D=debtList(i),inc=D.filter(d=>d.inc),keepD=D.filter(d=>!d.inc);
 const origLoan=R.pos(i.origLoan),origRate=R.pos(i.origRate),origN=Math.round(R.pos(i.origTerm,30)*12);
 const piCalc=R.pmt(origLoan,origRate,origN),pi=R.num(i.pi,0)>0?R.num(i.pi):piCalc;
 const value=R.pos(i.value),bal=R.pos(i.bal),rate=R.pos(i.rate),ti=R.pos(i.ti);
 const equity=value-bal,ltv=value>0?bal/value*100:null,purchase=R.pos(i.purchase),yearsAgo=R.pos(i.yearsAgo);
 const amortBal=R.balAfter(origLoan,origRate,piCalc,Math.round(yearsAgo*12));
 const debtPay=D.reduce((s,d)=>s+d.pay,0),incPay=inc.reduce((s,d)=>s+d.pay,0),keepPay=keepD.reduce((s,d)=>s+d.pay,0);
 const outflow=pi+ti+debtPay,payoff=inc.reduce((s,d)=>s+d.bal,0),closing=R.pos(i.closing),cashOut=R.pos(i.cashOut);
 const capPct=i.prog==="custom"||R.CAPS[i.prog]==null?R.pos(i.cap,80):(R.num(i.cap,0)>0&&i.prog==="va"?R.pos(i.cap):R.CAPS[i.prog][0]);
 const newLoan=bal+payoff+closing+cashOut,maxLoan=value*capPct/100,newRate=R.pos(i.newRate),newN=Math.round(R.pos(i.newTerm,30)*12);
 const newPI=R.pmt(newLoan,newRate,newN),newPITI=newPI+ti,after=newPITI+keepPay,change=outflow-after;
 const newLTV=value>0?newLoan/value*100:null,inc0=R.pos(i.income);
 const dti={frontB:inc0?(pi+ti)/inc0*100:null,backB:inc0?outflow/inc0*100:null,frontA:inc0?newPITI/inc0*100:null,backA:inc0?after/inc0*100:null};
 const allD=[{n:"First mortgage",bal,rate},...inc];const sb=allD.reduce((s,d)=>s+d.bal,0),blended=sb?allD.reduce((s,d)=>s+d.bal*d.rate,0)/sb:null;
 const consBal=inc.reduce((s,d)=>s+d.bal,0),consBlend=consBal?inc.reduce((s,d)=>s+d.bal*d.rate,0)/consBal:null;
 const apr=R.apr(newLoan-closing,newPI,newN);
 /* scenarios (equal starting position; keepD debts run in every scenario) */
 const mort={bal,rate,pay:pi},inD=inc.map(d=>({bal:d.bal,rate:d.rate,pay:d.pay})),kD=keepD.map(d=>({bal:d.bal,rate:d.rate,pay:d.pay}));
 const A=R.run([mort,...inD,...kD]);
 const A2=R.run([mort,...inD,...kD],{mode:"roll",budget:pi+debtPay});
 const B=R.run([{bal:newLoan,rate:newRate,pay:newPI},...kD],{upfront:0});
 const helAmt=payoff+cashOut,helRate=R.pos(i.helRate),helN=Math.round(R.pos(i.helTerm,15)*12),helCost=R.pos(i.helCost),helPI=R.pmt(helAmt,helRate,helN);
 const C=R.run([mort,{bal:helAmt,rate:helRate,pay:helPI},...kD],{upfront:helCost});
 const red=Math.min(100,R.pos(i.redirect))/100,extra=Math.max(0,change)*red;
 const Dd=R.run([{bal:newLoan,rate:newRate,pay:newPI+extra},...kD]);
 /* closing costs are financed in the new loan (counted as interest-bearing balance); when paid in cash add them up front */
 const keepInt=A.interest,cashInt=B.interest;
 const stretchD=payoff,stretchPI=R.pmt(stretchD,newRate,newN),stretchInt=stretchPI*newN-stretchD;
 const schedDebtInt=R.run(inD).interest;
 const mortPartPI=R.pmt(bal,newRate,newN),mortPartInt=mortPartPI*newN-bal,keepMortInt=R.run([mort]).interest;
 /* what it takes to come out ahead: extra principal/month so cash-out total interest ≤ keep (as scheduled) */
 const needFor=target=>{const f=x=>R.run([{bal:newLoan,rate:newRate,pay:newPI+x}],{maxM:480}).interest;if(f(0)<=target)return 0;let lo=0,hi=Math.max(20000,newLoan);if(f(hi)>target)return null;for(let t=0;t<50;t++){const m=(lo+hi)/2;f(m)>target?lo=m:hi=m}return hi};
 const kDInt=R.run(kD).interest;
 const needA=needFor(keepInt-kDInt),needA2=needFor(A2.interest-kDInt);
 const simpleBE=change>0?closing/change:null;
 let cross=null;for(let m=1;m<B.cost.length;m++){if(B.cost[m]>A.cost[m]){cross=m;break}}
 return{i,D,inc,keepD,pi,piCalc,piGiven:R.num(i.pi,0)>0,value,bal,rate,ti,equity,ltv,purchase,yearsAgo,origLoan,origRate,origN,amortBal,
  appreciation:value-purchase,debtPay,incPay,keepPay,outflow,payoff,closing,cashOut,capPct,capNote:(R.CAPS[i.prog]||R.CAPS.custom)[1],newLoan,maxLoan,capOK:newLoan<=maxLoan+0.5,
  newRate,newN,newPI,newPITI,after,change,newLTV,dti,income:inc0,blended,consBlend,apr,
  sc:{A,A2,B,C,D:Dd},helAmt,helRate,helN,helPI,helCost,extra,red,
  keepInt,cashInt,stretchD,stretchPI,stretchInt,schedDebtInt,mortPartInt,keepMortInt,needA,needA2,simpleBE,cross}};
/* Monte Carlo — re-accumulating consumer debt after a cash-out (once per path, annual hazard p). */
R.cashSim=(inp={},opt={})=>{const c=R.cashout(inp),S=Object.assign(R.cashDef().sim,c.i.sim||{},opt);
 const N=R.clampPaths(S.paths),rand=R.rng(S.seed),H=Math.max(1,Math.min(30,Math.round(R.pos(S.years,10)))),M=H*12;
 const p=Math.min(1,R.pos(S.p)/100),lo=R.pos(S.lo)/100,hi=Math.max(lo,R.pos(S.hi)/100),rr=R.pos(S.rate)/1200,payPct=R.pos(S.payPct,3)/100;
 const r1=c.newRate/1200,pay1=c.newPI+c.extra,base=c.payoff;
 /* deterministic comparison paths at the horizon: keep as scheduled (A), keep + pay debts down with the same budget (A2), cash-out with no re-accumulation (D) */
 const at=(s,k)=>s[k][Math.min(M,s[k].length-1)];
 const keepCost=at(c.sc.A,"cost"),keepDebt=at(c.sc.A,"debt"),rollCost=at(c.sc.A2,"cost"),rollDebt=at(c.sc.A2,"debt"),cleanCost=at(c.sc.D,"cost"),cleanDebt=at(c.sc.D,"debt");
 const cost=new Float64Array(N),debt=new Float64Array(N),hit=new Uint8Array(N);let worse=0,worse2=0,reacc=0;
 for(let k=0;k<N;k++){let L=c.newLoan,int=0,re=0,rePay=0,did=false;
  for(let m=1;m<=M;m++){
   if(!did&&(m-1)%12===0&&rand()<p){did=true;re=base*(lo+(hi-lo)*rand());rePay=re*payPct}
   if(L>0){const i=L*r1;int+=i;L=Math.max(0,L+i-pay1)}
   if(re>0){const i=re*rr;int+=i;re=Math.max(0,re+i-Math.max(rePay,i+1))}}
  cost[k]=int;debt[k]=L+re;hit[k]=did?1:0;if(did)reacc++;if(L+re>keepDebt+0.5)worse++;if(L+re>rollDebt+0.5)worse2++}
 return{N,H,seed:S.seed,p:S.p,keepCost,keepDebt,rollCost,rollDebt,cleanCost,cleanDebt,cost:R.bands(cost),debt:R.bands(debt),pReacc:reacc/N,pWorse:worse/N,pWorse2:worse2/N,S}};

/* =====================================================================================================
   2) POWER OF LEVERAGE
   ===================================================================================================== */
R.levDef=()=>({price:600000,downPct:10,invRet:10,appr:3,years:1,allIn:false,rate:6.5,term:30,fees:1,taxPct:1.1,taxGrow:2,insYr:1800,miPct:0.5,
 maintPct:1,rent:3000,rentGrow:3,buyPct:2.5,sellPct:6,downAppr:-5,sim:{hMean:3,hVol:5,sMean:10,sVol:15,paths:2000,seed:2026}});
/* year-by-year own path for a given appreciation sequence (array of decimal rates, length ≥ N) */
R.levPath=(i,apprSeq,N)=>{const price=R.pos(i.price),down=price*R.pos(i.downPct)/100,loan=Math.max(0,price-down),n=Math.round(R.pos(i.term,30)*12);
 const pi=R.pmt(loan,R.pos(i.rate),n),all=!!i.allIn,buy=all?price*R.pos(i.buyPct)/100:0,sell=all?R.pos(i.sellPct)/100:0;
 let v=price,b=loan,cumInt=0,cumPrin=0,cumTax=0,cumIns=0,cumMI=0,cumMaint=0,cumRent=0;const rows=[];
 for(let y=1;y<=N;y++){const a=apprSeq[y-1]??apprSeq[apprSeq.length-1];
  if(all){for(let m=0;m<12;m++){const it=b*R.pos(i.rate)/1200,pr=Math.min(b,pi-it);cumInt+=b>0?it:0;cumPrin+=b>0?pr:0;b=Math.max(0,b-pr);
    if(b>price*0.78)cumMI+=b*R.pos(i.miPct)/1200}
   cumTax+=price*R.pos(i.taxPct)/100*Math.pow(1+R.pos(i.taxGrow)/100,y-1);cumIns+=R.pos(i.insYr)*Math.pow(1.03,y-1);cumMaint+=v*R.pos(i.maintPct)/100;cumRent+=R.pos(i.rent)*12*Math.pow(1+R.pos(i.rentGrow)/100,y-1)}
  v=v*(1+a);
  const apprGain=v-price,carry=cumInt+cumTax+cumIns+cumMI+cumMaint,sellCost=v*sell;
  const net=all?apprGain-carry+cumRent-buy-sellCost:apprGain;
  /* principal paydown is the owner's own cash moving into equity — it is not a gain on the cash invested, but it does stay in net worth;
     we report it separately and add it to the equity (net worth) figure, not to the return. */
  const cashIn=down+buy,equity=v-(all?b:loan)-sellCost;
  rows.push({y,value:v,apprGain,net,roi:cashIn?net/cashIn*100:null,ann:cashIn&&cashIn+net>0?(Math.pow((cashIn+net)/cashIn,1/y)-1)*100:null,cumInt,cumPrin,cumTax,cumIns,cumMI,cumMaint,cumRent,carry,sellCost,equity,bal:all?b:loan,cashIn})}
 return{price,down,loan,pi,buy,rows}};
R.leverage=(inp={})=>{const i=Object.assign(R.levDef(),inp);const N=Math.max(1,Math.min(30,Math.round(R.pos(i.years,1))));
 const price=R.pos(i.price),down=price*R.pos(i.downPct)/100,r=R.num(i.invRet)/100,a=R.num(i.appr)/100;
 const invProfit=down*r,homeGain=price*a,roi=down?homeGain/down*100:null,mult=down?price/down:null;
 const base=R.levPath(i,[a],N),dn=R.levPath(i,[R.num(i.downAppr)/100],N),basic=R.levPath(Object.assign({},i,{allIn:false}),[a],N),basicDn=R.levPath(Object.assign({},i,{allIn:false}),[R.num(i.downAppr)/100],N);
 const cashIn=base.down+base.buy,inv=[];for(let y=1;y<=N;y++)inv.push(cashIn*(Math.pow(1+r,y)-1));
 const n=Math.round(R.pos(i.term,30)*12),apr=R.apr(base.loan-base.loan*R.pos(i.fees)/100,base.pi,n);
 return{i,N,price,down,invRet:r*100,appr:a*100,invProfit,homeGain,roi,mult,base,dn,basic,basicDn,inv,cashIn,apr,
  dnGain1:price*R.num(i.downAppr)/100,dnRoi1:down?price*R.num(i.downAppr)/down:null}};
/* Monte Carlo: home appreciation ~ N(hMean,hVol), stocks ~ N(sMean,sVol), annual, floored at −95%; same cash in both. */
R.levSim=(inp={},opt={})=>{const L=R.leverage(inp),i=L.i,S=Object.assign(R.levDef().sim,i.sim||{},opt);
 const N=R.clampPaths(S.paths),Y=L.N,rand=R.rng(S.seed),hm=R.num(S.hMean)/100,hv=R.pos(S.hVol)/100,sm=R.num(S.sMean)/100,sv=R.pos(S.sVol)/100;
 const hR=Array.from({length:Y},()=>new Float64Array(N)),sR=Array.from({length:Y},()=>new Float64Array(N)),hN=Array.from({length:Y},()=>new Float64Array(N)),sN=Array.from({length:Y},()=>new Float64Array(N));
 let beat=0,loss=0;const cashIn=L.cashIn;
 for(let k=0;k<N;k++){const seq=[];let st=cashIn;
  for(let y=0;y<Y;y++){seq.push(Math.max(-0.95,hm+hv*R.normal(rand)));st*=1+Math.max(-0.95,sm+sv*R.normal(rand));sN[y][k]=st;sR[y][k]=cashIn?(st-cashIn)/cashIn*100:0}
  const P=R.levPath(i,seq,Y);P.rows.forEach((r,y)=>{hR[y][k]=r.roi??0;hN[y][k]=cashIn+r.net+(i.allIn?r.cumPrin:0)});
  if(hN[Y-1][k]>sN[Y-1][k])beat++;if(P.rows[Y-1].net<0)loss++}
 const yb=a=>a.map(R.bands);
 return{N,Y,seed:S.seed,S,cashIn,home:{roi:yb(hR),nw:yb(hN)},stock:{roi:yb(sR),nw:yb(sN)},pBeat:beat/N,pLoss:loss/N}};

/* =====================================================================================================
   3) NET WORTH TIERS
   ===================================================================================================== */
/* Values exactly as printed on the conference slide (sources shown there: "Kiplinger, NAR"). See R.NW_VERIFY. */
R.NW_TIERS=[{top:1,v:11600000},{top:2,v:2700000},{top:5,v:1200000},{top:10,v:900000},{top:50,v:600000}];
R.NW_VERIFY=[
 {k:"tiers",claim:"Top 1% $11.6M · Top 2% $2.7M · Top 5% $1.2M · Top 10% $0.9M · Top 50% $0.6M",status:"flag",
  text:"Per conference slide (Kiplinger/NAR), ⚑ unverified. The Kiplinger article could not be opened from this session (kiplinger.com is blocked here). A syndicated copy of Kiplinger's figures (Benzinga, 2024) gives Top 1% ≈ $11.6M, Top 2% $2.7M, Top 5% $1.17M and Top 10% $970,900, which matches the slide's top three tiers. The slide's Top 50% figure ($0.6M) was not found in any source and does not match the Federal Reserve's 2022 Survey of Consumer Finances, which puts median net worth for all families at $192,900. Shown as printed on the slide; do not quote as fact until checked."},
 {k:"half",claim:"On average, half of net worth comes from home equity",status:"flag",
  text:"Per conference slide (Kiplinger/NAR), ⚑ unverified. The Fed's 2022 SCF report says the balance sheet of middle-net-worth families \"is dominated by housing\" and puts the median net housing value of homeowners at about $201,000 (Box 3 says $200,000). It gives no single 'half of net worth' share."},
 {k:"x44",claim:"Average homeowner net worth is 44× renter net worth",status:"partial",
  text:"Verified for the 2016 SCF only: median net worth was $231,400 for homeowners and $5,200 for renters (2016 dollars), ≈ 44.5×. Later SCF years give different multiples: 2019 $295,500 vs $7,300 ≈ 40× and 2022 $396,200 vs $10,400 ≈ 38× (2022 dollars). These are medians, not averages. Mean net worth in 2022 was $1,530,900 for homeowners and $154,900 for renters, ≈ 10×. Say \"about 38× at the median (Fed SCF 2022)\" or cite the year."},
 {k:"3in5",claim:"3 in 5 don't understand why buying a home is a good investment",status:"flag",
  text:"Per conference slide (Kiplinger/NAR), ⚑ unverified. No primary survey was found for this figure. Do not quote it until the survey (publisher, year, question wording) is identified."}];
R.NW_SRC=[["Federal Reserve — Changes in U.S. Family Finances from 2019 to 2022 (SCF, Oct 2023)","https://www.federalreserve.gov/publications/October-2023-Changes-in-US-Family-Finances-from-2019-to-2022.htm"],
 ["Federal Reserve — Changes in U.S. Family Finances from 2013 to 2016 (SCF bulletin, Sep 2017)","https://www.federalreserve.gov/publications/files/scf17.pdf"],
 ["Kiplinger — Are You Rich? US Net Worth Percentiles (not opened from this session ⚑)","https://www.kiplinger.com/personal-finance/605075/are-you-rich"]];
R.SCF={y2022:{own:396200,rent:10400,ownMean:1530900,rentMean:154900,median:192900},y2019:{own:295500,rent:7300},y2016:{own:231400,rent:5200}};
R.nwDef=()=>({nw:450000,home:700000,mort:362000,save:24000,saveGrow:3,paydown:9000,hMean:3,hVol:5,rMean:7,rVol:15,thrGrow:3,maxY:50,paths:2000,seed:2026});
R.tierOf=nw=>{const v=R.num(nw,0);const t=R.NW_TIERS.find(x=>v>=x.v);const idx=t?R.NW_TIERS.indexOf(t):R.NW_TIERS.length;const next=idx>0?R.NW_TIERS[idx-1]:null;
 return{tier:t||null,label:t?`Top ${t.top}%`:"Below the slide's Top 50% line",next,gap:next?next.v-v:0}};
R.nwSim=(inp={},opt={})=>{const i=Object.assign(R.nwDef(),inp,opt);const N=R.clampPaths(i.paths),rand=R.rng(i.seed),Y=Math.max(1,Math.min(60,Math.round(R.pos(i.maxY,50))));
 const nw0=R.num(i.nw),home0=R.pos(i.home),mort0=R.pos(i.mort),inv0=nw0-(home0-mort0),save=R.num(i.save),sg=R.num(i.saveGrow)/100,pd=R.pos(i.paydown);
 const hm=R.num(i.hMean)/100,hv=R.pos(i.hVol)/100,rm=R.num(i.rMean)/100,rv=R.pos(i.rVol)/100,tg=R.num(i.thrGrow)/100;
 const T=R.NW_TIERS,first=T.map(()=>new Float64Array(N).fill(Infinity)),yr=Array.from({length:Y},()=>new Float64Array(N));
 T.forEach((t,j)=>{if(nw0>=t.v)first[j].fill(0)});
 for(let k=0;k<N;k++){let h=home0,b=mort0,iv=inv0;
  for(let y=1;y<=Y;y++){h*=1+Math.max(-0.95,hm+hv*R.normal(rand));b=Math.max(0,b-pd);const r=Math.max(-0.95,rm+rv*R.normal(rand));iv=iv>0?iv*(1+r):iv;iv+=save*Math.pow(1+sg,y-1);
   const nw=iv+h-b;yr[y-1][k]=nw;const g=Math.pow(1+tg,y);
   for(let j=0;j<T.length;j++)if(first[j][k]===Infinity&&nw>=T[j].v*g)first[j][k]=y}}
 const tiers=T.map((t,j)=>{const a=Float64Array.from(first[j]).sort(),reach=a.filter(x=>isFinite(x)).length/N;return{top:t.top,v:t.v,p10:R.pct(a,.1),p50:R.pct(a,.5),p90:R.pct(a,.9),reach}});
 return{N,Y,seed:i.seed,i,inv0,eq0:home0-mort0,eqShare:nw0>0?(home0-mort0)/nw0*100:null,tiers,band:yr.map(R.bands),tier:R.tierOf(nw0)}};

/* =====================================================================================================
   FORMULAS (copyable, with live numbers)
   ===================================================================================================== */
const $=x=>x==null||!isFinite(x)?"—":(x<0?"−":"")+"$"+Math.abs(Math.round(x)).toLocaleString("en-US");
const $2=x=>x==null||!isFinite(x)?"—":(x<0?"−":"")+"$"+Math.abs(x).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const pc=(x,d=2)=>x==null||!isFinite(x)?"—":(+x).toFixed(d)+"%";
const mo=x=>x==null?"—":!isFinite(x)?"never (payment ≤ interest)":Math.ceil(x)+" months ("+(Math.ceil(x)/12).toFixed(1)+" yrs)";
R.fmt={$,$2,pc,mo};
R.cashFx=c=>{const r=c.origRate/1200;return[
 ["Monthly P&I (amortizing payment)","P&I = L·r / (1 − (1 + r)^−n), r = annual rate ÷ 12, n = months",`${$(c.origLoan)}·${(r).toFixed(6)} / (1 − (1 + ${(r).toFixed(6)})^−${c.origN}) = ${$2(c.piCalc)} ≈ ${$(c.piCalc)}${c.piGiven?` (you entered ${$2(c.pi)} — used instead)`:""}`],
 ["Equity","Equity = Value − Balance",`${$(c.value)} − ${$(c.bal)} = ${$(c.equity)}`],
 ["LTV (current)","LTV = Balance ÷ Value",`${$(c.bal)} ÷ ${$(c.value)} = ${pc(c.ltv,2)} ≈ ${pc(c.ltv,0)}`],
 ["Amortized balance check","B_k = L(1+r)^k − P·((1+r)^k − 1)/r",`k = ${Math.round(c.yearsAgo*12)} → ${$(c.amortBal)} (slide/entered balance ${$(c.bal)}; the input balance is used)`],
 ["Total monthly outflow","Outflow = P&I + T&I + Σ debt payments",`${$2(c.pi)} + ${$(c.ti)} + ${$(c.debtPay)} = ${$(c.outflow)}`],
 ["New loan amount","New loan = Balance + Σ payoffs + closing costs + extra cash",`${$(c.bal)} + ${$(c.payoff)} + ${$(c.closing)} + ${$(c.cashOut)} = ${$(c.newLoan)}`],
 ["New LTV and cap","New LTV = New loan ÷ Value; max loan = Value × cap",`${$(c.newLoan)} ÷ ${$(c.value)} = ${pc(c.newLTV,1)}; ${$(c.value)} × ${c.capPct}% = ${$(c.maxLoan)} → ${c.capOK?"within cap":"OVER cap"}`],
 ["New P&I","P&I = L·r / (1 − (1 + r)^−n)",`${$(c.newLoan)} at ${pc(c.newRate,3)} for ${c.newN} months = ${$2(c.newPI)}`],
 ["New PITI","PITI = new P&I + T&I",`${$2(c.newPI)} + ${$(c.ti)} = ${$(c.newPITI)}`],
 ["Monthly cash-flow change","Δ = current outflow − (new PITI + debts not paid off)",`${$(c.outflow)} − ${$(c.after)} = ${$(c.change)}`],
 ["DTI","Front = housing ÷ gross income; Back = all debt payments ÷ gross income",c.income?`front ${pc(c.dti.frontB,1)} → ${pc(c.dti.frontA,1)}; back ${pc(c.dti.backB,1)} → ${pc(c.dti.backA,1)} (income ${$(c.income)}/mo)`:"enter gross monthly income"],
 ["Blended rate (all current debt)","Blended = Σ(balance × rate) ÷ Σ balance",`(${[{bal:c.bal,rate:c.rate},...c.inc].map(d=>`${$(d.bal)}×${pc(d.rate,2)}`).join(" + ")}) ÷ ${$([{bal:c.bal},...c.inc].reduce((s,d)=>s+d.bal,0))} = ${pc(c.blended,3)} vs new ${pc(c.newRate,3)}`],
 ["APR estimate (new loan)","Solve r: Amount financed = Σ P&I/(1+r)^t, APR = 12r",`amount financed ${$(c.newLoan-c.closing)} (closing costs treated as prepaid finance charges ⚑) → APR est. ${pc(c.apr,3)}`],
 ["Cost of stretching short-term debt","Interest = P&I × n − principal",`${$(c.stretchD)} over ${c.newN} months at ${pc(c.newRate,3)}: ${$2(c.stretchPI)} × ${c.newN} − ${$(c.stretchD)} = ${$(c.stretchInt)} vs ${$(c.schedDebtInt)} if paid as scheduled`],
 ["Simple breakeven","Months = closing costs ÷ monthly savings",c.simpleBE!=null?`${$(c.closing)} ÷ ${$(c.change)} = ${c.simpleBE.toFixed(1)} months — cash-flow only; ignores the higher rate on the existing balance`:"no monthly savings"],
 ["True cost crossover month","First m where cumulative interest+costs(cash-out) > cumulative interest(keep)",c.cross?`month ${c.cross}`:"cash-out never costs more within 30 years"],
 ["To come out ahead","Find x: interest(new loan, payment P&I + x) ≤ interest(keep as scheduled)",c.needA==null?"not reachable":`x = ${$(c.needA)}/mo extra principal (you have ${$(Math.max(0,c.change))}/mo of savings)`]]};
R.levFx=L=>{const b=L.base.rows[L.N-1],bb=L.basic.rows[L.N-1];return[
 ["Investment profit (1 yr)","Profit = Cash × return",`${$(L.down)} × ${pc(L.invRet,1)} = ${$(L.invProfit)}`],
 ["Down payment","Down = Price × down %",`${$(L.price)} × ${pc(R.num(L.i.downPct),1)} = ${$(L.down)}`],
 ["Home gain (1 yr)","Gain = Price × appreciation",`${$(L.price)} × ${pc(L.appr,1)} = ${$(L.homeGain)}`],
 ["Leverage ROI","ROI = (Price × appreciation) ÷ down payment",`${$(L.homeGain)} ÷ ${$(L.down)} = ${pc(L.roi,1)}`],
 ["Leverage multiple","Multiple = Price ÷ down = 1 ÷ down %",`${$(L.price)} ÷ ${$(L.down)} = ${(L.mult||0).toFixed(1)}× → ${pc(L.appr,1)} × ${(L.mult||0).toFixed(1)} = ${pc(L.roi,1)}`],
 ["Down market (1 yr)","Loss = Price × (−5%) ÷ down",`${$(L.price)} × ${pc(R.num(L.i.downAppr),1)} = ${$(L.dnGain1)} → ${pc(L.dnRoi1,1)} of the cash`],
 [`Multi-year (year ${L.N})`,"Value_N = Price × Π(1 + a_y); Gain = Value_N − Price",`${$(L.price)} → ${$(bb.value)}; gain ${$(bb.apprGain)}; investment ${$(L.cashIn)} × ((1 + ${pc(L.invRet,1)})^${L.N} − 1) = ${$(L.inv[L.N-1])}`],
 ["All-in net gain","Net = appreciation − (interest + taxes + insurance + MI + maintenance) + rent avoided − buy costs − selling costs",L.i.allIn?`${$(b.apprGain)} − (${$(b.cumInt)} + ${$(b.cumTax)} + ${$(b.cumIns)} + ${$(b.cumMI)} + ${$(b.cumMaint)}) + ${$(b.cumRent)} − ${$(L.base.buy)} − ${$(b.sellCost)} = ${$(b.net)}; principal paid ${$(b.cumPrin)} (your own cash, kept as equity)`:"switch on All-in to see it"],
 ["Cash-on-cash ROI","ROI = Net ÷ (down + buy costs); annualized = (1 + ROI)^(1/N) − 1",`${$(b.net)} ÷ ${$(b.cashIn)} = ${pc(b.roi,1)}; annualized ${pc(b.ann,2)}`],
 ["Mortgage P&I / APR",`P&I = L·r / (1 − (1 + r)^−n)`,`${$(L.base.loan)} at ${pc(R.num(L.i.rate),3)} = ${$2(L.base.pi)}/mo · APR est. ${pc(L.apr,3)} (lender fees ${pc(R.num(L.i.fees),2)} of loan ⚑)`],
 ["Monte Carlo draws","a_y ~ Normal(μ_home, σ_home), s_y ~ Normal(μ_stock, σ_stock), floored at −95%","seeded mulberry32 + Box–Muller; percentiles P10/P50/P90 across paths"]]};
R.nwFx=(i,r)=>[
 ["Where the client falls","Tier = highest slide threshold ≤ net worth",`${$(R.num(i.nw))} → ${r.tier.label}${r.tier.next?`; ${$(r.tier.gap)} to Top ${r.tier.next.top}%`:""}`],
 ["Home-equity share","Share = (Home value − mortgage) ÷ net worth",`(${$(R.num(i.home))} − ${$(R.num(i.mort))}) ÷ ${$(R.num(i.nw))} = ${pc(r.eqShare,1)}`],
 ["Investable start","Investable = Net worth − home equity",`${$(R.num(i.nw))} − ${$(r.eq0)} = ${$(r.inv0)}`],
 ["Yearly step","Home_y = Home_{y−1}(1 + h_y); Mortgage_y = max(0, Mortgage_{y−1} − paydown); Inv_y = Inv_{y−1}(1 + r_y) + Savings·(1 + g)^{y−1}",`h ~ N(${pc(R.num(i.hMean),1)}, ${pc(R.num(i.hVol),1)}), r ~ N(${pc(R.num(i.rMean),1)}, ${pc(R.num(i.rVol),1)}), savings ${$(R.num(i.save))}/yr growing ${pc(R.num(i.saveGrow),1)}, paydown ${$(R.num(i.paydown))}/yr`],
 ["Net worth","NW_y = Inv_y + Home_y − Mortgage_y","per path, per year"],
 ["Moving thresholds","Threshold_y = Threshold × (1 + t)^y",`t = ${pc(R.num(i.thrGrow),1)} ⚑ assumption (wealth thresholds rise over time)`],
 ["Years to tier","first y with NW_y ≥ Threshold_y; P10/P50/P90 across paths",`${r.N.toLocaleString()} paths, seed ${r.seed}`]];
R.fxText=(title,rows)=>title+"\n"+rows.map(([a,b,c])=>`• ${a}\n  ${b}\n  = ${c}`).join("\n");
G.CMAS=R;
})(typeof window!=="undefined"?window:globalThis);
