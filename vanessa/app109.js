/* app109: Loan Advisor — more program tools (extends app107 helpers LX / LX_SRC / lxSources / lxPH; same ADV_T tab contract).
   Tabs: VA Entitlement & Second VA Loan, VA Residual Income, Student-Loan Payment Rules (FHA / Fannie / Freddie / VA / USDA side by side),
   California Escrow Estimator (Prop 13, supplemental bill, Mello-Roos, cushion), Seller Credit: buydown vs price cut, CalHFA / DPA checklist,
   Occupancy Classifier, Construction-to-Perm & Interest-Only payment views.
   Not added because it already exists: a non-QM program finder (Niche & Non-QM Studio › Program matcher, #nonqm) — the advisor links to it.
   Every rule carries its source and a status; unverified figures are ⚑ editable placeholders. Verify against the current guide/AE.
   Rates illustrative, not a quote. No compensation is shown or used. Tax/legal items are educational — consult a CPA/attorney. */
Object.assign(LX_SRC,{
 vaEntV:["VA entitlement: basic entitlement $36,000 (loans ≤ $144,000); with full entitlement there is no VA loan limit and VA guarantees up to 25% of loans over $144,000; with entitlement in use, remaining entitlement = 25% of the county (FHFA one-unit conforming) limit − entitlement already used, and lenders typically want guaranty + down payment ≥ 25% of the loan (VA example: $900,000 limit, $50,000 used → $175,000 remaining)","VA.gov 'VA home loan limits' / entitlement page (fetched 2026-12-20); 38 U.S.C. §3703 (Blue Water Navy Act of 2019 removed limits for full entitlement from 1/1/2020)","v"],
 vaRestore:["Entitlement is restored when the prior VA loan is paid in full and the property sold, or when a qualified veteran assumer substitutes entitlement; a one-time restoration is possible if paid off but the home kept","38 U.S.C. §3702(b); VA.gov entitlement page — confirm the COE","p"],
 vaOcc:["VA loans require the veteran to certify intent to occupy the home as their home within a reasonable time (generally treated as 60 days); a second VA loan while keeping the first needs a new primary residence","38 U.S.C. §3704(c); VA Pamphlet 26-7 Ch. 3 — figures from lender summaries; confirm","p"],
 stuFHA:["FHA student loans: use the payment on the credit report or the actual documented payment when above $0; if the payment is $0, use 0.5% of the outstanding balance (deferred loans included)","HUD Mortgagee Letter 2021-13; HB 4000.1 II.A.4.b.iv(H) and II.A.5.a.iv(G) (hud.gov, fetched 2026-12-20)","v"],
 stuFNMA:["Fannie Mae student loans: use the credit-report or documented payment; an income-driven payment of $0 may be used when documented; for deferred or forbearance loans use 1% of the outstanding balance or a documented fully amortizing payment","Fannie Mae Selling Guide B3-6-05 (fetched 2026-12-20)","v"],
 stuFRE:["Freddie Mac student loans: reported/documented payment when above $0; otherwise 0.5% of the outstanding balance","Freddie Mac Guide 5401.2 — from lender summaries; the Guide site did not render here","p"],
 stuVA:["VA student loans: exclude if deferred at least 12 months past closing; otherwise compare the reported payment with 5% of the balance ÷ 12 and use the higher unless a lower payment is documented","VA Pamphlet 26-7 Ch. 4 / Circular 26-17-02 — from lender summaries; confirm","p"],
 stuUSDA:["USDA student loans: fixed reported payment when above $0; when $0 or not fixed, 0.5% of the outstanding balance","HB-1-3555 Ch. 11 §11.2 as revised by Procedure Notice 570 (Oct 2022) — from summaries; confirm","p"],
 prop13:["California ad valorem property tax is limited to 1% of full cash value plus voter-approved debt rates; the base value resets to market value on a change of ownership and rises at most 2% a year","Cal. Const. art. XIII A §§1–2 (Prop 13); Legislative Analyst's Office 'Common Claims About Proposition 13' (2016)","v"],
 levy:["Voter-approved debt levies for this tax-rate area","County tax bill / tax-rate-area lookup — editable","p"],
 mello:["Mello-Roos (Community Facilities District) special taxes and special assessments are billed in addition to the 1% rate, on the secured bill","Gov. Code §53311 et seq.; county property-tax bill guides — amount per parcel: editable","v"],
 suppCA:["Supplemental assessment: a change in ownership or completed new construction creates a supplemental bill for the difference between new and prior assessed value, prorated from the first of the month after the event to June 30; events from January 1 to May 31 get two bills, June–December one","Revenue & Taxation Code §75 et seq., §75.41 proration; Board of Equalization supplemental-assessment page; county assessor guides","v"],
 suppOwner:["Supplemental bills are mailed to the owner and are generally NOT paid from the impound/escrow account","County tax collector pages (Santa Cruz, Placer, San Joaquin, Sacramento) — confirm with the servicer","v"],
 caInst:["California secured tax: 1st installment due Nov 1, delinquent after Dec 10; 2nd due Feb 1, delinquent after Apr 10","County tax-collector calendars (Placer, Marin, Shasta, Sacramento); R&T Code §§2605–2618","v"],
 escrowAgg:["Escrow cushion may not exceed 1/6 of the estimated annual escrow disbursements; the initial deposit is set by an aggregate analysis so the low point equals the cushion","Regulation X, 12 CFR 1024.17(c)","v"],
 tempBD:["Fannie Mae temporary buydowns: fixed-rate and certain ARMs, principal residence or second home only (not investment or cash-out); rate reduction ≤ 3% and increases ≤ 1% a year; borrower is qualified at the note rate; interested-party buydown funds count toward IPC limits","Fannie Mae Selling Guide B2-1.4-04 (fetched 2026-12-20)","v"],
 tempBDgov:["FHA / VA / USDA temporary buydown qualifying rules","HUD 4000.1, VA Pamphlet 26-7, HB-1-3555 — confirm with the AE","p"],
 ptsRate:["Rate reduction bought per discount point","Lender rate sheet — editable","p"],
 calhfa:["CalHFA program terms (MyHome up to 3.5% of the lesser of price or appraised value with CalHFA FHA, 3% with conventional; first-time buyer; owner-occupied; homebuyer education; county income and sales-price limits; credit minimum)","calhfa.ca.gov could not be reached from this build environment on 2026-12-20 — figures from secondary summaries; set every ⚑ item from the current CalHFA program handbook / bulletin","p"],
 dfa:["Dream For All shared-appreciation loan: 2026 application round reported closed (March 16, 2026); future rounds depend on state funding","CalHFA press releases as indexed 2026 — not reachable from here; verify on calhfa.ca.gov","p"],
 occF:["Fannie Mae occupancy: principal residence = occupied within 60 days of closing and for at least one year; second home = one unit, suitable year-round, occupied some part of the year, exclusive borrower control, not a rental, timeshare or under a management firm's occupancy control (rental income can't qualify); investment = anything else","Fannie Mae Selling Guide B2-1.1-01 (fetched 2026-12-20)","v"],
 occFHA:["FHA: bona fide occupancy as principal residence within 60 days of signing the security instrument and for at least one year; FHA generally insures one principal residence per borrower (limited exceptions)","HUD Handbook 4155.1 4.B (hud.gov) carried into HB 4000.1 II.A.1.b — exceptions: confirm","v"],
 occUSDA:["USDA Guaranteed: primary residence only","HB-1-3555 — confirm","p"],
 occFraud:["Misstating occupancy to a lender can be a federal crime (false statements to influence a lender)","18 U.S.C. §1014 (DOJ Criminal Resource Manual 814) — educational, consult an attorney","v"],
 qmIO:["Interest-only, negative-amortization and balloon features (and terms over 30 years) keep a loan from being a Qualified Mortgage; ability-to-repay still applies and is measured on the fully amortizing payment","12 CFR 1026.43(c),(e)(2) (CFPB ATR/QM rule, 2013 final rule and compliance guide)","v"],
 ctp:["Construction-to-permanent terms (loan-to-cost, construction rate, draw schedule, interest reserve, one- vs two-time close, modification fee)","Lender construction program matrix — editable","p"]
});

