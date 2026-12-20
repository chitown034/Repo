/* Rate Factors center, Economic Reports and Market Read (app150–app156). Playwright, synthetic db documents only.
   node vanessa/tests/ratefactors.test.js http://localhost:8765/vanessa-dashboard.html
   Covers: render with db values and with an empty db; no NaN/undefined/Infinity; stale logic; decomposition sums; gauge rules;
   release-date known answers (jobs rule, first-Friday, OPM holiday shifts); confirmed vs projected labels; valid .ics / CSV;
   playbook trigger known answers; narrative follows db values; draft disclosures; search / ⌘K routes; AI tools; widgets; 390px light + dark. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const BAD=/\bNaN\b|undefined|Infinity|\[object Object\]/;
const TABS=["ratefactors","econreports","marketread"];
const DAY=864e5,iso=d=>new Date(d).toISOString().slice(0,10);
const now=Date.now();
const H=(a,n,step)=>Array.from({length:n},(_,i)=>+(a+i*step).toFixed(3));
const DOC={v:1,at:now,asOf:iso(now),by:"test fixture",failed:[],factors:{
 t10:{v:4.5,unit:"%",date:iso(now-DAY),rel:iso(now-DAY),prev:4.4,chg:0.1,hist:H(4.2,30,0.01),src:"fixture Treasury",url:"https://example.gov/t",ok:true},
 t5:{v:4.2,unit:"%",date:iso(now-DAY),rel:iso(now-DAY),prev:4.15,chg:0.05,hist:H(4.0,30,0.007),src:"fixture",ok:true},
 t2:{v:4.1,unit:"%",date:iso(now-DAY),rel:iso(now-DAY),prev:4.05,chg:0.05,hist:H(4.0,30,0.003),src:"fixture",ok:true},
 pmms30:{v:6.9,unit:"%",date:iso(now-2*DAY),rel:iso(now-2*DAY),prev:6.95,chg:-0.05,hist:H(7.4,20,-0.025),src:"fixture PMMS",ok:true},
 spread:{v:2.4,unit:"pts",date:iso(now-2*DAY),rel:iso(now-2*DAY),prev:2.5,chg:-0.1,hist:H(2.6,20,-0.01),src:"fixture",ok:true},
 umbs:{v:99.5,unit:"price",date:iso(now-DAY),rel:iso(now-DAY),prev:99.3,chg:0.2,src:"fixture",ok:true},
 fedrange:{v:4.125,txt:"4.00%–4.25%",unit:"% (midpoint)",date:iso(now-10*DAY),rel:iso(now-10*DAY),prev:3.875,chg:0.25,src:"fixture Fed",ok:true},
 corecpi:{v:3.1,unit:"% y/y",date:"Nov 2026",rel:iso(now-9*DAY),mm:0.3,src:"fixture BLS",ok:true},
 cpi:{v:3.4,unit:"% y/y",date:"Nov 2026",rel:iso(now-9*DAY),mm:0.2,src:"fixture BLS",ok:true},
 payrolls:{v:-6,unit:"thousand (m/m change)",date:"Nov 2026",rel:iso(now-15*DAY),src:"fixture BLS",ok:true},
 unemp:{v:4.0,unit:"%",date:"Nov 2026",rel:iso(now-15*DAY),src:"fixture BLS",ok:true},
 fhfahpi:{v:2.5,unit:"% y/y",date:"2026-09",rel:iso(now-25*DAY),mm:0.04,src:"fixture FHFA",ok:true},
 vix:{v:null,ok:false,src:"fixture FRED",note:"source unreachable ⚑"}}};
const ECON={v:1,at:now,reports:{ccredit:{v:1.4,unit:"% annual rate",period:"Oct 2026",rel:iso(now-3*DAY),prev:2.0,src:"fixture G.19",url:"https://example.gov/g19",ok:true}}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
 const errs=[];p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR|Content Security Policy|favicon/i.test(m.text()))errs.push("console: "+m.text())});
 await p.goto(URL);await p.waitForTimeout(2600);
 const go=async id=>{await p.evaluate(id=>{store.set("adv_"+id,null);advGo(id)},id);await p.waitForTimeout(300)};
 const outText=()=>p.evaluate(()=>{const o=document.getElementById("adv_out");return o?o.innerText:""});
 ok(await p.evaluate(TABS=>TABS.every(id=>ADV_T.some(t=>t.id===id&&t.g==="Rate & Lock")),TABS),"tabs ratefactors/econreports/marketread exist in Rate & Lock");
 /* 1) empty db */
 await p.evaluate(()=>{RFX.doc=null;RFX.hist=null;RFX.econ=null;RFX.src="none";ECO.cal=null;ECO.memo=null});
 for(const id of TABS){const e0=errs.length;await go(id);const t=await outText();ok(t.length>400,`${id}: renders with an empty db (${t.length} chars)`);ok(!BAD.test(t),`${id}: empty db → no NaN/undefined/Infinity${BAD.test(t)?" — "+t.match(BAD)[0]:""}`);ok(errs.length===e0,`${id}: empty db → no errors${errs.length>e0?" — "+errs.slice(e0).join(" | "):""}`)}
 await go("ratefactors");ok(/not available/.test(await outText())&&/⚑/.test(await outText()),"empty db: missing factors show 'not available' with ⚑");
 await go("econreports");ok(/projections only|projected/.test(await outText()),"empty db: calendar falls back to projected dates");
 /* 2) db values */
 await p.evaluate(([D,E])=>{RFX.ingest(D,{rows:[]},E);ECO.setCal({v:1,at:Date.now(),confirmed:[["fomc","2027-01-27","14:00","Fed FOMC calendar (fixture)","meeting 01-26 to 01-27"],["retail","2027-01-15","08:30","Census (fixture)",""]],diffs:[],checked:{}})},[DOC,ECON]);
 for(const id of TABS){const e0=errs.length;await go(id);const t=await outText();ok(!BAD.test(t),`${id}: db values → no NaN/undefined/Infinity${BAD.test(t)?" — "+t.match(BAD)[0]:""}`);ok(errs.length===e0,`${id}: db values → no errors${errs.length>e0?" — "+errs.slice(e0).join(" | "):""}`)}
 await go("ratefactors");const rt=await outText();ok(/4\.50%/.test(rt)&&/fixture Treasury/.test(rt),"ratefactors shows the db value (4.50%) and its source");ok(/source unreachable/.test(rt)||/not available/.test(rt),"failed source shows its ⚑ note");
 ok(await p.evaluate(()=>!!document.querySelector("#rfx_center .rfx-spark")),"sparklines render from db history");
 /* 3) stale logic */
 const ST=await p.evaluate(()=>{const d=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);return[RFX.stale("t10",new Date(),{v:4.5,rel:d(1),ok:true}),RFX.stale("t10",new Date(),{v:4.5,rel:d(9),ok:true}),RFX.stale("cpi",new Date(),{v:3,rel:d(30),ok:true}),RFX.stale("cpi",new Date(),{v:3,rel:d(60),ok:true}),RFX.stale("t10",new Date(),{v:null,ok:false})]});
 ok(ST.join()==="false,true,false,true,false","stale: daily 1d fresh / 9d stale; monthly 30d fresh / 60d stale; missing value never 'stale' ("+ST+")");
 /* 4) decomposition sums */
 const DC=await p.evaluate(()=>{const a=ADV.rfDecomp(6.9,4.5,"5.6"),b=ADV.rfDecomp(6.9,4.5,"");return{a:Math.abs(a.t10+a.mbs+a.ps-6.9),b:Math.abs(b.t10+b.spread-6.9),has:a.has,hasB:b.has}});
 ok(DC.a<1e-9&&DC.has,"decomposition: 10-yr + MBS spread + primary–secondary = rate");ok(DC.b<1e-9&&!DC.hasB,"decomposition without MBS yield: 10-yr + spread = rate");
 const YP=await p.evaluate(()=>{const R=RFX.you(Object.assign({},RFX.YOU_D,{llpa:""}));const R2=RFX.you(Object.assign({},RFX.YOU_D,{llpa:"0.5",pts:1,conv:4.5}));return{f:R.flag,f2:R2.flag,d:+(R2.rate-R2.base).toFixed(4),apr:R2.apr>=R2.rate}});
 ok(YP.f&&!YP.f2,"your-rate panel flags a blank LLPA ⚑");ok(Math.abs(YP.d-(-0.5/4.5))<1e-4&&YP.apr,"your-rate panel: rate = avg + (LLPA − points)/conversion, APR ≥ rate (illustrative)");
 /* 5) gauge rules */
 const G=await p.evaluate(()=>{const g=(id,r)=>RFX.gauge(id,Object.assign({ok:true},r)).p;return{y1:g("t10",{v:4.5,chg:0.05}),y0:g("t10",{v:4.5,chg:0.02}),ym:g("t10",{v:4.5,chg:-0.04}),pr:g("umbs",{v:99.5,chg:0.2}),pd:g("umbs",{v:99.5,chg:-0.15}),sp:g("spread",{v:2.4,chg:0.06}),i1:g("cpi",{v:3.2,mm:0.4}),i0:g("cpi",{v:2.5,mm:0.2}),im:g("cpi",{v:1.8,mm:0}),pay1:g("payrolls",{v:200}),paym:g("payrolls",{v:20}),un:g("unemp",{v:4.2,chg:0.2}),fed:g("fedrange",{v:4.1,chg:0.25}),none:RFX.gauge("t10",{v:null,ok:false}).p}});
 ok(G.y1===1&&G.y0===0&&G.ym===-1,"gauge yield rule ±3 bp");ok(G.pr===-1&&G.pd===1,"gauge price rule is inverse (MBS up → rates ↓)");ok(G.sp===1,"gauge spread rule ±5 bp");
 ok(G.i1===1&&G.i0===0&&G.im===-1,"gauge inflation rule (level + m/m)");ok(G.pay1===1&&G.paym===-1,"gauge payrolls ≥150K / ≤50K");ok(G.un===-1,"gauge unemployment rising → ↓");ok(G.fed===1,"gauge policy hike → ↑");ok(G.none===null,"gauge: missing value → no reading");
 const BD=await p.evaluate(()=>{const B=RFX.board();return{net:B.net,sum:B.up.reduce((a,x)=>a+x.c.w,0)-B.dn.reduce((a,x)=>a+x.c.w,0),tilt:B.tilt}});ok(BD.net===BD.sum&&["up","down","balanced"].includes(BD.tilt),"pressure board net = weighted ↑ − weighted ↓");
 /* 6) release-date known answers */
 const K=await p.evaluate(()=>{const j=(y,m)=>ECO.iso(ECO.jobsDate(y,m));const hol=y=>ECO.holidays(y).map(h=>h.d);const ev=ECO.events();const f=(id,pre)=>ev.filter(e=>e.id===id&&e.d.startsWith(pre)).map(e=>e.d);
  return{jobs:[j(2023,9),j(2023,10),j(2021,1),j(2021,7),j(2026,12),j(2027,1)],fri:ECO.iso(ECO.nthWd(2027,2,1,5)),h27:hol(2027),h22:hol(2022),claimsTG:f("claims","2027-11"),pmmsXmas:f("pmms","2026-12"),ismJan:f("ismm","2027-01"),mbaJ4:f("mba","2029-07"),minutes:f("minutes","2027-02")}});
 ok(K.jobs.join()==="2023-09-01,2023-10-06,2021-01-08,2021-07-02,2026-12-04,2027-01-08","jobs rule (3rd Friday after the week of the 12th; holiday Friday → next Friday): "+K.jobs.join(" "));
 ok(K.fri==="2027-02-05","first-Friday helper: Feb 2027 → Feb 5");
 ok(K.h27.includes("2027-06-18")&&K.h27.includes("2027-07-05")&&K.h27.includes("2027-12-24")&&K.h27.includes("2027-12-31"),"OPM 2027: Juneteenth Sat→Fri 6/18, July 4 Sun→Mon 7/5, Christmas Sat→Fri 12/24, New Year 2028 observed 12/31");
 ok(K.h22.includes("2022-12-26")&&K.h22.includes("2022-06-20"),"OPM 2022: Christmas Sun→Mon 12/26, Juneteenth Sun→Mon 6/20");
 ok(K.claimsTG.includes("2027-11-24")&&!K.claimsTG.includes("2027-11-25"),"weekly claims shift to Wednesday in Thanksgiving week 2027");
 ok(K.pmmsXmas.includes("2026-12-24")&&K.pmmsXmas.includes("2026-12-31"),"PMMS Thursdays in Dec 2026 (not holidays) stay on Thursday");
 ok(K.ismJan.join()==="2027-01-04","ISM manufacturing = 1st business day (Jan 1 holiday → Jan 4, 2027)");
 ok(K.mbaJ4.includes("2029-07-05")&&!K.mbaJ4.includes("2029-07-04"),"MBA Wednesday Jul 4, 2029 shifts to Thursday");
 ok(K.minutes.join()==="2027-02-17","FOMC minutes = 3 weeks after the confirmed Jan 27, 2027 decision");
 /* 7) confirmed vs projected */
 const CP=await p.evaluate(()=>{const ev=ECO.events();const a=ev.find(e=>e.id==="fomc"&&e.d==="2027-01-27"),b=ev.filter(e=>e.id==="fomc"&&e.d.startsWith("2029")),r=ev.filter(e=>e.id==="retail"&&e.d.startsWith("2027-01"));return{a:a&&a.st,b:b.map(e=>e.st),r:r.map(e=>e.d+e.st),lab:ECO.stLabel("p"),labc:ECO.stLabel("c"),years:[...new Set(ev.map(e=>e.d.slice(0,4)))]}});
 ok(CP.a==="c","confirmed FOMC date is labelled confirmed");ok(CP.b.length===8&&CP.b.every(s=>s==="p"),"2029 FOMC: 8 projected meetings");ok(CP.r.join()==="2027-01-15c","confirmed retail date replaces the projected one for that month");
 ok(CP.lab==="projected — check the agency calendar"&&CP.labc==="confirmed","status labels");ok(["2027","2028","2029","2030","2031"].every(y=>CP.years.includes(y)),"calendar covers 2027–2031");
 await p.evaluate(()=>{store.set("adv_econreports",{view:"month",y:2029,m:3,cat:"",imp:"",st:""});advGo("econreports")});await p.waitForTimeout(300);let et=await outText();ok(/Mar 2029/.test(et)&&/projected/.test(et)&&!BAD.test(et),"month view 2029-03 renders projected dates");
 await p.evaluate(()=>{store.set("adv_econreports",{view:"year",y:2031,m:1,cat:"",imp:"H",st:""});advGo("econreports")});await p.waitForTimeout(300);et=await outText();ok(/Dec 2031/.test(et)&&!BAD.test(et),"year view 2031 with impact filter renders");
 await p.evaluate(()=>{store.set("adv_econreports",{view:"year",y:2027,m:1,cat:"",imp:"",st:"c"});advGo("econreports")});await p.waitForTimeout(300);ok(await p.evaluate(()=>[...document.querySelectorAll("#eco_root .eco-year .eco-st")].every(e=>e.classList.contains("eco-c"))),"status filter 'confirmed only' shows only confirmed entries");
 /* 8) exports */
 const X=await p.evaluate(()=>{const L=ECO.range("2027-01-01","2027-03-31");const ics=ECO.ics(L,new Date(Date.UTC(2026,11,20)));const lines=ics.split("\r\n");const enc=new TextEncoder();
  const ev=ics.split("BEGIN:VEVENT").slice(1);return{n:L.length,begin:lines[0],end:lines[lines.length-2],trail:ics.endsWith("\r\n"),bareLF:/[^\r]\n/.test(ics),long:lines.filter(l=>enc.encode(l).length>75).length,bv:(ics.match(/BEGIN:VEVENT/g)||[]).length,ev:(ics.match(/END:VEVENT/g)||[]).length,
   req:ev.every(e=>/\r\nUID:/.test(e)&&/\r\nDTSTAMP:\d{8}T\d{6}Z/.test(e)&&/\r\nDTSTART(;TZID=America\/New_York:\d{8}T\d{6}|;VALUE=DATE:\d{8})/.test(e)&&/\r\nSUMMARY:/.test(e)),tz:/BEGIN:VTIMEZONE\r\nTZID:America\/New_York/.test(ics),uids:new Set(ics.match(/UID:[^\r]+/g)).size,
   csv:ECO.csv(L).split("\r\n").filter(Boolean).length,esc:ECO.icsEsc("a,b;c\\d\ne"),fold:ECO.icsFold("X".repeat(160)).split("\r\n ").map(s=>s.length)}});
 ok(X.begin==="BEGIN:VCALENDAR"&&X.end==="END:VCALENDAR"&&X.trail&&!X.bareLF,".ics: VCALENDAR wrapper with CRLF line endings");ok(X.long===0,".ics: every line ≤ 75 octets (folded)");ok(X.bv===X.n&&X.ev===X.n&&X.uids===X.n,`.ics: ${X.n} VEVENTs with unique UIDs`);
 ok(X.req&&X.tz,".ics: each event has UID, DTSTAMP, DTSTART (TZID America/New_York) and SUMMARY; VTIMEZONE present");ok(X.esc==="a\\,b\\;c\\\\d\\ne","ics text escaping");ok(X.fold.join()==="75,74,11","ics folding 75/74");ok(X.csv===X.n+1,"CSV: header + one row per event");
 /* 9) playbook triggers */
 const T=await p.evaluate(()=>{const base=MR.metrics();const P=id=>MR.PLAY.find(x=>x.id===id);const m=o=>Object.assign({},base,{nextHigh:[],vol:3,w1:-0.1,w4:0,rate:6.9,t10:4.5,t5:{v:4.2},hpi:{v:2.5,date:"2026-09"},ccr:null,loc:{asOf:"x",builders:0,ca:{month:"Oct",mom:1,salesMoM:1,salesYoY:1,dom:30,domYA:32}}},o||{});const t=(id,o)=>P(id).t(m(o)).on;
  return{lock0:t("lock"),lock1:t("lock",{nextHigh:[{n:"CPI",d:"2027-01-13"}]}),lockv:t("lock",{vol:8}),con0:t("concess"),con1:t("concess",{loc:{asOf:"x",builders:0,ca:{month:"Oct",mom:-1.4,salesMoM:-5.2,dom:29,domYA:32}}}),
   arm1:t("arm"),arm0:t("arm",{t5:{v:4.45}}),as1:t("assume"),as0:t("assume",{rate:6.0}),he1:t("heloc"),he0:t("heloc",{hpi:{v:-1,date:"x"}}),br0:t("bridge"),br1:t("bridge",{loc:{asOf:"x",builders:0,ca:{salesMoM:-5}}}),
   pmi1:t("pmi"),pmi0:t("pmi",{hpi:{v:1,date:"x"}}),debt0:t("debt"),debt1:t("debt",{ccr:{v:1.4,period:"Oct",rel:"x"}}),refi1:t("refi",{w4:-0.2}),
   sc:MR.plays(m({nextHigh:[{n:"CPI",d:"x"}]})).map(p=>[p.on,p.score]),sorted:MR.plays().every((p,i,a)=>!i||a[i-1].score>=p.score)}});
 ok(!T.lock0&&T.lock1&&T.lockv,"trigger lock/float: high-impact release within 7 days or volatility ≥ 7 bp");ok(!T.con0&&T.con1,"trigger seller buydown: falling C.A.R. price/sales");ok(T.arm1&&!T.arm0,"trigger ARM: 5-yr ≥ 10 bp below 10-yr");
 ok(T.as1&&!T.as0,"trigger assumable: PMMS ≥ 6.5%");ok(T.he1&&!T.he0,"trigger HELOC vs cash-out: high rate + rising HPI");ok(!T.br0&&T.br1,"trigger bridge: sales falling m/m");ok(T.pmi1&&!T.pmi0,"trigger PMI removal: HPI ≥ 2% y/y");
 ok(!T.debt0&&T.debt1,"trigger debt consolidation: consumer credit growing");ok(T.refi1,"trigger refi watchlist: PMMS down ≥ 0.10 over 4 weeks");
 ok(T.sc.every(([on,s])=>on?s>=60&&s<=100:s<=40),"score: triggered 60–100, watchlist ≤ 40");ok(T.sorted,"playbook ranked by score");
 /* 10) narrative follows db values */
 const N=await p.evaluate(()=>{const a=MR.read().map(x=>x.t).join(" ");const d=JSON.parse(JSON.stringify(RFX.doc));d.factors.pmms30.v=6.25;d.factors.pmms30.hist=d.factors.pmms30.hist.map(v=>v-1);RFX.ingest(d);const b=MR.read().map(x=>x.t).join(" ");return{a,b,refs:MR.read().every(x=>x.refs.length>0||/not available/.test(x.t))}});
 ok(/6\.90%/.test(N.a)&&/6\.25%/.test(N.b)&&N.a!==N.b,"market read changes when db values change (6.90% → 6.25%)");ok(N.refs,"every market-read sentence carries a metric + date reference");
 await go("marketread");const mt=await outText();ok(!BAD.test(mt),"marketread after update: no NaN/undefined/Infinity");ok(/APR/.test(mt)&&/illustrative/i.test(mt),"matcher shows APR and the illustrative label");
 const DR=await p.evaluate(()=>MR.draft());ok(/^DRAFT/.test(DR)&&/NMLS 2449246/.test(DR)&&/Equal Housing Opportunity/.test(DR)&&/not a quote/.test(DR)&&/APR/.test(DR)&&/CPA or attorney/.test(DR),"draft carries DRAFT, NMLS, Equal Housing, not-a-quote, APR and CPA/attorney lines");
 ok(!/compensat|commission|\bbps? to (the )?(lo|broker)|YSP/i.test((DR+mt).replace(/Compensation is never an input\.|No compensation is shown or used\./g,"")),"no compensation in market read or draft");
 ok(!/\b(annuit|life insurance policy|buy (stocks?|bonds?|shares))/i.test(DR),"draft has no securities/insurance/annuity recommendations");
 const MX=await p.evaluate(()=>{const c={key:"t",src:"t",name:"t",rate:7.875,bal:500000,value:700000,term:30,prog:"conv",mi:"no",close:""};const X=MR.match(c,Object.assign(MR.metrics(),{rate:6.875}));return{ok:X.ok,pi0:+X.pmt0.toFixed(2),pi1:+X.pmt1.toFixed(2),be:X.be,fits:X.fits.map(f=>f[0])}});
 ok(MX.ok&&MX.pi0===3625.35&&MX.pi1===3284.64&&MX.fits.includes("refi"),`client matcher known answer: $500K 7.875% → 6.875% P&I ${MX.pi0} → ${MX.pi1}, refi fits`);
 /* 11) search, ⌘K, coverage, AI tools, widgets */
 const SR=await p.evaluate(()=>[["economic calendar","econreports"],["when is the cpi","econreports"],["fomc dates","econreports"],["market read","marketread"],["what's going on with the market","marketread"],["client opportunities","marketread"],["rate factors","ratefactors"],["your rate vs the average","ratefactors"],["factors driving rates","ratefactors"]].map(([q,id])=>{const r=SEARCH_ROUTES.find(x=>x[0].test(q));if(!r)return q+":none";store.set("adv_tab","x");try{r[1].pre&&r[1].pre(q)}catch(e){}return r[1].hash==="loanadv"&&store.get("adv_tab")===id?"ok":q+":"+store.get("adv_tab")}));
 ok(SR.every(x=>x==="ok"),"search routes → right tabs"+(SR.some(x=>x!=="ok")?" — "+SR.filter(x=>x!=="ok"):""));
 ok(await p.evaluate(()=>["Loan Advisor › Economic Reports","Loan Advisor › Market Read & Opportunities","Loan Advisor › Rate Factors (live)"].every(t=>AP_ACTIONS.some(a=>a.t===t))),"⌘K actions registered");
 ok(await p.evaluate(()=>["econreports","marketread","ratefactors"].every(id=>ADV_ELITE.some(e=>e[1]===id))),"coverage entries registered");
 const AI=await p.evaluate(async()=>{const T=PB_TOOLS();const g=n=>T.find(t=>t.name===n);const names=["adv_rate_factors","adv_rate_pressure","adv_your_rate_vs_avg","adv_econ_reports","adv_market_read"];const miss=names.filter(n=>!g(n));if(miss.length)return{miss};
  const a=await g("adv_rate_factors").execute({group:"Treasuries"}),b=await g("adv_rate_pressure").execute({}),c=await g("adv_your_rate_vs_avg").execute({}),d=await g("adv_econ_reports").execute({from:"2027-01-01",to:"2027-01-31",imp:"H"}),e=await g("adv_market_read").execute({clientKey:"demo"});
  return{miss,a:a.factors.length,b:b.tilt,c:!!c.flag,d:d.events.length,dh:d.events.every(x=>x.impact==="H"),e:e.plays.length,em:typeof e.match==="object",s:JSON.stringify([a,b,c,d,e])}});
 ok(!AI.miss.length,"AI tools registered"+(AI.miss.length?" — missing "+AI.miss:""));ok(AI.a>=5&&AI.b&&AI.c&&AI.d>0&&AI.dh&&AI.e>=10&&AI.em,"AI tools return data (factors, board, flagged your-rate, H-only events, plays + match)");ok(!/NaN|Infinity/.test(AI.s||""),"AI tool output has no NaN/Infinity");
 for(const pg of["today","market"]){await p.evaluate(pg=>location.hash="#"+pg,pg);await p.waitForTimeout(500);const w=await p.evaluate(()=>{const e=document.getElementById("rfx_widget");return e?e.innerText:""});ok(/Rate Factors/.test(w)&&/Market Read/.test(w)&&!BAD.test(w),`#${pg}: Rate Factors + Market Read widget`)}
 ok(!errs.length,"desktop run: no page/console errors"+(errs.length?" — "+errs.slice(0,3).join(" | "):""));
 /* 12) 390px, light and dark */
 const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});const merr=[];m.on("pageerror",e=>merr.push(e.message));await m.goto(URL);await m.waitForTimeout(2400);
 await m.evaluate(([D,E])=>{RFX.ingest(D,{rows:[]},E)},[DOC,ECON]);
 const views=[["ratefactors",null],["econreports",{view:"week"}],["econreports",{view:"month",y:2027,m:6}],["econreports",{view:"year",y:2028,m:1}],["marketread",null]];
 const over=()=>m.evaluate(()=>{const v=document.documentElement.clientWidth;let worst=0,who="";document.querySelectorAll(location.hash==="#today"?"#rfx_widget, #rfx_widget *":"#view *").forEach(e=>{if(e.closest(".adv-tw,.ax-scroll,table,pre,.eco-strip"))return;const r=e.getBoundingClientRect();if(r.width&&r.right-v>worst){worst=Math.round(r.right-v);who=e.tagName+"."+e.className}});return{v,sw:document.documentElement.scrollWidth,worst,who}});
 for(const theme of["light","dark"]){await m.evaluate(t=>{document.documentElement.dataset.theme=t},theme);
  for(const [id,st] of views){await m.evaluate(([id,st])=>{store.set("adv_"+id,st);advGo(id)},[id,st]);await m.waitForTimeout(250);const w=await over();ok(w.sw<=w.v+1&&w.worst<=1,`${id}${st?" "+st.view:""} @390 ${theme}: no horizontal overflow (scrollWidth ${w.sw}/${w.v}${w.worst?", "+w.who+" +"+w.worst+"px":""})`)}
  await m.evaluate(()=>location.hash="#today");await m.waitForTimeout(400);const w=await over();ok(w.sw<=w.v+1&&w.worst<=1,`#today widget @390 ${theme}: no horizontal overflow${w.worst?" — "+w.who+" +"+w.worst+"px":""}`)}
 await m.screenshot({path:process.env.RF_SHOT||"/dev/null"}).catch(()=>{});
 ok(!merr.length,"390px run: no page errors"+(merr.length?" — "+merr.slice(0,2).join(" | "):""));
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
