/* app130: Wealth & Leverage Lab, part 3 — verified tax constants (each with its IRS source), shared math and visuals for the
   tools in app131.js (investing · equity · risk) and app132.js (tax · generational); app139.js registers them in the Gap Report,
   the "/" search index, ⌘K and the agent tools. Requires app100.js + app101.js (WL, WL_T, wlK, wlCh …).
   Every tax figure below was read from irs.gov on 2026-12-20 (Rev. Rul. 2027-2, Rev. Rul. 2026-24, Rev. Proc. 2026-35, Rev. Proc. 2025-32,
   IR-2026-133, Notice 2026-40, Rev. Proc. 2005-14, Pubs. 523, 544, 550, 551, Form 709 instructions, Topic 409, the NIIT page).
   Figures that could not be verified there are flagged in the tool as editable placeholders. Educational only — consult a CPA/attorney.
   No network calls; nothing here is a securities, insurance or annuity recommendation. */
const WL2_SRC={
 asOf:"2026-12-20",
 /* Applicable Federal Rates, Table 1 (annual / semiannual / quarterly / monthly compounding) */
 afr:{
  "2027-01":{label:"January 2027",rr:"Rev. Rul. 2027-2",url:"https://www.irs.gov/pub/irs-drop/rr-27-02.pdf",
   short:{a:4.71,s:4.66,q:4.63,m:4.62},mid:{a:4.91,s:4.85,q:4.82,m:4.80},long:{a:5.36,s:5.29,q:5.26,m:5.23}},
  "2026-12":{label:"December 2026",rr:"Rev. Rul. 2026-24",url:"https://www.irs.gov/pub/irs-drop/rr-26-24.pdf",
   short:{a:4.60,s:4.55,q:4.52,m:4.51},mid:{a:4.92,s:4.86,q:4.83,m:4.81},long:{a:5.36,s:5.29,q:5.26,m:5.23}}},
 /* maximum zero-rate and maximum 15%-rate amounts, IRC §1(h) / §1(j)(5) */
 cg:{2026:{src:"Rev. Proc. 2025-32 §4.03",mfj:[98900,613700],mfs:[49450,306850],hoh:[66200,579600],single:[49450,545500]},
     2027:{src:"Rev. Proc. 2026-35 §4.03",mfj:[102100,633600],mfs:[51050,316800],hoh:[68350,598400],single:[51050,563200]}},
 niit:{rate:3.8,mfj:250000,mfs:125000,single:200000,hoh:200000,src:"IRC §1411; irs.gov “Net Investment Income Tax” (thresholds by filing status)"},
 excl:{2026:19000,2027:20000,src:{2026:"Rev. Proc. 2025-32 §4.42; Form 709 instructions (2026)",2027:"Rev. Proc. 2026-35 §4.46; IR-2026-133"}},
 bea:{2026:15000000,2027:15480000,src:{2026:"IR-2026-133 (2026 basic exclusion amount)",2027:"Rev. Proc. 2026-35 §4.44; IR-2026-133"}},
 cites:{
  recap25:"IRC §1(h)(1)(E); IRS Topic 409 — unrecaptured §1250 gain taxed at a maximum 25%",
  s1245:"IRC §1245; Pub. 544 — gain on §1245 property is ordinary income to the extent of depreciation",
  s121:"IRC §121; Pub. 523 (2025) — $250,000 / $500,000; 2-of-5-year tests; depreciation after May 6, 1997 not excludable (§121(d)(6))",
  nq:"IRC §121(b)(5); Pub. 523 Worksheet 3 — nonuse days after 2008 ÷ days owned × (gain − depreciation); days after the last main-home use within the 5-year period are not nonqualified use",
  rp0514:"Rev. Proc. 2005-14 §4.02–4.03 — §121 first, then §1031; boot counts only to the extent it exceeds the excluded gain; excluded gain is added to the replacement basis",
  s1014:"IRC §1014; Pub. 551 (12/2025) — inherited basis is fair market value at death (or the alternate valuation date)",
  s1015:"IRC §1015; Pub. 551 (12/2025) — gift basis is the donor's adjusted basis (FMV if lower, for figuring a loss), plus gift tax on the net appreciation",
  s7872:"IRC §7872; Pub. 550 (2025) “Below-Market Loans” — $10,000 gift-loan exception; ≤$100,000 gift loans: imputed interest limited to the borrower's net investment income (treated as zero if ≤$1,000)",
  s529:"IRC §529(c)(2)(B); Form 709 instructions (2026), Schedule A line B — elect to spread a 529 contribution over 5 years, up to 5× the annual exclusion",
  oz:"IRC §1400Z-2 as amended by P.L. 119-21 §70421; Notice 2026-40 (IRB 2026-28)"}};
