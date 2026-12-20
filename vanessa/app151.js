/* app151: Rate-factors center — UI inside Loan Advisor › Factors Driving Rates (wraps the app111 tab via hooks; app111 is unchanged).
   Adds, above the existing decomposition / simulator / calendar / explainer:
   · status bar (source, as-of, last refresh, stale count, Refresh now)  · pressure board (weighted ↑/↓/neutral by group, animated needle)
   · factor cards by group (value, date, source link, change vs prior, sparkline, gauge, "how it moves mortgage rates", "what today's reading suggests")
   · lender-side factors (educational, no compensation)  · pass-through explainer (10-yr + MBS spread → rate sheet) with cited / illustrative figures
   · the documented gauge rules. "Your rate vs the average" lives in app152. */
const rfxE=s=>typeof esc==="function"?esc(s):String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function rfxSpark(vals,o={}){const v=(vals||[]).map(Number).filter(isFinite);if(v.length<2)return"";const W=o.w||120,H=o.h||30,p=2;const mn=Math.min(...v),mx=Math.max(...v),rg=mx-mn||1;
 const pts=v.map((y,i)=>[p+i*(W-2*p)/(v.length-1),H-p-(y-mn)*(H-2*p)/rg]);const d=pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join("");const last=pts[pts.length-1];
 return`<svg class="rfx-spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${rfxE(o.label||"recent history")}: ${rfxE(v[0])} to ${rfxE(v[v.length-1])}"><path class="rfx-sp-line ax-fade" d="${d}" fill="none" stroke="${o.color||"var(--ax-c1)"}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.6" fill="${o.color||"var(--ax-c1)"}"/></svg>`}
function rfxChip(p){const c=p===1?"up":p===-1?"dn":p===0?"nu":"na";return`<span class="rfx-g ${c}" title="${rfxE(RFX.dirTxt(p))}">${p===1?"↑":p===-1?"↓":p===0?"→":"⚑"} ${rfxE(RFX.dirTxt(p))}</span>`}
function rfxCard(c,now){const r=RFX.read(c.id);const has=RFX.has(r);const g=RFX.gauge(c.id,r);const st=has&&RFX.stale(c.id,now,r);const url=RFX.safeUrl(r&&r.url);const ch=RFX.chgTxt(r);
 const val=has?`<b class="rfx-v">${rfxE(RFX.fmt(r,c.id))}</b>`:`<b class="rfx-v na">not available</b>`;
 const meta=has?`<div class="rfx-m">${rfxE(r.date||"")}${r.from==="snapshot"?" · page snapshot":r.from==="ccfeed"?" · Claude Code rates feed":""}${st?` <span class="rfx-stale" title="Older than this series' normal ${rfxE((RFX.CAD[c.cad]||[])[0]||"")} cadence">stale</span>`:""}</div>`:`<div class="rfx-m">⚑ ${rfxE(r&&r.note?r.note:"no reading in the database yet")}</div>`;
 const chg=has&&ch?`<div class="rfx-c">${rfxE(ch)} <span class="mut">${rfxE(r.basis||(r.prevDate?"vs "+r.prevDate:""))}</span></div>`:has&&r.basis?`<div class="rfx-c mut">${rfxE(r.basis)}</div>`:"";
 const sp=has&&Array.isArray(r.hist)&&r.hist.length>1?rfxSpark(r.hist,{label:c.n}):"";
 const src=`<div class="rfx-s">Source: ${url?`<a href="${rfxE(url)}" target="_blank" rel="noopener">${rfxE((r&&r.src)||c.n)}</a>`:rfxE((r&&r.src)||"—")}</div>`;
 return`<div class="rfx-card" data-g="${rfxE(c.g)}" id="rfx_${c.id}"><div class="rfx-h"><span class="rfx-n">${rfxE(c.n)}</span>${c.w>0?rfxChip(g.p):`<span class="rfx-g nu" title="shown for context, not scored">context</span>`}</div>
  <div class="rfx-row">${val}${sp}</div>${meta}${chg}
  <details class="rfx-d"><summary>How it moves mortgage rates</summary><p>${rfxE(c.how)}</p><p class="mut"><b>Lag:</b> ${rfxE(c.lag)} · <b>Cadence:</b> ${rfxE((RFX.CAD[c.cad]||[])[0]||"")}</p></details>
  <p class="rfx-sug"><b>What today's reading suggests:</b> ${rfxE(RFX.suggest(c.id,r,g))}</p>${src}</div>`}
