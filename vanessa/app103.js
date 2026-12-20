/* app103: Loan Advisor — shared visuals (animated SVG/HTML charts that respect prefers-reduced-motion), seeded Monte Carlo helpers,
   "shown once" consolidation (one Loan Advisor nav entry; the old Rent vs. Buy page folded into the Buy vs Rent tab; Calculators /
   Wealth & Debt / Refi Hunter point to the matching Loan Advisor tab; search lands on Loan Advisor tabs), a phone tool picker and
   the CMA Book "Coverage / Index" tab. Tools live in app104.js (CMA Lab) and app105.js (Private Client — financing side).
   Investment-property, 1031, tax-strategy and generational-wealth education live in the Wealth & Leverage Lab (#wealthlab).
   Nothing here fetches from the network; every chart is inline SVG or HTML. Estimates only — never a Loan Estimate. */
(function(){if(document.getElementById("ax_css"))return;const s=document.createElement("style");s.id="ax_css";s.textContent=`
:root{--ax-c1:#16325c;--ax-c2:#b8860b;--ax-c3:#0f7f74;--ax-c4:#b4441c;--ax-band:#16325c}
:root[data-theme=dark]{--ax-c1:#8fb3ff;--ax-c2:#e0b44c;--ax-c3:#4fd1c5;--ax-c4:#ff8a5c;--ax-band:#8fb3ff}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--ax-c1:#8fb3ff;--ax-c2:#e0b44c;--ax-c3:#4fd1c5;--ax-c4:#ff8a5c;--ax-band:#8fb3ff}}
.ax-chart{margin:6px 0 4px}.ax-chart svg{width:100%;height:auto;display:block;overflow:visible}
.ax-leg{display:flex;gap:6px 14px;flex-wrap:wrap;font-size:12px;color:var(--mut)}.ax-leg i{display:inline-block;width:14px;height:4px;border-radius:2px;vertical-align:middle;margin-right:4px}
.ax-hb{display:grid;grid-template-columns:minmax(90px,34%) 1fr auto;gap:4px 8px;align-items:center;font-size:12.5px}.ax-hb .lb{overflow-wrap:anywhere;min-width:0}.ax-hb .tr{position:relative;height:16px;background:var(--panel2);border-radius:4px;overflow:hidden;min-width:0}
.ax-hb .br{position:absolute;top:0;bottom:0;border-radius:4px;transform-origin:left center}.ax-hb .vl{font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
.ax-wf{display:grid;grid-template-columns:minmax(100px,36%) 1fr auto;gap:5px 8px;align-items:center;font-size:12.5px}.ax-wf .lb{min-width:0;overflow-wrap:anywhere}.ax-wf .tr{position:relative;height:18px;min-width:0}.ax-wf .br{position:absolute;top:0;bottom:0;border-radius:3px;transform-origin:left center}
.ax-wf .tot .br{outline:1px solid var(--ink)}.ax-wf .vl{font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
.ax-go{animation:axGrow .8s cubic-bezier(.2,.7,.2,1) both}@keyframes axGrow{from{transform:scaleX(0)}}
.ax-goy{transform-box:fill-box;transform-origin:center bottom;animation:axGrowY .8s cubic-bezier(.2,.7,.2,1) both}@keyframes axGrowY{from{transform:scaleY(0)}}
.ax-fade{animation:axFade 1s ease-out both}@keyframes axFade{from{opacity:0}}
.ax-seesaw g.beam{transition:transform .6s cubic-bezier(.2,.7,.2,1);transform-box:view-box;transform-origin:160px 74px}
.ax-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}
.ax-card{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--panel);min-width:0}.ax-card h4{margin:0 0 6px;font-size:13.5px}
.ax-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px}
.ax-col{border:1px solid var(--line);border-radius:10px;padding:8px;min-width:0;background:var(--panel)}.ax-col.best{border-color:var(--good);box-shadow:0 0 0 1px var(--good) inset}
.ax-col h4{margin:0 0 6px;font-size:13px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.ax-col .r{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:2px 0;border-bottom:1px dashed var(--line)}.ax-col .r b{font-variant-numeric:tabular-nums;text-align:right}
.ax-btn{border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:8px;padding:4px 10px;font-size:12.5px;cursor:pointer}.ax-btn:hover{border-color:var(--adv-navy)}.ax-btn:disabled{opacity:.5;cursor:default}
.ax-pill{display:inline-block;font-size:11px;padding:1px 8px;border-radius:99px;border:1px solid var(--line);margin:1px 2px;white-space:nowrap}
.ax-pill.ok{border-color:var(--good);color:var(--good)}.ax-pill.no{border-color:var(--bad);color:var(--bad)}.ax-pill.mid{border-color:var(--warn);color:var(--warn)}
.ax-syn{border:2px dashed var(--warn);border-radius:8px;padding:4px 8px;font-size:12px;color:var(--warn);font-weight:700;display:inline-block}
.ax-find{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}.ax-find input,.ax-find select{min-width:0;flex:1 1 160px;max-width:100%;box-sizing:border-box}
.ax-legacy{border-top:1px dashed var(--line);margin-top:14px;padding-top:8px}
.ax-tl{position:relative;padding-left:14px;border-left:2px solid var(--adv-navy);margin:6px 0}.ax-tl>div{margin:0 0 8px;font-size:12.5px}.ax-tl b{color:var(--adv-navy)}
.ax-rng{display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--mut);min-width:0}.ax-rng input{width:100%;box-sizing:border-box}
@media(max-width:600px){.adv-tabs.ax-compact .adv-grp:not(.ax-cur){display:none}.ax-hb,.ax-wf{grid-template-columns:minmax(70px,38%) 1fr auto}}
@media(prefers-reduced-motion:reduce){.ax-go,.ax-goy,.ax-fade{animation:none!important}.ax-seesaw g.beam{transition:none}}
`;document.head.appendChild(s)})();
/* ---------- shared helpers ---------- */
const AX={
 C:["var(--ax-c1)","var(--ax-c2)","var(--ax-c3)","var(--ax-c4)"],
 rm(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}},
 /* seeded PRNG (mulberry32) so simulations are repeatable and testable */
 rng(seed){let a=(seed>>>0)||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
 norm(r){let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)},
 pct(a,p){if(!a.length)return NaN;const s=[...a].sort((x,y)=>x-y),i=(s.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return s[lo]+(s[hi]-s[lo])*(i-lo)},
 fv(pv,pmt,r,n){r/=1200;return r?pv*Math.pow(1+r,n)+pmt*(Math.pow(1+r,n)-1)/r:pv+pmt*n},
 /* rate solver for the "loan triangle" (amount, payment, term → rate) */
 rate(P,pay,n){if(!(P>0)||!(pay>0)||pay*n<=P)return 0;let lo=0,hi=80;for(let i=0;i<100;i++){const m=(lo+hi)/2;ADV.pmt(P,m,n)>pay?hi=m:lo=m}return(lo+hi)/2},
 cpi(){const m=ADV.mkt(),t=String((m.housing||{}).cpi||"");const x=t.match(/([\d.]+)%\s*y\/y/);return x?{v:+x[1],src:t,asOf:String(m.asOf||"").split(" · ")[0]}:{v:null,src:"not in snapshot",asOf:""}},
 k(v){if(!isFinite(v))return"—";const a=Math.abs(v);return(v<0?"−":"")+(a>=1e6?"$"+(a/1e6).toFixed(a>=1e7?0:1)+"M":a>=1e3?"$"+Math.round(a/1e3)+"k":"$"+Math.round(a))},
 asOf(){return String(ADV.mkt().asOf||"").split(" · ")[0]||"not refreshed"},
/* narrower drawing width on phones so 12px chart labels stay readable */
 W(){try{return innerWidth<600?Math.max(340,Math.min(460,innerWidth+40)):640}catch(e){return 640}},
 n(v,d=0){v=+v;return isFinite(v)?v:d}
};
/* animated multi-series line / area / fan chart (inline SVG) */
function axChart(o){const W=AX.W(),h=o.h||230,pl=o.pl||66,pr=12,pt=14,pb=26;const S=o.series||[],B=o.bands||[],L=o.labels||[];
 const all=[...S.flatMap(s=>s.vals),...B.flatMap(b=>[...b.lo,...b.hi]),...(o.hlines||[]).map(x=>x.v)].filter(v=>isFinite(v));if(!all.length)return`<p class="adv-note">Nothing to chart yet.</p>`;
 let mn=o.zero===false?Math.min(...all):Math.min(0,...all),mx=Math.max(...all);if(mx===mn)mx=mn+1;const pad=(mx-mn)*0.04;if(o.zero===false)mn-=pad;mx+=pad;
 const n=Math.max(2,L.length||(S[0]&&S[0].vals.length)||2),X=i=>pl+i*(W-pl-pr)/(n-1),Y=v=>pt+(mx-v)*(h-pt-pb)/(mx-mn),fmt=o.fmt||AX.k;
 const path=v=>v.map((y,i)=>isFinite(y)?(i&&isFinite(v[i-1])?"L":"M")+X(i).toFixed(1)+" "+Y(y).toFixed(1):"").join(" ");
 const ticks=[0,.25,.5,.75,1].map(t=>mn+(mx-mn)*t);const every=Math.max(1,Math.ceil(n/8));
 return`<div class="ax-chart"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(o.aria||S.map(s=>s.name).join(", "))}">
 ${ticks.map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" stroke="var(--line)"/><text x="${pl-6}" y="${(Y(t)+4).toFixed(1)}" text-anchor="end" font-size="12" fill="var(--mut)">${esc(fmt(t))}</text>`).join("")}
 ${mn<0&&mx>0?`<line x1="${pl}" x2="${W-pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mut)" stroke-dasharray="3 3"/>`:""}
 ${L.map((l,i)=>i%every===0||i===n-1?`<text x="${X(i).toFixed(1)}" y="${h-7}" text-anchor="middle" font-size="12" fill="var(--mut)">${esc(l)}</text>`:"").join("")}
 ${B.map(b=>`<path class="ax-fade" d="${b.hi.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)).join(" ")} ${b.lo.map((v,i)=>[i,v]).reverse().map(([i,v])=>"L"+X(i).toFixed(1)+" "+Y(v).toFixed(1)).join(" ")} Z" fill="${b.color||"var(--ax-band)"}" opacity="${b.op||0.14}"/>`).join("")}
 ${S.filter(s=>s.area).map(s=>`<path class="ax-fade" d="${path(s.vals)} L${X(s.vals.length-1).toFixed(1)} ${Y(Math.max(mn,0)).toFixed(1)} L${X(0).toFixed(1)} ${Y(Math.max(mn,0)).toFixed(1)} Z" fill="${s.color}" opacity="${s.op||0.18}"/>`).join("")}
 ${(o.hlines||[]).map(x=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(x.v).toFixed(1)}" y2="${Y(x.v).toFixed(1)}" stroke="${x.color||"var(--adv-gold)"}" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${W-pr}" y="${(Y(x.v)-4).toFixed(1)}" text-anchor="end" font-size="12" fill="${x.color||"var(--adv-gold)"}">${esc(x.label||"")}</text>`).join("")}
 ${(o.marks||[]).map(m=>`<line x1="${X(m.x).toFixed(1)}" x2="${X(m.x).toFixed(1)}" y1="${pt}" y2="${h-pb}" stroke="${m.color||"var(--good)"}" stroke-dasharray="4 3"/><text x="${(X(m.x)+4).toFixed(1)}" y="${pt+10}" font-size="12" fill="${m.color||"var(--good)"}">${esc(m.label||"")}</text>`).join("")}
 ${S.map(s=>`<path class="ax-ln" d="${path(s.vals)}" fill="none" stroke="${s.color}" stroke-width="${s.w||2.6}" stroke-linejoin="round" stroke-linecap="round"${s.dash?' stroke-dasharray="7 5"':""}/>`).join("")}
 ${o.cursor!=null?`<line id="${o.cursorId||"ax_cur"}" x1="${X(o.cursor).toFixed(1)}" x2="${X(o.cursor).toFixed(1)}" y1="${pt}" y2="${h-pb}" stroke="var(--ink)" stroke-width="1.5" data-x0="${pl}" data-dx="${((W-pl-pr)/(n-1)).toFixed(3)}"/>`:""}
 </svg><div class="ax-leg">${S.filter(s=>s.name).map(s=>`<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join("")}${B.filter(b=>b.name).map(b=>`<span><i style="background:${b.color||"var(--ax-band)"};opacity:.4;height:9px"></i>${esc(b.name)}</span>`).join("")}</div></div>`}
/* stacked columns (e.g. principal vs interest per year) */
function axStack(cols,names,colors,o={}){const W=AX.W(),h=o.h||220,pl=66,pr=10,pt=10,pb=26;const tot=cols.map(c=>c.v.reduce((a,b)=>a+Math.max(0,b),0));const mx=Math.max(1,...tot);const n=Math.max(1,cols.length),bw=Math.max(3,(W-pl-pr)/n*0.72),X=i=>pl+(i+0.5)*(W-pl-pr)/n,Y=v=>pt+(mx-v)*(h-pt-pb)/mx;const every=Math.max(1,Math.ceil(n/10));const fmt=o.fmt||AX.k;
 return`<div class="ax-chart"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(o.aria||names.join(", "))}">${[0,.5,1].map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(mx*t)}" y2="${Y(mx*t)}" stroke="var(--line)"/><text x="${pl-6}" y="${Y(mx*t)+4}" text-anchor="end" font-size="12" fill="var(--mut)">${esc(fmt(mx*t))}</text>`).join("")}
 ${cols.map((c,i)=>{let acc=0;return c.v.map((v,j)=>{const y0=Y(acc),y1=Y(acc+Math.max(0,v));acc+=Math.max(0,v);return`<rect class="ax-goy" style="animation-delay:${Math.min(i*18,900)}ms" x="${(X(i)-bw/2).toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0,y0-y1).toFixed(1)}" fill="${colors[j]}"><title>${esc(c.l+" · "+names[j]+": "+money(v))}</title></rect>`}).join("")+(i%every===0||i===n-1?`<text x="${X(i).toFixed(1)}" y="${h-7}" text-anchor="middle" font-size="12" fill="var(--mut)">${esc(c.l)}</text>`:"")}).join("")}
 </svg><div class="ax-leg">${names.map((nm,j)=>`<span><i style="background:${colors[j]}"></i>${esc(nm)}</span>`).join("")}</div></div>`}