const WL2_PRO="Educational illustration only — not tax, legal or investment advice. Consult a CPA/attorney before acting.";
const WL2={
 /* UTC day math for YYYY-MM-DD inputs (no time-zone drift) */
 d(s){if(!s)return null;const m=String(s).match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(!m)return null;const t=Date.UTC(+m[1],+m[2]-1,+m[3]);return isFinite(t)?t:null},
 iso(t){return t==null||!isFinite(t)?"—":new Date(t).toISOString().slice(0,10)},
 addY(t,y){const d=new Date(t);d.setUTCFullYear(d.getUTCFullYear()+y);return d.getTime()},
 addD(t,n){return t+n*864e5},
 days(a,b){return a==null||b==null?0:Math.max(0,Math.round((b-a)/864e5))},
 ov(a,b,c,d){return Math.max(0,Math.round((Math.min(b,d)-Math.max(a,c))/864e5))},
 today(){const n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())},
 clamp(v,a,b){return Math.max(a,Math.min(b,v))},
 fin(v){return typeof v==="number"&&isFinite(v)},
 /* AFR lookup: month key, bucket short|mid|long, compounding a|s|q|m */
 afr(month,bucket,comp){const T=WL2_SRC.afr[month]||WL2_SRC.afr["2027-01"];return((T[bucket]||T.long)[comp||"a"])},
 afrBucket(years){return years<=3?"short":years<=9?"mid":"long"}};

/* ---------- visuals: tornado (HTML bars, responsive), proportional span bar, timeline ---------- */
function wl2Tornado(rows,base,fmt,title,note){const R=rows.filter(r=>WL2.fin(r.lo)&&WL2.fin(r.hi));if(!R.length||!WL2.fin(base))return wlNote("Sensitivity could not be computed with these inputs — check for blanks or zeros.","warn");
 let lo=Math.min(base,...R.map(r=>Math.min(r.lo,r.hi))),hi=Math.max(base,...R.map(r=>Math.max(r.lo,r.hi)));if(hi-lo<1e-9){hi=lo+1}const pad=(hi-lo)*.04;lo-=pad;hi+=pad;const X=v=>(v-lo)/(hi-lo)*100,b=X(base);
 return`<figure class="wl-ch wl2-tor" aria-label="${esc(title)}"><figcaption>${esc(title)}</figcaption><div class="wl-leg"><span><i style="background:var(--wl5)"></i>Worse than base</span><span><i style="background:var(--wl2)"></i>Better than base</span><span><i style="background:var(--ink)"></i>Base ${esc(wlFmt(fmt,base))}</span></div>`+
 R.map((r,k)=>{const a=Math.min(r.lo,r.hi),c=Math.max(r.lo,r.hi);const segs=[];if(a<base)segs.push(`<i class="wl2-seg wl2-bad" style="left:${X(a).toFixed(2)}%;width:${(Math.min(b,X(c))-X(a)).toFixed(2)}%;transform-origin:right center;animation-delay:${k*60}ms"></i>`);
  if(c>base)segs.push(`<i class="wl2-seg wl2-good" style="left:${Math.max(b,X(a)).toFixed(2)}%;width:${(X(c)-Math.max(b,X(a))).toFixed(2)}%;transform-origin:left center;animation-delay:${k*60}ms"></i>`);
  return`<div class="wl2-row"><div class="wl2-lab"><b>${esc(r.l)}</b><small>${esc(r.sw||"")} · ${esc(wlFmt(fmt,r.lo))} ↔ ${esc(wlFmt(fmt,r.hi))}</small></div><div class="wl2-trk" title="${esc(r.l)}: ${esc(wlFmt(fmt,r.lo))} (low input) to ${esc(wlFmt(fmt,r.hi))} (high input)">${segs.join("")}<i class="wl2-mid" style="left:${b.toFixed(2)}%"></i></div></div>`}).join("")+
 (note?`<div class="wl-chn">${esc(note)}</div>`:"")+`</figure>`}
