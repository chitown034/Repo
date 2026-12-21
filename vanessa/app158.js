/* app158: Economic Reports guide — UI. Hooks the econreports tab (app154): a "How to read economic reports" primer with the
   rate-transmission chain, glossary, release-day playbook, search over reports + glossary, a month-at-a-glance "typical release week" chart,
   and on every report card: release rule in plain English (ET + PT), how to read it, what it means, and a DRAFT client talk track. */
const ecogE=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
ECO.weeks=(from,to,f)=>{const L=ECO.range(from,to,f);const by={};L.forEach(e=>{const w=Math.min(5,Math.ceil(+e.d.slice(8,10)/7));(by[e.id]=by[e.id]||[0,0,0,0,0,0])[w]++;by[e.id][0]++});return by};
function ecogWeekChart(s){const a=ECO.today(),b=ECO.iso(ECO.add(ECO.p(a),365));const W=ECO.weeks(a,b);const R=ECO.R.filter(r=>W[r.id]&&(!s.cat||r.cat===s.cat)&&(!s.imp||r.imp===s.imp)&&!/^(claims|mba|pmms|h41)$/.test(r.id));
 const cell=(n,t)=>{const p=t?n/t:0;return`<span class="ecog-c" style="--p:${p.toFixed(2)}" title="${n} of ${t}">${p>=0.5?"●":p>0?"·":""}</span>`};
 return`<details class="ecog-wk" open><summary><b>Month at a glance — typical release week</b> <span class="sm mut">share of each report's releases (next 12 months, confirmed + projected) that fall in days 1–7, 8–14, 15–21, 22–28, 29–31</span></summary>
 <div class="ecog-grid" role="table" aria-label="Typical release week by report"><div class="ecog-row ecog-hd" role="row"><span role="columnheader">Report</span>${["1–7","8–14","15–21","22–28","29+"].map(x=>`<span role="columnheader">${x}</span>`).join("")}</div>
 ${ECO.CATS.map(c=>{const rr=R.filter(r=>r.cat===c);return rr.length?`<div class="ecog-cat" role="row"><span role="cell">${ecogE(c)}</span></div>`+rr.map(r=>{const v=W[r.id];return`<div class="ecog-row" role="row"><span role="cell" class="ecog-n"><button type="button" class="eco-lnk" data-ecocard="${ecogE(r.id)}">${ecogE(r.n.split(" (")[0])}</button></span>${[1,2,3,4,5].map(i=>`<span role="cell">${cell(v[i],v[0])}</span>`).join("")}</div>`}).join(""):""}).join("")}</div>
 <p class="sm mut">Weekly releases (claims, MBA, PMMS, H.4.1) come out every week and are left out. Reports with no verified rule (⚑) appear only once confirmed dates are in the database.</p></details>`}
function ecogFlow(){const S=["Economic report","Fed & inflation expectations","10-yr Treasury yield","MBS prices & spread","Mortgage rates"];return`<div class="ecog-flow" role="img" aria-label="${ecogE(S.join(" leads to "))}">${S.map((x,i)=>`<span class="ecog-step" style="--i:${i}">${ecogE(x)}</span>${i<S.length-1?'<span class="ecog-arr" aria-hidden="true">→</span>':""}`).join("")}</div>`}
function ecogPrimer(){return`<section class="ecog-primer" id="ecog_primer"><h4 class="eco-h">How to read economic reports</h4>
 <div class="ecog-search"><label for="ecog_q" class="sm"><b>Search reports & glossary</b></label><input id="ecog_q" type="search" placeholder="e.g. CPI, jobs report, SAAR, how to read PCE" autocomplete="off"><span class="sm mut" id="ecog_n" aria-live="polite"></span><div id="ecog_hits" class="ecog-hits"></div></div>
 ${ecogFlow()}
 <ol class="sm ecog-steps"><li><b>Find the right number.</b> Headline vs core, m/m vs y/y, SAAR level vs change, and for surveys whether the index is above or below its line (50 or 0). Each card says which number to read first.</li>
 <li><b>Compare with expectations.</b> Markets move on the <i>surprise</i> (actual minus consensus), not the level. Check revisions to prior months too.</li>
 <li><b>Ask what it changes.</b> Does it shift the expected Fed path or inflation outlook? That's what moves the 10-yr Treasury, MBS prices and then lenders' rate sheets — usually within minutes for high-impact releases.</li>
 <li><b>Then tell the client facts, not forecasts.</b> Use the DRAFT talk track on each card; rates are illustrative averages, not quotes, with APR.</li></ol>
 <details class="ecog-gl"><summary><b>Glossary</b> <span class="sm mut">${ECO.GLOSS.length} terms</span></summary><dl>${ECO.GLOSS.map(([t,d])=>`<div data-ecog-s="${ecogE((t+" "+d).toLowerCase())}"><dt>${ecogE(t)}</dt><dd class="sm">${ecogE(d)}</dd></div>`).join("")}</dl></details>
 <details class="ecog-pb"><summary><b>Release-day playbook</b> <span class="sm mut">lock desk & client steps — no predictions</span></summary><ul class="sm">${ECO.PLAYBOOK.map(([h,t])=>`<li><b>${ecogE(h)}:</b> ${ecogE(t)}</li>`).join("")}</ul></details></section>`}