/* horizontal bars in HTML (crisp text on phones); rows [{l,v,c,note}] */
function axHBars(rows,o={}){const fmt=o.fmt||money;const mx=Math.max(1e-9,...rows.map(r=>Math.abs(+r.v||0)));const neg=rows.some(r=>r.v<0);
 return`<div class="ax-hb" role="list">${rows.map((r,i)=>{const w=Math.abs(+r.v||0)/mx*(neg?50:100);const left=neg?(r.v<0?50-w:50):0;return`<div class="lb" role="listitem">${esc(r.l)}</div><div class="tr">${neg?`<div style="position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--mut)"></div>`:""}<div class="br ax-go" style="left:${left}%;width:${w.toFixed(2)}%;background:${r.c||AX.C[i%4]};animation-delay:${i*60}ms"></div></div><div class="vl">${esc(fmt(r.v))}${r.note?` <span class="sm mut">${esc(r.note)}</span>`:""}</div>`}).join("")}</div>`}
/* horizontal waterfall: steps [{l,v}] where {t:true} rows show the running total */
function axWaterfall(steps,o={}){const fmt=o.fmt||money;let run=0;const R=steps.map(s=>{if(s.t)return{...s,a:0,b:run,tot:true};const a=run;run+=+s.v||0;return{...s,a,b:run}});const lo=Math.min(0,...R.map(r=>Math.min(r.a,r.b))),hi=Math.max(1,...R.map(r=>Math.max(r.a,r.b)));const sp=hi-lo||1,P=v=>(v-lo)/sp*100;
 return`<div class="ax-wf" role="list" aria-label="${esc(o.aria||"waterfall")}">${R.map((r,i)=>{const x0=P(Math.min(r.a,r.b)),x1=P(Math.max(r.a,r.b));const c=r.tot?"var(--adv-navy)":r.v>=0?"var(--good)":"var(--bad)";return`<div class="lb ${r.tot?"tot":""}" role="listitem">${r.tot?"<b>":""}${esc(r.l)}${r.tot?"</b>":""}</div><div class="tr ${r.tot?"tot":""}"><div class="br ax-go" style="left:${x0.toFixed(2)}%;width:${Math.max(0.6,x1-x0).toFixed(2)}%;background:${c};animation-delay:${i*90}ms"></div></div><div class="vl">${r.tot?"<b>":""}${esc(r.tot?fmt(r.b):(r.v>=0?"+":"")+fmt(r.v))}${r.tot?"</b>":""}</div>`}).join("")}</div>`}
