/* Wealth & Leverage Lab (#wealthlab, app100.js + app101.js) checks — Playwright, synthetic inputs only.
   node vanessa/tests/wealthlab.test.js http://localhost:8765/vanessa-dashboard.html
   Serve vanessa/dist first (cd vanessa/dist && python3 -m http.server 8765).
   Covers: every tool tab renders without errors, featured tabs (Triple compounding in both modes, 1031 exchange, Cost segregation),
   search routes, pure-math golden checks, compliance lines, 390px phone (no sideways scroll), desktop, light and dark, reduced motion. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const near=(a,b,t)=>Math.abs(a-b)<=t;
async function session(b,{w,h,theme,reduced}){
 const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:theme,reducedMotion:reduced?"reduce":"no-preference"});
 const p=await ctx.newPage();const errs=[];
 p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error")errs.push("console: "+m.text())});
 await p.addInitScript(t=>{try{localStorage.setItem("vanessa.theme",JSON.stringify(t))}catch(e){}},theme);
 await p.goto(URL);await p.waitForTimeout(2000);
 await p.evaluate(t=>{document.documentElement.setAttribute("data-theme",t)},theme);
 return{p,ctx,errs}}
(async()=>{const b=await chromium.launch();
 /* ---------- desktop, light: every tab ---------- */
 let {p,ctx,errs}=await session(b,{w:1280,h:900,theme:"light"});
 await p.evaluate(()=>location.hash="#wealthlab");await p.waitForTimeout(800);
 ok(await p.evaluate(()=>!!document.querySelector(".wl-hero")),"page #wealthlab mounts");
 ok(await p.evaluate(()=>PAGES.some(g=>g[1].some(x=>x[0]==="wealthlab"))),"nav entry registered");
 ok(await p.evaluate(()=>/Wealth & Leverage Lab/.test(TITLES.wealthlab||"")),"title registered");
 const ids=await p.evaluate(()=>WL_T.map(t=>t.id));ok(ids.length>=30,"tool count "+ids.length);
 for(const id of["triple","x1031","costseg","gaps","blueprint","proforma","rvs","mc","estate","bbd","familybank","prop19","strtax","s121","salt","oz","sdira","installment"])ok(ids.includes(id),"tool present: "+id);
 ok(await p.evaluate(()=>{const f=WL_T.filter(t=>t.feat).map(t=>t.id);return["triple","x1031","costseg"].every(x=>f.includes(x))}),"featured: triple, 1031, cost seg");
 ok(await p.$$eval(".wl-feat .wl-fb",x=>x.length)>=3,"featured row renders buttons");
 /* tools that deliberately refuse to default a market figure: check the prompt shows when blank, then supply a test assumption */
 await p.evaluate(()=>wlGo("mc"));await p.waitForTimeout(250);ok(await p.evaluate(()=>/enter/i.test(document.getElementById("wl_out").innerText)),"mc asks for a return assumption when blank");
 const NEED={mc:{stockRet:7,stockSd:15},estate:{otherG:4},familybank:{afr:4},oz:{growth:5},rvs:{stockRet:7}};
 for(const [id,v] of Object.entries(NEED)){await p.evaluate(([id,v])=>{const t=WL_T.find(x=>x.id===id);if(t)store.set("wl_"+id,{...t.d(),...v})},[id,v])}
 for(const id of ids){const before=errs.length;
  await p.evaluate(id=>wlGo(id),id);await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const o=document.getElementById("wl_out");const foot=document.querySelector(".wl-foot");return{len:o?o.innerText.length:0,err:/Something went wrong|tool error/i.test(o?o.innerText:""),foot:foot?foot.innerText:""}});
  ok(r.len>300&&!r.err&&errs.length===before,`tab renders: ${id} (${r.len} chars)`);
  ok(/not tax, legal or investment advice/i.test(r.foot)&&/NMLS 2449246/.test(r.foot)&&/Equal Housing/.test(r.foot),`compliance footer: ${id}`)}
 /* triple both modes */
 await p.evaluate(()=>wlGo("triple"));await p.waitForTimeout(400);
 ok(await p.evaluate(()=>/All-cash|all cash/i.test(document.getElementById("wl_out").innerText)),"triple RE mode: all-cash comparison");
 ok(await p.evaluate(()=>/stress/i.test(document.getElementById("wl_out").innerText)),"triple RE mode: stress case");
 ok(await p.$$eval("#wl_out svg",x=>x.length)>=1,"triple RE mode: chart drawn");
 await p.click('[data-mode="tax"]');await p.waitForTimeout(400);
 ok(await p.evaluate(()=>/tax-free/i.test(document.getElementById("wl_out").innerText)&&/deferred/i.test(document.getElementById("wl_out").innerText)),"triple tax mode: taxable vs deferred vs tax-free");
 ok(await p.evaluate(()=>/no product recommendation/i.test(document.getElementById("wl_out").innerText)&&/not a securities or insurance adviser/i.test(document.getElementById("wl_out").innerText)),"triple tax mode: no-product-recommendation and licensing notes");
 await p.click('[data-mode="re"]');await p.waitForTimeout(300);
 /* search routes */
 for(const [q,id] of [["triple compounding","triple"],["triple compound","triple"],["1031","x1031"],["like-kind exchange","x1031"],["cost seg","costseg"],["cost segregation","costseg"]]){
  ok(await p.evaluate(([q,id])=>SEARCH_ROUTES.some(([re,r])=>re.test(q)&&r&&(r.hash==="wealthlab"||r.hash==="#wealthlab")&&(!r.pre||String(r.pre).includes(id)||typeof r.pre==="function")),[q,id]),`search route: "${q}"`)}
 /* pure-math golden checks */
 const M=await p.evaluate(()=>{const r={};
  r.pmt=WL.pmt(400000,6,360);r.irr=WL.irr([-100,10,10,110])*100;
  const x=WL.x1031({...WL_T.find(t=>t.id==="x1031").d(),sale:1000000,sellCost:60000,orig:500000,impr:0,dep:100000,payoff:300000,repPrice:900000,repCost:0,newLoan:200000,cashAdd:0});r.x=x;
  const c=WL.costSeg({...WL_T.find(t=>t.id==="costseg").d(),price:1000000,landMode:"pct",landPct:20,p5:15,p7:0,p15:10,bonus:100,pis:"2026-03-15",life:27.5});r.c=c;return r});
 ok(near(M.pmt,2398.20,0.05),"pmt(400k,6%,30y)=2,398.20 ("+M.pmt.toFixed(2)+")");
 ok(near(M.irr,10,0.01),"irr([-100,10,10,110])=10% ("+M.irr.toFixed(3)+")");
 const X=M.x;ok(X&&near(X.realized,540000,1),"1031 realized gain 540,000 ("+(X&&X.realized)+")");
 ok(X&&near(X.recog,Math.min(540000,X.cashBoot+X.mortBoot),1)&&X.recog>0,"1031 recognized = min(realized, net boot) ("+(X&&X.recog)+")");
 ok(X&&near(X.mortBoot,100000,1),"1031 mortgage boot 100,000 ("+(X&&X.mortBoot)+")");
 const C=M.c;ok(C&&C.y1W>C.y1A,"cost seg yr-1 with > without");
 ok(C&&near(C.y1W-C.y1A,(800000*0.25)-(800000*0.25)/27.5*9.5/12,800000*0.02),"cost seg yr-1 bonus approx reclass amount");
 ok(errs.length===0,"desktop light: zero console/page errors"+(errs.length?" — "+errs.slice(0,3).join(" | "):""));
 await ctx.close();
 /* ---------- phone 390px, dark, reduced motion ---------- */
 for(const cfg of[{w:390,h:844,theme:"dark",reduced:true},{w:390,h:844,theme:"light",reduced:false},{w:1280,h:900,theme:"dark",reduced:false}]){
  ({p,ctx,errs}=await session(b,cfg));const tag=`${cfg.w}px ${cfg.theme}${cfg.reduced?" reduced-motion":""}`;
  await p.evaluate(()=>location.hash="#wealthlab");await p.waitForTimeout(700);
  for(const id of["overview","triple","x1031","costseg","rvs","blueprint","gaps"]){await p.evaluate(id=>wlGo(id),id);await p.waitForTimeout(300);
   const sw=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);ok(sw<=1,`${tag}: no sideways scroll on ${id} (${sw})`)}
  if(cfg.theme==="dark")ok(await p.evaluate(()=>{const c=getComputedStyle(document.querySelector("#wl_body")).backgroundColor;const m=c.match(/\d+/g).map(Number);return m[0]+m[1]+m[2]<300}),`${tag}: dark panel`);
  ok(errs.length===0,`${tag}: zero console/page errors`+(errs.length?" — "+errs.slice(0,3).join(" | "):""));await ctx.close()}
 await b.close();console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