function ecogCardGuide(r){const g=ECO.guide(r.id);if(!g)return"";const nx=ECO.next(r.id);const ex=ECO.example(r.id);
 return`<div class="ecog-when sm"><b>When:</b> ${ecogE(ECO.ruleTxt(r))} · ${ecogE(ECO.tz(r.t))}${nx?` · next <b>${ecogE(nx.d)}</b> (${nx.st==="c"?"confirmed":"projected — check the agency calendar"})`:""}</div>
 <details class="ecog-d"><summary>How to read it</summary><ul class="sm"><li><b>Look at first:</b> ${ecogE(g.first)}</li><li><b>Consensus & surprise:</b> ${ecogE(g.consensus)}</li><li><b>Revisions:</b> ${ecogE(g.rev)}</li><li><b>Seasonal adjustment:</b> ${ecogE(g.sa)}</li>${g.quirks?`<li><b>Known quirks:</b> ${ecogE(g.quirks)}</li>`:""}<li><b>Hot or cool?</b> ${ecogE(g.hotRule)}</li></ul>
 <p class="sm ecog-ex"><b>Worked example:</b> ${ex?ecogE(ex):"No reading in the database yet — nothing to work through (⚑ not available)."}</p></details>
 <details class="ecog-d"><summary>What it means</summary><ul class="sm"><li><b>In plain English:</b> ${ecogE(g.mean)} ${ecogE(g.what)}</li><li><b>Why mortgage rates react:</b> ${ecogE(g.chain)}</li><li><b>Hotter:</b> ${ecogE(g.hot)} <b>Cooler:</b> ${ecogE(g.cool)}</li><li><b>Typical market sensitivity:</b> ${g.sens==="H"?"High":g.sens==="M"?"Medium":"Low"} — ${ecogE(g.sensTxt)}</li></ul>
 <details class="ecog-tt"><summary class="sm">Client talk track (DRAFT)</summary><pre class="lx1-pre ecog-pre">${ecogE(ECO.talk(r.id))}</pre><button type="button" class="btn ghost sm" data-ecogcopy="${ecogE(r.id)}">Copy talk track</button> <span class="sm mut">Copy only — nothing is sent.</span></details></details>`}