/* donut (SVG) */
function axDonut(parts,o={}){const tot=parts.reduce((a,p)=>a+Math.max(0,+p.v||0),0)||1;let a0=-Math.PI/2;const R=60,r=38,cx=80,cy=80;
 const arcs=parts.map((p,i)=>[p,i]).filter(([p])=>+p.v>0).map(([p,i])=>{const a1=a0+Math.max(0,+p.v)/tot*Math.PI*2-1e-4,lg=a1-a0>Math.PI?1:0,pt=(rad,a)=>[cx+rad*Math.cos(a),cy+rad*Math.sin(a)];const [x1,y1]=pt(R,a0),[x2,y2]=pt(R,a1),[x3,y3]=pt(r,a1),[x4,y4]=pt(r,a0);a0=a1+1e-4;return`<path class="ax-fade" style="animation-delay:${i*90}ms" d="M${x1.toFixed(2)} ${y1.toFixed(2)} A${R} ${R} 0 ${lg} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L${x3.toFixed(2)} ${y3.toFixed(2)} A${r} ${r} 0 ${lg} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z" fill="${p.c||AX.C[i%4]}"><title>${esc(p.l)}: ${money(p.v)}</title></path>`});
 return`<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 160 160" width="150" height="150" role="img" aria-label="${esc(o.aria||"mix")}">${arcs.join("")}<text x="80" y="78" text-anchor="middle" font-size="12" fill="var(--mut)">${esc(o.center||"total")}</text><text x="80" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">${esc(AX.k(tot))}</text></svg>
 <div class="ax-leg" style="flex-direction:column;gap:3px;min-width:0">${parts.map((p,i)=>`<span><i style="background:${p.c||AX.C[i%4]};height:9px"></i>${esc(p.l)} · ${money(p.v)} (${(Math.max(0,+p.v||0)/tot*100).toFixed(0)}%)</span>`).join("")}</div></div>`}