function rfxBoard(B){const max=Math.max(1,B.tot);const ang=Math.max(-90,Math.min(90,B.net/max*90*2.2));
 return`<div class="rfx-board"><div class="rfx-dial" role="img" aria-label="Pressure board: net ${B.net} on a scale of ±${B.tot}; ${B.tilt==="up"?"tilts toward upward pressure":B.tilt==="down"?"tilts toward downward pressure":"balanced"}">
  <svg viewBox="0 0 200 112" width="200" height="112"><path d="M10 100 A90 90 0 0 1 190 100" fill="none" stroke="var(--line,#cbd5e1)" stroke-width="14"/><path d="M10 100 A90 90 0 0 1 70 15" fill="none" stroke="var(--good,#16a34a)" stroke-width="14" opacity=".55"/><path d="M130 15 A90 90 0 0 1 190 100" fill="none" stroke="var(--bad,#dc2626)" stroke-width="14" opacity=".55"/>
  <g class="rfx-needle" style="--a:${ang.toFixed(1)}deg"><line x1="100" y1="100" x2="100" y2="22" stroke="var(--ink,#0f172a)" stroke-width="3" stroke-linecap="round"/></g><circle cx="100" cy="100" r="6" fill="var(--ink,#0f172a)"/><text x="12" y="111" font-size="10" fill="currentColor">↓ rates</text><text x="150" y="111" font-size="10" fill="currentColor">↑ rates</text></svg>
  <div class="rfx-tilt ${B.tilt}">${B.tilt==="up"?"Tilts ↑ (more upward pressure)":B.tilt==="down"?"Tilts ↓ (more downward pressure)":"Balanced"}</div><div class="sm mut">net ${B.net>0?"+":""}${B.net} of ±${B.tot} weighted points</div></div>
  <div class="rfx-bk"><div class="rfx-cnt"><span class="rfx-g up">↑ ${B.up.length}</span><span class="rfx-g dn">↓ ${B.dn.length}</span><span class="rfx-g nu">→ ${B.nu.length}</span><span class="rfx-g na">⚑ ${B.none.length} no reading</span></div>
  ${B.groups.map(x=>{const w=Math.min(50,Math.abs(x.net)*8);return`<div class="rfx-gb"><span>${rfxE(x.g)}</span><div class="rfx-bar"><i class="${x.net>0?"up":x.net<0?"dn":"nu"} ax-go" style="${x.net>=0?"left:50%":"right:50%"};width:${w}%"></i></div><b>${x.net>0?"+":""}${x.net}</b></div>`}).join("")}
  <p class="sm mut" style="margin:6px 0 0">Each scored factor adds its weight × (+1 ↑, −1 ↓, 0 neutral) using the rules below. It summarizes today's readings; it is educational and not a forecast.</p></div></div>`}
RFX.passThrough=()=>{const t=RFX.read("t10"),p=RFX.read("pmms30"),sp=RFX.read("spread"),gf=RFX.read("gfee"),my=RFX.read("mbsy"),u=RFX.read("umbs");const H=(RFX.read("pmms30")||{}).hist,S=(RFX.read("spread")||{}).hist;
 let beta=null,n=0;if(Array.isArray(H)&&Array.isArray(S)&&H.length===S.length&&H.length>5){const dP=[],dT=[];for(let i=1;i<H.length;i++){const a=H[i]-H[i-1],b=(H[i]-S[i])-(H[i-1]-S[i-1]);if(isFinite(a)&&isFinite(b)){dP.push(a);dT.push(b)}}n=dP.length;const mP=dP.reduce((a,b)=>a+b,0)/n,mT=dT.reduce((a,b)=>a+b,0)/n;let cv=0,vr=0;for(let i=0;i<n;i++){cv+=(dP[i]-mP)*(dT[i]-mT);vr+=(dT[i]-mT)**2}beta=vr>0?cv/vr:null}
 return{t:RFX.has(t)?+t.v:null,pm:RFX.has(p)?+p.v:null,sp:RFX.has(sp)?+sp.v:null,gf:RFX.has(gf)?+gf.v:null,my:RFX.has(my)?+my.v:null,umbs:RFX.has(u)?+u.v:null,beta,n}};
