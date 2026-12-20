/* app161: Visual Lab core — data access (app160 datasets + newer readings from the `ratefactors` db when present), pure math (VL.M),
   and an interactive inline-SVG chart kit in the dashboard's existing style (theme tokens --ax-c1…, var(--line)/--mut, animate once,
   prefers-reduced-motion respected): time series with crosshair tooltip, range buttons and a brush overview, percentile bands,
   annotations, fan charts, heatmaps, yield-curve frames, waterfall bars, sparklines, histogram, and PNG export through the declared
   `downloads` capability (falls back to a normal download). Nothing here sends data anywhere. Simulations are simulations, not forecasts. */
(function(){if(document.getElementById("vl_css"))return;const s=document.createElement("style");s.id="vl_css";s.textContent=`
:root{--vl-c5:#7a5af8;--vl-c6:#475467;--vl-shade:#98a2b3;--vl-hot:#b42318;--vl-cool:#067647;--vl-h0:#eef4ff;--vl-h1:#16325c}
:root[data-theme=dark]{--vl-c5:#b9a6ff;--vl-c6:#c3cad5;--vl-shade:#5b6577;--vl-hot:#ff7a70;--vl-cool:#4fd1a5;--vl-h0:#1b2330;--vl-h1:#8fb3ff}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--vl-c5:#b9a6ff;--vl-c6:#c3cad5;--vl-shade:#5b6577;--vl-hot:#ff7a70;--vl-cool:#4fd1a5;--vl-h0:#1b2330;--vl-h1:#8fb3ff}}
.vl-wrap{position:relative;max-width:100%;min-width:0}.vl-wrap svg{width:100%;height:auto;display:block;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.vl-tip{position:absolute;pointer-events:none;z-index:5;background:var(--panel);border:1px solid var(--line);box-shadow:var(--shadow);border-radius:8px;padding:6px 8px;font-size:12px;line-height:1.35;min-width:120px;max-width:240px;opacity:0;transition:opacity .12s}
.vl-tip.on{opacity:1}.vl-tip b{display:block;margin-bottom:2px}.vl-tip i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.vl-src{font-size:11.5px;color:var(--mut);margin-top:6px;overflow-wrap:anywhere;line-height:1.4}.vl-src a{color:inherit}
.vl-na{border:1px dashed var(--warn);border-radius:10px;padding:10px 12px;font-size:13px;background:color-mix(in srgb,var(--warn) 8%,transparent)}
.vl-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mut);margin-top:4px}.vl-leg i{display:inline-block;width:14px;height:4px;border-radius:2px;margin-right:4px;vertical-align:middle}
.vl-rng{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.vl-rng button{padding:3px 9px;font-size:12px}.vl-rng button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.vl-ln{stroke-dasharray:1;stroke-dashoffset:1;animation:vlDraw 1.1s cubic-bezier(.3,.7,.2,1) forwards}@keyframes vlDraw{to{stroke-dashoffset:0}}
.vl-fade{animation:vlFade .6s ease both}@keyframes vlFade{from{opacity:0}to{opacity:1}}
.vl-cell{transition:opacity .2s}.vl-cell:hover{opacity:.82}
.vl-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:8px 0}.vl-kpi{border:1px solid var(--line);border-radius:12px;padding:9px 11px;background:var(--panel);min-width:0}
.vl-kpi b{display:block;font-size:19px;line-height:1.2;font-variant-numeric:tabular-nums}.vl-kpi span{font-size:12px;color:var(--mut)}.vl-kpi.hot{border-color:var(--adv-gold,#c9a227)}
.vl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px 10px}.vl-grid label{font-size:12px;color:var(--mut);display:block;margin-bottom:2px}.vl-grid input,.vl-grid select{width:100%;box-sizing:border-box;min-width:0}
.vl-sm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px}.vl-sm .card{margin:0;cursor:pointer}.vl-sm .card.on{box-shadow:inset 0 0 0 2px var(--acc)}
.vl-wf{display:grid;grid-template-columns:minmax(64px,22%) 1fr auto;gap:4px 8px;align-items:center;font-size:12.5px}.vl-wf .tr{position:relative;height:18px;min-width:0;background:var(--panel2);border-radius:4px;overflow:hidden}
.vl-wf .br{position:absolute;top:0;bottom:0;border-radius:4px;transform-origin:left center;animation:vlGrow .8s cubic-bezier(.2,.7,.2,1) both}.vl-wf .vl{font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}.vl-wf .on{font-weight:700}
@keyframes vlGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.vl-tabs{display:grid;grid-template-columns:max-content 1fr;gap:5px 10px;align-items:center}.vl-tabs .vl-tr{display:flex;flex-wrap:wrap;gap:5px}.vl-tabs button{font-size:12.5px;padding:3px 9px}.vl-tabs button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.vl-gh{font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);white-space:nowrap}
.vl-inl{width:auto!important;display:inline-block;max-width:100%}
.vl-pick{display:none}@media(max-width:700px){.vl-tabs{display:none}.vl-pick{display:block;width:100%}}
.vl-big{font-size:28px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.vl-note{font-size:12.5px;color:var(--mut)}.vl-flag{color:var(--warn);font-weight:600}
.vl-play{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.vl-play input[type=range]{flex:1;min-width:140px}
.vl-sim{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;border:1px solid var(--warn);color:var(--warn);border-radius:6px;padding:1px 6px}
@media(prefers-reduced-motion:reduce){.vl-ln{animation:none;stroke-dashoffset:0}.vl-fade,.vl-wf .br{animation:none}}`;document.head.appendChild(s)})();

const VL={
 C:["var(--ax-c1)","var(--ax-c2)","var(--ax-c3)","var(--ax-c4)","var(--vl-c5)","var(--vl-c6)"],
 rm(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}},
 n(v,d=0){const x=parseFloat(String(v??"").replace(/[$,%\s]/g,""));return isFinite(x)?x:d},
 p(v,d=0){return Math.max(0,VL.n(v,d))},
 f2(v,d=2){return isFinite(v)?(+v).toFixed(d):"—"},
 pc(v,d=2){return isFinite(v)?(+v).toFixed(d)+"%":"—"},
 m(v){return isFinite(v)?(v<0?"−":"")+"$"+Math.abs(Math.round(v)).toLocaleString():"—"},
 k(v){if(!isFinite(v))return"—";const a=Math.abs(v);return(v<0?"−":"")+(a>=1e6?"$"+(a/1e6).toFixed(a>=1e7?0:2)+"M":a>=1e3?"$"+(a<1e4&&Math.round(a/100)%10?(a/1e3).toFixed(1):Math.round(a/1e3))+"k":"$"+Math.round(a))},
 iso(ms){return isFinite(ms)?new Date(ms).toISOString().slice(0,10):""},
 ym(ms){if(!isFinite(ms))return"";const d=new Date(ms);return d.toLocaleDateString("en-US",{month:"short",year:"numeric",timeZone:"UTC"})},
 dfmt(ms,span){if(!isFinite(ms))return"";const d=new Date(ms);return span>3*365*864e5?String(d.getUTCFullYear()):d.toLocaleDateString("en-US",{month:"short",year:"2-digit",timeZone:"UTC"})},
 W(host){let w=0;try{w=host&&host.clientWidth||0}catch(e){}if(!w)try{w=Math.min(900,innerWidth-40)}catch(e){w=640}return Math.max(300,Math.min(1100,w))},
 dark(){try{const t=document.documentElement.dataset.theme;return t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)}catch(e){return false}},
 rng(seed){let a=(seed>>>0)||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
 norm(r){let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)},
 foot(){return(typeof P3!=="undefined"&&P3.foot)?P3.foot:"DRAFT — review before use. Steven Shearrill · NMLS 2449246 · Equal Housing Opportunity. Illustrative, not a quote; not a loan approval, commitment or Loan Estimate."}
};