(function(){if(typeof ecoCard!=="function"||ecoCard.__g)return;
 const c0=ecoCard;ecoCard=function(r,now){const h=c0(r,now);const i=h.lastIndexOf("</article>");const s=`data-ecog-s="${ecogE((r.id+" "+r.n+" "+r.ag+" "+r.cat+" "+(ECO.ALIAS[r.id]||"")).toLowerCase())}"`;const h2=h.replace('<article class="eco-card"','<article '+s+' class="eco-card"');return i<0?h2:h2.slice(0,h2.lastIndexOf("</article>"))+ecogCardGuide(r)+"</article>"};ecoCard.__g=1;
 const b0=ecoBody;ecoBody=function(s,now){const h=b0(s,now);const k='<h4 class="eco-h">Reports</h4>';return h.replace('<div id="eco_root">','<div id="eco_root">'+ecogPrimer()).replace(k,ecogWeekChart(s||{})+k)};
 const d0=ecoBind;ecoBind=function(root,s){d0(root,s);if(!root)return;
  $$("[data-ecogcopy]",root).forEach(b=>b.onclick=()=>copy(ECO.talk(b.dataset.ecogcopy)));
  const q=$("#ecog_q",root),n=$("#ecog_n",root),hits=$("#ecog_hits",root);if(!q)return;
  const run=()=>{const v=String(q.value||"").trim().toLowerCase();if(!v){n.textContent="";hits.innerHTML="";$$("[data-ecog-s]",root).forEach(e=>e.hidden=false);return}
   const R=ECO.find(v).slice(0,8);const G=ECO.GLOSS.filter(([t,d])=>(t+" "+d).toLowerCase().includes(v.replace(/^(what is|what's)\s+(a |an |the )?/,"")));
   $$(".ecog-gl [data-ecog-s]",root).forEach(e=>e.hidden=!G.some(([t])=>e.dataset.ecogS.startsWith(t.toLowerCase())));$$(".eco-card[data-ecog-s]",root).forEach(c=>c.hidden=!R.some(r=>"eco_"+r.id===c.id));if(G.length){const d=$(".ecog-gl",root);if(d)d.open=true}
   n.textContent=R.length+" report"+(R.length===1?"":"s")+", "+G.length+" glossary term"+(G.length===1?"":"s");
   hits.innerHTML=R.map(r=>`<button type="button" class="eco-chipb ecog-hit" data-ecocard="${ecogE(r.id)}"><b>${ecogE(r.n.split(" (")[0])}</b><span class="sm">${ecogE(ECO.ruleTxt(r))}</span></button>`).join("");
   $$("[data-ecocard]",hits).forEach(b=>b.onclick=()=>{const c=document.getElementById("eco_"+b.dataset.ecocard);if(c){const d=c.closest("details");if(d)d.open=true;$$("details.ecog-d",c).forEach(x=>x.open=true);c.scrollIntoView({block:"start",behavior:AX&&AX.rm&&AX.rm()?"auto":"smooth"});c.classList.add("eco-hl");setTimeout(()=>c.classList.remove("eco-hl"),1600)}})};
  let t=0;q.oninput=()=>{clearTimeout(t);t=setTimeout(run,120)};
  try{const pre=store.get("eco_q","");if(pre){q.value=pre;store.set("eco_q","");run()}}catch(e){}};
 if(typeof ecoRepaint==="function"&&document.getElementById("eco_root"))ecoRepaint()})();
(function(){if(document.getElementById("ecog_css"))return;const c=document.createElement("style");c.id="ecog_css";c.textContent=`
.ecog-primer{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px}
.ecog-search{display:flex;flex-direction:column;gap:4px;margin:4px 0 10px}.ecog-search input{width:100%;max-width:520px;min-width:0;box-sizing:border-box}
.ecog-hits{display:flex;gap:8px;overflow-x:auto;max-width:100%;padding-bottom:4px}.ecog-hit{border-color:var(--line)!important;background:transparent!important}
.ecog-flow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0}
.ecog-step{padding:6px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--adv-navy,#1f3a5f) 40%,var(--line));background:color-mix(in srgb,var(--adv-navy,#1f3a5f) calc(6% + var(--i)*4%),transparent);font-size:13px;animation:ecogIn .4s ease-out both;animation-delay:calc(var(--i)*80ms)}
.ecog-arr{color:var(--mut,#667)}
@keyframes ecogIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.ecog-steps{padding-left:20px;margin:6px 0}.ecog-steps li{margin:4px 0}
.ecog-gl dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:6px 14px;margin:6px 0}.ecog-gl dt{font-weight:700}.ecog-gl dd{margin:0}
.ecog-gl [hidden],.ecog-pb [hidden]{display:none}
.ecog-wk{margin:10px 0}.ecog-grid{display:grid;gap:2px;margin-top:6px;font-size:13px}
.ecog-row{display:grid;grid-template-columns:minmax(0,1fr) repeat(5,36px);gap:2px;align-items:center}
.ecog-hd span{font-size:11px;color:var(--mut,#667);text-align:center}.ecog-hd span:first-child{text-align:left}
.ecog-cat span{display:block;font-weight:700;margin-top:6px}
.ecog-n{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ecog-c{display:block;height:20px;border-radius:4px;text-align:center;line-height:20px;font-size:11px;background:color-mix(in srgb,var(--adv-gold,#c9a227) calc(var(--p)*80%),transparent);border:1px solid color-mix(in srgb,var(--line) 70%,transparent)}
.ecog-when{margin:6px 0;padding:6px 8px;border-radius:8px;background:color-mix(in srgb,var(--adv-navy,#1f3a5f) 6%,transparent);overflow-wrap:anywhere}
.ecog-d{margin:4px 0}.ecog-d>summary{cursor:pointer;font-weight:600;font-size:13px}.ecog-d ul{padding-left:18px;margin:4px 0}.ecog-d li{margin:3px 0;overflow-wrap:anywhere}
.ecog-ex{padding:6px 8px;border-left:3px solid var(--adv-gold,#c9a227);overflow-wrap:anywhere}
.ecog-pre{white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;border:1px solid var(--line);border-radius:8px;padding:8px;font-size:12px}
.eco-card [hidden]{display:none}
@media (max-width:600px){.ecog-row{grid-template-columns:minmax(0,1fr) repeat(5,30px)}}
@media (prefers-reduced-motion:reduce){.ecog-step{animation:none}}`;document.head.appendChild(c)})();
