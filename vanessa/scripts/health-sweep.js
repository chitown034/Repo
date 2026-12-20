/* VANESSA health sweep: every page + tab-like buttons, 1280px light and 390px dark (Playwright). Writes issues as JSON.
   node vanessa/scripts/health-sweep.js http://localhost:8765/vanessa-dashboard.html sweep.json   (ONLY=page1,page2 to limit) */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
const OUT=process.argv[3]||"sweep.json";
const ONLY=process.env.ONLY?process.env.ONLY.split(","):null;
const fs=require("fs");
const CHECK=`(()=>{const v=document.querySelector("#view");const out={};if(!v)return{noview:true};
 const txt=v.innerText;out.len=txt.length;
 const bad=[];const re=/(^|[^A-Za-z_$.])(NaN|undefined|\\[object Object\\]|-?Infinity)(?![A-Za-z_$])/g;let m;
 while((m=re.exec(txt))&&bad.length<6){const i=m.index;bad.push(txt.slice(Math.max(0,i-50),i+60).replace(/\\s+/g," "))}
 out.bad=bad;
 out.badInputs=[...v.querySelectorAll("input,textarea,select")].filter(e=>/^(NaN|undefined|-?Infinity|\\[object Object\\])$/.test(e.value)).map(e=>(e.id||e.name||e.className)+"="+e.value).slice(0,5);
 const PG=typeof PAGE!=="undefined"?PAGE:{};
 out.badLinks=[...v.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute("href").slice(1)).filter(h=>h&&!PG[h]&&!document.getElementById(h)&&!["rentbuy"].includes(h)).slice(0,8);
 out.emptySvg=[...v.querySelectorAll("svg")].filter(s=>{const r=s.getBoundingClientRect();return r.width>60&&r.height>30&&!s.querySelector("path,rect,circle,line,text,polyline,polygon,g,use,ellipse")&&s.offsetParent}).map(s=>s.id||s.getAttribute("class")||"svg").slice(0,5);
 out.emptyCards=[...v.querySelectorAll(".card")].filter(c=>c.offsetParent&&!c.innerText.trim()&&!c.querySelector("svg,canvas,img,input,select,textarea,iframe,video")).length;
 const W=innerWidth;out.sw=document.documentElement.scrollWidth-W;
 if(out.sw>1){const cul=[];for(const e of v.querySelectorAll("*")){const r=e.getBoundingClientRect();if(r.right>W+1&&r.width>0){let p=e.parentElement,clip=false;while(p&&p!==document.body){const cs=getComputedStyle(p);if(/(auto|scroll|hidden|clip)/.test(cs.overflowX)){const pr=p.getBoundingClientRect();if(pr.right<=W+1){clip=true;break}}p=p.parentElement}
   if(!clip){cul.push((e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(e.className&&typeof e.className==="string"?"."+e.className.trim().split(/\\s+/).slice(0,2).join("."):""))+" r="+Math.round(r.right)+" w="+Math.round(r.width));if(cul.length>=4)break}}}out.cul=cul}
 return out})()`;
const TABSEL=`#view .tabs button, #view [role=tab], #view .seg button, #view button[data-t], #view button[data-tab], #view .ap-tabs button, #view .subtabs button`;
async function session(b,{w,h,theme}){
 const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:theme,acceptDownloads:true});
 const p=await ctx.newPage();const errs=[];
 p.on("pageerror",e=>errs.push("pageerror: "+(e.message||"").slice(0,300)));
 p.on("console",m=>{if(m.type()==="error")errs.push("console: "+m.text().slice(0,300))});
 p.on("dialog",d=>d.dismiss().catch(()=>{}));
 ctx.on("page",np=>{if(np!==p)np.close().catch(()=>{})});
 await p.addInitScript(t=>{try{localStorage.setItem("vanessa.theme",JSON.stringify(t))}catch(e){};window.open=()=>null},theme);
 await p.goto(URL);await p.waitForTimeout(3000);
 await p.evaluate(t=>document.documentElement.setAttribute("data-theme",t),theme);
 return {ctx,p,errs}}