/* run the entry animations once per tool render (not on every keystroke) */
function axAnimate(key,force){const root=document.getElementById("adv_out");if(!root)return;if(!force&&root.dataset.axk===key)return;root.dataset.axk=key;if(AX.rm())return;
 root.querySelectorAll("path.ax-ln").forEach((p,i)=>{try{const L=p.getTotalLength();if(!L)return;const dash=p.getAttribute("stroke-dasharray");p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.getBoundingClientRect();p.style.transition=`stroke-dashoffset 1.2s cubic-bezier(.2,.7,.2,1) ${Math.min(i*120,900)}ms`;p.style.strokeDashoffset="0";setTimeout(()=>{p.style.strokeDasharray=dash||"";p.style.transition=""},1500+i*120)}catch(e){}})}
/* after each output render: animate a newly opened tool; keystroke re-renders skip the entry animation */
function axAfter(id){const root=document.getElementById("adv_out");if(!root)return;if(root.dataset.axk===id){root.querySelectorAll(".ax-go,.ax-goy,.ax-fade").forEach(e=>e.style.animation="none")}axAnimate(id);
 document.querySelectorAll("#adv_form input[type=range]").forEach(r=>{if(r.dataset.axb)return;r.dataset.axb=1;r.addEventListener("input",()=>{const b=r.parentElement.querySelector("[data-rv]");if(b)b.textContent=r.value})})}
/* a range slider that plugs into the Loan Advisor form binding (data-k) */
const axR=(k,label,v,min,max,step=1)=>`<label class="ax-rng"><span>${esc(label)}: <b data-rv>${esc(v)}</b></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${esc(v)}" aria-label="${esc(label)}"></label>`;
const axNote=t=>`<p class="adv-note">${t}</p>`;
const axVerify="Verify against the current guide or with the AE before quoting.";
const axCPA="Estimate for discussion — not tax advice. Rules are cited as understood for tax year 2026; consult the client's CPA.";
const axCols=(cols,bestIdx)=>`<div class="ax-cols">${cols.map((c,i)=>`<div class="ax-col ${i===bestIdx?"best":""}"><h4><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${AX.C[i%4]}"></span>${esc(c.h)}${i===bestIdx?' <span class="adv-badge">best on this measure</span>':""}</h4>${c.rows.map(([a,b])=>`<div class="r"><span>${esc(a)}</span><b>${b}</b></div>`).join("")}</div>`).join("")}</div>`;
const axMkt=()=>{const m=ADV.mkt();return`<p class="adv-note">Market snapshot ${esc(AX.asOf())}: MND 30-yr ${m.mnd30?(+m.mnd30).toFixed(2)+"%":"—"} · PMMS 30-yr ${m.pmms30?(+m.pmms30).toFixed(2)+"%":"—"} · PMMS 15-yr ${m.pmms15?(+m.pmms15).toFixed(2)+"%":"—"} · 10-yr ${m.y10?(+m.y10).toFixed(2)+"%":"—"} · 2-yr ${m.y2?(+m.y2).toFixed(2)+"%":"—"}. Rates here are illustrative, not a quote; the APR depends on points and fees — get pricing from the lender.</p>`};
const axWL=()=>`<div class="adv-warn" style="border-left-color:var(--adv-navy)">Investment-property math (BRRRR, 1031, real estate vs stocks), tax-strategy education and generational-wealth planning live in the <a href="#wealthlab"><b>Wealth &amp; Leverage Lab</b></a>. This tab stays on the financing side.</div>`;

/* ---------- groups ---------- */
(function(){const add=(g,after)=>{if(ADV_GROUPS.includes(g))return;const i=ADV_GROUPS.indexOf(after);ADV_GROUPS.splice(i>=0?i+1:ADV_GROUPS.length,0,g)};add("Private Client","Wealth");add("CMA Lab","Private Client");add("Index","Market & Content")})();

