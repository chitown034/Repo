/* app112: Loan Advisor — program tools, part 3 (extends app98 / app103–app111; same ADV_T tab contract).
   Shared helpers and rule sources for app112–app116, plus three tabs:
   · All-Program Eligibility Router — a decision tree across Conventional, FHA, VA, USDA, Jumbo and Non-QM that routes to the right tools.
   · Mortgage Insurance Comparator — BPMI vs LPMI vs single premium vs split premium vs FHA MIP vs VA funding fee vs USDA fees,
     lifetime / horizon cost side by side with an APR estimate for each.
   · LLPA Explainer — Fannie Mae loan-level price adjustment grid by credit score × LTV. The LLPA Matrix PDF
     (singlefamily.fanniemae.com) was not reachable on 2026-12-20, so every grid value and band is an editable ⚑ placeholder:
     paste the current matrix; nothing is filled from memory.
   Sources: rules checked 2026-12-20 against the Fannie Mae Selling Guide (selling-guide.fanniemae.com), eCFR (Reg Z, Reg X, 7 CFR 3555,
   24 CFR 203, 38 CFR 36), CFPB RESPA FAQs and the VANESSA 2027 Numbers page; anything not checkable is a ⚑ placeholder.
   Verify against the current guide/AE before quoting. Rates are illustrative, not a quote; APR is an estimate.
   Loan officer compensation is never shown or used (12 CFR 1026.36(e)). Nothing here fetches from the network. */
(function(){if(document.getElementById("l3_css"))return;const s=document.createElement("style");s.id="l3_css";s.textContent=`
.l3-prog{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:8px 0}
.l3-pc{border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--panel);min-width:0;animation:l3in .45s ease both}
.l3-pc.fit{border-color:var(--good);box-shadow:inset 4px 0 0 var(--good)}.l3-pc.check{border-color:var(--warn);box-shadow:inset 4px 0 0 var(--warn)}.l3-pc.no{opacity:.78;box-shadow:inset 4px 0 0 var(--bad)}
.l3-pc h4{margin:0 0 4px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.l3-pc ul{margin:4px 0;padding-left:18px;font-size:12.5px}.l3-pc li{margin:2px 0;overflow-wrap:anywhere}
.l3-go{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.l3-go button{font-size:11.5px;padding:2px 8px;border-radius:99px;border:1px solid var(--adv-navy);background:transparent;color:var(--adv-navy);cursor:pointer}
.l3-path{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:6px 0;font-size:12px}.l3-path span{border:1px solid var(--line);border-radius:8px;padding:3px 8px;background:var(--panel);animation:l3in .4s ease both}.l3-path i{color:var(--mut);font-style:normal}
.l3-heat{border-collapse:collapse;font-size:12px;font-variant-numeric:tabular-nums;width:100%}.l3-heat th,.l3-heat td{border:1px solid var(--line);padding:4px 5px;text-align:center;white-space:nowrap}.l3-heat td.on{outline:3px solid var(--adv-gold);outline-offset:-3px;font-weight:800}
.l3-ta{width:100%;min-height:150px;box-sizing:border-box;font:12px/1.45 ui-monospace,Menlo,monospace}
.l3-span{grid-column:1/-1}
.l3-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin:8px 0}.l3-steps>div{border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--panel);min-width:0;animation:l3in .45s ease both}.l3-steps b{display:block;font-size:14px}.l3-steps span{font-size:11.5px;color:var(--mut)}
.l3-steps>div.ok{border-color:var(--good)}.l3-steps>div.no{border-color:var(--bad)}.l3-steps>div.ph{border-style:dashed;border-color:var(--warn)}
@keyframes l3in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.l3-pc,.l3-path span,.l3-steps>div{animation:none}}
`;document.head.appendChild(s)})();

