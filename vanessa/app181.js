/* app181: Mortgage Wealth Planner — engine. Snapshot model (every value carries its document, page and confidence; blanks stay blank
   and are flagged ⚑), masking, assessment math, SCRA/MLA checks, VA entitlement, 10/30-year projections, the 4 courses of action and
   the weighted comparison. Pure functions, no network. Program figures are read from the page's existing data (LIMITS, COUNTY_LIMITS,
   ADV_RULES, VA, Y2027, ADV_HPI, BAH) — never retyped here. Loan officer compensation is never an input (12 CFR 1026.36(e)). */
window.MW=window.MW||{};
(function(M){
M.n=v=>{if(v===null||v===undefined||v==="")return null;const x=typeof v==="number"?v:parseFloat(String(v).replace(/[$,%\s]/g,""));return isFinite(x)?x:null};
M.m=v=>v==null||!isFinite(v)?"⚑ —":(v<0?"−":"")+"$"+Math.abs(Math.round(v)).toLocaleString("en-US");
M.pc=(v,d=1)=>v==null||!isFinite(v)?"⚑ —":(+v).toFixed(d)+"%";
M.r3=v=>v==null||!isFinite(v)?"⚑ —":(+v).toFixed(3)+"%";
M.ym=n=>{if(n==null||!isFinite(n))return"—";n=Math.round(n);const y=Math.floor(n/12),m=n%12;return(y?y+" yr":"")+(y&&m?" ":"")+(m||!y?m+" mo":"")};
M.pmt=(P,r,n)=>{if(!(n>0)||!(P>0))return 0;r=r/1200;return r?P*r/(1-Math.pow(1+r,-n)):P/n};
M.d=s=>{if(!s)return null;const m=String(s).match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);if(!m)return null;const d=new Date(+m[1],+m[2]-1,+(m[3]||1));return isNaN(d)?null:d};
M.iso=d=>d instanceof Date&&!isNaN(d)?d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"):"";
M.today=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
M.monthsBetween=(a,b)=>a&&b?(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth()):null;
M.addM=(d,n)=>d?new Date(d.getFullYear(),d.getMonth()+n,1):null;
M.e=s=>typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- masking: SSNs and account numbers → last 4 only (applied to every displayed or saved string) ---------- */
M.mask=t=>String(t??"")
 .replace(/\b(\d{3})[- ](\d{2})[- ](\d{4})\b/g,(m,a,b,c)=>"***-**-"+c)
 .replace(/\b(SSN|SOC(?:IAL)?\.?\s*SEC(?:URITY)?\.?(?:\s*(?:NO|NUMBER|#))?)\s*[:#]?\s*(\d{9})\b/gi,(m,l,n)=>l+" ***-**-"+n.slice(-4))
 .replace(/\b\d(?:[ -]?\d){7,18}\b/g,m=>{const d=m.replace(/\D/g,"");if(/^\d{4}-\d{2}-\d{2}$/.test(m)||(/^(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.test(m)))return m;return"••••"+d.slice(-4)})
 .replace(/\b([Xx*•]{2,}[\dXx*•-]*)(\d{4})\b/g,(m,a,b)=>"••••"+b);
M.maskId=v=>{const d=String(v??"").replace(/\D/g,"");return d.length>=4?"••••"+d.slice(-4):""};

/* ---------- snapshot fields ---------- */
const TY=[["conv","Conventional"],["fha","FHA"],["va","VA"],["usda","USDA"],["jumbo","Jumbo"],["other","Other / unknown"]];
M.MIL_ST=[["","Not military"],["ad","Active duty"],["gra","Guard/Reserve — activated (Title 10 / 32 active service)"],["gr","Guard/Reserve — not activated"],["vet","Veteran"],["dv","Disabled veteran (rated)"],["ss","Surviving spouse"]];
M.F=[
 ["client","Client / household (initials are fine)","Household","txt"],["age","Oldest borrower age","Household","n"],["state","State (2-letter)","Household","txt"],["hhSize","Household size","Household","n"],
 ["gross","Gross monthly income","Income","$"],["net","Net (take-home) monthly income","Income","$"],["ytd","Year-to-date gross income","Income","$"],["employer","Employer","Income","txt"],["w2","Prior-year W-2 wages (annual)","Income","$"],["agi","Adjusted gross income (tax return)","Income","$"],["vaDis","VA disability compensation (monthly)","Income","$"],["milRet","Military retirement pay (monthly)","Income","$"],
 ["bal","Mortgage balance","Mortgage","$"],["rate","Note rate","Mortgage","%"],["pi","Monthly principal & interest","Mortgage","$"],["escrow","Monthly escrow (taxes + insurance)","Mortgage","$"],["mi","Monthly PMI / MIP","Mortgage","$"],["loanType","Loan type","Mortgage","sel",TY],["termY","Original term (years)","Mortgage","n"],["maturity","Maturity date","Mortgage","date"],["origDate","First payment / origination date","Mortgage","date"],["origAmt","Original loan amount","Mortgage","$"],["origValue","Original value / price","Mortgage","$"],["hoa","Monthly HOA dues","Mortgage","$"],["taxAnn","Annual property tax","Mortgage","$"],["insAnn","Annual homeowners insurance","Mortgage","$"],
 ["value","Current property value","Property","$"],["units","Units (1–4)","Property","n"],["occ","Occupancy","Property","sel",[["pri","Primary residence"],["sec","Second home"],["inv","Investment"]]],
 ["liquid","Liquid assets (checking, savings, brokerage)","Assets & spending","$"],["retire","Retirement assets","Assets & spending","$"],["expenses","Monthly living expenses (not housing, not debt payments)","Assets & spending","$"],["score","Credit score (middle)","Assets & spending","n"],
 ["milStatus","Military status","Military","sel",M.MIL_ST],["branch","Branch","Military","txt"],["grade","Pay grade","Military","txt"],["rating","VA disability rating %","Military","n"],["purpleHeart","Purple Heart recipient","Military","sel",[["","—"],["no","No"],["yes","Yes"]]],["adEntry","Date entered active duty (this period)","Military","date"],["etsDate","ETS / retirement date","Military","date"],["pcsDate","Next PCS date","Military","date"],["mha","Current duty station MHA","Military","txt"],["nextMha","Next likely duty station MHA","Military","txt"],["withDep","BAH with dependents","Military","sel",[["","—"],["yes","Yes"],["no","No"]]],["bah","BAH (monthly)","Military","$"],["entUsed","VA entitlement in use ($ guaranty)","Military","$"],["vaLoans","Number of prior VA loans","Military","n"],["ffExempt","Funding-fee exempt","Military","sel",[["","— (determine)"],["yes","Yes (COE says exempt)"],["no","No (COE says non-exempt)"]]],["deployed","Deployment status","Military","sel",[["","—"],["no","Not deployed"],["orders","Deployment orders"],["yes","Deployed"]]]
];
M.FK=Object.fromEntries(M.F.map(f=>[f[0],f]));
M.GROUPS=["Household","Income","Mortgage","Property","Assets & spending","Military"];
M.DEBT_T=[["card","Credit card"],["auto","Auto (purchase-money, vehicle-secured)"],["student","Student loan"],["personal","Personal / installment"],["payday","Payday / title / high-cost"],["heloc","HELOC / 2nd mortgage on this home"],["other","Other"]];
M.blank=()=>({f:{},debts:[],docs:[],demo:false});
M.v=(S,k)=>{const c=S&&S.f&&S.f[k];if(!c||c.v===""||c.v==null)return null;const t=(M.FK[k]||[])[3];return t==="$"||t==="%"||t==="n"?M.n(c.v):c.v};
M.CONF={manual:4,high:3,med:2,low:1};
/* merge a value found in a document; a value the user typed or confirmed is never overwritten; conflicts are kept as alternates */
M.put=(S,k,v,meta)=>{if(v==null||v==="")return false;meta=meta||{};const t=(M.FK[k]||[])[3];if(t==="txt")v=M.mask(String(v)).slice(0,80);const cur=S.f[k];
 const cell={v,doc:meta.doc||"",page:meta.page||null,conf:meta.conf||"med",ok:!!meta.ok,how:meta.how||""};
 if(!cur||cur.v===""||cur.v==null){S.f[k]=cell;return true}
 if(String(cur.v)===String(v))return false;
 if(cur.ok||cur.conf==="manual"||(M.CONF[cur.conf]||0)>=(M.CONF[cell.conf]||0)){cur.alt=(cur.alt||[]).filter(a=>a.doc!==cell.doc).concat([{v,doc:cell.doc,page:cell.page,conf:cell.conf}]).slice(-4);return false}
 cell.alt=[{v:cur.v,doc:cur.doc,page:cur.page,conf:cur.conf}].concat(cur.alt||[]).slice(0,4);S.f[k]=cell;return true};
M.edit=(S,k,v)=>{if(v===""||v==null){delete S.f[k];return}S.f[k]={v:(M.FK[k]||[])[3]==="txt"?M.mask(v).slice(0,80):v,doc:"Manual entry",page:null,conf:"manual",ok:true}};

/* ---------- DEMO profiles (synthetic; labelled DEMO everywhere) ---------- */
M.demo=mil=>{const S=M.blank();S.demo=mil?"DEMO (military)":"DEMO";const put=(k,v)=>{S.f[k]={v,doc:"DEMO profile",page:null,conf:"manual",ok:true}};
 const base={client:mil?"DEMO — Chief & family":"DEMO — Sample household",age:41,state:"CA",hhSize:4,gross:14500,net:11200,ytd:168000,employer:mil?"U.S. Navy (DEMO)":"DEMO Employer LLC",w2:171000,
  bal:523400,rate:7.125,pi:3638,escrow:780,mi:mil?0:210,loanType:mil?"va":"conv",termY:30,maturity:"2053-10-01",origDate:"2023-11-01",origAmt:540000,origValue:600000,hoa:0,value:705000,units:1,occ:"pri",
  liquid:38000,retire:145000,expenses:3400,score:712};
 Object.entries(base).forEach(([k,v])=>put(k,v));
 S.debts=[{id:"d1",name:"Credit card (DEMO)",type:"card",bal:18400,pay:550,apr:24.99,opened:"2018-05-01"},{id:"d2",name:"Auto loan (DEMO)",type:"auto",bal:32000,pay:640,apr:7.9,opened:"2024-03-01"},
  {id:"d3",name:"Student loan (DEMO)",type:"student",bal:41000,pay:420,apr:5.5,opened:"2012-09-01"},{id:"d4",name:"Installment loan (DEMO)",type:"personal",bal:9000,pay:380,apr:39,opened:"2024-02-01"}].map(d=>Object.assign(d,{doc:"DEMO profile",conf:"manual"}));
 if(mil){Object.entries({milStatus:"ad",branch:"Navy",grade:"E-7",purpleHeart:"no",rating:0,adEntry:"2019-06-01",etsDate:"2029-06-30",pcsDate:"2027-08-01",mha:"CA038",nextMha:"CA024",withDep:"yes",entUsed:135000,vaLoans:1,ffExempt:"no",deployed:"no"}).forEach(([k,v])=>put(k,v))}
 return S};

/* ---------- assumptions, goals, weights (no NPI; kept in this browser) ---------- */
M.hpi=st=>{try{const H=window.ADV_HPI;if(!H)return null;const s=H.series.find(x=>x.k===String(st||"").toUpperCase())||H.series.find(x=>x.k==="US");if(!s||!s.annual||s.annual.length<12)return null;
 const A=s.annual;const full=A.filter(r=>!(String(s.last||"").startsWith(String(r[0]))&&!/Q4/.test(s.last||"")));const L=full[full.length-1],F=full.find(r=>r[0]===L[0]-10);if(!L||!F)return null;
 return{v:+((Math.pow(L[1]/F[1],1/10)-1)*100).toFixed(2),src:`FHFA HPI all-transactions, ${s.name}, ${F[0]}→${L[0]} annualized (ADV_HPI, ${H.asOf})`}}catch(e){return null}};
M.mkt=()=>{try{if(typeof RFX!=="undefined"&&RFX.doc&&RFX.src==="db"){const r=RFX.read("pmms30");if(r&&+r.v>0)return{r:+r.v,ok:true,src:"Freddie Mac PMMS 30-yr average (ratefactors/current)",date:String(r.date||"")}}}catch(e){}
 let r=0,asOf="";try{const m=typeof ADV!=="undefined"?ADV.mkt():{};r=+m.pmms30||0;asOf=String(m.asOf||"").split(" · ")[0]}catch(e){}
 return{r:r||null,ok:false,src:r?"⚑ ratefactors/current is not available in this view — using the dashboard's dated market snapshot (PMMS 30-yr)":"⚑ no market rate available — type one in Assumptions",date:asOf}};
M.ADEF={appr:null,ret:6,cash:2,tax:22,costPct:2,refiDrop:0.75,efMonths:6,hiApr:10,rate:null,helocAdd:1.5,invAdd:0.75,rentYield:6,rentExp:40,rentDown:25,nextPrice:null,nextCounty:"",coaSet:"auto",years:10};
M.A=S=>{const a=Object.assign({},M.ADEF,typeof store!=="undefined"?(store.get("mw_a",{})||{}):{});const h=M.hpi(M.v(S,"state"));a.apprSrc=a.appr==null||a.appr===""?(h?h.src:"⚑ FHFA data not available — type an appreciation rate"):"your assumption";if(a.appr==null||a.appr==="")a.appr=h?h.v:0;
 const mk=M.mkt();a.mkt=mk;if(a.rate==null||a.rate==="")a.rateUsed=mk.r;else a.rateUsed=+a.rate;a.rateSrc=a.rate!=null&&a.rate!==""?"your rate assumption":mk.src;
 ["appr","ret","cash","tax","costPct","refiDrop","efMonths","hiApr","helocAdd","invAdd","rentYield","rentExp","rentDown"].forEach(k=>{a[k]=+a[k];if(!isFinite(a[k]))a[k]=M.ADEF[k]||0});return a};
M.GDEF={retireBy:"",payoffBy:"",buyRental:false,collegeYear:"",collegeAmt:"",liquidity:"",risk:"med"};
M.G=()=>Object.assign({},M.GDEF,typeof store!=="undefined"?(store.get("mw_g",{})||{}):{});
M.WDEF={cf:20,nw:25,risk:20,simp:15,goal:20};
M.W=()=>Object.assign({},M.WDEF,typeof store!=="undefined"?(store.get("mw_w",{})||{}):{});

/* ---------- military helpers ---------- */
M.isMil=S=>["ad","gra","gr","vet","dv","ss"].includes(M.v(S,"milStatus")||"");
M.onAD=S=>["ad","gra"].includes(M.v(S,"milStatus")||"");
M.bah=S=>{const typed=M.v(S,"bah");if(typed!=null)return{v:typed,src:(S.f.bah||{}).doc||"entered",est:false};const g=M.v(S,"grade"),mha=String(M.v(S,"mha")||"").toUpperCase(),dep=M.v(S,"withDep")!=="no";if(!g||!mha)return{v:null,src:"⚑ needs pay grade + duty-station MHA (or the BAH line from the LES)",est:true};return M.bahAt(mha,g,dep)};
M.bahAt=(mha,g,dep)=>{try{const B=window.Y2027&&Y2027.bah&&Y2027.bah.mha;const r=B&&B.find(x=>x.code===mha);const v=r&&(dep?r.withDep:r.withoutDep)&&(dep?r.withDep:r.withoutDep)[g];if(v)return{v,src:`2027 BAH ${mha} ${g} ${dep?"with":"without"} dependents (Y2027.bah — verify on the DTMO calculator)`,est:false}}catch(e){}
 try{if(typeof bahRate==="function"){const r=bahRate(mha,g,dep);if(r&&r.v)return{v:r.v,src:r.official?`BAH ${mha} ${g} (imported DTMO file)`:`⚑ BAH ${mha} ${g} is a planning ESTIMATE (VA Toolkit seed) — confirm on the LES / DTMO`,est:!r.official}}}catch(e){}return{v:null,src:"⚑ no BAH data for "+mha+" "+g,est:true}};
M.countyLimit=(st,county)=>{try{const C=window.COUNTY_LIMITS;if(st&&county&&C){const i=C.cols.indexOf("c1");const r=C.rows.find(x=>x[0]===st&&String(x[1]).toLowerCase()===String(county).toLowerCase());if(r)return{v:r[i],src:`${C.year} conforming limit, ${r[1]} County ${st} (FHFA via COUNTY_LIMITS)`}}}catch(e){}
 const b=typeof LIMITS!=="undefined"?LIMITS.baseline:null;return{v:b,src:b?`${typeof LIMITS!=="undefined"?LIMITS.confYear:""} baseline conforming limit (LIMITS.baseline) — ⚑ pick the county for high-cost areas`:"⚑ conforming limit not available"}};
/* VA entitlement: remaining = 25% × county limit − entitlement in use; $0 down up to 4 × remaining; above that 25% of the difference (38 U.S.C. § 3703; VA Pamphlet 26-7 Ch. 3) */
M.ent=(S,price,limit)=>{let used=M.v(S,"entUsed"),est=false;const loans=M.v(S,"vaLoans");const curVA=M.v(S,"loanType")==="va";
 if(used==null&&curVA&&M.v(S,"origAmt")){used=0.25*M.v(S,"origAmt");est=true}
 const full=used==null?!curVA&&!(loans>0):used===0;
 if(full)return{full:true,used:0,remaining:null,maxNoDown:Infinity,down:0,est,note:"Full entitlement: VA guaranty is 25% of the loan with no VA loan limit (lender limits apply)."};
 used=used||0;if(typeof vaEntitlement==="function"){const r=vaEntitlement(price||0,limit||0,used,false);return{full:false,used,remaining:r.remaining,maxNoDown:r.maxNoDown,down:r.down,est,note:r.note}}
 const remaining=Math.max(0,(limit||0)*0.25-used);return{full:false,used,remaining,maxNoDown:remaining*4,down:Math.max(0,(price||0)*0.25-remaining),est,note:""}};
M.ff=(S,downPct,kind)=>{const st=M.v(S,"milStatus"),rating=M.v(S,"rating")||0,ph=M.v(S,"purpleHeart")==="yes",fx=M.v(S,"ffExempt");
 const exempt=fx==="yes"||(fx!=="no"&&(rating>0||(ph&&st==="ad")||st==="ss"));const why=fx==="yes"?"COE shows exempt":rating>0?"receiving / rated for VA disability compensation":ph&&st==="ad"?"Purple Heart recipient on active duty":st==="ss"?"surviving spouse (verify on COE)":"";
 if(exempt)return{pct:0,exempt:true,why};const sub=(M.v(S,"vaLoans")||0)>0;const F=typeof VA!=="undefined"&&VA.fundingFee?VA.fundingFee:null;if(!F)return{pct:null,exempt:false,why:"⚑ funding-fee table not loaded"};
 if(kind==="irrrl")return{pct:F.irrrl,exempt:false,why:"IRRRL"};if(kind==="cashout")return{pct:sub?F.cashout.sub:F.cashout.first,exempt:false,why:sub?"cash-out, subsequent use":"cash-out, first use"};
 const t=F.purchase.find(x=>(downPct||0)/100<x.maxDown)||F.purchase[F.purchase.length-1];return{pct:sub?t.sub:t.first,exempt:false,why:(sub?"subsequent use":"first use")+", "+(downPct||0)+"% down"}};

/* SCRA 6% cap — 50 U.S.C. § 3937: obligations incurred BEFORE entering active duty; non-mortgage for the period of service, mortgages through service + 1 year */
M.scra=S=>{const st=M.v(S,"milStatus");const covered=M.onAD(S);const ad=M.d(M.v(S,"adEntry"));const out={covered,adEntry:ad?M.iso(ad):null,items:[],unknown:[],total:0,need:[]};
 if(!covered){out.need.push(st?"SCRA interest cap applies while on active duty (incl. activated Guard/Reserve); status is "+((M.MIL_ST.find(x=>x[0]===st)||[0,"—"])[1]):"military status not set");return out}
 if(!ad){out.need.push("⚑ date entered active duty (DD-214 block 12a, or orders) is needed to test which debts predate service");}
 const test=(name,bal,apr,opened,kind)=>{if(!(apr>6)||!(bal>0))return;const od=M.d(opened);if(!od||!ad){out.unknown.push({name,bal,apr,why:!od?"⚑ date the debt was taken out is missing":"⚑ active-duty entry date missing"});return}
  if(od<ad){const save=bal*(apr-6)/100;out.items.push({name,bal,apr,opened:M.iso(od),kind,saveYr:save,saveMo:save/12,period:kind==="mortgage"?"service + 1 year":"period of military service"});out.total+=save}};
 const mb=M.v(S,"bal"),mr=M.v(S,"rate");if(mb)test("Mortgage",mb,mr,M.v(S,"origDate"),"mortgage");(S.debts||[]).forEach(d=>test(d.name||"Debt",M.n(d.bal),M.n(d.apr),d.opened,"debt"));return out};
/* MLA — 10 U.S.C. § 987, 32 CFR part 232: 36% MAPR cap on covered consumer credit; residential mortgages and vehicle/personal-property purchase-money loans secured by the item are excluded (32 CFR 232.3(f)(2)) */
M.mla=S=>{const covered=M.onAD(S);const rows=[];const mb=M.v(S,"bal");if(mb)rows.push({name:"Mortgage on this home",apr:M.v(S,"rate"),excluded:true,why:"Residential mortgage — excluded from the MLA (32 CFR 232.3(f)(2)(i))",flag:false});
 (S.debts||[]).forEach(d=>{const apr=M.n(d.apr);const ex=d.type==="heloc"?"Credit secured by a dwelling (HELOC / 2nd) — excluded as residential mortgage (32 CFR 232.3(f)(2)(i))":d.type==="auto"?"Vehicle purchase-money loan secured by the vehicle — excluded (32 CFR 232.3(f)(2)(ii)); a refinance or cash-out auto loan may be covered ⚑":"";
  rows.push({name:d.name||"Debt",apr,bal:M.n(d.bal),excluded:!!ex,why:ex||(apr==null?"⚑ APR / MAPR missing":apr>36?"Above the 36% MAPR cap — worth review"+(covered?" (client is a covered borrower)":" (MLA covers active-duty members and dependents; still a high-cost debt)"):"Within the 36% MAPR cap (stated APR; MAPR also counts certain fees ⚑)"),flag:!ex&&apr!=null&&apr>36})});
 return{covered,rows,flags:rows.filter(r=>r.flag)}};

/* ---------- assessment ---------- */
M.assess=(S,A)=>{A=A||M.A(S);const v=k=>M.v(S,k);const miss=[];const need=(k,why)=>{if(v(k)==null)miss.push({k,l:(M.FK[k]||[k,k])[1],why})};
 const X={};X.G=v("gross");X.netTyped=v("net");X.net=X.netTyped!=null?X.netTyped:X.G!=null?X.G*(1-A.tax/100):null;X.netAssumed=X.netTyped==null&&X.G!=null;
 X.bal=v("bal");X.rate=v("rate");X.termY=v("termY")||30;X.pi=v("pi");if(X.pi==null&&X.bal&&X.rate!=null&&v("maturity")){const mat=M.d(v("maturity"));const rem=M.monthsBetween(M.today(),mat);if(rem>0){X.pi=M.pmt(X.bal,X.rate,rem);X.piDerived=true}}
 X.esc=v("escrow");if(X.esc==null&&(v("taxAnn")!=null||v("insAnn")!=null)){X.esc=((v("taxAnn")||0)+(v("insAnn")||0))/12;X.escDerived=true}
 X.mi=v("mi")||0;X.hoa=v("hoa")||0;X.V=v("value");X.loanType=v("loanType")||"";X.units=v("units")||1;X.age=v("age");
 X.housing=X.pi!=null?X.pi+(X.esc||0)+X.mi+X.hoa:null;
 const D=(S.debts||[]).map(d=>({id:d.id,name:d.name||"Debt",type:d.type||"other",bal:M.n(d.bal)||0,pay:M.n(d.pay)||0,apr:M.n(d.apr),opened:d.opened||""}));X.debts=D;
 X.liens=D.filter(d=>d.type==="heloc").reduce((a,d)=>a+d.bal,0);X.other=D.reduce((a,d)=>a+d.pay,0);
 X.front=X.G&&X.housing!=null?X.housing/X.G*100:null;X.back=X.G&&X.housing!=null?(X.housing+X.other)/X.G*100:null;
 X.ltv=X.V&&X.bal!=null?X.bal/X.V*100:null;X.cltv=X.V&&X.bal!=null?(X.bal+X.liens)/X.V*100:null;X.equity=X.V&&X.bal!=null?X.V-X.bal-X.liens:null;
 X.use80=X.V&&X.bal!=null?Math.max(0,0.8*X.V-X.bal-X.liens):null;X.use90=X.V&&X.bal!=null?Math.max(0,0.9*X.V-X.bal-X.liens):null;
 X.mkt=A.mkt;X.mktRate=A.rateUsed;X.delta=X.rate!=null&&X.mktRate?X.rate-X.mktRate:null;
 X.liquid=v("liquid");X.retire=v("retire");X.exp=v("expenses");
 X.reserves=X.liquid!=null&&X.housing?X.liquid/X.housing:null;X.monthlyNeed=X.housing!=null?X.housing+X.other+(X.exp||0):null;X.efTarget=X.monthlyNeed!=null?A.efMonths*X.monthlyNeed:null;X.efGap=X.efTarget!=null&&X.liquid!=null?Math.max(0,X.efTarget-X.liquid):null;
 /* MI cost and drop-off */
 X.miAnn=X.mi*12;const oa=v("origAmt"),ov=v("origValue"),od=M.d(v("origDate"));X.origLtv=oa&&ov?oa/ov*100:null;X.mi_={};
 if(X.mi>0){if(X.loanType==="fha"){const R=typeof ADV_RULES!=="undefined"?ADV_RULES.fha:null;if(R&&X.origLtv!=null){const mo=R.mipMonths(X.origLtv,X.termY*12);X.mi_={kind:"fha",months:mo,life:mo>=X.termY*12,end:od&&mo<X.termY*12?M.addM(od,mo):null,src:R.src}}else X.mi_={kind:"fha",note:"⚑ original LTV needed (original loan amount and value)"}}
  else if(X.bal&&X.rate!=null&&X.pi&&ov){const k80=M.reach(X.bal,X.rate,X.pi,0.8*ov),k78=M.reach(X.bal,X.rate,X.pi,0.78*ov);X.mi_={kind:"conv",m80:k80,m78:k78,d80:k80!=null?M.addM(M.today(),k80):null,d78:k78!=null?M.addM(M.today(),k78):null,curLtv:X.ltv,src:typeof ADV_RULES!=="undefined"?ADV_RULES.conv.src:"Homeowners Protection Act"}}
  else X.mi_={kind:"conv",note:"⚑ original value, balance, rate and P&I are needed for the 80% / 78% dates"}}
 /* interest paid to date and remaining at the current pace */
 if(X.bal&&X.rate!=null&&X.pi){const R=M.amort(X.bal,X.rate,X.pi,0,600);X.remM=R.n;X.intRem=R.int}else{X.remM=null;X.intRem=null}
 if(oa&&od&&X.rate!=null){const k=M.monthsBetween(od,M.today())+1;if(k>0){let b=oa,it=0;const p=M.pmt(oa,X.rate,X.termY*12);for(let i=0;i<k&&b>0;i++){const ii=b*X.rate/1200;it+=ii;b-=Math.min(b,p-ii)}X.intPaid=it;X.intPaidNote=`scheduled amortization of ${M.m(oa)} from ${M.iso(od)} (${k} payments) — extra payments would lower it`}}
 if(X.intPaid==null)X.intPaid=null;
 /* high-interest debt and net worth */
 const hi=D.filter(d=>d.apr!=null&&d.apr>=A.hiApr&&d.bal>0);X.hi={list:hi,bal:hi.reduce((a,d)=>a+d.bal,0),pay:hi.reduce((a,d)=>a+d.pay,0),ann:hi.reduce((a,d)=>a+d.bal*d.apr/100,0)};
 const dTot=D.filter(d=>d.type!=="heloc").reduce((a,d)=>a+d.bal,0);X.nw={home:X.equity,liquid:X.liquid,retire:X.retire,debts:dTot,total:(X.equity||0)+(X.liquid||0)+(X.retire||0)-dTot};
 X.surplus=X.net!=null&&X.housing!=null?X.net-X.housing-X.other-(X.exp||0):null;
 /* what's missing (never estimated) */
 need("gross","DTI, qualifying and cash flow");need("bal","LTV, equity, every mortgage strategy");need("rate","rate vs market, refi and SCRA tests");if(X.pi==null)need("pi","payment, payoff timing, interest remaining");if(X.esc==null)need("escrow","housing payment (PITI) and DTI");
 need("value","LTV / CLTV, usable equity, PMI removal");need("liquid","reserves and emergency-fund gap");need("expenses","monthly cash flow (projections overstate surplus without it)");need("retire","net worth split");
 if(X.netTyped==null)miss.push({k:"net",l:"Net (take-home) monthly income",why:X.G!=null?`projections assume ${A.tax}% withholding — enter take-home pay from a pay stub`:"cash flow"});
 if(!(S.debts||[]).length)miss.push({k:"debts",l:"Other debts",why:"no debts entered — confirm there are none (credit report)"});
 (S.debts||[]).forEach(d=>{if(M.n(d.apr)==null)miss.push({k:"debts",l:(d.name||"Debt")+" — APR",why:"high-interest ranking, MLA test"});if(M.n(d.pay)==null)miss.push({k:"debts",l:(d.name||"Debt")+" — monthly payment",why:"DTI"})});
 if(X.mi>0&&!oa)need("origAmt","MI removal timing");if(X.mi>0&&!ov)need("origValue","PMI 80% / 78% of original value");if(!od)need("origDate","interest paid to date, IRRRL seasoning");need("age","HECM awareness (62+)");need("state","appreciation source and state benefits");need("score","pricing context");
 if(!X.mkt.ok)miss.push({k:"mkt",l:"Today's market rate (ratefactors/current)",why:X.mkt.src.replace(/^⚑ /,"")});
 if(M.isMil(S)){["adEntry","etsDate","grade","mha"].forEach(k=>need(k,"military analysis"));if(M.v(S,"entUsed")==null)need("entUsed","VA entitlement math (from the COE)");}
 X.miss=miss;return X};
M.reach=(bal,rate,pay,target)=>{if(bal<=target)return 0;let b=bal;for(let m=1;m<=600;m++){const i=b*rate/1200;b-=Math.max(0,pay-i);if(pay<=i)return null;if(b<=target+1e-6)return m}return null};
M.amort=(bal,rate,pay,extra,max)=>{let b=bal,it=0,n=0;while(b>0.005&&n<(max||600)){const i=b*rate/1200;if(pay+(extra||0)<=i)return{n:null,int:null};it+=i;b-=Math.min(b,pay+(extra||0)-i);n++}return{n,int:it}};
M.apr=(amtFin,pay,n)=>{if(typeof ADV!=="undefined"&&ADV.apr)return ADV.apr(amtFin,Array(n).fill(pay));let lo=0,hi=0.05;for(let t=0;t<80;t++){const mid=(lo+hi)/2;const pv=pay*(1-Math.pow(1+mid,-n))/mid;pv>amtFin?lo=mid:hi=mid}return(lo+hi)/2*1200};
M.loanFacts=(o)=>{const costs=o.costs||0,ff=o.ff||0;const amt=o.base+(o.cash||0)+(o.finance?costs+ff:0);const n=o.term*12;const pay=M.pmt(amt,o.rate,n);const apr=M.apr(amt-costs,pay,n);
 const ctc=o.finance?-(o.cash||0):costs+ff-(o.cash||0);return{amt,pay,apr,ctc,costs,ff,rate:o.rate,term:o.term,be:o.save>0?costs/o.save:null,save:o.save}};

/* ---------- projection (monthly; deterministic; stated assumptions) ---------- */
M.sim=(S,X,A,plan,months)=>{months=months||360;const g=Math.pow(1+A.appr/100,1/12)-1,ri=A.ret/1200,rc=A.cash/1200;const ad=M.today();
 const P=[{lbl:"Home",V:X.V||0,bal:X.bal||0,rate:X.rate||0,pay:X.pi||0,esc:X.esc||0,mi:X.mi||0,miEnd:null,hoa:X.hoa||0,rent:0,exp:0,primary:true}];
 if(X.mi_&&X.mi_.kind==="conv"&&X.mi_.m78!=null)P[0].miEnd=plan.miRequest&&X.mi_.m80!=null?X.mi_.m80:X.mi_.m78;else if(X.mi_&&X.mi_.kind==="fha"&&!X.mi_.life&&X.mi_.end)P[0].miEnd=Math.max(0,M.monthsBetween(ad,X.mi_.end));
 const D=X.debts.filter(d=>d.bal>0).map(d=>Object.assign({},d,{apr:d.apr||0,orig:d.apr||0}));
 let liquid=X.liquid||0,inv=0,ret=X.retire||0,short=0;const payCash=(need,m,what)=>{if(liquid<need){const t=Math.min(inv,need-liquid);inv-=t;liquid+=t}if(liquid<need){const gap=need-Math.max(0,liquid);short+=gap;ev.push({m,t:`⚑ ${what}: cash short by ${M.m(gap)} — needs savings, a gift or a lower price (projection treats the gap as unfunded)`});liquid=Math.min(liquid,0)}else liquid-=need};const exp=X.exp||0;let inc=X.net||0;const ev=[];let loan=null,newLoans=0;
 /* SCRA */
 let svcM=0;if(plan.scra){const sc=M.scra(S);const ets=M.d(M.v(S,"etsDate"));svcM=ets?Math.max(0,M.monthsBetween(ad,ets)):0;const ids=new Set(sc.items.filter(i=>i.kind==="debt").map(i=>i.name));D.forEach(d=>{if(ids.has(d.name))d.scra=true});if(sc.items.some(i=>i.kind==="mortgage"))P[0].scra=true;if(sc.items.length)ev.push({m:0,t:`SCRA 6% cap requested on ${sc.items.length} pre-service obligation(s)`})}
 /* refinance at month 0 */
 if(plan.refi&&X.bal){const r=plan.refi;const costs=A.costPct/100*(X.bal+(r.cash||0));const ff=r.ffPct?r.ffPct/100*(X.bal+(r.cash||0)):0;const oldPI=P[0].pay+P[0].mi;
  const L=M.loanFacts({base:X.bal,cash:r.cash||0,rate:r.rate,term:r.term,costs,ff,finance:r.finance!==false,save:0});const newMI=r.keepMI?P[0].mi:0;L.save=oldPI-(L.pay+newMI);L.be=L.save>0?(costs+ff)/L.save:null;
  if(r.finance===false)liquid-=costs+ff;P[0].bal=L.amt;P[0].rate=r.rate;P[0].pay=L.pay;P[0].mi=newMI;P[0].scra=false;loan=Object.assign(L,{kind:r.kind||"Refinance",note:r.note||""});newLoans++;
  if(r.cash){if(plan.cashUse==="debts"){let c=r.cash;D.filter(d=>d.apr>=A.hiApr).sort((a,b)=>b.apr-a.apr).forEach(d=>{const x=Math.min(c,d.bal);d.bal-=x;c-=x});liquid+=c}else liquid+=r.cash}ev.push({m:0,t:r.kind+" closes at "+M.r3(r.rate)})}
 /* HELOC draw (interest-only during the draw period — assumption) */
 if(plan.heloc&&plan.heloc.amt>0){D.push({id:"heloc_new",name:"New HELOC (draw)",type:"heloc",bal:plan.heloc.amt,apr:plan.heloc.rate,pay:0,io:true,orig:plan.heloc.rate});liquid+=plan.heloc.amt;newLoans++;ev.push({m:0,t:"HELOC draw "+M.m(plan.heloc.amt)})}
 if(plan.lump&&plan.lump>0&&X.bal){const l=Math.min(plan.lump,Math.max(0,liquid),P[0].bal);liquid-=l;P[0].bal-=l;if(plan.recast){const rem=X.remM||X.termY*12;P[0].pay=M.pmt(P[0].bal,P[0].rate,rem)}ev.push({m:0,t:(plan.recast?"Recast after ":"Principal curtailment ")+M.m(l)})}
 const efT=X.efTarget!=null?X.efTarget*(plan.efMult||1):0;const Y=[];let cfSum=0,minLiq=liquid,payoff=null,debtFree=null,maxCltv=0,bahD=0;
 for(let m=1;m<=months;m++){
  /* events */
  if(plan.rental&&m===plan.rental.m){const R=plan.rental;const need=R.price*(R.down/100)+R.price*0.03;const L=R.price*(1-R.down/100);payCash(need,m,"Rental purchase");P.push({lbl:"Rental",V:R.price,bal:L,rate:R.rate,pay:M.pmt(L,R.rate,360),esc:R.price*(X.V?(X.esc||0)*12/X.V:0.012)/12,mi:0,hoa:0,rent:R.price*A.rentYield/100/12,exp:A.rentExp/100,primary:false});newLoans++;ev.push({m,t:`Buy rental ${M.m(R.price)} (${R.down}% down + ~3% costs ⚑ assumption)`})}
  if(plan.ladder&&m===plan.ladder.m){const R=plan.ladder;const h=P[0];h.primary=false;h.lbl="Former home (rental)";h.rent=R.rentCur;h.exp=A.rentExp/100;const L=R.price-R.down+R.ffAmt;payCash(R.down+R.cc,m,"PCS purchase");P.push({lbl:"New home (VA)",V:R.price,bal:L,rate:R.rate,pay:M.pmt(L,R.rate,360),esc:R.price*(X.V?(X.esc||0)*12/X.V:0.012)/12,mi:0,hoa:0,rent:0,exp:0,primary:true});bahD=R.bahDelta||0;newLoans++;ev.push({m,t:`PCS: keep home as rental, buy ${M.m(R.price)} with VA`})}
  let housing=0,rentNet=0;
  for(const p of P){if(p.bal>0){const cap=p.scra&&m<=svcM+12&&p.rate>6;const i=p.bal*(cap?6:p.rate)/1200;let pay=cap?Math.max(i,p.pay-p.bal*(p.rate-6)/1200):p.pay;pay=Math.min(pay,p.bal+i);p.bal=Math.max(0,p.bal-(pay-i));housing+=pay}
   housing+=p.esc+p.hoa+(p.mi&&(p.miEnd==null||m<=p.miEnd)?p.mi:0);rentNet+=p.rent*(1-p.exp);p.V*=1+g}
  let debtPay=0;for(const d of D){if(d.bal<=0)continue;const ar=d.scra&&m<=svcM?Math.min(d.orig,6):d.apr;const i=d.bal*ar/1200;let pay=d.io?i:d.scra&&m<=svcM&&d.orig>6?Math.max(i,d.pay-d.bal*(d.orig-6)/1200):d.pay;pay=Math.min(pay,d.bal+i);d.bal+=i-pay;debtPay+=pay}
  const cf=inc+bahD+rentNet-housing-debtPay-exp;cfSum+=cf;let pool=cf;
  if(pool<0){liquid+=pool;pool=0}
  if(pool>0&&plan.efFirst&&liquid<efT){const x=Math.min(pool,efT-liquid);liquid+=x;pool-=x}
  if(pool>0){const al=Object.assign({debt:0,prepay:0,invest:0,reserve:0},plan.alloc||{reserve:1});const liveDebt=D.some(d=>d.bal>0.5&&(d.apr>=A.hiApr||plan.allDebt));const prim=P.find(p=>p.primary&&p.bal>0)||P.find(p=>p.bal>0);
   if(!liveDebt){al.prepay+=al.debt*(plan.debtTo==="invest"?0:1);al.invest+=al.debt*(plan.debtTo==="invest"?1:0);al.debt=0}if(!prim){al.invest+=al.prepay;al.prepay=0}
   const tot=al.debt+al.prepay+al.invest+al.reserve||1;let xd=pool*al.debt/tot,xp=pool*al.prepay/tot,xi=pool*al.invest/tot,xr=pool*al.reserve/tot;
   for(const d of D.filter(d=>d.bal>0.5&&(d.apr>=A.hiApr||plan.allDebt)).sort((a,b)=>b.apr-a.apr)){const x=Math.min(xd,d.bal);d.bal-=x;xd-=x;if(xd<=0)break}
   if(prim){const x=Math.min(xp,prim.bal);prim.bal-=x;xp-=x}inv+=xi+xd+xp;liquid+=xr}
  liquid*=1+rc;inv*=1+ri;ret*=1+ri;if(liquid<minLiq&&m<=24)minLiq=liquid;
  const debts=D.reduce((a,d)=>a+Math.max(0,d.bal),0),liens=D.filter(d=>d.type==="heloc").reduce((a,d)=>a+Math.max(0,d.bal),0),mb=P.reduce((a,p)=>a+p.bal,0),VV=P.reduce((a,p)=>a+p.V,0);
  if(VV>0)maxCltv=Math.max(maxCltv,(mb+liens)/VV);if(payoff==null&&mb<=0.5&&X.bal)payoff=m;if(debtFree==null&&mb<=0.5&&debts<=0.5)debtFree=m;
  if(m%12===0){Y.push({y:m/12,nw:VV-mb-debts+liquid+inv+ret,eq:VV-mb-liens,cf:cfSum/12,liquid,inv,debts,mbal:mb,V:VV});cfSum=0}}
 return{Y,ev,loan,newLoans,minLiq,payoff,debtFree,maxCltv,efT,short}};

/* ---------- the four courses of action ---------- */
M.coaSet=(S,A)=>{const mil=M.isMil(S);if(!mil)return"standard";return A.coaSet==="standard"?"standard":"military"};
M.coas=(S,X,A,G)=>{A=A||M.A(S);X=X||M.assess(S,A);G=G||M.G();const set=M.coaSet(S,A);const L=[];const mk=A.rateUsed;const okData=X.bal!=null&&X.rate!=null&&X.pi!=null;
 const refiOK=okData&&mk&&X.delta!=null&&X.delta>=A.refiDrop;const efM=A.efMonths;
 const keepLow=X.delta!=null&&X.delta<=0.25;
 if(set==="standard"){
  L.push({id:"c1",label:X.efGap>0||(X.back!=null&&X.back>43)?"COA 1 Conservative — stabilize reserves & debt first":"COA 1 Conservative",short:"Conservative",type:"cons",
   mission:"Protect monthly cash flow and reserves: build the emergency fund to "+efM+" months, retire high-interest debt with surplus, keep the current mortgage and drop mortgage insurance as soon as the rules allow.",
   strat:["reserves","debtfirst","mi"],plan:{efFirst:true,alloc:{debt:1},debtTo:"reserve",miRequest:true},
   steps:[`Move surplus to the emergency fund until it reaches ${M.m(X.efTarget)} (${efM} months of housing + debts + living costs).`,X.hi.bal?`Pay high-interest debts highest-APR first (${M.m(X.hi.bal)} at ≥${A.hiApr}% APR).`:"No high-interest debt entered — keep cards at $0 balance.",X.mi>0?"Request mortgage-insurance cancellation at the scheduled 80% date (or on a new appraisal if the servicer allows).":"No mortgage insurance to remove.","Keep the current loan; set a rate-watch trigger at "+(X.rate!=null?M.r3(X.rate-A.refiDrop):"⚑")+"."],
   risks:[["Slower net-worth growth than investing or leveraging equity","Revisit once reserves are funded"],["Rates may fall and the client may miss the refi window","Rate-watch trigger in Refi Hunter / Strike Rate"]],
   triggers:["Rate ≤ "+(X.rate!=null?M.r3(X.rate-A.refiDrop):"⚑")+" (refi trigger)","Reserves reach the target → move to COA 2","Job or income change → re-run the snapshot"],
   adv:["Lowest risk; no new loan or closing costs","Builds liquidity first","Simple to execute"],dis:["Leaves equity idle","Opportunity cost if investments outperform the mortgage rate (not guaranteed)"],simp:9})
  L.push(refiOK?{id:"c2",label:"COA 2 Balanced — rate-and-term refinance + split surplus",short:"Balanced",type:"bal",
   mission:"Lower the payment with a rate-and-term refinance at about "+M.r3(mk)+" (illustrative), then split surplus between high-interest debt, extra principal and saving.",
   strat:["rtrefi","extra","invest"],plan:{refi:{rate:mk,term:30,finance:true,kind:"Rate-and-term refinance",keepMI:X.ltv!=null&&X.ltv>80},efFirst:true,alloc:{debt:0.4,prepay:0.3,invest:0.3}},
   steps:["Price a rate-and-term refinance (no cash out) — compare at least two lenders' Loan Estimates.","Finance closing costs only if the true break-even fits the expected hold.","After closing: 40% of surplus to high-interest debt, 30% to principal, 30% saved/invested (no product recommended).","Request MI removal when LTV allows."],
   risks:[["Closing costs restart and the term resets to 30 years","Keep paying the old payment amount to avoid stretching the payoff"],["Appraisal comes in low","Order the appraisal early; have a no-cash-out fallback"]],
   triggers:["Break-even > expected years in the home → stop","Rates fall another "+A.refiDrop+"% → re-price"],adv:["Lower payment and interest cost","Keeps flexibility"],dis:["New closing costs","Term reset"],simp:6}
  :{id:"c2",label:"COA 2 Balanced — do nothing on the loan, wait for the rate trigger",short:"Balanced",type:"bal",
   mission:"Keep the current loan (a refinance does not pay today), split surplus between reserves, high-interest debt and extra principal, and act when rates reach the trigger.",
   strat:["rtrefi","extra","invest"],plan:{efFirst:true,alloc:{debt:0.4,prepay:0.3,invest:0.3},miRequest:true},
   steps:["No refinance now: "+(X.delta==null?"⚑ the rate comparison needs the note rate and a market rate":"today's average is "+M.r3(mk)+" vs the note rate "+M.r3(X.rate)+"."),"Rate-watch trigger at "+(X.rate!=null?M.r3(X.rate-A.refiDrop):"⚑")+".","40% of surplus to high-interest debt, 30% to principal, 30% saved/invested (generic).","Request MI removal when LTV allows."],
   risks:[["Rates may not fall","Extra principal still lowers interest"],["Surplus may be spent instead of saved","Automate transfers on payday"]],triggers:["Rate ≤ "+(X.rate!=null?M.r3(X.rate-A.refiDrop):"⚑"),"Equity > 20% → MI removal request"],adv:["No closing costs","Keeps the existing rate"],dis:["Payment does not fall"],simp:8});
  const eqOK=X.use80!=null&&X.use80>=40000;const draw=eqOK?Math.min(X.use80,250000):0;const price=draw?Math.round(draw/((A.rentDown+3)/100)/1000)*1000:0;
  L.push(eqOK&&mk?{id:"c3",label:"COA 3 Growth — use equity for a rental down payment",short:"Growth",type:"grow",
   mission:(keepLow?"Keep the low first mortgage and draw a HELOC":"Use a cash-out refinance")+" for a "+A.rentDown+"% down payment on a rental (about "+M.m(price)+", assumption), and save/invest remaining surplus.",
   strat:keepLow?["equity","heloc","dscr","x1031"]:["equity","cashout","dscr","x1031"],plan:keepLow?{heloc:{amt:draw,rate:mk+A.helocAdd},rental:{m:3,price,down:A.rentDown,rate:mk+A.invAdd},efFirst:true,alloc:{debt:0.5,invest:0.5}}:{refi:{rate:mk,term:30,finance:true,cash:draw,kind:"Cash-out refinance"},rental:{m:3,price,down:A.rentDown,rate:mk+A.invAdd},efFirst:true,alloc:{debt:0.5,invest:0.5}},
   steps:[(keepLow?"Open a HELOC (draw ≈ ":"Cash-out refinance (cash ≈ ")+M.m(draw)+", keeping CLTV ≤ 80%).","Buy a rental around "+M.m(price)+" with "+A.rentDown+"% down (conventional investment or DSCR loan).","Underwrite the rental on real rent comps — this plan assumes "+A.rentYield+"% gross rent yield and "+A.rentExp+"% expenses ⚑.","Keep "+efM+" months of reserves for BOTH properties before closing."],
   risks:[["Leverage magnifies losses; vacancy or repairs hit cash flow","Reserves for both homes; conservative rent; DSCR ≥ 1.1"],["Variable HELOC rate","Pay the HELOC down first from rental cash flow"],["Home is collateral for the down payment","Cap combined CLTV at 80%"]],
   triggers:["Rent comps below the assumed yield → stop","HELOC rate +2% → accelerate payoff","CLTV > 80% → no further draws"],adv:["Second appreciating asset and rental income","Mortgage interest on the rental is a business expense (CPA)"],dis:["Highest risk and most work","New debt secured by the home"],simp:3}
  :{id:"c3",label:"COA 3 Growth — invest the difference (not enough usable equity)",short:"Growth",type:"grow",
   mission:"Usable equity at 80% CLTV is "+M.m(X.use80)+": rather than leveraging the home, fund reserves, then direct most surplus to long-term saving/investing (generic, assumed return "+A.ret+"%).",
   strat:["invest","reserves"],plan:{efFirst:true,alloc:{debt:0.3,invest:0.7}},steps:["Fund reserves first.","Pay high-interest debt.","Invest the rest (no specific product — see a licensed advisor)."],risks:[["Market returns vary and can be negative","Long horizon; diversified; licensed advisor"]],triggers:["Equity reaches 20%+ usable → revisit rental plan"],adv:["Liquidity","No new debt"],dis:["Returns not guaranteed"],simp:7});
  const t15=refiOK&&A.mkt&&mk;L.push({id:"c4",label:"COA 4 Accelerated payoff / debt-free",short:"Payoff",type:"pay",
   mission:"Become debt-free as fast as reserves allow: keep a "+Math.max(3,Math.round(efM/2))+"-month cushion, pay high-interest debt first, then put every surplus dollar on mortgage principal.",
   strat:["debtfirst","extra","term15"],plan:{efFirst:true,efMult:0.5,alloc:{debt:1},debtTo:"prepay",allDebt:true},
   steps:["Keep at least "+Math.max(3,Math.round(efM/2))+" months of reserves.","Avalanche: highest APR first; never consolidate unsecured debt into the house in this COA.","Then all surplus to mortgage principal (confirm no prepayment penalty; 12 CFR 1026.43(g)).",t15?"Optional: price a 15-year at today's 15-yr average — only if the higher payment fits.":"A 15-year refi is not modeled (rate comparison not favorable or not available)."],
   risks:[["Money paid into the house is illiquid","Keep the reserve floor; HELOC as a standby line (not a draw)"],["Opportunity cost vs investing (not guaranteed either way)","Educational comparison in Payoff vs Invest"]],
   triggers:["Reserves drop below the floor → pause prepayments","Rate falls "+A.refiDrop+"% → refinance to a shorter term"],adv:["Guaranteed 'return' equal to the note rate","Lower lifetime interest"],dis:["Less liquidity","Slower net-worth growth if investments outperform"],simp:8});
 }else{
  const sc=M.scra(S),ml=M.mla(S);const pcs=M.d(M.v(S,"pcsDate"));const pcsM=pcs?Math.max(1,M.monthsBetween(M.today(),pcs)):24;const cl=M.countyLimit(String(M.v(S,"state")||"").toUpperCase(),A.nextCounty);
  const price=A.nextPrice||X.V||0;const en=M.ent(S,price,cl.v);const ff=M.ff(S,en.down&&price?en.down/price*100:0,"purchase");const rent=X.V?X.V*A.rentYield/100/12:0;
  const b0=M.bah(S),b1=M.v(S,"nextMha")&&M.v(S,"grade")?M.bahAt(String(M.v(S,"nextMha")).toUpperCase(),M.v(S,"grade"),M.v(S,"withDep")!=="no"):{v:null};const bahDelta=b0.v!=null&&b1.v!=null?b1.v-b0.v:0;
  L.push({id:"m1",label:"COA 1 Protect & stabilize (SCRA / MLA first)",short:"Protect",type:"cons",mission:"Use the legal protections first: request the SCRA 6% cap on every pre-service obligation, review any debt above the MLA 36% MAPR line, then fund reserves and retire high-cost debt before taking on anything new.",
   strat:["m_scra","m_mapr","reserves","m_liquidity"],plan:{scra:true,efFirst:true,alloc:{debt:1},debtTo:"reserve"},
   steps:[sc.items.length?`Send each creditor a written SCRA request with orders (50 U.S.C. § 3937): ${sc.items.map(i=>i.name).join(", ")} — est. ${M.m(sc.total)}/yr.`:"No pre-service obligation above 6% found"+(sc.unknown.length?" — ⚑ "+sc.unknown.length+" debt(s) need the date taken out":"")+".",ml.flags.length?`Review ${ml.flags.length} debt(s) above 36% MAPR with legal assistance (MLA, 10 U.S.C. § 987).`:"No debt above the MLA 36% MAPR line.","Redirect SCRA savings to the emergency fund until "+efM+" months.","Pay remaining high-APR debt highest first."],
   risks:[["Creditor may delay or dispute the SCRA request","Send by certified mail with orders; legal assistance office"],["Benefits end after service (mortgage cap ends one year after)","Plan the payment step-up before ETS"]],triggers:["ETS within 12 months → plan the post-service payment","New orders → re-check lease termination (§ 3955)"],adv:["Uses rights the member already has","No new loan"],dis:["Slower equity growth"],simp:9});
  L.push({id:"m2",label:"COA 2 PCS rental ladder (VA)",short:"Ladder",type:"grow",mission:`At PCS (${pcs?M.iso(pcs):"⚑ date not set — assumes month "+pcsM}), keep this home as a rental and buy the next home with remaining VA entitlement${en.full?" (full entitlement)":" ("+M.m(en.remaining)+" remaining → "+M.m(en.maxNoDown)+" with $0 down)"}.`,
   strat:["m_ladder","m_bah","m_ff","keeprent"],plan:{scra:true,efFirst:true,ladder:{m:pcsM,price,down:en.down||0,cc:price*0.02,ffAmt:ff.pct?(price-(en.down||0))*ff.pct/100:0,rate:A.rateUsed||X.rate||0,rentCur:rent,bahDelta},alloc:{reserve:0.5,debt:0.5}},
   steps:["Before PCS: 6+ months PITI reserves for both homes; property manager lined up.","Price the next home ≈ "+M.m(price)+" (assumption) — county limit "+M.m(cl.v)+" ("+cl.src+").",en.full?"Full entitlement — no VA limit; lender limits apply.":"Down payment from entitlement math: "+M.m(en.down)+" (25% × price − remaining entitlement).","VA funding fee: "+(ff.exempt?"exempt ("+ff.why+")":M.pc(ff.pct,2)+" ("+ff.why+")")+".","Rent this home at market (assumes "+M.m(rent)+"/mo ⚑ verify with comps)."],
   risks:[["Two mortgages; vacancy while deployed","Reserves for both; property manager"],["Entitlement tied up until the first loan is paid off or assumed by a veteran substitute","Track entitlement on the COE"],["Occupancy: must intend to occupy the new home within a reasonable time (38 U.S.C. § 3704(c))","Spouse occupancy can satisfy it during deployment ⚑ verify"]],
   triggers:["Rent comps below PITI by more than reserves can carry → sell instead","Orders change → re-run"],adv:["Builds a rental portfolio with low down payments","BAH covers the new housing"],dis:["Landlord duties from afar","More debt"],simp:4});
  L.push({id:"m3",label:"COA 3 Accelerated debt-free before ETS",short:"Debt-free",type:"pay",mission:"Be free of consumer debt (and as much mortgage as possible) by ETS "+(M.v(S,"etsDate")||"⚑")+": SCRA savings and surplus go to debt highest-APR first, then principal.",
   strat:["m_scra","debtfirst","extra","m_transition"],plan:{scra:true,efFirst:true,efMult:0.5,alloc:{debt:1},debtTo:"prepay",allDebt:true},
   steps:["Request the SCRA cap on pre-service debts.","Keep a reserve floor; avalanche all debts.","Then all surplus to principal (no prepayment penalty on VA loans ⚑ verify the note).","Plan post-ETS income (retirement / VA compensation) and how lenders count it."],risks:[["Less liquidity at transition","Keep the floor; build reserves the last 6 months before ETS"]],triggers:["ETS date changes","Deployment pay ends → rebase the budget"],adv:["Lowest payments entering civilian life"],dis:["Less cash on hand"],simp:8});
  const irrrlOK=X.loanType==="va"&&X.delta!=null&&X.delta>=0.5&&A.rateUsed;const sea=M.d(M.v(S,"origDate"));const seasoned=sea?M.monthsBetween(sea,M.today())>=7:null;
  L.push({id:"m4",label:"COA 4 Hybrid — protect, then build",short:"Hybrid",type:"bal",mission:"SCRA savings to reserves, split surplus three ways (reserves, debt, principal)"+(irrrlOK&&seasoned?", and an IRRRL at about "+M.r3(A.rateUsed)+" if the net-tangible-benefit test passes":"")+".",
   strat:["m_scra","m_irrrl","reserves","extra"],plan:Object.assign({scra:true,efFirst:true,alloc:{reserve:0.34,debt:0.33,prepay:0.33}},irrrlOK&&seasoned?{refi:{rate:A.rateUsed,term:30,finance:true,kind:"VA IRRRL",ffPct:M.ff(S,0,"irrrl").pct||0}}:{}),
   steps:["SCRA request on pre-service debts.",irrrlOK?(seasoned?"Price an IRRRL: rate drop ≥ 0.5%, costs recouped ≤ 36 months (38 U.S.C. § 3709).":"⚑ IRRRL seasoning not met / origination date missing."):"IRRRL not modeled (not a VA loan or rate drop < 0.5%).","Split surplus 34/33/33.","Re-check at PCS: ladder or sell."],risks:[["Middle path — gains less than the ladder or payoff COA","Revisit at each PCS"]],triggers:["Rate trigger for IRRRL","Orders"],adv:["Balanced risk","Keeps options open at PCS"],dis:["Less focused"],simp:7});
 }
 /* run projections and score */
 L.forEach(c=>{c.sim=M.sim(S,X,A,c.plan,360);c.y5=c.sim.Y[4]||null;c.y10=c.sim.Y[9]||null;c.y1=c.sim.Y[0]||null});
 return M.rank(L,X,A,G,M.W(),set)};
M.rank=(L,X,A,G,W,set)=>{const cl=v=>Math.max(0,Math.min(10,v));const mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
 /* relative scoring: a difference is scored against the size of the numbers, so a 3% gap in 10-yr net worth is ~0.75 pt, not 7 */
 const nz=(arr,v,floor,k)=>{const m=mean(arr),ref=Math.max(floor,Math.abs(m));return cl(6.5+k*(v-m)/ref)};
 const cfs=L.map(c=>c.y1?c.y1.cf:0),nws=L.map(c=>c.y10?c.y10.nw:0);const now=new Date().getFullYear();
 L.forEach((c,i)=>{const s={};s.cf=nz(cfs,cfs[i],500,4)-(cfs[i]<0?2:0);s.cf=cl(s.cf);s.nw=nz(nws,nws[i],50000,25);
  const rs=c.sim.efT>0?Math.max(0,Math.min(1,c.sim.minLiq/c.sim.efT)):c.sim.minLiq>0?1:0;s.risk=Math.max(0,Math.min(10,10*(0.6*rs+0.4*Math.max(0,Math.min(1,(0.95-c.sim.maxCltv)/0.45)))-c.sim.newLoans*0.75));if(c.sim.short>0)s.risk=0;
  s.simp=Math.max(0,Math.min(10,c.simp-0));let g=5;const why=[];
  const yr=m=>m==null?null:now+m/12;
  if(G.payoffBy){const py=yr(c.sim.payoff);if(py!=null&&py<=+G.payoffBy){g+=3;why.push("mortgage paid off by "+G.payoffBy)}else{g-=1.5;why.push("mortgage not paid off by "+G.payoffBy)}}
  if(G.retireBy){const dy=yr(c.sim.debtFree);if(dy!=null&&dy<=+G.retireBy){g+=2;why.push("debt-free before "+G.retireBy)}else g-=1}
  if(G.buyRental){if(c.plan.rental||c.plan.ladder){g+=3;why.push("adds a rental (goal)")}else g-=1.5}
  if(G.collegeYear&&+G.collegeAmt){const k=Math.max(1,Math.min(30,+G.collegeYear-now));const y=c.sim.Y[k-1];if(y&&y.liquid+y.inv>=+G.collegeAmt){g+=1.5;why.push("college fund reachable")}else{g-=2;why.push("college goal short")}}
  if(+G.liquidity){const y2=c.sim.Y[1],cash=y2?y2.liquid:0;if(cash>=+G.liquidity){g+=2;why.push("cash reaches the liquidity need by year 2")}else{g-=3;why.push("cash below the liquidity need at year 2")}}
  const rk=G.risk||"med";if(rk==="low"){g+=c.type==="cons"?2.5:c.type==="grow"?-2.5:0}else if(rk==="high"){g+=c.type==="grow"?2.5:c.type==="cons"?-1.5:0}else{g+=c.type==="bal"?1:0}
  s.goal=Math.max(0,Math.min(10,g));c.goalWhy=why;c.s=s;const wt=W.cf+W.nw+W.risk+W.simp+W.goal||1;c.total=(s.cf*W.cf+s.nw*W.nw+s.risk*W.risk+s.simp*W.simp+s.goal*W.goal)/wt});
 const order=[...L].sort((a,b)=>b.total-a.total);order.forEach((c,i)=>c.rank=i+1);const best=order[0];
 const top=Object.entries(best.s).map(([k,v])=>[k,v*(W[k]||0)]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>({cf:"monthly cash flow",nw:"10-year net worth",risk:"risk / liquidity",simp:"simplicity",goal:"fit with the client's goals"}[x[0]]));
 const reason=`${best.label} ranks first (weighted score ${best.total.toFixed(1)} / 10), driven mostly by ${top.join(" and ")}${best.goalWhy.length?"; goals: "+best.goalWhy.join(", "):""}. Runner-up: ${order[1].label} (${order[1].total.toFixed(1)}).`;
 return{set,list:L,order,best,reason}};
})(window.MW);