/* ---------- Coverage / Index: every tool, chart, report and concept in the CMA Book mapped to its Loan Advisor tab ---------- */
/* columns: module, PDF page(s) of CMA_Book_033122.pdf (printed page = PDF page − 6), item (our own summary), kind, tab id */
const ADV_CMA=[
 ["A","7","Rule of 72 (years to double)","calculator","real"],["A","7","Interest-rate risk vs repayment risk for lenders","concept","cycle"],["A","8","The mortgage cycle: originator → servicer → aggregator → securitizer → investor","diagram","cycle"],
 ["A","8","Servicing economics: ~1% to buy servicing, ~30bp/yr strip, ~3-yr break-even","calculator","cycle"],["A","9, 114","MBS coupon sits roughly 1% under the note rate","concept","bonds"],["A","9","How a rate lock works","concept","cycle"],
 ["A","10–11","Lender hedging: shorting MBS to offset lock risk (rates up / rates down)","simulator","cycle"],["A","11","Lock-renegotiation (pricing exception) cost to lenders","concept","cycle"],
 ["A","12–16","2020 case study: servicer runoff, forbearance advances, mark-to-market, margin calls, Fed-funds confusion","case study","cycle"],
 ["A","17","Power of amortization: a lump-sum prepayment shifts every later payment toward principal","chart","amortviz"],["A","17","Biweekly payments = one extra payment a year","calculator","amortviz"],
 ["A","17–19","True break-even uses interest savings, not payment savings","calculator","truebe"],["A","18","Monthly payment composition (principal · interest · taxes · insurance) existing vs new","chart","truebe"],
 ["A","18","True closing costs exclude prepaids, escrows and interim interest","concept","truebe"],["A","18–19","\"Best loan based on cost\" cumulative-cost chart with crossover month","chart","truebe"],
 ["A","19","15-year refinance: payment rises yet break-even is short (interest savings)","calculator","truebe"],["A","20–21","Refinance now or wait for a lower rate — months to recoup forgone savings","calculator","wait"],
 ["A","21–22","\"Do you skip a payment?\" — arrears, payoff interest, interim interest","calculator","skip"],["A","22","Annual debt review with past clients","workflow","debt"],
 ["A","23–24","Debt consolidation worksheet: existing vs proposed obligations, ratios, deficit","calculator","debt"],["A","24","Front/back ratio and LTV meters","chart","debt"],
 ["A","25","Available equity to a 75% LTV cap; cash-out for a renovation","calculator","debt"],["A","26–27","Apply the monthly savings to principal: payoff years and net-worth gain","calculator","debt"],
 ["A","27","What APR is (and what it tries to do)","concept","apr"],["A","28","The loan triangle: amount · rate · payment (solve for the missing one)","calculator","apr"],["A","28–29","Amount financed","calculator","apr"],
 ["A","29","The APR triangle: amount financed · APR · payment","calculator","apr"],["A","29–30","APR vs nominal rate","calculator","apr"],["A","30","Comparing two loans by APR (rate vs points)","calculator","apr"],
 ["A","31","APR inaccuracies: full-term, zero inflation, constant rate, interim interest","concept","apr"],["A","31–32","Effective APR if the loan is refinanced or sold early","chart","apr"],["A","32","Real break-even on points after the opportunity cost of cash","calculator","apr"],
 ["B","33","Treasury bills, notes and bonds","concept","bonds"],["B","34","How bonds work; corporate, Treasury and mortgage bonds","concept","bonds"],
 ["B","35","Mortgage bonds / MBS","concept","bonds"],["B","36","Nominal, real and effective rates","calculator","real"],["B","36","Coupon rate","calculator","bonds"],["B","36–37","Par, premium and discount","calculator","bonds"],
 ["B","38","Price–yield seesaw","simulator","bonds"],["B","38–39","Capital appreciation / capital loss","calculator","bonds"],["B","39","Yield to maturity","calculator","bonds"],["B","40","Duration and price sensitivity","calculator","bonds"],
 ["B","40–41","Callable bonds (and why mortgages behave like them)","concept","bonds"],["B","41","Very-long-duration bond example (100-year issue)","calculator","bonds"],["B","42","Convexity buying","concept","bonds"],
 ["B","43","What drives rates: credit quality and inflation","concept","econ"],["B","43","Inflation vs deflation","concept","real"],["B","44","Duration × inflation: buying power of a fixed payment","chart","real"],
 ["B","45","Velocity of money","concept","econ"],["B","34, 46–47","Mortgage rates vs the 10-yr Treasury — the spread moves, especially over a lock window","chart","bonds"],["B","48","Stocks vs bonds compete for the same dollar","concept","econ"],
 ["B","48–49","Market hours, when lenders price, intraday event times","concept","lockdesk"],["B","49","Bull, bear and correction","concept","econ"],
 ["C","51","Economic reports vs expectations","tool","econ"],["C","52","CPI and PCE (headline vs core)","report","econ"],["C","53","PPI","report","econ"],["C","54","BLS jobs report: establishment and household surveys","report","econ"],
 ["C","55","Hourly vs weekly earnings","report","econ"],["C","55","ADP employment and initial jobless claims","report","econ"],["C","56","Existing home sales","report","econ"],["C","57","Pending and new home sales","report","econ"],
 ["C","58","Housing starts and permits; NAHB builder index","report","econ"],["C","59","Revisions — why headlines get the report wrong","tool","econ"],["C","59–60","Case-Shiller, CoreLogic and FHFA home price indexes","report","apprec"],
 ["C","61","MBA mortgage applications","report","econ"],["C","61","Cass freight index","report","econ"],["C","62","GDP, potential GDP and the output gap","report","econ"],["C","63","Treasury auctions: bid-to-cover and foreign demand","report","econ"],
 ["D","65","What credit is","concept","econ"],["D","66","Fractional reserves and the money multiplier","calculator","econ"],["D","66","Capital requirements and leverage ratio","concept","econ"],
 ["D","67–70","History of U.S. central banking (1791 → 1913)","timeline","econ"],["D","69","Panic of 1907","timeline","econ"],["D","70","Jekyll Island and the Federal Reserve Act","timeline","econ"],
 ["D","71","Liquidity injections and repo","concept","econ"],["D","72","Fed funds rate; monetary vs fiscal policy","concept","econ"],["D","72–73","Quantitative easing / tightening","concept","econ"],
 ["D","74","Twelve Federal Reserve districts","reference","econ"],["D","74–76","FOMC membership and voting rotation; Board of Governors","reference","econ"],["D","77–79","Reading an FOMC statement (five features)","tool","econ"],
 ["D","78–79","Hawkish vs dovish language","tool","econ"],["D","79","Dot plot","concept","econ"],["D","80","Fed minutes","concept","econ"],["D","81","Fed funds rate ≠ mortgage rates (set client expectations)","concept","econ"],
 ["D","81","Wealth effect","concept","econ"],["D","82","Why Treasuries; deficits and borrowing","concept","econ"],["D","83","Recession outlook → product, points and MI strategy","tool","recess"],
 ["D","83–84","Unemployment rate turning up from its low","indicator","recess"],["D","84","Rising corporate debt","indicator","recess"],["D","85","Inverted yield curve (10-yr minus 2-yr)","indicator","recess"],
 ["D","86","Synchronized global recessions","indicator","recess"],["D","86","World trade","indicator","recess"],["D","87","Confluence of indicators","tool","recess"],
 ["D","87","Choosing the best loan — not a commodity","concept","bestloan"],["D","87–88","Principal is the client's money, not a cost","calculator","bestloan"],["D","88","True cost (closing, interest, points, MI) over the time the loan is held","chart","bestloan"],
 ["D","88","Advisor consultation questions (family, college, retirement, career)","checklist","bestloan"],["D","88","Plan the client's loans two at a time","simulator","bestloan"],
 ["E","89","Technical analysis quantifies market emotion","concept","lockdesk"],["E","90","Japanese candlestick charts","chart","lockdesk"],["E","91","Eastern vs Western technical analysis","concept","lockdesk"],
 ["E","91","Support and resistance","tool","lockdesk"],["E","92","Gaps","tool","lockdesk"],["E","93–94","Moving averages (25 · 50 · 100 · 200-day)","calculator","lockdesk"],["E","94","Leash effect (distance from the 25-day)","calculator","lockdesk"],
 ["E","95","Golden cross / death cross","tool","lockdesk"],["E","96","Fibonacci retracement levels","calculator","lockdesk"],["E","97–99","Stochastics: %K, %D, fast vs slow, crossovers","calculator","lockdesk"],
 ["E","100–101","Rising and falling windows","tool","lockdesk"],["E","102","Double top","tool","lockdesk"],["E","103–104","Bullish / bearish engulfing","pattern","lockdesk"],["E","105","Hammer","pattern","lockdesk"],
 ["E","106","Hanging man","pattern","lockdesk"],["E","107","Inverted hammer","pattern","lockdesk"],["E","108","Shooting star","pattern","lockdesk"],["E","109","Doji","pattern","lockdesk"],
 ["E","110","Morning star","pattern","lockdesk"],["E","111","Evening star","pattern","lockdesk"],["E","112","Confluence of technical signals","tool","lockdesk"],["E","112","Rate-lock decisions","tool","lockdesk"],
 ["E","113","Change since pricing vs day change; reprice-risk rule of thumb","calculator","lockdesk"],["E","114","Which MBS coupon to follow","calculator","bonds"],["E","115","Fed purchases by coupon","concept","bonds"],
 ["—","5, 88","Advisor meeting flow (CMA consultation)","checklist","agenda"]];