/* ---------- shared helpers for app112–app116 ---------- */
const L3={
 /* status pill: "fit" | "check" | "no" */
 st(x){return x==="fit"?'<span class="ax-pill ok">fits</span>':x==="no"?'<span class="ax-pill no">not eligible</span>':'<span class="ax-pill mid">check</span>'},
 /* months until a scheduled balance reaches a target (0 = never within the schedule) */
 reach(R,target){const i=R.findIndex(r=>r.bal<=target+0.005);return i<0?0:i+1},
 /* interest over the first H months of a schedule */
 intH(R,H){return ADV.sum(R,H,"int")},
 /* APR estimate from monthly flows (P&I + MI) and the amount financed */
 aprF(af,flows){if(!(af>0)||!flows.length||!flows.every(isFinite)||!flows.some(f=>f>0))return NaN;const r=ADV.apr(af,flows);return isFinite(r)?r:NaN},
 /* go-to buttons: [target, label]; "#page" or a Loan Advisor tab id */
 go(list){return list.length?`<div class="l3-go">${list.map(([t,l])=>`<button type="button" data-l3go="${esc(t)}">${esc(l)}</button>`).join("")}</div>`:""},
 bindGo(){document.querySelectorAll("#adv_out [data-l3go]").forEach(b=>b.onclick=()=>{const t=b.dataset.l3go;if(t[0]==="#")location.hash=t.slice(1);else advGo(t)})},
 after(id){axAfter(id);L3.bindGo()},
 yrs(m){return ADV.ym(m)},
 lim27(){return{cll:855400,cllHi:1283100,fhaFloor:556010,fhaCeil:1283100}}
};
/* rule sources: [label, citation, "v" checked 2026-12-20 | "p" editable placeholder] */
Object.assign(LX_SRC,{
 fmLtvVal:["Purchase LTV uses the lower of the sales price or the current appraised value; refinance uses the appraised value","Fannie Mae Selling Guide B2-1.2-01 (selling-guide.fanniemae.com)","v"],
 fmScore:["Fannie Mae minimum credit score: DU loan casefiles — no minimum (DU assesses the risk factors); manually underwritten — 620 fixed-rate / 640 ARM plus the Eligibility Matrix","Fannie Mae Selling Guide B3-5.1-01 (11/04/2026)","v"],
 fmMatrix:["Maximum LTV/CLTV, minimum down payment, reserves and credit score by occupancy, units and purpose","Fannie Mae Eligibility Matrix (singlefamily.fanniemae.com — not reachable 2026-12-20)","p"],
 cll27:["2027 conforming loan limit (1-unit): $855,400 baseline; $1,283,100 high-cost ceiling — set the county's limit","FHFA 2027 conforming loan limits (VANESSA 2027 Numbers page, verified 2026-12-20)","v"],
 fha27:["2027 FHA forward limit (1-unit): $556,010 floor, $1,283,100 ceiling — set the county's limit","HUD 2027 FHA forward loan limits (VANESSA 2027 Numbers page, verified 2026-12-20)","v"],
 usda151:["USDA Guaranteed: household adjusted income may not exceed the moderate income limit; applicants must occupy the home as a principal residence; no investment or temporary housing","7 CFR 3555.151(a), (c) (eCFR, current to 2026-12-17)","v"],
 usdaArea:["USDA eligible rural area and the county / household-size income limit","USDA eligibility site (rd.usda.gov not reachable 2026-12-20) — look up the address and household","p"],
 usdaFeeCap:["USDA: up-front guarantee fee may not exceed 3.5%; annual fee may not exceed 0.5% of the average annual scheduled unpaid principal balance (current rates are set by notice)","7 CFR 3555.107(g)–(h) (eCFR, current to 2026-12-17)","v"],
 usdaGUS:["USDA credit score / GUS thresholds and lender overlays","HB-1-3555 Ch. 10 (rd.usda.gov not reachable 2026-12-20) — confirm with the AE","p"],
 vaScore:["VA sets no minimum credit score in regulation; lenders apply their own overlay","Lender overlay — confirm with the AE","p"],
 vaCOE:["VA: eligibility (COE) and the veteran's (or active-duty spouse's) certification of intent to occupy the home","38 CFR 36.4303 (eCFR, current to 2026-12-17); VA Pamphlet 26-7","v"],
 jumboM:["Jumbo (non-conforming) credit score, down payment, reserves and DTI","Investor / lender jumbo matrix","p"],
 bkWait:["Waiting periods after bankruptcy, foreclosure, short sale or deed-in-lieu","Fannie B3-5.3-07; HUD 4000.1; VA Pamphlet 26-7 Ch. 4; HB-1-3555 — not re-checked in this pass","p"],
 nonqmM:["Non-QM programs (bank statement, DSCR, asset depletion, recent credit event) — terms are lender-specific","Lender matrix (see the Niche & Non-QM Studio)","p"],
 lpmiF:["Lender-purchased MI: the lender pays the premium (usually priced into a higher note rate) and must keep the coverage in effect until the loan is paid in full","Fannie Mae Selling Guide B7-1-03","v"],
 lpmiAdd:["LPMI rate increase over the borrower-paid MI rate","Lender rate sheet / MI quote","p"],
 singleMI:["Single-premium and split-premium MI rates","MI company rate card / quote","p"],
 llpaM:["LLPA grid (credit score × LTV) and attribute LLPAs (investment property, second home, condo, cash-out, 2–4 units, etc.)","Fannie Mae LLPA Matrix (singlefamily.fanniemae.com/media/9391/display — not reachable 2026-12-20)","p"],
 llpaConv:["How an LLPA reaches the borrower: as points, a lender-credit reduction, or a higher rate — the rate/price trade-off per 0.125%","Lender rate sheet","p"]
});
const l3Src=(k,x)=>lxSources(k,x);

