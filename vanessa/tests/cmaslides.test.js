/* CMA Advisor conference-slide tools (app124–app127). Playwright, synthetic inputs only.
   node vanessa/tests/cmaslides.test.js http://localhost:8765/vanessa-dashboard.html [screenshot-dir]
   Slide numbers reproduced exactly ($1,796 · $6,330 · $338,000 · 52% · $6,000 · $18,000 · 30%), engine known answers, every formula
   with live numbers and the copy button, seeded simulation determinism + speed (2,000 paths < 300 ms), Monte Carlo sanity limits,
   every tab × panel clean with defaults and blank/zero/negative inputs, compliance lines, ⚑ flags on unverified figures,
   search / ⌘K / Coverage / AI tools, CMA area hooks (when the page has them), 390px light + dark, 1280px. */
const {chromium}=require("playwright");const path=require("path");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";const SHOT=process.argv[3]||"";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const TABS=["cmas_cashout","cmas_lev","cmas_nw"],VIEWS=["calc","fx","sim"];
const BAD=/\bNaN\b|undefined|\bInfinity\b|\[object Object\]/;
const near=(a,b,t=0.01)=>Math.abs(a-b)<=t;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
 const errs=[];p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR|Content Security Policy|favicon/i.test(m.text()))errs.push("console: "+m.text())});
 await p.goto(URL);await p.waitForTimeout(2500);
 const E=(f,a)=>p.evaluate(f,a);
 const go=async(id,view,patch)=>{await E(([id,view,patch])=>{store.set("adv_"+id,null);const s=advS(id);s.view=view||"calc";Object.assign(s,patch||{});store.set("adv_"+id,s);advGo(id)},[id,view,patch||null]);await p.waitForTimeout(250)};
 const out=()=>E(()=>{const o=document.getElementById("adv_out");return o?o.innerText:""});
 ok(await E(()=>typeof CMAS==="object"&&ADV_GROUPS.includes("CMA Advisor")&&ADV_GROUPS.indexOf("CMA Advisor")===ADV_GROUPS.indexOf("CMA Lab")+1),"engine loaded; Loan Advisor group 'CMA Advisor' sits right after 'CMA Lab'");
 /* 1) slide numbers — engine */
 const C=await E(()=>{const c=CMAS.cashout();return{pi:c.pi,out:c.outflow,eq:c.equity,ltv:c.ltv,newLoan:c.newLoan,newPI:c.newPI,piti:c.newPITI,chg:c.change,nltv:c.newLTV,bl:c.blended,apr:c.apr,f:c.dti.frontB,ba:c.dti.backA,amort:c.amortBal,A:c.sc.A.interest,A2:c.sc.A2.interest,B:c.sc.B.interest,need:c.needA,be:c.simpleBE,cross:c.cross,cap:c.capPct,ok:c.capOK}});
 ok(near(C.pi,1796.18)&&Math.round(C.pi)===1796,"P&I = $400,000 at 3.5% over 360 months = $1,796.18 → $1,796");
 ok(Math.round(C.out)===6330,"total monthly outflow $1,796 + $1,034 + $1,500 + $2,000 = $6,330");
 ok(C.eq===338000&&Math.round(C.ltv)===52&&near(C.ltv,51.714,0.001),"equity $700,000 − $362,000 = $338,000; LTV 51.71% → 52%");
 ok(C.newLoan===480000&&near(C.newPI,3274.45)&&Math.round(C.piti)===4308&&Math.round(C.chg)===2022,"new loan $480,000; P&I $3,274.45 at 7.25%; PITI $4,308; cash flow +$2,022/mo");
 ok(near(C.nltv,68.571,0.001)&&C.cap===80&&C.ok,"new LTV 68.57% within the conventional 80% cap");
 ok(near(C.bl,(362000*3.5+60000*7+55000*22)/477000,1e-9),"blended rate = Σ(balance × rate) ÷ Σ balance = 6.073%");
 ok(C.apr>7.25&&C.apr<7.4,"APR estimate above the note rate when closing costs are financed ("+C.apr.toFixed(3)+"%)");
 ok(near(C.f,(1796.18+1034)/15000*100,0.01)&&near(C.ba,4308.45/15000*100,0.05),"front/back DTI before and after");
 ok(C.B>C.A&&C.A2<C.A,"honest trade-off: cash-out costs more total interest than keeping the 3.5% first; paying debts down directly costs least");
 ok(C.need>2000&&C.need<2100&&near(C.be,3000/C.chg,1e-9)&&C.cross===1,"come-out-ahead extra principal ≈ $2,051/mo; simple breakeven = closing ÷ savings; true cost crossover month 1");
 ok(await E(()=>{const c=CMAS.cashout({prog:"va",cap:100});const d=CMAS.cashout({prog:"custom",cap:60});return c.capPct===100&&c.capOK&&d.capPct===60&&!d.capOK}),"LTV cap: VA entered cap (⚑ verify with AE) and custom cap; over-cap flagged");
 const L=await E(()=>{const l=CMAS.leverage();return{inv:l.invProfit,home:l.homeGain,roi:l.roi,dn:l.dnGain1,dr:l.dnRoi1,down:l.down}});
 ok(L.down===60000&&L.inv===6000&&L.home===18000&&near(L.roi,30,1e-9),"leverage: $60,000 × 10% = $6,000; $600,000 × 3% = $18,000 = 30% on cash");
 ok(L.dn===-30000&&near(L.dr,-50,1e-9),"down market −5%: −$30,000 = −50% of the cash (leverage magnifies losses)");
 ok(await E(()=>{const l=CMAS.leverage({years:5});return Math.abs(l.basic.rows[4].apprGain-600000*(Math.pow(1.03,5)-1))<0.01&&Math.abs(l.inv[4]-60000*(Math.pow(1.1,5)-1))<0.01}),"multi-year: compound appreciation and investment growth");
 ok(await E(()=>{const l=CMAS.leverage({allIn:true,years:1});const r=l.base.rows[0];return Math.abs(r.net-(r.apprGain-(r.cumInt+r.cumTax+r.cumIns+r.cumMI+r.cumMaint)+r.cumRent-l.base.buy-r.sellCost))<0.01&&r.net<l.homeGain&&r.cumPrin>0&&l.apr>6.5}),"all-in: net = appreciation − carrying + rent avoided − buy − sell costs; principal reported separately; APR above note");
 ok(await E(()=>CMAS.tierOf(11600000).label==="Top 1%"&&CMAS.tierOf(899999).label==="Top 50%"&&CMAS.tierOf(900000).label==="Top 10%"&&CMAS.tierOf(100).tier===null&&CMAS.tierOf(450000).gap===150000),"net worth tiers: thresholds as on the slide, gap to next tier");
 /* 2) formulas */
 const FX=await E(()=>({c:CMAS.fxText("",CMAS.cashFx(CMAS.cashout())),l:CMAS.fxText("",CMAS.levFx(CMAS.leverage())),n:CMAS.fxText("",CMAS.nwFx(CMAS.nwDef(),CMAS.nwSim({},{paths:200})))}));
 ok(/L·r \/ \(1 − \(1 \+ r\)\^−n\)/.test(FX.c)&&/\$400,000·0\.002917 \/ \(1 − \(1 \+ 0\.002917\)\^−360\) = \$1,796\.18 ≈ \$1,796/.test(FX.c),"formula: P&I = L·r/(1−(1+r)^−n) with $400k, 3.5%, 360 → $1,796");
 ok(/Equity = Value − Balance/.test(FX.c)&&/\$700,000 − \$362,000 = \$338,000/.test(FX.c),"formula: Equity = Value − Balance with numbers");
 ok(/LTV = Balance ÷ Value/.test(FX.c)&&/= 51\.71% ≈ 52%/.test(FX.c),"formula: LTV = Balance ÷ Value → 52%");
 ok(/Blended = Σ\(balance × rate\) ÷ Σ balance/.test(FX.c)&&/6\.073%/.test(FX.c),"formula: blended rate with numbers");
 ok(/Months = closing costs ÷ monthly savings/.test(FX.c)&&/True cost crossover/.test(FX.c)&&/= \$6,330/.test(FX.c)&&/APR est\./.test(FX.c),"formula: breakeven months, crossover, outflow, APR");
 ok(/ROI = \(Price × appreciation\) ÷ down payment/.test(FX.l)&&/\$18,000 ÷ \$60,000 = 30\.0%/.test(FX.l)&&/\$60,000 × 10\.0% = \$6,000/.test(FX.l),"formula: leverage ROI = (Price × appreciation) ÷ down with numbers");
 ok(/Years to tier/.test(FX.n)&&/Threshold_y = Threshold × \(1 \+ t\)\^y/.test(FX.n),"formula: net worth projection and moving thresholds");
 await go("cmas_cashout","fx");{const pre=await E(()=>{const x=document.querySelector(".cmas-pre");return x?{t:x.textContent,us:getComputedStyle(x).userSelect}:null});ok(pre&&/\$1,796/.test(pre.t)&&/NMLS 2449246/.test(pre.t)&&pre.us!=="none","formulas panel: copyable text block with the numbers and NMLS lines");
  await E(()=>{window.__cp=null;window.copy=t=>{window.__cp=t}});await p.click("[data-cmcopy]");const cp=await E(()=>window.__cp);ok(cp&&/Equity = Value − Balance/.test(cp)&&/Illustrative, not a quote/.test(cp),"Copy formulas button copies the full text")}
 /* 3) simulations: determinism, speed, sanity */
 const D=await E(()=>{const a=CMAS.cashSim({},{seed:7}),b=CMAS.cashSim({},{seed:7}),c=CMAS.cashSim({},{seed:8});const l1=CMAS.levSim({years:10,allIn:true},{seed:7}),l2=CMAS.levSim({years:10,allIn:true},{seed:7}),l3=CMAS.levSim({years:10,allIn:true},{seed:9});
  const n1=CMAS.nwSim({seed:7}),n2=CMAS.nwSim({seed:7});const r1=CMAS.rng(42),r2=CMAS.rng(42);const s1=[r1(),r1(),r1()],s2=[r2(),r2(),r2()];
  return{c:JSON.stringify([a.cost,a.debt,a.pReacc])===JSON.stringify([b.cost,b.debt,b.pReacc]),cd:JSON.stringify(a.cost)!==JSON.stringify(c.cost),l:JSON.stringify(l1.home)===JSON.stringify(l2.home)&&JSON.stringify(l1.stock)===JSON.stringify(l2.stock),ld:JSON.stringify(l1.home)!==JSON.stringify(l3.home),n:JSON.stringify(n1.tiers)===JSON.stringify(n2.tiers)&&JSON.stringify(n1.band)===JSON.stringify(n2.band),r:JSON.stringify(s1)===JSON.stringify(s2)&&s1.every(x=>x>=0&&x<1),paths:[a.N,l1.N,n1.N]}});
 ok(D.r,"seeded RNG: same seed → same stream, values in [0,1)");ok(D.c&&D.cd,"cash-out Monte Carlo: same seed → identical; different seed → different");ok(D.l&&D.ld,"leverage Monte Carlo: same seed → identical; different seed → different");ok(D.n,"net-worth Monte Carlo: same seed → identical");ok(D.paths.join()==="2000,2000,2000","default 2,000 paths");
 const T=await E(()=>{const t=f=>{const a=performance.now();f();return performance.now()-a};return[t(()=>CMAS.cashSim()),t(()=>CMAS.levSim({years:30,allIn:true})),t(()=>CMAS.nwSim())]});
 ok(T.every(x=>x<300),`each simulation < 300 ms at 2,000 paths (${T.map(x=>x.toFixed(0)+" ms").join(", ")})`);
 const M=await E(()=>{const a=CMAS.cashSim({},{p:30,years:10});const z=CMAS.cashSim({},{p:0});const one=CMAS.cashSim({},{p:100});const lv=CMAS.levSim({years:5},{hVol:0,sVol:0});const l=CMAS.leverage({years:5});
  const nv=CMAS.nwSim({hVol:0,rVol:0});return{a:a.pReacc,z:z.pReacc,zd:z.debt.p50,clean:z.cleanDebt,one:one.pReacc,lh:lv.home.roi[4].p10,lh9:lv.home.roi[4].p90,lr:l.base.rows[4].roi,ls:lv.stock.roi[4].p50,lsx:(Math.pow(1.1,5)-1)*100,nv:nv.tiers.map(t=>[t.p10,t.p90])}});
 ok(Math.abs(M.a-(1-Math.pow(0.7,10)))<0.03,`re-accumulation probability ≈ 1 − (1 − 30%)^10 = 97.2% (got ${(M.a*100).toFixed(1)}%)`);
 ok(M.z===0&&near(M.zd,M.clean,0.01)&&M.one===1,"p = 0 → no re-accumulation and the clean cash-out path; p = 100% → every path");
 ok(near(M.lh,M.lr,1e-6)&&near(M.lh9,M.lr,1e-6)&&near(M.ls,M.lsx,1e-6),"zero volatility → leverage bands collapse to the deterministic answer");
 ok(M.nv.every(([a,b])=>a===b),"zero volatility → net-worth years-to-tier P10 = P90");
 /* 4) tabs × panels render clean, compliance */
 for(const id of TABS)for(const v of VIEWS){const e0=errs.length;await go(id,v,id==="cmas_lev"?{years:10,allIn:true}:null);const t=await out();
  ok(t.length>500&&!BAD.test(t)&&errs.length===e0,`${id}/${v}: renders clean (${t.length} chars)${BAD.test(t)?" — "+t.match(BAD)[0]:""}${errs.length>e0?" — "+errs.slice(e0).join(" | "):""}`);
  ok(/NMLS 2449246/.test(t)&&/NMLS 1921615/.test(t)&&/Equal Housing Opportunity/.test(t)&&/Illustrative, not a quote/.test(t)&&/APR/.test(t)&&/Educational, not tax\/investment advice — consult a CPA\/licensed advisor/.test(t)&&/concept presented at an MBS Highway session/i.test(t)&&/no affiliation/.test(t),`${id}/${v}: NMLS 2449246, PPFC NMLS 1921615, EHO, "Illustrative, not a quote", APR, educational line, concept credit without affiliation`)}
 await go("cmas_cashout");{const t=await out();ok(/\$1,796/.test(t)&&/\$6,330/.test(t)&&/\$338,000/.test(t)&&/52%/.test(t)&&/✔ reproduced/.test(t),"cash-out tab shows $1,796 · $6,330 · $338,000 · 52% (slide reproduced)");
  ok(/Risk: re-accumulating debt/.test(t)&&/Blended rate of all current debt/.test(t)&&/Cost of stretching short-term debt/.test(t)&&/What it takes to come out ahead/.test(t)&&/HELOC \/ second lien/.test(t)&&/pay debts down directly/.test(t),"cash-out tab: trade-offs side by side, alternatives and re-accumulation warning");
  ok(/demo defaults; the slide shows payments only ⚑/i.test(await E(()=>document.getElementById("adv_form").innerText)),"debt balances labelled as demo defaults ⚑")}
 await go("cmas_lev");{const t=await out();ok(/\$6,000/.test(t)&&/\$18,000/.test(t)&&/30%/.test(t)&&/✔ reproduced/.test(t),"leverage tab shows $6,000 · $18,000 · 30% (slide reproduced)");ok(/not investment advice/.test(t)&&/past appreciation doesn't predict future/.test(t)&&/magnifies losses/.test(t),"leverage tab: educational / no guarantee / past appreciation labels")}
 await go("cmas_nw");{const t=await out();ok((t.match(/⚑/g)||[]).length>=8&&/per conference slide \(Kiplinger\/NAR\), ⚑ unverified/i.test(t),"net worth: slide figures flagged ⚑ unverified");ok(/\$396,200/.test(t)&&/\$10,400/.test(t)&&/\$231,400/.test(t)&&/\$5,200/.test(t)&&/federalreserve\.gov/.test(await E(()=>document.getElementById("adv_out").innerHTML)),"net worth: SCF figures with Federal Reserve sources");ok(/DRAFT/.test(t)&&/Talk track/.test(t),"net worth: DRAFT talk track")}
 await go("cmas_nw");await p.fill('#adv_form [data-k="nw"]',"3000000");await p.waitForTimeout(200);ok(/Top 2%/.test(await out()),"where-does-your-client-fall input updates the tier (Top 2% at $3M)");
 await go("cmas_cashout","sim");{const t=await out();ok(await E(()=>document.querySelectorAll("#adv_out svg").length)>=2&&/Keep 3\.5% \+ pay debts as scheduled/.test(t)&&/Cash-out refi/.test(t)&&/HELOC \/ 2nd lien/.test(t)&&/Cash-out \+ savings to principal/.test(t),"cash-out simulations: total-cost chart with the four paths");
  ok(await E(()=>document.querySelectorAll('#adv_form input[type=range]').length)>=6,"cash-out simulations: sliders for new rate, debt balances, redirect and probabilities");
  await E(()=>{const r=document.querySelector('#adv_form input[data-k="newRate"]');r.value="5";r.dispatchEvent(new Event("input",{bubbles:true}))});await p.waitForTimeout(200);ok(await E(()=>advS("cmas_cashout").newRate)===5,"new-rate slider updates the scenario")}
 await go("cmas_lev","sim",{years:10,allIn:true});{const t=await out();ok(/P10/.test(t)&&/P50/.test(t)&&/P90/.test(t)&&/assumptions ⚑, not forecasts/.test(t)&&/Down market/.test(t),"leverage simulations: P10/P50/P90, assumptions ⚑, down-market path")}
 await go("cmas_nw","sim");{const t=await out();ok(/P10 \(faster\)/.test(t)&&/Top 1%/.test(t),"net worth simulations: years to each tier")}
 /* blank / zero / negative */
 for(const id of TABS)for(const v of ["calc","sim"])for(const val of["","0","-5"]){const e0=errs.length;await go(id,v);await E(val=>{document.querySelectorAll("#adv_form input[data-k]").forEach(el=>{if(el.type!=="checkbox"&&el.type!=="range"){el.value=val;el.dispatchEvent(new Event("input",{bubbles:true}))}})},val);await p.waitForTimeout(150);const t=await out();
  ok(!/\bNaN\b|undefined|\[object Object\]/.test(t)&&errs.length===e0,`${id}/${v} all inputs "${val}": no NaN/undefined, no errors`)}
 /* 5) registration */
 ok(await E(()=>["cmas_cashout","cmas_lev","cmas_nw"].every(id=>ADV_ELITE.some(r=>r[1]===id))),"Coverage rows for all three tools");
 ok(await E(()=>typeof AP_ACTIONS==="undefined"||["Cash-In on Cash-Out","Power of Leverage (3% > 10%)","Net Worth Tiers"].every(n=>AP_ACTIONS.some(a=>a.t==="Loan Advisor › "+n))),"⌘K actions");
 ok(await E(()=>{if(typeof SEARCH_ROUTES==="undefined")return true;const f=q=>{const r=SEARCH_ROUTES.find(([re])=>re.test(q));if(!r)return null;r[1].pre&&r[1].pre();return store.get("adv_tab")};return f("cash-in on cash-out")==="cmas_cashout"&&f("power of leverage")==="cmas_lev"&&f("net worth tiers")==="cmas_nw"&&f("leverage monte carlo")==="cmas_lev"&&advS("cmas_lev").view==="sim"}),"\"/\" search routes (incl. straight to Simulations)");
 const AI=await E(async()=>{const T=PB_TOOLS();const g=n=>T.find(t=>t.name===n);const a=await g("cma_cashout").execute({simulate:true,sim:{paths:500,seed:3}}),b=await g("cma_leverage").execute({}),c=await g("cma_networth").execute({nw:1300000,simulate:true,paths:300});return{a:[a.currentPI,a.outflow,a.equity,a.monteCarlo&&a.monteCarlo.paths],b:[b.investmentProfit1yr,b.homeGain1yr,b.roiOnCash1yr],c:[c.tier,c.figureChecks.length,c.yearsToTier&&c.yearsToTier.length]}});
 ok(AI.a[0]===1796.18&&AI.a[1]===6330.18&&AI.a[2]===338000&&AI.a[3]===500,"AI tool cma_cashout (with seeded Monte Carlo)");ok(AI.b.join()==="6000,18000,30","AI tool cma_leverage");ok(AI.c[0]==="Top 5%"&&AI.c[1]===4&&AI.c[2]===5,"AI tool cma_networth (figure checks + years to tier)");
 /* 6) CMA area hooks */
 const H=await E(()=>({view:!!document.getElementById("cma-view"),hub:typeof PAGE!=="undefined"&&!!PAGE.cmahub}));
 if(H.view){ok(await E(()=>!!document.querySelector('#cma-view #cma-tabs [data-t="advtools"]')&&document.querySelectorAll("#cma-view .cmas-sec .cma-card").length===3),"CMA library view: 'Advisor Tools' tab + three tool cards");
  await E(()=>{const b=[...document.querySelectorAll("nav button")].find(x=>x.dataset.cma);b&&b.click()});await p.waitForTimeout(300);await E(()=>document.querySelector('#cma-view #cma-tabs [data-t="advtools"]').click());await p.waitForTimeout(200);
  ok(await E(()=>{const s=[...document.querySelectorAll("#cma-view .cma-sec")].filter(x=>x.style.display!=="none");return s.length===1&&s[0].dataset.g==="advtools"}),"Advisor Tools tab filters to the tools section");
  await E(()=>document.querySelector('#cma-view [data-cmasgo="cmas_lev"][data-cmasv="sim"]').click());await p.waitForTimeout(500);ok(await E(()=>location.hash==="#loanadv"&&store.get("adv_tab")==="cmas_lev"&&advS("cmas_lev").view==="sim"&&!document.getElementById("cma-view").classList.contains("on")),"tool card opens Loan Advisor › Power of Leverage › Simulations and closes the CMA view")}
 else console.log("SKIP CMA library view not on this build (published page only)");
 if(H.hub){await E(()=>{location.hash="cmahub"});await p.waitForTimeout(400);ok(await E(()=>!!document.querySelector("#view .cmas-banner")&&document.querySelectorAll('#view .cmas-banner [data-cmasgo]').length===3),"CMA Course Hub: banner with the three tools");await E(()=>document.querySelector('#view .cmas-banner [data-cmasgo="cmas_nw"]').click());await p.waitForTimeout(400);ok(await E(()=>store.get("adv_tab")==="cmas_nw"),"Course Hub banner opens Net Worth Tiers")}
 else console.log("SKIP CMA Course Hub not on this build (published page only)");
 /* 7) layouts + screenshots */
 for(const [w,scheme] of [[390,"light"],[390,"dark"],[1280,"light"]]){const c2=await b.newContext({viewport:{width:w,height:900},colorScheme:scheme});const q=await c2.newPage();const e2=[];q.on("pageerror",e=>e2.push(e.message));await q.goto(URL);await q.waitForTimeout(2200);
  for(const id of TABS)for(const v of VIEWS){await q.evaluate(([id,v])=>{store.set("adv_"+id,null);const s=advS(id);s.view=v;if(id==="cmas_lev")Object.assign(s,{years:10,allIn:v!=="calc"});store.set("adv_"+id,s);advGo(id)},[id,v]);await q.waitForTimeout(220);
   const sw=await q.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w+1,`${w}px ${scheme} ${id}/${v}: no horizontal page scroll (${sw})`);
   if(SHOT&&(v!=="fx"||id==="cmas_cashout")){await q.evaluate(()=>document.getElementById("adv_body").scrollIntoView());await q.locator("#adv_body").screenshot({path:path.join(SHOT,`cmaslides-${id}-${v}-${w}-${scheme}.png`)})}}
  ok(!e2.length,`${w}px ${scheme}: no page errors${e2.length?" — "+e2.join(" | "):""}`);await c2.close()}
 ok(!errs.length,"no page errors overall"+(errs.length?" — "+errs.slice(0,3).join(" | "):""));
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