/* ---------------- pure math ---------------- */
VL.M={
 pmt(P,rate,n){P=+P;n=Math.round(+n);if(!(P>0)||!(n>0))return 0;const i=(+rate||0)/1200;return i>0?P*i/(1-Math.pow(1+i,-n)):P/n},
 loanFor(pay,rate,n){pay=+pay;n=Math.round(+n);if(!(pay>0)||!(n>0))return 0;const i=(+rate||0)/1200;return i>0?pay*(1-Math.pow(1+i,-n))/i:pay*n},
 /* most house a fixed P&I payment buys: loan the payment carries ÷ (1 − down%) */
 maxPrice(pay,rate,n,downPct){const d=Math.min(95,Math.max(0,+downPct||0))/100;return VL.M.loanFor(pay,rate,n)/(1-d)},
 bal(P,rate,n,k){const i=(+rate||0)/1200,pm=VL.M.pmt(P,rate,n);if(!(P>0))return 0;if(k>=n)return 0;return i>0?Math.max(0,P*Math.pow(1+i,k)-pm*(Math.pow(1+i,k)-1)/i):Math.max(0,P-pm*k)},
 /* refinance break-even: whole months until cumulative P&I savings cover the cost; null when there is no saving */
 breakEven(bal,cur,drop,cost,remN,newN){bal=+bal;remN=Math.round(+remN)||360;newN=Math.round(+newN)||remN;if(!(bal>0))return null;const s=VL.M.pmt(bal,cur,remN)-VL.M.pmt(bal,Math.max(0,cur-drop),newN);if(!(s>0))return null;const c=Math.max(0,+cost||0);return c===0?0:Math.ceil(c/s-1e-9)},
 /* APR from finance charges paid at closing (points + prepaid finance charges): rate whose payment on (loan − charges) equals the note payment */
 apr(loan,rate,n,fc){loan=+loan;fc=Math.max(0,+fc||0);if(!(loan>0)||!(n>0)||!(rate>0))return NaN;const pm=VL.M.pmt(loan,rate,n),amt=loan-fc;if(!(amt>0))return NaN;let lo=0,hi=100;for(let k=0;k<100;k++){const m=(lo+hi)/2;VL.M.pmt(amt,m,n)>pm?hi=m:lo=m}return(lo+hi)/2},
 pctl(sorted,p){const a=sorted;if(!a.length)return NaN;const i=(a.length-1)*Math.min(1,Math.max(0,p)),lo=Math.floor(i),hi=Math.ceil(i);return a[lo]+(a[hi]-a[lo])*(i-lo)},
 rank(arr,v){const a=arr.filter(isFinite);if(!a.length||!isFinite(v))return NaN;return a.filter(x=>x<=v).length/a.length*100},
 mean(a){a=a.filter(isFinite);return a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN},
 sd(a){a=a.filter(isFinite);if(a.length<2)return NaN;const m=VL.M.mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)*(x-m),0)/(a.length-1))},
 /* spread for one PMMS week: PMMS (Thursday) minus the H.15 10-yr weekly average for the week ending the next day (Friday) */
 spreadRow(pmmsDateMs,pmms,t10x,t10y){const tgt=pmmsDateMs+864e5;let j=VL.bs(t10x,tgt);if(j<0||Math.abs(t10x[j]-tgt)>3*864e5)return null;return{d:pmmsDateMs,pm:pmms,t10:t10y[j],s:pmms-t10y[j]}},
 /* Monte Carlo rate paths: arithmetic random walk on weekly changes, floored at `floor`. mu, sd in percentage points per week. */
 sim(o){const r0=+o.r0,W=Math.max(1,Math.min(260,Math.round(+o.weeks||52))),N=Math.max(50,Math.min(5000,Math.round(+o.n||1000))),mu=+o.mu||0,sd=Math.max(0,+o.sd||0),fl=isFinite(+o.floor)?+o.floor:0.5;
  const R=VL.rng(o.seed==null?42:+o.seed);const paths=[];let hit=0;const firstHit=[],end=[];const thr=+o.thr;const lockW=Math.max(0,Math.min(W,Math.round(+o.lockW||0)));const atLock=[];
  for(let k=0;k<N;k++){const p=new Float64Array(W+1);p[0]=r0;let h=-1;for(let t=1;t<=W;t++){p[t]=Math.max(fl,p[t-1]+mu+sd*VL.norm(R));if(h<0&&isFinite(thr)&&p[t]<=thr)h=t}if(h>=0){hit++;firstHit.push(h)}end.push(p[W]);if(lockW)atLock.push(p[lockW]);paths.push(p)}
  const Q=[.05,.25,.5,.75,.95],band=Q.map(()=>new Array(W+1));for(let t=0;t<=W;t++){const col=paths.map(p=>p[t]).sort((a,b)=>a-b);Q.forEach((q,i)=>band[i][t]=VL.M.pctl(col,q))}
  return{W,N,band,Q,pHit:isFinite(thr)?hit/N:NaN,firstHit,end:end.sort((a,b)=>a-b),atLock:atLock.sort((a,b)=>a-b),sample:paths.slice(0,Math.min(12,N)).map(p=>Array.from(p))}},
 /* lock vs float: payment difference at the lock date vs locking today, over a horizon in months */
 lockFloat(sim,loan,r0,n,horizonM,lockCost){const pm0=VL.M.pmt(loan,r0,n);const d=(sim.atLock.length?sim.atLock:sim.end).map(r=>(VL.M.pmt(loan,r,n)-pm0)*horizonM);const s=[...d].sort((a,b)=>a-b);
  return{exp:VL.M.mean(d),pWorse:d.filter(x=>x>0).length/(d.length||1),p95:VL.M.pctl(s,.95),p5:VL.M.pctl(s,.05),lockCost:Math.max(0,+lockCost||0)}},
 /* historical calibration of weekly PMMS changes over the last `years` */
 calib(x,y,years){if(!x||!x.length)return{mu:NaN,sd:NaN,n:0};const t0=x[x.length-1]-years*365.25*864e5;const d=[];for(let i=1;i<x.length;i++)if(x[i]>=t0&&x[i]-x[i-1]<=10*864e5)d.push(y[i]-y[i-1]);return{mu:VL.M.mean(d),sd:VL.M.sd(d),n:d.length,from:VL.iso(Math.max(t0,x[0])),to:VL.iso(x[x.length-1])}},
 /* bootstrap home-price paths from historical annual HPI changes (seeded) */
 hpiSim(o){const g=(o.g||[]).filter(isFinite);const N=Math.max(50,Math.min(3000,Math.round(+o.n||1000))),Y=Math.max(1,Math.min(30,Math.round(+o.years||10))),R=VL.rng(o.seed==null?7:+o.seed);
  const P=+o.price||0,L=+o.loan||0,rate=+o.rate||0,n=Math.round(+o.n2||360);const M=Y*12;const vals=[],eq=[],cross=[];
  for(let k=0;k<N;k++){const v=new Float64Array(M+1);v[0]=P;let gm=0,c=-1;for(let m=1;m<=M;m++){if((m-1)%12===0){const a=g.length?g[Math.floor(R()*g.length)]:0;gm=Math.pow(1+a,1/12)-1}v[m]=v[m-1]*(1+gm);if(c<0&&v[m]>0&&VL.M.bal(L,rate,n,m)/v[m]<=0.8)c=m}vals.push(v);cross.push(c)}
  const Q=[.05,.25,.5,.75,.95],vb=Q.map(()=>new Array(M+1)),eb=Q.map(()=>new Array(M+1));for(let m=0;m<=M;m++){const b=VL.M.bal(L,rate,n,m);const col=vals.map(v=>v[m]).sort((a,c)=>a-c);Q.forEach((q,i)=>{vb[i][m]=VL.M.pctl(col,q);eb[i][m]=VL.M.pctl(col,q)-b})}
  let sched=-1;for(let m=1;m<=n;m++)if(VL.M.bal(L,rate,n,m)<=0.8*P){sched=m;break}let s78=-1;for(let m=1;m<=n;m++)if(VL.M.bal(L,rate,n,m)<=0.78*P){s78=m;break}
  return{M,N,vb,eb,cross,sched,s78,start0:L/(P||1)}}
};
VL.bs=(x,t)=>{if(!x||!x.length)return -1;let lo=0,hi=x.length-1;if(t<=x[0])return 0;if(t>=x[hi])return hi;while(hi-lo>1){const m=(lo+hi)>>1;x[m]<=t?lo=m:hi=m}return t-x[lo]<=x[hi]-t?lo:hi};