function wl2Span(segs,title){const tot=segs.reduce((a,s)=>a+Math.max(0,s.v),0)||1;
 return`<figure class="wl-ch" aria-label="${esc(title)}"><figcaption>${esc(title)}</figcaption><div class="wl2-span">${segs.filter(s=>s.v>0).map((s,k)=>`<i style="width:${(s.v/tot*100).toFixed(2)}%;background:${s.c};animation-delay:${k*90}ms" title="${esc(s.l)}: ${esc(s.t||"")}"></i>`).join("")}</div><div class="wl-leg" style="margin-top:6px">${segs.filter(s=>s.v>0).map(s=>`<span><i style="background:${s.c}"></i>${esc(s.l)} — ${esc(s.t||"")}</span>`).join("")}</div></figure>`}
function wl2Timeline(ev,title){const now=WL2.today();const E=ev.filter(e=>e.t!=null&&isFinite(e.t)).sort((a,b)=>a.t-b.t);
 return`<figure class="wl-ch" aria-label="${esc(title)}"><figcaption>${esc(title)}</figcaption><ol class="wl2-tl">${E.map((e,k)=>`<li class="${e.t<now?"past":"next"} ${e.tone||""}" style="animation-delay:${k*80}ms"><span class="wl2-dt">${esc(WL2.iso(e.t))}</span><b>${esc(e.l)}</b>${e.n?`<small>${e.n}</small>`:""}</li>`).join("")}</ol><div class="wl-chn">Dates computed from your inputs (UTC calendar days); “past” is relative to today on this device.</div></figure>`}
{const st=document.createElement("style");st.id="wl2css";st.textContent=`
.wl2-tor{display:grid;gap:6px}
.wl2-row{display:grid;grid-template-columns:minmax(120px,1.1fr) 3fr;gap:10px;align-items:center;min-width:0}
.wl2-lab{display:flex;flex-direction:column;min-width:0;font-size:12.5px}.wl2-lab small{color:var(--mut);font-size:11px;overflow-wrap:anywhere}
.wl2-trk{position:relative;height:24px;background:var(--panel2);border:1px solid var(--line);border-radius:7px;overflow:hidden;min-width:0}
.wl2-seg{position:absolute;top:3px;bottom:3px;border-radius:4px;animation:wl2grow .8s cubic-bezier(.2,.8,.2,1) both}
.wl2-bad{background:var(--wl5)}.wl2-good{background:var(--wl2)}
.wl2-mid{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--ink)}
.wl2-span{display:flex;height:26px;border-radius:8px;overflow:hidden;border:1px solid var(--line);background:var(--panel2)}
.wl2-span i{display:block;height:100%;transform-origin:left center;animation:wl2grow .8s cubic-bezier(.2,.8,.2,1) both}
.wl2-tl{list-style:none;margin:6px 0 0;padding:0 0 0 18px;border-left:2px solid var(--line);display:grid;gap:10px}
.wl2-tl li{position:relative;display:flex;flex-direction:column;gap:1px;font-size:12.5px;animation:wlfade .7s both;min-width:0}
.wl2-tl li::before{content:"";position:absolute;left:-25px;top:3px;width:12px;height:12px;border-radius:50%;background:var(--wl1);border:2px solid var(--panel)}
.wl2-tl li.past::before{background:var(--wl6)}.wl2-tl li.warn::before{background:var(--wl3)}.wl2-tl li.bad::before{background:var(--wl5)}.wl2-tl li.good::before{background:var(--wl2)}
.wl2-tl .wl2-dt{font-variant-numeric:tabular-nums;color:var(--mut);font-size:11.5px}.wl2-tl small{color:var(--mut);overflow-wrap:anywhere}
.wl2-src{font-size:11.5px;color:var(--mut);margin:6px 0;overflow-wrap:anywhere}
@keyframes wl2grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (max-width:560px){.wl2-row{grid-template-columns:1fr;gap:3px}}
@media (prefers-reduced-motion:reduce){.wl2-seg,.wl2-span i,.wl2-tl li{animation:none!important}}`;document.head.appendChild(st)}
const wl2Src=L=>`<div class="wl2-src"><b>Sources:</b> ${L.map(esc).join(" · ")}</div>`;
const wl2Flag=t=>wlFlag(null,"<b>Flagged placeholder:</b> "+t);
