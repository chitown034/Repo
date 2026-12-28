/* Library Desk (app145), Compliance Clock date math (app27/app90) and gap register. Synthetic data only.
   node vanessa/tests/libdesk.test.js <url> [shot-dir] */
const {chromium}=require("playwright");const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html",SHOT=process.argv[3]||"";
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error"&&!/favicon|404/.test(m.text()))errs.push(m.text())});
await p.goto(URL+"#libdesk");await p.waitForTimeout(2500);const E=(f,a)=>p.evaluate(f,a);
/* clock: closing Wed Jan 6, 2027. Jan 1 is a holiday, Sundays don't count */
const base={app:"2026-12-07",acc:"2026-12-07",close:"2027-01-06",leSent:"",leMeth:"email",cdSent:"",cdMeth:"email",sat:true,refi:false,lock:"",lockd:45,emd:3,insp:10,apc:17,lc:21};
const run=o=>E(v=>Object.fromEntries(clCalc(v).map(m=>[m.k,clIso(m.date)+" "+m.status])),Object.assign({},base,o));
let r=await run({});ok(r["Latest day to send the CD"].startsWith("2026-12-29"),"emailed CD: send 6 business days ahead: "+r["Latest day to send the CD"]);
ok(r["Appraisal copy to borrower"].startsWith("2026-12-31"),"appraisal copy is 3 weekdays before closing: "+r["Appraisal copy to borrower"]);
r=await run({cdMeth:"proof"});ok(r["Latest day to send the CD"].startsWith("2027-01-02"),"CD with proof of receipt: 3 business days ahead: "+r["Latest day to send the CD"]);
/* Official comment 19(e)(1)(iii)-2: LE Monday June 1 -> closing on or after Tuesday June 9 */
r=await run({app:"2026-06-01",acc:"2026-06-01",close:"2026-06-09",leSent:"2026-06-01"});ok(r["Earliest closing allowed by the LE"]==="2026-06-09 ok","LE example from the official comments");ok(r["LE counts as received"].startsWith("2026-06-04"),"LE emailed Monday counts as received Thursday");
r=await run({close:"2026-06-05",app:"2026-05-01",acc:"2026-05-01",cdSent:"2026-06-01"});ok(r["Earliest closing allowed by the CD"]==="2026-06-08 bad","CD emailed Monday can't close Friday: "+r["Earliest closing allowed by the CD"]);
r=await run({refi:true,close:"2026-12-23"});ok(r["Rescission period ends"].startsWith("2026-12-28"),"rescission skips Christmas and Sunday: "+r["Rescission period ends"]);
ok(await E(()=>{const e=dlEvents({id:"x",name:"n",coe:"2027-01-06"}).find(x=>/Send CD/.test(x.label));return e.date==="2026-12-29"}),"Closing Calendar uses the same CD send date");
/* filler */
ok(await E(()=>LIBD.scripts().length===7),"January and rate-move scripts load");
const f=await E(()=>{const s=LIBD.state(),g=id=>LIBD.scripts().find(x=>x.id===id);const a=LIBD.fill(Object.assign({},s,{fips:"06073",v:{FIRST:"Ann"}}),g("P113"));const m=Y2027.bah.mha.find(x=>x.code==="CA038");const c=LIBD.fill(Object.assign({},s,{area:"CA038",grade:"E-5",dep:"y",bahOk:false}),g("P114"));const n=LIBD.fill(Object.assign({},s,{area:"CA038",grade:"O-1",dep:"n"}),g("P114"));
 return{a:/San Diego County/.test(a.text)&&/2027 limits/.test(a.text)&&/Ann/.test(a.text)&&!/\$/.test(a.text),am:a.miss.includes("MONTH"),b:c.text.includes(m.withDep["E-5"].toLocaleString("en-US"))&&c.blocked,gap:n.miss.includes("BAH_OLD"),un:LIBD.fill(Object.assign({},s,{area:"",v:{}}),g("P117")).blocked}});
