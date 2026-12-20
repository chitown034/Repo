/* Wealth & Leverage Lab part 3 (app130–app132, app139) — Playwright, synthetic inputs only.
   node vanessa/tests/wealthlab2.test.js http://localhost:8765/vanessa-dashboard.html
   Covers every new tool: renders without page/console errors, no NaN/undefined/Infinity with blank, zero or negative inputs,
   known-answer math (IRR, §121 proration, Rev. Proc. 2005-14 Example 1, 25% recapture, 0/15% stacking, AFR interest, §7872
   exceptions, 529 election, OZ dates, BRRRR cycles, Fisher real rate, step-up vs gift), Gap Report, "/" search routes, ⌘K,
   visuals present, 390px (light + dark) and 1280px with no sideways scroll. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
const NEW=["tornado","brrrrcycle","harvest","inflhedge","nwdash","s121x","saletax","giftstep","afr7872","s529","oztime"];
const TAX=["s121x","saletax","giftstep","afr7872","s529","oztime"];
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const near=(a,b,t)=>typeof a==="number"&&Math.abs(a-b)<=t;
async function session(b,{w,h,theme}){const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:theme,reducedMotion:"reduce"});const p=await ctx.newPage();const errs=[];
 p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error")errs.push("console: "+m.text())});
 await p.addInitScript(t=>{try{localStorage.setItem("vanessa.theme",JSON.stringify(t))}catch(e){}},theme);
 await p.goto(URL);await p.waitForTimeout(2000);await p.evaluate(t=>document.documentElement.setAttribute("data-theme",t),theme);
 await p.evaluate(()=>location.hash="#wealthlab");await p.waitForTimeout(700);return{p,ctx,errs}}
const BAD=/(^|[^A-Za-z_$.])(NaN|undefined|\[object Object\]|-?Infinity)(?![A-Za-z_$])/;
(async()=>{const b=await chromium.launch();
 let {p,ctx,errs}=await session(b,{w:1280,h:900,theme:"light"});
 const ids=await p.evaluate(()=>WL_T.map(t=>t.id));ok(ids.length>=41,"tool count "+ids.length+" (30 + 11 new)");
 for(const id of NEW)ok(ids.includes(id),"tool registered: "+id);
 ok(new Set(ids).size===ids.length,"no duplicate tool ids");
 /* render + visuals + compliance, default inputs */
 for(const id of NEW){const before=errs.length;await p.evaluate(id=>{store.set("wl_"+id,null);wlGo(id)},id);await p.waitForTimeout(350);
  const r=await p.evaluate(()=>{const o=document.getElementById("wl_out"),t=o.innerText;return{len:t.length,t,vis:o.querySelectorAll("svg,.wl2-tor,.wl2-span,.wl2-tl").length,cmp:o.querySelectorAll("table.cmp").length,foot:document.querySelector(".wl-foot").innerText}});
  ok(r.len>500&&errs.length===before,`renders: ${id} (${r.len} chars)`+(errs.length>before?" — "+errs.slice(before).join(" | "):""));
  ok(!BAD.test(r.t),`no NaN/undefined/Infinity at defaults: ${id}`);
  ok(r.vis>=2,`visuals drawn: ${id} (${r.vis})`);ok(r.cmp>=1,`side-by-side comparison: ${id}`);
  ok(/NMLS 2449246/.test(r.foot)&&/Equal Housing/.test(r.foot)&&/not tax, legal or investment advice/i.test(r.foot),`compliance footer: ${id}`);
  if(TAX.includes(id)){ok(/consult a CPA\/attorney/i.test(r.t),`"consult a CPA/attorney": ${id}`);ok(/Sources:/.test(r.t),`sources cited: ${id}`)}
  ok(!/\b(we recommend|you should buy|guaranteed return|will outperform)\b/i.test(r.t),`no recommendation/guarantee language: ${id}`)}
 /* blank / zero / negative inputs */
 for(const mode of["blank","zero","neg"])for(const id of NEW){const before=errs.length;
  await p.evaluate(([id,mode])=>{const t=WL_T.find(x=>x.id===id);const f=v=>Array.isArray(v)?v.map(f):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,f(x)])):typeof v==="number"?(mode==="blank"?"":mode==="zero"?0:-Math.abs(v)-1):typeof v==="string"&&mode==="blank"?"":v;store.set("wl_"+id,f(t.d()));wlGo(id)},[id,mode]);
  await p.waitForTimeout(250);const t=await p.evaluate(()=>document.getElementById("wl_out").innerText+" "+[...document.querySelectorAll("#wl_out [data-cnt]")].map(e=>e.dataset.cnt).join(" "));
  const m=t.match(BAD);ok(!m&&errs.length===before&&!/could not compute/i.test(t),`${mode} inputs: ${id}`+(m?" — "+t.slice(Math.max(0,t.indexOf(m[2])-60),t.indexOf(m[2])+20).replace(/\s+/g," "):"")+(errs.length>before?" — "+errs.slice(before).join(" | "):""))}
 for(const id of NEW)await p.evaluate(id=>store.set("wl_"+id,null),id);
 /* known-answer math */
 const M=await p.evaluate(()=>{const r={};const s0=WL_T.find(t=>t.id==="tornado").d();
  r.irr=WL.irr([-1000,300,300,300,300])*100;const T=WL2.tornado({...s0,hMin:5,hMax:30});r.tBase=T.b;r.tRef=WL.rental(s0).irrAT;r.tRows=T.rows.length;r.tCurve=T.curve.length;r.tSorted=T.rows.every((x,i,a)=>!i||a[i-1].rng>=x.rng);r.t10=T.curve.find(q=>q.h===10).irrAT;r.t10ref=WL.rental({...s0,hold:10}).irrAT;
  r.fin=WL2.s121core({ar:320000,basis:20000,dep:20000,owned:5,nonuse:2,elig:true,max:250000});
  r.rp=WL2.s121core({ar:470000,basis:210000,dep:20000,owned:2192,nonuse:0,elig:true,max:250000,exchange:true,boot:10000});
  r.rp2=WL2.s121core({ar:470000,basis:210000,dep:20000,owned:2192,nonuse:0,elig:true,max:250000,exchange:true,boot:280000});
  r.dt=WL2.s121dates({purchase:"2015-01-01",moveIn:"2020-01-01",moveOut:"",sale:"2025-01-01",susp:0});
  r.dt2=WL2.s121dates({purchase:"2018-05-01",moveIn:"2018-05-01",moveOut:"2024-08-01",sale:"2027-03-15",susp:0});
  r.rec=WL2.saleTax({year:"2026",status:"mfj",other:0,magi:0,price:600000,sellPct:0,basis:600000,dep1250:100000,dep1245:0,susp:0,ordRate:32,state:0,payoff:0});
  r.st26=WL2.saleTax({year:"2026",status:"mfj",other:0,magi:0,price:200000,sellPct:0,basis:100000,dep1250:0,dep1245:0,ordRate:24,state:0});
  r.st27=WL2.saleTax({year:"2027",status:"mfj",other:0,magi:0,price:200000,sellPct:0,basis:100000,dep1250:0,dep1245:0,ordRate:24,state:0});
  r.niit=WL2.saleTax({year:"2027",status:"single",other:0,magi:300000,price:200000,sellPct:0,basis:100000,ordRate:24,state:0});
  r.afrA=WL2.afrLoan({month:"2027-01",amount:500000,stated:0,term:5,io:true,comp:"a",bucket:"long",gift:false});
  r.afr2=WL2.afrLoan({month:"2027-01",amount:500000,stated:2,term:5,io:true,comp:"a",bucket:"long",gift:false});
  r.afrMid=WL2.afrLoan({month:"2027-01",amount:200000,stated:1,term:5,io:true,comp:"m",bucket:"auto",gift:true});
  r.afr10=WL2.afrLoan({month:"2027-01",amount:9000,stated:0,term:5,io:true,comp:"m",gift:true,income:false});
  r.afr100=WL2.afrLoan({month:"2027-01",amount:90000,stated:0,term:5,io:true,comp:"m",gift:true,nii:800});
  r.afr100b=WL2.afrLoan({month:"2027-01",amount:90000,stated:0,term:5,io:true,comp:"m",gift:true,nii:1500});
  r.afrDec=WL2.afr("2026-12","short","a");
  r.e1=WL2.s529({year:"2027",amount:100000,donors:1,elect:true,other:0});r.e2=WL2.s529({year:"2027",amount:120000,donors:1,elect:true,other:0});r.e3=WL2.s529({year:"2026",amount:100000,donors:1,elect:true,other:0});r.e4=WL2.s529({year:"2027",amount:400000,donors:2,elect:true,other:0});
  r.oz=WL2.ozTime({gainDate:"2027-03-01",investDate:"2027-06-01",gain:100000,cg:20,rural:false,exitDate:""});r.ozR=WL2.ozTime({gainDate:"2027-03-01",investDate:"2027-06-01",gain:100000,cg:20,rural:true,exitDate:""});
  r.ozP=WL2.ozTime({gainDate:"2026-05-01",investDate:"2026-06-01",gain:100000,cg:20,exitDate:""});r.ozE=WL2.ozTime({gainDate:"2027-03-01",investDate:"2027-06-01",gain:100000,cg:20,exitDate:"2029-01-01"});
  r.br=WL2.brrrrCycles({cash:250000,price:200000,closePct:0,rehab:50000,holdMo:0,cycleMo:6,season:0,arv:1000000/3,ltv:75,refiCost:0,refiRate:7,rent:0,expPct:0,appr:0,priceG:0,reserve:0,reinvest:false,years:5});
  r.inf=WL2.infl({loan:100000,rate:6,term:30,years:10,home:0,realAppr:0},3);r.inf0=WL2.infl({loan:100000,rate:6,term:30,years:10,home:0,realAppr:0},0);r.pmt=WL.pmt(100000,6,360);
  r.gs=WL2.giftStep({fmv:1000000,basis:400000,dep:200000,appr:0,years:0,lag:0,cg:20,recRate:25,state:0,niit:false,carryRec:true,year:"2027",donors:1,prior:0,estate:0});
  r.hv=WL2.harvest({maxLtv:75,refiRate:6,refiCost:0,minDscr:0.01,minCash:0,appr:0,noiG:0,every:10,stagger:1,years:1,props:[{n:"A",v:1000000,b:0,r:5,rem:360,noi:500000}]},"ladder");
  return r});
 ok(near(M.irr,7.7138,0.001),"IRR([-1000,300×4]) = 7.714% ("+M.irr.toFixed(4)+")");
 ok(near(M.tBase,M.tRef,1e-9)&&M.tRows===8&&M.tCurve===26&&M.tSorted,"tornado: base = Rental Deal Analyzer, 8 inputs sorted by range, 26 hold years (5–30)");
 ok(near(M.t10,M.t10ref,1e-9),"tornado hold curve matches WL.rental at 10 yrs");
 ok(near(M.fin.nq,120000,0.5)&&near(M.fin.net,300000,0.5),"§121 proration (Pub. 523 Finley): (320,000 − 20,000) × 2/5 = 120,000 ("+M.fin.nq+")");
 ok(near(M.rp.excl,250000,0.5)&&near(M.rp.deferred,30000,0.5)&&near(M.rp.recog,0,0.5)&&near(M.rp.newBasis,430000,0.5),"Rev. Proc. 2005-14 Ex. 1: exclude 250,000, defer 30,000, recognize 0, basis 430,000");
 ok(near(M.rp2.recog,30000,0.5),"boot beyond the excluded gain is recognized (capped at the remaining gain)");
 ok(M.dt&&M.dt.elig&&near(M.dt.nonuse/M.dt.owned,1826/3653,0.0005),"dates: rental 2015→move-in 2020→sale 2025: eligible, nonuse 1826/3653 days");
 ok(M.dt2&&M.dt2.elig&&M.dt2.nonuse===0&&M.dt2.afterEx>0,"dates: home→rental within 5 yrs: post-move-out time is not nonqualified use");
 ok(near(M.rec.t1250,25000,0.5)&&near(M.rec.r1250,100000,0.5),"recapture: 100,000 unrecaptured §1250 at 25% = 25,000 ("+M.rec.t1250+")");
 ok(near(M.st26.tcg,165,0.01)&&near(M.st26.z0,98900,0.01),"2026 MFJ: 100,000 LTCG → 98,900 at 0% + 1,100 at 15% = $165 ("+M.st26.tcg+")");
 ok(near(M.st27.tcg,0,0.01),"2027 MFJ: 100,000 LTCG fully in the 0% band ($102,100)");
 ok(near(M.niit.niit,3800,0.01),"NIIT single: MAGI 400,000 vs 200,000 threshold, NII 100,000 → 3,800 ("+M.niit.niit+")");
 ok(near(M.afrA.afr,5.36,1e-9)&&near(M.afrA.Y[0].afrInt,26800,0.01),"AFR loan: 500,000 interest-only at 5.36% (Jan 2027 long-term, annual) → 26,800 year-1 interest");
 ok(near(M.afr2.Y[0].forgone,16800,0.01),"forgone interest at 2% stated = 16,800");
 ok(M.afrMid.bucket==="mid"&&near(M.afrMid.afr,4.80,1e-9),"5-yr loan → mid-term AFR, monthly 4.80%");
 ok(M.afr10.imputed===0&&/10,000/.test(M.afr10.ex),"§7872: $10,000 gift-loan exception");
 ok(M.afr100.imputed===0&&near(M.afr100b.imputed,Math.min(1500,M.afr100b.Y[0].forgone),0.01),"§7872: ≤$100,000 gift loan limited to NII (0 when ≤$1,000)");
 ok(near(M.afrDec,4.60,1e-9),"Dec 2026 short-term annual AFR 4.60% (Rev. Rul. 2026-24)");
 ok(near(M.e1.portion,20000,0)&&M.e1.excess===0,"529 2027: 100,000 → 20,000 a year, no excess");
 ok(near(M.e2.excess,20000,0)&&near(M.e2.exUsed,20000,0),"529 2027: 120,000 → 20,000 excess uses exemption");
 ok(near(M.e3.elected,95000,0)&&near(M.e3.excess,5000,0),"529 2026: Form 709 example 100,000 → 95,000 elected + 5,000 gift");
 ok(near(M.e4.max,200000,0)&&near(M.e4.exUsedAll,200000,0),"529 2027 two donors: max 200,000; 400,000 → 200,000 exemption used");
 const iso=t=>new Date(t).toISOString().slice(0,10);
 ok(iso(M.oz.dl)==="2027-08-28"&&iso(M.oz.incl)==="2032-06-01"&&M.oz.step===10&&iso(M.oz.ten)==="2037-06-01"&&iso(M.oz.thirty)==="2057-06-01","OZ new regime: deadline 2027-08-28, inclusion 2032-06-01, 10% step-up, 10-yr 2037-06-01, 30-yr 2057-06-01");
 ok(M.ozR.step===30&&near(M.ozR.incGain,70000,0.01),"OZ rural: 30% step-up → 70,000 included");
 ok(iso(M.ozP.incl)==="2026-12-31"&&M.ozP.step===0,"OZ prior law: included 2026-12-31");
 ok(iso(M.ozE.incl)==="2029-01-01"&&M.ozE.step===0,"OZ early exit: included at exit, no step-up");
 ok(M.br.cyc.length===10&&M.br.doors===10&&near(M.br.trapped,0,0.01),"BRRRR: 100% recycled, 6-month cycles over 5 yrs = 10 cycles / 10 doors");
 ok(near(M.inf.realRate,2.9126,0.001),"Fisher: 6% nominal at 3% CPI = 2.913% real");
 ok(near(M.inf0.pv,M.pmt*360,0.5),"0% CPI: real cost = sum of payments");
 ok(near(M.gs.giftTax,130000,0.5)&&near(M.gs.stepTax,0,0.01),"gift vs step-up: 200,000 × 25% + 400,000 × 20% = 130,000 vs 0");
 ok(M.hv.ev.length===1&&near(M.hv.ev[0].c,750000,0.5),"harvest: 1,000,000 free and clear at 75% LTV → 750,000");
 /* Gap Report */
 await p.evaluate(()=>wlGo("gaps"));await p.waitForTimeout(300);
 const g=await p.evaluate(NEW=>{const add=WL_GAPS.added.map(x=>x[1]);const btn=[...document.querySelectorAll("#wl_out .wl-go")].map(b=>b.dataset.go);return NEW.map(id=>add.includes(id)&&btn.includes(id))},NEW);
 NEW.forEach((id,i)=>ok(g[i],"Gap Report lists and opens: "+id));
 /* "/" search: index entry → route opens that exact tool; typed-text routes */
 for(const id of NEW){const r=await p.evaluate(id=>{const t=WL_T.find(x=>x.id===id);const e=searchIndex().find(x=>x.src==="Page — Wealth & Leverage Lab › "+t.n.replace(/^★\s*/,""));if(!e)return"no index entry";store.set("wl_tab","overview");const rt=searchRoute(e);if(!rt||rt.hash!=="wealthlab")return"route "+JSON.stringify(rt);if(rt.pre)rt.pre(e.src);return store.get("wl_tab")},id);ok(r===id,`"/" index → opens ${id} (${r})`)}
 for(const [q,id] of [["sensitivity tornado","tornado"],["brrrr cycles","brrrrcycle"],["equity harvesting","harvest"],["inflation hedge","inflhedge"],["net worth dashboard","nwdash"],["121 and 1031","s121x"],["convert to rental","s121x"],["depreciation recapture","saletax"],["step-up vs gift","giftstep"],["carryover basis","giftstep"],["applicable federal rate","afr7872"],["AFR","afr7872"],["529 superfunding","s529"],["opportunity zone timeline","oztime"]]){
  const r=await p.evaluate(([q])=>{const R=SEARCH_ROUTES.find(([re])=>re.test(q));if(!R||R[1].hash!=="wealthlab")return"none";store.set("wl_tab","");R[1].pre&&R[1].pre(q);return store.get("wl_tab")},[q]);ok(r===id,`search "${q}" → ${id} (${r})`)}
 /* ⌘K */
 for(const id of NEW){const r=await p.evaluate(id=>{const a=AP_ACTIONS.find(x=>x.wl2===id);if(!a)return"missing";location.hash="#home";a.run();return new Promise(res=>setTimeout(()=>res(store.get("wl_tab")+"|"+location.hash),400))},id);ok(r===id+"|#wealthlab",`⌘K opens ${id} (${r})`)}
 ok(await p.evaluate(()=>{const ev=new KeyboardEvent("keydown",{key:"k",metaKey:true,bubbles:true});document.dispatchEvent(ev);const q=document.getElementById("ap_q");if(!q)return"no palette";q.value="tornado";q.dispatchEvent(new Event("input"));const t=document.getElementById("ap_list").innerText;document.querySelector(".ap-scrim")&&document.querySelector(".ap-scrim").remove();return/Wealth Lab › Rental sensitivity tornado/.test(t)}).catch(()=>false)===true,"⌘K palette lists the tool when searched");
 /* Family bank default AFR */
 ok(await p.evaluate(()=>{store.set("wl_familybank",null);const d=WL_T.find(t=>t.id==="familybank").d();return d.afr===5.23&&d.excl===20000}),"Family bank defaults: AFR 5.23% (Jan 2027 long-term monthly), 2027 exclusion $20,000");
 ok(errs.length===0,"desktop light: zero console/page errors"+(errs.length?" — "+errs.slice(0,3).join(" | "):""));await ctx.close();
 /* layouts */
 for(const cfg of[{w:390,h:844,theme:"light"},{w:390,h:844,theme:"dark"},{w:1280,h:900,theme:"dark"}]){({p,ctx,errs}=await session(b,cfg));const tag=`${cfg.w}px ${cfg.theme}`;
  for(const id of NEW){await p.evaluate(id=>wlGo(id),id);await p.waitForTimeout(300);const sw=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);ok(sw<=1,`${tag}: no sideways scroll on ${id} (${sw})`)}
  if(cfg.theme==="dark")ok(await p.evaluate(()=>{const c=getComputedStyle(document.querySelector(".wl2-trk")||document.querySelector("#wl_body")).backgroundColor.match(/\d+/g).map(Number);return c[0]+c[1]+c[2]<300}),`${tag}: dark-theme panels`);
  ok(errs.length===0,`${tag}: zero console/page errors`+(errs.length?" — "+errs.slice(0,3).join(" | "):""));await ctx.close()}
 await b.close();console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
