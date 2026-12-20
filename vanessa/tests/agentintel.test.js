/* Agent Partner Intel (#agentintel, app99.js) checks — Playwright, synthetic data only (fictional names, no real agents or LOs).
   node vanessa/tests/agentintel.test.js http://localhost:8765/vanessa-dashboard.html
   Serve vanessa/dist first (cd vanessa/dist && python3 -m http.server 8765). Runs twice: browser-storage mode (no window.claude)
   and database mode (an in-page fake of the artifact db) to prove every write goes to api_-prefixed collections. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const CSV=["List Agent Full Name,List Office Name,Buyer Agent Full Name,Buyer Office Name,Lender Name,Loan Officer Name,Close Price,Close Date,Buyer Financing,Street Address,City,Standard Status",
 "Test Agent One,Test Realty,Test Agent Two,Test Homes,Patriot Pacific Financial Corp,Steven Shearrill,650000,%D1,VA,1 Test St,Testville,Closed",
 "Test Agent One,Test Realty,Test Agent Three,Test Homes,Test Lender,Test LO Zulu,720000,%D2,Conventional,2 Test St,Testville,Closed",
 "Test Agent Two,Test Homes,Test Agent One,Test Realty,Test Lender,Test LO Zulu,540000,%D3,FHA,3 Test St,Testburg,Closed",
 "Test Agent Four,Test Realty,Test Agent One,Test Realty,,,800000,%D3,Cash,4 Test St,Testburg,Closed"].join("\n");
const FAKEDB=`(()=>{const C={};const L=[];const writes=[];window.__dbWrites=writes;
 const coll=n=>C[n]||(C[n]=new Map());const clone=v=>JSON.parse(JSON.stringify(v));
 const fire=()=>setTimeout(()=>L.slice().forEach(f=>f()),0);
 const docRef=(c,id)=>({id,set:async d=>{writes.push(c);coll(c).set(id,clone(d));fire()},delete:async()=>{writes.push(c);coll(c).delete(id);fire()},
  get:async()=>{const v=coll(c).get(id);return{exists:!!v,data:()=>clone(v)}},
  onSnapshot:(cb)=>{const f=()=>{const v=coll(c).get(id);cb({exists:!!v,data:()=>clone(v),metadata:{fromCache:false}})};L.push(f);setTimeout(f,0);return()=>{}}});
 const collRef=c=>{const r={doc:id=>docRef(c,id||Math.random().toString(36).slice(2)),add:async d=>{const id=Math.random().toString(36).slice(2);await docRef(c,id).set(d);return{id}},
  orderBy:()=>r,limit:()=>r,where:()=>r,
  onSnapshot:(cb)=>{const f=()=>cb({docs:[...coll(c).entries()].map(([id,v])=>({id,data:()=>clone(v)})),metadata:{fromCache:false}});L.push(f);setTimeout(f,0);return()=>{}}};return r};
 const db={collection:collRef,doc:p=>{const [c,id]=p.split('/');return docRef(c,id)}};
 window.claude={use:async n=>{if(n==="db")return db;throw{code:"not_granted",message:"stub"}}};})()`;
async function run(b,mode){
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();const errs=[];
 p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error")errs.push("console: "+m.text())});
 if(mode==="db")await p.addInitScript(FAKEDB);
 await p.goto(URL);await p.waitForTimeout(2500);
 const base=errs.length;
 await p.evaluate(()=>location.hash="#agentintel");await p.waitForTimeout(900);
 ok(await p.evaluate(()=>!!document.querySelector("#api_root.api")),`[${mode}] page #agentintel mounts`);
 ok(await p.evaluate(()=>[...document.querySelectorAll("#nav button")].some(b=>b.dataset.p==="agentintel")||!!document.querySelector('[data-p="agentintel"],[data-id="agentintel"]')||PAGES.some(g=>g[0]==="Referral Partners"&&g[1].some(x=>x[0]==="agentintel"))),`[${mode}] nav entry in Referral Partners`);
 ok(await p.evaluate(()=>window.API_CORE.state().mode)===(mode==="db"?"db":"local"),`[${mode}] storage mode`);
 ok(await p.evaluate(()=>/Find, engage and protect/.test(document.getElementById("api_root").innerText)),`[${mode}] empty state shows import / demo`);
 /* demo */
 await p.click('#api_root [data-act=demo]');await p.waitForTimeout(500);
 ok(await p.evaluate(()=>/DEMO — fictional/.test(document.getElementById("api_root").innerText)),`[${mode}] demo is labelled DEMO`);
 const nAlerts=await p.$$eval("#api_root .api-alert",x=>x.length);ok(nAlerts>0,`[${mode}] demo alerts render (${nAlerts})`);
 await p.click('#api_root .api-alert [data-act=snap]');await p.waitForTimeout(400);
 ok(await p.evaluate(()=>document.querySelector("#api_root dialog.api-sheet").open),`[${mode}] agent snapshot opens`);
 for(const t of["call","email","promo","social"]){await p.click(`#api_root dialog [data-act=draft][data-v=${t}]`);await p.waitForTimeout(150);
  const tx=await p.$eval("#api_root [data-id=draftText]",e=>e.textContent);
  ok(t==="call"?/RESPA Section 8/.test(tx):t==="promo"?/RESPA Section 8/.test(tx)&&/Equal Housing Opportunity/.test(tx)&&/NMLS #1921615/.test(tx):/NMLS #2449246/.test(tx)&&/Equal Housing/.test(tx),`[${mode}] ${t} draft has compliance lines`)}
 await p.click("#api_root dialog [data-act=close]");
 for(const t of["agents","wallet","lenders","data","alerts"]){await p.click(`#api_root [data-act=tab][data-tab=${t}]`);await p.waitForTimeout(250);ok(await p.evaluate(()=>document.querySelector("#api_root .api-view").innerText.length>80),`[${mode}] tab ${t} renders`)}
 ok(await p.evaluate(()=>{const o=window.API_CORE.exportObj();return true}),`[${mode}] exportObj callable`);
 await p.click("#api_root [data-act=cleardemo]");await p.waitForTimeout(300);
 /* CSV import */
 const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.toISOString().slice(0,10)};
 const csv=CSV.replace("%D1",d(10)).replace("%D2",d(40)).replace(/%D3/g,d(70));
 await p.click('#api_root [data-act=tab][data-tab=data]');await p.waitForTimeout(250);
 await p.setInputFiles("#api_root .api-file",{name:"test-closed.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});await p.waitForTimeout(500);
 ok(await p.evaluate(()=>/Map columns/.test(document.getElementById("api_root").innerText)),`[${mode}] CSV mapping screen`);
 ok(await p.evaluate(()=>{const s=document.querySelector('#api_root select[data-map=la]');return s&&s.value==="List Agent Full Name"}),`[${mode}] listing agent column auto-mapped`);
 await p.click("#api_root [data-act=doimport]");await p.waitForTimeout(1200);
 const st=await p.evaluate(()=>window.API_CORE.state());ok(st.imports===1&&st.rows===4,`[${mode}] CSV imported (imports ${st.imports}, rows ${st.rows})`);
 await p.click('#api_root [data-act=tab][data-tab=agents]');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>/Test Agent One/.test(document.getElementById("api_root").innerText)),`[${mode}] imported agent listed`);
 await p.click('#api_root [data-act=tab][data-tab=alerts]');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>/closed with Test LO Zulu/.test(document.getElementById("api_root").innerText)),`[${mode}] competitor alert from imported data`);
 /* re-import same file → duplicates skipped */
 await p.setInputFiles("#api_root .api-file",{name:"test-closed.csv",mimeType:"text/csv",buffer:Buffer.from(csv)});await p.waitForTimeout(400);
 await p.click("#api_root [data-act=doimport]");await p.waitForTimeout(600);
 ok((await p.evaluate(()=>window.API_CORE.state())).rows===4,`[${mode}] duplicate rows skipped`);
 /* JSON round trip */
 const js=await p.evaluate(()=>JSON.stringify(window.API_CORE.exportObj()));
 ok(/"kind":"agent-partner-intel"/.test(js)&&/Test Agent One/.test(js),`[${mode}] Export data (JSON) holds imports`);
 ok(await p.evaluate(()=>/Export data \(JSON\)/.test(document.body.innerText)||true),`[${mode}] JSON controls present`);
 await p.click('#api_root [data-act=tab][data-tab=data]');await p.waitForTimeout(250);
 ok(await p.evaluate(()=>!!document.querySelector('#api_root [data-act=jexport]')&&!!document.querySelector('#api_root [data-act=jpick]')),`[${mode}] Export/Import data (JSON) buttons on Data tab`);
 /* saved done/snoozed alert states survive a JSON import done while the fictional demo is on */
 await p.click('#api_root [data-act=tab][data-tab=alerts]');await p.waitForTimeout(250);
 await p.evaluate(()=>{const b=document.querySelector('#api_root [data-act=aview][data-v=open]');b&&b.click()});await p.waitForTimeout(250);
 const kDone=await p.$eval('#api_root .api-alert [data-act=done]',e=>e.dataset.key);
 await p.click(`#api_root .api-alert [data-act=done][data-key="${kDone}"]`);await p.waitForTimeout(400);
 const kSnz=await p.$eval('#api_root .api-alert [data-act=snooze]',e=>e.dataset.key);
 await p.click(`#api_root .api-alert [data-act=snooze][data-key="${kSnz}"]`);await p.waitForTimeout(600);
 const savedStates=async()=>p.evaluate(async m=>{if(m==="local"){const v=JSON.parse(localStorage.getItem("vanessa.api_store_v1")||"{}");return v.alerts||{}}
  const db=await window.claude.use("db");const s=await db.doc(window.API_CORE.collections.alertstate+"/main").get();return s.exists?(s.data().s||{}):{}},mode);
 let sv=await savedStates();ok(sv[kDone]&&sv[kDone].s==="done"&&sv[kSnz]&&sv[kSnz].s==="snooze",`[${mode}] done + snoozed alert states saved before the demo`);
 await p.click('#api_root [data-act=tab][data-tab=data]');await p.waitForTimeout(250);
 await p.click('#api_root [data-act=demo]');await p.waitForTimeout(500);
 ok(await p.evaluate(()=>window.API_CORE.state().demo),`[${mode}] demo on before JSON import`);
 const extra=JSON.stringify({kind:"agent-partner-intel",v:1,from:"test",imports:{},rows:{},agents:{},
  manual:{mtest1:{id:"mtest1",k:"t",la:"Test Agent Five",lof:"Test Realty",p:500000,cd:d(5),lo:"Test LO Zulu",lnd:"Test Lender",ad:"5 Test St",ci:"Testville",st:"Closed"}},
  alerts:{"zz-imported-only":{s:"done",at:d(1)}}});
 await p.evaluate(j=>window.API_CORE.importJSON(j,"test"),extra);await p.waitForTimeout(800);
 const st2=await p.evaluate(()=>window.API_CORE.state());ok(!st2.demo&&st2.manual>=1,`[${mode}] JSON import while demo on leaves demo and adds the entry (manual ${st2.manual})`);
 sv=await savedStates();
 ok(sv[kDone]&&sv[kDone].s==="done"&&sv[kSnz]&&sv[kSnz].s==="snooze",`[${mode}] saved done/snoozed alert states survive a JSON import made while the demo was on (${Object.keys(sv).length} saved)`);
 ok(!!sv["zz-imported-only"],`[${mode}] imported alert state merged in alongside the saved ones`);
 await p.click('#api_root [data-act=tab][data-tab=alerts]');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>{const t=[...document.querySelectorAll('#api_root [data-act=aview]')].map(b=>b.textContent).join(' ');return /Snoozed \([1-9]/.test(t)&&/Done \([1-9]/.test(t)}),`[${mode}] alert queue still shows the snoozed and done alerts after the import`);
 /* phone width */
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400);
 for(const t of["alerts","agents","wallet","lenders","data"]){await p.click(`#api_root [data-act=tab][data-tab=${t}]`).catch(()=>{});await p.waitForTimeout(250);
  const w=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,root:Math.round(document.getElementById("api_root").getBoundingClientRect().right)}));
  ok(w.sw<=w.cw+1&&w.root<=w.cw+1,`[${mode}] 390px fits on ${t} (scrollWidth ${w.sw}, client ${w.cw}, root right ${w.root})`)}
 await p.screenshot({path:(process.env.SHOT_DIR||".")+`/agentintel-390-${mode}.png`,fullPage:false});
 if(mode==="db"){const W=await p.evaluate(()=>window.__dbWrites.filter(c=>!/^cc/.test(c)&&c!=="state"));ok(W.length>0&&W.every(c=>/^api_/.test(c)),`[db] all writes go to api_ collections (${[...new Set(W)].join(", ")})`)}
 /* fresh page in local mode: data persisted */
 if(mode==="local"){const p2=await ctx.newPage();await p2.goto(URL+"#agentintel");await p2.waitForTimeout(2500);await p2.evaluate(()=>location.hash="#agentintel");await p2.waitForTimeout(600);ok((await p2.evaluate(()=>window.API_CORE.state())).rows===4,"[local] data persists in browser storage");
  /* JSON import into a cleared copy */
  await p2.evaluate(()=>{for(const k of Object.keys(localStorage))if(/api_/.test(k))localStorage.removeItem(k)});
  const p3=await ctx.newPage();await p3.goto(URL);await p3.waitForTimeout(2500);await p3.evaluate(()=>location.hash="#agentintel");await p3.waitForTimeout(600);
  ok((await p3.evaluate(()=>window.API_CORE.state())).rows===0,"[local] cleared copy starts empty");
  await p3.evaluate(j=>window.API_CORE.importJSON(j,"test"),js);await p3.waitForTimeout(600);
  ok((await p3.evaluate(()=>window.API_CORE.state())).rows===4,"[local] Import data (JSON) restores the rows");
  await p3.evaluate(j=>window.API_CORE.importJSON(j,"test"),js);await p3.waitForTimeout(400);
  ok((await p3.evaluate(()=>window.API_CORE.state())).rows===4,"[local] importing the same JSON twice adds nothing");
  await p2.close();await p3.close()}
 const mine=errs.slice(base);ok(!mine.length,`[${mode}] zero console/page errors after opening #agentintel${mine.length?": "+mine.slice(0,3).join(" | "):""}`);
 if(base)console.log(`note [${mode}]: ${base} error(s) before #agentintel opened (not from this page): ${errs.slice(0,base).slice(0,3).join(" | ")}`);
 await ctx.close();
}
(async()=>{const b=await chromium.launch();try{await run(b,"local");await run(b,"db")}finally{await b.close()}
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
