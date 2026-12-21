/* app184: Mortgage Wealth Planner — registration: nav (Loan Intelligence, after Visual Lab), search, command palette, Loan Advisor tab
   "Wealth Strategies & 4 COAs" (compact launcher: upload, snapshot, 4-COA summary, Open full planner), Loan Advisor link bar, Coverage
   entries, and read-only AI tools. Hooks only — no edits to other modules. */
window.MW=window.MW||{};
(function(M){
const e=s=>M.e(s);
/* ---- compact launcher used inside the Loan Advisor ---- */
M.lite={html:()=>{const {S,X,C}=M.calc();const has=Object.keys(S.f).length||S.debts.length||S.docs.length;
 return`<div id="mw_lite"><p class="mw-npi" role="note"><b>⚠ ${e(M.NPI)}</b> Read in this browser; nothing is stored unless you save figures from the full planner.</p>
 <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><label class="btn sm" for="mwl_file" style="cursor:pointer">Upload documents</label><input type="file" id="mwl_file" multiple accept="${e(M.ACCEPT)}" style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Upload financial documents"><button type="button" class="btn ghost sm" id="mwl_demo">Load DEMO</button><button type="button" class="btn ghost sm" id="mwl_demom">DEMO (military)</button><button type="button" class="btn ghost sm" id="mwl_clear">Clear all</button><button type="button" class="btn sm" id="mwl_open">Open full planner →</button>${S.demo?`<span class="mw-demo">${e(S.demo)}</span>`:""}</div>
 ${S.docs.length?`<p class="sm">${S.docs.length} document(s) read: ${S.docs.map(d=>e(d.name)+" ("+e((M.DOCT.find(t=>t[0]===d.type)||[0,d.type])[1])+")").join(", ")}</p>`:""}
 ${has?`<div class="mw-kpis">${M.kpi(X.front!=null?X.front.toFixed(1)+"%":"⚑ —","Front-end DTI")}${M.kpi(X.back!=null?X.back.toFixed(1)+"%":"⚑ —","Back-end DTI")}${M.kpi(X.ltv!=null?X.ltv.toFixed(1)+"%":"⚑ —","LTV")}${M.kpi(M.m(X.use80),"Usable equity (80% CLTV)")}${M.kpi(X.reserves!=null?X.reserves.toFixed(1)+" mo":"⚑ —","Reserves")}${M.kpi(M.m(X.nw.total),"Net worth")}</div>
 ${X.miss.length?`<p class="sm mw-flag">⚑ Missing: ${X.miss.slice(0,6).map(m=>e(m.l)).join("; ")}${X.miss.length>6?" …":""}</p>`:""}
 ${C?`<div class="mw-tw"><table class="mw-t" id="mwl_coas"><thead><tr><th>#</th><th>${C.set==="military"?"Military COA":"Course of action"}</th><th>10-yr net worth</th><th>Score</th></tr></thead><tbody>${C.order.map(c=>`<tr class="${c.rank===1?"mw-best":""}"><td>${c.rank}</td><td>${e(c.label)}</td><td>${M.m(c.y10&&c.y10.nw)}</td><td>${c.total.toFixed(1)}</td></tr>`).join("")}</tbody></table></div><p class="sm"><b>Recommended:</b> ${e(C.reason)}</p>`:""}`
 :`<p class="sm mut">Upload a mortgage statement, pay stubs, W-2s, bank/brokerage statements, a credit report, LE/CD, HOA/insurance declarations — or LES, DD-214, COE, VA award letter for military clients — or load the DEMO profile. Then open the full planner for the snapshot, assessment scorecard, ${M.STRAT.length} wealth strategies, ${M.MSTRAT.length} military strategies, SCRA/MLA checks and 4 courses of action.</p>`}
 <p class="sm mut">${e(M.EDU)} ${e(M.ILL)}</p></div>`},
 bind:()=>{const r=document.getElementById("mw_lite");if(!r)return;const fi=$("#mwl_file",r);fi.onchange=async()=>{const f=[...fi.files];if(!f.length)return;await M.addFiles(f,M.S);M.lite.paint()};
  $("#mwl_demo",r).onclick=()=>{M.S=M.demo(false);M.lite.paint()};$("#mwl_demom",r).onclick=()=>{M.S=M.demo(true);M.lite.paint()};$("#mwl_clear",r).onclick=()=>{M.clearAll();M.lite.paint()};
  $("#mwl_open",r).onclick=()=>{location.hash="mortwealth"}},
 paint:()=>{const r=document.getElementById("mw_lite");if(!r)return;r.outerHTML=M.lite.html();M.lite.bind()}};

/* ---- nav + title ---- */
if(typeof PAGES!=="undefined"){const G=PAGES.find(p=>p[0]==="Loan Intelligence")||PAGES[0];if(!G[1].some(x=>x[0]==="mortwealth")){let i=G[1].findIndex(x=>x[0]==="vislab");if(i<0)i=G[1].findIndex(x=>x[0]==="loanadv");G[1].splice(i>=0?i+1:G[1].length,0,["mortwealth","🏦 Mortgage Wealth Planner"])}}
if(typeof TITLES!=="undefined")TITLES.mortwealth="Mortgage Wealth Planner";
/* ---- search, palette ---- */
try{if(typeof SEARCH_ROUTES!=="undefined"&&!SEARCH_ROUTES.__mw){
 SEARCH_ROUTES.unshift([/^(scra|mla|military lending act|servicemembers civil relief|6% (cap|interest)|36% (cap|mapr)|military wealth|pcs rental ladder|va rental ladder|bah vs piti)/i,{hash:"mortwealth",pre:()=>store.set("mw_tab","mil")}]);
 SEARCH_ROUTES.unshift([/^(mortgage wealth|wealth plan(ner)?|wealth strateg|4 coas?|four courses|courses? of action|coa matrix|financial snapshot|upload (financial|bank|pay ?stub|mortgage statement)|assess (my|client) finances)/i,{hash:"mortwealth"}]);
 SEARCH_ROUTES.unshift([/^Page — Mortgage Wealth Planner › /,{hash:"mortwealth",pre:src=>{const n=String(src).replace(/^Page — Mortgage Wealth Planner › /,"");const t=M.TABS.find(x=>x[1].replace(/^\d · /,"")===n);if(t)store.set("mw_tab",t[0])}}]);SEARCH_ROUTES.__mw=1}}catch(x){}
try{if(typeof searchIndex==="function"&&!searchIndex.__mw){const si=searchIndex;searchIndex=function(){const out=si();if(!out.__mw){out.__mw=1;
 M.TABS.forEach(([id,l])=>out.push({src:"Page — Mortgage Wealth Planner › "+l.replace(/^\d · /,""),t:l+" mortgage wealth planner strategies courses of action COA upload documents financial snapshot assessment DTI LTV equity reserves "+(id==="mil"?"SCRA MLA military VA entitlement BAH PCS":"")}));
 M.allStrat().forEach(s=>out.push({src:"Page — Mortgage Wealth Planner › "+(s.id.startsWith("m_")?"Military":"Strategies"),t:s.n+" "+s.what.slice(0,120)}))}return out};searchIndex.__mw=1}}catch(x){}
try{if(typeof AP_ACTIONS!=="undefined"&&!AP_ACTIONS.__mw){AP_ACTIONS.push({t:"Mortgage Wealth Planner",k:"Page",run:()=>{location.hash="mortwealth"}});
 AP_ACTIONS.push({t:"Mortgage Wealth Planner › Upload documents",k:"Action",run:()=>{store.set("mw_tab","docs");location.hash="mortwealth"}});AP_ACTIONS.push({t:"Mortgage Wealth Planner › 4 COAs",k:"Action",run:()=>{store.set("mw_tab","coa");location.hash="mortwealth"}});AP_ACTIONS.push({t:"Mortgage Wealth Planner › SCRA / MLA checks",k:"Action",run:()=>{store.set("mw_tab","mil");location.hash="mortwealth"}});AP_ACTIONS.__mw=1}}catch(x){}
/* ---- Loan Advisor tab ---- */
try{if(typeof ADV_T!=="undefined"&&!ADV_T.some(x=>x.id==="mortwealth")){
 ADV_T.push({id:"mortwealth",g:"Wealth",n:"Wealth Strategies & 4 COAs",kw:"mortgage wealth strategies courses of action coa recommendations upload financial documents snapshot assessment military scra mla va",
  d:()=>({}),f:()=>"",o:()=>M.lite.html(),b:()=>M.lite.bind(),
  txt:()=>{try{return M.draft()}catch(x){return"Mortgage Wealth Planner — open the full planner for the DRAFT summary."}}});
 if(typeof SEARCH_ROUTES!=="undefined")SEARCH_ROUTES.unshift([/^(wealth strategies (and|&) (4|four) coas|loan advisor wealth strateg)/i,{hash:"loanadv",pre:()=>store.set("adv_tab","mortwealth")}])}}catch(x){}
/* ---- Loan Advisor link bar ---- */
M.xlink=()=>`<div class="card ax-xlink mw-xlink"><div class="row" style="flex-wrap:wrap;gap:6px;align-items:center"><b class="sm">🏦 Mortgage Wealth Planner:</b><button class="btn ghost sm" type="button" data-mwx="docs">Upload documents</button><button class="btn ghost sm" type="button" data-mwx="assess">Assessment</button><button class="btn ghost sm" type="button" data-mwx="coa">4 COAs</button><button class="btn ghost sm" type="button" data-mwx="mil">SCRA / MLA / VA</button><button class="btn ghost sm" type="button" data-mwx="tab">Advisor tab</button></div></div>`;
M.wrapAdv=()=>{const P=typeof PAGE!=="undefined"&&PAGE.loanadv;if(!P||P.__mwx||typeof P.html!=="function")return;const h=P.html,mt=P.mount;P.html=function(...a){return M.xlink()+h.apply(this,a)};
 P.mount=function(...a){const r=mt.apply(this,a);try{$$("[data-mwx]").forEach(b=>b.onclick=()=>{if(b.dataset.mwx==="tab")return advGo("mortwealth");store.set("mw_tab",b.dataset.mwx);location.hash="mortwealth"})}catch(x){}return r};P.__mwx=1};
M.wrapAdv();
/* ---- Coverage ---- */
try{if(typeof ADV_ELITE!=="undefined"){[["Mortgage wealth strategies & 4 COAs","mortwealth"],["Mortgage Wealth Planner — upload & assess financial documents","#mortwealth"],["Military wealth building — SCRA / MLA / VA rental ladder","#mortwealth"]].forEach(r=>{if(!ADV_ELITE.some(x=>x[0]===r[0]))ADV_ELITE.push(r)})}}catch(x){}
/* ---- read-only AI tools (no documents, no names; figures only) ---- */
try{if(typeof PB_TOOLS==="function"&&!PB_TOOLS.__mw){const t0=PB_TOOLS;PB_TOOLS=()=>[...t0(),
 {name:"mortwealth_summary",description:"Mortgage Wealth Planner: the current in-browser financial snapshot's assessment (DTI, LTV/CLTV, usable equity, reserves, PMI, high-interest debt, net worth, missing figures) and the 4 ranked courses of action. Read-only; figures only, masked; DRAFT, illustrative, not a quote.",inputSchema:{type:"object",properties:{}},
  execute:async()=>{const {S,X,C}=M.calc();if(!Object.keys(S.f).length)return{error:"No snapshot loaded — open #mortwealth and upload documents, enter figures, or load the DEMO."};return{demo:S.demo||false,frontDti:X.front,backDti:X.back,ltv:X.ltv,cltv:X.cltv,equity:X.equity,usable80:X.use80,usable90:X.use90,reservesMonths:X.reserves,emergencyGap:X.efGap,pmiAnnual:X.miAnn,highInterestDebt:X.hi.bal,netWorth:X.nw.total,missing:X.miss.map(m=>m.l),coaSet:C&&C.set,coas:C?C.order.map(c=>({rank:c.rank,label:c.label,score:+c.total.toFixed(2),netWorth10y:c.y10&&Math.round(c.y10.nw),mission:c.mission})):[],recommendation:C&&C.reason,note:"Educational, not tax/legal/investment advice. Illustrative, not a quote."}}},
 {name:"mortwealth_military_checks",description:"Mortgage Wealth Planner: SCRA 6% cap candidates (pre-service debts, 50 U.S.C. § 3937) with estimated savings, and MLA 36% MAPR flags (10 U.S.C. § 987; mortgages excluded) for the current snapshot. Read-only. Verify with JAG / legal assistance or an attorney.",inputSchema:{type:"object",properties:{}},
  execute:async()=>{const S=M.S;if(!M.isMil(S))return{error:"Snapshot has no military / veteran status."};const sc=M.scra(S),ml=M.mla(S);return{scraCovered:sc.covered,scra:sc.items.map(i=>({debt:i.name,apr:i.apr,savingsPerYear:i.saveYr})),scraTotal:sc.total,needsDates:sc.unknown.map(i=>i.name),mlaFlags:ml.flags.map(r=>({debt:r.name,apr:r.apr})),mlaExcluded:ml.rows.filter(r=>r.excluded).map(r=>r.name+" — "+r.why),note:M.MILV}}}];PB_TOOLS.__mw=1}}catch(x){}
try{if(typeof buildNav==="function"&&document.getElementById("nav"))buildNav()}catch(x){}
})(window.MW);
