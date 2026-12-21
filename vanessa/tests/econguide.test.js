/* Economic Reports guide (app157–app159): every report has agency / ET+PT time / plain-English rule; new reports present; primer, glossary,
   release-day playbook, search, typical-release-week chart; per-card "when / how to read / what it means / DRAFT talk track";
   trailing-average known answer; worked example from db values; AI tool q-answers; routes; no NaN/undefined; 390px light + dark.
   node vanessa/tests/econguide.test.js http://localhost:8833/vanessa-dashboard.html   (synthetic db documents only) */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const BAD=/\bNaN\b|undefined|Infinity|\[object Object\]/;
const DAY=864e5,iso=d=>new Date(d).toISOString().slice(0,10),now=Date.now();
const NEW=["kcfed","richmond","dallas","spflash","whole","businv","aei","hvs","sloos","cpila","cpisf","cpisd","cpiriv","edd","eddco","carsales","fannieesr","narhai","corelogic","icemm","rdc","nyfedsce"];
const GL=["SAAR","m/m","y/y","core","diffusion index","consensus","surprise","revision","nonfarm payrolls","birth-death","CPI vs PCE","real vs nominal","basis point","MBS","spread","term premium","breakeven"];
const ECON={v:1,at:now,reports:{retail:{v:0.6,unit:"% m/m",period:"Nov 2026",rel:iso(now-5*DAY),prev:0.2,hist:[0.1,0.2,0.3,0.2,0.1,0.2,0.3,0.2,0.6],src:"fixture Census",ok:true}}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(2600);
 const go=async()=>{await p.evaluate(()=>{store.set("adv_econreports",null);advGo("econreports")});await p.waitForTimeout(400)};
 const out=()=>p.evaluate(()=>{const o=document.getElementById("adv_out");return o?o.innerText:""});
 /* data */
 const D=await p.evaluate(NEW=>{const miss=[],bad=[];ECO.R.forEach(r=>{const t=ECO.tz(r.t),rt=ECO.ruleTxt(r);if(!r.ag||!r.url||!/^https:/.test(r.url))miss.push(r.id+":agency/url");if(!/varies/.test(t)&&!(/ET/.test(t)&&/PT/.test(t)))miss.push(r.id+":tz "+t);if(!rt||rt.length<10)miss.push(r.id+":rule");const g=ECO.guide(r.id);if(!g||!g.first||!g.mean||!g.chain||!g.sa||!g.rev)bad.push(r.id)});
  return{n:ECO.R.length,miss,bad,newMiss:NEW.filter(id=>!ECO.byId(id)),dup:ECO.R.length-new Set(ECO.R.map(r=>r.id)).size,
   jobs:ECO.ruleTxt(ECO.byId("jobs")),jobsT:ECO.tz(ECO.byId("jobs").t),fomcT:ECO.tz("14:00"),vary:ECO.tz("varies"),nul:ECO.ruleTxt(ECO.byId("cpisf")),
   flagged:NEW.filter(id=>{const r=ECO.byId(id);return r&&!r.rule}).every(id=>/⚑/.test(ECO.ruleTxt(ECO.byId(id))))}},NEW);
 ok(D.n>=81&&!D.newMiss.length,`${D.n} reports incl. all ${NEW.length} new ones${D.newMiss.length?" — missing "+D.newMiss:""}`);
 ok(!D.dup,"no duplicate report ids");
 ok(!D.miss.length,"every report: agency, https source, ET/PT time, release rule"+(D.miss.length?" — "+D.miss.slice(0,5):""));
 ok(!D.bad.length,"every report has a reading guide (first, SA, revisions, meaning, chain)"+(D.bad.length?" — "+D.bad.slice(0,5):""));
 ok(/third Friday after the week/.test(D.jobs)&&D.jobsT==="8:30 am ET / 5:30 am PT",`jobs rule in plain English: "${D.jobs.slice(0,70)}…" ${D.jobsT}`);
 ok(D.fomcT==="2:00 pm ET / 11:00 am PT"&&/varies/.test(D.vary)&&/⚑/.test(D.vary),`time conversion known answers (${D.fomcT}; ${D.vary})`);
 ok(/⚑/.test(D.nul)&&D.flagged,"reports without a verified rule are flagged ⚑, no invented dates");
 const NX=await p.evaluate(()=>["cpisf","fannieesr","edd"].map(id=>ECO.next(id)));ok(NX.every(x=>x===null),"no projected dates for reports without a rule or confirmed dates");
 /* trail known answer */
 const TR=await p.evaluate(()=>[ECO.trail({hist:[1,2,3,4,5,6,20]}),ECO.trail({hist:[1,2,3]}),ECO.trail({hist:[3,3,3,3,3,3,3]}),ECO.trail({hist:[5,6,5,6,5,6,5.5]})]);
 ok(TR[0].lab.startsWith("hot")&&Math.abs(TR[0].mean-3.5)<1e-9&&Math.abs(TR[0].sd-Math.sqrt(3.5))<1e-9,`trail known answer: mean 3.5, sd √3.5, z ${TR[0].z.toFixed(2)} → hot`);
 ok(TR[1]===null&&TR[2].lab==="in line"&&TR[3].lab==="in line","trail: <7 readings → not computed; flat → in line");
 /* find */
 const F=await p.evaluate(()=>[["how do I read the jobs report","jobs"],["when is cpi","cpi"],["what does pce mean","pio"],["when is the fomc","fomc"],["richmond fed","richmond"],["chicago pmi","chicago"],["riverside unemployment","eddco"],["california unemployment","edd"],["housing vacancies","hvs"]].map(([q,id])=>{const r=ECO.find(q)[0];return r&&r.id===id?"ok":q+"→"+(r&&r.id)}));
 ok(F.every(x=>x==="ok"),"ECO.find known answers"+(F.some(x=>x!=="ok")?" — "+F.filter(x=>x!=="ok"):""));
 /* glossary + playbook */
 const G=await p.evaluate(GL=>{const T=ECO.GLOSS.map(g=>g[0].toLowerCase());return GL.filter(t=>!T.some(x=>x.includes(t.toLowerCase())))},GL);
 ok(!G.length,`glossary has all ${GL.length} required terms`+(G.length?" — missing "+G:""));
 const PB=await p.evaluate(()=>ECO.PLAYBOOK.map(x=>x.join(" ")).join(" "));ok(/lock/i.test(PB)&&/no (rate )?predict|never predict|not forecast|no forecast/i.test(PB),"playbook covers lock/float discipline, no predictions");
 /* render: empty db */
 await p.evaluate(()=>{RFX.econ=null;ECO.cal=null;ECO.memo=null});await go();let t=await out();
 ok(!BAD.test(t),"empty db: no NaN/undefined"+(BAD.test(t)?" — "+t.match(BAD)[0]:""));
 const R0=await p.evaluate(()=>({pr:!!document.getElementById("ecog_primer"),q:!!document.getElementById("ecog_q"),gl:document.querySelectorAll(".ecog-gl dt").length,pb:!!document.querySelector(".ecog-pb"),flow:document.querySelectorAll(".ecog-step").length,wk:document.querySelectorAll(".ecog-wk .ecog-row:not(.ecog-hd)").length,cards:document.querySelectorAll(".eco-card").length,when:document.querySelectorAll(".eco-card .ecog-when").length,read:[...document.querySelectorAll(".eco-card")].filter(c=>[...c.querySelectorAll("details.ecog-d>summary")].map(s=>s.textContent).join("|")==="How to read it|What it means").length,talk:document.querySelectorAll(".eco-card [data-ecogcopy]").length}));
 ok(R0.pr&&R0.q&&R0.flow===5,"primer with search box and 5-step rate chain renders at the top");
 ok(R0.gl>=17&&R0.pb,`glossary (${R0.gl} terms) and release-day playbook render`);
 ok(R0.wk>=40,`typical release week chart renders (${R0.wk} reports)`);
 ok(R0.cards>=81&&R0.when===R0.cards&&R0.read===R0.cards&&R0.talk===R0.cards,`every card (${R0.cards}; when ${R0.when}, read ${R0.read}, talk ${R0.talk}) has When, How to read it, What it means, talk track`);
 ok(/no reading in the database/i.test(t)||/⚑ not available/.test(t),"empty db: worked example says not available");
 /* week chart known answer: jobs mostly W1 */
 const WK=await p.evaluate(()=>{const W=ECO.weeks("2027-01-01","2027-12-31");const j=W.jobs;return{tot:j[0],w1:j[1],w2:j[2]}});
 ok(WK.tot===12&&WK.w1+WK.w2===12&&WK.w1>=8,`week chart known answer: 2027 jobs reports ${WK.tot}, ${WK.w1} in days 1–7, ${WK.w2} in 8–14`);
 /* db values */
 await p.evaluate(E=>{RFX.ingest(null,null,E);ECO.memo=null},ECON);await go();t=await out();
 ok(!BAD.test(t),"db values: no NaN/undefined");
 const EX=await p.evaluate(()=>ECO.example("retail"));ok(/0\.6/.test(EX)&&/0\.2/.test(EX)&&/hot/.test(EX),"worked example uses db latest (0.6) and prior (0.2) and the trailing-average verdict: "+(EX||"").slice(0,120));
 await p.evaluate(()=>store.set("eco_cons",{retail:"0.4"}));const EX2=await p.evaluate(()=>ECO.example("retail"));ok(/0\.4/.test(EX2)&&/⚑/.test(EX2)&&/surprise/i.test(EX2),"user-entered consensus → surprise shown, flagged ⚑");await p.evaluate(()=>store.set("eco_cons",{}));
 const EX3=await p.evaluate(()=>{const c=store.get("eco_cons",{})||{};return Object.keys(c).length?null:ECO.example("retail")});ok(EX3&&!/surprise/i.test(EX3),"no consensus entered → no surprise invented");
 /* talk tracks */
 const TK=await p.evaluate(()=>ECO.R.map(r=>[r.id,ECO.talk(r.id)]));
 const tbad=TK.filter(([id,s])=>!/DRAFT/.test(s)||!/NMLS 2449246/.test(s)||!/Equal Housing/.test(s)||(/\d\.\d+%/.test(s)&&!(/not a quote/i.test(s)&&/APR/.test(s))));
 ok(!tbad.length,"every talk track: DRAFT, NMLS, Equal Housing; any rate has not-a-quote + APR"+(tbad.length?" — "+tbad.slice(0,3).map(x=>x[0]):""));
 const tcomp=TK.filter(([,s])=>/compensat|commission|\bbps? to (me|us)|yield spread premium/i.test(s.replace(/No compensation is shown or used\.|Compensation is never an input\./g,"")));ok(!tcomp.length,"no compensation in talk tracks");
 const tpred=TK.filter(([,s])=>/\brates? (will|are going to|should) (rise|fall|drop|go)|expect rates to|i predict|guarantee/i.test(s));ok(!tpred.length,"no rate predictions in talk tracks"+(tpred.length?" — "+tpred[0][0]:""));
 /* search box */
 await p.fill("#ecog_q","what is saar");await p.waitForTimeout(400);
 const S1=await p.evaluate(()=>({n:document.getElementById("ecog_n").textContent,vis:[...document.querySelectorAll(".ecog-gl [data-ecog-s]")].filter(e=>!e.hidden).map(e=>e.querySelector("dt").textContent)}));
 ok(S1.vis.includes("SAAR"),`search 'what is saar' → glossary shows SAAR (${S1.n})`);
 await p.fill("#ecog_q","jobs report");await p.waitForTimeout(400);
 const S2=await p.evaluate(()=>({hits:[...document.querySelectorAll("#ecog_hits [data-ecocard]")].map(b=>b.dataset.ecocard),shown:[...document.querySelectorAll(".eco-card")].filter(c=>!c.hidden).map(c=>c.id)}));
 ok(S2.hits[0]==="jobs"&&S2.shown.includes("eco_jobs")&&S2.shown.length<20,`search 'jobs report' → first hit jobs, ${S2.shown.length} cards shown`);
 await p.fill("#ecog_q","");await p.waitForTimeout(400);ok(await p.evaluate(()=>[...document.querySelectorAll(".eco-card")].every(c=>!c.hidden)),"clearing search shows all cards");
 /* AI tool */
 const AI=await p.evaluate(async()=>{const T=PB_TOOLS().find(t=>t.name==="adv_econ_reports");const a=await T.execute({q:"how do I read the jobs report"});const w=await T.execute({q:"when is CPI"});const m=await T.execute({q:"what does PCE mean"});const g=await T.execute({q:"what is SAAR"});const c=await T.execute({from:"2027-01-01",to:"2027-01-31"});const z=await T.execute({q:"zzqx"});
  return{props:Object.keys(T.inputSchema.properties),a:[a.ask,a.reports[0]&&a.reports[0].id,!!(a.reports[0]&&a.reports[0].lookAtFirst)],w:[w.ask,w.reports[0].id,w.reports[0].time,!!w.reports[0].releaseRule,!!w.reports[0].next],m:[m.ask,m.reports[0].id,!!m.reports[0].whyRatesReact,/DRAFT/.test(m.reports[0].talkTrackDraft)],g:g.glossary.map(x=>x.term),c:c.events.length,z:!!z.events,json:JSON.stringify([a,w,m,g])}});
 ok(AI.props.includes("q")&&AI.props.includes("ask")&&AI.props.includes("from"),"AI tool schema adds q/ask and keeps from/to/cat/imp/ids");
 ok(AI.a[0]==="read"&&AI.a[1]==="jobs"&&AI.a[2],"AI: 'how do I read the jobs report' → reading guide for jobs");
 ok(AI.w[0]==="when"&&AI.w[1]==="cpi"&&AI.w[2]==="8:30 am ET / 5:30 am PT"&&AI.w[3]&&AI.w[4],"AI: 'when is CPI' → rule, ET/PT time, next date");
 ok(AI.m[0]==="means"&&AI.m[1]==="pio"&&AI.m[2]&&AI.m[3],"AI: 'what does PCE mean' → meaning, rate chain, DRAFT talk track");
 ok(AI.g.includes("SAAR"),"AI: 'what is SAAR' → glossary hit");
 ok(AI.c>0&&AI.z,"AI: calendar queries still work; unmatched q falls back to the calendar");
 ok(!BAD.test(AI.json.replace(/"(quirks|playbook)":null/g,"")),"AI answers: no NaN/undefined");
 /* routes + registrations */
 const SR=await p.evaluate(()=>["how do I read the jobs report","what does the cpi report mean","what is saar","economic glossary","release-day playbook","economic reports guide","how to interpret pce","when is the cpi"].map(q=>{const r=SEARCH_ROUTES.find(x=>x[0].test(q));if(!r)return q+":none";store.set("adv_tab","x");try{r[1].pre&&r[1].pre()}catch(e){}return r[1].hash==="loanadv"&&store.get("adv_tab")==="econreports"?"ok":q+":"+store.get("adv_tab")}));
 ok(SR.every(x=>x==="ok"),"search routes → econreports"+(SR.some(x=>x!=="ok")?" — "+SR.filter(x=>x!=="ok"):""));
 ok(await p.evaluate(()=>AP_ACTIONS.some(a=>/Economic Reports guide/.test(a.t))&&ADV_ELITE.some(e=>/how to read/.test(e[0])&&e[1]==="econreports")&&/how to read/.test(ADV_T.find(t=>t.id==="econreports").kw)),"⌘K action, coverage entry and tab keywords registered");
 ok(!errs.length,"no page errors"+(errs.length?" — "+errs.slice(0,2).join(" | "):""));
 /* 390px light + dark */
 const m=await b.newPage({viewport:{width:390,height:844}});const merr=[];m.on("pageerror",e=>merr.push(e.message));await m.goto(URL);await m.waitForTimeout(2600);
 for(const theme of["light","dark"]){await m.evaluate(t=>{document.documentElement.dataset.theme=t;store.set("adv_econreports",null);advGo("econreports")},theme);await m.waitForTimeout(500);
  await m.evaluate(()=>document.querySelectorAll("#eco_root details").forEach(d=>d.open=true));await m.waitForTimeout(200);
  const w=await m.evaluate(()=>{const v=innerWidth;let worst=0,who="";document.querySelectorAll("#eco_root *").forEach(e=>{if(e.closest(".adv-tw,.ax-scroll,table,pre,.eco-strip,.ecog-hits"))return;const r=e.getBoundingClientRect();if(r.width&&r.right-v>worst){worst=Math.round(r.right-v);who=e.tagName+"."+e.className}});return{v,sw:document.documentElement.scrollWidth,worst,who}});
  ok(w.sw<=w.v+1&&w.worst<=1,`econreports guide @390 ${theme}: no horizontal overflow${w.worst?" — "+w.who+" +"+w.worst+"px":""}`);
  const col=await m.evaluate(()=>{const e=document.querySelector(".ecog-when");const s=getComputedStyle(e);return s.color+"|"+getComputedStyle(document.body).backgroundColor});ok(!/undefined/.test(col),`${theme}: guide text colors resolve (${col})`)}
 ok(!merr.length,"390px run: no page errors"+(merr.length?" — "+merr.slice(0,2).join(" | "):""));
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
