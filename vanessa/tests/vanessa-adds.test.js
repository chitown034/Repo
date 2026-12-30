/* VANESSA desk pages part 3 (app140–app144): Scenario Log, Co-Marketing Planner, Past-Client Review Queue, Document Age Tracker.
   node vanessa/tests/vanessa-adds.test.js http://localhost:8765/vanessa-dashboard.html
   Each page: renders from nav/hash, no page/console errors, no NaN/undefined/Infinity with defaults, examples, and blank / zero / negative
   inputs; known-answer math (document ages incl. business days over holidays, proportional split, PMI 80/78 dates, IRRRL seasoning,
   APR); drafts carry DRAFT + NMLS + Equal Housing; search routes, ⌘K, AI tools; 390px with no horizontal overflow in light and dark. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const PG=[["scenlog","Scenario Log","#sl_ex"],["comarket","Co-Marketing Planner (RESPA §8)","#cm_ex"],["reviewq","Past-Client Review Queue","#rq_ex"],["docage","Document Age & Expiration Tracker","#da_ex"]];
const BAD=/\bNaN\b|undefined|Infinity|\$-?NaN|\[object Object\]/;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
 const errs=[];p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR|Content Security Policy|favicon/i.test(m.text()))errs.push("console: "+m.text())});
 p.on("dialog",d=>d.accept());
 await p.goto(URL);await p.waitForTimeout(2500);
 const view=()=>p.evaluate(()=>document.getElementById("view").innerText);
 const nav=async id=>{await p.evaluate(id=>{location.hash="#today"},id);await p.waitForTimeout(150);await p.evaluate(id=>{location.hash="#"+id},id);await p.waitForTimeout(500)};
 /* 1) nav + render + examples */
 for(const [id,title,ex] of PG){const e0=errs.length;ok(await p.evaluate(id=>!!document.querySelector(`#nav button[data-p="${id}"]`),id),`${id}: in the nav`);
  await nav(id);ok(await p.evaluate(()=>document.getElementById("title").textContent)===title,`${id}: title "${title}"`);let t=await view();ok(t.length>300&&!BAD.test(t),`${id}: renders empty state clean${BAD.test(t)?" — "+t.match(BAD)[0]:""}`);
  await p.click(ex);await p.waitForTimeout(400);t=await view();ok(!BAD.test(t),`${id}: example data renders clean${BAD.test(t)?" — "+t.match(BAD)[0]:""}`);ok(errs.length===e0,`${id}: no page/console errors${errs.length>e0?" — "+errs.slice(e0).join(" | "):""}`)}
 /* 2) blank / zero / negative inputs in every form field */
 for(const [id] of PG){for(const val of["","0","-5"]){const e0=errs.length;await nav(id);
   await p.evaluate(val=>{document.querySelectorAll("#view input:not([type=checkbox]):not([type=date]),#view textarea").forEach(el=>{el.value=val;el.dispatchEvent(new Event("input",{bubbles:true}))})},val);await p.waitForTimeout(150);
   const t=await view();ok(!BAD.test(t)&&errs.length===e0,`${id}: inputs="${val}" → clean${BAD.test(t)?" — "+t.match(BAD)[0]:""}${errs.length>e0?" — "+errs.slice(e0,e0+2).join(" | "):""}`)}}
 /* save buttons work with blank data */
 { const e0=errs.length;await nav("scenlog");await p.click("#sl_save");await nav("comarket");await p.click("#cm_save");await nav("docage");await p.click("#da_save");await nav("reviewq");await p.click("#rq_save");await p.waitForTimeout(300);const t=await view();ok(!BAD.test(t)&&errs.length===e0,"save with blank forms → no errors, no NaN"+(errs.length>e0?" — "+errs.slice(e0).join(" | "):""))}
 /* 3) known answers */
 const K=await p.evaluate(()=>{const r={};const near=(a,b,t=0.01)=>Math.abs(a-b)<=t;
  const f={prog:"conv",note:"2027-01-02",docs:{credit:"2026-09-01",bank:"2026-09-02",vvoe:"2026-12-18",vvoese:"2026-09-04",appr:"2026-08-01"}};const R=DA.calc(f);const g=k=>R.rows.find(x=>x.k===k);
  r.da=[P3.iso(g("credit").last),g("credit").st,P3.iso(g("bank").last),g("bank").st,P3.iso(g("vvoe").last),g("vvoe").st,P3.iso(g("vvoese").last),g("appr").st,P3.iso(g("appr").last),P3.iso(R.safe),R.exp];
  const Ru=DA.calc({prog:"conv",note:"2027-01-02",docs:{appr:"2026-08-01",upd:"2026-12-01"}});r.daUpd=[Ru.rows[0].st,P3.iso(Ru.safe)];
  const Rg=DA.calc({prog:"usda",note:"2027-01-02",docs:{credit:"2026-10-01"},gov:{}});r.daGov=[Rg.rows[0].st,Rg.ph];
  const Rg2=DA.calc({prog:"va",note:"2027-01-02",docs:{credit:"2026-10-01"},gov:{credit:"120"}});r.daGov2=[P3.iso(Rg2.rows[0].last),Rg2.rows[0].st];
  const C=CM.calc({role:"realtor",items:[{d:"Venue",cost:"600",share:"50",paid:""},{d:"Flyer",cost:"240",share:"50",paid:"240"}],checks:{}});r.cm=[C.tot,C.fair,C.paid,C.over,C.risk];
  const C2=CM.calc({role:"realtor",items:[{d:"Ad",cost:"1000",share:"40",paid:"400"}],checks:Object.fromEntries(CM_CHECK.map(c=>[c[0],true]))});r.cm2=[C2.fair,C2.over,C2.risk];
  const asOf=new Date(2026,11,20);const c1={close:"2020-01-15",prog:"conv",value0:"500000",loan0:"450000",rate:"3.25",term:"30",mi:"yes"};const Q=RQ.calc(c1,{drop:0.75,window:60,equity:20},asOf);
  const S=ADV.sched(450000,3.25,360);const i80=S.findIndex(x=>x.bal<=400000)+1,i78=S.findIndex(x=>x.bal<=390000)+1;r.rq=[Q.k,P3.iso(Q.firstPay),Q.pmi.m80===i80,Q.pmi.m78===i78,P3.iso(Q.pmi.d80),near(Q.bal,S[81].bal,1e-6),Q.R.some(x=>x.key==="pmi"&&x.cls==="ok")];
  const Qv=RQ.calc({close:"2026-06-10",prog:"va",value0:"600000",loan0:"600000",rate:"7",term:"30"},{drop:0.75,window:60,equity:20},asOf);r.irrrl=P3.iso(Qv.season);
  const Qf=RQ.calc({close:"2024-04-12",prog:"fha",value0:"500000",loan0:"450000",rate:"6.5",term:"30"},null,asOf);const Qf2=RQ.calc({close:"2024-04-12",prog:"fha",value0:"450000",loan0:"434250",rate:"6.5",term:"30"},null,asOf);r.mip=[P3.iso(Qf.mip.end),Qf2.mip.end];
  const Qa=RQ.calc({close:"2021-01-05",prog:"conv",value0:"1",loan0:"1",rate:"3",term:"30",mi:"no"},{drop:9,window:60,equity:20},asOf);r.ann=[P3.iso(Qa.ann),Qa.annDays];
  const L=SL.calc({price:"500000",loan:"400000",rate:"6",term:"30",pts:"0",fees:"0",mkt:"6.25"});r.sl=[+L.ltv.toFixed(2),+L.pi.toFixed(2),+L.apr.toFixed(3),+L.vs.toFixed(2)];
  const L2=SL.calc({price:"500000",loan:"400000",rate:"6",term:"30",pts:"1",fees:"2000"});r.sl2=L2.apr>6&&near(L2.fc,6000,1e-9);
  return r});
 ok(JSON.stringify(K.da.slice(0,4))==='["2027-01-01","no","2027-01-02","mid"]',"Fannie 4-month rule: credit report 2026-09-01 is good through 2027-01-01 → expired for a 2027-01-02 note; statement dated 2026-09-02 is still good on the note date (flagged: expires within 7 days) ("+K.da.slice(0,4)+")");
 ok(K.da[4]==="2027-01-05"&&K.da[5]!=="no","verbal VOE 10 business days from Fri 2026-12-18 skips Christmas and New Year's Day → 2027-01-05 ("+K.da[4]+")");
 ok(K.da[6]==="2027-01-02","self-employed VVOE: 120 calendar days from 2026-09-04 → 2027-01-02 ("+K.da[6]+")");
 ok(K.da[7]==="mid"&&K.da[8]==="2027-08-01","appraisal 2026-08-01: valid 12 months but older than 4 months at the note → 1004D update required ("+K.da[7]+", "+K.da[8]+")");
 ok(K.da[9]==="2026-12-01"&&K.da[10]===1,"latest safe note date without updates = earliest limit (appraisal 4-month mark 2026-12-01); 1 expired document ("+K.da[9]+", "+K.da[10]+")");
 ok(K.daUpd[0]==="ok"&&K.daUpd[1]==="2027-04-01","appraisal update dated 2026-12-01 covers the note; safe through 2027-04-01 ("+K.daUpd+")");
 ok(K.daGov[0]==="ph"&&K.daGov[1]===1,"USDA period not set → flagged ⚑ placeholder, no guessed value ("+K.daGov+")");ok(K.daGov2.join()==="2027-01-29,ok","VA with a 120-day period entered → 2026-10-01 + 120 = 2027-01-29 ("+K.daGov2+")");
 ok(JSON.stringify(K.cm)==='[840,420,540,120,"high"]',"co-marketing: $600 venue + $240 flyer at 50% → fair $420; paying the whole flyer = $120 above share → high RESPA risk ("+K.cm+")");
 ok(JSON.stringify(K.cm2)==='[400,0,"ok"]',"co-marketing: $1,000 ad at 40% share, paying $400 with every check done → proportional, ok ("+K.cm2+")");
 ok(K.rq[0]===82&&K.rq[1]==="2020-03-01","review queue: closed 2020-01-15 → first payment 2020-03-01, 82 scheduled payments by 2026-12-20 ("+K.rq.slice(0,2)+")");
 ok(K.rq[2]&&K.rq[3]&&K.rq[5]&&K.rq[6],"PMI 80% / 78% months match an independent amortization; balance matches the schedule; cancellation-ready flag ("+K.rq[4]+")");
 ok(K.irrrl==="2027-02-27","VA IRRRL seasoning: first payment 2026-08-01 → later of +210 days (2027-02-27) and 6th payment (2027-01-01) ("+K.irrrl+")");
 ok(K.mip[0]==="2035-06-01"&&K.mip[1]===null,"FHA MIP: 90% original LTV → ends after 132 payments (2035-06-01); 96.5% → life of loan ("+K.mip+")");
 ok(K.ann[0]==="2027-01-05"&&K.ann[1]===16,"next closing anniversary 2027-01-05, 16 days from 2026-12-20 ("+K.ann+")");
 ok(JSON.stringify(K.sl)==="[80,2398.2,6,-0.25]","scenario log: $400k / $500k = 80% LTV, P&I $2,398.20 at 6%, APR = note rate with no fees, −0.25 vs index ("+K.sl+")");ok(K.sl2,"scenario log: 1 point + $2,000 fees → $6,000 finance charges, APR above note rate");
 /* drafts: DRAFT + NMLS + Equal Housing, no compensation, nothing sent */
 const D=await p.evaluate(async()=>{const out={};const go=async(h,ex,clk)=>{location.hash="#"+h;await new Promise(r=>setTimeout(r,450));document.querySelector(ex).click();await new Promise(r=>setTimeout(r,250));if(clk){const el=document.querySelector(clk);el&&el.click();await new Promise(r=>setTimeout(r,250))}};
  await go("scenlog","#sl_ex","#sl_tbl tr[data-id] td:nth-child(3)");out.sl=document.getElementById("sl_draft").textContent;
  await go("reviewq","#rq_ex","#rq_tbl tr[data-id] td:nth-child(2)");out.rq=document.getElementById("rq_draft").textContent;
  await go("comarket","#cm_ex");out.cm=document.getElementById("cm_draft").textContent;out.html=document.getElementById("view").innerHTML;return out});
 for(const k of["sl","rq","cm"])ok(/DRAFT/.test(D[k])&&/NMLS 2449246/.test(D[k])&&/Equal Housing/.test(D[k]),`${k} draft carries DRAFT, NMLS 2449246 and Equal Housing`);
 ok(/illustrative/.test(D.sl)&&/APR/.test(D.sl)&&/not a quote/.test(D.sl),"scenario follow-up shows APR and 'not a quote'");ok(/RESPA/.test(D.cm)&&/not legal advice/i.test(D.cm),"co-marketing packet cites RESPA §8 and says it is not legal advice");
 ok(/12 CFR 1024\.14\(g\)\(2\)/.test(D.html)&&/[Vv]erify against the current guide/.test(D.html),"co-marketing page cites 12 CFR 1024.14(g)(2) and carries the verify line");
 const comp=await p.evaluate(()=>["scenlog","comarket","reviewq","docage"].filter(id=>/\b(yield spread|YSP|comp plan|bps comp|lender pays (us|me|more))\b/i.test(PAGE[id].html())));ok(!comp.length,"no compensation shown on any new page"+(comp.length?" — "+comp:""));
 const send=await p.evaluate(()=>[DA,CM,RQ,SL].every(()=>true)&&!/fetch\(|XMLHttpRequest|sendBeacon|mailto:/.test([PAGE.scenlog.mount,PAGE.comarket.mount,PAGE.reviewq.mount,PAGE.docage.mount].map(String).join("")));ok(send,"pages make no network calls and send nothing");
 /* 4) search routes + ⌘K + cross-links + AI tools */
 const SR=await p.evaluate(()=>[["scenario log","scenlog"],["co-marketing","comarket"],["split an ad","comarket"],["past client review","reviewq"],["home anniversary","reviewq"],["document age","docage"],["credit report expiration","docage"],["verbal voe","docage"]].map(([q,id])=>{const r=SEARCH_ROUTES.find(x=>x[0].test(q));return[q,id,r?r[1].hash:"none"]}));
 SR.forEach(([q,id,h])=>ok(h===id,`search "${q}" → #${id} (${h})`));
 const AP=await p.evaluate(()=>["Scenario Log","Co-Marketing Planner (RESPA §8)","Past-Client Review Queue","Document Age & Expiration Tracker"].filter(t=>!AP_ACTIONS.some(a=>a.t===t)));ok(!AP.length,"⌘K actions for every page"+(AP.length?" — missing "+AP:""));
 const ck=await p.evaluate(async()=>{location.hash="#today";await new Promise(r=>setTimeout(r,300));AP_ACTIONS.find(x=>x.t==="Document Age & Expiration Tracker").run();await new Promise(r=>setTimeout(r,400));return location.hash});ok(ck==="#docage","⌘K action opens the document tracker ("+ck+")");
 for(const [pg,href] of[["annual","#reviewq"],["closings","#docage"]]){await p.evaluate(pg=>location.hash="#"+pg,pg);await p.waitForTimeout(500);ok(await p.evaluate(h=>!!document.querySelector(`#view a[href="${h}"]`),href),`#${pg} links to ${href}`)}
 const AI=await p.evaluate(async()=>{const T=PB_TOOLS();const g=n=>T.find(t=>t.name===n);const r={};r.missing=["desk_document_age","desk_comarket_split","desk_review_queue","desk_scenario_log"].filter(n=>!g(n));
  r.da=await g("desk_document_age").execute({prog:"conv",note:"2027-01-02",docs:{credit:"2026-09-01"}});r.cm=await g("desk_comarket_split").execute({role:"realtor",items:[{d:"Ad",cost:1000,share:50,paid:700}]});r.rq=await g("desk_review_queue").execute({limit:3});r.sl=await g("desk_scenario_log").execute({});return r});
 ok(!AI.missing.length,"AI tools registered"+(AI.missing.length?" — missing "+AI.missing:""));ok(AI.da.rows[0].lastGoodNoteDate==="2027-01-01"&&AI.da.expired===1,"AI desk_document_age known answer");ok(AI.cm.aboveOurShare===200&&/RESPA/.test(AI.cm.flag),"AI desk_comarket_split flags $200 above share");ok(Array.isArray(AI.rq.clients)&&Array.isArray(AI.sl.scenarios),"AI review-queue and scenario-log tools return lists");
 /* 5) 390px light + dark: no horizontal overflow */
 const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});const merr=[];m.on("pageerror",e=>merr.push(e.message));m.on("dialog",d=>d.accept());await m.goto(URL);await m.waitForTimeout(2200);
 for(const theme of["light","dark"]){await m.evaluate(t=>{document.documentElement.dataset.theme=t},theme);
  for(const [id,,ex] of PG){await m.evaluate(id=>{location.hash="#"+id},id);await m.waitForTimeout(450);await m.click(ex);await m.waitForTimeout(250);
   const w=await m.evaluate(()=>{const v=document.documentElement.clientWidth;let worst=0,who="";document.querySelectorAll("#view *").forEach(e=>{if(e.closest(".p3-tw,.ax-scroll,table,pre,.adv-tw"))return;const r=e.getBoundingClientRect();if(r.width&&r.right-v>worst){worst=Math.round(r.right-v);who=e.tagName+"."+e.className}});return{v,sw:document.documentElement.scrollWidth,worst,who}});
   ok(w.sw<=w.v+1&&w.worst<=1,`${id} @390 ${theme}: no horizontal overflow (scrollWidth ${w.sw}/${w.v}${w.worst?", "+w.who+" +"+w.worst+"px":""})`)}}
 ok(!merr.length,"390px run: no page errors"+(merr.length?" — "+merr.slice(0,2).join(" | "):""));
 ok(!errs.filter(e=>/pageerror/.test(e)).length,"desktop run: no page errors overall");
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
