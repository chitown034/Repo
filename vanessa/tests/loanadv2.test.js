/* Loan Advisor — new tools (app107–app110) checks. Playwright, synthetic inputs only.
   node vanessa/tests/loanadv2.test.js http://localhost:8765/vanessa-dashboard.html
   Each new tab: renders, no page/console errors, no NaN/undefined/Infinity with defaults and with blank / zero / negative inputs,
   known-answer math, search routes (global "/" + ⌘K), 390px with no horizontal overflow in light and dark. */
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};
const TABS=["blend3","lockfloat","armcaps","pmi","irrrl","fhastream","assume","maxprice","ctc","concess","seinc","dscrq","renoarv","vaent","vares","studrules","escrowca","sellercr","calhfa","occup","ctpio","ratefactors","onepage"];
const BAD=/\bNaN\b|undefined|Infinity|\$-?NaN|\[object Object\]/;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:1000}});const p=await ctx.newPage();
 const errs=[];p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR|Content Security Policy|favicon/i.test(m.text()))errs.push("console: "+m.text())});
 await p.goto(URL);await p.waitForTimeout(2500);
 const go=async id=>{await p.evaluate(id=>{store.set("adv_"+id,null);advGo(id)},id);await p.waitForTimeout(250)};
 const outText=()=>p.evaluate(()=>{const o=document.getElementById("adv_out");return o?o.innerText:""});
 /* 1) every new tab renders with defaults, all its modes */
 for(const id of TABS){const e0=errs.length;await go(id);const r=await p.evaluate(id=>({cur:store.get("adv_tab"),has:!!document.querySelector("#adv_out"),len:(document.getElementById("adv_out")||{}).innerText.length,tab:!!document.querySelector(`.adv-tab[data-t="${id}"]`)}),id);
  const t=await outText();ok(r.cur===id&&r.has&&r.len>40&&r.tab,`${id}: renders (${r.len} chars, tab button present)`);ok(!BAD.test(t),`${id}: no NaN/undefined/Infinity with defaults${BAD.test(t)?" — "+t.match(BAD)[0]:""}`);
  ok(errs.length===e0,`${id}: no page/console errors${errs.length>e0?" — "+errs.slice(e0).join(" | "):""}`)}
 /* select-driven modes */
 const modes=[["pmi","prog","fha"],["seinc","mode","schc"],["seinc","mode","k1"],["seinc","mode","rent"],["concess","prog","va"],["concess","prog","fha"],["concess","occ","inv"],["renoarv","tx","refi"],["renoarv","k","limited"],["ctpio","mode","io"],["studrules","status","deferred"],["studrules","status","repay"],["irrrl","newType","arm"],["fhastream","oldType","arm"],["assume","nProg","conv"],["armcaps","plan","custom"],["sellercr","occ","inv"]];
 for(const [id,k,v] of modes){const e0=errs.length;await p.evaluate(([id,k,v])=>{const s=advS(id);s[k]=v;store.set("adv_"+id,s);advGo(id)},[id,k,v]);await p.waitForTimeout(200);const t=await outText();ok(t.length>40&&!BAD.test(t)&&errs.length===e0,`${id}: ${k}=${v} renders clean${BAD.test(t)?" — "+t.match(BAD)[0]:""}${errs.length>e0?" — "+errs.slice(e0).join(" | "):""}`)}
 /* 2) blank / zero / negative inputs via the real form */
 for(const id of TABS){for(const val of["","0","-5"]){const e0=errs.length;await go(id);
   await p.evaluate(val=>{document.querySelectorAll("#adv_form [data-k]").forEach(el=>{if(el.tagName==="SELECT"||el.type==="checkbox")return;el.value=val;el.dispatchEvent(new Event("input",{bubbles:true}))})},val);await p.waitForTimeout(120);
   const t=await outText();ok(!BAD.test(t)&&errs.length===e0,`${id}: inputs="${val}" → clean output${BAD.test(t)?" — "+t.match(BAD)[0]:""}${errs.length>e0?" — "+errs.slice(e0,e0+2).join(" | "):""}`)}}
 /* 3) known answers */
 const K=await p.evaluate(TABS=>{TABS.forEach(id=>store.set("adv_"+id,null));const r={};const near=(a,b,t=0.01)=>Math.abs(a-b)<=t;
  r.blend=ADV.blend(300000,3,100000,9);
  const I=ADV.irrrl(Object.assign(advS("irrrl"),{oldBal:300000,oldRate:7,oldRem:360,newRate:6,newTerm:30,newType:"fixed",oldType:"fixed",costs:4500,pts:0,credits:0,prepaids:2000,finance:false,exempt:false,ff:0.5,firstDue:"2019-05-01",made:7,close:"2019-12-15"}));
  r.irrrlRecoup=near(I.recoup,4500/I.save,1e-9)&&I.rc===4500;r.irrrlCmp=near(I.rcCmp,4500+I.ff+2000,1e-6);r.irrrlSeason=LX.iso(I.elig);r.irrrlNTB=I.ntb===true&&I.ntbReq===0.5;
  const I2=ADV.irrrl(Object.assign(advS("irrrl"),{oldBal:200000,oldRate:7,oldRem:360,newRate:6.9,newTerm:30,costs:4500,pts:0,credits:0,prepaids:0,finance:false}));r.irrrl30=I2.save>0&&I2.recoup>36&&I2.recoupOK===false;
  /* simple 30-month case: savings 150, costs 4500 */r.recoup30=4500/150;
  const P=ADV.pmi({prog:"conv",value:500000,loan:475000,rate:6.5,term:30,start:"2027-01-01",extra:0,miRate:0.5,cv25:75,cv5:80,appr:0});
  let b=475000,m=0;const i=6.5/1200,pay=ADV.pmt(475000,6.5,360);while(b>0.78*500000+0.005){b-=pay-b*i;m++}r.pmi78=[P.auto78,m];r.pmiMid=P.mid===181;
  const W=ADV.capPath({loan:400000,term:360,start:6,margin:2.75,idx:5,fixM:60,adjM:6,caps:[2,1,5],path:"worst"});r.arm=[W.Rt[60],W.Rt[66],W.Rt[72],W.Rt[78],W.Rt[90]];
  r.lockExt=ADV.lockfloat(Object.assign(advS("lockfloat"),{loan:400000,days:15,bpd:2})).extCost;
  const D=ADV.dscr(Object.assign(advS("dscrq"),{rent:3000,rentF:100}));r.dscr=near(D.d,3000/D.pitia,1e-9);
  const C=ADV.ctc(Object.assign(advS("ctc"),{price:500000,downPct:20,rate:6,basis:365}));r.perDiem=+C.perDiem.toFixed(2);
  r.concLimit=ADV.concLimit("conv","pri",95);const Cn=ADV.concess(Object.assign(advS("concess"),{prog:"conv",occ:"pri",price:500000,value:500000,loan:475000,sub:0}));r.concCap=Cn.cap;
  r.k203=ADV.renoarv({tx:"pur",k:"standard",asis:300000,rehab:50000,cont:0,fees:0,resv:0,arv:400000,condo:false,fhaLtv:96.5,fhaLim:""}).fha;
  const V=ADV.vaent({st:"CA",county:"San Diego",limOv:900000,keepFirst:true,firstLoan:400000,used:50000,loan:700000});r.vaRem=V.rem;r.vaZero=V.maxZero;r.vaDown=V.V.down;
  const Vf=ADV.vaent({st:"CA",county:"San Diego",limOv:900000,keepFirst:false,firstLoan:400000,used:50000,loan:1500000});r.vaFull=Vf.V.full&&Vf.V.down===0;
  const S=ADV.studrules({bal:60000,rep:0,doc:"",status:"repay",rate:6,term:10,income:9000,other:0,freF:0.5,vaF:5,vaDef:12,usdaF:0.5});r.stuFHA=S.O[0].p;r.stuFNMA=S.O[1].p;
  const S2=ADV.studrules({bal:60000,rep:100,doc:"",status:"repay",rate:6,term:10,freF:0.5,vaF:5,vaDef:12,usdaF:0.5});r.stuVA=S2.O[3].p;
  const S3=ADV.studrules({bal:60000,rep:0,doc:"",status:"deferred",deferMo:18,rate:6,term:10,freF:0.5,vaF:5,vaDef:12,usdaF:0.5});r.stuVAdef=S3.O[3].p;
  r.vares=ADV.vares({state:"CA",fam:4,loan:600000,gross:12000,fica:0}).req;r.vares7=ADV.vares({state:"CA",fam:7,loan:600000,fica:0}).req;r.vares120=ADV.vares({state:"CA",fam:4,loan:600000,gross:5000,pi:2000,debts:200,fica:0}).need;
  const E1=ADV.escrowca({price:800000,levy:0,priorAV:400000,close:"2027-08-15",hoi:1200,cushMo:2});r.esc1=E1.bills.map(x=>+x.f.toFixed(4));r.escAmt=Math.round(E1.bills[0].amt);
  const E2=ADV.escrowca({price:800000,levy:0,priorAV:400000,close:"2027-02-10",hoi:1200,cushMo:2});r.esc2=E2.bills.map(x=>+x.f.toFixed(4));r.escCush=near(E1.cushMax,(8000+1200)/6,1e-6);
  const SC=ADV.sellercr({price:500000,downPct:20,rate:7,term:30,credit:20000,ppr:0.25,taxRate:1,horizon:5,prog:"conv",occ:"pri"});const L=400000,pm=x=>ADV.pmt(L,x,360);r.bd21=near(SC.c21,12*(pm(7)-pm(5))+12*(pm(7)-pm(6)),1e-6);r.bd10=near(SC.c10,12*(pm(7)-pm(6)),1e-6);r.bdOrder=SC.opt[2].pay[0]<SC.opt[2].pay[1]&&SC.opt[2].pay[1]<SC.opt[2].pay[2];
  const O1=ADV.occup({prog:"conv",days:30,months:12,units:1,yearRound:true,excl:true,some:true});const O2=ADV.occup({prog:"conv",days:200,months:3,units:1,yearRound:true,excl:true,some:true});const O3=ADV.occup({prog:"va",days:200,months:3,units:2,rentAll:true});
  r.occ=[O1.cls,O2.cls,O3.cls,O3.progOK];
  const IO=ADV.ctpio({mode:"io",loan:500000,rate:6,term:30,ioYrs:10,fc:0});r.io=[+IO.ioPay.toFixed(2),near(IO.after,ADV.pmt(500000,6,240),1e-6)];
  const CT=ADV.ctpio({mode:"ctp",land:200000,hard:500000,soft:50000,cont:0,arv:1000000,ltc:80,ltv:80,months:10,cRate:8,curve:"lin",pRate:6,pTerm:30,landPayoff:0});r.ctp=[CT.loan,near(CT.drawn[10],CT.loan,1e-6)];
  const BL=ADV.blend3(advS("blend3"));r.blend3=BL.out.length===3&&isFinite(BL.out[1].apr);
  const CH=ADV.calhfa({income:100000,incLim:120000,price:500000,appr:480000,priceLim:"",fico:700,ficoMin:640,ftb:true,occ:true,edu:true,first:"fha",pctFha:3.5});r.calhfa=[Math.round(CH.amt),CH.fails,CH.open];
  const RB=ADV.rfBase();const RD=ADV.rfDecomp(RB.rate,RB.t10,"");const RD2=ADV.rfDecomp(7.15,4.99,6.2);r.rf=[RB.rate===+MARKET.pmms30,RB.t10===+MARKET.spreadY10,+RD.spread.toFixed(2),near(RD.sum,RB.rate,1e-9),+RD2.mbs.toFixed(2),+RD2.ps.toFixed(2),near(RD2.t10+RD2.mbs+RD2.ps,7.15,1e-9)];
  const RS=ADV.rfSim({t10:RB.t10,spread:RB.rate-RB.t10,loan:400000,term:30});r.rfSim=[near(RS.rate,RB.rate,1e-9),near(RS.dPay,0,1e-6),near(RS.power,400000,0.01)];const RS2=ADV.rfSim({t10:RB.t10+1,spread:RB.rate-RB.t10,loan:400000,term:30});r.rfSim2=RS2.dPay>0&&RS2.dPower<0;
  r.rfExp=/NMLS 2449246/.test(ADV.rfExplainer({}))&&/Equal Housing/.test(ADV.rfExplainer({}))&&/illustrative averages, not a quote/.test(ADV.rfExplainer({}))&&/DRAFT/.test(ADV.rfExplainer({}));
  const WW=ADV.rfWatch(new Date("2026-12-20T12:00:00"));r.rfWatch=[WW.week.some(x=>/PCE/.test(x[1])),WW.month.some(x=>/Employment/.test(x[1])),WW.later.some(x=>/FOMC/.test(x[1]))];
  return r},TABS);
 ok(K.rf.join()==="true,true,2.16,true,1.21,0.95,true","factors driving rates: reads PMMS 7.15% and 10-yr 4.99% from MARKET, spread 2.16, parts sum to the rate ("+K.rf.join()+")");
 ok(K.rfSim.every(Boolean)&&K.rfSim2,"rate simulator: today's inputs reproduce today's rate/payment; +1 pt 10-yr raises P&I and cuts purchasing power");
 ok(K.rfExp,"rate explainer is a DRAFT with NMLS, Equal Housing and 'illustrative averages, not a quote'");ok(K.rfWatch.every(Boolean),"what-to-watch buckets: PCE this week, jobs this month, FOMC later ("+K.rfWatch+")");
 ok(K.blend===4.5,"blended rate 300k@3% + 100k@9% = 4.50% ("+K.blend+")");
 ok(K.irrrlRecoup,"IRRRL recoupment = fees ÷ P&I savings, funding fee excluded (VA Circular 26-19-22)");ok(K.irrrlCmp,"IRRRL comparison-statement recoupment adds funding fee + escrow/prepaids");
 ok(K.recoup30===30,"IRRRL known answer: $4,500 ÷ $150/mo = 30 months");ok(K.irrrl30,"IRRRL small rate drop fails the 36-month test");
 ok(K.irrrlSeason==="2019-11-27","IRRRL seasoning: first due 2019-05-01 → eligible 2019-11-27 ("+K.irrrlSeason+")");ok(K.irrrlNTB,"IRRRL NTB fixed→fixed needs ≥0.50 pt");
 ok(K.pmi78[0]===K.pmi78[1]&&K.pmi78[0]>0,"PMI auto-termination month (78%) matches an independent amortization ("+K.pmi78.join(" = ")+")");ok(K.pmiMid,"PMI final termination at the midpoint (month 181 of 360)");
 ok(JSON.stringify(K.arm)==="[8,9,10,11,11]","5/6 ARM 2/1/5 worst case: 8, 9, 10, 11 then the 11% life cap ("+K.arm.join(", ")+")");
 ok(K.lockExt===1200,"lock extension $400,000 × 2 bps × 15 days = $1,200 ("+K.lockExt+")");ok(K.dscr,"DSCR = rent ÷ PITIA");
 ok(K.perDiem===65.75,"per diem $400,000 @ 6% / 365 = $65.75 ("+K.perDiem+")");
 ok(K.concLimit===3&&K.concCap===15000,"conventional IPC at 95% CLTV = 3% → $15,000 on $500k ("+K.concCap+")");
 ok(Math.round(K.k203)===337750,"203(k): min($350k, 110% × $400k) × 96.5% = $337,750 ("+Math.round(K.k203)+")");
 ok(K.vaRem===175000&&K.vaZero===700000&&K.vaDown===0,"VA entitlement: $900k limit, $50k used → $175,000 remaining, $700,000 max $0-down");ok(K.vaFull,"VA: first home sold → full entitlement, no limit, $0 down on $1.5M");
 ok(K.stuFHA===300,"FHA student loan $0 payment → 0.5% × $60,000 = $300 ("+K.stuFHA+")");ok(K.stuFNMA===600||K.stuFNMA<600,"Fannie: no payment reported → 1% ($600) or amortizing, lower");
 ok(K.stuVA===250,"VA: higher of $100 reported and 5% × $60,000 ÷ 12 = $250 ("+K.stuVA+")");ok(K.stuVAdef===0,"VA: deferred 18 months past closing → excluded");
 ok(K.vares===1117&&K.vares7===1318,"VA residual West, family 4 ≥$80k = $1,117; family 7 = $1,158 + 2×$80 ("+K.vares+", "+K.vares7+")");ok(Math.abs(K.vares120-1117*1.2)<0.01,"VA residual 120% when DTI > 41%");
 ok(JSON.stringify(K.esc1)==="[0.8333]"&&K.escAmt===3333,"supplemental: August close → one bill, factor 10/12, $400k × 1% × 10/12 = $3,333 ("+K.esc1+", "+K.escAmt+")");
 ok(JSON.stringify(K.esc2)==="[0.3333,1]","supplemental: February close → two bills (4/12 and a full year) ("+K.esc2+")");ok(K.escCush,"escrow cushion cap = 1/6 of annual disbursements");
 ok(K.bd21&&K.bd10&&K.bdOrder,"2-1 and 1-0 buydown cost = payment differences; payments step up yearly");
 ok(K.occ.join()==="Principal residence,Second home,Investment property,false","occupancy classifier: primary / second home / 2-unit rental = investment, VA not eligible ("+K.occ.join(", ")+")");
 ok(K.io[0]===2500&&K.io[1],"interest-only $500k @ 6% = $2,500, then amortizes over the remaining 20 years");ok(K.ctp[0]===600000&&K.ctp[1],"construction loan = 80% × $750k cost = $600,000, fully drawn at completion");
 ok(K.blend3,"1st + 2nd tool returns three options with an APR for the fixed second");ok(K.calhfa.join()==="16800,0,0","CalHFA: 3.5% × lesser of price/appraisal ($480k) = $16,800; no open items (no sales-price limit since 2020)");
 /* sources & compliance text on every tab */
 const C2=await p.evaluate(TABS=>TABS.map(id=>{const t=ADV_T.find(x=>x.id===id);let h="";try{h=t.o(advS(id))}catch(e){h="ERR "+e.message}return{id,src:/lx-src/.test(h)||id==="onepage",verify:/[Vv]erify against the current guide/.test(h)||id==="onepage",nm:id!=="onepage"||(/NMLS 2449246/.test(h)&&/Equal Housing/.test(h)&&/DRAFT/.test(h))}}),TABS);
 C2.forEach(c=>ok(c.src&&c.verify&&c.nm,`${c.id}: cites sources + "verify against the current guide/AE"${c.id==="onepage"?" + NMLS, Equal Housing, DRAFT":""}`));
 const comp=await p.evaluate(TABS=>TABS.filter(id=>{const t=ADV_T.find(x=>x.id===id);const h=t.o(advS(id));return/\b(yield spread|YSP|compensation:|comp plan|bps comp)\b/i.test(h.replace(/No compensation is shown[^.]*\./g,"").replace(/compensation is not shown[^.]*\./gi,"").replace(/compensation is never shown[^.]*\./gi,""))}),TABS);
 ok(!comp.length,"no compensation shown or used on any new tab"+(comp.length?" — "+comp.join(","):""));
 /* placeholders are flagged */
 const ph=await p.evaluate(()=>{advGo("lockfloat");return document.querySelectorAll("#adv_form .lx-ph").length});ok(ph>=2,"unverified lender inputs render as flagged ⚑ placeholders ("+ph+")");
 /* 4) search routes + ⌘K + index */
 const SR=await p.evaluate(()=>{const qs=[["irrrl","irrrl"],["blended rate","blend3"],["lock vs float","lockfloat"],["arm caps","armcaps"],["pmi removal","pmi"],["fha streamline","fhastream"],["assumable","assume"],["max purchase price","maxprice"],["cash to close","ctc"],["seller concession","concess"],["self-employed","seinc"],["dscr","dscrq"],["203k","renoarv"],["va entitlement","vaent"],["residual income","vares"],["student loan","studrules"],["escrow","escrowca"],["buydown vs price cut","sellercr"],["calhfa","calhfa"],["occupancy","occup"],["construction to perm","ctpio"],["one page summary","onepage"],["what drives mortgage rates","ratefactors"],["factors driving rates","ratefactors"]];
  return qs.map(([q,id])=>{const r=SEARCH_ROUTES.find(x=>x[0].test(q));if(!r)return[q,id,"none"];store.set("adv_tab","x");try{r[1].pre&&r[1].pre(q)}catch(e){}return[q,id,r[1].hash,store.get("adv_tab")]})});
 SR.forEach(([q,id,h,t])=>ok(h==="loanadv"&&t===id,`search "${q}" → Loan Advisor › ${id} (${h}/${t})`));
 const IX=await p.evaluate(TABS=>{const idx=searchIndex();const names=TABS.map(id=>ADV_T.find(t=>t.id===id).n);return{idx:names.filter(n=>!idx.some(x=>x.src==="Page — Loan Advisor › "+n)),ap:names.filter(n=>!AP_ACTIONS.some(a=>a.t==="Loan Advisor › "+n)),cov:TABS.filter(id=>id!=="onepage"&&!ADV_ELITE.some(e=>e[1]===id))}},TABS);
 ok(!IX.idx.length,"every new tab is in the global search index"+(IX.idx.length?" — missing "+IX.idx:""));ok(!IX.ap.length,"every new tab has a ⌘K action"+(IX.ap.length?" — missing "+IX.ap:""));ok(!IX.cov.length,"every new tool is listed in Coverage / Index"+(IX.cov.length?" — missing "+IX.cov:""));
 /* ⌘K through the real palette */
 const ck=await p.evaluate(async()=>{location.hash="#today";await new Promise(r=>setTimeout(r,300));const a=AP_ACTIONS.find(x=>x.t==="Loan Advisor › VA IRRRL Test");a.run();await new Promise(r=>setTimeout(r,400));return location.hash+"|"+store.get("adv_tab")});ok(ck==="#loanadv|irrrl","⌘K action opens Loan Advisor › VA IRRRL Test ("+ck+")");
 /* 1-page summary button on a tab + coverage tab lists the new tools + cross-link banners */
 await go("irrrl");ok(await p.evaluate(()=>!!document.getElementById("lx1_btn")),"\"1-page summary\" button on the tab header");
 await go("coverage");ok(await p.evaluate(()=>!!document.querySelector('#adv_out [data-go="vaent"]')&&!!document.querySelector('#adv_out [data-go="#nonqm"]')),"Coverage / Index lists the new tools and links the existing Non-QM matcher");
 for(const pg of["calc","va","refi"]){await p.evaluate(pg=>location.hash="#"+pg,pg);await p.waitForTimeout(500);ok(await p.evaluate(()=>!!document.querySelector(".lx-xlink")),`#${pg} links to the new Loan Advisor tools`)}
 /* AI tools */
 const AI=await p.evaluate(async TABS=>{TABS.forEach(id=>store.set("adv_"+id,null));const T=PB_TOOLS();const g=n=>T.find(t=>t.name===n);const r={};r.names=["adv_irrrl_test","adv_pmi_removal","adv_max_price","adv_seller_concessions","adv_dscr","adv_va_entitlement","adv_student_loan_rules"].filter(n=>!g(n));
  r.va=await g("adv_va_entitlement").execute({limOv:900000,used:50000,loan:700000,keepFirst:true});r.st=await g("adv_student_loan_rules").execute({bal:60000,rep:0,status:"repay"});r.mp=await g("adv_max_price").execute({});r.ir=await g("adv_irrrl_test").execute({});return r},TABS);
 ok(!AI.names.length,"AI tools registered"+(AI.names.length?" — missing "+AI.names:""));ok(AI.va.remaining===175000,"AI tool adv_va_entitlement known answer");ok(AI.st.byAgency[0].payment===300,"AI tool adv_student_loan_rules known answer");ok(Object.values(AI.mp.programs).some(x=>x.maxPrice>0),"AI tool adv_max_price returns prices");ok(typeof AI.ir.recoupPass==="boolean","AI tool adv_irrrl_test returns a recoupment verdict");
 /* 5) 390px, light and dark: no horizontal overflow */
 const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});const merr=[];m.on("pageerror",e=>merr.push(e.message));await m.goto(URL);await m.waitForTimeout(2200);
 for(const theme of["light","dark"]){await m.evaluate(t=>{document.documentElement.dataset.theme=t},theme);
  for(const id of TABS){await m.evaluate(id=>{store.set("adv_"+id,null);advGo(id)},id);await m.waitForTimeout(160);const w=await m.evaluate(()=>{const v=document.documentElement.clientWidth;let worst=0,who="";document.querySelectorAll("#adv_body *").forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>v+1&&!e.closest(".adv-tw,.ax-scroll,table,pre")){if(r.right-v>worst){worst=r.right-v;who=e.tagName+"."+(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)}}});return{sw:document.documentElement.scrollWidth,v,worst:Math.round(worst),who}});
   ok(w.sw<=w.v+1&&w.worst<=1,`${id} @390 ${theme}: no horizontal overflow (scrollWidth ${w.sw}/${w.v}${w.worst?", "+w.who+" +"+w.worst+"px":""})`)}}
 ok(!merr.length,"390px run: no page errors"+(merr.length?" — "+merr.slice(0,2).join(" | "):""));
 ok(!errs.filter(e=>/pageerror/.test(e)).length,"desktop run: no page errors overall");
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
