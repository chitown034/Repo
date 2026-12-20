/* Loan Advisor part 3 (app112–app116) checks. Playwright, synthetic inputs only.
   node vanessa/tests/loanadv3.test.js http://localhost:8765/vanessa-dashboard.html
   Each new tab: renders, no page/console errors, no NaN/undefined/Infinity with defaults and with blank / zero / negative inputs,
   known-answer math (prepaid interest = days × daily rate, TRID business-day dates, MI lifetime cost, …), sources + "verify" text,
   no compensation, search routes (global "/" + ⌘K + index), AI tools, 390px with no horizontal overflow in light and dark. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const TABS=["elig","micomp","llpa","closedate","apprgap","buyout","escwaive","nocb","deposit","mfg","rentback","dpsave","occcost"];
const BAD=/\bNaN\b|undefined|Infinity|\$-?NaN|\[object Object\]/;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
 const errs=[];p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR|Content Security Policy|favicon/i.test(m.text()))errs.push("console: "+m.text())});
 await p.goto(URL);await p.waitForTimeout(2500);
 const go=async id=>{await p.evaluate(id=>{store.set("adv_"+id,null);advGo(id)},id);await p.waitForTimeout(250)};
 const outText=()=>p.evaluate(()=>{const o=document.getElementById("adv_out");return o?o.innerText:""});
 /* 1) renders with defaults */
 for(const id of TABS){const e0=errs.length;await go(id);const r=await p.evaluate(id=>({cur:store.get("adv_tab"),len:(document.getElementById("adv_out")||{innerText:""}).innerText.length}),id);
  const t=await outText();ok(r.cur===id&&r.len>200,`${id}: renders (${r.len} chars)`);ok(!BAD.test(t),`${id}: no NaN/undefined/Infinity with defaults${BAD.test(t)?" — "+t.match(BAD)[0]:""}`);
  ok(errs.length===e0,`${id}: no page/console errors${errs.length>e0?" — "+errs.slice(e0).join(" | "):""}`)}
 /* select-driven modes */
 const modes=[["elig","occ","inv"],["elig","doc","dscr"],["elig","event","bk7"],["micomp","down","25"],["llpa","occ","inv"],["closedate","basis","360"],["deposit","prog","fha"],["deposit","purp","refi"],["nocb","uw","manual"],["rentback","prog","va"],["buyout","agree",false],["occcost","rateI","8"]];
 for(const [id,k,v] of modes){const e0=errs.length;await p.evaluate(([id,k,v])=>{const s=advS(id);s[k]=v;store.set("adv_"+id,s);advGo(id)},[id,k,v]);await p.waitForTimeout(200);const t=await outText();ok(t.length>100&&!BAD.test(t)&&errs.length===e0,`${id}: ${k}=${v} renders clean`)}
 /* 2) blank / zero / negative inputs via the real form */
 for(const id of TABS){for(const val of["","0","-5"]){const e0=errs.length;await go(id);
   await p.evaluate(val=>{document.querySelectorAll("#adv_form [data-k]").forEach(el=>{if(el.tagName==="SELECT"||el.type==="checkbox"||el.tagName==="TEXTAREA")return;if(el.type==="date"&&val!=="")return;el.value=val;el.dispatchEvent(new Event("input",{bubbles:true}))})},val);await p.waitForTimeout(120);
   const t=await outText();ok(!BAD.test(t)&&errs.length===e0,`${id}: inputs="${val}" → clean output${BAD.test(t)?" — "+t.match(BAD)[0]:""}${errs.length>e0?" — "+errs.slice(e0,e0+2).join(" | "):""}`)}}
 /* 3) known answers */
 const K=await p.evaluate(()=>{const r={};const near=(a,b,t=0.01)=>Math.abs(a-b)<=t;
  const C=ADV.closedate({loan:400000,rate:6,basis:365,close:"2027-01-20",lag:0,ic:"",app:"2027-01-04",leSent:"2027-01-07",sat:false,fc:0});
  r.cd=[C.R.days,+C.R.prepaid.toFixed(2),near(C.R.prepaid,C.R.days*400000*0.06/365,1e-9),L3D.iso(C.R.first),L3D.iso(C.cdRecv),L3D.iso(C.cdMail),L3D.iso(C.leDue),L3D.iso(C.earliest)];
  const C2=ADV.closedate({loan:400000,rate:6,basis:360,close:"2027-01-31",lag:0,ic:"",fc:0});r.cd360=[C2.R.days,+C2.R.prepaid.toFixed(2)];
  const A=ADV.apprgap({price:600000,appr:570000,down:20,cap:0,cash:0,split:50,cc:0,rate:6});r.gap=[A.gap,A.O[0].loan,A.O[0].cash,A.O[1].price,A.O[2].price];
  const B=ADV.buyout({value:800000,bal:400000,share:50,agreed:"",cc:8000,months:60,agree:true,term:30,rateL:6,income:14000,debts:600,support:0,ti:900});r.buy=[B.buy,B.loan,+B.ltv.toFixed(2),!!B.lcor];
  const E=ADV.escwaive({loan:500000,tax:6000,ins:3000,fee:0.25,yld:4,cush:2,yrs:7});r.esc=[E.cost,+E.yearly.toFixed(2),+E.be.toFixed(2)];
  const M=ADV.micomp({price:400000,down:5,rate:6,term:30,hz:30,bpmi:0.5,lpmiAdd:0.25,single:2,splitUp:1,splitMo:0.25,vaElig:true,vaFirst:true,vaExempt:false});
  const base=380000,i=0.06/12,pay=ADV.pmt(base,6,360);let bal=base,m=0;while(bal>0.78*400000+1e-6){bal-=pay-bal*i;m++}
  const bp=M.opts.find(o=>o.k==="bpmi"),fha=M.opts.find(o=>o.k==="fha"),va=M.opts.find(o=>o.k==="va"),us=M.opts.find(o=>o.k==="usda"),sg=M.opts.find(o=>o.k==="single");
  r.mi=[M.m78===m,near(bp.total,base*0.5/1200*m,0.01),near(fha.up,base*0.0175,1e-6),near(va.up,base*0.015,1e-6),us.up===base*0.01,sg.total===base*0.02,isFinite(bp.apr)&&bp.apr>6];
  const D=ADV.deposit({prog:"conv",purp:"pur",inc:9000,price:600000,appr:600000,occ:"pri",units:1,ltv:90,needed:0,gift:0,d1:6200,s1:false,d2:3500,s2:false});r.dep=[D.thr,D.D[0].need,D.D[1].need];
  const D2=ADV.deposit({prog:"conv",purp:"refi",inc:9000,d1:6200,s1:false});r.depRefi=D2.D[0].need;
  const S=ADV.dpsave({price:300000,growth:0,saved:0,monthly:1000,yield:0,cc:0,res:0,gift:0,convMin:"",boost:25});const f=S.R.find(x=>x.dp===3.5),v=S.R.find(x=>x.dp===0);r.dp=[f.m,v.m,f.mB,S.R.some(x=>!isFinite(x.dp))];
  const N=ADV.nocb({price:500000,down:5,units:1,piti:3500,occInc:5000,occDebt:300,nocbInc:8000,nocbDebt:2000,uw:"du",family:true});r.nocb=[N.ltv,+N.dtiAll.toFixed(2),+N.dtiOcc.toFixed(2),N.P.find(x=>/USDA/.test(x.n)).st];
  const RB=ADV.rentback({close:"2027-03-01",days:30,occ:60,move:3,piti:4500,perDay:"",cap:"",prog:"conv"});r.rb=[+RB.rate.toFixed(2),+RB.rent.toFixed(2),RB.slack];
  const Gp=ADV.llpaParse("LTV: <=60 | 60.01-70 | 70.01-75\n>=780: 0 | 0.25 | 0.5\n740-759: 0.125 | 0.375 | 0.75\n");const Lk=ADV.llpaLook(Gp,745,72);r.llpa=[Gp.cols.length,Lk.v];
  return r});
 ok(JSON.stringify(K.cd.slice(0,2))==="[12,789.04]"&&K.cd[2],"prepaid interest $400k @ 6% /365, close Jan 20 → 12 days × $65.75 = $789.04 ("+K.cd.slice(0,2)+")");
 ok(K.cd[3]==="2027-03-01","first payment = 1st of the second month after closing: 2027-03-01 ("+K.cd[3]+")");
 ok(K.cd[4]==="2027-01-15","CD received by: 3 specific business days before Jan 20 — skips MLK Day (Jan 18) and Sunday, counts Saturday → Jan 15 ("+K.cd[4]+")");
 ok(K.cd[5]==="2027-01-12","CD mailed by (3-day mailbox) → Jan 12 ("+K.cd[5]+")");
 ok(K.cd[6]==="2027-01-07","LE due 3 general business days after a Jan 4 application → Jan 7 ("+K.cd[6]+")");
 ok(K.cd[7]==="2027-01-15","earliest consummation 7 specific business days after LE delivered Jan 7 → Jan 15 ("+K.cd[7]+")");
 ok(JSON.stringify(K.cd360)==="[1,66.67]","360-day basis, close Jan 31 → 1 day × $66.67 ("+K.cd360+")");
 ok(JSON.stringify(K.gap)==="[30000,456000,144000,570000,585000]","appraisal gap: $600k price, $570k value, 20% down → gap $30k, loan $456k, buyer cash $144k; renegotiate $570k; split $585k ("+K.gap+")");
 ok(JSON.stringify(K.buy)==="[200000,608000,76,true]","equity buyout: $800k − $400k = $400k × 50% = $200k; loan $608k (76% LTV) with closing costs; LCOR eligible ("+K.buy+")");
 ok(JSON.stringify(K.esc)==="[1250,240,5.21]","escrow waiver: 0.25% × $500k = $1,250; yearly float 4% × ($4,500 + $1,500) = $240; breakeven 5.21 yrs ("+K.esc+")");
 ok(K.mi.every(Boolean),"MI comparator: BPMI ends at 78% month = independent amortization; lifetime BPMI = loan × 0.5%/12 × months; FHA UFMIP 1.75%; VA 1.5% (5% down, first use); USDA 1%; single 2%; APR above note rate ("+K.mi+")");
 ok(JSON.stringify(K.dep)==="[4500,true,false]"&&K.depRefi===false,"large deposit (Fannie): threshold 50% × $9,000 = $4,500; $6,200 unsourced must be sourced, $3,500 not; refinance → not required ("+K.dep+")");
 ok(JSON.stringify(K.dp)==="[11,0,9,false]","down-payment timeline: FHA 3.5% of $300k = $10,500 at $1,000/mo, no growth → 11 months; VA 0 now; +25% boost → 9; unset conventional minimum not shown ("+K.dp+")");
 ok(K.nocb[0]===95&&K.nocb[1]===44.62&&K.nocb[2]===76&&K.nocb[3]==="no","non-occupant co-borrower: 95% LTV, combined DTI ($3,500+$300+$2,000)/$13,000 = 44.62%, occupant-only 76%, USDA not allowed ("+K.nocb+")");
 ok(JSON.stringify(K.rb)==="[150,4500,27]","rent-back: PITIA $4,500 ÷ 30 = $150/day × 30 days; 60-day occupancy − 30 − 3 move = 27 days spare ("+K.rb+")");
 ok(JSON.stringify(K.llpa)==="[3,0.75]","LLPA grid parser: 745 score, 72% LTV (70.01–75 column) → 0.75 from the pasted grid ("+K.llpa+")");
 /* sources, verify text, ⚑ placeholders, compliance */
 const C2=await p.evaluate(TABS=>TABS.map(id=>{const t=ADV_T.find(x=>x.id===id);let h="";try{h=t.o(advS(id))}catch(e){h="ERR "+e.message}return{id,src:/lx-src/.test(h),verify:/[Vv]erify against the current guide/.test(h),comp:/\b(yield spread|YSP|comp plan|bps comp|lender pays (us|me|more))\b/i.test(h)}}),TABS);
 C2.forEach(c=>{ok(c.src&&c.verify,`${c.id}: cites sources + "verify against the current guide/AE"`);ok(!c.comp,`${c.id}: no compensation shown`)});
 const ill=await p.evaluate(()=>["micomp","closedate","occcost","llpa"].filter(id=>{const h=ADV_T.find(x=>x.id===id).o(advS(id));return!/APR/.test(h)||!/illustrative, not a quote/i.test(h)}));ok(!ill.length,"rate-bearing tabs show APR and 'illustrative, not a quote'"+(ill.length?" — "+ill:""));
 const ph=await p.evaluate(()=>{const r={};for(const id of["micomp","llpa","occcost","dpsave"]){advGo(id);r[id]=document.querySelectorAll("#adv_form .lx-ph").length}return r});ok(Object.values(ph).every(n=>n>=1),"unverified values render as flagged ⚑ placeholders ("+JSON.stringify(ph)+")");
 const legal=await p.evaluate(()=>["buyout","occcost"].every(id=>/attorney|CPA/i.test(ADV_T.find(x=>x.id===id).o(advS(id)))));ok(legal,"divorce buyout and second-home vs investment are educational (consult attorney/CPA)");
 /* 4) search routes + ⌘K + index + coverage */
 const SR=await p.evaluate(()=>{const qs=[["eligibility wizard","elig"],["mortgage insurance comparison","micomp"],["llpa","llpa"],["prepaid interest","closedate"],["first payment date","closedate"],["appraisal gap","apprgap"],["divorce buyout","buyout"],["escrow waiver","escwaive"],["non-occupant co-borrower","nocb"],["large deposit","deposit"],["gift letter","deposit"],["manufactured home","mfg"],["rent back","rentback"],["down payment savings","dpsave"],["second home vs investment","occcost"]];
  return qs.map(([q,id])=>{const r=SEARCH_ROUTES.find(x=>x[0].test(q));if(!r)return[q,id,"none"];store.set("adv_tab","x");try{r[1].pre&&r[1].pre(q)}catch(e){}return[q,id,r[1].hash,store.get("adv_tab")]})});
 SR.forEach(([q,id,h,t])=>ok(h==="loanadv"&&t===id,`search "${q}" → Loan Advisor › ${id} (${h}/${t})`));
 const IX=await p.evaluate(TABS=>{const idx=searchIndex();const names=TABS.map(id=>ADV_T.find(t=>t.id===id).n);return{idx:names.filter(n=>!idx.some(x=>x.src==="Page — Loan Advisor › "+n)),ap:names.filter(n=>!AP_ACTIONS.some(a=>a.t==="Loan Advisor › "+n)),cov:TABS.filter(id=>!ADV_ELITE.some(e=>e[1]===id)),links:["#hoadesk","#credit"].filter(h=>!ADV_ELITE.some(e=>e[1]===h))}},TABS);
 ok(!IX.idx.length,"every new tab is in the global search index"+(IX.idx.length?" — missing "+IX.idx:""));ok(!IX.ap.length,"every new tab has a ⌘K action"+(IX.ap.length?" — missing "+IX.ap:""));ok(!IX.cov.length,"every new tool is listed in Coverage / Index"+(IX.cov.length?" — missing "+IX.cov:""));ok(!IX.links.length,"Coverage links the existing condo desk and credit simulator instead of duplicating them");
 const ck=await p.evaluate(async()=>{location.hash="#today";await new Promise(r=>setTimeout(r,300));const a=AP_ACTIONS.find(x=>x.t==="Loan Advisor › Mortgage Insurance Comparator");a.run();await new Promise(r=>setTimeout(r,400));return location.hash+"|"+store.get("adv_tab")});ok(ck==="#loanadv|micomp","⌘K action opens the MI comparator ("+ck+")");
 for(const pg of["closings","programs"]){await p.evaluate(pg=>location.hash="#"+pg,pg);await p.waitForTimeout(500);ok(await p.evaluate(()=>!!document.querySelector(".l3-xlink")),`#${pg} links to the new Loan Advisor tools`)}
 /* AI tools */
 const AI=await p.evaluate(async TABS=>{TABS.forEach(id=>store.set("adv_"+id,null));const T=PB_TOOLS();const g=n=>T.find(t=>t.name===n);const r={};r.missing=["adv_program_router","adv_mi_compare","adv_prepaid_interest","adv_appraisal_gap","adv_large_deposit_gift","adv_nonoccupant_coborrower"].filter(n=>!g(n));
  r.pi=await g("adv_prepaid_interest").execute({loan:400000,rate:6,basis:365,close:"2027-01-20",lag:0,app:""});r.gap=await g("adv_appraisal_gap").execute({price:600000,appr:570000,down:20,cap:0,cash:0,cc:0});r.mi=await g("adv_mi_compare").execute({price:400000,down:5,rate:6,term:30,hz:7});r.el=await g("adv_program_router").execute({vet:true,price:500000,down:0,fico:680,dti:45});r.dep=await g("adv_large_deposit_gift").execute({inc:9000,d1:6200,s1:false});return r},TABS);
 ok(!AI.missing.length,"AI tools registered"+(AI.missing.length?" — missing "+AI.missing:""));ok(AI.pi.prepaidInterest===789.04&&AI.pi.cdReceivedBy==="2027-01-15","AI tool adv_prepaid_interest known answer");ok(AI.gap.gap===30000,"AI tool adv_appraisal_gap known answer");
 ok(AI.mi.options.some(o=>o.option.startsWith("FHA")&&o.upfront===6650),"AI tool adv_mi_compare: FHA UFMIP 1.75% × $380k = $6,650");ok(AI.el.programs.some(x=>/VA/.test(x.program)),"AI tool adv_program_router returns VA for a veteran");ok(AI.dep.threshold===4500,"AI tool adv_large_deposit_gift threshold");
 /* 5) 390px, light and dark: no horizontal overflow */
 const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});const merr=[];m.on("pageerror",e=>merr.push(e.message));await m.goto(URL);await m.waitForTimeout(2200);
 for(const theme of["light","dark"]){await m.evaluate(t=>{document.documentElement.dataset.theme=t},theme);
  for(const id of TABS){await m.evaluate(id=>{store.set("adv_"+id,null);advGo(id)},id);await m.waitForTimeout(160);const w=await m.evaluate(()=>{const v=document.documentElement.clientWidth;let worst=0,who="";document.querySelectorAll("#adv_body *").forEach(e=>{if(e.closest(".adv-tw,.ax-scroll,table,pre"))return;const r=e.getBoundingClientRect();if(r.width&&r.right-v>worst){worst=Math.round(r.right-v);who=e.tagName+"."+e.className}});return{v,sw:document.documentElement.scrollWidth,worst,who}});
   ok(w.sw<=w.v+1&&w.worst<=1,`${id} @390 ${theme}: no horizontal overflow (scrollWidth ${w.sw}/${w.v}${w.worst?", "+w.who+" +"+w.worst+"px":""})`)}}
 ok(!merr.length,"390px run: no page errors"+(merr.length?" — "+merr.slice(0,2).join(" | "):""));
 ok(!errs.filter(e=>/pageerror/.test(e)).length,"desktop run: no page errors overall");
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
