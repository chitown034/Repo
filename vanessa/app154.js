/* app154: Economic Reports center — Loan Advisor tab "econreports" (Rate & Lock): this week / next week / month / year calendar 2026–2031,
   high-impact strip, report cards (agency, timing, next release, latest/prior, importance, how it moves rates), filters, CSV/.ics export. */
const ecoE=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const ECO_MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ECO_WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const ecoDay=iso=>{const d=ECO.p(iso);return d?ECO_WD[d.getUTCDay()]+" "+ECO_MN[d.getUTCMonth()]+" "+d.getUTCDate()+(d.getUTCFullYear()!==new Date().getFullYear()?", "+d.getUTCFullYear():""):"—"};
const ecoTime=t=>{const m=/^(\d{2}):(\d{2})$/.exec(t||"");if(!m)return ecoE(t||"");let h=+m[1];const ap=h>=12?"pm":"am";h=h%12||12;return h+":"+m[2]+" "+ap+" ET"};
const ecoImp=i=>`<span class="eco-imp eco-${i}" title="${ecoE(ECO.IMP_RULES[i]||"")}">${i==="H"?"High":i==="M"?"Med":"Low"}</span>`;
const ecoSt=st=>`<span class="eco-st eco-${st}">${st==="c"?"confirmed":"projected"}</span>`;
const ecoGrpOf=id=>{const c=RFX.CAT.find(x=>x.id===id);return c?c.g:""};
ECO.filt=s=>e=>(!s.cat||e.cat===s.cat)&&(!s.imp||e.imp===s.imp)&&(!s.st||e.st===s.st);
ECO.viewRange=(s,now)=>{now=now||new Date();if(s.view==="next")return ECO.weekBounds(1,now);if(s.view==="month"){const y=+s.y||now.getFullYear(),m=+s.m||now.getMonth()+1;return[ECO.iso(ECO.D(y,m,1)),ECO.iso(ECO.D(y,m+1,0))]}if(s.view==="year"){const y=+s.y||now.getFullYear();return[y+"-01-01",y+"-12-31"]}return ECO.weekBounds(0,now)};
ECO.viewName=(s,now)=>{const[a,b]=ECO.viewRange(s,now);return s.view==="month"?ECO_MN[+a.slice(5,7)-1]+" "+a.slice(0,4):s.view==="year"?a.slice(0,4):(s.view==="next"?"Next week":"This week")+" ("+ecoDay(a)+" – "+ecoDay(b)+")"};
function ecoList(L){if(!L.length)return`<p class="sm mut">Nothing in this range for the filters chosen.</p>`;const by={};L.forEach(e=>(by[e.d]=by[e.d]||[]).push(e));const hol=d=>ECO.holidays(+d.slice(0,4)).find(h=>h.d===d);
 return`<div class="eco-days">${Object.keys(by).map(d=>`<div class="eco-day"><div class="eco-dh"><b>${ecoE(ecoDay(d))}</b>${d===ECO.today()?` <span class="eco-now">today</span>`:""}</div><ul>${by[d].map(e=>`<li class="eco-ev eco-i${e.imp}"><span class="eco-t">${ecoTime(e.t)}</span><button type="button" class="eco-lnk" data-ecocard="${ecoE(e.id)}">${ecoE(e.n)}</button> ${ecoImp(e.imp)} ${ecoSt(e.st)}${e.note?` <span class="sm mut">${ecoE(e.note)}</span>`:""}</li>`).join("")}</ul></div>`).join("")}</div>`}
function ecoYear(y,s){const L=ECO.range(y+"-01-01",y+"-12-31",ECO.filt(s));const H=ECO.holidays(y);
 return`<div class="eco-year">${ECO_MN.map((mn,i)=>{const ym=y+"-"+String(i+1).padStart(2,"0");const M=L.filter(e=>e.d.slice(0,7)===ym);const hi=M.filter(e=>e.imp==="H");const c=M.filter(e=>e.st==="c").length;
  return`<div class="eco-mo"><button type="button" class="eco-moh" data-ecomonth="${i+1}"><b>${mn} ${y}</b><span class="sm mut">${M.length} releases · ${c} confirmed</span></button><ul>${hi.slice(0,8).map(e=>`<li><span class="eco-t">${ecoE(e.d.slice(8))}</span> ${ecoE(e.n.split(" (")[0])} ${ecoSt(e.st)}</li>`).join("")||`<li class="sm mut">no high-impact releases (filters)</li>`}</ul>${H.filter(h=>h.d.slice(0,7)===ym).map(h=>`<div class="sm mut">Holiday ${ecoE(h.d.slice(8))}: ${ecoE(h.n)}</div>`).join("")}</div>`}).join("")}</div>`}