const ADV_CMA_MOD={A:"Module A · Be an advisor",B:"Module B · Markets & bonds",C:"Module C · Economic reports",D:"Module D · Fed, recessions, best loan",E:"Module E · Technical analysis & locks","—":"Whole book"};
/* private-client capabilities beyond the book (listed so the index shows everything); "#hash" entries open another page */
const ADV_ELITE=[["Household balance sheet & net worth","balsheet"],["Leverage vs pay cash (after-tax opportunity cost)","leverage"],["Payoff vs invest Monte Carlo","mc"],["Mortgage interest & SALT estimator","tax"],
 ["Asset-depletion / asset-utilization qualifying","assetdep"],["Interest-only · jumbo · ARM rate-path stress test (+ Monte Carlo)","ioarm"],["Pledged-asset, SBLOC vs cash-out vs HELOC cost of capital","sbloc"],["Bridge loan / buy before you sell","bridge"],
 ["Multi-property portfolio leverage & DSCR financing","portfolio"],["Recast vs refinance vs prepay","recast"],["Amortization & equity animator (extra, biweekly, lump sum)","amortviz"],["Liquidity & reserves runway","liquidity"],
 ["Scenario Studio (2–4 side by side, present)","studio"],["Private client one-page report","pcsum"],["Inflation-adjusted real cost of debt","real"],
 ["Investment property, BRRRR, 1031, RE vs stocks, tax & generational planning","#wealthlab"]];