/* ===== VA Entitlement & second VA loan ===== */
const LX_ST=[["CA","California"],["AZ","Arizona"],["NV","Nevada"],["FL","Florida"],["IL","Illinois"]];
ADV.vaent=s=>{const st=s.st||"CA",co=s.county||"";const L=typeof vgLimit==="function"?vgLimit(st,co):null;const ov=LX.n(s.limOv,NaN);
 const limit=isFinite(ov)&&ov>0?ov:(L?L.limit:NaN);const keep=!!s.keepFirst;const fl=LX.p(s.firstLoan);
 const usedIn=LX.n(s.used,NaN);const usedEst=typeof vgTier==="function"?vgTier(fl).g:fl*0.25;const used0=isFinite(usedIn)&&s.used!==""?Math.max(0,usedIn):usedEst;
 const used=keep?used0:0;const loan=LX.p(s.loan);
 const V=typeof vgCalc==="function"&&isFinite(limit)?vgCalc(limit,used,loan):null;
 const rem=V?(V.full?null:V.remaining):NaN;const maxZero=V?(V.full?Infinity:V.maxZero):NaN;
 const curve=[];if(V&&!V.full){const top=Math.max(loan*1.3,maxZero*1.6,200000);for(let i=0;i<=24;i++){const l=top*i/24;const c=vgCalc(limit,used,l);curve.push({l,d:c.down})}}
 return{limit,src:isFinite(ov)&&ov>0?"entered":(L?"county table":"none"),used,used0,usedEst,keep,V,rem,maxZero,curve,loan}};
ADV_T.push({id:"vaent",g:"Programs & Qualifying",n:"VA Entitlement & Second VA Loan",kw:"va entitlement remaining bonus entitlement second va loan keep first home county limit reduced entitlement max zero down guaranty",d:()=>({st:"CA",county:"San Diego",limOv:"",keepFirst:true,firstLoan:400000,used:"",loan:750000,price:750000}),
 f:s=>{const cs=typeof clCounties==="function"?clCounties(s.st||"CA").slice().sort():[];return`<div class="adv-form"><div class="adv-sec">Where the new home is</div>${advF("st","State",s.st,{sel:LX_ST})}${cs.length?advF("county","County",s.county,{sel:cs.map(c=>[c,c])}):advF("county","County",s.county)}${advF("limOv","County one-unit limit override $",s.limOv,{ph:"blank = county table"})}
 <div class="adv-sec">First VA loan</div>${advF("keepFirst","Keeping the first home (VA loan stays open)",s.keepFirst,{chk:true})}${advF("firstLoan","First VA loan original amount",s.firstLoan)}${advF("used","Entitlement charged (from the COE)",s.used,{ph:"blank = estimate from the loan"})}
 <div class="adv-sec">New purchase</div>${advF("price","Purchase price",s.price)}${advF("loan","New VA loan amount",s.loan)}</div>`},
 o:s=>{const R=ADV.vaent(s);const V=R.V;if(!V)return`<div class="adv-warn">Enter the county one-unit loan limit (no county table match).</div>${lxSources(["vaEntV"])}`;
  const full=V.full;return`<div class="lx-tl"><div class="${full?"ok":""}"><span>Entitlement</span><b>${full?"Full — no VA loan limit":"Reduced (in use)"}</b><span>${full?"prior loan paid off & sold, or none":"charged "+LX.m(R.used)+(s.used===""?" (estimated)":"")}</span></div>
  <div><span>County one-unit limit</span><b>${LX.m(R.limit)}</b><span>${esc(R.src)} · ${esc(s.county||"")}, ${esc(s.st||"")}</span></div>
  <div class="${full||R.rem>0?"ok":"no"}"><span>Remaining entitlement</span><b>${full?"full":LX.m(R.rem)}</b><span>${full?"25% guaranty on loans over $144,000":"25% × limit − used"}</span></div>
  <div class="${V.down>0?"no":"ok"}"><span>Down payment needed (lender 25% rule)</span><b>${LX.m(V.down)}</b><span>for a ${LX.m(R.loan)} loan</span></div></div>
  <div class="adv-kpis">${advK(full?"no limit":LX.m(R.maxZero),"max $0-down loan","navy")}${advK(LX.m(V.guaranty),"VA guaranty on this loan")}${advK(LX.pc(V.pct,1),"guaranty % of loan")}${advK(LX.m(V.bonus),"bonus entitlement (25% × limit − $36,000)")}${advK(full?"—":LX.m(V.leftAfter),"entitlement left after this loan")}</div>
  ${axHBars([{l:"25% of the county limit",v:0.25*R.limit,c:AX.C[0]},{l:"Charged to the first loan",v:full?0:R.used,c:AX.C[3]},{l:"Remaining for the new loan",v:full?0.25*R.limit:R.rem,c:AX.C[2]},{l:"Guaranty this loan needs (25%)",v:0.25*R.loan,c:"var(--adv-gold)"}],{fmt:v=>LX.m(v)})}
  ${R.curve.length?`<h4 style="margin:10px 0 4px">Down payment needed by loan amount</h4>${axChart({labels:R.curve.map(p=>"$"+Math.round(p.l/1000)+"k"),series:[{name:"Down payment needed",vals:R.curve.map(p=>p.d),color:AX.C[1],area:true,op:0.1}],aria:"Down payment needed by loan amount with reduced entitlement"})}<p class="sm">Down payment = 25% of the loan − remaining entitlement (when positive). Above ${LX.m(R.maxZero)} the veteran brings 25% of the excess.</p>`:""}
  <p class="sm">${R.keep?"Keeping the first home means its entitlement stays charged; the new home must become the veteran's primary residence.":"Selling and paying off the first VA loan restores the entitlement (full entitlement → no county limit)."} The funding fee on a subsequent use with under 5% down is 3.3%. The COE is the source of truth for entitlement charged.</p>
  ${lxSources(["vaEntV","vaRestore","vaOcc","vaFF"])}`},
 b:()=>axAfter("vaent"),txt:s=>{const R=ADV.vaent(s);const V=R.V;if(!V)return"VA entitlement — enter the county limit.";return`VA entitlement — ${s.county}, ${s.st} (limit ${LX.m(R.limit)})\n${V.full?"Full entitlement: no VA loan limit":"Remaining entitlement "+LX.m(R.rem)+" · max $0-down loan "+LX.m(R.maxZero)}\nNew loan ${LX.m(R.loan)}: guaranty ${LX.m(V.guaranty)}, down payment needed ${LX.m(V.down)}\nEstimate — the Certificate of Eligibility governs.`}});