/* ---------------- data ---------------- */
VL.live={};VL._c={};
VL.D=()=>window.VISLAB_DATA||{series:{},missing:{},built:""};
VL.ser=key=>{if(VL._c[key])return VL._c[key];const s=VL.D().series[key];if(!s)return null;const x=[],y=[];const sc=s.scale||1;
 if(s.t==="w"){let t=Date.parse(s.d0+"T00:00:00Z");s.dd.forEach((d,i)=>{t+=d*864e5;x.push(t);y.push(s.v[i]==null?NaN:s.v[i]/sc)})}
 else if(s.t==="m"){const [y0,m0]=s.m0.split("-").map(Number);s.v.forEach((v,i)=>{x.push(Date.UTC(y0,m0-1+i,1));y.push(v==null?NaN:v/sc)})}
 else return null;
 const o={key,x,y,meta:s,live:null};const L=VL.live[key];if(L&&isFinite(L.v)){const t=Date.parse(L.date+"T00:00:00Z");if(isFinite(t)&&t>x[x.length-1]+(s.t==="m"?27:3)*864e5){x.push(t);y.push(+L.v);o.live=L}}
 return VL._c[key]=o};
VL.curve=()=>{const s=VL.D().series.curve;if(!s)return null;const [y0,m0]=s.m0.split("-").map(Number);const fr=s.v.map((row,i)=>({t:Date.UTC(y0,m0-1+i,1),lab:VL.ym(Date.UTC(y0,m0-1+i,1))+" avg",v:row.map(v=>v==null?NaN:v/100)}));
 if(s.latest&&s.latest.date)fr.push({t:Date.parse(s.latest.date+"T00:00:00Z"),lab:s.latest.date+" (day)",v:s.latest.v.map(v=>v==null?NaN:v/100),day:1});
 const L=VL.live.t10;if(L&&L.curve&&L.date>(s.latest&&s.latest.date||""))fr.push({t:Date.parse(L.date+"T00:00:00Z"),lab:L.date+" (ratefactors db)",v:s.mats.map(m=>isFinite(+L.curve[m])?+L.curve[m]:NaN),day:1,live:1});
 return{mats:s.mats,yrs:s.years,fr,meta:s}};
/* PMMS monthly average from weekly values (for monthly comparisons) */
VL.monthly=key=>{const s=VL.ser(key);if(!s)return null;const acc=new Map();s.x.forEach((t,i)=>{if(!isFinite(s.y[i]))return;const d=new Date(t),k=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1);const a=acc.get(k)||[0,0];a[0]+=s.y[i];a[1]++;acc.set(k,a)});const ks=[...acc.keys()].sort((a,b)=>a-b);return{x:ks,y:ks.map(k=>acc.get(k)[0]/acc.get(k)[1]),meta:s.meta}};
VL.spreadSeries=()=>{const p=VL.ser("pmms30"),t=VL.ser("t10w");if(!p||!t)return null;const x=[],y=[],pm=[],tt=[];p.x.forEach((d,i)=>{const r=VL.M.spreadRow(d,p.y[i],t.x,t.y);if(r&&isFinite(r.s)){x.push(d);y.push(r.s);pm.push(r.pm);tt.push(r.t10)}});return{x,y,pm,t10:tt}};
/* today's reading for the spread: latest PMMS minus the 10-yr on/just before the same day (daily curve or ratefactors db) */
VL.spreadToday=()=>{const p=VL.ser("pmms30");if(!p)return null;const i=p.x.length-1,d=VL.iso(p.x[i]);let t10=NaN,src="";const L=VL.live.t10;
 if(L&&isFinite(+L.v)&&L.date<=d&&L.date>=VL.iso(p.x[i]-4*864e5)){t10=+L.v;src="10-yr "+L.date+" (ratefactors db)"}
 else{const c=VL.D().series.curve;if(c&&c.latest&&c.latest.date&&c.latest.date<=d&&c.latest.date>=VL.iso(p.x[i]-4*864e5)){const j=c.mats.indexOf("10Y");t10=c.latest.v[j]/100;src="10-yr "+c.latest.date+" (H.15 daily)"}}
 if(!isFinite(t10)){const s=VL.spreadSeries();if(s&&s.x.length){const k=s.x.length-1;return{d:VL.iso(s.x[k]),pm:s.pm[k],t10:s.t10[k],s:s.y[k],src:"10-yr weekly average (H.15)"}}return null}
 return{d,pm:p.y[i],t10,s:p.y[i]-t10,src}};
/* per-tool timers: stopped when the tool changes or the page is left (never throws into route()) */
VL._lv0=[];VL.onLeave=f=>{VL._lv0.push(f)};VL.leave=()=>{const a=VL._lv0;VL._lv0=[];a.forEach(f=>{try{f()}catch(e){}})};
VL.loadLive=async()=>{if(VL._lv)return VL._lv;VL._lv=(async()=>{let db=null;try{db=typeof ccDbGet==="function"?await ccDbGet():null;if(!db&&window.claude&&window.claude.use)db=await window.claude.use("db")}catch(e){db=null}if(!db)return false;
  let F=null;try{const s=await db.doc("ratefactors/current").get();if(s&&s.exists)F=(s.data()||{}).factors}catch(e){}
  if(!F)try{const q=await db.collection("ratefactors").limit(5).get();(q.docs||[]).forEach(d=>{const x=d.data&&d.data();if(!F&&x&&x.factors)F=x.factors})}catch(e){}
  if(!F||typeof F!=="object")return false;const g=k=>{const f=F[k];return f&&f.ok!==false&&f.v!==null&&f.v!==""&&isFinite(+f.v)&&/^\d{4}-\d{2}-\d{2}/.test(String(f.date||""))?{v:+f.v,date:String(f.date).slice(0,10),src:"ratefactors db"+(f.src?" · "+String(f.src).slice(0,120):"")}:null};
  const m={pmms30:g("pmms30"),pmms15:g("pmms15"),t10w:g("t10"),t10:g("t10"),ffeff:g("effr")};const cv={};[["2Y","t2"],["5Y","t5"],["10Y","t10"],["30Y","t30"]].forEach(([a,b])=>{const v=g(b);if(v&&m.t10&&v.date===m.t10.date)cv[a]=v.v});if(m.t10&&Object.keys(cv).length>=3)m.t10.curve=cv;
  let changed=false;Object.entries(m).forEach(([k,v])=>{if(v){VL.live[k]=v;changed=true}});VL._c={};return changed})();return VL._lv};