function ecoStrip(now){const a=ECO.iso(now||new Date()),b=ECO.iso(ECO.add(ECO.p(a),14));const L=ECO.range(a,b,e=>e.imp==="H");
 return`<div class="eco-strip" role="list" aria-label="High-impact releases in the next 14 days">${L.length?L.map(e=>`<button type="button" role="listitem" class="eco-chipb" data-ecocard="${ecoE(e.id)}"><b>${ecoE(ecoDay(e.d))}</b><span>${ecoE(e.n.split(" (")[0])}</span><span class="sm">${ecoTime(e.t)} · ${e.st==="c"?"confirmed":"projected"}</span></button>`).join(""):`<span class="sm mut">No high-impact releases in the next 14 days.</span>`}</div>`}
function ecoCard(r,now){const x=ECO.reading(r.id);const has=ECO.has(x);const nx=ECO.next(r.id);const cons=(store.get("eco_cons",{})||{})[r.id]||"";const jo=ECO.justOut(r.id,now);const sg=jo?ECO.suggest(r.id,now):"";
 const url=RFX.safeUrl(r.url),surl=has?RFX.safeUrl(x.url):"";const hist=has&&Array.isArray(x.hist)?x.hist.filter(v=>v!=null&&isFinite(+v)).map(Number):[];
 const grp=r.f&&r.f[0]?ecoGrpOf(r.f[0]):"";
 return`<article class="eco-card" id="eco_${ecoE(r.id)}" data-cat="${ecoE(r.cat)}"><header><div><b>${ecoE(r.n)}</b><div class="sm mut">${url?`<a href="${ecoE(url)}" target="_blank" rel="noopener">${ecoE(r.ag)}</a>`:ecoE(r.ag)} · ${ecoE(r.cat)}</div></div>${ecoImp(r.imp)}</header>
 <div class="eco-kv"><span>When</span><span>${ecoE(r.pat)} · ${ecoTime(r.t)}<br><span class="sm mut">${ecoE(r.patSrc)}</span></span>
 <span>Next</span><span>${nx?`<b>${ecoE(ecoDay(nx.d))}</b> ${ecoSt(nx.st)}${nx.st==="p"?` <span class="sm mut">projected — check the agency calendar</span>`:nx.src?` <span class="sm mut">${ecoE(nx.src)}</span>`:""}`:`<span class="eco-flag">⚑ not projectable — check the ${url?`<a href="${ecoE(url)}" target="_blank" rel="noopener">agency calendar</a>`:"agency calendar"}</span>`}</span>
 <span>Latest</span><span>${has?`<b>${ecoE(ECO.fmtV(x))}</b>${x.period?` · ${ecoE(x.period)}`:""}${x.rel?` · released ${ecoE(x.rel)}`:""}${x.basis?`<br><span class="sm mut">${ecoE(x.basis)}</span>`:""}`:`<span class="eco-flag">⚑ not available — ${ecoE((x&&x.src)||r.ag)}</span>`}</span>
 <span>Prior</span><span>${has&&x.prev!=null&&isFinite(+x.prev)?ecoE(ECO.fmtV({v:x.prev,unit:x.unit}))+(x.prevPeriod||x.prevDate?` · ${ecoE(x.prevPeriod||x.prevDate)}`:""):`<span class="sm mut">—</span>`}</span></div>
 ${hist.length>1&&typeof rfxSpark==="function"?rfxSpark(hist,{label:r.n}):""}
 ${sg?`<p class="eco-sg">${ecoE(sg)}</p>`:""}
 <details><summary>How it moves rates</summary><p class="sm">${ecoE(r.how)}</p><p class="sm"><b>Hotter / stronger:</b> ${ecoE(r.hot)}</p><p class="sm"><b>Cooler / weaker:</b> ${ecoE(r.cool)}</p><p class="sm mut">Importance ${ecoE(r.imp)}: ${ecoE(ECO.IMP_RULES[r.imp])}</p></details>
 <label class="eco-cons sm"><span>Your consensus note (user-entered ⚑ — not verified)</span><input type="text" maxlength="40" data-ecocons="${ecoE(r.id)}" value="${ecoE(cons)}" placeholder="optional"></label>
 <div class="eco-foot sm">${surl?`<a href="${ecoE(surl)}" target="_blank" rel="noopener">Source</a>`:""}${grp?` <button type="button" class="btn ghost sm" data-ecofactor="${ecoE(grp)}">Factor card: ${ecoE(grp)} →</button>`:""}</div></article>`}