/* ===== VA residual income (standalone) ===== */
ADV.vares=s=>{const st=s.state||"CA";const reg=(typeof VA!=="undefined"&&VA.regionOf&&VA.regionOf[st])||"West";const fam=Math.max(1,Math.round(LX.p(s.fam,1)));const loan=LX.p(s.loan);
 const T=typeof VA!=="undefined"?(loan>=80000?VA.residual:VA.residualUnder80k):null;const row=T?(T[reg]||T.West):[0,0,0,0,0];const extra=Math.min(2,Math.max(0,fam-5));
 const req=fam<=5?row[fam-1]:row[4]+extra*80;const gross=LX.p(s.gross);const fica=s.fica===""?gross*((typeof VA!=="undefined"&&VA.ficaRate)||0.0765):LX.p(s.fica);
 const housing=LX.p(s.pi)+LX.p(s.tax)+LX.p(s.ins)+LX.p(s.hoa);const maint=LX.p(s.sqft)*((typeof VA!=="undefined"&&VA.maintPerSqft)||0.14);
 const taxes=LX.p(s.fed)+LX.p(s.stt)+fica;const debts=LX.p(s.debts),child=LX.p(s.child),job=LX.p(s.job);
 const resid=gross-taxes-housing-maint-debts-child-job;const dti=gross>0?(housing+debts+child)/gross*100:NaN;const need=dti>41?req*1.2:req;
 return{reg,fam,req,need,resid,dti,gross,fica,taxes,housing,maint,debts,child,job,ok:resid>=need,T,loan,pct:need>0?resid/need*100:NaN}};