(async()=>{const b=await chromium.launch();const R={issues:[],boot:{}};
 const add=(o)=>{R.issues.push(o)};
 for(const cfg of [{w:1280,h:900,theme:"light",tag:"1280L"},{w:390,h:844,theme:"dark",tag:"390D"}]){
  const {ctx,p,errs}=await session(b,cfg);R.boot[cfg.tag]=errs.slice();
  const ids=await p.evaluate(()=>{const s=[];PAGES.forEach(g=>(g[1]||[]).forEach(x=>{if(!s.includes(x[0]))s.push(x[0])}));Object.keys(PAGE).forEach(k=>{if(!s.includes(k))s.push(k)});return s});
  const check=async(where)=>{await p.waitForTimeout(350);let r;try{r=await p.evaluate(CHECK)}catch(e){r={evalErr:e.message}}
   const e=errs.splice(0);const iss={where,tag:cfg.tag};let any=false;
   if(e.length){iss.errs=e.slice(0,4);any=true}
   if(r.evalErr){iss.evalErr=r.evalErr;any=true}
   if(r.bad&&r.bad.length){iss.bad=r.bad;any=true}
   if(r.badInputs&&r.badInputs.length){iss.badInputs=r.badInputs;any=true}
   if(r.badLinks&&r.badLinks.length){iss.badLinks=r.badLinks;any=true}
   if(r.emptySvg&&r.emptySvg.length){iss.emptySvg=r.emptySvg;any=true}
   if(r.emptyCards){iss.emptyCards=r.emptyCards;any=true}
   if(r.len<100){iss.short=r.len;any=true}
   if(cfg.w<500&&r.sw>1){iss.overflow=r.sw;iss.cul=r.cul;any=true}
   if(any)add(iss)};
  for(const id of ids){if(ONLY&&!ONLY.includes(id))continue;
   try{
   errs.splice(0);
   try{await p.evaluate(id=>{location.hash="#__x";location.hash="#"+id},id)}catch(e){add({where:id,tag:cfg.tag,navErr:e.message});continue}
   await p.waitForTimeout(450);await check(id);
   if(id==="loanadv"){const T=await p.evaluate(()=>ADV_T.map(t=>t.id));for(const t of T){await p.evaluate(t=>{store.set("adv_tab",t);location.hash="#__x";location.hash="#loanadv"},t);await p.waitForTimeout(250);await check("loanadv>"+t)}continue}
   if(id==="wealthlab"){const T=await p.evaluate(()=>["overview",...WL_T.map(t=>t.id)].filter((x,i,a)=>a.indexOf(x)===i));for(const t of T){await p.evaluate(t=>wlGo(t),t).catch(e=>add({where:"wealthlab>"+t,tag:cfg.tag,goErr:e.message}));await p.waitForTimeout(250);await check("wealthlab>"+t)}continue}
   if(id==="agentintel"){await p.click('#api_root [data-act=demo]').catch(()=>{});await p.waitForTimeout(400);}
   /* generic tabs */
   const n=Math.min(60,await p.$$eval(TABSEL,x=>x.filter(e=>e.offsetParent).length));
   const seen=new Set();
   for(let i=0;i<n;i++){const info=await p.evaluate(([sel,i])=>{const L=[...document.querySelectorAll(sel)].filter(e=>e.offsetParent);const e=L[i];if(!e)return null;const k=(e.dataset.t||e.dataset.tab||"")+"|"+e.textContent.trim().slice(0,40);e.setAttribute("data-sweep","1");return k},[TABSEL,i]);
    if(!info||seen.has(info))continue;seen.add(info);
    try{await p.click('[data-sweep="1"]',{timeout:2000})}catch(e){await p.evaluate(()=>{const e=document.querySelector('[data-sweep="1"]');e&&e.click()}).catch(()=>{})}
    await p.evaluate(()=>document.querySelectorAll('[data-sweep]').forEach(e=>e.removeAttribute("data-sweep"))).catch(()=>{});
    if(await p.evaluate(id=>location.hash!=="#"+id,id)){await check(id+">tab:"+info+" (navigated to "+await p.evaluate(()=>location.hash)+")");await p.evaluate(id=>{location.hash="#"+id},id);await p.waitForTimeout(300);continue}
    await check(id+">tab:"+info)}
   if(id==="agentintel")await p.click('#api_root [data-act=cleardemo]').catch(()=>{});
   }catch(e){add({where:id,tag:cfg.tag,sweepErr:String(e.message).slice(0,300)})}
  }
  await ctx.close()}
 await b.close();fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log("issues:",R.issues.length,"boot errs:",JSON.stringify(R.boot).slice(0,500))})();
