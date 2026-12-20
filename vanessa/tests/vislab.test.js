/* Visual & Simulation Lab (app160–app164).
   node vanessa/tests/vislab.test.js http://localhost:8765/vanessa-dashboard.html
   Every tool: renders from the nav / tool picker with at least one SVG chart, no page/console errors, no NaN/undefined/Infinity with
   defaults and with blank / zero / negative inputs. Monte Carlo is deterministic for a fixed seed. Known answers: refi break-even months,
   purchasing-power math, spread on a sample row, APR, home-price sim reproducibility. Datasets carry source, series id and last date;
   missing datasets are listed with ⚑. Search routes, "/" index, ⌘K, Coverage, AI tools; PNG export; 390px light + dark without overflow. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const BAD=/(^|[^A-Za-z])(NaN|undefined|Infinity|\[object Object\])/;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:1000},acceptDownloads:true});const p=await ctx.newPage();
 const errs=[];p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR|Content Security Policy|favicon/i.test(m.text()))errs.push("console: "+m.text())});
 p.on("dialog",d=>d.accept());
 await p.goto(URL);await p.waitForTimeout(2500);
 const view=()=>p.evaluate(()=>document.getElementById("view").innerText);
 const tool=async id=>{await p.evaluate(id=>{store.set("vl_tool",id);location.hash="#today"},id);await p.waitForTimeout(120);await p.evaluate(()=>{location.hash="#vislab"});await p.waitForTimeout(700)};
 /* 1) page in nav, title, tool list */
 ok(await p.evaluate(()=>!!document.querySelector('#nav button[data-p="vislab"]')),"Visual Lab is in the nav");
 const IDS=await p.evaluate(()=>VL_TOOLS.map(t=>t.id));
 ok(IDS.length>=14,`${IDS.length} Visual Lab tools registered`);
 for(const id of ["overview","ratehist","spread","curve","fedvs","infl","afford","buypower","ratemc","refibe","hpisim","housing","local","pack"])ok(IDS.includes(id),`tool "${id}" exists`);
 await tool("overview");ok(await p.evaluate(()=>document.getElementById("title").textContent)==="Visual Lab","title \"Visual Lab\"");
 /* 2) every tool renders a chart, clean text, no errors; tool picker buttons switch tools */
 for(const id of IDS){const e0=errs.length;await tool(id);const r=await p.evaluate(()=>{const v=document.getElementById("vl_body");return{svg:v.querySelectorAll("svg").length+v.querySelectorAll("canvas").length,t:v.innerText,on:(document.querySelector("#view .vl-tabs button.on")||{}).dataset}});
  ok(r.svg>=1,`${id}: renders ${r.svg} SVG chart(s)`);ok(r.t.length>200&&!BAD.test(r.t),`${id}: text clean${BAD.test(r.t)?" — "+r.t.match(BAD)[0]:""}`);ok(errs.length===e0,`${id}: no page/console errors${errs.length>e0?" — "+errs.slice(e0,e0+2).join(" | "):""}`)}
 { await tool("overview");await p.click('#view .vl-tabs button[data-t="spread"]');await p.waitForTimeout(500);ok(await p.evaluate(()=>/spread/i.test(document.getElementById("vl_body").innerText)&&store.get("vl_tool")==="spread"),"clicking a tool button switches tools") }
 /* animations stop cleanly when switching tools and leaving the page (route() must keep working) */
 { const e0=errs.length;await tool("curve");await p.click("#yc_play");await p.waitForTimeout(300);await p.click('#view .vl-tabs button[data-t="buypower"]');await p.waitForTimeout(300);await p.click("#bp_play");await p.waitForTimeout(300);await p.click('#view .vl-tabs button[data-t="spread"]');await p.waitForTimeout(400);
   await p.evaluate(()=>{location.hash="#wealthlab"});await p.waitForTimeout(700);const t1=await p.evaluate(()=>document.getElementById("title").textContent);await p.evaluate(()=>{location.hash="#today"});await p.waitForTimeout(500);const t2=await p.evaluate(()=>document.getElementById("title").textContent);
   ok(errs.length===e0&&t1!=="Visual Lab"&&t2==="Today","play → switch tools → leave: timers stop, no errors, later pages still route ("+t1+", "+t2+")"+(errs.length>e0?" — "+errs.slice(e0,e0+2).join(" | "):"")) }
 /* 3) blank / zero / negative in every input */
 for(const id of IDS){const ins=await p.evaluate(async id=>{store.set("vl_tool",id);location.hash="#today";await new Promise(r=>setTimeout(r,100));location.hash="#vislab";await new Promise(r=>setTimeout(r,600));return document.querySelectorAll("#vl_body input:not([type=checkbox]):not([type=range])").length},id);if(!ins)continue;
  for(const val of ["","0","-5"]){const e0=errs.length;await p.evaluate(val=>{document.querySelectorAll("#vl_body input:not([type=checkbox]):not([type=range])").forEach(el=>{el.value=val;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))});const run=[...document.querySelectorAll("#vl_body button")].find(b=>/^Run simulation/.test(b.textContent));run&&run.click()},val);await p.waitForTimeout(450);
   const t=await p.evaluate(()=>document.getElementById("vl_body").innerText);ok(!BAD.test(t)&&errs.length===e0,`${id}: inputs="${val}" → clean${BAD.test(t)?" — "+t.match(BAD)[0]:""}${errs.length>e0?" — "+errs.slice(e0,e0+2).join(" | "):""}`)}}
 /* range sliders at their extremes */
 { const e0=errs.length;for(const id of ["buypower","curve"]){await tool(id);await p.evaluate(()=>document.querySelectorAll("#vl_body input[type=range]").forEach(el=>{for(const v of[el.min,el.max]){el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}))}}));await p.waitForTimeout(250);const t=await p.evaluate(()=>document.getElementById("vl_body").innerText);ok(!BAD.test(t),`${id}: sliders at min/max → clean`)}ok(errs.length===e0,"sliders: no errors") }
 /* 4) known answers + determinism */
 const K=await p.evaluate(()=>{const r={};const M=VL.M;const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t;
  r.pmt=[+M.pmt(400000,7,360).toFixed(2),+M.pmt(400000,6,360).toFixed(2)];
  r.be=M.breakEven(400000,7,1,6000,360,360);r.beNone=M.breakEven(400000,7,0,6000,360,360);r.beZero=M.breakEven(0,7,1,6000,360,360);
  /* purchasing power vs an independent formula */
  const pay=3000,rt=6.5,n=360,i=rt/1200,L=pay*(1-Math.pow(1+i,-n))/i;r.pp=[near(M.loanFor(pay,rt,n),L,1e-6),near(M.maxPrice(pay,rt,n,10),L/0.9,1e-6),near(M.pmt(M.loanFor(pay,rt,n),rt,n),pay,1e-6),M.loanFor(pay,0,n)===pay*n,+M.loanFor(pay,rt,n).toFixed(0)];
  /* spread on a sample row: PMMS Thursday 2026-12-10 6.90 vs H.15 week ending Friday 2026-12-11 4.20 */
  const s1=M.spreadRow(Date.UTC(2026,11,10),6.9,[Date.UTC(2026,11,4),Date.UTC(2026,11,11)],[4.1,4.2]);r.sp=s1&&[+s1.s.toFixed(4),s1.t10];
  r.spFar=M.spreadRow(Date.UTC(2026,11,10),6.9,[Date.UTC(2026,10,1)],[4]);
  /* spread on a real row matches the dataset subtraction */
  const P=VL.ser("pmms30"),T=VL.ser("t10w"),S=VL.spreadSeries();if(P&&T&&S){const k=S.x.length-10;const pi=P.x.indexOf(S.x[k]);const row=M.spreadRow(P.x[pi],P.y[pi],T.x,T.y);r.spReal=row&&near(row.s,S.y[k],1e-9)&&near(row.s,P.y[pi]-row.t10,1e-9)}
  /* APR: no fees = note rate; fees push APR above */
  r.apr=[+M.apr(400000,6,360,0).toFixed(4),M.apr(400000,6,360,6000)>6];
  /* Monte Carlo: same seed → identical; different seed → different; bands ordered; P in [0,1] */
  const o={r0:7,weeks:52,n:500,mu:0,sd:0.1,seed:42,thr:6.4,lockW:6};const a=M.sim(o),b=M.sim(o),c=M.sim({...o,seed:7});
  r.mc=[JSON.stringify(a.band)===JSON.stringify(b.band)&&a.pHit===b.pHit,JSON.stringify(a.band)!==JSON.stringify(c.band),a.band[0][52]<=a.band[2][52]&&a.band[2][52]<=a.band[4][52],a.pHit>=0&&a.pHit<=1,a.end.every(x=>x>=0.5)];
  const z=M.sim({...o,sd:0});r.mc0=[z.band[2][52],z.pHit];
  const lf=M.lockFloat(a,400000,7,360,60,0);r.lf=lf&&Object.values(lf).every(v=>typeof v!=="number"||isFinite(v));
  /* calibration ignores gaps > 10 days */
  const day=864e5;const cx=[0,7,14,40,47].map(d=>d*day),cy=[1,1.1,1.2,2,2.1];const cb=M.calib(cx,cy,100);r.cal=[cb.n,+cb.mu.toFixed(4)];
  /* home-price sim reproducible with a seed and LTV math sane */
  const h1=M.hpiSim({g:[3,5,-2,8,4,6,-4,10],n:300,years:5,seed:7,price:600000,loan:540000,rate:6.5,n2:360}),h2=M.hpiSim({g:[3,5,-2,8,4,6,-4,10],n:300,years:5,seed:7,price:600000,loan:540000,rate:6.5,n2:360});r.hpi=[JSON.stringify(h1.vb)===JSON.stringify(h2.vb),isFinite(h1.s78)||h1.s78==null];
  /* datasets carry source, series id, last date */
  const D=window.VISLAB_DATA;r.ds=Object.entries(D.series).map(([k,s])=>[k,!!(s.src&&s.id&&s.last&&s.url)]).filter(x=>!x[1]).map(x=>x[0]);r.nds=Object.keys(D.series).length;r.miss=Object.keys(D.missing||{});r.built=D.built;
  r.srcLine=VL.src(["pmms30"]);return r});
 ok(JSON.stringify(K.pmt)==="[2661.21,2398.2]","P&I: $400k 30-yr at 7% = $2,661.21, at 6% = $2,398.20 ("+K.pmt+")");
 ok(K.be===23,"refi break-even: $6,000 ÷ $263.01/mo saving → 23 months ("+K.be+")");ok(K.beNone===null&&K.beZero===null,"break-even is null (\"—\") with no saving or no balance");
 ok(K.pp.slice(0,4).every(Boolean)&&K.pp[4]===474632,"purchasing power: loan = pay × (1−(1+i)^−n)/i, price = loan ÷ (1−down), round-trips to the payment; 0% rate = pay × n ($3,000 at 6.5% → $"+K.pp[4]+")");
 ok(JSON.stringify(K.sp)==="[2.7,4.2]","spread sample row: 6.90 − 4.20 (H.15 week ending the next day) = 2.70 ("+K.sp+")");ok(K.spFar===null,"spread row with no 10-yr week within 3 days → skipped");ok(K.spReal===true,"spread series equals PMMS minus the matched H.15 weekly 10-yr on a real row");
 ok(K.apr[0]===6&&K.apr[1],"APR = note rate with no finance charges; above it with $6,000 of charges ("+K.apr+")");
 ok(K.mc.every(Boolean),"Monte Carlo: same seed → identical bands and probability; other seed differs; p5 ≤ p50 ≤ p95; probability in [0,1]; floor respected ("+K.mc+")");
 ok(K.mc0[0]===7&&K.mc0[1]===0,"Monte Carlo with zero volatility and drift stays at the start rate; never touches a lower threshold ("+K.mc0+")");ok(K.lf,"lock-vs-float numbers are finite");
 ok(K.cal[0]===3&&K.cal[1]===0.1,"calibration skips the 26-day gap: 3 weekly changes, mean 0.10 ("+K.cal+")");
 ok(K.hpi.every(Boolean),"home-price scenario sim reproducible with a seed");
 ok(K.nds>=10&&!K.ds.length,`${K.nds} embedded datasets each carry source URL, series id and last date${K.ds.length?" — missing on "+K.ds:""}`);
 ok(/^\d{4}-\d{2}-\d{2}/.test(K.built)&&/last obs\. \d{4}-\d{2}-\d{2}/.test(K.srcLine),"build date + last-observation date shown under charts ("+K.built+")");
 { await tool("overview");const t=await view();ok(K.miss.every(k=>t.includes("⚑")),`overview lists ${K.miss.length} unavailable datasets with ⚑`);ok(/simulation/i.test(t)&&/not (a )?forecasts?/i.test(t),"overview states simulations are not forecasts") }
 /* rule checks: labels on rates and simulations, no compensation, nothing sent */
 { await tool("ratemc");const t=await p.evaluate(()=>document.getElementById("vl_body").innerText);ok(/Simulation, not a forecast/i.test(t),"Monte Carlo is labeled \"simulation, not a forecast\"");
   await tool("hpisim");const t2=await p.evaluate(()=>document.getElementById("vl_body").innerText);ok(/simulation/i.test(t2)&&/not a forecast/i.test(t2),"home-price scenarios labeled as a simulation, not a forecast");
   await tool("ratehist");const t3=await p.evaluate(()=>document.getElementById("vl_body").innerText);ok(/not a quote/.test(t3)&&/APR/.test(t3),"rate charts say illustrative averages, not a quote, with APR line") }
 const comp=await p.evaluate(()=>VL_TOOLS.filter(t=>/\b(yield spread premium|YSP|comp plan|bps comp|lender pays (us|me|more)|commission)\b/i.test(String(t.html)+String(t.mount))).map(t=>t.id));ok(!comp.length,"no compensation on any Visual Lab tool"+(comp.length?" — "+comp:""));
 const send=await p.evaluate(()=>!/fetch\(|XMLHttpRequest|sendBeacon|mailto:/.test(VL_TOOLS.map(t=>String(t.html)+String(t.mount)).join("")+String(PAGE.vislab.mount)));ok(send,"Visual Lab makes no network calls and sends nothing");
 /* 5) PNG export (downloads capability absent here → falls back to a browser download) */
 { await tool("pack");const e0=errs.length;const r=await p.evaluate(async()=>{const got=[];const o=VL.saveBlob;VL.saveBlob=async(name,blob)=>{got.push([name,blob&&blob.size,blob&&blob.type]);return true};try{document.querySelector('#vl_body [data-png="pk_c1"]').click();await new Promise(r=>setTimeout(r,1500));document.getElementById("pk_all").click();await new Promise(r=>setTimeout(r,4000))}finally{VL.saveBlob=o}return got});
   ok(r.length>=5&&r.every(x=>x[1]>1000),`PNG export: ${r.length} files produced (${r.slice(0,1).map(x=>x[0]+" "+x[1]+"B "+x[2])})`);ok(r.every(x=>/DRAFT/.test(x[0])),"exported file names carry DRAFT");ok(errs.length===e0,"PNG export: no errors"+(errs.length>e0?" — "+errs.slice(e0).join(" | "):""));
   const ft=await p.evaluate(()=>document.getElementById("vl_body").innerText);ok(/DRAFT/.test(ft)&&/NMLS 2449246/.test(ft)&&/Equal Housing/.test(ft)&&/not a quote/i.test(ft)&&/APR/.test(ft),"chart pack shows DRAFT, NMLS 2449246, Equal Housing, APR and \"not a quote\"") }
 /* 6) search routes, "/" index, ⌘K, Coverage, cross-links, AI tools */
 const SR=await p.evaluate(()=>[["rate history","ratehist"],["mortgage spread","spread"],["yield curve","curve"],["fed funds vs mortgage","fedvs"],["inflation vs rates","infl"],["purchasing power","buypower"],["rate monte carlo","ratemc"],["refi break-even heatmap","refibe"],["payment shock heatmap","afford"]].map(([q,id])=>{const r=SEARCH_ROUTES.find(x=>x[0].test(q));let set=null;if(r&&r[1].pre){const o=store.get("vl_tool");r[1].pre(q);set=store.get("vl_tool");store.set("vl_tool",o)}return[q,id,r?r[1].hash:"none",set]}));
 SR.forEach(([q,id,h,set])=>ok(h==="vislab"&&set===id,`search "${q}" → #vislab › ${id} (${h}, ${set})`));
 const SI=await p.evaluate(()=>{const ix=searchIndex();const e=ix.filter(x=>/^Page — Visual Lab › /.test(x.src));const one=e.find(x=>/Monte Carlo/.test(x.src));let set=null;if(one){const r=SEARCH_ROUTES.find(x=>x[0].test(one.src));if(r&&r[1].pre){r[1].pre(one.src);set=store.get("vl_tool")}}return{n:e.length,set}});
 ok(SI.n>=14,`"/" search index has ${SI.n} Visual Lab entries`);ok(SI.set==="ratemc","\"/\" result \"Page — Visual Lab › Rate-path Monte Carlo\" routes to that tool ("+SI.set+")");
 const AP=await p.evaluate(()=>({page:AP_ACTIONS.some(a=>a.t==="Visual Lab"),n:AP_ACTIONS.filter(a=>/^Visual Lab › /.test(a.t)).length}));ok(AP.page&&AP.n>=14,`⌘K: "Visual Lab" + ${AP.n} tool actions`);
 const ck=await p.evaluate(async()=>{location.hash="#today";await new Promise(r=>setTimeout(r,300));AP_ACTIONS.find(x=>x.t==="Visual Lab › Refi break-even heatmap").run();await new Promise(r=>setTimeout(r,700));return[location.hash,store.get("vl_tool"),!!document.querySelector("#vl_body svg")]});ok(ck[0]==="#vislab"&&ck[1]==="refibe"&&ck[2],"⌘K action opens the refi heatmap ("+ck+")");
 const CV=await p.evaluate(()=>ADV_ELITE.filter(e=>/^Visual Lab — /.test(e[0])&&e[1]==="#vislab").length);ok(CV>=14,`Coverage tab lists ${CV} Visual Lab tools`);
 for(const pg of ["loanadv","market"]){await p.evaluate(pg=>{location.hash="#"+pg},pg);await p.waitForTimeout(800);ok(await p.evaluate(()=>!!document.querySelector('#view .vl-xlink button')),`#${pg} shows Visual Lab links`)}
 { const has=await p.evaluate(()=>typeof ADV_T!=="undefined"&&ADV_T.some(t=>t.id==="marketread"));if(has){await p.evaluate(()=>{store.set("adv_tab","marketread");location.hash="#today"});await p.waitForTimeout(150);await p.evaluate(()=>{location.hash="#loanadv"});await p.waitForTimeout(1000);ok(await p.evaluate(()=>[...document.querySelectorAll("#view .vl-xlink")].some(x=>/Charts behind the read/.test(x.textContent))),"Market Read tab links to the Visual Lab charts")}else console.log("SKIP Market Read tab not present") }
 { await p.evaluate(()=>{location.hash="#loanadv"});await p.waitForTimeout(700);await p.evaluate(()=>[...document.querySelectorAll("#view .vl-xlink button")].find(b=>/Monte Carlo/.test(b.textContent)).click());await p.waitForTimeout(800);ok(await p.evaluate(()=>location.hash==="#vislab"&&store.get("vl_tool")==="ratemc"&&!!document.querySelector("#vl_body svg")),"Loan Advisor link opens the Monte Carlo tool") }
 const AI=await p.evaluate(async()=>{const T=PB_TOOLS();const g=n=>T.find(t=>t.name===n);const r={};r.missing=["vis_rate_history","vis_spread","vis_yield_curve","vis_rate_montecarlo","vis_refi_breakeven","vis_purchasing_power","vis_housing_supply"].filter(n=>!g(n));if(r.missing.length)return r;
  r.h=await g("vis_rate_history").execute({term:30,years:10});r.s=await g("vis_spread").execute({});r.c=await g("vis_yield_curve").execute({});r.m1=await g("vis_rate_montecarlo").execute({r0:7,months:12,threshold:6.4,seed:42,paths:500});r.m2=await g("vis_rate_montecarlo").execute({r0:7,months:12,threshold:6.4,seed:42,paths:500});
  r.b=await g("vis_refi_breakeven").execute({balance:400000,currentRate:7,drop:1,cost:6000,remainingMonths:360,newTermMonths:360});r.p=await g("vis_purchasing_power").execute({payment:3000,rates:[6.5],downPct:10,termYears:30});r.hs=await g("vis_housing_supply").execute({});r.bad=await g("vis_rate_montecarlo").execute({r0:-5,months:0,paths:-1});return r});
 ok(!AI.missing.length,"AI tools registered"+(AI.missing.length?" — missing "+AI.missing:""));
 if(!AI.missing.length){ok(isFinite(AI.h.latest)&&/PMMS|Freddie/i.test(AI.h.source),"vis_rate_history returns latest + source");ok(isFinite(AI.s.today),"vis_spread returns today's spread");ok(AI.c&&AI.c.curve,"vis_yield_curve returns the curve");
  ok(/SIMULATION, NOT A FORECAST/.test(AI.m1.label)&&JSON.stringify(AI.m1.horizonPercentiles)===JSON.stringify(AI.m2.horizonPercentiles)&&AI.m1.probabilityTouchThreshold===AI.m2.probabilityTouchThreshold,"vis_rate_montecarlo labeled and deterministic for a seed");
  ok(AI.b.months===23||(AI.b.results&&AI.b.results[0]&&AI.b.results[0].months===23),"vis_refi_breakeven known answer 23 months");ok(JSON.stringify(AI.p).includes("474632"),"vis_purchasing_power known answer");ok(AI.hs&&Object.keys(AI.hs).length>=3,"vis_housing_supply returns readings");ok(!/NaN|Infinity/.test(JSON.stringify(AI.bad)),"vis_rate_montecarlo with nonsense inputs → no NaN")}
 /* 7) 390px light + dark: no horizontal overflow, phone picker works */
 const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});const merr=[];m.on("pageerror",e=>merr.push(e.message));m.on("dialog",d=>d.accept());await m.goto(URL);await m.waitForTimeout(2200);
 for(const theme of ["light","dark"]){await m.evaluate(t=>{document.documentElement.dataset.theme=t},theme);
  for(const id of IDS){await m.evaluate(id=>{store.set("vl_tool",id);location.hash="#today"},id);await m.waitForTimeout(100);await m.evaluate(()=>{location.hash="#vislab"});await m.waitForTimeout(650);
   const w=await m.evaluate(()=>{const v=document.documentElement.clientWidth;let worst=0,who="";document.querySelectorAll("#view *").forEach(e=>{if(e.closest(".p3-tw,.ax-scroll,table,pre,.adv-tw,.vl-tw"))return;const r=e.getBoundingClientRect();if(r.width&&r.right-v>worst){worst=Math.round(r.right-v);who=e.tagName+"."+e.className}});const t=document.getElementById("vl_body").innerText;return{v,sw:document.documentElement.scrollWidth,worst,who,bad:/(^|[^A-Za-z])(NaN|undefined|Infinity)/.test(t),svg:document.querySelectorAll("#vl_body svg").length}});
   ok(w.sw<=w.v+1&&w.worst<=1&&!w.bad&&w.svg>0,`${id} @390 ${theme}: chart renders, no overflow (scrollWidth ${w.sw}/${w.v}${w.worst?", "+w.who+" +"+w.worst+"px":""})`)}}
 { const r=await m.evaluate(async()=>{const s=document.getElementById("vl_pick");if(!s)return"no picker";s.value="curve";s.dispatchEvent(new Event("change",{bubbles:true}));await new Promise(r=>setTimeout(r,600));return[getComputedStyle(s).display,store.get("vl_tool")]});ok(Array.isArray(r)&&r[0]!=="none"&&r[1]==="curve","phone tool picker is shown and switches tools ("+r+")") }
 ok(!merr.length,"390px run: no page errors"+(merr.length?" — "+merr.slice(0,2).join(" | "):""));
 ok(!errs.filter(e=>/pageerror/.test(e)).length,"desktop run: no page errors overall"+(errs.length?" — "+errs.slice(0,3).join(" | "):""));
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