ADV_T.push({id:"vares",g:"Programs & Qualifying",n:"VA Residual Income",kw:"va residual income chart region family size 41 dti 120 percent maintenance utilities square foot",d:()=>({state:"CA",fam:4,loan:600000,gross:12000,fed:1300,stt:550,fica:"",pi:3900,tax:625,ins:150,hoa:0,sqft:1800,debts:600,child:0,job:0}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Household</div>${advF("state","State (region)",s.state,{sel:Object.keys((typeof VA!=="undefined"&&VA.regionOf)||{CA:1}).sort().map(k=>[k,k])})}${advF("fam","Family size (everyone in the household)",s.fam)}${advF("loan","Loan amount",s.loan)}${advF("gross","Gross monthly income",s.gross)}
 <div class="adv-sec">Taxes (monthly)</div>${advF("fed","Federal income tax",s.fed)}${advF("stt","State income tax",s.stt)}${advF("fica","Social Security & Medicare",s.fica,{ph:"blank = 7.65% of gross"})}
 <div class="adv-sec">Housing & debts (monthly)</div>${advF("pi","Principal & interest",s.pi)}${advF("tax","Property tax",s.tax)}${advF("ins","Homeowners insurance",s.ins)}${advF("hoa","HOA",s.hoa)}${advF("sqft","Living area (sq ft)",s.sqft)}${advF("debts","Other monthly debts",s.debts)}${advF("child","Child care",s.child)}${advF("job","Job-related expenses",s.job)}</div>`,
 o:s=>{const R=ADV.vares(s);const regs=["Northeast","Midwest","South","West"];
  return`<div class="lx-tl"><div class="${R.ok?"ok":"no"}"><span>Residual income</span><b>${LX.pill(R.ok,"MEETS","SHORT")} ${LX.m(R.resid)}</b><span>needs ${LX.m(R.need)}${R.dti>41?" (120% because DTI > 41%)":""}</span></div><div class="${R.dti>41?"no":"ok"}"><span>DTI</span><b>${LX.pc(R.dti,1)}</b><span>41% guideline</span></div><div><span>Table</span><b>${esc(R.reg)} · ${R.fam} ${R.fam===1?"person":"people"}</b><span>loan ${R.loan>=80000?"≥":"<"} $80,000</span></div></div>
  ${axWaterfall([{l:"Gross income",v:R.gross},{l:"Income taxes + FICA",v:-R.taxes},{l:"PITI + HOA",v:-R.housing},{l:"Maintenance & utilities",v:-R.maint},{l:"Debts",v:-R.debts},{l:"Child care & job costs",v:-(R.child+R.job)},{l:"Residual income",t:true}],{fmt:v=>LX.m(v),aria:"VA residual income steps"})}
  ${axHBars([{l:"Residual income",v:R.resid,c:R.ok?"var(--good)":"var(--bad)"},{l:"VA table minimum",v:R.req,c:AX.C[0]},...(R.dti>41?[{l:"120% (DTI over 41%)",v:R.need,c:"var(--adv-gold)"}]:[])],{fmt:v=>LX.m(v)})}
  ${R.T?`<table class="sm" style="width:100%;margin-top:8px"><thead><tr><th>Region (loan ${R.loan>=80000?"≥":"<"} $80k)</th>${[1,2,3,4,5].map(n=>`<th>${n}</th>`).join("")}</tr></thead><tbody>${regs.map(g=>`<tr${g===R.reg?' style="font-weight:700"':""}><td>${g}</td>${R.T[g].map((v,i)=>`<td${g===R.reg&&i===Math.min(5,R.fam)-1?' style="outline:2px solid var(--adv-gold)"':""}>${LX.m(v)}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="sm mut">Over 5 people: add $80 per additional member (through 7).</p>`:""}
  <p class="sm">Maintenance & utilities = ${LX.m(R.maint)} (sq ft × $0.14). Social Security & Medicare ${s.fica===""?"estimated at 7.65% of gross":"as entered"}. Residual income is one test; credit and the full VA analysis still apply.</p>
  ${lxSources(["resVA","dtiVA"])}`},
 b:()=>axAfter("vares"),txt:s=>{const R=ADV.vares(s);return`VA residual income — ${R.reg}, family of ${R.fam}\nResidual ${LX.m(R.resid)} vs required ${LX.m(R.need)}: ${R.ok?"meets":"short"}\nDTI ${LX.pc(R.dti,1)}\nEstimate — VA Pamphlet 26-7 Ch. 4 governs.`}});

/* ===== Student-loan payment rules side by side ===== */
ADV.studrules=s=>{const bal=LX.p(s.bal),rep=LX.p(s.rep),doc=LX.p(s.doc),st=s.status||"repay",dm=LX.p(s.deferMo);
 const amort=ADV.pmt(bal,LX.n(s.rate),Math.max(1,Math.round(LX.p(s.term,10)*12)));const def=st==="deferred"||st==="forb";const idr=st==="idr";
 const fre=LX.p(s.freF,0.5),vaF=LX.p(s.vaF,5),vaD=LX.p(s.vaDef,12),us=LX.p(s.usdaF,0.5);
 const O=[];
 {const p=doc>0?doc:rep>0?rep:bal*0.005;O.push({k:"FHA",p,why:doc>0?"documented payment":rep>0?"credit-report payment":"0.5% of balance (payment is $0 or deferred)",src:"stuFHA"})}
 {let p,why;if(def){const one=bal*0.01;p=Math.min(one,amort);why=`deferred/forbearance: 1% (${LX.m(one)}) or fully amortizing (${LX.m(amort)}) — lower shown`}else if(idr){p=doc;why=doc>0?"documented IDR payment":"documented $0 IDR payment may be used"}else{p=doc>0?doc:rep>0?rep:Math.min(bal*0.01,amort);why=doc>0?"documented payment":rep>0?"credit-report payment":"no payment reported: 1% or amortizing"}O.push({k:"Fannie Mae",p,why,src:"stuFNMA"})}
 {const p=doc>0?doc:rep>0?rep:bal*fre/100;O.push({k:"Freddie Mac",p,why:doc>0||rep>0?"reported/documented payment":`${fre}% of balance (⚑)`,src:"stuFRE"})}
 {let p,why;if(def&&dm>=vaD){p=0;why=`deferred ${dm} mo past closing (≥ ${vaD}) — excluded`}else{const th=bal*vaF/100/12;if(s.vaDoc&&(doc||rep)){p=doc||rep;why="lower payment documented"}else{p=Math.max(rep,doc,th);why=`higher of reported and ${vaF}% × balance ÷ 12 (${LX.m(th)})`}}O.push({k:"VA",p,why,src:"stuVA"})}
 {const p=rep>0&&!def?rep:bal*us/100;O.push({k:"USDA",p,why:rep>0&&!def?"fixed reported payment":`${us}% of balance (⚑)`,src:"stuUSDA"})}
 const inc=LX.p(s.income),oth=LX.p(s.other);O.forEach(o=>o.dti=inc>0?(oth+o.p)/inc*100:NaN);const lo=O.reduce((b,o,i)=>o.p<O[b].p?i:b,0);
 return{O,amort,lo,inc}};
ADV_T.push({id:"studrules",g:"Programs & Qualifying",n:"Student-Loan Payment Rules",kw:"student loan payment dti fha fannie freddie va usda 0.5% 1% deferred idr income driven 5% side by side",d:()=>({bal:60000,rep:0,doc:"",status:"idr",deferMo:"",rate:6.5,term:10,income:9000,other:3200,freF:0.5,vaF:5,vaDef:12,usdaF:0.5,vaDoc:false}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Student loans (total)</div>${advF("bal","Outstanding balance",s.bal)}${advF("rep","Payment on the credit report",s.rep)}${advF("doc","Documented payment (statement)",s.doc,{ph:"blank = none"})}${advF("status","Status",s.status,{sel:[["repay","Repaying (standard)"],["idr","Income-driven (IDR)"],["deferred","Deferred"],["forb","Forbearance"]]})}${advF("deferMo","Months deferment continues after closing",s.deferMo)}${advF("rate","Rate % (for the amortizing payment)",s.rate)}${advF("term","Remaining term (yrs)",s.term)}
 <div class="adv-sec">For the DTI impact</div>${advF("income","Gross monthly income",s.income)}${advF("other","Housing + other monthly debts",s.other)}
 <div class="adv-sec">Unverified factors</div>${lxPH("freF","Freddie Mac % of balance",s.freF)}${lxPH("vaF","VA threshold % of balance per year",s.vaF)}${lxPH("vaDef","VA deferment exclusion (months)",s.vaDef)}${lxPH("usdaF","USDA % of balance",s.usdaF)}${advF("vaDoc","VA: lower payment documented by the servicer",s.vaDoc,{chk:true})}</div>`,
 o:s=>{const R=ADV.studrules(s);
  return`${axHBars(R.O.map((o,i)=>({l:o.k,v:o.p,c:i===R.lo?"var(--good)":AX.C[i%4]})),{fmt:v=>LX.m(v)+"/mo"})}
  ${axCols(R.O.map(o=>({h:o.k,rows:[["Payment counted",LX.m(o.p)],["Why",o.why],["DTI with it",LX.pc(o.dti,1)],["Rule status",LX_SRC[o.src][2]==="v"?"checked 2026-12-20":"⚑ placeholder"]]})),R.lo)}
  <p class="sm">Fully amortizing payment at the entered rate/term: ${LX.m(R.amort)}/mo. "Lowest" is the smallest payment counted under each agency's rule for these facts — the program still has to fit the whole file. AUS findings and the current guide govern.</p>
  ${lxSources(["stuFHA","stuFNMA","stuFRE","stuVA","stuUSDA"])}`},
 b:()=>axAfter("studrules"),txt:s=>{const R=ADV.studrules(s);return`Student-loan payment by program (balance ${LX.m(LX.p(s.bal))})\n`+R.O.map(o=>`${o.k}: ${LX.m(o.p)}/mo — ${o.why}`).join("\n")+"\nVerify against the current guide/AE."}});

/* ===== California escrow estimator ===== */
ADV.escrowca=s=>{const price=LX.p(s.price),base=1,lev=LX.p(s.levy),rate=base+lev;const adv=price*rate/100;const mr=LX.p(s.mello),sa=LX.p(s.assess);const taxYr=adv+mr+sa;
 const hoi=LX.p(s.hoi),flood=LX.p(s.flood);const annual=taxYr+hoi+flood;const monthly=annual/12;const cushMax=annual/6;
 const cd=LX.d(s.close)||new Date();const prior=LX.p(s.priorAV);const diff=Math.max(0,price-prior);
 /* supplemental: proration from the 1st of the month after the change to June 30 */
 const m0=cd.getMonth();/* 0=Jan */const fyEndYear=m0>=6?cd.getFullYear()+1:cd.getFullYear();const startM=new Date(cd.getFullYear(),m0+1,1);
 const monthsLeft=(fyEndYear-startM.getFullYear())*12+(5-startM.getMonth())+1;const bills=[];
 if(monthsLeft>0&&monthsLeft<=12)bills.push({fy:`FY ${fyEndYear-1}/${String(fyEndYear).slice(2)}`,f:monthsLeft/12,amt:diff*rate/100*monthsLeft/12});
 if(m0<=5)bills.push({fy:`FY ${fyEndYear}/${String(fyEndYear+1).slice(2)}`,f:1,amt:diff*rate/100});
 /* escrow account simulation for the first 12 payments (aggregate method, simplified) */
 const fp=LX.d(s.firstPay)||LX.addM(new Date(cd.getFullYear(),cd.getMonth(),1),2);const cush=Math.min(cushMax,LX.p(s.cushMo,2)*monthly);
 const mons=[];for(let i=0;i<12;i++){const d=LX.addM(fp,i);mons.push(d)}
 const disb=d=>{let x=0;const mo=d.getMonth();if(mo===11)x+=taxYr/2;if(mo===3)x+=taxYr/2;return x};
 /* insurance renews 12 months after closing (first year paid at closing) */
 const renew=LX.addM(cd,12);let bal=0,low=0;const path=[];for(const d of mons){bal+=monthly;let out=disb(d);if(d.getFullYear()===renew.getFullYear()&&d.getMonth()===renew.getMonth())out+=hoi+flood;bal-=out;path.push(bal);low=Math.min(low,bal)}
 const initDep=Math.max(0,cush-low);
 return{rate,adv,taxYr,annual,monthly,cushMax,cush,bills,diff,initDep,path:path.map(b=>b+initDep),mons,hoi,flood,mr,sa}};
ADV_T.push({id:"escrowca",g:"Programs & Qualifying",n:"California Escrow Estimator",kw:"escrow impound property tax prop 13 supplemental tax bill mello roos special assessment insurance cushion initial deposit california",d:()=>({price:850000,levy:"",mello:0,assess:0,hoi:2400,flood:0,priorAV:420000,close:new Date(Date.now()+30*864e5).toISOString().slice(0,10),firstPay:"",cushMo:2}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Property tax</div>${advF("price","Purchase price (new assessed value)",s.price)}<div class="sm mut" style="flex-basis:100%">Base rate 1% (Prop 13)</div>${lxPH("levy","Voter-approved levies % for this tax-rate area",s.levy,{ph:"from the tax bill, e.g. 0.1–0.3"})}${advF("mello","Mello-Roos / CFD special tax $/yr",s.mello)}${advF("assess","Other special assessments $/yr",s.assess)}
 <div class="adv-sec">Insurance</div>${advF("hoi","Homeowners insurance $/yr",s.hoi)}${advF("flood","Flood insurance $/yr",s.flood)}
 <div class="adv-sec">Dates & supplemental</div>${advF("close","Closing date",s.close,{t:"date"})}${advF("firstPay","First payment date",s.firstPay,{t:"date"})}${advF("priorAV","Seller's current assessed value",s.priorAV)}${advF("cushMo","Cushion (months, max 2)",s.cushMo)}</div>`,
 o:s=>{const R=ADV.escrowca(s);const supT=R.bills.reduce((a,b)=>a+b.amt,0);
  return`${s.levy===""?`<div class="adv-warn">⚑ Enter the voter-approved levy % from the county tax bill — until then the estimate uses the 1% base rate only.</div>`:""}
  <div class="adv-kpis">${advK(LX.m(R.monthly),"monthly escrow","navy")}${advK(LX.m(R.taxYr),"annual property tax ("+LX.pc(R.rate,3)+" + specials)")}${advK(LX.m(R.initDep),"initial escrow deposit at closing (est.)")}${advK(LX.m(R.cushMax),"cushion cap (1/6 of annual)")}${advK(LX.m(supT),"supplemental tax — billed to the owner",supT>0?"bad":"")}</div>
  ${axDonut([{l:"Ad valorem tax",v:R.adv},{l:"Mello-Roos & assessments",v:R.mr+R.sa},{l:"Insurance",v:R.hoi+R.flood}],{center:LX.m(R.annual)+"/yr"})}
  <h4 style="margin:10px 0 4px">Escrow balance, first 12 payments</h4>${axChart({labels:R.mons.map(d=>d.toLocaleDateString(undefined,{month:"short"})),series:[{name:"Escrow balance",vals:R.path,color:AX.C[0],area:true,op:0.1}],hlines:[{v:R.cush,label:"cushion"}],aria:"Projected escrow balance with tax installments in December and April"})}
  <h4 style="margin:10px 0 4px">Supplemental tax bill${R.bills.length===1?"":"s"}</h4>${R.bills.length?`<table class="sm" style="width:100%"><tbody>${R.bills.map(b=>`<tr><td>${esc(b.fy)}</td><td>factor ${b.f.toFixed(2)}</td><td><b>${LX.m(b.amt)}</b></td></tr>`).join("")}</tbody></table>`:"<p class='sm'>None.</p>"}<p class="sm">(${LX.m(R.diff)} increase in assessed value × ${LX.pc(R.rate,3)}). Supplemental bills go to the buyer directly — set the money aside; the lender's impound account usually does not pay them.</p>
  <p class="sm">Installments assumed paid from escrow in December and April. The servicer's aggregate analysis sets the real initial deposit. Estimate only — not tax advice; consult the county or a CPA.</p>
  ${lxSources(["prop13","levy","mello","suppCA","suppOwner","caInst","escrowAgg"])}`},
 b:()=>axAfter("escrowca"),txt:s=>{const R=ADV.escrowca(s);return`California escrow estimate — price ${LX.m(LX.p(s.price))}\nMonthly escrow ${LX.m(R.monthly)} (tax ${LX.m(R.taxYr)}/yr at ${LX.pc(R.rate,3)} + specials)\nInitial deposit ≈ ${LX.m(R.initDep)}\nSupplemental bill(s): ${R.bills.map(b=>b.fy+" "+LX.m(b.amt)).join(", ")||"none"} — billed to the owner.`}});

/* ===== Seller credit: buydown vs price cut ===== */
ADV.sellercr=s=>{const price=LX.p(s.price),dp=Math.min(100,LX.p(s.downPct)),r=LX.n(s.rate),n=Math.max(1,Math.round(LX.p(s.term,30)*12)),cr=LX.p(s.credit),tr=LX.p(s.taxRate),H=Math.max(1,Math.min(30,Math.round(LX.p(s.horizon,7))));
 const loan=price*(1-dp/100),P=x=>ADV.pmt(loan,Math.max(0,x),n),p0=P(r);const ppr=LX.p(s.ppr,0.25);
 const price2=Math.max(0,price-cr),loan2=price2*(1-dp/100),pCut=ADV.pmt(loan2,r,n);
 const pts=loan>0?cr/(loan/100):0;const rPerm=Math.max(0,r-pts*ppr),pPerm=P(rPerm);
 const c21=12*(p0-P(r-2))+12*(p0-P(r-1)),c10=12*(p0-P(r-1));
 const tax=price*tr/1200,tax2=price2*tr/1200;
 const opt=[
  {l:"Price cut",pay:[pCut,pCut,pCut],tax:tax2,left:0,note:`price ${LX.m(price2)}, loan ${LX.m(loan2)}`,rate:r,loan:loan2},
  {l:"Permanent buydown",pay:[pPerm,pPerm,pPerm],tax,left:0,note:`${pts.toFixed(2)} pts → ${LX.pc(rPerm,3)} (⚑ ${ppr}%/pt)`,rate:rPerm,loan},
  {l:"2-1 temporary buydown",pay:[P(r-2),P(r-1),p0],tax,left:Math.max(0,cr-c21),cost:c21,note:`costs ${LX.m(c21)}`,rate:r,loan},
  {l:"1-0 temporary buydown",pay:[P(r-1),p0,p0],tax,left:Math.max(0,cr-c10),cost:c10,note:`costs ${LX.m(c10)}`,rate:r,loan}];
 opt.forEach(o=>{o.short=o.cost!=null&&o.cost>cr;const cum=[0];let t=0;for(let m=1;m<=H*12;m++){const y=Math.min(2,Math.floor((m-1)/12));t+=o.pay[y]+o.tax;cum.push(t-o.left)}o.cum=cum;o.total=cum[cum.length-1];o.bal=ADV.balAt(o.loan,ADV.sched(o.loan,o.rate,n),H*12);o.all=o.total+o.bal});
 const best=opt.reduce((b,o,i)=>o.all<opt[b].all?i:b,0);const occ=s.occ||"pri",ltv=price>0?loan/price*100:0;const lim=ADV.concLimit?ADV.concLimit(s.prog||"conv",occ,ltv):NaN;const limAmt=price*lim/100;
 return{opt,best,c21,c10,p0,lim,limAmt,overLim:cr>limAmt,H,pts,loan}};
ADV_T.push({id:"sellercr",g:"Rate & Lock",n:"Seller Credit: Buydown vs Price Cut",kw:"seller credit concession price reduction vs buydown 2-1 1-0 permanent points same dollars side by side",d:()=>({price:700000,downPct:10,rate:lxR30(),term:30,credit:14000,ppr:"",taxRate:1.1,horizon:7,prog:"conv",occ:"pri"}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Purchase</div>${advF("price","Price",s.price)}${advF("downPct","Down payment %",s.downPct)}${advF("rate","Note rate % (illustrative)",s.rate)}${advF("term","Term (yrs)",s.term)}${advF("taxRate","Property tax rate %",s.taxRate)}${advF("prog","Program",s.prog,{sel:[["conv","Conventional"],["fha","FHA"],["va","VA"],["usda","USDA"]]})}${advF("occ","Occupancy",s.occ,{sel:[["pri","Principal residence"],["sec","Second home"],["inv","Investment"]]})}
 <div class="adv-sec">The seller's dollars</div>${advF("credit","Seller credit $",s.credit)}${lxPH("ppr","Rate reduction per point (%)",s.ppr,{ph:"rate sheet, e.g. 0.25"})}${axR("horizon","Compare over (yrs)",s.horizon,1,30,1)}</div>`,
 o:s=>{const R=ADV.sellercr(s);const inv=(s.occ||"pri")==="inv";
  return`${R.overLim?`<div class="adv-warn">The credit (${LX.m(LX.p(s.credit))}) is over the ${R.lim}% interested-party limit (${LX.m(R.limAmt)}) for this program/LTV — the excess would be treated as a price reduction.</div>`:""}${inv?`<div class="adv-warn">Fannie Mae does not allow temporary buydowns on investment properties.</div>`:""}
  ${axCols(R.opt.map(o=>({h:o.l,rows:[["Year 1 payment (P&I)",LX.m(o.pay[0])],["Year 2",LX.m(o.pay[1])],["Year 3+",LX.m(o.pay[2])],["Detail",o.note+(o.short?" ⚠ costs more than the credit":"")],["Credit left for closing costs",LX.m(o.left)],[`Paid over ${R.H} yrs (P&I + tax − leftover)`,LX.m(o.total)],[`Balance after ${R.H} yrs`,LX.m(o.bal)]]})),R.best)}
  <h4 style="margin:10px 0 4px">Cumulative housing outlay</h4>${axChart({labels:R.opt[0].cum.map((_,i)=>"yr "+ +(i/12).toFixed(1)),series:R.opt.map((o,i)=>({name:o.l,vals:o.cum,color:AX.C[i%4],dash:i>1})),aria:"Cumulative payments for four uses of the same seller credit"})}
  <p class="sm">Temporary buydown cost = the payment difference it covers (2-1: ${LX.m(R.c21)}, 1-0: ${LX.m(R.c10)}); the borrower qualifies at the note rate (${LX.m(R.p0)}/mo). A price cut also lowers property tax and the down payment. "Best on this measure" = lowest paid + still owed after ${R.H} years; it is not a recommendation. ${LX.ill}</p>
  ${lxSources(["tempBD","tempBDgov","ptsRate","ipcF","ipcFHA","ipcVA","ipcUSDA"])}`},
 b:()=>axAfter("sellercr"),txt:s=>{const R=ADV.sellercr(s);return`Seller credit ${LX.m(LX.p(s.credit))}: buydown vs price cut\n`+R.opt.map(o=>`${o.l}: yr1 ${LX.m(o.pay[0])}, yr3+ ${LX.m(o.pay[2])}/mo; ${o.note}`).join("\n")+"\nRates illustrative, not a quote."}});

/* ===== CalHFA / DPA eligibility checklist (placeholders) ===== */
ADV.calhfa=s=>{const inc=LX.p(s.income),lim=LX.n(s.incLim,NaN),price=LX.p(s.price),appr=LX.p(s.appr)||price,plim=LX.n(s.priceLim,NaN),fico=LX.p(s.fico),fmin=LX.n(s.ficoMin,NaN);
 const pct=s.first==="conv"?LX.p(s.pctConv,3):LX.p(s.pctFha,3.5);const amt=Math.min(price,appr)*pct/100;
 const C=[["First-time homebuyer (no ownership interest in the past 3 years)",s.ftb?true:false,"⚑ definition per CalHFA handbook"],
  ["Owner-occupied primary residence",!!s.occ,"required"],
  ["Household income ≤ county limit",isFinite(lim)?inc<=lim:null,isFinite(lim)?`${LX.m(inc)} vs ${LX.m(lim)}`:"⚑ enter the county limit"],
  ["Sales price ≤ CalHFA limit",isFinite(plim)?price<=plim:null,isFinite(plim)?`${LX.m(price)} vs ${LX.m(plim)}`:"⚑ enter the limit"],
  ["Credit score ≥ program minimum",isFinite(fmin)?fico>=fmin:null,isFinite(fmin)?`${fico} vs ${fmin}`:"⚑ enter the minimum"],
  ["Homebuyer education completed",!!s.edu,"certificate"],
  ["Paired with a CalHFA first mortgage",s.first!=="none","MyHome is a junior loan behind a CalHFA first"]];
 const fails=C.filter(c=>c[1]===false).length,open=C.filter(c=>c[1]==null).length;return{C,amt,pct,fails,open}};
ADV_T.push({id:"calhfa",g:"Programs & Qualifying",n:"CalHFA / DPA Checklist",kw:"calhfa myhome dream for all down payment assistance dpa california first time homebuyer income limit checklist",d:()=>({income:140000,incLim:"",price:650000,appr:650000,priceLim:"",fico:680,ficoMin:"",ftb:true,occ:true,edu:false,first:"fha",pctFha:3.5,pctConv:3}),
 f:s=>`<div class="adv-form"><div class="adv-warn" style="flex-basis:100%">⚑ Every program figure here is a placeholder: calhfa.ca.gov could not be reached from this build. Set limits and percentages from the current CalHFA handbook and bulletins.</div>
 <div class="adv-sec">Household</div>${advF("income","Household income (CalHFA definition)",s.income)}${lxPH("incLim","County income limit",s.incLim,{ph:"CalHFA bulletin"})}${advF("fico","Middle credit score",s.fico)}${lxPH("ficoMin","Credit minimum",s.ficoMin,{ph:"first-mortgage matrix"})}${advF("ftb","First-time homebuyer",s.ftb,{chk:true})}${advF("occ","Will occupy as primary residence",s.occ,{chk:true})}${advF("edu","Homebuyer education done",s.edu,{chk:true})}
 <div class="adv-sec">Purchase</div>${advF("price","Price",s.price)}${advF("appr","Appraised value",s.appr)}${lxPH("priceLim","CalHFA sales-price limit",s.priceLim)}${advF("first","CalHFA first mortgage",s.first,{sel:[["fha","CalHFA FHA"],["conv","CalHFA conventional"],["va","CalHFA VA"],["usda","CalHFA USDA"],["none","Not CalHFA"]]})}${lxPH("pctFha","MyHome % (government first)",s.pctFha)}${lxPH("pctConv","MyHome % (conventional first)",s.pctConv)}</div>`,
 o:s=>{const R=ADV.calhfa(s);
  return`<div class="lx-tl">${R.C.map(c=>`<div class="${c[1]===true?"ok":c[1]===false?"no":""}"><span>${esc(c[0])}</span><b>${LX.pill(c[1],"YES","NO")}</b><span>${esc(c[2])}</span></div>`).join("")}</div>
  <div class="adv-kpis">${advK(LX.m(R.amt),"MyHome estimate (⚑ "+R.pct+"% of lesser of price/appraisal)","navy")}${advK(R.fails+" no · "+R.open+" open","checklist")}</div>
  <p class="sm">MyHome is a deferred-payment junior loan (as summarized). Dream For All: ⚑ the 2026 round was reported closed — check calhfa.ca.gov for the next round before discussing it. Other California and local programs: <a href="#assist">Assistance &amp; Grants</a>. This is an eligibility screen, not an approval.</p>
  ${lxSources(["calhfa","dfa"])}`},
 b:()=>axAfter("calhfa"),txt:s=>{const R=ADV.calhfa(s);return`CalHFA / DPA checklist (⚑ verify all limits on calhfa.ca.gov)\n`+R.C.map(c=>`${c[1]===true?"✓":c[1]===false?"✗":"?"} ${c[0]} — ${c[2]}`).join("\n")+`\nMyHome estimate ${LX.m(R.amt)}`}});

/* ===== Occupancy classifier ===== */
ADV.occup=s=>{const days=LX.n(s.days,0),mo=LX.n(s.months,0),units=Math.max(1,Math.round(LX.p(s.units,1)));const p=s.prog||"conv";
 const prim=days<=60&&mo>=12&&!s.rentAll;const second=!prim&&units===1&&!!s.yearRound&&!!s.excl&&!s.pool&&!!s.some&&!s.rentAll;
 const cls=prim?"Principal residence":second?"Second home":"Investment property";
 const notes=[];if(!prim){if(days>60)notes.push(`moves in after ${days} days (> 60)`);if(mo<12)notes.push(`intends ${mo} months (< 12)`);if(s.rentAll)notes.push("will rent out the property")}
 if(!prim&&!second){if(units>1)notes.push("2–4 units can't be a second home");if(!s.yearRound)notes.push("not suitable year-round");if(!s.excl)notes.push("borrower lacks exclusive control");if(s.pool)notes.push("rental pool / management occupancy control");if(!s.some)notes.push("borrower won't occupy part of the year")}
 const progOK=p==="conv"?true:prim;const progMsg=p==="conv"?"Fannie/Freddie lend on all three (pricing and limits differ)":prim?`${p.toUpperCase()} — principal residence ✓`:`${p.toUpperCase()} requires a principal residence — not eligible as described`;
 return{cls,prim,second,notes,progOK,progMsg,ownOther:!!s.ownPrim}};
ADV_T.push({id:"occup",g:"Programs & Qualifying",n:"Occupancy Classifier",kw:"occupancy primary residence second home investment property 60 days one year vacation home classifier fha va usda",d:()=>({prog:"conv",days:30,months:12,units:1,rentAll:false,yearRound:true,excl:true,pool:false,some:true,ownPrim:false}),
 f:s=>`<div class="adv-form">${advF("prog","Program",s.prog,{sel:[["conv","Conventional (Fannie/Freddie)"],["fha","FHA"],["va","VA"],["usda","USDA"]]})}${advF("days","Days after closing the borrower moves in",s.days)}${advF("months","Months they intend to live there",s.months)}${advF("units","Units",s.units)}${advF("ownPrim","Already owns a home they will keep living in",s.ownPrim,{chk:true})}${advF("rentAll","Will rent the property out",s.rentAll,{chk:true})}${advF("some","Will occupy it some part of the year",s.some,{chk:true})}${advF("yearRound","Suitable for year-round occupancy",s.yearRound,{chk:true})}${advF("excl","Borrower keeps exclusive control",s.excl,{chk:true})}${advF("pool","Rental pool, timeshare or manager controls occupancy",s.pool,{chk:true})}</div>`,
 o:s=>{const R=ADV.occup(s);
  return`<div class="lx-tl"><div class="ok"><span>Likely classification</span><b>${esc(R.cls)}</b><span>${R.notes.length?esc(R.notes.join(" · ")):"meets the principal-residence tests"}</span></div><div class="${R.progOK?"ok":"no"}"><span>Program fit</span><b>${LX.pill(R.progOK,"OK","NO")}</b><span>${esc(R.progMsg)}</span></div></div>
  ${R.ownOther&&R.prim?`<div class="adv-warn">They already own a home they'll keep living in — a second "principal residence" needs a real reason (relocation, family size, distance to work) and documentation.</div>`:""}
  <table class="sm" style="width:100%"><thead><tr><th>Test</th><th>Principal</th><th>Second home</th><th>Investment</th></tr></thead><tbody>
  <tr><td>Occupy within 60 days, for ≥ 1 year</td><td>required</td><td>—</td><td>—</td></tr><tr><td>Units</td><td>1–4</td><td>1 only</td><td>1–4</td></tr><tr><td>Rental income to qualify</td><td>other units only</td><td>not allowed</td><td>allowed</td></tr><tr><td>FHA / VA / USDA</td><td>yes</td><td>no (FHA exceptions rare)</td><td>no</td></tr></tbody></table>
  <p class="sm">The borrower states occupancy; the loan officer should never suggest a classification that isn't true. Misstating occupancy can be a federal crime — educational only, consult an attorney.</p>
  ${lxSources(["occF","occFHA","vaOcc","occUSDA","occFraud"])}`},
 b:()=>axAfter("occup"),txt:s=>{const R=ADV.occup(s);return`Occupancy classifier: ${R.cls}\n${R.notes.join("; ")||"meets principal-residence tests"}\n${R.progMsg}\nBorrower's stated intent governs; educational only.`}});

/* ===== Construction-to-perm & interest-only payment views ===== */
ADV.ctpio=s=>{const mode=s.mode||"ctp";
 if(mode==="io"){const L=LX.p(s.loan),r=LX.n(s.rate),n=Math.max(1,Math.round(LX.p(s.term,30)*12)),io=Math.min(n-1,Math.max(0,Math.round(LX.p(s.ioYrs,10)*12)));
  const ioPay=L*r/1200,after=ADV.pmt(L,r,n-io),full=ADV.pmt(L,r,n);const payIO=[],payF=[],balIO=[],balF=[];const SF=ADV.sched(L,r,n),SA=ADV.sched(L,r,n-io);
  for(let m=1;m<=n;m+=1){payIO.push(m<=io?ioPay:after);payF.push(full)}for(let y=0;y<=n/12;y++){const m=y*12;balIO.push(m<=io?L:ADV.balAt(L,SA,m-io));balF.push(ADV.balAt(L,SF,m))}
  const intIO=ioPay*io+(after*(n-io)-L),intF=full*n-L;return{mode,L,r,n,io,ioPay,after,full,payIO,payF,balIO,balF,intIO,intF,shock:full>0?(after/ioPay-1)*100:NaN,apr:LX.apr(L,r,n,LX.p(s.fc))}}
 const land=LX.p(s.land),hard=LX.p(s.hard),soft=LX.p(s.soft),cont=hard*LX.p(s.cont,10)/100,cost=land+hard+soft+cont;const ltc=LX.p(s.ltc,80),ltv=LX.p(s.ltv,80),arv=LX.p(s.arv);
 const loan=Math.min(cost*ltc/100,arv>0?arv*ltv/100:Infinity);const equity=cost-loan;const M=Math.max(1,Math.round(LX.p(s.months,12)));const cr=LX.n(s.cRate),pr=LX.n(s.pRate),pn=Math.max(1,Math.round(LX.p(s.pTerm,30)*12));
 const landPay=Math.min(loan,LX.p(s.landPayoff));const build=Math.max(0,loan-landPay);const f=m=>s.curve==="s"?(t=>t*t*(3-2*t))(m/M):m/M;
 const drawn=[],intr=[];let tot=0;for(let m=0;m<=M;m++){const b=landPay+build*f(m);drawn.push(b);const i=m?b*cr/1200:0;intr.push(i);tot+=i}
 const perm=ADV.pmt(loan,pr,pn);return{mode,cost,cont,loan,equity,M,drawn,intr,tot,peak:Math.max(...intr),perm,apr:LX.apr(loan,pr,pn,LX.p(s.fc)),landPay}};
ADV_T.push({id:"ctpio",g:"Programs & Qualifying",n:"Construction-to-Perm & Interest-Only",kw:"construction to permanent one time close draw schedule interest reserve interest only payment shock io period recast",d:()=>({mode:"ctp",land:250000,landPayoff:0,hard:600000,soft:60000,cont:"",arv:1100000,ltc:"",ltv:"",months:12,cRate:+(lxR30()+0.75).toFixed(3),curve:"s",pRate:lxR30(),pTerm:30,loan:800000,rate:lxR30(),term:30,ioYrs:10,fc:6000}),
 f:s=>s.mode==="io"?`<div class="adv-form">${advF("mode","View",s.mode,{sel:[["ctp","Construction-to-perm"],["io","Interest-only"]]})}${advF("loan","Loan amount",s.loan)}${advF("rate","Rate % (illustrative)",s.rate)}${advF("term","Term (yrs)",s.term)}${axR("ioYrs","Interest-only years",s.ioYrs,0,15,1)}${advF("fc","Prepaid finance charges $ (APR)",s.fc)}</div>`:
 `<div class="adv-form">${advF("mode","View",s.mode,{sel:[["ctp","Construction-to-perm"],["io","Interest-only"]]})}<div class="adv-sec">Project</div>${advF("land","Land value",s.land)}${advF("landPayoff","Land loan to pay off at closing",s.landPayoff)}${advF("hard","Hard construction costs",s.hard)}${advF("soft","Soft costs (plans, permits, fees)",s.soft)}${lxPH("cont","Contingency % of hard costs",s.cont,{ph:"lender, e.g. 5–10"})}${advF("arv","As-completed appraised value",s.arv)}
 <div class="adv-sec">Lender terms (⚑)</div>${lxPH("ltc","Max loan-to-cost %",s.ltc)}${lxPH("ltv","Max LTV of as-completed value %",s.ltv)}${advF("months","Construction months",s.months)}${lxPH("cRate","Construction rate % (interest-only on drawn balance)",s.cRate)}${advF("curve","Draw pace",s.curve,{sel:[["s","S-curve (slow–fast–slow)"],["lin","Even"]]})}
 <div class="adv-sec">Permanent loan</div>${advF("pRate","Permanent rate % (illustrative)",s.pRate)}${advF("pTerm","Term (yrs)",s.pTerm)}${advF("fc","Prepaid finance charges $ (APR)",s.fc)}</div>`,
 o:s=>{const R=ADV.ctpio(s);
  if(R.mode==="io")return`<div class="adv-kpis">${advK(LX.m(R.ioPay),"interest-only payment","navy")}${advK(LX.m(R.after),"payment after IO ends ("+LX.pc(R.shock,0)+" jump)","bad")}${advK(LX.m(R.full),"fully amortizing from day one")}${advK(LX.m(R.intIO-R.intF),"extra interest over the life")}${advK(LX.pc(R.apr,3),"APR (estimate)")}</div>
   ${axChart({labels:R.payIO.map((_,i)=>"yr "+ +((i+1)/12).toFixed(1)),series:[{name:"Interest-only, then amortizing",vals:R.payIO,color:AX.C[1]},{name:"Fully amortizing",vals:R.payF,color:AX.C[0],dash:true}],marks:R.io?[{x:R.io,label:"IO ends",color:"var(--bad)"}]:[],aria:"Monthly payment interest-only versus fully amortizing"})}
   ${axChart({labels:R.balIO.map((_,i)=>"yr "+i),series:[{name:"Balance — IO loan",vals:R.balIO,color:AX.C[1]},{name:"Balance — amortizing",vals:R.balF,color:AX.C[0],dash:true}],aria:"Loan balance interest-only versus amortizing"})}
   <p class="sm">No principal is repaid during the IO years; the remaining term must then repay the whole balance. Rate resets on IO ARMs: <a href="#loanadv" data-advgo="ioarm">IO / ARM stress tab</a>. ${LX.ill}</p>${lxSources(["qmIO"])}`;
  return`<div class="adv-kpis">${advK(LX.m(R.loan),"construction-to-perm loan","navy")}${advK(LX.m(R.equity),"borrower equity (land counts)")}${advK(LX.m(R.tot),"construction interest, "+R.M+" months")}${advK(LX.m(R.peak),"peak interest-only payment")}${advK(LX.m(R.perm),"permanent P&I")}${advK(LX.pc(R.apr,3),"APR on the permanent loan (estimate)")}</div>
   ${axChart({labels:R.drawn.map((_,i)=>"m"+i),series:[{name:"Drawn balance",vals:R.drawn,color:AX.C[0],area:true,op:0.1}],aria:"Drawn construction balance by month"})}
   ${axChart({labels:R.intr.map((_,i)=>"m"+i),series:[{name:"Monthly interest payment",vals:R.intr,color:AX.C[1]}],hlines:[{v:R.perm,label:"permanent P&I"}],aria:"Monthly construction interest versus the permanent payment"})}
   <p class="sm">Total project cost ${LX.m(R.cost)} (contingency ${LX.m(R.cont)}). During construction the borrower pays interest only on what has been drawn (or from an interest reserve, if the lender offers one). ${LX.ill}</p>${lxSources(["ctp","qmIO"])}`},
 b:()=>{axAfter("ctpio");$$("#adv_out [data-advgo]").forEach(a=>a.onclick=e=>{e.preventDefault();advGo(a.dataset.advgo)})},txt:s=>{const R=ADV.ctpio(s);return R.mode==="io"?`Interest-only view: IO ${LX.m(R.ioPay)}/mo for ${R.io/12} yrs, then ${LX.m(R.after)}/mo; fully amortizing ${LX.m(R.full)}/mo.\nRates illustrative, not a quote.`:`Construction-to-perm: loan ${LX.m(R.loan)}, equity ${LX.m(R.equity)}, construction interest ≈ ${LX.m(R.tot)} over ${R.M} months, permanent P&I ${LX.m(R.perm)}.\nRates illustrative, not a quote.`}});
