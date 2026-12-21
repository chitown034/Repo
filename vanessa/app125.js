/* app125: CMA Advisor — Loan Advisor tabs for the conference-slide tools (engine: CMAS in app124):
   cmas_cashout "Cash-In on Cash-Out", cmas_lev "Power of Leverage (3% > 10%)", cmas_nw "Net Worth Tiers".
   Each tab has three panels: Calculator · Formulas (every formula with live numbers, copyable) · Simulations (sliders, seeded Monte Carlo).
   Client-facing text is DRAFT and carries NMLS 2449246, PPFC NMLS 1921615, Equal Housing Opportunity, "Illustrative, not a quote",
   APR next to any rate, and "educational, not tax/investment advice". Concept presented at an MBS Highway session; no branding copied. */
(function(R){
if(typeof ADV_T==="undefined"||!R)return;
const F=R.fmt,$=F.$,$2=F.$2,pc=F.pc,mo=F.mo,N=R.num;
const NM=typeof ADV_NMLS!=="undefined"?ADV_NMLS:"Steven Shearrill · NMLS 2449246 · Patriot Pacific Financial Corp · NMLS 1921615 · Equal Housing Opportunity";
R.NM=NM;
R.foot=(extra="")=>`<p class="adv-note cmas-foot"><b>${R.ILL}</b> Rates are shown with an APR estimate; your Loan Estimate governs. ${esc(R.EDU)} ${extra}<br>Never chosen or ranked by loan officer compensation (12 CFR 1026.36(e)). ${esc(R.SRC_NOTE)}<br>${esc(NM)}</p>`;
R.FOOT_TXT=`${R.ILL} Rates shown with APR estimates; your Loan Estimate governs. ${R.EDU}\n${R.SRC_NOTE}\n${NM}`;
try{if(typeof document!=="undefined"&&!document.getElementById("cmas_css")){const st=document.createElement("style");st.id="cmas_css";st.textContent=".cmas-tl td,.cmas-tl th{white-space:normal!important;text-align:left!important;vertical-align:top}.cmas-tl td:first-child{min-width:120px;font-weight:600}.cmas-fx td,.cmas-fx th{vertical-align:top}.cmas-fx code{white-space:normal;font-size:12px}.cmas-rg input[type=range]{width:100%;accent-color:var(--adv-navy)}@media(max-width:560px){.cmas-tl td:first-child{min-width:90px}}";document.head.appendChild(st)}}catch(e){}
const TL=(head,rows)=>advTable(head,rows).replace('class="adv-t"','class="adv-t cmas-tl"');
const VIEWS=[["calc","Calculator"],["fx","Formulas"],["sim","Simulations"]];
const vbar=s=>`<div class="cmas-vbar" role="tablist" aria-label="Panels" style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px">${VIEWS.map(([k,n])=>`<button type="button" role="tab" class="adv-tab ${(s.view||"calc")===k?"on":""}" data-cmv="${k}" aria-selected="${(s.view||"calc")===k}">${n}</button>`).join("")}</div>`;
const rg=(k,label,v,min,max,step,fmt=x=>x)=>`<label class="adv-f cmas-rg"><span>${esc(label)}: <b>${esc(String(fmt(N(v))))}</b></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${esc(String(N(v)))}" aria-label="${esc(label)}"></label>`;
const sec=t=>`<div class="adv-sec">${esc(t)}</div>`;
const fxBlock=(title,rows)=>{const txt=R.fxText(title,rows)+"\n\n"+R.FOOT_TXT;return`<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><b class="sp">Every formula used, with your numbers</b><button type="button" class="btn ghost sm" data-cmcopy>Copy formulas</button></div>
 <div class="adv-tw"><table class="adv-t cmas-fx"><thead><tr><th>Step</th><th style="text-align:left">Formula</th><th style="text-align:left">With your numbers</th></tr></thead><tbody>${rows.map(([a,b,c])=>`<tr><td>${esc(a)}</td><td style="text-align:left;white-space:normal"><code>${esc(b)}</code></td><td style="text-align:left;white-space:normal">${esc(c)}</td></tr>`).join("")}</tbody></table></div>
 <pre class="cmas-pre" style="white-space:pre-wrap;user-select:text;font-size:12px;background:var(--adv-soft);padding:10px;border-radius:8px;max-width:100%;overflow-x:auto" tabindex="0" aria-label="Formulas as text">${esc(txt)}</pre>`};
R.fxCopyText="";
const bandRow=(l,b,f=$)=>`<tr><td>${l}</td><td>${f(b.p10)}</td><td>${f(b.p50)}</td><td>${f(b.p90)}</td></tr>`;
const yrs=x=>x==null?"—":isFinite(x)?(x===0?"already there":x+" yrs"):"not within horizon";
const timed=fn=>{const t=(typeof performance!=="undefined"?performance:Date).now();const r=fn();r.ms=Math.round((typeof performance!=="undefined"?performance:Date).now()-t);return r};
const bind=(s,re,save)=>{$$("[data-cmv]").forEach(b=>b.onclick=()=>{s.view=b.dataset.cmv;save();re()});
 $$("[data-cmcopy]").forEach(b=>b.onclick=()=>{const p=document.querySelector(".cmas-pre");copy(p?p.textContent:"")})};
const yl=n=>Array.from({length:n+1},(_,i)=>"Y"+i);

/* ================================= 1) CASH-IN ON CASH-OUT ================================= */
ADV_T.push({id:"cmas_cashout",g:"CMA Advisor",n:"Cash-In on Cash-Out",kw:"cash-in on cash-out cash out refinance debt consolidation car payment revolving credit card blended rate heloc second mortgage keep 3.5% re-accumulate debt monte carlo cma advisor slide",
 d:()=>Object.assign(R.cashDef(),{view:"calc"}),
 f:s=>{const sim=s.view==="sim";const D=s.debts||[];return`${vbar(s)}<div class="adv-form">
  ${sec("Today — slide example (edit any field)")}
  ${advF("purchase","Original purchase price",s.purchase)}${advF("yearsAgo","Years ago",s.yearsAgo)}${advF("origLoan","Original loan",s.origLoan)}${advF("origRate","Original rate %",s.origRate)}${advF("origTerm","Original term (yrs)",s.origTerm)}
  ${advF("value","Today's value",s.value)}${advF("bal","Remaining balance",s.bal)}${advF("rate","Current note rate %",s.rate)}${advF("pi","P&I (blank = computed)",s.pi,{ph:"auto"})}${advF("ti","Taxes & insurance /mo",s.ti)}${advF("income","Gross monthly income (demo ⚑)",s.income)}
  ${sec("Debts to pay off — balances and rates are demo defaults; the slide shows payments only ⚑")}
  ${[0,1,2].map(j=>{const d=D[j]||{};return`${advF(`debts.${j}.n`,`Debt ${j+1} name`,d.n,{t:"text"})}${sim?rg(`debts.${j}.bal`,`Debt ${j+1} balance`,d.bal,0,150000,1000,$):advF(`debts.${j}.bal`,`Debt ${j+1} balance`,d.bal)}${advF(`debts.${j}.pay`,`Debt ${j+1} payment /mo`,d.pay)}${advF(`debts.${j}.rate`,`Debt ${j+1} rate %`,d.rate)}${advF(`debts.${j}.inc`,"Pay off with cash-out",d.inc!==false,{chk:1})}`}).join("")}
  ${sec("New loan")}
  ${advF("prog","LTV cap",s.prog,{sel:[["conv","Conventional 80%"],["va","VA 90% (up to 100% ⚑ verify with AE)"],["fha","FHA 80%"],["custom","Custom"]]})}${s.prog==="va"||s.prog==="custom"?advF("cap","Cap % (LTV)",s.cap):""}
  ${sim?rg("newRate","New rate %",s.newRate,4,10,0.125,x=>x.toFixed(3)+"%"):advF("newRate","New rate %",s.newRate)}${advF("newTerm","New term (yrs)",s.newTerm)}${advF("closing","Closing costs (financed)",s.closing)}${advF("cashOut","Extra cash out",s.cashOut)}
  ${sec("Alternatives")}
  ${advF("helRate","HELOC / 2nd rate % (demo ⚑)",s.helRate)}${advF("helTerm","2nd lien term (yrs)",s.helTerm)}${advF("helCost","2nd lien costs",s.helCost)}${sim?rg("redirect","Savings redirected to principal",s.redirect,0,100,5,x=>x+"%"):advF("redirect","Savings redirected to principal %",s.redirect)}
  ${sim?`${sec("Monte Carlo — re-accumulating debt (assumptions ⚑, not forecasts)")}${rg("sim.p","Chance per year of running balances back up",s.sim.p,0,100,5,x=>x+"%")}${rg("sim.lo","Re-accumulated amount — low (% of debt paid off)",s.sim.lo,0,150,5,x=>x+"%")}${rg("sim.hi","Re-accumulated amount — high",s.sim.hi,0,150,5,x=>x+"%")}${advF("sim.rate","Rate on new balances %",s.sim.rate)}${advF("sim.payPct","Payment (% of new balance /mo)",s.sim.payPct)}${advF("sim.years","Horizon (yrs)",s.sim.years)}${advF("sim.paths","Paths",s.sim.paths)}${advF("sim.seed","Seed",s.sim.seed)}`:""}
 </div>`},
 o:s=>{const c=R.cashout(s),v=s.view||"calc";
  if(v==="fx")return fxBlock("Cash-In on Cash-Out — formulas",R.cashFx(c))+R.foot();
  const sc=c.sc,heAPR=R.apr(c.helAmt-c.helCost,c.helPI,c.helN);
  const altRows=[["Keep the "+pc(c.rate,2)+" first, pay debts as scheduled",sc.A,c.pi+c.debtPay,0],["Keep the first, pay debts down directly (same "+$(c.pi+c.debtPay)+"/mo budget, highest rate first)",sc.A2,c.pi+c.debtPay,0],
   [`HELOC / second lien ${pc(c.helRate,2)} (APR est. ${pc(heAPR,2)}) for ${$(c.helAmt)}, keep the first`,sc.C,c.pi+c.helPI+c.keepPay,c.helCost],[`Cash-out refi ${pc(c.newRate,3)} (APR est. ${pc(c.apr,3)}), minimum payment`,sc.B,c.newPI+c.keepPay,0],[`Cash-out refi + ${Math.round(c.red*100)}% of savings to principal`,sc.D,c.newPI+c.extra+c.keepPay,0]];
  const best=Math.min(...altRows.map(r=>r[1].total));
  if(v==="sim"){const S=timed(()=>R.cashSim(s)),Y=30,pick=a=>Array.from({length:Y+1},(_,y)=>a[Math.min(y*12,a.length-1)]);
   return`<div class="adv-warn">Simulations use your inputs and seeded random draws. Probabilities are assumptions ⚑ you set, not forecasts. ${S.N.toLocaleString()} paths · seed ${esc(String(S.seed))} · computed in ${S.ms} ms.</div>
   <h4 style="margin:10px 0 4px">Total cost over time — cumulative interest + costs</h4>
   ${advLine([{name:"Keep 3.5% + pay debts as scheduled",vals:pick(sc.A.cost),color:"var(--good)"},{name:"Cash-out refi",vals:pick(sc.B.cost),color:"var(--bad)"},{name:"HELOC / 2nd lien",vals:pick(sc.C.cost),color:"var(--adv-gold)"},{name:"Cash-out + savings to principal",vals:pick(sc.D.cost),color:"var(--adv-navy)",dash:1}],yl(Y),{h:220})}
   <h4 style="margin:10px 0 4px">Debt remaining</h4>
   ${advLine([{name:"Keep as scheduled",vals:pick(sc.A.debt),color:"var(--good)"},{name:"Keep + pay down directly",vals:pick(sc.A2.debt),color:"var(--mut)",dash:1},{name:"Cash-out refi",vals:pick(sc.B.debt),color:"var(--bad)"},{name:"HELOC / 2nd",vals:pick(sc.C.debt),color:"var(--adv-gold)"},{name:"Cash-out + redirect",vals:pick(sc.D.debt),color:"var(--adv-navy)",dash:1}],yl(Y),{h:200})}
   <h4 style="margin:12px 0 4px">Monte Carlo — what if balances run back up after the cash-out? (${S.H} years)</h4>
   <div class="adv-kpis">${advK((S.pReacc*100).toFixed(1)+"%","paths that re-accumulated debt","bad")}${advK((S.pWorse*100).toFixed(1)+"%","paths ending with more total debt than keeping the "+pc(c.rate,1)+" first (as scheduled)")}${advK((S.pWorse2*100).toFixed(1)+"%","paths ending with more debt than paying debts down directly")}</div>
   ${advTable(["At year "+S.H,"P10","P50","P90"],[["Cash-out path: interest paid (with re-accumulation)",S.cost],["Cash-out path: total debt left",S.debt]].map(([l,b])=>[l,$(b.p10),$(b.p50),$(b.p90)]))}
   ${advTable(["Deterministic comparison at year "+S.H,"Interest + costs","Debt left"],[["Keep first, pay debts as scheduled",$(S.keepCost),$(S.keepDebt)],["Keep first, pay debts down directly",$(S.rollCost),$(S.rollDebt)],["Cash-out + redirect, no re-accumulation",$(S.cleanCost),$(S.cleanDebt)]])}
   <p class="adv-note">Model: each year, with the chance you set, the client runs consumer balances back up once, to a random share (between your low and high) of the debt that was paid off, at the rate you set, repaid at the payment % you set. The cash-out loan keeps its payment (plus the redirected savings). Seeded, so the same inputs give the same answer.</p>${R.foot()}`}
  /* calculator */
  const slide=Math.round(c.pi)===1796&&Math.round(c.outflow)===6330&&c.equity===338000&&Math.round(c.ltv)===52;
  return`<div class="adv-kpis">${advK($(c.pi),"Current P&I ("+pc(c.rate,2)+" note rate, existing loan)")}${advK($(c.outflow),"Total monthly outflow","navy")}${advK($(c.equity),"Current equity")}${advK(pc(c.ltv,0),"Current LTV")}</div>
  <p class="sm mut">Slide example check: P&amp;I $1,796 · taxes &amp; insurance $1,034 · car $1,500 · revolving $2,000 · outflow $6,330 · equity $338,000 · LTV 52% — ${slide?"✔ reproduced":"inputs changed from the slide"}. Appreciation since purchase ${$(c.appreciation)}. The balance amortized from ${$(c.origLoan)} at ${pc(c.origRate,2)} would be about ${$(c.amortBal)} after ${c.yearsAgo} years; the entered balance is used.</p>
  <div class="adv-kpis">${advK($(c.newLoan),"New loan amount")}${advK($(c.newPITI),`New PITI (${pc(c.newRate,3)}, APR est. ${pc(c.apr,3)})`)}${advK((c.change>=0?"+":"")+$(c.change),"Monthly cash-flow change",c.change>=0?"good":"bad")}${advK(pc(c.newLTV,1),`New LTV (cap ${c.capPct}%) ${c.capOK?"✔":"✖ over cap"}`,c.capOK?"":"bad")}</div>
  ${c.income?advTable(["DTI","Today","After cash-out"],[["Front-end (housing)",pc(c.dti.frontB,1),pc(c.dti.frontA,1)],["Back-end (all debts)",pc(c.dti.backB,1),pc(c.dti.backA,1)]]):""}
  ${c.capOK?"":`<div class="adv-warn">The new loan ${$(c.newLoan)} is over the ${c.capPct}% cap (${$(c.maxLoan)}). Pay off less, or bring cash.</div>`}
  <p class="adv-note">${esc(c.capNote)}</p>
  <h4 style="margin:14px 0 4px">The honest trade-offs, side by side</h4>
  ${TL(["Question","Answer"],[
   ["Blended rate of all current debt vs new rate",`${pc(c.blended,3)} blended today (consumer debts alone ${pc(c.consBlend,2)}) vs ${pc(c.newRate,3)} new — ${c.blended<c.newRate?"the new rate is HIGHER than what you pay on average today":"the new rate is lower than today's blended rate"}`],
   ["Total interest over the remaining horizon",`Keep: ${$(c.keepInt)} (debt-free in ${mo(sc.A.months)}) · Cash-out: ${$(c.cashInt)} over ${c.newN} months`],
   ["Cost of stretching short-term debt over "+(c.newN/12)+" years",`${$(c.stretchD)} of car/card debt at ${pc(c.newRate,3)} for ${c.newN} months costs ${$(c.stretchInt)} interest vs ${$(c.schedDebtInt)} if paid on schedule`],
   ["Cost of re-pricing the existing first mortgage",`${$(c.bal)} moves from ${pc(c.rate,2)} to ${pc(c.newRate,3)}: ${$(c.mortPartInt)} interest over a new ${c.newN/12}-year term vs ${$(c.keepMortInt)} if kept`],
   ["What it takes to come out ahead",c.needA==null?"Not reachable with extra principal alone at this rate.":c.needA===0?"The cash-out already costs less interest than keeping the first.":`Pay at least ${$(c.needA)}/mo extra principal on the new loan to match keeping the first as scheduled${c.needA2!=null?`; ${$(c.needA2)}/mo to match paying debts down directly`:""}. Monthly savings available: ${$(Math.max(0,c.change))}.`],
   ["Breakeven",c.simpleBE!=null?`Simple cash-flow breakeven ${c.simpleBE.toFixed(1)} months (closing ÷ savings). True cost crossover: ${c.cross?`month ${c.cross} — from then on, cumulative interest + costs are higher than keeping the first`:"none within 30 years"}.`:"No monthly savings."]])}
  <h4 style="margin:14px 0 4px">Alternatives</h4>
  ${advTable(["Path","P&I + debt payments today","Upfront","Debt-free","Total interest + costs"],altRows.map(([n,r,p,u])=>[esc(n),$(p),$(u),mo(r.months),$(r.total)]),r=>"")}
  <p class="sm">Lowest total cost: <b>${esc(altRows.find(r=>r[1].total===best)[0])}</b>. A HELOC is usually variable-rate (often interest-only during the draw) ⚑ — the fixed 2nd-lien amortization here is a simplification; verify product terms with the AE.</p>
  <div class="adv-warn" role="note"><b>⚠ Risk: re-accumulating debt.</b> Paying off cards and a car with home equity only helps if the balances stay at zero. If the cards run back up, the client has the bigger mortgage and the debt again, and the home now secures what used to be unsecured debt. Ask about the cause of the debt, close or lower limits where sensible, and see the Simulations panel.</div>
  ${R.foot("Tax treatment of mortgage interest on cash-out proceeds used for consumer debt is limited — consult a CPA.")}`},
 b:bind,
 txt:s=>{const c=R.cashout(s);return`DRAFT — Cash-in on cash-out review\nToday: P&I ${$(c.pi)} + T&I ${$(c.ti)} + debts ${$(c.debtPay)} = ${$(c.outflow)}/mo; equity ${$(c.equity)}; LTV ${pc(c.ltv,0)}\nCash-out: new loan ${$(c.newLoan)} at ${pc(c.newRate,3)} (APR est. ${pc(c.apr,3)}), PITI ${$(c.newPITI)}, change ${$(c.change)}/mo, LTV ${pc(c.newLTV,1)}\nBlended rate today ${pc(c.blended,3)} vs new ${pc(c.newRate,3)}\nTotal interest: keep ${$(c.keepInt)} · cash-out ${$(c.cashInt)} · HELOC/2nd ${$(c.sc.C.total)} · cash-out + redirect ${$(c.sc.D.total)}\nRisk: re-accumulating debt.\n${R.FOOT_TXT}`}});

/* ================================= 2) POWER OF LEVERAGE ================================= */
ADV_T.push({id:"cmas_lev",g:"CMA Advisor",n:"Power of Leverage (3% > 10%)",kw:"power of leverage 3% beats 10% down payment appreciation return on cash investment account stocks monte carlo all-in carrying costs rent avoided down market cma advisor slide",
 d:()=>Object.assign(R.levDef(),{view:"calc"}),
 f:s=>{const sim=s.view==="sim",a=!!s.allIn;return`${vbar(s)}<div class="adv-form">
  ${sec("Slide example (edit any field)")}
  ${advF("price","Home price",s.price)}${advF("downPct","Down payment %",s.downPct)}${advF("invRet","Investment account return %/yr",s.invRet)}${advF("appr","Home appreciation %/yr",s.appr)}
  ${sim?rg("years","Years",s.years,1,30,1,x=>x+" yrs"):advF("years","Years (1–30)",s.years)}${advF("downAppr","Down-market appreciation %/yr",s.downAppr)}${advF("allIn","All-in costs (carrying, principal, buy/sell)",a,{chk:1})}
  ${a?`${sec("All-in costs (demo defaults ⚑ — use the client's numbers)")}${advF("rate","Mortgage rate %",s.rate)}${advF("term","Term (yrs)",s.term)}${advF("fees","Lender fees % of loan (for APR)",s.fees)}${advF("taxPct","Property tax % of price",s.taxPct)}${advF("taxGrow","Tax growth %/yr",s.taxGrow)}${advF("insYr","Insurance $/yr",s.insYr)}${advF("miPct","MI %/yr (until 78% LTV)",s.miPct)}${advF("maintPct","Maintenance % of value/yr",s.maintPct)}${advF("rent","Rent avoided $/mo",s.rent)}${advF("rentGrow","Rent growth %/yr",s.rentGrow)}${advF("buyPct","Buyer closing costs % of price",s.buyPct)}${advF("sellPct","Selling costs % of value",s.sellPct)}`:""}
  ${sim?`${sec("Monte Carlo assumptions ⚑ — assumptions, not forecasts")}${advF("sim.hMean","Home appreciation mean %",s.sim.hMean)}${advF("sim.hVol","Home volatility %",s.sim.hVol)}${advF("sim.sMean","Stock return mean %",s.sim.sMean)}${advF("sim.sVol","Stock volatility %",s.sim.sVol)}${advF("sim.paths","Paths",s.sim.paths)}${advF("sim.seed","Seed",s.sim.seed)}`:""}
 </div>`},
 o:s=>{const L=R.leverage(s),v=s.view||"calc",Y=L.N,b=L.base.rows,dn=L.dn.rows;
  const edu=`<div class="adv-warn" role="note"><b>Educational only — not investment advice.</b> No guarantee of appreciation or returns; past appreciation doesn't predict future appreciation. Leverage magnifies losses as well as gains.</div>`;
  if(v==="fx")return edu+fxBlock("Power of Leverage — formulas",R.levFx(L))+R.foot();
  const rateLine=s.allIn?`<p class="sm">Mortgage ${$(L.base.loan)} at ${pc(N(s.rate),3)} (APR est. ${pc(L.apr,3)}), P&amp;I ${$(L.base.pi)}/mo.</p>`:"";
  if(v==="sim"){const S=timed(()=>R.levSim(s));const hb=S.home.nw,sb=S.stock.nw,lab=Array.from({length:Y},(_,y)=>"Y"+(y+1));
   const dnNW=dn.map(r=>L.cashIn+r.net+(s.allIn?r.cumPrin:0));
   return edu+`<div class="adv-warn">Monte Carlo: home appreciation ~ Normal(${pc(N(S.S.hMean),1)}, ${pc(N(S.S.hVol),1)}), stocks ~ Normal(${pc(N(S.S.sMean),1)}, ${pc(N(S.S.sVol),1)}) per year — default assumptions ⚑, not forecasts. ${S.N.toLocaleString()} paths · seed ${esc(String(S.seed))} · ${S.ms} ms · ${s.allIn?"all-in costs ON":"appreciation only (all-in OFF)"}.</div>
   ${Y>1?`<h4 style="margin:10px 0 4px">Net worth from the same ${$(S.cashIn)} — P10 / P50 / P90 bands</h4>${advLine([{name:"Home P90",vals:hb.map(x=>x.p90),color:"var(--adv-navy)",dash:1},{name:"Home P50",vals:hb.map(x=>x.p50),color:"var(--adv-navy)"},{name:"Home P10",vals:hb.map(x=>x.p10),color:"var(--adv-navy)",dash:1},{name:"Stocks P90",vals:sb.map(x=>x.p90),color:"var(--adv-gold)",dash:1},{name:"Stocks P50",vals:sb.map(x=>x.p50),color:"var(--adv-gold)"},{name:"Stocks P10",vals:sb.map(x=>x.p10),color:"var(--adv-gold)",dash:1},{name:`Down market (${pc(N(s.downAppr),0)}/yr)`,vals:dnNW,color:"var(--bad)"}],lab,{h:240})}`:"<p class='sm mut'>Set Years above 1 to see the bands over time.</p>"}
   <div class="adv-kpis">${advK((S.pBeat*100).toFixed(1)+"%","paths where the home beat stocks at year "+Y)}${advK((S.pLoss*100).toFixed(1)+"%","paths where the home lost money at year "+Y,"bad")}</div>
   <h4 style="margin:10px 0 4px">Distribution at year ${Y}</h4><p class="sm mut">All-in: the owner also pays principal from their own pocket each month; a renter could invest that money instead — compare net worth with that in mind.</p>
   <table class="adv-t"><thead><tr><th></th><th>P10</th><th>P50</th><th>P90</th></tr></thead><tbody>${bandRow("Home — cash-on-cash ROI (excl. principal paid)",S.home.roi[Y-1],x=>pc(x,1))}${bandRow("Stocks — return on the same cash",S.stock.roi[Y-1],x=>pc(x,1))}${bandRow("Home — net worth from the cash (incl. principal paid"+(s.allIn?"":", n/a")+")",S.home.nw[Y-1])}${bandRow("Stocks — account value",S.stock.nw[Y-1])}</tbody></table>
   <h4 style="margin:10px 0 4px">Year by year (deterministic, ${pc(L.appr,1)} appreciation)</h4>
   ${advTable(["Year","Home value","Net gain","ROI on cash","Annualized","Investment gain","Down-market gain"],b.map((r,y)=>[r.y,$(r.value),$(r.net),pc(r.roi,1),pc(r.ann,1),$(L.inv[y]),$(dn[y].net)]))}
   ${R.foot()}`}
  return edu+`<div class="cmas-two" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">
   <div class="adv-k"><div class="l">Investment account</div><div class="v">${$(L.invProfit)}</div><div class="l">${$(L.down)} × ${pc(L.invRet,1)} = ${$(L.invProfit)} profit · ${pc(L.invRet,0)} on cash</div></div>
   <div class="adv-k navy"><div class="l">Same cash as a ${pc(N(s.downPct),0)} down payment</div><div class="v">${$(L.homeGain)}</div><div class="l">${$(L.price)} × ${pc(L.appr,1)} = ${$(L.homeGain)} · ${pc(L.roi,0)} return on cash (${(L.mult||0).toFixed(0)}× leverage)</div></div>
   <div class="adv-k bad"><div class="l">Down market (${pc(N(s.downAppr),0)})</div><div class="v">${$(L.dnGain1)}</div><div class="l">${pc(L.dnRoi1,0)} of the cash — leverage magnifies losses too</div></div></div>
  <p class="sm mut">Slide example check: $60,000 × 10% = $6,000; $600,000 × 3% = $18,000 = 30% on $60,000 — ${Math.round(L.invProfit)===6000&&Math.round(L.homeGain)===18000&&Math.round(L.roi)===30?"✔ reproduced":"inputs changed from the slide"}. That headline ignores interest, taxes, insurance, MI, maintenance, rent you no longer pay, and buy/sell costs — switch on <b>All-in</b>.</p>
  ${rateLine}
  ${s.allIn?`<div class="adv-kpis">${advK($(b[Y-1].net),`All-in net gain, year ${Y}`,b[Y-1].net>=0?"good":"bad")}${advK(pc(b[Y-1].roi,1),"Cash-on-cash ROI (on "+$(L.cashIn)+")")}${advK($(b[Y-1].cumPrin),"Principal paid (your cash, kept as equity)")}${advK($(L.inv[Y-1]),"Same cash invested at "+pc(L.invRet,0))}</div>
   ${advTable(["Through year "+Y,"Amount"],[["Appreciation",$(b[Y-1].apprGain)],["− Interest",$(b[Y-1].cumInt)],["− Property taxes",$(b[Y-1].cumTax)],["− Insurance",$(b[Y-1].cumIns)],["− Mortgage insurance",$(b[Y-1].cumMI)],["− Maintenance",$(b[Y-1].cumMaint)],["+ Rent avoided",$(b[Y-1].cumRent)],["− Buyer closing costs",$(L.base.buy)],["− Selling costs",$(b[Y-1].sellCost)],["= Net gain",$(b[Y-1].net)]])}`:""}
  ${Y>1?`<h4 style="margin:10px 0 4px">${Y} years: gain on the same cash</h4>${advLine([{name:s.allIn?"Home (all-in)":"Home (appreciation only)",vals:[0,...b.map(r=>r.net)],color:"var(--adv-navy)"},{name:"Investment account",vals:[0,...L.inv],color:"var(--adv-gold)"},{name:`Down market ${pc(N(s.downAppr),0)}/yr`,vals:[0,...dn.map(r=>r.net)],color:"var(--bad)",dash:1}],yl(Y),{h:220})}`:`<p class="sm mut">Set Years above 1 to chart the multi-year comparison.</p>`}
  ${R.foot()}`},
 b:bind,
 txt:s=>{const L=R.leverage(s),b=L.base.rows[L.N-1];return`DRAFT — Power of leverage (educational, not investment advice)\nInvestment: ${$(L.down)} × ${pc(L.invRet,1)} = ${$(L.invProfit)}\nHome: ${$(L.price)} × ${pc(L.appr,1)} = ${$(L.homeGain)} → ${pc(L.roi,0)} on ${$(L.down)}\nDown market: ${$(L.dnGain1)} (${pc(L.dnRoi1,0)})\n${s.allIn?`All-in year ${L.N}: net ${$(b.net)} (${pc(b.roi,1)}); mortgage ${pc(N(s.rate),3)} APR est. ${pc(L.apr,3)}\n`:""}No guarantee; past appreciation doesn't predict future appreciation.\n${R.FOOT_TXT}`}});

/* ================================= 3) NET WORTH TIERS ================================= */
ADV_T.push({id:"cmas_nw",g:"CMA Advisor",n:"Net Worth Tiers",kw:"net worth tiers top 1% 2% 5% 10% 50% homeowner vs renter net worth 44x 38x home equity share survey of consumer finances kiplinger nar where does your client fall years to reach cma advisor slide",
 d:()=>Object.assign(R.nwDef(),{view:"calc"}),
 f:s=>{const sim=s.view==="sim";return`${vbar(s)}<div class="adv-form">
  ${sec("Where does your client fall?")}
  ${advF("nw","Client net worth",s.nw)}${advF("home","Home value",s.home)}${advF("mort","Mortgage balance",s.mort)}
  ${sim?`${sec("Projection inputs (assumptions ⚑, not forecasts)")}${advF("save","Savings $/yr",s.save)}${advF("saveGrow","Savings growth %/yr",s.saveGrow)}${advF("paydown","Mortgage principal paid $/yr",s.paydown)}${advF("hMean","Home appreciation mean %",s.hMean)}${advF("hVol","Home volatility %",s.hVol)}${advF("rMean","Investment return mean %",s.rMean)}${advF("rVol","Investment volatility %",s.rVol)}${advF("thrGrow","Tier thresholds grow %/yr",s.thrGrow)}${advF("maxY","Horizon (yrs)",s.maxY)}${advF("paths","Paths",s.paths)}${advF("seed","Seed",s.seed)}`:""}
 </div>`},
 o:s=>{const v=s.view||"calc",t=R.tierOf(s.nw),eq=N(s.home)-N(s.mort),share=N(s.nw)>0?eq/N(s.nw)*100:null;
  if(v==="fx"){const r=R.nwSim(s,{paths:200});return fxBlock("Net Worth Tiers — formulas",R.nwFx(Object.assign(R.nwDef(),s),r))+R.foot()}
  const ladder=`<div class="cmas-ladder" style="display:grid;gap:6px;margin:8px 0">${R.NW_TIERS.map(x=>{const on=t.tier&&t.tier.top===x.top;const w=Math.max(4,Math.log10(x.v/1e5)/Math.log10(11.6e6/1e5)*100);return`<div class="row" style="gap:8px;align-items:center"><b style="min-width:72px">Top ${x.top}%</b><div style="flex:1;min-width:0;background:var(--line);border-radius:6px;height:18px;position:relative"><div style="width:${w.toFixed(1)}%;height:100%;border-radius:6px;background:${on?"var(--good)":"var(--adv-navy)"}"></div></div><span style="min-width:84px;text-align:right">${$(x.v)} ⚑</span></div>`}).join("")}</div>`;
  const ver=`<div class="cmas-ver" style="display:grid;gap:8px">${R.NW_VERIFY.map(x=>`<div class="card" style="padding:8px 10px;margin:0;border-left:4px solid ${x.status==="partial"?"var(--good)":"var(--adv-gold)"}"><b>${esc(x.claim)}</b> <span class="sm">— ${x.status==="partial"?"partly verified":"⚑ unverified"}</span><div class="sm" style="margin-top:4px">${esc(x.text)}</div></div>`).join("")}</div>`;
  if(v==="sim"){const S=timed(()=>R.nwSim(s));const lab=Array.from({length:S.Y},(_,y)=>"Y"+(y+1));
   return`<div class="adv-warn">Projection with seeded random returns — assumptions ⚑ you set, not forecasts. Thresholds are the slide's (⚑ unverified), rising ${pc(N(s.thrGrow),1)}/yr. ${S.N.toLocaleString()} paths · seed ${esc(String(S.seed))} · ${S.ms} ms.</div>
   ${advTable(["Tier (slide ⚑)","Threshold today","P10 (faster)","P50","P90 (slower)","Paths reaching it"],S.tiers.map(x=>[`Top ${x.top}%`,$(x.v),yrs(x.p10),yrs(x.p50),yrs(x.p90),(x.reach*100).toFixed(1)+"%"]))}
   <h4 style="margin:10px 0 4px">Net worth — P10 / P50 / P90</h4>
   ${advLine([{name:"P90",vals:S.band.map(x=>x.p90),color:"var(--adv-navy)",dash:1},{name:"P50",vals:S.band.map(x=>x.p50),color:"var(--adv-navy)"},{name:"P10",vals:S.band.map(x=>x.p10),color:"var(--adv-navy)",dash:1},{name:"Top 10% line (rising)",vals:S.band.map((_,y)=>900000*Math.pow(1+N(s.thrGrow)/100,y+1)),color:"var(--adv-gold)",dash:1}],lab,{h:220})}
   <p class="sm">Home equity is ${pc(S.eqShare,1)} of today's net worth; investable start ${$(S.inv0)}.</p>${R.foot()}`}
  return`<div class="adv-kpis">${advK(esc(t.label),"Client ("+$(N(s.nw))+") on the slide's ladder","navy")}${advK(t.next?$(t.gap):"—",t.next?"to reach Top "+t.next.top+"%":"top of the ladder")}${advK(pc(share,1),"of net worth is home equity ("+$(eq)+")")}</div>
  ${ladder}
  <p class="adv-note">Thresholds as printed on the conference slide (sources shown there: Kiplinger, NAR) ⚑ unverified — see below. Bars use a log scale.</p>
  <h4 style="margin:12px 0 4px">Checking the slide's figures</h4>${ver}
  <p class="sm">Fed SCF medians — 2022: homeowners ${$(R.SCF.y2022.own)} vs renters ${$(R.SCF.y2022.rent)} (${(R.SCF.y2022.own/R.SCF.y2022.rent).toFixed(1)}×) · 2019: ${$(R.SCF.y2019.own)} vs ${$(R.SCF.y2019.rent)} (${(R.SCF.y2019.own/R.SCF.y2019.rent).toFixed(1)}×, 2022 dollars) · 2016: ${$(R.SCF.y2016.own)} vs ${$(R.SCF.y2016.rent)} (${(R.SCF.y2016.own/R.SCF.y2016.rent).toFixed(1)}×, 2016 dollars).</p>
  <ul class="sm">${R.NW_SRC.map(([n,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("")}</ul>
  <h4 style="margin:12px 0 4px">Talk track (DRAFT)</h4>
  <div class="card" style="padding:10px;white-space:pre-wrap;font-size:13px">${esc(R.nwTalk(s))}</div>
  ${R.foot()}`},
 b:bind,
 txt:s=>R.nwTalk(s)});
R.nwTalk=s=>{const t=R.tierOf(s.nw),eq=N(s.home)-N(s.mort),share=N(s.nw)>0?eq/N(s.nw)*100:null;return`DRAFT — talk track, not reviewed by compliance
"For most families, the home is the biggest piece of their balance sheet. The Federal Reserve's 2022 Survey of Consumer Finances found the median homeowner's net worth was about $396,000, versus about $10,000 for renters — roughly 38 times. That's a correlation, not a promise: owners also tend to be older and earn more.
Right now about ${share==null?"—":share.toFixed(0)+"%"} of your net worth (${$(N(s.nw))}) is home equity (${$(eq)}). On the ladder from a conference slide I'll share with you, that's ${t.label.replace("Below the slide's","below the")}${t.next?`, about ${$(t.gap)} from the next step`:""} — I'm still confirming those tier figures, so treat them as rough.
I'm not a financial advisor. What I can do is show you how a mortgage decision affects that balance sheet, and you can take it to your CPA or advisor."
${R.ILL} ${R.EDU}
${NM}`};
/* "CMA Advisor" group right after "CMA Lab" */
try{if(!ADV_GROUPS.includes("CMA Advisor")){const i=ADV_GROUPS.indexOf("CMA Lab");ADV_GROUPS.splice(i>=0?i+1:ADV_GROUPS.length,0,"CMA Advisor")}}catch(e){}
})(typeof CMAS!=="undefined"?CMAS:null);