/* source line under a chart: dataset keys → source, series id, last observation; missing → ⚑ */
VL.src=(keys,extra)=>{const D=VL.D();const parts=(keys||[]).map(k=>{const s=D.series[k],m=D.missing[k];if(s){const L=VL.live[k]&&VL._c[k]&&VL._c[k].live;return`${esc(s.name)} — ${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.src)}</a>`:esc(s.src)} · series ${esc(s.id)} · ${esc(s.first)} → last obs. ${esc(s.latestDate||s.lastDay||s.last)}${L?` · latest point ${esc(L.date)} from the ratefactors db`:""}`}
  if(m)return`<span class="vl-flag">⚑</span> ${esc(m.name)} (${esc(m.id)}): data not available — <a href="${esc(m.src)}" target="_blank" rel="noopener">source</a>. ${esc(m.why)}`;return""}).filter(Boolean);
 return`<div class="vl-src">${parts.join("<br>")}${extra?"<br>"+extra:""}${D.built?`<br>Dataset built ${esc(D.built)} by scripts/build-vislab-data.py.`:""}</div>`};
VL.na=(key,label)=>{const m=VL.D().missing[key]||{};return`<div class="vl-na"><span class="vl-flag">⚑</span> ${esc(label||m.name||key)}: data not available — ${m.src?`<a href="${esc(m.src)}" target="_blank" rel="noopener">source</a>`:"source"}${m.why?". "+esc(m.why):""}</div>`};

/* ---------------- chart kit ---------------- */
/* nice ticks */
VL.ticks=(mn,mx,k=5)=>{if(!(mx>mn)){mx=mn+1}const span=mx-mn,step0=span/k,mag=Math.pow(10,Math.floor(Math.log10(step0))),f=step0/mag,step=(f<1.5?1:f<3?2:f<7?5:10)*mag;const out=[];for(let v=Math.ceil(mn/step)*step;v<=mx+1e-9;v+=step)out.push(+v.toFixed(10));return out};
VL.dateTicks=(x0,x1,k=6)=>{const yrs=(x1-x0)/(365.25*864e5);const out=[];if(yrs>2){const st=[1,2,5,10,20].find(s=>yrs/s<=k)||20;const y0=new Date(x0).getUTCFullYear(),y1=new Date(x1).getUTCFullYear();for(let y=Math.ceil(y0/st)*st;y<=y1;y+=st){const t=Date.UTC(y,0,1);if(t>=x0&&t<=x1)out.push(t)}}else{const mo=(x1-x0)/(30.44*864e5);const st=[1,2,3,6].find(s=>mo/s<=k)||6;const d=new Date(x0);let y=d.getUTCFullYear(),m=d.getUTCMonth()+1;m=Math.ceil(m/st)*st;for(;;){if(m>=12){y+=Math.floor(m/12);m%=12}const t=Date.UTC(y,m,1);if(t>x1)break;if(t>=x0)out.push(t);m+=st}}return out};
VL.path=(xs,ys,X,Y,i0,i1)=>{let d="",pen=false;for(let i=i0;i<=i1;i++){const y=ys[i];if(!isFinite(y)||!isFinite(xs[i])){pen=false;continue}d+=(pen?"L":"M")+X(xs[i]).toFixed(1)+" "+Y(y).toFixed(1);pen=true}return d};
/* thin a long series to ~2 points per pixel column (min/max per bucket keeps spikes) */
VL.thin=(x,y,i0,i1,px)=>{const n=i1-i0+1;if(n<=px*2)return{x:x.slice(i0,i1+1),y:y.slice(i0,i1+1)};const b=n/px,ox=[],oy=[];for(let k=0;k<px;k++){const a=i0+Math.floor(k*b),e=Math.min(i1,i0+Math.floor((k+1)*b)-1);let lo=-1,hi=-1;for(let i=a;i<=e;i++){if(!isFinite(y[i]))continue;if(lo<0||y[i]<y[lo])lo=i;if(hi<0||y[i]>y[hi])hi=i}if(lo<0){ox.push(x[a]);oy.push(NaN);continue}const [p,q]=lo<hi?[lo,hi]:[hi,lo];ox.push(x[p],x[q]);oy.push(y[p],y[q])}return{x:ox,y:oy}};

/* interactive time-series chart.
   cfg: {series:[{name,color,x,y,axis:"L"|"R",w,dash,area,fmt}], bands:[{name,x,lo,hi,color,op}], hbands:[{lo,hi,label,color}], hlines:[{v,label,color,axis}],
         shade:[{x0,x1}], ann:[{x,label}], vmarks:[{x,label,color}], fmtL, fmtR, xType:"date"|"num", fmtX, h, range:[x0,x1], brush:true, zero, aria, onRange} */
VL.ts=(host,cfg)=>{if(!host)return;const S=(cfg.series||[]).filter(s=>s&&s.x&&s.x.length);if(!S.length){host.innerHTML=`<p class="vl-note">Nothing to chart.</p>`;return}
 const allX=S.flatMap(s=>[s.x[0],s.x[s.x.length-1]]);const X0=Math.min(...allX),X1=Math.max(...allX);let rg=cfg.range&&isFinite(cfg.range[0])?[Math.max(X0,cfg.range[0]),Math.min(X1,cfg.range[1])]:[X0,X1];if(!(rg[1]>rg[0]))rg=[X0,X1];
 host.classList.add("vl-wrap");host.innerHTML=`<div class="vl-main"></div>${cfg.brush?`<div class="vl-ov" title="Drag to zoom · double-click to reset"></div>`:""}<div class="vl-leg">${S.filter(s=>s.name).map(s=>`<span><i style="background:${s.color}${s.dash?";opacity:.7":""}"></i>${esc(s.name)}${s.axis==="R"?" (right axis)":""}</span>`).join("")}${(cfg.bands||[]).filter(b=>b.name).map(b=>`<span><i style="background:${b.color||"var(--ax-band)"};opacity:.35;height:9px"></i>${esc(b.name)}</span>`).join("")}${(cfg.hbands||[]).filter(b=>b.label&&b.legend).map(b=>`<span><i style="background:${b.color};opacity:.3;height:9px"></i>${esc(b.label)}</span>`).join("")}${(cfg.shade||[]).length&&cfg.shadeName?`<span><i style="background:var(--vl-shade);opacity:.35;height:9px"></i>${esc(cfg.shadeName)}</span>`:""}</div><div class="vl-tip"></div>`;
 const main=host.querySelector(".vl-main"),tip=host.querySelector(".vl-tip");const isD=cfg.xType!=="num";const fx=cfg.fmtX||(isD?(t=>VL.iso(t)):(v=>String(Math.round(v))));
 const draw=(anim)=>{const W=VL.W(host),ph=W<520,h=cfg.h||(ph?240:300),pl=ph?40:50,pr=S.some(s=>s.axis==="R")?(ph?40:50):12,pt=12,pb=24;
  const idx=s=>{let a=0,b=s.x.length-1;while(a<b&&s.x[a]<rg[0])a++;while(b>a&&s.x[b]>rg[1])b--;return[Math.max(0,a-1),Math.min(s.x.length-1,b+1)]};
  const vals=ax=>{const v=[];S.filter(s=>(s.axis||"L")===ax).forEach(s=>{const [a,b]=idx(s);for(let i=a;i<=b;i++)if(isFinite(s.y[i]))v.push(s.y[i])});if(ax==="L"){(cfg.bands||[]).forEach(b=>{b.x.forEach((t,i)=>{if(t>=rg[0]&&t<=rg[1]){if(isFinite(b.lo[i]))v.push(b.lo[i]);if(isFinite(b.hi[i]))v.push(b.hi[i])}})});(cfg.hlines||[]).filter(l=>(l.axis||"L")==="L"&&isFinite(l.v)).forEach(l=>v.push(l.v));(cfg.hbands||[]).forEach(b=>{if(isFinite(b.lo))v.push(b.lo);if(isFinite(b.hi))v.push(b.hi)})}else(cfg.hlines||[]).filter(l=>l.axis==="R"&&isFinite(l.v)).forEach(l=>v.push(l.v));return v};
  const yr=ax=>{const v=vals(ax);if(!v.length)return[0,1];let mn=Math.min(...v),mx=Math.max(...v);if(cfg.zero&&ax==="L")mn=Math.min(0,mn);if(mx===mn){mx+=1;mn-=1}const p=(mx-mn)*.06;return[mn-(cfg.zero&&mn===0?0:p),mx+p]};
  const [lm,lx]=yr("L"),[rm,rx]=yr("R");const X=t=>pl+(t-rg[0])/(rg[1]-rg[0])*(W-pl-pr),YL=v=>pt+(lx-v)/(lx-lm)*(h-pt-pb),YR=v=>pt+(rx-v)/(rx-rm)*(h-pt-pb);const fL=cfg.fmtL||(v=>VL.f2(v,1)),fR=cfg.fmtR||(v=>VL.f2(v,1));
  const tL=VL.ticks(lm,lx,ph?4:5),tR=S.some(s=>s.axis==="R")?VL.ticks(rm,rx,ph?4:5):[];const tX=isD?VL.dateTicks(rg[0],rg[1],ph?4:7):cfg.xStep?(()=>{const n=ph?4:7;let st=cfg.xStep;while((rg[1]-rg[0])/st>n)st*=2;const o=[];for(let t=Math.ceil(rg[0]/st)*st;t<=rg[1]+1e-9;t+=st)o.push(t);return o})():VL.ticks(rg[0],rg[1],ph?4:7);const span=rg[1]-rg[0];
  const clip="vlc"+Math.random().toString(36).slice(2,8);const an=anim&&!VL.rm();
  let g=`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(cfg.aria||S.map(s=>s.name).join(", "))}"><defs><clipPath id="${clip}"><rect x="${pl}" y="${pt-2}" width="${W-pl-pr}" height="${h-pt-pb+4}"/></clipPath></defs>`;
  g+=tL.map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${YL(t).toFixed(1)}" y2="${YL(t).toFixed(1)}" stroke="var(--line)"/><text x="${pl-5}" y="${(YL(t)+4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--mut)">${esc(fL(t))}</text>`).join("");
  g+=tR.map(t=>`<text x="${W-pr+5}" y="${(YR(t)+4).toFixed(1)}" font-size="11" fill="var(--mut)">${esc(fR(t))}</text>`).join("");
  g+=tX.map(t=>`<line x1="${X(t).toFixed(1)}" x2="${X(t).toFixed(1)}" y1="${h-pb}" y2="${h-pb+4}" stroke="var(--mut)"/><text x="${X(t).toFixed(1)}" y="${h-6}" text-anchor="${X(t)>W-pr-22?"end":"middle"}" font-size="11" fill="var(--mut)">${esc(isD?VL.dfmt(t,span):(cfg.fmtXt||fx)(t))}</text>`).join("");
  g+=`<g clip-path="url(#${clip})">`;
  g+=(cfg.shade||[]).filter(s=>s.x1>=rg[0]&&s.x0<=rg[1]).map(s=>`<rect x="${X(Math.max(rg[0],s.x0)).toFixed(1)}" y="${pt}" width="${Math.max(1,X(Math.min(rg[1],s.x1))-X(Math.max(rg[0],s.x0))).toFixed(1)}" height="${h-pt-pb}" fill="${s.color||"var(--vl-shade)"}" opacity="${s.op||.22}"><title>${esc(s.label||"")}</title></rect>`).join("");
  g+=(cfg.hbands||[]).map(b=>`<rect x="${pl}" y="${YL(b.hi).toFixed(1)}" width="${W-pl-pr}" height="${Math.max(0,YL(b.lo)-YL(b.hi)).toFixed(1)}" fill="${b.color}" opacity="${b.op||.12}"/>${b.label?`<text x="${W-pr-4}" y="${(YL(b.hi)+12).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--mut)">${esc(b.label)}</text>`:""}`).join("");
  g+=(cfg.bands||[]).map(b=>{const ii=b.x.map((t,i)=>i).filter(i=>b.x[i]>=rg[0]-span*.02&&b.x[i]<=rg[1]+span*.02&&isFinite(b.lo[i])&&isFinite(b.hi[i]));if(!ii.length)return"";return`<g class="${an?"vl-fade":""}"><path d="${ii.map((i,k)=>(k?"L":"M")+X(b.x[i]).toFixed(1)+" "+YL(b.hi[i]).toFixed(1)).join("")}${ii.slice().reverse().map(i=>"L"+X(b.x[i]).toFixed(1)+" "+YL(b.lo[i]).toFixed(1)).join("")}Z" fill="${b.color||"var(--ax-band)"}" fill-opacity="${b.op||.16}"/></g>`}).join("");
  g+=(cfg.hlines||[]).filter(l=>isFinite(l.v)).map(l=>{const Y=l.axis==="R"?YR:YL;return`<line x1="${pl}" x2="${W-pr}" y1="${Y(l.v).toFixed(1)}" y2="${Y(l.v).toFixed(1)}" stroke="${l.color||"var(--adv-gold,#c9a227)"}" stroke-width="1.4" stroke-dasharray="6 4"/>${l.label?`<text x="${pl+4}" y="${(Y(l.v)-4).toFixed(1)}" font-size="11" fill="${l.color||"var(--adv-gold,#c9a227)"}">${esc(l.label)}</text>`:""}`}).join("");
  S.forEach((s,si)=>{const Y=s.axis==="R"?YR:YL;const [a,b]=idx(s);const th=VL.thin(s.x,s.y,a,b,Math.round((W-pl-pr)));const d=VL.path(th.x,th.y,X,Y,0,th.x.length-1);if(!d)return;
   if(s.area){const z=Y(Math.max(s.axis==="R"?rm:lm,Math.min(0,s.axis==="R"?rx:lx)));g+=`<g class="${an?"vl-fade":""}"><path d="${d}L${X(th.x[th.x.length-1]).toFixed(1)} ${z.toFixed(1)}L${X(th.x[0]).toFixed(1)} ${z.toFixed(1)}Z" fill="${s.color}" fill-opacity="${s.op||.16}"/></g>`}
   if(s.bars){const bw=Math.max(1,(W-pl-pr)/Math.max(1,b-a+1)*.7);const z=Y(0);for(let i=a;i<=b;i++){if(!isFinite(s.y[i]))continue;const y=Y(s.y[i]);g+=`<rect x="${(X(s.x[i])-bw/2).toFixed(1)}" y="${Math.min(y,z).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.abs(z-y).toFixed(1)}" fill="${s.y[i]<0&&s.neg?s.neg:s.color}" opacity=".75"/>`}return}
   g+=`<path class="${an?"vl-ln":""}" pathLength="1" d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.w||(ph?1.6:1.9)}" stroke-linejoin="round" stroke-linecap="round"${s.dash?` stroke-dasharray="5 4"`:""} style="${an?`animation-delay:${si*120}ms`:""}${s.dash&&an?";stroke-dasharray:1":""}"/>`;
   if(cfg.markLast!==false&&!s.noLast){let j=b;while(j>a&&!isFinite(s.y[j]))j--;if(isFinite(s.y[j])&&s.x[j]>=rg[0])g+=`<circle cx="${X(s.x[j]).toFixed(1)}" cy="${Y(s.y[j]).toFixed(1)}" r="3.4" fill="${s.color}" stroke="var(--panel)" stroke-width="1.5"/>`}});
  g+=(cfg.vmarks||[]).filter(m=>m.x>=rg[0]&&m.x<=rg[1]).map(m=>`<line x1="${X(m.x).toFixed(1)}" x2="${X(m.x).toFixed(1)}" y1="${pt}" y2="${h-pb}" stroke="${m.color||"var(--good)"}" stroke-dasharray="4 3"/>${m.label?`<text x="${(X(m.x)+(X(m.x)>W*.7?-4:4)).toFixed(1)}" y="${pt+11}" text-anchor="${X(m.x)>W*.7?"end":"start"}" font-size="11" fill="${m.color||"var(--good)"}">${esc(m.label)}</text>`:""}`).join("");
  const A=(cfg.ann||[]).filter(a=>a.x>=rg[0]&&a.x<=rg[1]).sort((p,q)=>p.x-q.x);const occ=[];g+=A.map(a=>{const xx=X(a.x),right=xx>W*.62,tw=String(a.label).length*5.7+10,iv=right?[xx-tw,xx]:[xx,xx+tw];let row=0;while(row<6&&(occ[row]||[]).some(o=>!(iv[1]<o[0]||iv[0]>o[1])))row++;(occ[row]=occ[row]||[]).push(iv);const yy=pt+12+row*13;return`<g class="${an?"vl-fade":""}"><line x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${yy+3}" y2="${h-pb}" stroke="var(--mut)" stroke-width=".8" stroke-dasharray="2 3"/><circle cx="${xx.toFixed(1)}" cy="${yy}" r="2.6" fill="var(--adv-gold,#c9a227)"/><text x="${(xx+(right?-5:5)).toFixed(1)}" y="${yy+4}" font-size="10.5" fill="var(--ink)" text-anchor="${right?"end":"start"}">${esc(a.label)}</text></g>`}).join("");
  g+=`</g><line class="vl-cx" x1="0" x2="0" y1="${pt}" y2="${h-pb}" stroke="var(--ink)" stroke-width="1" opacity="0"/><rect class="vl-hit" x="${pl}" y="${pt}" width="${W-pl-pr}" height="${h-pt-pb}" fill="transparent"/></svg>`;
  main.innerHTML=g;const svg=main.querySelector("svg"),cx=main.querySelector(".vl-cx");
  const move=ev=>{const r=svg.getBoundingClientRect();const sx=(ev.clientX-r.left)*W/r.width;if(sx<pl||sx>W-pr){tip.classList.remove("on");cx.setAttribute("opacity",0);return}const t=rg[0]+(sx-pl)/(W-pl-pr)*(rg[1]-rg[0]);
   const rows=S.map(s=>{const j=VL.bs(s.x,t);return j>=0&&isFinite(s.y[j])?{s,j,t:s.x[j],v:s.y[j]}:null}).filter(Boolean);if(!rows.length)return;const tt=rows[0].t;cx.setAttribute("x1",X(tt));cx.setAttribute("x2",X(tt));cx.setAttribute("opacity",.35);
   const ex=(cfg.tipExtra?cfg.tipExtra(tt):"");tip.innerHTML=`<b>${esc(fx(tt))}</b>`+rows.map(r=>`<div><i style="background:${r.s.color}"></i>${esc(r.s.name||"")}: <b style="display:inline">${esc((r.s.fmt||(r.s.axis==="R"?fR:fL))(r.v))}</b>${r.s.x[r.j]!==tt&&isD?` <span class="vl-note">(${esc(VL.iso(r.s.x[r.j]))})</span>`:""}</div>`).join("")+ex;
   const hw=host.clientWidth||W;let lx2=(ev.clientX-host.getBoundingClientRect().left)+12;if(lx2+190>hw)lx2=Math.max(0,lx2-210);tip.style.left=lx2+"px";tip.style.top=Math.max(0,(ev.clientY-host.getBoundingClientRect().top)-20)+"px";tip.classList.add("on")};
  svg.addEventListener("pointermove",move);svg.addEventListener("pointerdown",move);svg.addEventListener("pointerleave",()=>{tip.classList.remove("on");cx.setAttribute("opacity",0)})};
 const ov=host.querySelector(".vl-ov");
 const drawOv=()=>{if(!ov)return;const W=VL.W(host),h=40,pl=VL.W(host)<520?40:50,pr=S.some(s=>s.axis==="R")?(W<520?40:50):12;const s=S[0];const v=s.y.filter(isFinite);const mn=Math.min(...v),mx=Math.max(...v);const X=t=>pl+(t-X0)/(X1-X0)*(W-pl-pr),Y=y=>3+(mx-y)/((mx-mn)||1)*(h-6);const th=VL.thin(s.x,s.y,0,s.x.length-1,Math.round((W-pl-pr)/2));
  ov.innerHTML=`<svg viewBox="0 0 ${W} ${h}" aria-label="Zoom: drag across the overview"><rect x="${pl}" y="0" width="${W-pl-pr}" height="${h}" fill="var(--panel2)" rx="4"/><path d="${VL.path(th.x,th.y,X,Y,0,th.x.length-1)}" fill="none" stroke="var(--mut)" stroke-width="1"/><rect class="vl-win" x="${X(rg[0]).toFixed(1)}" y="0" width="${Math.max(2,X(rg[1])-X(rg[0])).toFixed(1)}" height="${h}" fill="var(--acc)" opacity=".18" stroke="var(--acc)"/></svg>`;
  const svg=ov.querySelector("svg");let a=null;const tx=ev=>{const r=svg.getBoundingClientRect();const sx=(ev.clientX-r.left)*W/r.width;return X0+Math.min(1,Math.max(0,(sx-pl)/(W-pl-pr)))*(X1-X0)};
  svg.addEventListener("pointerdown",ev=>{a=tx(ev);try{svg.setPointerCapture(ev.pointerId)}catch(e){}});svg.addEventListener("pointermove",ev=>{if(a==null)return;const b=tx(ev);const w=ov.querySelector(".vl-win");w.setAttribute("x",X(Math.min(a,b)));w.setAttribute("width",Math.max(2,Math.abs(X(b)-X(a))))});
  svg.addEventListener("pointerup",ev=>{if(a==null)return;const b=tx(ev);const lo=Math.min(a,b),hi=Math.max(a,b);a=null;if(hi-lo>(X1-X0)*.004){api.set([lo,hi])}});svg.addEventListener("dblclick",()=>api.set([X0,X1]))};
 const api={set(r){rg=[Math.max(X0,r[0]),Math.min(X1,r[1])];if(!(rg[1]>rg[0]))rg=[X0,X1];draw(false);drawOv();cfg.onRange&&cfg.onRange(rg)},get:()=>rg,X0,X1};
 draw(!cfg.noAnim);drawOv();host._vl=api;return api};
/* range buttons for a ts chart: [["1Y",1],["5Y",5],…,["All",0]] */
VL.rangeBtns=(id,list,cur)=>`<div class="vl-rng" id="${id}">${list.map(([l,y])=>`<button type="button" class="btn ghost sm ${String(y)===String(cur)?"on":""}" data-y="${y}">${l}</button>`).join("")}<span class="vl-note">· drag the strip under the chart to zoom</span></div>`;
VL.wireRange=(id,host,onPick)=>{const box=document.getElementById(id);if(!box)return;box.querySelectorAll("button").forEach(b=>b.onclick=()=>{box.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));const y=+b.dataset.y;const api=host&&host._vl;if(!api)return;api.set(y?[api.X1-y*365.25*864e5,api.X1]:[api.X0,api.X1]);onPick&&onPick(y)})};

/* heatmap: rows × cols of numbers, color low→high (or reversed), highlighted cell, tooltip */
VL.heat=(host,o)=>{if(!host)return;const R=o.rows,Cc=o.cols,V=o.v;const W=VL.W(host),ph=W<520;const pl=ph?62:84,pt=26,pb=8,pr=8;const cw=(W-pl-pr)/Cc.length,chh=ph?26:30,h=pt+chh*R.length+pb+18;
 const vals=V.flat().filter(isFinite);const mn=o.min??Math.min(...vals),mx=o.max??Math.max(...vals);const dk=VL.dark();const lo=dk?[27,35,48]:[238,244,255],hi=dk?[143,179,255]:[22,50,92],hot=dk?[255,122,112]:[180,35,24];
 const neu=dk?[27,35,48]:[246,247,249],cool=dk?[79,209,165]:[6,118,71],mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
 const col=v=>{if(!isFinite(v))return"var(--panel2)";let t=(v-mn)/((mx-mn)||1);t=Math.min(1,Math.max(0,o.rev?1-t:t));const c=o.diverge?(t<.5?mix(cool,neu,t*2):mix(neu,hot,(t-.5)*2)):mix(lo,hi,t);return`rgb(${c.map(Math.round).join(",")})`};
 const ink=v=>{if(!isFinite(v))return"var(--mut)";let t=(v-mn)/((mx-mn)||1);t=Math.min(1,Math.max(0,o.rev?1-t:t));if(o.diverge)return Math.abs(t-.5)>.3?(dk?"#0d1117":"#fff"):"var(--ink)";return t>.55?(dk?"#0d1117":"#fff"):"var(--ink)"};
 const an=!VL.rm();let g=`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(o.aria||"heatmap")}">`;
 g+=`<text x="${pl+(W-pl-pr)/2}" y="11" text-anchor="middle" font-size="11" fill="var(--mut)">${esc(o.xLabel||"")}</text>`;
 g+=Cc.map((c,j)=>`<text x="${(pl+cw*j+cw/2).toFixed(1)}" y="${pt-4}" text-anchor="middle" font-size="${ph?10:11}" fill="var(--mut)">${esc(c)}</text>`).join("");
 g+=R.map((r,i)=>`<text x="${pl-5}" y="${(pt+chh*i+chh/2+4).toFixed(1)}" text-anchor="end" font-size="${ph?10:11}" fill="var(--mut)">${esc(r)}</text>`+Cc.map((c,j)=>{const v=V[i][j];const on=o.hi&&o.hi[0]===i&&o.hi[1]===j;return`<rect class="vl-cell${an?" vl-fade":""}" data-i="${i}" data-j="${j}" x="${(pl+cw*j+1).toFixed(1)}" y="${(pt+chh*i+1).toFixed(1)}" width="${(cw-2).toFixed(1)}" height="${chh-2}" rx="3" fill="${col(v)}" style="${an?`animation-delay:${(i+j)*25}ms`:""}"${on?` stroke="var(--adv-gold,#c9a227)" stroke-width="3"`:""}/>`+(cw>30?`<text x="${(pl+cw*j+cw/2).toFixed(1)}" y="${(pt+chh*i+chh/2+4).toFixed(1)}" text-anchor="middle" font-size="${ph?9.5:11}" fill="${ink(v)}" pointer-events="none" font-weight="${on?700:400}">${esc(o.fmt?o.fmt(v):VL.f2(v,0))}</text>`:"")}).join("")).join("");
 g+=`<text x="${ph?4:pl}" y="${h-4}" font-size="10.5" fill="var(--mut)">${esc(o.yLabel||"")}${o.hi&&!ph?" · gold outline = today":""}</text></svg>`;
 host.classList.add("vl-wrap");host.innerHTML=g+`<div class="vl-tip"></div>`;const tip=host.querySelector(".vl-tip");
 host.querySelectorAll(".vl-cell").forEach(c=>{const sh=ev=>{const i=+c.dataset.i,j=+c.dataset.j;tip.innerHTML=o.tip?o.tip(i,j):`${esc(R[i])} × ${esc(Cc[j])}: <b style="display:inline">${esc(VL.f2(V[i][j]))}</b>`;const hr=host.getBoundingClientRect();let x=ev.clientX-hr.left+12;if(x+200>hr.width)x=Math.max(0,x-220);tip.style.left=x+"px";tip.style.top=Math.max(0,ev.clientY-hr.top-30)+"px";tip.classList.add("on")};c.addEventListener("pointermove",sh);c.addEventListener("pointerdown",sh);c.addEventListener("pointerleave",()=>tip.classList.remove("on"))})};

/* horizontal waterfall / bar rows (HTML: crisp on phones). rows [{l,v,c,on,note}] */
VL.bars=(rows,o={})=>{const mx=Math.max(1e-9,...rows.map(r=>Math.abs(+r.v)||0));return`<div class="vl-wf">${rows.map((r,i)=>`<div class="${r.on?"on":""}">${esc(r.l)}</div><div class="tr"><div class="br" style="width:${(Math.abs(+r.v||0)/mx*100).toFixed(2)}%;background:${r.c||"var(--ax-c1)"};animation-delay:${Math.min(i*40,600)}ms;left:${o.from&&r.from?(r.from/mx*100).toFixed(2)+"%":"0"}"></div></div><div class="vl ${r.on?"on":""}">${esc(o.fmt?o.fmt(r.v,r):String(r.v))}${r.note?` <span class="vl-note">${esc(r.note)}</span>`:""}</div>`).join("")}</div>`};
/* sparkline */
VL.spark=(x,y,o={})=>{const W=o.w||220,h=o.h||46;const ii=x.map((t,i)=>i).filter(i=>isFinite(y[i])&&(!o.from||x[i]>=o.from));if(ii.length<2)return"";const ys=ii.map(i=>y[i]);const mn=Math.min(...ys),mx=Math.max(...ys);const X=t=>2+(t-x[ii[0]])/((x[ii[ii.length-1]]-x[ii[0]])||1)*(W-4),Y=v=>3+(mx-v)/((mx-mn)||1)*(h-6);
 const d=ii.map((i,k)=>(k?"L":"M")+X(x[i]).toFixed(1)+" "+Y(y[i]).toFixed(1)).join("");const l=ii[ii.length-1];return`<svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" style="width:100%;height:${h}px" aria-hidden="true"><path d="${d}L${X(x[l]).toFixed(1)} ${h}L${X(x[ii[0]]).toFixed(1)} ${h}Z" fill="${o.color||"var(--ax-c1)"}" opacity=".12"/><path class="${VL.rm()?"":"vl-ln"}" pathLength="1" d="${d}" fill="none" stroke="${o.color||"var(--ax-c1)"}" stroke-width="1.6"/><circle cx="${X(x[l]).toFixed(1)}" cy="${Y(y[l]).toFixed(1)}" r="2.6" fill="${o.color||"var(--ax-c1)"}"/></svg>`};
/* histogram (SVG) */
VL.hist=(host,vals,o={})=>{if(!host)return;const v=vals.filter(isFinite);if(!v.length){host.innerHTML=`<p class="vl-note">${esc(o.empty||"No values to chart.")}</p>`;return}const W=VL.W(host),h=o.h||170,pl=36,pb=24,pt=10,pr=8;const mn=o.min??Math.min(...v),mx=o.max??Math.max(...v);const B=o.bins||20,bw=((mx-mn)||1)/B;const cnt=new Array(B).fill(0);v.forEach(x=>{cnt[Math.min(B-1,Math.max(0,Math.floor((x-mn)/bw)))]++});const cm=Math.max(...cnt);const cwid=(W-pl-pr)/B;const an=!VL.rm();
 host.classList.add("vl-wrap");host.innerHTML=`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(o.aria||"histogram")}">${cnt.map((c,i)=>`<rect class="${an?"vl-fade":""}" style="${an?`animation-delay:${i*20}ms`:""}" x="${(pl+i*cwid+1).toFixed(1)}" y="${(pt+(h-pt-pb)*(1-c/cm)).toFixed(1)}" width="${Math.max(1,cwid-2).toFixed(1)}" height="${((h-pt-pb)*c/cm).toFixed(1)}" fill="${o.color||"var(--ax-c3)"}" rx="2"><title>${esc((o.fmt||VL.f2)(mn+i*bw)+" – "+(o.fmt||VL.f2)(mn+(i+1)*bw)+": "+(c/v.length*100).toFixed(1)+"%")}</title></rect>`).join("")}
 ${VL.ticks(mn,mx,5).map(t=>`<text x="${(pl+(t-mn)/((mx-mn)||1)*(W-pl-pr)).toFixed(1)}" y="${h-6}" text-anchor="middle" font-size="11" fill="var(--mut)">${esc((o.fmt||VL.f2)(t))}</text>`).join("")}${(o.marks||[]).map(m=>`<line x1="${(pl+(m.v-mn)/((mx-mn)||1)*(W-pl-pr)).toFixed(1)}" x2="${(pl+(m.v-mn)/((mx-mn)||1)*(W-pl-pr)).toFixed(1)}" y1="${pt}" y2="${h-pb}" stroke="${m.color||"var(--adv-gold,#c9a227)"}" stroke-dasharray="4 3"/><text x="${(pl+(m.v-mn)/((mx-mn)||1)*(W-pl-pr)+((m.v-mn)/((mx-mn)||1)>.6?-4:4)).toFixed(1)}" y="${pt+10}" text-anchor="${(m.v-mn)/((mx-mn)||1)>.6?"end":"start"}" font-size="11" fill="${m.color||"var(--adv-gold,#c9a227)"}">${esc(m.label||"")}</text>`).join("")}<line x1="${pl}" x2="${W-pr}" y1="${h-pb}" y2="${h-pb}" stroke="var(--line)"/></svg>`};

/* ---------------- PNG export (downloads capability → normal download → SVG fallback) ---------------- */
VL.resolveVars=str=>{const cs=getComputedStyle(document.documentElement);return str.replace(/var\((--[a-z0-9-]+)(?:,([^)]*))?\)/gi,(m,n,fb)=>(cs.getPropertyValue(n).trim()||(fb||"").trim()||"#888"))};
VL.saveBlob=async(name,blob)=>{try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;if(dl){await dl.save({filename:name,data:blob});toast("Saved "+name);return true}}catch(e){if(e&&(e.code==="declined"||e.code==="cancelled")){toast("Download cancelled");return false}}
 try{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast("Downloading "+name);return true}catch(e){toast("Download blocked");return false}};
/* draw one chart (the first svg inside `host`) onto a canvas with a title block and compliance footer lines, return a PNG blob */
VL.pngBlob=(host,title,lines)=>new Promise((res,rej)=>{const svg=host&&host.querySelector("svg");if(!svg)return rej(new Error("no chart"));const vb=(svg.getAttribute("viewBox")||"0 0 800 300").split(/\s+/).map(Number);const w=vb[2],h=vb[3];
 const cs=getComputedStyle(document.documentElement);const bg=cs.getPropertyValue("--panel").trim()||"#fff",ink=cs.getPropertyValue("--ink").trim()||"#111",mut=cs.getPropertyValue("--mut").trim()||"#666";
 let s=new XMLSerializer().serializeToString(svg);s=VL.resolveVars(s).replace(/class="vl-ln"/g,"").replace(/stroke-dashoffset[^;"]*;?/g,"");if(!/xmlns=/.test(s))s=s.replace("<svg","<svg xmlns=\"http://www.w3.org/2000/svg\"");s=s.replace("<svg",`<svg width="${w}" height="${h}" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif"`);
 const sc=2,pad=20,top=54,foot=16*(lines||[]).length+18;const cv=document.createElement("canvas");cv.width=(w+pad*2)*sc;cv.height=(h+top+foot)*sc;const c=cv.getContext("2d");c.scale(sc,sc);c.fillStyle=bg;c.fillRect(0,0,w+pad*2,h+top+foot);
 c.fillStyle=ink;c.font="600 16px system-ui,sans-serif";c.fillText(String(title||"Chart").slice(0,110),pad,26);c.fillStyle="#b42318";c.font="700 11px system-ui,sans-serif";c.fillText("DRAFT · ILLUSTRATIVE, NOT A QUOTE",pad,44);
 const img=new Image();const url=URL.createObjectURL(new Blob([s],{type:"image/svg+xml;charset=utf-8"}));img.onload=()=>{try{c.drawImage(img,pad,top,w,h);URL.revokeObjectURL(url);c.fillStyle=mut;c.font="11px system-ui,sans-serif";(lines||[]).forEach((l,i)=>{c.fillText(String(l).slice(0,160),pad,top+h+18+i*16)});cv.toBlob(b=>b?res(b):rej(new Error("toBlob failed")),"image/png")}catch(e){rej(e)}};img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("image load blocked"))};img.src=url});
VL.exportPng=async(host,title,file,lines)=>{const L=lines||[VL.foot()];try{const b=await VL.pngBlob(host,title,L);return VL.saveBlob(file.replace(/\.png$/,"")+".png",b)}catch(e){const svg=host&&host.querySelector("svg");if(!svg){toast("Nothing to export");return false}const s=VL.resolveVars(new XMLSerializer().serializeToString(svg));return VL.saveBlob(file.replace(/\.png$/,"")+".svg",new Blob([s.replace("</svg>",`<text x="8" y="14" font-size="10">${esc(L.join(" · "))}</text></svg>`)],{type:"image/svg+xml"}))}};
