/* VANESSA end-to-end checks (Playwright, synthetic data only — no real contacts, no live AI or connector calls).
   node vanessa/tests/e2e.js http://localhost:8765/vanessa-dashboard.html
   Serve vanessa/dist (or a merged live copy) first, e.g.  cd vanessa/dist && python3 -m http.server 8765
   Claude sampling and connector calls are replaced by in-page stubs; every assertion prints PASS/FAIL. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const STUB=`(()=>{window.__prompts=[];window.__mode="ok";window.__n=0;pbCall=async(srv,tool,args)=>({data:{results:[{response:{successful:true,data:{}}}]}});
 window.claude={use:async()=>{const f=async()=>({text:"x"});f.limits=async()=>({tools:{}});f.json=async(pr)=>{window.__n++;window.__prompts.push(pr);
  if(window.__mode==="transient"&&window.__n%2===1)throw{code:"overloaded",message:"overloaded"};if(window.__mode==="fail")throw{code:"invalid_request",message:"bad"};
  const a=(pr.match(/You are the "([^"]+)"/)||[])[1];
  if(/improve one AI agent/.test(pr))return{rules:["Keep texts under 40 words","No exclamation marks"],summary:"shorter"};
  if(a==="List Building")return{what:"Fit score",human:"Confirm",list:[{name:"Maria",type:"veteran",score:88,why:"VA",source:"lead",next:"call"}]};
  if(a==="Meeting Booking")return{what:"Booking reply",human:"Pick times",stage:"new lead",stage_why:"fresh",times:["Tue 10am"],drafts:[{channel:"email",subject:"Times",body:"Rates are 5.875% today. Guaranteed approval!"}]};
  if(a==="Personalization Research")return{what:"Brief",human:"Review",brief:"VA-heavy brokerage",fit:"VA",openers:["a","b"]};
  return{what:"Follow-up",human:"Review",stage:"warm",stage_why:"x",drafts:[{channel:"text",body:"Hi Maria, here is the VA video. Steven Shearrill · NMLS 2449246 · CA DRE #01988316"}]}};return f}};_pbSample=undefined;
 if(typeof cwAsk==="function")cwAsk=async()=>({text:"research",cites:[]});
 ["lw_state","st_queue","st_log","lw_ai_day","hx_traces","hx_day","hx_brk","hx_fb","st_lessons","hx_cfg","hx_rjwhy","sb_prospects","sb_cfg"].forEach(k=>store.set(k,/queue|log|traces|fb|prospects/.test(k)?[]:{}));store.set("lw_installed",0)})()`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000}});const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
 await p.goto(URL);await p.waitForTimeout(2500);
 /* pages render */
 for(const h of["today","licmap","worksheets","skilltree","aiorg","leadflow","sellbird","agenteng","callcenter","market"]){await p.evaluate(h=>location.hash="#"+h,h);await p.waitForTimeout(500);ok(await p.evaluate(()=>document.body.innerText.length>800),"page renders: "+h)}
 ok(await p.evaluate(()=>!!(cwAsk.__cc&&lrfRefresh.__cc&&nwFetch.__cc&&trSweep.__cc)),"Claude Code feed wraps research, rates, news and the reg sweep");
 await p.evaluate(STUB);
 /* harness */
 const H=await p.evaluate(async()=>{const st=hxSelfTest();const r={st:st.filter(x=>!x.ok).map(x=>x.n+": "+x.why)};
  await stRun("followup","thread",{state:"CA"});r.wrapped=!!(_pbSample&&_pbSample.__hx);const t=store.get("hx_traces",[])[0];r.trace=t&&t.label==="Follow-Up Drafting"&&t.ok;
  window.__mode="transient";window.__n=0;await pbJson('You are the "Retry" agent');r.retry=store.get("hx_traces",[])[0].retries===1;window.__mode="ok";
  store.set("hx_cfg",{paused:true});try{await pbJson("x");r.pause=false}catch(e){r.pause=e.code==="paused"}store.set("hx_cfg",{});
  window.__mode="fail";for(let i=0;i<4;i++){try{await pbJson('You are the "Flaky" agent')}catch(e){}}try{await pbJson('You are the "Flaky" agent')}catch(e){r.brk=e.code==="breaker_open"}window.__mode="ok";
  r.schemas=PB_TOOLS().every(t=>t.inputSchema&&t.inputSchema.type==="object");return r});
 ok(!H.st.length,"guardrail self-tests all pass"+(H.st.length?" — "+H.st.join(" | "):""));ok(H.wrapped&&H.trace,"harness wraps and traces agent calls");ok(H.retry,"harness retries a transient error");ok(H.pause,"kill switch blocks AI");ok(H.brk,"circuit breaker opens after repeated failures");ok(H.schemas,"every agent tool has an object input schema");
 /* lead workflow */
 const W=await p.evaluate(async()=>{store.set("hx_brk",{});const now=Date.now();store.set("ld_leads",[{id:"La",name:"Maria Test",phone:"760-555-0101",email:"maria@example.com",state:"CA",ts:now-6e5,mil:"Yes"},{id:"Lb",name:"Tom Test",phone:"512-555-0102",email:"tom@example.com",state:"TX",ts:now-5e5},{id:"Lc",name:"Old Test",phone:"760-555-0103",state:"CA",ts:now-20*864e5},{id:"Ld",name:"No Test",phone:"760-555-0104",state:"CA",ts:now-3e5,outcome:"Not interested"}]);
  await lwTick(true);const q1=stQ().length;await lwTick(true);const S=lwS();const book=stQ().find(x=>x.k==="booking");return{dup:stQ().length===q1,st:[S.La.stage,S.Lb.stage,S.Lc.stage,S.Ld.stage],bookFail:book&&book.pass===false,cover:omData().filter(n=>n.kind==="job"&&n.live).length}});
 ok(W.dup,"autopilot doesn't duplicate on a second pass");ok(W.st.join()==="Contacting,Referred out,Nurture,Parked","lead stages route correctly ("+W.st.join(", ")+")");ok(W.bookFail,"non-compliant booking draft fails its checks");ok(W.cover===22,"22/22 SkillTree Sales jobs covered ("+W.cover+")");
 /* learning loop */
 const Lp=await p.evaluate(async()=>{const it=await stRun("followup","Lead A",{state:"CA"});const Q=stQ();const x=Q.find(y=>y.id===it.id);x.out.drafts[0].body="Edited by Steven";x.edited=1;stSetQ(Q);await stApprove(it.id,"board");
  const it2=await stRun("followup","Lead B",{state:"CA"});const W=store.get("hx_rjwhy",{});W[it2.id]="too pushy";store.set("hx_rjwhy",W);const Q2=stQ();Q2.find(y=>y.id===it2.id).status="rejected";stSetQ(Q2);
  hxFbScan();const fb=store.get("hx_fb",[]);await hxLearn("followup",true);window.__prompts=[];await stRun("followup","Lead C",{state:"CA"});return{fb:fb.length>=2&&fb.some(f=>f.why==="too pushy")&&fb.some(f=>f.edited),inj:window.__prompts.some(pr=>/LESSONS FROM STEVEN/.test(pr))}});
 ok(Lp.fb,"feedback loop captures edits and rejection reasons");ok(Lp.inj,"learned lessons are injected into the agent's next run");
 /* graph */
 const G=await p.evaluate(()=>{const g=hxGraph();return{n:g.N.size,e:g.E.length,route:hxRoute("insurance closing").length}});ok(G.n>300&&G.e>300,"agent graph built ("+G.n+" nodes, "+G.e+" links)");ok(G.route>0,"graph routing answers 'who handles…'");
 await p.evaluate(()=>{location.hash="#agenteng";hxTab="graph"});await p.waitForTimeout(400);await p.evaluate(()=>route());await p.waitForTimeout(1500);ok(await p.evaluate(()=>!!hxG&&hxG.P.length>10),"graph canvas animates");
 /* sellbird */
 const SB=await p.evaluate(()=>{const y=sbYaml();return{appr:/require_approval:\s*true/.test(y),book:/partner-intro/.test(y),prompt:/-b claude\/focused-bardeen-klwryi/.test(SB_MAC_PROMPT)}});ok(SB.appr&&SB.book,"Sellbird config keeps approval on and has the partner booking link");ok(SB.prompt,"Mac setup prompt clones the right branch");
 /* LE & CD decoder */
 const LD=await p.evaluate(()=>{const a=ldAnalyze(LD_SAMPLES.a),b=ldAnalyze(LD_SAMPLES.b);const fl=x=>x.flags.map(f=>f[0]+":"+f[1]).join(" | ");
  return{aJ:Math.round(a.J),aC:Math.round(a.ctc),bC:Math.round(b.ctc*100)/100,bPI:Math.round(b.piCalc*100)/100,aFl:fl(a),bFl:fl(b),lines:LD_LE.length+LD_CD.length,fees:LD_FEES.length,qm:ldQmLimit(400000)}});
 ok(LD.aJ===19120&&LD.aC===16357,"Sample A (FHA LE) totals match the document: J $19,120, cash to close $16,357");
 ok(LD.bC===120056.18,"Sample B (conventional worksheet) cash to close matches $120,056.18 ("+LD.bC+")");
 ok(LD.bPI===2590.66,"Sample B P&I recalculates to $2,590.66 ("+LD.bPI+")");
 ok(/UFMIP/.test(LD.aFl)&&/ok:FHA UFMIP/.test(LD.aFl),"FHA UFMIP checked at 1.75% of base loan");
 ok(/ok:Prepaid interest/.test(LD.aFl)&&/360-day year/.test(LD.bFl),"prepaid interest recomputed (Sample A 365-day; Sample B detected as a 360-day year)");
 ok(/warn:Discount points/.test(LD.bFl)&&/fee worksheet, not a Loan Estimate/.test(LD.bFl),"Sample B flags 1.833 points and 'worksheet is not an LE'");
 ok(/ok:Seller credit/.test(LD.bFl),"seller credit checked against the conventional LTV limit");
 ok(LD.lines>=30&&LD.fees>=25&&LD.qm===12000,"LE/CD line library ("+LD.lines+" lines, "+LD.fees+" fees) and QM 3% limit");
 for(const t of["le","cd","fees","points","conc","dec","tol"]){await p.evaluate(t=>{location.hash="#lecd";ldTab=t},t);await p.evaluate(()=>route());await p.waitForTimeout(250);ok(await p.evaluate(()=>document.body.innerText.length>1500),"LE & CD tab renders: "+t)}
 await p.evaluate(()=>{ldTab="le";route()});await p.waitForTimeout(300);await p.click('.ld_l[data-id="A-points"]');ok(/Break-even|break-even/.test(await p.textContent("#ld_det")),"tapping a line on the LE shows its explanation");
 /* Claude Code feed (db stub) */
 const CC=await p.evaluate(async()=>{const docs={},subs={},added=[];const mk=path=>({onSnapshot:(fn)=>{(subs[path]=subs[path]||[]).push(fn);if(docs[path])fn({exists:true,data:()=>docs[path]});return()=>{}},get:async()=>({exists:!!docs[path],data:()=>docs[path]})});
  const ls=[];const snap=()=>({docs:added.map((d,i)=>({id:"r"+(i+1),data:()=>d}))});const fakeDb={doc:mk,collection:(c)=>({add:async(d)=>{added.push(d);ls.forEach(f=>f(snap()));return{id:"r"+added.length}},orderBy:()=>({limit:()=>({onSnapshot:(fn)=>{ls.push(fn);fn(snap());return()=>{}}})})})};
  const prevUse=window.claude&&window.claude.use;window.claude={use:async(n)=>n==="db"?fakeDb:(prevUse?prevUse(n):null)};ccDb=null;ccSubs=false;
  const now=Date.now();docs["ccfeed/rates"]={at:now,umbs:100.5,ticks:-4,coupon:"UMBS 5.5",y10:4.11,y10bp:2,pmms:6.21,pmmsWeek:"2026-11-20",vapar:5.9,asof:"2026-11-23 10:00 ET",sources:["https://example.com/a"]};
  docs["ccfeed/news"]={at:now,items:[{topic:"rates",h:"Test headline",why:"x",date:"2026-11-22",url:"https://example.com/n",source:"Ex"}]};
  docs["ccfeed/regs"]={at:now,items:[{d:"2026-11-20",t:"Test rule ZZ unique",who:"CFPB",lvl:"federal",status:"final",what:"w",impact:"i",action:"a",url:"https://example.com/r"}]};
  store.set("cc_regs_at",0);await ccSubscribe();await new Promise(r=>setTimeout(r,50));
  const q=store.get("lrf_quote",{});const nw=store.get("nw_cache",{});const reg=store.get("reg_live",[]);
  const lr=await lrfRefresh(false);
  const qa=await ccAsk("What is the FHA MIP?",false);
  return{rates:/^Claude Code/.test(q.src)&&q.umbs===100.5,news:nw.via==="Claude Code"&&nw.items.length===1,regs:reg.some(r=>r.t==="Test rule ZZ unique"),lr:!!lr&&/^Claude Code/.test(lr.src),queued:!!qa.id&&added.length===1&&added[0].status==="pending",tools:PB_TOOLS().filter(t=>/^claude_code/.test(t.name)).length}});
 ok(CC.rates&&CC.lr,"rates ticker reads the Claude Code feed");ok(CC.news,"Headline News reads the Claude Code feed");ok(CC.regs,"regulatory tracker merges Claude Code items");ok(CC.queued,"research questions queue for Claude Code when set to Claude Code");ok(CC.tools===2,"Claude Code agent tools registered");
 await p.evaluate(()=>{location.hash="#ccresearch"});await p.waitForTimeout(400);ok(await p.evaluate(()=>document.body.innerText.includes("Research inbox")&&document.body.innerText.includes("What is the FHA MIP?")),"Claude Code Research page shows the queued question");
 /* 2027 conforming limits */
 const LL=await p.evaluate(async()=>{const C=window.COUNTY_LIMITS;const riv=C.rows.find(r=>r[0]==="CA"&&/^Riverside/.test(r[1]));const la=C.rows.find(r=>r[0]==="CA"&&/^Los Angeles/.test(r[1]));const sd=C.rows.find(r=>r[0]==="CA"&&/^San Diego/.test(r[1]));const t=PB_TOOLS().find(t=>t.name==="loan_limits_2027");const r=t&&await t.execute({});return{base:C.base.conf[0],ceil:C.base.confCeil[0],pend:(C.pending||[]).length,riv:riv&&riv[3],la:la&&la[3],sd:sd&&sd[3],lim:LIMITS.baseline,tool:!!t,posts:r&&Object.keys(r.posts).length,nmls:r&&Object.values(r.posts).every(x=>/2449246/.test(x)||/STOP/.test(x))}});
 ok(LL.base===855400&&LL.ceil===1283100&&LL.lim===855400,"2027 conforming baseline $855,400 and ceiling $1,283,100");ok(LL.riv===855400&&LL.la===1283100&&LL.sd===1143100,"Riverside $855,400, Los Angeles $1,283,100, San Diego $1,143,100 ("+LL.sd+")");ok(LL.pend===0,"every county has its 2027 FHFA limit (none pending)");ok(LL.tool&&LL.posts===4&&LL.nmls,"loan_limits_2027 tool returns 4 client posts with NMLS");
 await p.evaluate(()=>{location.hash="#loanlimits"});await p.waitForTimeout(500);ok(await p.evaluate(()=>document.body.innerText.includes("2027 conforming loan limits are out")&&document.body.innerText.includes("1,283,100")&&!!document.querySelector(".ll_cp")),"Loan Limits page shows the 2027 announcement and client posts");
 await p.evaluate(()=>{location.hash="#today"});await p.waitForTimeout(500);ok(await p.evaluate(()=>document.body.innerText.includes("2027 conforming loan limits are out")),"Today screen shows the 2027 announcement");
 /* v142: design shell + new capabilities */
 const NV=await p.evaluate(async()=>{const r={};r.apple=document.documentElement.classList.contains("apple");r.favs=document.querySelectorAll("#nav .ap-sec").length>3&&!!document.querySelector('#nav button[data-p="closings"]');
  r.cd=dlBizBack("2026-11-30",3);r.cd2=dlBizBack("2026-12-22",3);r.hol=dlHolidays(2027).has("2027-11-25")&&dlHolidays(2026).has("2026-01-19");
  const ev=dlEvents({id:"t",name:"T",acc:"2026-11-20",coe:"2026-12-22",lock:"2026-12-18",inv:17,app:17,loan:17});r.loan=(ev.find(e=>e.label.startsWith("Loan contingency"))||{}).date;r.lockWarn=/BEFORE close/.test((ev.find(e=>e.kind==="lock")||{}).note||"");
  const t=n=>PB_TOOLS().find(x=>x.name===n);const ns=await t("seller_net_sheet").execute({price:850000,payoff:420000,commissionPct:5});r.net=Math.round(ns.net);
  const rb=await t("rent_vs_buy").execute({rent:3200,price:700000,years:7});r.rb=rb.final&&rb.final.y===7;const fr=await t("data_freshness").execute({});r.fr=fr.pending.length>=3;
  r.tick=MARKET.umbs.coupon==="UMBS 6.0"&&MARKET.pmms30>5&&/2026/.test(MARKET.asOf)&&!/simulated/.test(document.querySelector("#clock").textContent);return r});
 ok(NV.apple&&NV.favs,"new design shell: Favorites, sections and new pages in the sidebar");ok(NV.cd==="2026-11-25"&&NV.cd2==="2026-12-18"&&NV.hol,"TRID business days skip Sundays and federal holidays (Thanksgiving) — "+NV.cd+", "+NV.cd2);
 ok(NV.loan==="2026-12-07"&&NV.lockWarn,"contingency dates computed and a lock expiring before close is flagged ("+NV.loan+")");ok(NV.net===386565,"seller net sheet math ("+NV.net+")");ok(NV.rb&&NV.fr,"rent vs buy and data freshness tools respond");ok(NV.tick,"market shows a dated snapshot, never 'simulated'");
 await p.keyboard.press("Control+k");await p.waitForTimeout(250);await p.keyboard.type("rent vs");await p.waitForTimeout(150);await p.keyboard.press("Enter");await p.waitForTimeout(600);ok(await p.evaluate(()=>location.hash==="#loanadv"&&store.get("adv_tab","")==="rentbuy"&&!!document.querySelector("#rb_svg path")),"⌘K palette finds a page and opens it (old Rent vs. Buy page now opens the Loan Advisor Buy vs Rent tab)");
 for(const h of["closings","netsheet","freshness","market"]){await p.evaluate(h=>location.hash="#"+h,h);await p.waitForTimeout(500);ok(await p.evaluate(()=>document.body.innerText.length>800),"page renders: "+h)}
 /* v143: Lender Atlas */
 const LA=await p.evaluate(async()=>{const t=n=>PB_TOOLS().find(x=>x.name===n);const r={};r.mhl=Object.keys(window.LENDER_MHL||{}).length;
  const a=await t("lender_rank_scenario").execute({type:"mfg",state:"CA",fico:700,value:300000,loan:270000,mhWidth:"single",mhLand:"owned",mhYear:2010});
  r.sorted=a.ranked.every((x,i,A)=>!i||A[i-1].likelihood>=x.likelihood);r.reason=!!(a.ranked[0]&&a.ranked[0].reason&&a.ranked[0].askAE);
  const RO=a.ruledOut.map(x=>x.lender+": "+x.why.join("; "));r.aaa=RO.some(x=>/^AAA Lendings: .*manufactured/i.test(x));r.angel=RO.some(x=>/No single-wide/.test(x))&&!a.ranked.some(x=>RO.some(y=>y.startsWith(x.lender+":")))&&!RO.some(x=>/^(Equity Prime|JMAC|Freedom|Kind)[^:]*: No manufactured homes/.test(x));
  const l=await t("lender_rank_scenario").execute({type:"lot",state:"CA",fico:700,value:200000,loan:120000,landType:"raw",acres:5});r.fnba=l.ranked.some(x=>/FNBA/.test(x.lender));
  const l2=await t("lender_rank_scenario").execute({type:"lot",state:"CA",fico:700,value:200000,loan:150000,landType:"raw",acres:5});r.ltvStop=l2.ruledOut.some(x=>/FNBA/.test(x.lender)&&/LTV/.test(x.why.join(" ")));
  const m=await t("lender_niche_matrix").execute({niche:"mh"});r.mx=m.offered.length>=10&&m.notOffered.length>=3;r.comp=!/\b(lpc|bps|basis points)\b|comp(ensation)?\s*[:=]?\s*\d/i.test(JSON.stringify(a.ranked));return r});
 ok(LA.mhl>=60,"Lender Atlas: MH & land research loaded for "+LA.mhl+" lenders");ok(LA.sorted&&LA.reason,"lenders ranked by approval likelihood with a reason and AE questions");
 ok(LA.aaa&&LA.angel,"MH rules: lender that excludes MH and lender that excludes single-wides are ruled out");ok(LA.fnba&&LA.ltvStop,"land rules: raw-land lender ranks; land LTV over its max is ruled out");ok(LA.mx,"niche matrix lists MH lenders and exclusions");ok(LA.comp,"ranking output carries no compensation terms");
 for(const t of["rank","matrix","profile"]){await p.evaluate(t=>{location.hash="#lenderatlas";laTab=t},t);await p.evaluate(()=>route());await p.waitForTimeout(400);ok(await p.evaluate(()=>document.body.innerText.length>1500),"Lender Atlas tab renders: "+t)}
 /* v144: Real CD, field by field */
 await p.evaluate(()=>{ldTab="cdreal";location.hash="#lecd"});await p.evaluate(()=>route());await p.waitForTimeout(1200);
 const CR=await p.evaluate(async()=>{const F=(window.CD_MAP||{}).fields||[];const inb=F.every(f=>f.b.every(v=>v>=0&&v<=100)&&f.b[0]+f.b[2]<=100.5&&f.b[1]+f.b[3]<=100.5);const pages=new Set(F.map(f=>f.p)).size;const img=document.querySelector(".cdr-doc img");const full=F.every(f=>f.what&&f.say&&f.t);
  const t=await PB_TOOLS().find(x=>x.name==="cd_field_explain").execute({query:"prepaid interest"});return{n:F.length,inb,pages,full,img:!!img&&img.naturalWidth>500,hs:document.querySelectorAll(".cdr-hs").length,tool:t.count>=1&&/17\.44/.test(JSON.stringify(t))}});
 ok(CR.n>=100&&CR.pages===5&&CR.full,"Real CD: "+CR.n+" fields across 5 pages, each with an explanation and a borrower script");ok(CR.inb&&CR.img&&CR.hs>=20,"Real CD: page image loads and hotspots sit on the form ("+CR.hs+" on page 1)");ok(CR.tool,"cd_field_explain tool answers from the field map");
 await p.click('.cdr-hs[data-f="p1-pi"]');await p.waitForTimeout(400);ok(await p.evaluate(()=>/Say it to your borrower/i.test(document.body.innerText)&&/761\.78/.test(document.querySelector("#cdr_side").innerText)),"tapping a CD field opens its explanation and script");
 /* v145: Benefits & How to Apply */
 const BNT=await p.evaluate(async()=>{const T=n=>PB_TOOLS().find(x=>x.name===n);const a=await T("benefits_find").execute({vet:true,vet100:true,buying:true});const b=await T("benefit_howto").execute({name:"AB 1361"});const c=await T("benefit_howto").execute({name:"SB 296"});return{n:a.count,names:a.benefits.map(x=>x.name).join("|"),ab:/preliminary/i.test(JSON.stringify(b))&&/escrow/i.test(b.clientSteps||""),sb:/BOE-261-G/.test(JSON.stringify(c))&&/1,000,000/.test(c.value||"")}});
 ok(BNT.n>=5&&/SB 296/.test(BNT.names)&&/AB 1361/.test(BNT.names),"benefits screener: 100% disabled veteran buyer gets SB 296, AB 1361 and more ("+BNT.n+")");ok(BNT.ab&&BNT.sb,"how-to-apply: AB 1361 preliminary letter in escrow; SB 296 via BOE-261-G");
 await p.evaluate(()=>{location.hash="#benefits"});await p.waitForTimeout(500);await p.click('.bn_t[data-id="sb296"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>/Where to file/i.test(document.body.innerText)&&/County assessor/.test(document.body.innerText)),"Benefits page opens a how-to-apply card");
 /* v146: Weekly briefing */
 const WBX=await p.evaluate(async()=>{const r=await PB_TOOLS().find(x=>x.name==="weekly_briefing").execute({});return{n:r.timeline.length,hp:r.timeline.some(e=>/35,500/.test(e.t)),sd:r.timeline.some(e=>/1,143,100/.test(e.w)),pend:r.pending.length,fr:FR_PENDING.every(x=>!/county file/.test(x.t))}});
 ok(WBX.n>=15&&WBX.hp&&WBX.sd,"weekly briefing: "+WBX.n+" dated changes incl. 2027 HPML $35,500 and San Diego $1,143,100");ok(WBX.pend>=5&&WBX.fr,"pending list current; FHFA county file no longer pending");
 await p.evaluate(()=>{location.hash="#briefing"});await p.waitForTimeout(500);ok(await p.evaluate(()=>document.body.innerText.includes("Readiness timeline")),"briefing page renders");
 /* v148: Local market */
 const LMX=await p.evaluate(async()=>{const r=await PB_TOOLS().find(x=>x.name==="local_market").execute({});return{ca:!!(r.ca&&r.ca.medianSFR),cty:(r.counties&&Object.keys(r.counties).length)||0,st:Object.keys(r.states||{}).length}});
 ok(LMX.ca&&LMX.cty>=2&&LMX.st>=4,"local market: CA, both counties and 4 other states loaded");
 await p.evaluate(()=>{location.hash="#localmkt"});await p.waitForTimeout(500);ok(await p.evaluate(()=>document.body.innerText.includes("Affordability")&&document.body.innerText.includes("Military BAH")),"Local Market page renders");
 /* v150: 2027 numbers + BAH */
 const YX=await p.evaluate(async()=>{const T=n=>PB_TOOLS().find(x=>x.name===n);const b=await T("bah_2027").execute({area:"San Diego",rank:"E-5"});const v=await T("values_2027").execute({query:"conforming"});return{e5:b.rows&&b.rows[0]&&b.rows[0].bah,rel:b.released,v:v.count,cov:b.rows&&b.rows[0]&&b.rows[0].vaPriceCovered,pow:/Powell/.test(JSON.stringify(MARKET))}});
 ok(YX.rel&&YX.e5===3945&&YX.cov>300000,"2027 BAH loaded: San Diego E-5 w/dep $"+YX.e5+" covers ~$"+YX.cov);ok(YX.v>=1&&!YX.pow,"2027 values load; market text names the current Fed chair");
 await p.evaluate(()=>{location.hash="#y2027"});await p.waitForTimeout(500);ok(await p.evaluate(()=>document.body.innerText.includes("2027 BAH")&&!!document.querySelector("#y27_m")),"2027 Numbers page renders with the BAH selector");
 /* v152: Loan Advisor */
 const ADX=await p.evaluate(async()=>{const D=ADV_T.find(t=>t.id==="debt").d();const all=ADV.debt(D),none=ADV.debt({...D,debts:D.debts.map(d=>({...d,inc:false}))}),reno=ADV.debt({...D,cashOut:15000});
  const L1=ADV.loanCalc({program:"conv",price:300000,downPct:0,rate:4,term:30,fees:3000,interimDays:30*300/(300000*0.04/12)},{horizon:30});const bd=ADV.buydown({loan:300000,rate:4,term:30,points:3,drop:0.5});
  const fha=ADV.loanCalc({program:"fha",price:500000,downPct:3.5,rate:7,term:30},{});const st=ADV.strike({bal:400000,rate:7.5,term:30,start:"2025-06-01",program:"conv",cost:4000},{rate:6.5});const h=ADV.hpiStats("sd");
  const T=n=>PB_TOOLS().find(x=>x.name===n);const t1=await T("adv_debt_consolidation").execute({});const t2=await T("adv_appreciation").execute({area:"riverside"});
  return{s:Math.round(all.savings),fr:Math.round(all.front),bk:Math.round(all.back),av:Math.round(all.avail),def:Math.round(none.savings),rs:Math.round(reno.savings),nm:reno.newM,sv:reno.savedM,a5:reno.rows.map(r=>Math.round(r.e)+"/"+Math.round(r.p)).join(" "),apr:L1.aprFull.toFixed(2),pi:Math.round(L1.pi),bt:Math.round(bd.perm.trueSave),bty:Math.round(bd.perm.trueBE/12),uf:Math.round(fha.up),mip:fha.miNote,st:st.inMoney&&st.trueBE<st.simpleBE+1,h:h&&h.last,tool:Math.round(t1.savings)===1390&&t2.series.length===1}});
 ok(ADX.s===1390&&ADX.fr===20&&ADX.bk===25&&ADX.av===34244,"debt consolidation reproduces the CMA Book example: saves $1,390, front 20%, back 25%, $34,244 to 75% LTV");
 ok(ADX.def===-127,"no debts included: monthly deficit $127 ("+ADX.def+")");
 ok(ADX.rs===1314&&ADX.nm===170&&ADX.sv===155,"applying $1,314 savings: new term 170 payments, 155 saved");
 ok(ADX.a5==="45465/128027 99612/288291 152552/449943","amortization gained after 5/10/14y2m matches ("+ADX.a5+")");
 ok(ADX.apr==="4.09"&&ADX.pi===1432,"APR estimate: $300k at 4% with $3,300 costs = 4.09% (CMA p.30)");
 ok(ADX.bt===42&&ADX.bty===18,"permanent buydown true break-even ~$42/mo, ~18 yrs (CMA p.32)");
 ok(ADX.uf===8444&&/0.55%/.test(ADX.mip),"FHA UFMIP 1.75% and annual MIP 0.55% applied");
 ok(ADX.st,"Strike Rate flags an in-the-money loan with a true break-even");
 ok(ADX.h==="2026 Q3"&&ADX.tool,"FHFA HPI loaded through 2026 Q3; Loan Advisor AI tools answer");
 for(const t of["agenda","purchase","strike","debt","heloc","compare","wait","mil","buydown","shock","reno","rentbuy","apprec","amort","market","content","guides"]){await p.evaluate(t=>{store.set("adv_tab",t);location.hash="#x";location.hash="#loanadv"},t);await p.waitForTimeout(250);ok(await p.evaluate(()=>(document.querySelector("#adv_out")||{innerText:""}).innerText.length>300),"Loan Advisor tab renders: "+t)}
 await p.evaluate(()=>{store.set("adv_tab","debt");location.hash="#x";location.hash="#loanadv"});await p.waitForTimeout(300);await p.click('[data-a="none"]');await p.waitForTimeout(200);
 ok(await p.evaluate(()=>/monthly deficit/.test(document.querySelector("#adv_out").innerText)),"Deselect all turns the debt scenario into a deficit");await p.click('[data-a="all"]');await p.waitForTimeout(200);
 await p.click("#adv_present");await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.querySelector("#adv_pres")&&/1,390/.test(document.querySelector("#adv_pres").innerText)),"presentation mode opens with the result");await p.keyboard.press("Escape");await p.waitForTimeout(200);ok(await p.evaluate(()=>!document.querySelector("#adv_pres")),"presentation mode closes with Esc");
 ok(await p.evaluate(()=>{const c=advContent();return c.length>=6&&c.every(x=>/NMLS 2449246/.test(x.short)&&/NMLS 1921615/.test(x.short)&&/Equal Housing/.test(x.short)&&/not a rate quote/.test(x.short))}),"content drafts carry NMLS, Equal Housing and 'not a quote' lines");
 ok(await p.evaluate(()=>!/compensation[^.]{0,40}(bps|basis points|\$)/i.test(ADV_T.map(t=>{try{return t.o(t.d())}catch(e){return ""}}).join(" "))),"Loan Advisor never shows LO compensation");
 /* Loan Advisor v154: CMA coverage index, Private Client and CMA Lab tools, consolidation */
 const NEWT=["coverage","truebe","apr","skip","real","bonds","cycle","econ","recess","lockdesk","bestloan","balsheet","leverage","mc","tax","assetdep","ioarm","sbloc","bridge","portfolio","recast","amortviz","liquidity","studio","pcsum"];
 for(const t of NEWT){await p.evaluate(t=>{store.set("adv_tab",t);location.hash="#x";location.hash="#loanadv"},t);await p.waitForTimeout(200);ok(await p.evaluate(()=>{const x=(document.querySelector("#adv_out")||{innerText:""}).innerText;return x.length>300&&!/\bNaN\b|undefined/.test(x)}),"Loan Advisor tab renders cleanly: "+t)}
 const LA4=await p.evaluate(async()=>{const r={};r.cov=ADV_CMA.length;r.unmapped=ADV_CMA.filter(x=>x[4][0]!=="#"&&!ADV_T.find(t=>t.id===x[4])).length;r.elite=ADV_ELITE.filter(x=>x[1][0]!=="#"&&!ADV_T.find(t=>t.id===x[1])).length;
  r.nav=PAGES.flatMap(g=>g[1]||g.items||[]).map(x=>Array.isArray(x)?x[0]:x.id||x).filter(x=>x==="loanadv"||x==="rentbuy");r.ids=new Set(ADV_T.map(t=>t.id)).size===ADV_T.length;
  const a=ADV.mc(Object.assign(advTool("mc").d(),{n:200,seed:7})),b=ADV.mc(Object.assign(advTool("mc").d(),{n:200,seed:7}));r.mc=a.pWin===b.pWin&&AX.pct(a.diff,.5)===AX.pct(b.diff,.5)&&a.pWin>0&&a.pWin<1;
  const A=ADV.ioarm(Object.assign(advTool("ioarm").d(),{start:6,margin:2.75,caps:"5/1/5",fixY:5,io:0,idx:""}));r.arm=Math.max(...A.S[2].R.map(x=>x.rate))<=11.0001&&A.S[2].max>A.init&&A.S[0].R[0].rate===6;
  const X=ADV.tax({fs:"mfj",bal:1500000,rate:6,int:"",grand:false,prop:24000,sit:60000,magi:650000,other:0,mtr:35,std:""});r.tax=Math.round(X.share*100)===50&&X.cap===10000&&X.salt===10000&&X.std===32200;
  const D=ADV.ad(advTool("assetdep").d());r.ad=Math.round(D.inc)===17819;
  const R=ADV.recast(advTool("recast").d());r.recast=R.opts[2].pay<R.opts[0].pay&&R.opts[1].pm<R.opts[0].pm;
  r.tb=ADV.trueBE?true:false;const C=ADV.coc(advTool("sbloc").d());r.coc=C.hRate===7.75&&C.sRate===6.625&&/4\.00.{1,4}4\.25/.test(C.pr.src);const T=n=>PB_TOOLS().find(x=>x.name===n);const ci=await T("adv_cma_index").execute({q:"debt consolidation"});const pv=await T("adv_payoff_vs_invest").execute({n:100});r.ai=ci.items.length>0&&pv.pWin===undefined&&pv.pInvestWins>=0;return r});
 ok(LA4.cov>=120&&LA4.unmapped===0&&LA4.elite===0,"CMA Book coverage index: "+LA4.cov+" items, every one mapped to a Loan Advisor tab");
 ok(LA4.nav.length===1&&LA4.nav[0]==="loanadv"&&LA4.ids,"Loan Advisor appears once in the navigation; the old Rent vs. Buy page is folded in");
 ok(LA4.mc,"payoff-vs-invest Monte Carlo is seeded and repeatable");ok(LA4.arm,"ARM stress test respects initial / periodic / lifetime caps");
 ok(LA4.tax,"interest & SALT estimator: $750k limit on a $1.5M balance = 50%, SALT phase-down floors at $10,000, TY2026 standard deduction");
 ok(LA4.ad,"asset-depletion qualifier: net eligible assets ÷ 360 + other income = $17,819/mo");ok(LA4.recast,"recast lowers the payment; prepaying shortens the term");ok(LA4.coc,"cost of capital: HELOC and SBLOC indexes come from the dated Fed funds snapshot (prime = upper bound + 3)");ok(LA4.ai,"Loan Advisor AI tools: CMA index and Monte Carlo respond");
 await p.evaluate(()=>{location.hash="#rentbuy"});await p.waitForTimeout(600);ok(await p.evaluate(()=>location.hash==="#loanadv"&&store.get("adv_tab","")==="rentbuy"),"#rentbuy redirects to the Loan Advisor Buy vs Rent tab");
 ok(await p.evaluate(()=>!!document.querySelector('#ax_wl[href="#wealthlab"]')),"Loan Advisor links to the Wealth & Leverage Lab");
 await p.evaluate(()=>{store.set("adv_tab","studio");location.hash="#x";location.hash="#loanadv"});await p.waitForTimeout(300);await p.click("#adv_present");await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.querySelector("#adv_pres")&&document.querySelectorAll("#adv_pres .ax-col").length>=3),"Scenario Studio presents scenarios side by side");await p.keyboard.press("Escape");await p.waitForTimeout(200);
 /* layout */
 await p.setViewportSize({width:390,height:800});for(const h of["leadflow","agenteng","sellbird","lecd","ccresearch","loanlimits","closings","netsheet","rentbuy","today","lenderatlas","benefits","briefing","localmkt","y2027","loanadv"]){await p.evaluate(h=>location.hash="#"+h,h);await p.waitForTimeout(500);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"no sideways scroll on a phone: "+h)}
 for(const t of NEWT){await p.evaluate(t=>{store.set("adv_tab",t);location.hash="#x";location.hash="#loanadv"},t);await p.waitForTimeout(200);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"no sideways scroll on a phone: Loan Advisor "+t)}
 /* v155 health sweep: phone overflow on pages/tabs that used to scroll sideways (still 390px here) */
 const TABSEL="#view .tabs button, #view [role=tab], #view .seg button, #view button[data-t], #view button[data-tab]";
 for(const [h,k,v] of [["pushbutton"],["callcenter"],["lprofiles"],["lenderedge"],["automation"],["toolkit"],["opscmd"],["aiteam"],["runbooks"],["pricing"],["vamaster"],["lcompare"]]){
  await p.evaluate(([h,k,v])=>{if(k)store.set(k,v);location.hash="#x";location.hash="#"+h},[h,k,v]);await p.waitForTimeout(350);
  const tabs=await p.$$eval(TABSEL,x=>x.filter(e=>e.offsetParent).length);let worst=0,where="";
  for(let i=0;i<Math.min(tabs,12);i++){await p.evaluate(([i,sel])=>{const L=[...document.querySelectorAll(sel)].filter(e=>e.offsetParent);L[i]&&L[i].click()},[i,TABSEL]);await p.waitForTimeout(150);
   const sw=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(sw>worst){worst=sw;where=await p.evaluate(([i,sel])=>{const L=[...document.querySelectorAll(sel)].filter(e=>e.offsetParent);return L[i]?L[i].textContent.trim().slice(0,30):""},[i,TABSEL])}}
  const sw0=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(sw0>worst)worst=sw0;
  ok(worst<=1,`no sideways scroll on a phone: #${h}${v?" › "+v:""} and its tabs (${worst}${where?" on "+where:""})`)}
 await p.setViewportSize({width:1280,height:1000});
 /* v155: navigation lists each page once; ⌘K exact titles; global search opens Wealth Lab tools */
 const NAV=await p.evaluate(()=>{const ids=PAGES.flatMap(g=>g[1].map(x=>x[0]));return{dup:ids.filter((x,i)=>ids.indexOf(x)!==i),missing:ids.filter(x=>!PAGE[x])}});
 ok(!NAV.dup.length&&!NAV.missing.length,"sidebar lists every page once and every entry opens a page"+(NAV.dup.length?" — duplicates: "+NAV.dup.join(", "):""));
 for(const [q,id] of [["Process Improvement","improve"],["Process Improvement & Scale","improve2"]]){await p.evaluate(()=>{location.hash="#today"});await p.waitForTimeout(150);await p.keyboard.press("Control+k");await p.waitForTimeout(150);await p.fill("#ap_q",q);await p.waitForTimeout(100);await p.keyboard.press("Enter");await p.waitForTimeout(300);
  ok(await p.evaluate(id=>location.hash==="#"+id,id),`⌘K: the exact page title "${q}" opens #${id}`)}
 for(const [q,id] of [["triple compounding","triple"],["cost segregation","costseg"],["1031 exchange calculator","x1031"]]){await p.evaluate(()=>{location.hash="#today"});await p.waitForTimeout(150);await p.fill("#gs_q",q);await p.waitForTimeout(400);await p.press("#gs_q","Enter");await p.waitForTimeout(500);
  ok(await p.evaluate(id=>location.hash==="#wealthlab"&&store.get("wl_tab","")===id,id),`global search "${q}" opens Wealth Lab › ${id}`)}
 await p.evaluate(()=>{location.hash="#today"});await p.waitForTimeout(150);await p.fill("#gs_q","credit simulator");await p.waitForTimeout(400);await p.press("#gs_q","Enter");await p.waitForTimeout(400);
 ok(await p.evaluate(()=>location.hash==="#credit"),"global search: a page's own name ranks that page first (credit simulator → #credit)");
 ok(!errs.length,"no page or console errors"+(errs.length?" — "+errs.slice(0,3).join(" | "):""));
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