/* ======================= 1) All-Program Eligibility Router ======================= */
ADV.elig=s=>{const price=LX.p(s.price),down=Math.min(100,LX.p(s.down)),loan=price*(1-down/100),fico=LX.p(s.fico),dti=LX.p(s.dti),occ=s.occ||"pri",doc=s.doc||"w2";
 const cll=LX.p(s.cll,855400)||855400,fhaLim=LX.p(s.fhaLim,556010)||556010,evMo=s.eventMo===""||s.eventMo==null?null:LX.p(s.eventMo);const ev=s.event&&s.event!=="none";
 const P=[];const add=(k,n,stt,why,go,src)=>P.push({k,n,st:stt,why,go,src});
 const fullDoc=doc==="w2"||doc==="se";
 /* Conventional (conforming) */
 {const w=[];let st="fit";if(loan>cll){st="no";w.push(`Loan ${LX.m(loan)} is over the county conforming limit ${LX.m(cll)} → Jumbo.`)}
  if(!fullDoc){st=st==="no"?"no":"check";w.push("Bank-statement / DSCR / asset-only income is not standard conforming documentation → Non-QM.")}
  if(fico&&fico<620){st=st==="no"?"no":"check";w.push("Below 620: a DU casefile has no fixed minimum, but manual underwriting needs 620 (640 ARM).")}else if(fico)w.push(`Score ${fico}: price is driven by the LLPA grid — see the LLPA explainer.`);
  if(down<20&&occ!=="inv")w.push("Under 20% down → mortgage insurance (compare BPMI, LPMI, single premium).");if(occ==="inv")w.push("Investment property: no gifts allowed; investment LLPAs apply; minimum down per the Eligibility Matrix ⚑.");
  if(ev)w.push("Recent credit event: waiting period ⚑ applies.");if(dti>50)w.push(`DTI ${dti}% is high for DU — check structure.`);
  add("conv","Conventional",st,w,[["maxprice","Max price"],["micomp","MI comparator"],["llpa","LLPA explainer"],["deposit","Large deposits & gifts"]],["fmScore","fmMatrix","cll27"])}
 /* FHA */
 {const w=[];let st="fit";if(occ!=="pri"){st="no";w.push("FHA requires a principal residence (secondary residence only by hardship exception).")}
  if(fico&&fico<500){st="no";w.push("Score under 500 is not eligible for FHA.")}else if(fico&&fico<580){if(down<10){st=st==="no"?"no":"check";w.push("Score 500–579: maximum financing 90% (10% down).")}else w.push("Score 500–579 with ≥10% down.")}else if(down<3.5){st=st==="no"?"no":"check";w.push("FHA minimum investment is 3.5% at a score of 580+.")}
  if(loan>fhaLim){st="no";w.push(`Base loan ${LX.m(loan)} is over the FHA county limit ${LX.m(fhaLim)}.`)}if(!fullDoc){st=st==="no"?"no":"check";w.push("FHA needs full documentation of income.")}
  w.push("UFMIP 1.75% + annual MIP — compare in the MI comparator.");add("fha","FHA",st,w,[["maxprice","Max price"],["micomp","MI vs conventional"],["studrules","Student loans"],["nocb","Non-occupant co-borrower"]],["fhaDown","fhaMIP","fha27"])}
 /* VA */
 {const w=[];let st="fit";if(!s.vet){st="no";w.push("Needs VA eligibility (Certificate of Eligibility).")}if(occ!=="pri"){st="no";w.push("VA requires intent to occupy as the veteran's home.")}
  if(fico&&s.vet)w.push("No VA minimum score in regulation — lender overlay ⚑.");if(!fullDoc&&st!=="no"){st="check";w.push("VA needs full income documentation.")}
  if(s.vet&&occ==="pri")w.push(s.firstVA?"First use: funding fee 2.15% at <5% down (exempt with VA disability compensation).":"Subsequent use: check remaining entitlement.");
  add("va","VA",st,w,[["vaent","Entitlement"],["vares","Residual income"],["micomp","Funding fee vs MI"],["concess","Seller concessions"]],["vaCOE","vaFF","vaScore"])}
 /* USDA */
 {const w=[];let st="fit";if(occ!=="pri"){st="no";w.push("USDA: principal residence only.")}if(!s.rural){st=st==="no"?"no":"check";w.push("Address must be in a USDA-eligible rural area ⚑.")}
  if(s.inc==="over"){st="no";w.push("Household income over the moderate income limit.")}else if(s.inc!=="under"){st=st==="no"?"no":"check";w.push("Confirm household income ≤ the county limit ⚑.")}
  w.push("1.00% upfront + 0.35% annual guarantee fee (FY2027 per 2027 Numbers).");add("usda","USDA",st,w,[["micomp","Fees vs MI"],["maxprice","Max price"]],["usda151","usdaArea","usdaFee","usdaGUS"])}
 /* Jumbo */
 {const w=[];const st=loan>cll?(fullDoc?"fit":"check"):"no";if(loan>cll)w.push(`Loan ${LX.m(loan)} exceeds ${LX.m(cll)} → jumbo terms are investor-set ⚑ (score, down payment, reserves).`);else w.push(`Loan fits the conforming limit (${LX.m(cll)}); jumbo not needed.`);
  add("jumbo","Jumbo",st,w,[["ioarm","IO · Jumbo · ARM stress"],["liquidity","Reserves runway"]],["cll27","jumboM"])}
 /* Non-QM */
 {const w=[];let st="no";if(!fullDoc){st="fit";w.push(doc==="bank"?"Bank-statement income → non-QM bank-statement programs.":doc==="dscr"?"Investor qualifying on rent (DSCR).":"Asset-depletion / asset-based qualifying.")}
  if(ev&&evMo!=null){st=st==="fit"?"fit":"check";w.push(`Credit event ${evMo} months ago — agency waiting periods ⚑ may not be met; non-QM may allow shorter.`)}
  if(st==="no")w.push("Agency programs look like a fit; non-QM usually costs more.");add("nonqm","Non-QM",st,w,[["#nonqm","Non-QM program matcher"],["dscrq","DSCR"],["assetdep","Asset depletion"],["seinc","Self-employed income"]],["nonqmM","bkWait"])}
 const path=[["Occupancy",occ==="pri"?"Primary":occ==="sec"?"Second home":"Investment"],["Loan vs limit",loan>cll?"Over conforming":"Conforming"],["Income docs",{w2:"W-2 / full doc",se:"Self-employed tax returns",bank:"Bank statements",dscr:"DSCR (rent)",asset:"Assets"}[doc]||doc],["Credit",fico?String(fico):"—"],["Military",s.vet?"VA eligible":"No VA"]];
 return{loan,ltv:price?loan/price*100:0,P,path,best:P.filter(p=>p.st==="fit").map(p=>p.n)}};
