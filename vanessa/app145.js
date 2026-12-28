/* app145: Library Desk (#libdesk) — (1) January & rate-move script filler: fills P113–P119 from the 2027 Numbers data and shows whether each
   figure is published and confirmed at its source; (2) library review log: last-reviewed dates for SOPs, checklists and scripts;
   (3) citation status for the Changed-Circumstance Desk (published page only), checked against the eCFR on 2026-12-28.
   No figure is stored here: limits come from COUNTY_LIMITS and BAH from Y2027. BAH is compiled from secondary sites, so a script that uses it
   can't be copied until the user confirms the amount on the official DoD calculator. Nothing is sent. */
(()=>{
const KEY="ld2_fill",REV="ld2_rev",YEARS=["2026","2027"];
const money=v=>"$"+Number(v).toLocaleString("en-US");
const today=()=>P3.iso(P3.today());
const get=(k,d)=>{const v=store.get(k,d);return v&&typeof v==="object"?v:d};
const css=document.createElement("style");css.textContent=`.lk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.lk-grid label span{display:block;margin-bottom:3px}.lk-grid input,.lk-grid select{width:100%}.lk-out{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;line-height:1.55;margin:0;padding:12px;border:1px solid var(--line);border-radius:8px}#lk_copy:disabled{opacity:.45;cursor:not-allowed}.lk-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.lk-miss{background:rgba(230,126,34,.25);border-radius:3px;padding:0 2px}`;document.head.appendChild(css);

/* ---------- 1) script filler ---------- */
const scripts=()=>(typeof SCRIPTS==="undefined"?[]:SCRIPTS).filter(s=>s.cat==="January desk"||s.cat==="Rate move");
const tokens=t=>[...new Set([...String(t).matchAll(/\{\{([A-Z0-9_ ]+)\}\}/g)].map(m=>m[1]))];
const rows=()=>((window.COUNTY_LIMITS||{}).rows)||[];
const county=k=>rows().find(r=>r[2]===k)||null;
const areas=()=>(((window.Y2027||{}).bah||{}).mha)||[];
const GR=["E-4","E-5","E-6","E-7","E-8","E-9","W-2","O-1","O-2","O-3","O-4","O-5"];
const DEF={id:"P113",fips:"06073",area:"",grade:"E-5",dep:"y",bahOk:false,v:{}};
const state=()=>{const s=Object.assign({},DEF,get(KEY,{}));s.v=Object.assign({},s.v);return s};
const auto=s=>{const o={YEAR_OLD:YEARS[0],YEAR_NEW:YEARS[1]},c=county(s.fips);if(c)o.COUNTY=c[1];
 const a=areas().find(m=>m.code===s.area);if(a){const d=s.dep==="y",n=(a[d?"withDep":"withoutDep"]||{})[s.grade],p=(a[d?"y2026withDep":"y2026withoutDep"]||{})[s.grade];if(n)o.BAH_NEW=money(n)+" a month";if(p)o.BAH_OLD=money(p)+" a month"}
 return o};
const fill=(s,sc)=>{const A=auto(s),V=k=>String(s.v[k]||"").trim()||A[k]||"";const miss=[],t=tokens(sc.script);t.forEach(k=>{if(!V(k))miss.push(k)});
 const text=sc.script.replace(/\{\{([A-Z0-9_ ]+)\}\}/g,(m,k)=>V(k)||m);
 const bah=t.some(k=>/^BAH_/.test(k)&&V(k));return{text,miss,bah,blocked:bah&&!s.bahOk,auto:A,tokens:t}};
/* items confirmed at the publisher only; anything pending, conflicting or secondary is left out and counted */
const confirmed=()=>((window.Y2027||{}).values||[]).filter(v=>/^published/i.test(v.status||"")&&v.verified===true);
const onePager=s=>{const c=county(s.fips),C=window.COUNTY_LIMITS||{},pick=/baseline conforming|one-unit floor|HECM maximum/i;
 const L=confirmed().filter(v=>pick.test(v.item));
 const u=(a)=>["1 unit","2 units","3 units","4 units"].map((n,i)=>`${n} ${money(a[i])}`).join(", ");
 return["DRAFT: run through the Marketing Compliance Pre-Check before sending",`2027 loan limits${c?` for ${c[1]} County, ${c[0]}`:""}`,"",
  ...(c?[`Conforming: ${u(c.slice(3,7))}`,"Source: FHFA county list. Each lender sets the date it starts accepting the new limits.",`FHA: ${u(c.slice(7,11))}`,"Source: HUD county file, for FHA case numbers assigned on or after January 1, 2027.",""]:[]),
  ...L.map(v=>`${v.item}: ${v.value}`),"",`County data as of ${C.fhaAsOf||C.asOf||"—"}. Limits are not an approval, a rate or an offer to lend. Verify before relying on them.`,
  "Steven Shearrill, NMLS 2449246 | Patriot Pacific Financial, NMLS 1921615 | Equal Housing Opportunity"].join("\n")};
const LBL={FIRST:"Client first name",AGENT:"Caller's name",AGENT_NAME:"Agent partner's name",MONTH:"Month you last ran numbers",TIME1:"First time offered",TIME2:"Second time offered",DUTY_STATION:"Gaining duty station",IMPACT:"What the change does to the budget",BENEFIT:"Benefit type",DOC_NEEDED:"Document needed",LETTER_DATE:"Pre-approval letter date",COUNTY:"County",YEAR_NEW:"New year",YEAR_OLD:"Prior year",BAH_NEW:"New BAH",BAH_OLD:"BAH used before"};
const fillHtml=()=>{const s=state(),L=scripts();if(!L.length)return`<div class="card"><p>No January or rate-move scripts are loaded.</p></div>`;const sc=L.find(x=>x.id===s.id)||L[0],R=fill(s,sc),hasBah=R.tokens.some(k=>/^BAH_/.test(k)),hasCo=/P113|P116/.test(sc.id),c=county(s.fips);
 return`<div class="card"><h3 style="margin:0 0 8px">Fill a script</h3><div class="lk-grid">
 <label class="sm"><span class="mut">Script</span><select id="lk_id">${L.map(x=>`<option value="${esc(x.id)}"${x.id===sc.id?" selected":""}>${esc(x.id+" · "+x.t)}</option>`).join("")}</select></label>
 ${hasCo?`<label class="sm"><span class="mut">County</span><select id="lk_fips">${rows().map(r=>`<option value="${esc(r[2])}"${r[2]===s.fips?" selected":""}>${esc(r[0]+" · "+r[1])}</option>`).join("")}</select></label>`:""}
 ${hasBah?`<label class="sm"><span class="mut">Housing area</span><select id="lk_area"><option value="">Choose…</option>${areas().map(m=>`<option value="${esc(m.code)}"${m.code===s.area?" selected":""}>${esc(m.name+", "+m.state)}</option>`).join("")}</select></label><label class="sm"><span class="mut">Grade</span><select id="lk_grade">${GR.map(g=>`<option${g===s.grade?" selected":""}>${g}</option>`).join("")}</select></label><label class="sm"><span class="mut">Dependents</span><select id="lk_dep"><option value="y"${s.dep==="y"?" selected":""}>With</option><option value="n"${s.dep==="n"?" selected":""}>Without</option></select></label>`:""}
 ${R.tokens.map((k,i)=>`<label class="sm"><span class="mut">${esc(LBL[k]||k)}</span><input type="text" id="lk_t${i}" data-tok="${esc(k)}" value="${esc(s.v[k]||"")}" placeholder="${esc(R.auto[k]||"Type it in")}"></label>`).join("")}</div>
 ${hasBah?`<div class="card" style="margin:12px 0 0"><b>Confirm BAH first.</b> <span class="sm">These amounts were compiled from secondary websites, and some grades are missing. Look up the ZIP, grade and dependents on the official DoD BAH calculator.</span>${chkf("lk_ok","I confirmed both amounts on the official DoD calculator today",s.bahOk)}</div>`:""}</div>
 <div class="card"><div class="row" style="flex-wrap:wrap;gap:8px"><b class="sp">${esc(sc.t)}</b><button class="btn sm" id="lk_copy"${R.blocked?" disabled":""}>Copy script</button></div><div id="lk_msg" class="sm" role="status" style="margin:6px 0"></div><pre class="lk-out" id="lk_out"></pre>
 <p class="sm"><b>Next step:</b> ${esc(sc.next)}</p><p class="sm"><b>Compliance:</b> ${esc(sc.compliance)}</p></div>
 ${hasCo&&c?`<div class="card"><h3 style="margin:0 0 4px">${esc(c[1])} County, ${esc(c[0])}: 2027 limits for the loan officer</h3><p class="sm mut" style="margin:0 0 8px">The ISA does not read these out. Confirm the lender's own start date for the new limits.</p><div style="overflow:auto"><table class="sm"><thead><tr><th>Units</th><th>Conforming (FHFA)</th><th>FHA (HUD)</th></tr></thead><tbody>${[0,1,2,3].map(i=>`<tr><td>${i+1}</td><td>${money(c[3+i])}</td><td>${money(c[7+i])}</td></tr>`).join("")}</tbody></table></div><div class="row" style="margin-top:8px"><button class="btn ghost sm" id="lk_one">Copy one-page draft for an agent</button><a class="btn ghost sm" href="#y2027">Sources on 2027 Numbers</a></div></div>`:""}`};
const paint=()=>{const s=state(),sc=scripts().find(x=>x.id===s.id)||scripts()[0];if(!sc||!$("#lk_out"))return;const R=fill(s,sc);
 $("#lk_out").innerHTML=esc(R.text).replace(/\{\{[A-Z0-9_ ]+\}\}/g,m=>`<mark class="lk-miss">${m}</mark>`);
 $("#lk_msg").textContent=[R.miss.length?`Still blank: ${R.miss.map(k=>LBL[k]||k).join(", ")}.`:"Every field is filled.",R.blocked?"Copy is off until you confirm the BAH amounts.":""].filter(Boolean).join(" ");$("#lk_copy").disabled=R.blocked};
const fillMount=re=>{const set=(k,v,full)=>{const s=state();s[k]=v;if(/^(area|grade|dep)$/.test(k)){s.bahOk=false}store.set(KEY,s);full?re():paint()};
 [["lk_id","id"],["lk_fips","fips"],["lk_area","area"],["lk_grade","grade"],["lk_dep","dep"]].forEach(([i,k])=>{const e=$("#"+i);if(e)e.onchange=()=>set(k,e.value,true)});
 $$("[data-tok]").forEach(e=>e.oninput=()=>{const s=state();s.v[e.dataset.tok]=e.value;if(/^BAH_/.test(e.dataset.tok)){s.bahOk=false;const o=$("#lk_ok");if(o)o.checked=false}store.set(KEY,s);paint()});
 const ok=$("#lk_ok");if(ok)ok.onchange=()=>set("bahOk",ok.checked);
 const cp=$("#lk_copy");if(cp)cp.onclick=()=>{const s=state(),sc=scripts().find(x=>x.id===s.id)||scripts()[0],R=fill(s,sc);if(R.blocked)return;copy(R.text);toast(R.miss.length?"Copied with "+R.miss.length+" blank field(s)":"Script copied")};
 const one=$("#lk_one");if(one)one.onclick=()=>{copy(onePager(state()));toast("Draft copied. Run the compliance pre-check before sending")};paint()};

/* ---------- 2) library review log ---------- */
/* Written dates are known only for batches recorded in the source files; everything else shows "not recorded". */
const WROTE=[[/^script:P10[1-5]$/,"2026-11-16"],[/^script:P(106|107|108|109|11[0-2])$/,"2026-12-07"],[/^script:P11[3-9]$/,"2026-12-14"],[/^sop:(setup|docage|lockext|suspense)$/,"2026-11-23"],[/^sop:preclose$/,"2026-12-07"],[/^sop:ratemove$/,"2026-12-14"]];
const HOT=/\bTRID\b|Loan Estimate|Closing Disclosure|loan limit|\bBAH\b|funding fee|\bMIP\b|seasoning|IRRRL|HECM|\bDTI\b|residual|TCPA|RESPA/i;
const items=()=>{const o=[];const add=(ty,k,t,x)=>{const id=ty+":"+k;o.push({id,ty,t,hot:HOT.test(JSON.stringify(x)),wrote:(WROTE.find(w=>w[0].test(id))||[])[1]||""})};
 if(typeof OM_SOPS!=="undefined")OM_SOPS.forEach(s=>add("sop",s.id,s.t,s));if(typeof OM_CHECKS!=="undefined")OM_CHECKS.forEach(c=>add("check",c.id,c.t,c));if(typeof SCRIPTS!=="undefined")SCRIPTS.forEach(s=>add("script",s.id,s.id+" · "+s.t,s));return o};
const cfg=()=>Object.assign({hot:90,other:180,ty:"",st:"due",q:"",n:40},get("ld2_cfg",{}));
const status=(x,c)=>{const r=get(REV,{})[x.id],d=r&&P3.d(r.d);if(!d)return{k:"never",days:null};const n=Math.round((P3.today()-d)/864e5),lim=x.hot?+c.hot:+c.other;return{k:n>=lim?"due":"ok",days:n,by:r.by||"",d:r.d}};
const queue=()=>{const c=cfg(),rk={never:0,due:1,ok:2};return items().map(x=>({x,s:status(x,c)})).sort((a,b)=>(b.x.hot-a.x.hot)||(rk[a.s.k]-rk[b.s.k])||((b.s.days||0)-(a.s.days||0)))};
const TY={sop:"SOP",check:"Checklist",script:"Script"};
const list=()=>{const c=cfg(),q=c.q.toLowerCase();return queue().filter(({x,s})=>(!c.ty||x.ty===c.ty)&&(c.st==="all"||(c.st==="due"?s.k!=="ok":s.k==="ok"))&&(!q||x.t.toLowerCase().includes(q)))};
const revHtml=()=>{const c=cfg(),A=queue(),n=k=>A.filter(r=>r.s.k===k).length;return`<div class="card"><h3 style="margin:0 0 4px">Review log</h3><p class="sm" style="margin:0 0 10px">${A.length} items: ${n("ok")} current, ${n("due")} past their review date, ${n("never")} never logged. Items that mention regulated or yearly figures come first. Mark an item reviewed only after you have read it against the current source.</p><div class="lk-grid">
 <label class="sm"><span class="mut">Type</span><select id="lr2_ty"><option value="">All</option>${Object.entries(TY).map(([k,t])=>`<option value="${k}"${c.ty===k?" selected":""}>${t}</option>`).join("")}</select></label>
 <label class="sm"><span class="mut">Show</span><select id="lr2_st">${[["due","Needs review"],["ok","Current"],["all","Everything"]].map(([k,t])=>`<option value="${k}"${c.st===k?" selected":""}>${t}</option>`).join("")}</select></label>
 <label class="sm"><span class="mut">Search titles</span><input type="text" id="lr2_q" value="${esc(c.q)}"></label>
 <label class="sm"><span class="mut">Days between reviews: regulated or yearly figures</span><input id="lr2_hot" type="number" min="1" value="${esc(c.hot)}"></label>
 <label class="sm"><span class="mut">Days between reviews: everything else</span><input id="lr2_other" type="number" min="1" value="${esc(c.other)}"></label>
 <label class="sm"><span class="mut">Reviewer</span><input type="text" id="lr2_by" value="${esc(store.get("ld2_by",""))}"></label></div><p class="sm mut">The 90 and 180 day intervals are starting points, not a rule. Set your own.</p><div class="row" style="flex-wrap:wrap"><button class="btn sm" id="lr2_board">Add the next 5 to the Handoff Board</button><button class="btn ghost sm" id="lr2_copy">Copy the list shown</button></div></div><div class="card"><div id="lr2_list" style="overflow:auto"></div></div>`};
const revPaint=()=>{const c=cfg(),L=list();$("#lr2_list").innerHTML=L.length?`<table class="sm"><thead><tr><th>Item</th><th>Type</th><th>Written</th><th>Last review</th><th></th></tr></thead><tbody>${L.slice(0,c.n).map(({x,s})=>`<tr><td><b>${esc(x.t)}</b>${x.hot?' <span class="tag">regulated or yearly</span>':""}</td><td>${TY[x.ty]}</td><td>${esc(x.wrote||"not recorded")}</td><td>${s.d?`${esc(s.d)}${s.by?" · "+esc(s.by):""} <span class="tag ${s.k==="ok"?"good":"warn"}">${s.days} days ago</span>`:'<span class="tag warn">never logged</span>'}</td><td><button class="btn ghost sm" data-rev="${esc(x.id)}">${s.k==="ok"?"Undo":"Reviewed today"}</button></td></tr>`).join("")}</tbody></table>${L.length>c.n?`<button class="btn ghost sm" id="lr2_more">Show more (${L.length-c.n} left)</button>`:""}`:"<p>Nothing matches these filters.</p>"};
const revMount=re=>{const put=(k,v)=>{const c=cfg();c[k]=v;if(k!=="n")c.n=40;store.set("ld2_cfg",c)};revPaint();
 ["ty","st"].forEach(k=>{$("#lr2_"+k).onchange=e=>{put(k,e.target.value);revPaint()}});$("#lr2_q").oninput=e=>{put("q",e.target.value);revPaint()};
 ["hot","other"].forEach(k=>{$("#lr2_"+k).onchange=e=>{put(k,Math.max(1,Math.round(+e.target.value)||(k==="hot"?90:180)));re()}});$("#lr2_by").oninput=e=>store.set("ld2_by",e.target.value);
 $("#lr2_list").onclick=e=>{if(e.target.id==="lr2_more"){put("n",cfg().n+40);return revPaint()}const b=e.target.closest("[data-rev]");if(!b)return;const R=get(REV,{}),x=items().find(i=>i.id===b.dataset.rev);if(!x)return;if(status(x,cfg()).k==="ok")delete R[x.id];else R[x.id]={d:today(),by:$("#lr2_by").value.trim()};store.set(REV,R);re()};
 $("#lr2_copy").onclick=()=>{const L=list();copy("LIBRARY REVIEW LIST\n"+L.map(({x,s})=>`[ ] ${TY[x.ty]}: ${x.t} (last review: ${s.d||"never logged"})`).join("\n"));toast(L.length+" items copied")};
 $("#lr2_board").onclick=()=>{if(typeof boardAdd!=="function")return toast("The Handoff Board isn't available");const have=new Set(store.get("board",[]).filter(c=>c.src==="library review").map(c=>c.t));const L=queue().filter(r=>r.s.k!=="ok").map(r=>`Review ${TY[r.x.ty]}: ${r.x.t}`).filter(t=>!have.has(t)).slice(0,5);L.forEach(t=>boardAdd({t,src:"library review",owner:"Processor"},false));toast(L.length?L.length+" cards added":"Nothing new to add")}};

/* ---------- page ---------- */
PAGE.libdesk={html:()=>{const t=store.get("ld2_tab","fill")==="review"?"review":"fill";return`<div class="lk-tabs" role="tablist">${[["fill","January and rate-move scripts"],["review","Library review dates"]].map(([k,l])=>`<button class="btn sm${t===k?"":" ghost"}" role="tab" aria-selected="${t===k}" data-lk="${k}">${l}</button>`).join("")}</div>${t==="fill"?fillHtml():revHtml()}`},
 mount(){const re=()=>{const y=scrollY;$("#view").innerHTML=PAGE.libdesk.html();PAGE.libdesk.mount();scrollTo(0,y)};$$("[data-lk]").forEach(b=>b.onclick=()=>{store.set("ld2_tab",b.dataset.lk);re()});store.get("ld2_tab","fill")==="review"?revMount(re):fillMount(re)}};
TITLES.libdesk="Library Desk: scripts and review dates";
{const G=PAGES.find(p=>p[1].some(x=>x[0]==="scripts"))||PAGES[0];if(!G[1].some(x=>x[0]==="libdesk")){const i=G[1].findIndex(x=>x[0]==="scripts");G[1].splice(i>=0?i+1:G[1].length,0,["libdesk","Library Desk (scripts, review dates)"])}}
const go=t=>({hash:"libdesk",pre:()=>store.set("ld2_tab",t)});
if(typeof SEARCH_ROUTES!=="undefined")SEARCH_ROUTES.unshift([/^(january script|fill (a |the )?script|rate.?move script|new.?year script|limit re-?run)/i,go("fill")],[/^(library review|review dates?|stale (sop|script|checklist)|last reviewed)/i,go("review")]);
try{if(typeof AP_ACTIONS!=="undefined")[["Fill a January script","fill"],["Review the SOP and script library","review"]].forEach(([t,k])=>AP_ACTIONS.push({t,k:"Action",run:()=>{store.set("ld2_tab",k);location.hash="libdesk"}}))}catch(e){}
window.LIBD={fill,state,auto,onePager,confirmed,items,queue,status,cfg,scripts,tokens};

/* ---------- 3) Changed-Circumstance Desk: wording checked against 12 CFR 1026.19 (exists on the published page only) ---------- */
const desk=()=>{try{if(typeof CC_REASONS==="undefined"||!PAGE.cocdesk||PAGE.cocdesk.__cfr)return;
 const A=CC_REASONS.find(r=>r[0]==="A"),D=CC_REASONS.find(r=>r[0]==="D"),B=CC_REASONS.find(r=>r[0]==="B");
 if(A)A[3]="Fees the change actually raised. For fees in the 10% group, the group total must rise by more than 10% before you can reset it; a smaller rise does not reset the baseline.";
 if(B)B[2]="The borrower no longer qualifies for a charge already disclosed because a changed circumstance affected their creditworthiness or the property's value.";
 if(D)D[2]="The rate was not locked when the LE went out, and points or lender credits change when it is locked. A revised LE is due within 3 business days after the lock.";
 if(typeof ccCalc==="function"){const c0=ccCalc;ccCalc=v=>c0(v).map(m=>Object.assign(m,{rule:String(m.rule||"").replace(/ — verify$/,"")}))}
 const h=PAGE.cocdesk.html;PAGE.cocdesk.html=function(...a){return h.apply(this,a).replace("as commonly summarized. Not legal advice. Business-day definitions, citations and your lender's policy must be confirmed by Steven or the compliance officer before relying on any date.","checked against the eCFR text on Dec 28, 2026. Not legal advice. Confirm your lender's own policy and its business days with the compliance officer before relying on any date.").replace("Labels A–F are this dashboard's ordering of the categories in 1026.19(e)(3)(iv); verify the exact paragraph letters against the regulation text.","Letters A–F match 12 CFR 1026.19(e)(3)(iv)(A) through (F).").replace("Rule (verify)","Rule")};
 PAGE.cocdesk.__cfr=1;if(location.hash==="#cocdesk")dispatchEvent(new HashChangeEvent("hashchange"))}catch(e){console.warn("cocdesk",e)}};
Promise.resolve().then(desk);
})();