ADV_T.push({id:"coverage",g:"Index",n:"Coverage / Index",kw:"cma book pdf index coverage matrix",d:()=>({q:"",mod:"all"}),
 f:s=>`<div class="adv-form">${advF("q","Search the CMA Book index",s.q,{t:"search",ph:"e.g. APR, stochastic, break-even, PCE"})}${advF("mod","Module",s.mod,{sel:[["all","All modules"],...Object.entries(ADV_CMA_MOD),["elite","Private-client (beyond the book)"]]})}</div>`,
 o:s=>{const q=String(s.q||"").toLowerCase().trim();const has=id=>ADV_T.some(t=>t.id===id);const name=id=>(ADV_T.find(t=>t.id===id)||{n:"—"}).n;
  const rows=ADV_CMA.filter(r=>(s.mod==="all"||s.mod===r[0])&&(!q||(r.join(" ")+" "+name(r[4])).toLowerCase().includes(q)));const mapped=ADV_CMA.filter(r=>has(r[4])).length;
  const by=Object.keys(ADV_CMA_MOD).map(m=>({l:ADV_CMA_MOD[m],v:ADV_CMA.filter(r=>r[0]===m).length}));const tabs=[...new Set(ADV_CMA.map(r=>r[4]))];
  const el=ADV_ELITE.filter(e=>(s.mod==="all"||s.mod==="elite")&&(!q||e[0].toLowerCase().includes(q)));
  return`<div class="adv-kpis">${advK(ADV_CMA.length,"CMA Book items indexed","navy")}${advK(mapped+" / "+ADV_CMA.length,"mapped to a working tool",mapped===ADV_CMA.length?"good":"bad")}${advK(tabs.length,"Loan Advisor tabs cover the book")}${advK(ADV_ELITE.length,"private-client tools beyond the book")}</div>
  ${axHBars(by,{fmt:v=>v+" items"})}
  <div class="adv-tw" style="margin-top:10px"><table class="adv-t" id="ax_covt"><thead><tr><th>Item (summarized)</th><th>PDF page</th><th>Kind</th><th>Tool</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r[2])}<div class="sm mut">${esc(ADV_CMA_MOD[r[0]])}</div></td><td>${esc(r[1])}</td><td>${esc(r[3])}</td><td><button class="ax-btn" data-go="${r[4]}" ${has(r[4])?"":"disabled"}>${esc(name(r[4]))} →</button></td></tr>`).join("")||`<tr><td colspan="4">No match.</td></tr>`}</tbody></table></div>
  ${el.length?`<h4 style="margin:14px 0 6px">Private-client capabilities (beyond the book)</h4><div class="ax-find">${el.map(e=>`<button class="ax-btn" data-go="${e[1]}" ${e[1][0]==="#"||has(e[1])?"":"disabled"}>${esc(e[0])} →</button>`).join("")}</div>`:""}
  ${axNote("Index of the CMA Book (Certified Mortgage Advisor, MBS Highway, 03/31/22 edition). Items are summarized in our own words and cite the PDF page (the printed page number is 6 lower). The tools are original implementations; each tab explains its math. "+axVerify)}`},
 b:s=>{$$("#adv_out [data-go]").forEach(b=>b.onclick=()=>{const g=b.dataset.go;if(g[0]==="#")location.hash=g.slice(1);else advGo(g)});axAfter("coverage")},
 txt:s=>"CMA Book coverage index\n"+ADV_CMA.map(r=>`PDF p.${r[1]} · ${r[2]} → ${(ADV_T.find(t=>t.id===r[4])||{n:r[4]}).n}`).join("\n")});

/* ---------- "shown once": one Loan Advisor entry; fold the duplicates ---------- */
const ADV_LEGACY_RB=typeof PAGE!=="undefined"&&PAGE.rentbuy&&!PAGE.rentbuy.__adv?PAGE.rentbuy:null;
(function(){
 /* 1) nav: exactly one loanadv entry; the old Rent vs. Buy page leaves the nav (its calculator now lives inside Loan Advisor › Buy vs Rent) */
 let seen=false;PAGES.forEach(g=>{g[1]=g[1].filter(x=>{if(x[0]==="loanadv"){if(seen)return false;seen=true;return true}return x[0]!=="rentbuy"})});
 /* 2) favorites: Loan Advisor appears once; any saved "rentbuy" favorite becomes Loan Advisor */
 try{if(typeof AP_DEF_FAVS!=="undefined"){const f=AP_DEF_FAVS.map(x=>x==="rentbuy"?"loanadv":x).filter((x,i,a)=>a.indexOf(x)===i);AP_DEF_FAVS.length=0;f.forEach(x=>AP_DEF_FAVS.push(x));if(!AP_DEF_FAVS.includes("loanadv"))AP_DEF_FAVS.splice(1,0,"loanadv")}}catch(e){}
 try{const F=store.get("ap_favs",null);if(Array.isArray(F)){const f=F.map(x=>x==="rentbuy"?"loanadv":x).filter((x,i,a)=>a.indexOf(x)===i);if(f.join()!==F.join())store.set("ap_favs",f)}}catch(e){}
 /* 3) old #rentbuy links, actions and searches open Loan Advisor › Buy vs Rent */
 if(ADV_LEGACY_RB){PAGE.rentbuy={__adv:1,html:()=>`<div class="card"><p>Rent vs. Buy now lives in <a href="#loanadv">★ Loan Advisor › Buy vs Rent Wealth</a>. Opening it…</p></div>`,mount(){store.set("adv_tab","rentbuy");setTimeout(()=>{if(location.hash==="#rentbuy")location.replace("#loanadv")},0)}}}
 /* embed the former page's holding-period calculator under the Buy vs Rent tab (same inputs, same saved values rb_v) */
 const rb=ADV_T.find(t=>t.id==="rentbuy");if(rb&&ADV_LEGACY_RB&&!rb.__ax){rb.__ax=1;const o0=rb.o,b0=rb.b;rb.o=s=>o0(s)+`<div class="ax-legacy" id="ax_rbx"><h4 style="margin:0 0 6px">Holding-period view <span class="sub">(formerly the separate Rent vs. Buy page — merged here so there is one place for this conversation)</span></h4>${ADV_LEGACY_RB.html()}</div>`;
  rb.b=(s,re,save)=>{b0&&b0(s,re,save);try{ADV_LEGACY_RB.mount()}catch(e){}axAfter("rentbuy")}}
 /* 4) pages with overlapping calculators point to the matching Loan Advisor tab */
 const banner=(links,lead)=>`<div class="card ax-xlink" style="padding:8px 12px;border-left:4px solid var(--adv-navy)"><div class="row" style="flex-wrap:wrap;gap:6px;align-items:center"><b class="sm">${lead}</b>${links.map(([id,l])=>`<button class="btn ghost sm" onclick="advGo('${id}')">★ ${esc(l)}</button>`).join("")}</div></div>`;
 const wrap=(pg,links,lead)=>{const P=PAGE[pg];if(!P||P.__axb||typeof P.html!=="function")return;const h=P.html;P.html=function(...a){return banner(links,lead)+h.apply(this,a)};P.__axb=1};
 wrap("calc",[["rentbuy","Buy vs Rent"],["debt","Debt Consolidation"],["amortviz","Amortization & extra pay"],["truebe","Refi true break-even"],["compare","Loan Comparison"],["buydown","Buydowns"]],"Client-meeting versions (charts, presentation mode, CMA math) are in Loan Advisor:");
 wrap("wealth",[["balsheet","Balance sheet"],["mc","Payoff vs invest"],["debt","Debt consolidation"],["amortviz","Amortization animator"]],"Net-worth and payoff math for client meetings:");
 wrap("refi",[["strike","Strike Rate"],["truebe","True break-even"],["recast","Recast vs refinance"]],"Refinance math for the client conversation:");
 /* 5) search: every Loan Advisor tab is findable and opens in place */
 if(typeof searchIndex==="function"&&!searchIndex.__ax){const si=searchIndex;searchIndex=function(){const out=si();if(!out.__ax){out.__ax=1;ADV_T.forEach(t=>out.push({src:"Page — Loan Advisor › "+t.n,t:t.n+" "+t.g+" loan advisor "+(t.kw||"")}));ADV_CMA.forEach(r=>out.push({src:"Page — Loan Advisor › "+((ADV_T.find(t=>t.id===r[4])||{n:""}).n),t:"CMA "+r[2]}))}return out};searchIndex.__ax=1}
 if(typeof SEARCH_ROUTES!=="undefined"){
  [[/^(rent vs\.? buy|buy vs\.? rent)/i,"rentbuy"],[/^(cma|coverage|index of tools)/i,"coverage"],[/^(balance sheet|net worth statement)/i,"balsheet"],[/^(pay cash|leverage vs)/i,"leverage"],[/^(monte carlo|payoff vs invest)/i,"mc"],[/^(salt|mortgage interest deduction)/i,"tax"],[/^(asset depletion|asset utilization)/i,"assetdep"],[/^(interest.only|arm stress|rate path)/i,"ioarm"],[/^(sbloc|pledged asset|securities.backed)/i,"sbloc"],[/^(bridge loan|buy before)/i,"bridge"],[/^(portfolio leverage|multi.property)/i,"portfolio"],[/^(recast)/i,"recast"],[/^(apr|loan triangle|amount financed)/i,"apr"],[/^(true break.?even)/i,"truebe"],[/^(skip a payment|interim interest)/i,"skip"],[/^(rule of 72|real rate|real cost of debt)/i,"real"],[/^(bond|duration|yield to maturity|mbs coupon)/i,"bonds"],[/^(economic report|fomc statement|fed statement)/i,"econ"],[/^(recession)/i,"recess"],[/^(candlestick|stochastic|fibonacci|moving average|lock decision)/i,"lockdesk"],[/^(best loan by|two loans)/i,"bestloan"],[/^(mortgage cycle|servicing|hedg)/i,"cycle"],[/^(scenario studio)/i,"studio"],[/^(liquidity|reserves runway)/i,"liquidity"]].forEach(([re,tab])=>SEARCH_ROUTES.unshift([re,{hash:"loanadv",pre:()=>store.set("adv_tab",tab)}]));
  SEARCH_ROUTES.unshift([/^Page — Loan Advisor › /,{hash:"loanadv",pre:src=>{const n=String(src).replace(/^Page — Loan Advisor › /,"");const t=ADV_T.find(x=>x.n===n);if(t)store.set("adv_tab",t.id)}}])}
 try{if(typeof buildNav==="function"&&document.getElementById("nav"))buildNav()}catch(e){}
})();
/* ---------- tool finder + phone picker (the tab strip is long; on phones only the current group shows) + Wealth Lab link ---------- */
(function(){const P=PAGE.loanadv;if(!P||P.__axm)return;const m0=P.mount;P.__axm=1;P.mount=function(){m0.apply(this,arguments);try{
 const tabs=document.querySelector(".adv-tabs");if(!tabs)return;const cur=ADV_T.find(t=>t.id===store.get("adv_tab","agenda"))||ADV_T[0];
 tabs.classList.add("ax-compact");const on=tabs.querySelector(".adv-tab.on");if(on)on.parentElement.classList.add("ax-cur");
 const box=document.createElement("div");box.className="ax-find";box.innerHTML=`<input id="ax_find" type="search" placeholder="Find a tool (${ADV_T.length} tools)…" aria-label="Find a Loan Advisor tool"><select id="ax_jump" aria-label="Jump to a Loan Advisor tool">${ADV_GROUPS.map(g=>`<optgroup label="${esc(g)}">${ADV_T.filter(t=>t.g===g).map(t=>`<option value="${t.id}" ${t.id===cur.id?"selected":""}>${esc(t.n)}</option>`).join("")}</optgroup>`).join("")}</select><button class="ax-btn" id="ax_cov">CMA index</button><a class="ax-btn" id="ax_wl" href="#wealthlab" style="text-decoration:none">Wealth &amp; Leverage Lab →</a>`;
 tabs.parentElement.insertBefore(box,tabs);
 $("#ax_jump").onchange=e=>advGo(e.target.value);$("#ax_cov").onclick=()=>advGo("coverage");
 $("#ax_find").oninput=e=>{const q=e.target.value.toLowerCase().trim();tabs.classList.toggle("ax-compact",!q);$$(".adv-tab",tabs).forEach(b=>{const t=ADV_T.find(x=>x.id===b.dataset.t)||{};b.style.display=!q||(b.textContent+" "+(t.kw||"")+" "+t.g).toLowerCase().includes(q)?"":"none"});$$(".adv-grp",tabs).forEach(g=>{g.style.display=!q||[...g.querySelectorAll(".adv-tab")].some(b=>b.style.display!=="none")?"":"none"})};
 axAfter(cur.id)}catch(e){}}})();
if(typeof AI_SEATS!=="undefined"){const a=AI_SEATS.find(x=>x.n==="Loan Advisor");if(a&&!/private-client/.test(a.r))a.r+="; private-client financing analysis (balance sheet, leverage vs cash, SBLOC/HELOC/cash-out cost of capital, ARM/IO stress, asset depletion, bridge, recast, Monte Carlo) and the CMA Book lab (APR, bonds, economic reports, recession, technicals) — estimates only"}