ADV_T.push({id:"elig",g:"Programs & Qualifying",n:"All-Program Eligibility Router",kw:"eligibility wizard decision tree which loan program conventional fha va usda jumbo non-qm router qualify what loan",
 d:()=>({occ:"pri",price:650000,down:5,fico:700,dti:40,doc:"w2",vet:true,firstVA:true,rural:false,inc:"unk",event:"none",eventMo:"",cll:855400,fhaLim:556010}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Borrower and property</div>${advF("occ","Occupancy",s.occ,{sel:[["pri","Primary residence"],["sec","Second home"],["inv","Investment"]]})}${advF("price","Price / value $",s.price)}${advF("down","Down payment %",s.down)}${advF("fico","Credit score (middle)",s.fico)}${advF("dti","DTI %",s.dti)}${advF("doc","Income documentation",s.doc,{sel:[["w2","W-2 / full doc"],["se","Self-employed tax returns"],["bank","Bank statements"],["dscr","DSCR (rent)"],["asset","Assets only"]]})}
 <div class="adv-sec">Program gates</div>${advF("vet","VA eligible (COE)",s.vet,{chk:true})}${advF("firstVA","First VA use",s.firstVA,{chk:true})}${advF("rural","USDA-eligible rural address ⚑",s.rural,{chk:true})}${advF("inc","USDA household income vs limit",s.inc,{sel:[["unk","Not checked ⚑"],["under","Under the limit"],["over","Over the limit"]]})}${advF("event","Credit event",s.event,{sel:[["none","None"],["bk","Bankruptcy"],["fc","Foreclosure / short sale"]]})}${s.event!=="none"?advF("eventMo","Months since event",s.eventMo):""}
 ${advF("cll","County conforming limit $ (2027)",s.cll)}${advF("fhaLim","County FHA limit $ (2027)",s.fhaLim)}</div>`,
 o:s=>{const R=ADV.elig(s);return`<div class="adv-kpis">${advK(LX.m(R.loan),"loan amount","navy")}${advK(LX.pc(R.ltv,1),"LTV")}${advK(R.best.length?esc(R.best.join(" · ")):"none clean","programs that fit",R.best.length?"good":"bad")}</div>
  <div class="l3-path" aria-label="Decision path">${R.path.map(([a,b],i)=>`${i?"<i>→</i>":""}<span style="animation-delay:${i*90}ms"><b>${esc(a)}:</b> ${esc(b)}</span>`).join("")}</div>
  <div class="l3-prog">${R.P.map((p,i)=>`<div class="l3-pc ${p.st}" style="animation-delay:${i*70}ms"><h4>${esc(p.n)} ${L3.st(p.st)}</h4><ul>${p.why.map(w=>`<li>${esc(w)}</li>`).join("")}</ul>${L3.go(p.go)}</div>`).join("")}</div>
  ${axHBars(R.P.map((p,i)=>({l:p.n,v:p.st==="fit"?3:p.st==="check"?2:1,c:p.st==="fit"?"var(--good)":p.st==="check"?"var(--warn)":"var(--bad)",note:p.st})),{fmt:v=>["","no","check","fits"][v]||""})}
  <div class="adv-warn">A first-pass router, not an approval: AUS findings, the current guide and lender overlays decide. Condo projects → <a href="#hoadesk">HOA & Condo Review Desk</a>; credit improvement → <a href="#credit">Credit Simulator</a>.</div>
  ${l3Src(["fmScore","fmMatrix","cll27","fha27","fhaDown","fhaMIP","vaCOE","vaScore","usda151","usdaArea","jumboM","nonqmM","bkWait"])}`},
 b:()=>L3.after("elig"),txt:s=>{const R=ADV.elig(s);return`Program check (first pass) — loan ${LX.m(R.loan)}, LTV ${LX.pc(R.ltv,1)}\n`+R.P.map(p=>`${p.n}: ${p.st}`).join("\n")+"\nAUS and the current guide/AE decide."}});

/* ======================= 2) Mortgage Insurance Comparator ======================= */
ADV.micomp=s=>{const price=LX.p(s.price),down=Math.min(100,LX.p(s.down)),base=price*(1-down/100),r=LX.p(s.rate),n=Math.max(12,Math.round(LX.p(s.term,30)||30)*12),H=Math.min(n,Math.max(12,Math.round(LX.p(s.hz,7)||7)*12)),ltv=price?base/price*100:0;
 const opts=[];const R0=ADV.sched(base,r,n),pi0=ADV.pmt(base,r,n),int0=L3.intH(R0,H);const target78=price*0.78;const m78=down>=20?0:L3.reach(R0,target78);
 const mk=(k,n_,o)=>{const cum=[];let c=o.up||0;for(let m=1;m<=H;m++){c+=(o.mo?o.mo(m):0)+(o.dInt?o.dInt(m):0);if(m%12===0||m===H)cum.push(c)}return Object.assign({k,n:n_,cum,total:c},o)};
 const monthly=(rateA,endM,bal)=>m=>endM&&m<=endM?(bal?bal(m):base)*rateA/1200:0;
 if(s.on_bpmi!==false&&down<20){const a=LX.p(s.bpmi);opts.push(mk("bpmi","BPMI (monthly)",{loan:base,rate:r,up:0,mo:monthly(a,m78||n),endM:m78||n,note:a?`${a}%/yr until 78% of original value (${m78?L3.yrs(m78):"term"})`:"enter the MI quote ⚑",ph:!a,flows:R0.map((x,i)=>x.pay+(i+1<=(m78||n)?base*a/1200:0))}))}
 if(s.on_lpmi!==false&&down<20){const add=LX.p(s.lpmiAdd),R1=ADV.sched(base,r+add,n),d=k=>(R1[k-1]||{int:0}).int-(R0[k-1]||{int:0}).int;opts.push(mk("lpmi","LPMI (rate +"+add+"%)",{loan:base,rate:r+add,up:0,dInt:d,note:add?"higher rate for the life of the loan — no cancellation":"enter the LPMI rate add ⚑",ph:!add,flows:R1.map(x=>x.pay)}))}
 if(s.on_single!==false&&down<20){const p=LX.p(s.single),U=base*p/100;opts.push(mk("single","Single premium (paid at closing)",{loan:base,rate:r,up:U,note:p?`${p}% of the loan, cash at closing`:"enter the single-premium rate ⚑",ph:!p,flows:R0.map(x=>x.pay),afAdj:U}))}
 if(s.on_split!==false&&down<20){const p=LX.p(s.splitUp),a=LX.p(s.splitMo),U=base*p/100;opts.push(mk("split","Split premium",{loan:base,rate:r,up:U,mo:monthly(a,m78||n),endM:m78||n,note:(p||a)?`${p}% upfront + ${a}%/yr until 78%`:"enter the split-premium quote ⚑",ph:!(p||a),flows:R0.map((x,i)=>x.pay+(i+1<=(m78||n)?base*a/1200:0)),afAdj:U}))}
 if(s.on_fha!==false){const U=base*ADV_RULES.fha.ufmip/100,L=base+U,ann=ADV_RULES.fha.mip(base,ltv,n),dur=ADV_RULES.fha.mipMonths(ltv,n),R2=ADV.sched(L,r,n);const mo=m=>m<=dur?((m===1?L:(R2[m-2]||{bal:0}).bal)*ann/1200):0;const d=k=>(R2[k-1]||{int:0}).int-(R0[k-1]||{int:0}).int;
  opts.push(mk("fha","FHA (UFMIP + annual MIP)",{loan:L,rate:r,up:U,mo,dInt:d,note:`UFMIP 1.75% financed + ${ann}%/yr for ${dur>=n?"the life of the loan":"11 years"}`+(down<3.5?" · FHA needs ≥3.5% down":""),flows:R2.map((x,i)=>x.pay+mo(i+1)),fin:true}))}
 if(s.on_va!==false&&s.vaElig!==false){const f=ADV_RULES.va.ff(down,s.vaFirst!==false,s.vaExempt===true),U=base*f/100,L=base+U,R3=ADV.sched(L,r,n);const d=k=>(R3[k-1]||{int:0}).int-(R0[k-1]||{int:0}).int;
  opts.push(mk("va","VA funding fee",{loan:L,rate:r,up:U,dInt:d,note:f?`${f}% financed, no monthly MI`:"exempt — no funding fee, no MI",flows:R3.map(x=>x.pay),fin:true}))}
 if(s.on_usda!==false){const U=base*ADV_RULES.usda.up/100,L=base+U,a=ADV_RULES.usda.annual,R4=ADV.sched(L,r,n);const mo=m=>(m===1?L:(R4[m-2]||{bal:0}).bal)*a/1200;const d=k=>(R4[k-1]||{int:0}).int-(R0[k-1]||{int:0}).int;
  opts.push(mk("usda","USDA (1% + 0.35%/yr)",{loan:L,rate:r,up:U,mo,dInt:d,note:"1.00% financed + 0.35%/yr for the life of the loan",flows:R4.map((x,i)=>x.pay+mo(i+1)),fin:true}))}
 opts.forEach(o=>{o.af=base-(o.afAdj||0);o.apr=L3.aprF(o.af,o.flows.slice(0,n));o.pay1=(o.flows[0]||0);o.pmi1=o.pay1-pi0});
 const ok=opts.filter(o=>!o.ph&&isFinite(o.total));const best=ok.length?ok.reduce((a,b)=>b.total<a.total?b:a):null;
 return{price,down,base,ltv,r,n,H,pi0,int0,m78,opts,best}};
ADV_T.push({id:"micomp",g:"Programs & Qualifying",n:"Mortgage Insurance Comparator",kw:"mortgage insurance comparison pmi bpmi lpmi lender paid single premium split premium fha mip ufmip va funding fee usda guarantee fee lifetime cost mi",
 d:()=>({price:600000,down:5,rate:lxR30(),term:30,hz:7,bpmi:"",lpmiAdd:"",single:"",splitUp:"",splitMo:"",vaElig:true,vaFirst:true,vaExempt:false,on_bpmi:true,on_lpmi:true,on_single:true,on_split:true,on_fha:true,on_va:true,on_usda:true}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Loan</div>${advF("price","Price $",s.price)}${advF("down","Down %",s.down)}${advF("rate","Rate % (illustrative)",s.rate)}${advF("term","Term (yrs)",s.term)}${axR("hz","Compare over (yrs)",s.hz,1,30,1)}
 <div class="adv-sec">Conventional MI quotes</div>${lxPH("bpmi","BPMI annual %",s.bpmi)}${lxPH("lpmiAdd","LPMI rate add %",s.lpmiAdd)}${lxPH("single","Single premium % of loan",s.single)}${lxPH("splitUp","Split: upfront %",s.splitUp)}${lxPH("splitMo","Split: annual %",s.splitMo)}
 <div class="adv-sec">Government</div>${advF("vaElig","Borrower is VA eligible",s.vaElig,{chk:true})}${advF("vaFirst","First VA use",s.vaFirst,{chk:true})}${advF("vaExempt","VA funding-fee exempt",s.vaExempt,{chk:true})}
 <div class="adv-sec">Show</div>${[["on_bpmi","BPMI"],["on_lpmi","LPMI"],["on_single","Single"],["on_split","Split"],["on_fha","FHA"],["on_va","VA"],["on_usda","USDA"]].map(([k,l])=>advF(k,l,s[k],{chk:true})).join("")}</div>`,
 o:s=>{const R=ADV.micomp(s);const H=R.H;if(!R.opts.length)return`<p class="adv-note">Nothing to compare — turn on at least one option.</p>${l3Src(["hpa","fhaMIP","vaFF","usdaFee"])}`;
  const rows=R.opts.map(o=>[`<b>${esc(o.n)}</b><div class="sm mut">${esc(o.note)}</div>`,LX.m(o.loan),LX.pc(o.rate,3),LX.pc(o.apr,3),LX.m(o.pay1),LX.m(o.up),o.ph?"⚑ —":LX.m(o.total)]);
  return`<div class="adv-kpis">${advK(LX.m(R.base),"base loan","navy")}${advK(LX.pc(R.ltv,1),"LTV")}${advK(R.down<20?(R.m78?L3.yrs(R.m78):"—"):"none needed","BPMI auto-ends (78% of original value)")}${advK(R.best?esc(R.best.n):"enter quotes","lowest cost over "+H/12+" yrs",R.best?"good":"")}</div>
  ${advTable(["Option","Loan","Rate","APR (est.)","Month-1 P&I + MI","Upfront MI/fee","MI cost + extra interest, "+H/12+" yrs"],rows,r=>R.best&&r[0].includes(esc(R.best.n))?"best":"")}
  <h4 style="margin:10px 0 4px">Cumulative MI / fee cost</h4>${axChart({labels:R.opts[0].cum.map((_,i)=>"yr "+(i+1)),series:R.opts.filter(o=>!o.ph).map((o,i)=>({name:o.n,vals:o.cum,color:["var(--ax-c1)","var(--ax-c2)","var(--ax-c3)","var(--ax-c4)","var(--good)","var(--warn)","var(--bad)"][i%7],dash:i>3})),aria:"Cumulative mortgage insurance cost by option"})}
  ${axHBars(R.opts.filter(o=>!o.ph).map((o,i)=>({l:o.n,v:o.total,c:o===R.best?"var(--good)":AX.C[i%4]})))}
  <div class="adv-warn">Cost here = upfront premium or fee + monthly MI + the extra interest on a financed fee or a higher LPMI rate, over ${H/12} years. Equity and program eligibility differ (FHA MIP on ≤10% down lasts the life of the loan; BPMI can end sooner on value with an appraisal; LPMI never cancels). Verify against the current guide/AE.</div>
  <p class="sm">${LX.ill}</p>${l3Src(["hpa","miRate","lpmiF","lpmiAdd","singleMI","fhaMIP","vaFF","usdaFee","usdaFeeCap"])}`},
 b:()=>L3.after("micomp"),txt:s=>{const R=ADV.micomp(s);return`Mortgage insurance comparison (${R.H/12} yrs, base loan ${LX.m(R.base)}):\n`+R.opts.map(o=>`${o.n}: ${o.ph?"quote needed":LX.m(o.total)} · APR ≈ ${LX.pc(o.apr,3)}`).join("\n")+"\nRates illustrative, not a quote. Verify against the current guide/AE."}});

/* ======================= 3) LLPA Explainer (Fannie grid; values are ⚑ placeholders) ======================= */
const L3_LLPA_TPL=`LTV: ≤30 | 30.01–60 | 60.01–70 | 70.01–75 | 75.01–80 | 80.01–85 | 85.01–90 | 90.01–95 | >95
≥780:
760–779:
740–759:
720–739:
700–719:
680–699:
660–679:
640–659:
≤639:`;
ADV.llpaParse=txt=>{const lines=String(txt||"").split(/\n/).map(x=>x.trim()).filter(Boolean);let cols=[];const rows=[];
 for(const l of lines){if(/^ltv\s*:/i.test(l)){cols=l.replace(/^ltv\s*:/i,"").split("|").map(x=>x.trim()).filter(Boolean);continue}
  const m=l.match(/^([^:]+):(.*)$/);if(!m)continue;const vals=m[2].split(/[\s|,]+/).filter(x=>x!=="").map(x=>{const v=+x.replace(/[%+]/g,"");return isFinite(v)?v:NaN});rows.push({label:m[1].trim(),vals})}
 const num=s=>{const a=String(s).match(/\d+(\.\d+)?/g);return a?a.map(Number):[]};
 const colHi=cols.map(c=>/^>|^＞/.test(c)?Infinity:(num(c).slice(-1)[0]??Infinity));
 const rowLo=rows.map(r=>/^≤|^<=|^</.test(r.label)?0:(num(r.label)[0]??0));
 return{cols,rows,colHi,rowLo}};
ADV.llpaLook=(G,fico,ltv)=>{let c=G.colHi.findIndex(h=>ltv<=h+1e-9);if(c<0)c=G.colHi.length-1;let r=-1;G.rowLo.forEach((lo,i)=>{if(fico>=lo&&(r<0||lo>G.rowLo[r]))r=i});return{r,c,v:r>=0&&c>=0?(G.rows[r].vals[c]):NaN}};
ADV.llpa=s=>{const G=ADV.llpaParse(s.grid);const price=LX.p(s.price),loan=price*(1-Math.min(100,LX.p(s.down))/100),ltv=price?loan/price*100:0,fico=LX.p(s.fico);
 const cell=ADV.llpaLook(G,fico,ltv);const attr=[["Investment property",s.occ==="inv",s.aInv],["Second home",s.occ==="sec",s.aSec],["Condo",!!s.condo,s.aCondo],["Cash-out refinance",s.purp==="co",s.aCo],["2–4 units",LX.p(s.units,1)>1,s.aUnits],["Other (your entry)",true,s.aOther]].filter(a=>a[1]).map(([l,_,v])=>({l,v:v===""||v==null?NaN:LX.n(v),ph:v===""||v==null}));
 const parts=[{l:"Credit score × LTV grid",v:cell.v,ph:!isFinite(cell.v)},...attr];const known=parts.filter(p=>isFinite(p.v));const tot=known.reduce((a,p)=>a+p.v,0);
 const ppr=LX.p(s.ppr);const rateEq=ppr?tot/ppr*0.125:NaN;return{G,loan,ltv,fico,cell,parts,tot,cost:loan*tot/100,rateEq,missing:parts.filter(p=>p.ph).length}};
ADV_T.push({id:"llpa",g:"Rate & Lock",n:"LLPA Explainer (score × LTV)",kw:"llpa loan level price adjustment fannie mae grid credit score ltv pricing hit adjustment matrix freddie credit fee",
 d:()=>({price:600000,down:20,fico:740,occ:"pri",purp:"pur",units:1,condo:false,aInv:"",aSec:"",aCondo:"",aCo:"",aUnits:"",aOther:"",ppr:"",grid:L3_LLPA_TPL}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Scenario</div>${advF("price","Price / value $",s.price)}${advF("down","Down / equity %",s.down)}${advF("fico","Credit score",s.fico)}${advF("occ","Occupancy",s.occ,{sel:[["pri","Primary"],["sec","Second home"],["inv","Investment"]]})}${advF("purp","Purpose",s.purp,{sel:[["pur","Purchase"],["rt","Rate/term refi"],["co","Cash-out refi"]]})}${advF("units","Units",s.units)}${advF("condo","Condo",s.condo,{chk:true})}
 <div class="adv-sec">Attribute LLPAs (% of loan, from the current matrix)</div>${lxPH("aInv","Investment property %",s.aInv)}${lxPH("aSec","Second home %",s.aSec)}${lxPH("aCondo","Condo %",s.aCondo)}${lxPH("aCo","Cash-out %",s.aCo)}${lxPH("aUnits","2–4 units %",s.aUnits)}${advF("aOther","Other adjustment % (optional)",s.aOther)}${lxPH("ppr","Price per 0.125% of rate (pts)",s.ppr)}
 <label class="adv-f l3-span lx-ph"><span>⚑ Score × LTV grid — paste the current Fannie Mae LLPA Matrix (purchase or refinance table). First line "LTV:" with column labels split by |, then one line per score band: "label: v1 v2 …" (percent of loan). Band and column labels are placeholders too.</span><textarea class="l3-ta" data-k="grid" aria-label="LLPA grid" spellcheck="false">${esc(s.grid||"")}</textarea></label></div>`,
 o:s=>{const R=ADV.llpa(s);const G=R.G;const allV=G.rows.flatMap(r=>r.vals).filter(isFinite);const mx=Math.max(0.0001,...allV.map(Math.abs));
  const heat=v=>isFinite(v)?`background:color-mix(in srgb,${v>0?"var(--bad)":"var(--good)"} ${Math.round(Math.abs(v)/mx*55)}%,transparent)`:"";
  const tbl=G.cols.length&&G.rows.length?`<div class="adv-tw"><table class="l3-heat" aria-label="LLPA grid"><thead><tr><th>Score \\ LTV</th>${G.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${G.rows.map((r,i)=>`<tr><th>${esc(r.label)}</th>${G.cols.map((_,j)=>{const v=r.vals[j];return`<td class="${i===R.cell.r&&j===R.cell.c?"on":""}" style="${heat(v)}">${isFinite(v)?v.toFixed(3)+"%":"—"}</td>`}).join("")}</tr>`).join("")}</tbody></table></div>`:`<p class="adv-note">Paste the grid to see the heat map.</p>`;
  return`<div class="adv-kpis">${advK(LX.m(R.loan),"loan","navy")}${advK(LX.pc(R.ltv,2),"LTV (matrix rounds per its notes)")}${advK(isFinite(R.cell.v)?LX.pc(R.cell.v,3):"⚑ enter grid","grid LLPA for score "+(R.fico||"—"))}${advK(R.missing?"⚑ "+R.missing+" missing":LX.pc(R.tot,3),"total LLPA (sum of entered)",R.missing?"":"bad")}</div>
  ${tbl}
  <div class="lx-tl">${R.parts.map(p=>`<div class="${p.ph?"":"no"}"><b>${p.ph?"⚑ —":LX.pc(p.v,3)}</b><span>${esc(p.l)}</span></div>`).join("")}</div>
  ${axWaterfall([...R.parts.filter(p=>isFinite(p.v)).map(p=>({l:p.l,v:p.v})),{l:"Total LLPA",t:true}],{fmt:v=>(+v).toFixed(3)+"%",aria:"LLPA build-up"})}
  <div class="adv-kpis">${advK(LX.m(R.cost),"cost as points ($)")}${advK(isFinite(R.rateEq)?"+"+R.rateEq.toFixed(3)+"%":"⚑ set price per 0.125%","rate-equivalent (illustrative)")}</div>
  <div class="adv-warn">How it works: Fannie Mae charges the lender a one-time LLPA (percent of the loan) for the risk mix of score, LTV and attributes; the lender passes it on as points or a higher rate. A better score band or a lower LTV column can drop the adjustment — check the cell next to the highlighted one. Values here are only what you paste from the current matrix; nothing is filled from memory.</div>
  <p class="sm">${LX.ill}</p>${l3Src(["llpaM","llpaConv","fmLtvVal","fmMatrix"])}`},
 b:()=>L3.after("llpa"),txt:s=>{const R=ADV.llpa(s);return`LLPA estimate: score ${R.fico}, LTV ${LX.pc(R.ltv,2)} → grid ${isFinite(R.cell.v)?LX.pc(R.cell.v,3):"(enter grid)"}; total ${LX.pc(R.tot,3)} ≈ ${LX.m(R.cost)}\nFrom the current Fannie Mae LLPA Matrix as entered — verify against the current matrix/AE.`}});