function ecoCards(s,now){const L=ECO.R.filter(r=>(!s.cat||r.cat===s.cat)&&(!s.imp||r.imp===s.imp));
 return ECO.CATS.filter(c=>L.some(r=>r.cat===c)).map((c,i)=>`<details class="eco-cat" ${i===0||s.cat?"open":""}><summary><b>${ecoE(c)}</b> <span class="sm mut">${L.filter(r=>r.cat===c).length} reports</span></summary><div class="eco-grid">${L.filter(r=>r.cat===c).map(r=>ecoCard(r,now)).join("")}</div></details>`).join("")}
function ecoBody(s,now){now=now||new Date();const[a,b]=ECO.viewRange(s,now);const L=ECO.range(a,b,ECO.filt(s));const C=ECO.confirmed();const yrs=ECO.YEARS;
 const asOf=ECO.cal&&ECO.cal.at?new Date(ECO.cal.at).toLocaleString():"";
 return`<div id="eco_root"><div class="eco-status sm"><span>Calendar: <b>${C.length}</b> confirmed dates from agency schedules${asOf?` (saved ${ecoE(asOf)})`:" (database not loaded — projections only)"} · everything else is <b>projected</b> from each report's rule with OPM holiday shifts.</span> <a href="https://us.econoday.com/" target="_blank" rel="noopener">Econoday calendar ↗</a></div>
 <h4 class="eco-h">High-impact, next 14 days</h4>${ecoStrip(now)}
 <h4 class="eco-h">${ecoE(ECO.viewName(s,now))}</h4>${s.view==="year"?ecoYear(+a.slice(0,4),s):ecoList(L)}
 <div class="row eco-x" style="gap:6px;flex-wrap:wrap;margin:8px 0"><button class="btn sm" type="button" data-ecoexp="csv">Export this view (CSV)</button><button class="btn sm" type="button" data-ecoexp="ics">Export this view (.ics)</button><button class="btn ghost sm" type="button" data-ecoexp="ics5">All ${yrs[1]}–${yrs[yrs.length-1]} (.ics)</button><button class="btn ghost sm" type="button" data-ecoexp="csv5">All ${yrs[1]}–${yrs[yrs.length-1]} (CSV)</button></div><div class="sm" id="eco_msg" role="status" aria-live="polite"></div>
 <h4 class="eco-h">Reports</h4>${ecoCards(s,now)}
 <details class="eco-rules"><summary>How dates, importance and readings work</summary><ul class="sm">
 <li><b>Confirmed</b> dates come only from official agency schedules (BEA, Census, Fed Board FOMC/G.17, Treasury TIC and auction schedules) saved in the database; the daily refresh promotes projected dates to confirmed as agencies publish.</li>
 <li><b>Projected</b> dates apply each report's documented or observed rule (e.g. jobs: third Friday after the week containing the 12th) and shift around OPM federal holidays. Agencies move dates — always check the agency calendar.</li>
 <li>Econoday is used only to cross-check near-term dates; where it differs, the agency date wins and the difference is flagged.${ECO.cal&&ECO.cal.checked&&ECO.cal.checked.econoday?" "+ecoE(ECO.cal.checked.econoday):""}${ECO.cal&&Array.isArray(ECO.cal.diffs)&&ECO.cal.diffs.length?` <b>⚑ ${ECO.cal.diffs.length} difference(s) flagged.</b>`:""}</li>
 <li><b>Importance:</b> ${Object.entries(ECO.IMP_RULES).map(([k,v])=>ecoE(v)).join(" ")}</li>
 <li>No consensus forecasts are shown. A consensus you type is stored only in this browser and flagged ⚑.</li>
 <li>Readings come from the database (or the linked factor card); a missing value shows "not available" with ⚑. Nothing is estimated. Educational, not a forecast.</li></ul></details></div>`}