function rfxPass(){const P=RFX.passThrough();const f=(x,d=2)=>x!=null&&isFinite(x)?(+x).toFixed(d)+"%":"⚑ n/a";
 return`<div class="rfx-pass"><h4 style="margin:0 0 6px">How the 10-yr and the MBS spread reach your rate sheet</h4>
 <ol class="rfx-steps"><li><b>10-yr Treasury</b> ${f(P.t)} — the benchmark investors compare mortgage bonds with.</li>
 <li><b>+ MBS spread</b> → current-coupon MBS yield ${P.my!=null?f(P.my):"⚑ not available (no free primary source)"}. Investors' pay for prepayment risk and rate volatility.</li>
 <li><b>+ guarantee fee</b> — GSE average ${P.gf!=null?P.gf.toFixed(1)+" bp/yr":"⚑"} (FHFA, 2024 acquisitions; includes the 10 bp TCCA fee), <b>+ servicing strip</b> (illustrative: about 0.25%/yr) <b>+ lender costs, margin and hedging</b> (varies; not shown).</li>
 <li><b>= note rate</b>. The survey average (PMMS) was ${f(P.pm)}, ${P.sp!=null?P.sp.toFixed(2)+" pts":"⚑"} over the 10-yr.</li>
 <li><b>Rate sheet</b>: lenders price each note rate off TBA MBS prices (UMBS 6.0 ${P.umbs!=null?P.umbs.toFixed(2):"⚑"}). When MBS prices fall, every rate on the sheet costs more points — illustrative rule of thumb: about 0.5–0.6 point of price per 0.125% of rate near par; it varies by coupon and market.</li></ol>
 <p class="sm"><b>Pass-through.</b> By construction (rate = 10-yr + spread), a 10-yr move passes one-for-one into mortgage rates only if the spread holds still. ${P.beta!=null?`Over the last ${P.n} weekly changes, PMMS moved about <b>${P.beta.toFixed(2)}</b> × the 10-yr's move (our calculation: regression of weekly PMMS changes on 10-yr changes, Freddie Mac PMMS and U.S. Treasury par yields).`:"Not enough weekly history in the database to estimate the recent pass-through."} Historical PMMS − 10-yr spread averages: 1.66 pts (1990–2019), 2.42 pts (2023–2026) — our calculation from Freddie Mac PMMS and Treasury data (see sources below).</p>
 <p class="sm mut">Figures labeled illustrative are teaching round numbers, not market data. Rates are illustrative averages, not quotes.</p></div>`}
function rfxStatus(now){const D=RFX.doc;const at=D&&D.at?new Date(+D.at):null;const n=RFX.CAT.filter(c=>RFX.stale(c.id,now)).length;const fails=D&&Array.isArray(D.failed)?D.failed:[];
 return`<div class="rfx-status"><div><b>${RFX.src==="db"?"Live database feed":"No database feed in this view"}</b> <span class="sm mut">${at?"last refresh "+rfxE(at.toLocaleString([],{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"}))+(D.by?" · "+rfxE(D.by):""):rfxE(RFX.err||"waiting for the database")+" — showing the page snapshot where it has a value; everything else is ⚑ not available."}</span>
  ${n?` <span class="rfx-stale">${n} stale</span>`:""}${fails.length?`<div class="sm mut">Sources not reachable at the last refresh: ${fails.map(rfxE).join("; ")}</div>`:""}</div>
  <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" type="button" id="rfx_refresh">Refresh now</button><button class="btn ghost sm" type="button" data-rfxgo="econreports">Economic reports →</button></div><div class="sm" id="rfx_msg" role="status" aria-live="polite"></div></div>`}
function rfxCenter(now){now=now||new Date();const B=RFX.board(now);const sel=store.get("rf_grp","All");const G=["All",...RFX.GROUPS];
 const cards=RFX.CAT.filter(c=>sel==="All"||c.g===sel);
 return`<div id="rfx_center"><div class="adv-sec" style="margin-top:0">Live rate-factors center</div>${rfxStatus(now)}${rfxBoard(B)}
 <div class="rfx-filt" role="group" aria-label="Filter factors by group">${G.map(g=>`<button type="button" class="ax-btn ${g===sel?"on":""}" data-rfxg="${rfxE(g)}" aria-pressed="${g===sel}">${rfxE(g)}</button>`).join("")}</div>
 ${(sel==="All"?RFX.GROUPS:[sel]).map(g=>{const L=cards.filter(c=>c.g===g);if(g==="Lender-side")return`<h4 class="rfx-gh">Lender-side factors <span class="sm mut">(educational — no compensation shown or used)</span></h4><div class="rfx-grid">${RFX.LENDER.map(([n,t,f])=>`<div class="rfx-card"><div class="rfx-h"><span class="rfx-n">${rfxE(n)}</span><span class="rfx-g nu">context</span></div><p class="sm" style="margin:4px 0">${rfxE(t)}</p><button type="button" class="ax-btn" data-rfxjump="${f}">Related card →</button></div>`).join("")}</div>`;
  return L.length?`<h4 class="rfx-gh">${rfxE(g)}</h4><div class="rfx-grid">${L.map(c=>rfxCard(c,now)).join("")}</div>`:""}).join("")}
 ${rfxPass()}
 <details class="lx-src"><summary>How the gauges work (rules)</summary><ul>${Object.entries(RFX.RULES).map(([k,v])=>`<li><b>${rfxE(k)}</b> — ${rfxE(v)}</li>`).join("")}<li><b>stale</b> — a reading is marked stale when the days since it was published exceed its cadence: daily 4, weekly 10, weekly-with-lag 14, monthly 40, quarterly 100, annual 400.</li><li><b>weights</b> — 10-yr 3; Fed policy, dots, inflation (CPI, core CPI, PCE, core PCE), payrolls, unemployment, term premium, spreads, MBS price, MOVE 2; others 1; context cards 0.</li></ul></details>
 <div id="rfx_you"></div></div>`}
RFX.bindCenter=root=>{if(!root)return;$$("[data-rfxg]",root).forEach(b=>b.onclick=()=>{store.set("rf_grp",b.dataset.rfxg);RFX.repaint()});
 $$("[data-rfxjump]",root).forEach(b=>b.onclick=()=>{store.set("rf_grp","All");RFX.repaint();const e=document.getElementById("rfx_"+b.dataset.rfxjump);if(e){e.scrollIntoView({behavior:AX.rm()?"auto":"smooth",block:"center"});e.classList.add("rfx-hl");setTimeout(()=>e.classList.remove("rfx-hl"),1600)}});
 $$("[data-rfxgo]",root).forEach(b=>b.onclick=()=>advGo(b.dataset.rfxgo));
 const r=$("#rfx_refresh",root);if(r)r.onclick=async()=>{r.disabled=true;r.textContent="Refreshing…";const q=await RFX.requestRefresh();await RFX.load();RFX.repaint();const m=$("#rfx_msg");if(m)m.textContent=q.msg};
 if(typeof RFX.bindYou==="function")RFX.bindYou()};
RFX.repaint=()=>{const c=document.getElementById("rfx_center");if(c){const w=document.createElement("div");w.innerHTML=rfxCenter();c.replaceWith(w.firstElementChild);RFX.bindCenter(document.getElementById("rfx_center"))}if(typeof rfxWidgetPaint==="function")rfxWidgetPaint();if(typeof ecoRepaint==="function")ecoRepaint()};
/* hook into the app111 tab */
(function(){const t=ADV_T.find(x=>x.id==="ratefactors");if(!t||t.__rfx)return;const o0=t.o,b0=t.b;t.__rfx=1;
 t.o=s=>rfxCenter()+`<div class="adv-sec">Decomposition, simulator, calendar &amp; explainer</div>`+o0(s);
 t.b=(s,re,save)=>{b0&&b0(s,re,save);RFX.bindCenter(document.getElementById("rfx_center"))};
 t.kw=(t.kw||"")+" live pressure board gauges term premium breakeven tips real yield dot plot balance sheet h.4.1 ppi wages claims jolts retail ism housing starts permits case-shiller fhfa hpi deficit auctions move vix credit spreads dollar bund jgb gilt g-fee llpa lender capacity margins hedging your rate vs average"})();
(function(){if(document.getElementById("rfx_css"))return;const c=document.createElement("style");c.id="rfx_css";c.textContent=`
.rfx-status{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:6px 0 10px}
.rfx-board{display:flex;gap:14px;flex-wrap:wrap;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:10px}
.rfx-dial{text-align:center;flex:0 0 auto}.rfx-dial svg{max-width:100%;height:auto;color:var(--mut,#64748b)}
.rfx-needle{transform-origin:100px 100px;transform:rotate(var(--a));transition:transform .9s cubic-bezier(.2,.8,.2,1)}
@media (prefers-reduced-motion:reduce){.rfx-needle{transition:none}}
.rfx-tilt{font-weight:700}.rfx-tilt.up{color:var(--bad,#dc2626)}.rfx-tilt.down{color:var(--good,#16a34a)}
.rfx-bk{flex:1 1 260px;min-width:0}.rfx-cnt{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}
.rfx-gb{display:grid;grid-template-columns:minmax(0,9.5em) 1fr 2.2em;gap:6px;align-items:center;font-size:12px;margin:2px 0}
.rfx-gb span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rfx-gb b{text-align:right}
.rfx-bar{position:relative;height:9px;background:var(--line,#e2e8f0);border-radius:6px;overflow:hidden}.rfx-bar::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--mut,#64748b)}
.rfx-bar i{position:absolute;top:0;bottom:0;border-radius:6px}.rfx-bar i.up{background:var(--bad,#dc2626)}.rfx-bar i.dn{background:var(--good,#16a34a)}.rfx-bar i.nu{background:var(--mut,#94a3b8)}
.rfx-g{display:inline-block;font-size:11px;font-weight:600;border-radius:999px;padding:1px 7px;white-space:nowrap;border:1px solid transparent}
.rfx-g.up{color:var(--bad,#b91c1c);background:color-mix(in srgb,var(--bad,#dc2626) 13%,transparent)}.rfx-g.dn{color:var(--good,#15803d);background:color-mix(in srgb,var(--good,#16a34a) 13%,transparent)}
.rfx-g.nu{color:var(--mut,#475569);background:color-mix(in srgb,var(--mut,#64748b) 12%,transparent)}.rfx-g.na{color:var(--warn,#b45309);border-color:color-mix(in srgb,var(--warn,#d97706) 45%,transparent)}
.rfx-filt{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.rfx-filt .ax-btn.on{outline:2px solid var(--adv-gold,#c9a227)}
.rfx-gh{margin:12px 0 6px}.rfx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
@media (max-width:600px){.rfx-grid{grid-template-columns:minmax(0,1fr)}}
.rfx-card{border:1px solid var(--line);border-radius:12px;padding:8px 10px;min-width:0;overflow-wrap:anywhere;transition:box-shadow .3s}
.rfx-card.rfx-hl{box-shadow:0 0 0 3px var(--adv-gold,#c9a227)}
.rfx-h{display:flex;justify-content:space-between;gap:6px;align-items:flex-start}.rfx-n{font-weight:600;font-size:13px}
.rfx-row{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:4px;min-width:0}.rfx-v{font-size:18px}.rfx-v.na{font-size:14px;color:var(--warn,#b45309)}
.rfx-spark{flex:0 0 auto;max-width:45%}.rfx-m,.rfx-c,.rfx-s{font-size:12px;margin-top:2px}.rfx-s{color:var(--mut,#64748b)}
.rfx-stale{font-size:11px;font-weight:700;color:var(--warn,#b45309);border:1px solid currentColor;border-radius:6px;padding:0 5px}
.rfx-d{margin-top:4px;font-size:12px}.rfx-d summary{cursor:pointer;color:var(--accent,#1d4ed8)}.rfx-d p{margin:4px 0}
.rfx-sug{font-size:12px;margin:4px 0}
.rfx-pass{border:1px solid var(--line);border-radius:12px;padding:10px;margin:12px 0}.rfx-steps{margin:0 0 6px;padding-left:20px;font-size:13px}.rfx-steps li{margin:3px 0}
`;document.head.appendChild(c)})();