ok(f.a&&f.am,"county and year filled; ISA script has no dollar figure; blanks are listed");ok(f.b,"BAH comes from the 2027 data and copy is held until confirmed");ok(f.gap,"a missing BAH grade stays blank, not guessed");ok(!f.un,"scripts without BAH aren't held");
const o=await E(()=>LIBD.onePager(LIBD.state()));ok(/1,143,100/.test(o)&&/NMLS 2449246/.test(o)&&/DRAFT/.test(o)&&!/undefined|NaN/.test(o),"agent one-pager has county limits, license line and draft label");
await p.selectOption("#lk_id","P114");await p.selectOption("#lk_area","CA038");ok(await p.isDisabled("#lk_copy"),"copy button starts off for BAH");await p.check("#lk_ok");ok(!(await p.isDisabled("#lk_copy")),"copy turns on after confirming");await p.selectOption("#lk_grade","E-6");ok(await p.isDisabled("#lk_copy"),"changing the grade needs a new confirmation");
await p.fill('[data-tok="IMPACT"]','<img src=x onerror=window.__x=1>');ok(!(await E(()=>window.__x))&&/<img src=x/.test(await p.textContent("#lk_out")),"typed text is escaped");
/* review log */
await p.click('[data-lk=review]');const n=await E(()=>LIBD.items().length);ok(n>150&&await E(()=>new Set(LIBD.items().map(x=>x.id)).size===LIBD.items().length),"every SOP, checklist and script is listed once: "+n);
await p.fill("#lr2_by","Sam");const id=await p.getAttribute("[data-rev]","data-rev");await p.click("[data-rev]");ok(await E(i=>LIBD.status(LIBD.items().find(x=>x.id===i),LIBD.cfg()).k==="ok",id),"reviewed today is saved");
ok(await E(i=>{const R=store.get("ld2_rev",{});R[i].d="2026-01-02";store.set("ld2_rev",R);return LIBD.status(LIBD.items().find(x=>x.id===i),LIBD.cfg()).k==="due"},id),"an old review comes due");
await p.click("#lr2_board");const c1=await E(()=>store.get("board",[]).filter(c=>c.src==="library review").length);await p.click("#lr2_board");ok(c1===5&&await E(()=>new Set(store.get("board",[]).filter(c=>c.src==="library review").map(c=>c.t)).size===10),"board gets five new items each time, no repeats");
await p.fill("#lr2_q","zzzz");ok(/Nothing matches/.test(await p.textContent("#lr2_list")),"empty search says so");await p.fill("#lr2_q","");
ok(await E(()=>["Review dates on library content","Rate-move and January scripts use merge fields filled by hand"].every(k=>OM_GAPS.some(g=>g[0]===k&&/^Done/.test(g[3])))&&/DONE for the timing rules/.test((OM_GAPS.find(g=>g[0]==="Citation verification")||[])[1])),"gap register is updated");
if(await E(()=>!!PAGE.cocdesk)){await E(()=>{location.hash="cocdesk"});await p.waitForTimeout(500);const t=await p.textContent("#view");ok(/match 12 CFR/.test(t)&&/more than 10%/.test(t)&&!/— verify/.test(t)&&/checked against the eCFR/.test(t),"Changed-Circumstance Desk wording is updated")}else console.log("SKIP Changed-Circumstance Desk (published page only)");
await E(()=>{location.hash="timeline"});await p.waitForTimeout(500);ok(/counts as received 3 business days later/.test(await p.textContent("#view")),"clock delivery options");if(SHOT)await p.screenshot({path:SHOT+"/clock.png"});
for(const [w,h,th] of [[1280,1000,"light"],[390,844,"dark"]]){await p.setViewportSize({width:w,height:h});await E(t=>document.documentElement.setAttribute("data-theme",t),th);for(const t of ["fill","review"]){await E(t=>{store.set("ld2_tab",t);location.hash="gci"},t);await p.waitForTimeout(200);await E(()=>{location.hash="libdesk"});await p.waitForTimeout(400);ok(await E(()=>document.documentElement.scrollWidth<=innerWidth+1),`no sideways scroll: ${t} ${w} ${th}`);if(SHOT)await p.screenshot({path:`${SHOT}/${t}-${w}.png`,fullPage:w<500&&t==="fill"})}}
ok(!errs.length,"no page errors: "+errs.join("; "));console.log(`${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