(function(){if(typeof ADV_T==="undefined"||ADV_T.some(x=>x.id==="econreports"))return;const now=new Date();
 ADV_T.push({id:"econreports",g:"Rate & Lock",n:"Economic Reports",kw:"economic reports calendar release dates cpi pce jobs report payrolls fomc gdp retail sales ism auctions econoday 5 year calendar when does schedule",
  d:()=>({view:"week",cat:"",imp:"",st:"",y:now.getFullYear(),m:now.getMonth()+1}),
  f:s=>`<div class="adv-form"><div class="adv-sec">View</div>${advF("view","Show",s.view,{sel:[["week","This week"],["next","Next week"],["month","Month"],["year","Year"]]})}${advF("y","Year",s.y,{sel:ECO.YEARS.map(y=>[y,String(y)])})}${advF("m","Month",s.m,{sel:ECO_MN.map((m,i)=>[i+1,m])})}
   <div class="adv-sec">Filters</div>${advF("cat","Category",s.cat,{sel:[["","All"]].concat(ECO.CATS.map(c=>[c,c]))})}${advF("imp","Impact",s.imp,{sel:[["","All"],["H","High"],["M","Medium"],["L","Low"]]})}${advF("st","Status",s.st,{sel:[["","Confirmed + projected"],["c","Confirmed only"],["p","Projected only"]]})}</div>`,
  o:s=>ecoBody(s),
  b:s=>ecoBind(document.getElementById("eco_root"),s),
  txt:s=>{const[a,b]=ECO.viewRange(s);const L=ECO.range(a,b,ECO.filt(s));return"Economic reports — "+ECO.viewName(s)+"\n"+L.slice(0,60).map(e=>e.d+" "+(e.t||"")+" ET  "+e.n+" ["+e.imp+", "+ECO.stLabel(e.st)+"]").join("\n")+"\nEducational calendar; projected dates follow each report's usual pattern — check the agency calendar."}})})();
function ecoBind(root,s){if(!root)return;s=s||advS("econreports");
 $$("[data-ecocard]",root).forEach(b=>b.onclick=()=>{const id=b.dataset.ecocard;const r=ECO.byId(id);const c=document.getElementById("eco_"+id);if(c){const d=c.closest("details");if(d)d.open=true;c.scrollIntoView({block:"center",behavior:AX&&AX.rm&&AX.rm()?"auto":"smooth"});c.classList.add("eco-hl");setTimeout(()=>c.classList.remove("eco-hl"),1600)}});
 $$("[data-ecomonth]",root).forEach(b=>b.onclick=()=>{const v=Object.assign({},s,{view:"month",m:+b.dataset.ecomonth});store.set("adv_econreports",v);advGo("econreports")});
 $$("[data-ecofactor]",root).forEach(b=>b.onclick=()=>{store.set("rf_grp",b.dataset.ecofactor);advGo("ratefactors")});
 $$("[data-ecocons]",root).forEach(i=>i.onchange=()=>{const o=store.get("eco_cons",{})||{};const v=String(i.value||"").slice(0,40);if(v)o[i.dataset.ecocons]=v;else delete o[i.dataset.ecocons];store.set("eco_cons",o)});
 $$("[data-ecoexp]",root).forEach(b=>b.onclick=async()=>{const k=b.dataset.ecoexp;const all=/5$/.test(k);const[a,z]=all?[ECO.YEARS[1]+"-01-01",ECO.YEARS[ECO.YEARS.length-1]+"-12-31"]:ECO.viewRange(s);const L=ECO.range(a,z,ECO.filt(s));const ics=/ics/.test(k);const fn="economic-reports-"+a+"-to-"+z+(ics?".ics":".csv");const r=await ECO.save(fn,ics?ECO.ics(L):ECO.csv(L));const m=document.getElementById("eco_msg");if(m)m.textContent=r.msg+" ("+L.length+" releases)"})}
function ecoRepaint(){const r=document.getElementById("eco_root");if(!r)return;const s=advS("econreports");const w=document.createElement("div");w.innerHTML=ecoBody(s);r.replaceWith(w.firstElementChild);ecoBind(document.getElementById("eco_root"),s)}
(function(){if(document.getElementById("eco_css"))return;const c=document.createElement("style");c.id="eco_css";c.textContent=`
.eco-status{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;padding:8px 10px;border:1px solid var(--line);border-radius:10px;margin-bottom:8px}
.eco-h{margin:12px 0 6px}
.eco-strip{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scroll-snap-type:x mandatory;max-width:100%}
.eco-chipb{flex:0 0 auto;scroll-snap-align:start;display:flex;flex-direction:column;gap:2px;text-align:left;min-width:150px;max-width:190px;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--bad,#c0392b) 45%,var(--line));background:color-mix(in srgb,var(--bad,#c0392b) 8%,transparent);color:inherit;cursor:pointer;font:inherit}
.eco-chipb span{overflow-wrap:anywhere}
.eco-days{display:grid;gap:8px}
.eco-day{border:1px solid var(--line);border-radius:10px;padding:6px 10px}
.eco-day ul{list-style:none;margin:4px 0 0;padding:0}
.eco-ev{padding:4px 0;border-top:1px dashed var(--line);display:flex;flex-wrap:wrap;gap:4px 6px;align-items:baseline}
.eco-ev:first-child{border-top:0}
.eco-t{font-variant-numeric:tabular-nums;min-width:78px;color:var(--mut,#667)}
.eco-lnk{background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left;cursor:pointer;text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 35%,transparent);overflow-wrap:anywhere}
.eco-imp{font-size:11px;padding:1px 6px;border-radius:9px;border:1px solid var(--line);white-space:nowrap}
.eco-H{background:color-mix(in srgb,var(--bad,#c0392b) 16%,transparent);border-color:color-mix(in srgb,var(--bad,#c0392b) 50%,var(--line))}
.eco-M{background:color-mix(in srgb,var(--adv-gold,#c9a227) 18%,transparent)}
.eco-L{opacity:.85}
.eco-st{font-size:11px;padding:1px 6px;border-radius:9px;white-space:nowrap}
.eco-c{background:color-mix(in srgb,var(--good,#2e7d32) 16%,transparent)}
.eco-p{border:1px dashed var(--line)}
.eco-now{font-size:11px;padding:1px 6px;border-radius:9px;background:var(--adv-navy,#1f3a5f);color:#fff}
.eco-year{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
.eco-mo{border:1px solid var(--line);border-radius:10px;padding:6px 10px;min-width:0}
.eco-mo ul{list-style:none;margin:4px 0;padding:0;font-size:13px}
.eco-moh{display:flex;flex-direction:column;align-items:flex-start;background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer;text-align:left}
.eco-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin:8px 0}
.eco-card{border:1px solid var(--line);border-radius:12px;padding:10px;min-width:0;transition:box-shadow .3s}
.eco-card header{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.eco-card a{overflow-wrap:anywhere}
.eco-hl{box-shadow:0 0 0 3px var(--adv-gold,#c9a227)}
.eco-kv{display:grid;grid-template-columns:56px 1fr;gap:4px 8px;margin:8px 0;font-size:13px}
.eco-kv>span:nth-child(odd){color:var(--mut,#667)}
.eco-kv>span{min-width:0;overflow-wrap:anywhere}
.eco-flag{color:var(--bad,#b3261e)}
.eco-sg{font-size:13px;padding:6px 8px;border-left:3px solid var(--adv-gold,#c9a227);background:color-mix(in srgb,var(--adv-gold,#c9a227) 8%,transparent);margin:6px 0}
.eco-cons{display:flex;flex-direction:column;gap:2px;margin:6px 0}
.eco-cons input{max-width:100%;min-width:0}
.eco-foot{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.eco-cat>summary{cursor:pointer;padding:6px 0}
@media (max-width:600px){.eco-grid,.eco-year{grid-template-columns:1fr}.eco-t{min-width:66px}}
@media (prefers-reduced-motion:reduce){.eco-card{transition:none}}`;document.head.appendChild(c)})();
