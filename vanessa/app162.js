/* app162: Visual Lab page (#vislab) + rate-history tools: Overview & data status, Mortgage rate history explorer, Spread history,
   Yield-curve replay, Fed funds vs 10-yr vs mortgage, Inflation vs rates, Affordability & payment-shock heatmap.
   Charts read the dated datasets in app160 (FRED ids / Freddie Mac / Federal Reserve H.15 / Census), plus newer readings from the
   `ratefactors` db when that collection exists. Rates are illustrative averages, not quotes. No forecasts. Nothing is sent. */
const VL_TOOLS=[];
const VL_GROUPS=["Start","Rates & spreads","Economy","Housing","Simulators","Client"];
const vlAdd=t=>{if(!VL_TOOLS.some(x=>x.id===t.id))VL_TOOLS.push(t)};
const vlKpis=list=>`<div class="vl-kpis">${list.map(([v,l,c])=>`<div class="vl-kpi ${c||""}"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>`;
const vlInp=(id,label,v,o={})=>`<div><label for="${id}">${label}</label>${o.sel?`<select id="${id}">${o.sel.map(x=>{const [a,b]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}" ${String(a)===String(v)?"selected":""}>${esc(b)}</option>`}).join("")}</select>`:`<input id="${id}" type="text" inputmode="decimal" value="${esc(v)}"${o.ph?` placeholder="${esc(o.ph)}"`:""}>`}</div>`;
const vlV=(id,d=0)=>{const e=document.getElementById(id);return e?VL.n(e.value,d):d};
const vlPos=(id,d=0)=>Math.max(0,vlV(id,d));
const vlIll="Rates are illustrative weekly/monthly averages from the cited surveys — not a quote and not an offer of credit. A loan rate quoted to a borrower must show its APR.";
const vlRangeYears=[["1Y",1],["5Y",5],["10Y",10],["20Y",20],["All",0]];

/* ---------- 0) Overview & data status ---------- */
vlAdd({id:"overview",g:"Start",n:"Overview & data status",kw:"visual lab charts datasets sources last observation readout",
 html:()=>`<div class="card"><h4 style="margin:0 0 6px">What the charts say today <span class="sub">computed from the datasets below · no forecasts</span></h4><ul id="vo_read" class="vl-note" style="margin:4px 0 0 18px;padding:0;line-height:1.55"></ul></div>
 <div class="card"><h4 style="margin:0 0 6px">Datasets</h4><div class="p3-tw" style="overflow-x:auto"><table class="vl-tbl" style="width:100%;font-size:12.5px;border-collapse:collapse"><thead><tr><th style="text-align:left">Dataset</th><th style="text-align:left">Series id</th><th style="text-align:left">Source</th><th>First</th><th>Last obs.</th><th style="min-width:110px">Last 10 yrs</th></tr></thead><tbody id="vo_tb"></tbody></table></div><div id="vo_miss" style="margin-top:8px"></div>
 <p class="vl-note" id="vo_meth"></p></div>`,
 mount(){const D=VL.D();const S=D.series;$("#vo_tb").innerHTML=Object.entries(S).map(([k,s])=>{const L=VL.ser(k);return`<tr><td style="padding:4px 6px;border-bottom:1px solid var(--line)">${esc(s.name)}</td><td style="padding:4px 6px;border-bottom:1px solid var(--line);white-space:nowrap">${esc(s.id)}</td><td style="padding:4px 6px;border-bottom:1px solid var(--line)"><a href="${esc(s.url||"#")}" target="_blank" rel="noopener">${esc(s.src)}</a></td><td style="padding:4px 6px;border-bottom:1px solid var(--line);white-space:nowrap">${esc(s.first)}</td><td style="padding:4px 6px;border-bottom:1px solid var(--line);white-space:nowrap">${esc(s.latestDate||s.lastDay||s.last)}${L&&L.live?` · ${esc(L.live.date)} (db)`:""}</td><td style="padding:4px 6px;border-bottom:1px solid var(--line);min-width:110px">${L?VL.spark(L.x,L.y,{w:120,h:28,from:L.x[L.x.length-1]-10*365.25*864e5}):`<span class="vl-note">curve → replay tab</span>`}</td></tr>`}).join("");
  $("#vo_miss").innerHTML=Object.entries(D.missing||{}).map(([k,m])=>`<div class="vl-src"><span class="vl-flag">⚑</span> ${esc(m.name)} (${esc(m.id)}) — data not available — <a href="${esc(m.src)}" target="_blank" rel="noopener">source</a>. ${esc(m.why)}</div>`).join("");
  $("#vo_meth").textContent="Method: "+(D.method||"")+" Dataset built "+(D.built||"—")+". Newer readings from the ratefactors db (when present) are appended as the latest point and labelled. The simulators (rate Monte Carlo, home-price scenarios) are simulations, not forecasts. Rates shown are illustrative weekly/monthly averages from the cited surveys — not a quote; a loan rate quoted to a borrower must show its APR.";
  const R=[];const p=VL.ser("pmms30");if(p){const i=p.x.length-1;const all=p.y.filter(isFinite);R.push(`30-yr PMMS ${VL.pc(p.y[i])} (${VL.iso(p.x[i])}) sits at the ${Math.round(VL.M.rank(all,p.y[i]))}th percentile of every week since ${VL.iso(p.x[0]).slice(0,4)}; the median week is ${VL.pc(VL.M.pctl([...all].sort((a,b)=>a-b),.5))}.`);
   const j=VL.bs(p.x,p.x[i]-365*864e5);R.push(`Change over 52 weeks: ${(p.y[i]-p.y[j]>=0?"+":"")+VL.f2(p.y[i]-p.y[j])} pts (from ${VL.pc(p.y[j])} on ${VL.iso(p.x[j])}).`)}
  const st=VL.spreadToday(),sp=VL.spreadSeries();if(st&&sp){const srt=[...sp.y].sort((a,b)=>a-b);R.push(`Mortgage–Treasury spread ${VL.f2(st.s)} pts (PMMS ${VL.pc(st.pm)} − 10-yr ${VL.pc(st.t10)}; ${st.src}) vs a long-run median of ${VL.f2(VL.M.pctl(srt,.5))} pts — ${Math.round(VL.M.rank(sp.y,st.s))}th percentile since ${VL.iso(sp.x[0]).slice(0,4)}.`)}
  const c=VL.curve();if(c){const f=c.fr[c.fr.length-1];const t2=f.v[c.mats.indexOf("2Y")],t10=f.v[c.mats.indexOf("10Y")],t3m=f.v[c.mats.indexOf("3M")];R.push(`Treasury curve ${esc(f.lab)}: 10-yr − 2-yr ${VL.f2((t10-t2)*100,0)} bp, 10-yr − 3-mo ${VL.f2((t10-t3m)*100,0)} bp — ${t10<t2||t10<t3m?"inverted on at least one measure":"upward-sloping"}.`)}
  const cp=VL.ser("cpiyoy"),pm=VL.monthly("pmms30");if(cp&&pm){let k=cp.y.length-1;while(k>0&&!isFinite(cp.y[k]))k--;const j=VL.bs(pm.x,cp.x[k]);R.push(`CPI ${VL.pc(cp.y[k],1)} y/y (${VL.ym(cp.x[k])}); 30-yr PMMS monthly average ${VL.pc(pm.y[j])} → real mortgage rate about ${VL.pc(pm.y[j]-cp.y[k])}.`)}
  const ms=VL.ser("msupply");if(ms){let k=ms.y.length-1;while(k>0&&!isFinite(ms.y[k]))k--;R.push(`New-home months' supply ${VL.f2(ms.y[k],1)} (${VL.ym(ms.x[k])}), ${Math.round(VL.M.rank(ms.y,ms.y[k]))}th percentile since 1963 — above ~6 months is usually read as a buyer-leaning new-home market.`)}
  $("#vo_read").innerHTML=R.map(x=>`<li>${x}</li>`).join("")||"<li>No datasets loaded.</li>"}});

/* ---------- 1) Mortgage rate history explorer ---------- */
vlAdd({id:"ratehist",g:"Rates & spreads",n:"Mortgage rate history explorer",kw:"pmms history 30 year 15 year since 1971 percentile record high low annotations zoom",
 html:()=>`<div class="card"><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center"><h4 style="margin:0">Freddie Mac PMMS, weekly since 1971</h4><span class="sp"></span>
 <label class="vl-note"><input type="checkbox" id="rh_15" checked> 15-yr</label><label class="vl-note">Percentile bands from <select id="rh_basis" class="vl-inl"><option value="0">all weeks since 1971</option><option value="20">last 20 years</option><option value="10">last 10 years</option></select></label></div>
 ${VL.rangeBtns("rh_rng",vlRangeYears,store.get("vl_rh_rng",0))}<div id="rh_k"></div><div id="rh_c"></div><div id="rh_s"></div>
 <p class="vl-note">Bands: 10th–90th and 25th–75th percentile of the 30-yr weekly readings over the chosen basis; dashed gold = median. Annotations are computed from the data (series maximum/minimum, Fed target-range moves in FRED DFEDTARU). ${vlIll}</p>${VL.na("usrec","Recession shading (NBER, FRED USREC)")}</div>`,
 mount(){const draw=()=>{const p=VL.ser("pmms30"),q=VL.ser("pmms15");if(!p){$("#rh_c").innerHTML=VL.na("pmms30");return}
  const yrs=+$("#rh_basis").value;const t0=yrs?p.x[p.x.length-1]-yrs*365.25*864e5:-Infinity;const base=p.y.filter((v,i)=>isFinite(v)&&p.x[i]>=t0).sort((a,b)=>a-b);const P=k=>VL.M.pctl(base,k);
  const i=p.x.length-1;const j=VL.bs(p.x,p.x[i]-365*864e5);$("#rh_k").innerHTML=vlKpis([[VL.pc(p.y[i]),"30-yr · "+VL.iso(p.x[i])+(p.live?" (db)":""),"hot"],[q?VL.pc(q.y[q.y.length-1]):"—","15-yr · "+(q?VL.iso(q.x[q.x.length-1]):"⚑")],[(p.y[i]-p.y[j]>=0?"+":"")+VL.f2(p.y[i]-p.y[j])+" pts","30-yr change, 52 weeks"],[Math.round(VL.M.rank(base,p.y[i]))+"th","percentile vs basis"],[VL.pc(P(.5)),"basis median"]]);
  const A=(VL.D().annotations||[]).map(a=>({x:Date.parse(a.d+"T00:00:00Z"),label:a.t}));
  const api=VL.ts($("#rh_c"),{aria:"30-year and 15-year mortgage rates since 1971",series:[{name:"30-yr fixed",x:p.x,y:p.y,color:VL.C[0],fmt:v=>VL.pc(v)},...($("#rh_15").checked&&q?[{name:"15-yr fixed",x:q.x,y:q.y,color:VL.C[1],fmt:v=>VL.pc(v)}]:[])],
   hbands:[{lo:P(.1),hi:P(.9),color:"var(--ax-c1)",op:.08,label:"10th–90th pct",legend:1},{lo:P(.25),hi:P(.75),color:"var(--ax-c1)",op:.12,label:"25th–75th",legend:1}],hlines:[{v:P(.5),label:"median "+VL.pc(P(.5))}],ann:A,fmtL:v=>v.toFixed(0)+"%",brush:true,
   range:(()=>{const y=+store.get("vl_rh_rng",0);return y?[p.x[i]-y*365.25*864e5,p.x[i]]:null})()});
  VL.wireRange("rh_rng",$("#rh_c"),y=>store.set("vl_rh_rng",y));$("#rh_s").innerHTML=VL.src(["pmms30","pmms15"])};
  $("#rh_15").onchange=draw;$("#rh_basis").onchange=draw;draw()}});

/* ---------- 2) Spread history ---------- */
vlAdd({id:"spread",g:"Rates & spreads",n:"Mortgage–Treasury spread history",kw:"spread pmms minus 10 year treasury percentile median today",
 html:()=>`<div class="card"><h4 style="margin:0 0 4px">30-yr PMMS minus the 10-yr Treasury, weekly</h4>${VL.rangeBtns("sp_rng",vlRangeYears,store.get("vl_sp_rng",0))}<div id="sp_k"></div><div id="sp_c"></div><div id="sp_c2"></div><div id="sp_s"></div>
 <p class="vl-note">Method: for each PMMS week (dated Thursday) the 10-yr is the Federal Reserve H.15 weekly average for the week ending the next day (Friday; FRED WGS10YR). Today's reading uses the 10-yr on or just before the PMMS date (H.15 daily or the ratefactors db). Long-run median and percentile bands use every week since 1971. The spread covers MBS investor demand, prepayment/volatility risk, guarantee fees and servicing — a wide spread is room for rates to improve if it normalises; it is not a prediction. ${vlIll}</p></div>`,
 mount(){const s=VL.spreadSeries();if(!s||!s.x.length){$("#sp_c").innerHTML=VL.na(VL.D().series.pmms30?"t10w":"pmms30");$("#sp_s").innerHTML=VL.src(["pmms30","t10w"]);return}
  const srt=[...s.y].sort((a,b)=>a-b),P=k=>VL.M.pctl(srt,k);const st=VL.spreadToday();const today=st?st.s:s.y[s.y.length-1];
  $("#sp_k").innerHTML=vlKpis([[VL.f2(today)+" pts","today ("+(st?st.d:"")+")","hot"],[VL.f2(P(.5))+" pts","long-run median"],[Math.round(VL.M.rank(s.y,today))+"th","percentile since "+VL.iso(s.x[0]).slice(0,4)],[st?VL.pc(st.t10+P(.5)):"—","10-yr + median spread (arithmetic, not a forecast)"]]);
  const x=[...s.x],y=[...s.y];if(st&&Date.parse(st.d+"T00:00:00Z")>x[x.length-1]){x.push(Date.parse(st.d+"T00:00:00Z"));y.push(st.s)}
  VL.ts($("#sp_c"),{aria:"Spread between the 30-year mortgage rate and the 10-year Treasury",series:[{name:"Spread (PMMS − 10-yr)",x,y,color:VL.C[3],fmt:v=>VL.f2(v)+" pts"}],hbands:[{lo:P(.1),hi:P(.9),color:"var(--ax-c4)",op:.07,label:"10th–90th",legend:1},{lo:P(.25),hi:P(.75),color:"var(--ax-c4)",op:.12,label:"25th–75th",legend:1}],hlines:[{v:P(.5),label:"median "+VL.f2(P(.5))}],
   vmarks:st?[{x:Date.parse(st.d+"T00:00:00Z"),label:"today "+VL.f2(st.s),color:"var(--adv-gold,#c9a227)"}]:[],fmtL:v=>v.toFixed(1),brush:true,range:(()=>{const yy=+store.get("vl_sp_rng",0);return yy?[x[x.length-1]-yy*365.25*864e5,x[x.length-1]]:null})()});
  VL.wireRange("sp_rng",$("#sp_c"),yy=>store.set("vl_sp_rng",yy));
  VL.ts($("#sp_c2"),{aria:"PMMS and 10-year Treasury",h:200,series:[{name:"30-yr PMMS",x:s.x,y:s.pm,color:VL.C[0],fmt:v=>VL.pc(v)},{name:"10-yr Treasury (weekly avg)",x:s.x,y:s.t10,color:VL.C[2],fmt:v=>VL.pc(v)}],fmtL:v=>v.toFixed(0)+"%",range:[s.x[s.x.length-1]-10*365.25*864e5,s.x[s.x.length-1]]});
  $("#sp_s").innerHTML=VL.src(["pmms30","t10w"])}});

/* ---------- 3) Yield-curve replay ---------- */
vlAdd({id:"curve",g:"Rates & spreads",n:"Animated yield-curve replay",kw:"treasury yield curve replay animation inversion 2s10s 3m10y",
 html:()=>`<div class="card"><div class="vl-play"><button class="btn sm" id="yc_play" type="button">▶ Play</button><input type="range" id="yc_sl" min="0" max="1" value="1" aria-label="Month"><select id="yc_sp" aria-label="Speed"><option value="260">1×</option><option value="120" selected>2×</option><option value="50">4×</option></select><b id="yc_d" style="min-width:130px"></b></div>
 <div id="yc_k"></div><div id="yc_c" class="vl-wrap"></div><div class="vl-leg"><span><i style="background:var(--ax-c1)"></i>curve on the date</span><span><i style="background:var(--vl-hot)"></i>inverted segment (longer maturity yields less)</span><span><i style="background:var(--mut);opacity:.6"></i>12 months earlier (dashed)</span><span><i style="background:var(--adv-gold,#c9a227)"></i>latest</span></div>
 <h4 style="margin:14px 0 4px">10-yr minus 2-yr and 10-yr minus 3-month <span class="sub">shaded = inverted</span></h4><div id="yc_c2"></div><div id="yc_s"></div>
 <p class="vl-note">Monthly averages of daily constant-maturity (par) yields, plus the latest business day. An inverted curve has preceded past recessions, with long and variable lags — this is history, not a prediction. Mortgage rates track the 10-yr far more than the front end.</p></div>`,
 mount(){const C=VL.curve();if(!C){$("#yc_c").innerHTML=VL.na("curve");$("#yc_s").innerHTML=VL.src(["curve"]);return}const F=C.fr,sl=$("#yc_sl");sl.max=F.length-1;sl.value=F.length-1;const iy=C.mats.indexOf("10Y"),i2=C.mats.indexOf("2Y"),i3=C.mats.indexOf("3M");
  const allV=F.flatMap(f=>f.v).filter(isFinite);const ymx=Math.ceil(Math.max(...allV)+.2),ymn=0;
  const frame=k=>{const f=F[k],prev=F[Math.max(0,k-12)],last=F[F.length-1];const host=$("#yc_c");const W=VL.W(host),ph=W<520,h=ph?230:280,pl=ph?36:44,pr=10,pt=12,pb=26;const sx=y=>Math.sqrt(y);const X=y=>pl+(sx(y)-sx(C.yrs[0]))/(sx(30)-sx(C.yrs[0]))*(W-pl-pr),Y=v=>pt+(ymx-v)/(ymx-ymn)*(h-pt-pb);
   const pts=fr=>C.yrs.map((y,j)=>[y,fr.v[j]]).filter(p=>isFinite(p[1]));const line=fr=>pts(fr).map((p,j)=>(j?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("");
   const P=pts(f);let segs="";for(let j=1;j<P.length;j++){const inv=P[j][1]<P[j-1][1]-0.005;segs+=`<line x1="${X(P[j-1][0]).toFixed(1)}" y1="${Y(P[j-1][1]).toFixed(1)}" x2="${X(P[j][0]).toFixed(1)}" y2="${Y(P[j][1]).toFixed(1)}" stroke="${inv?"var(--vl-hot)":"var(--ax-c1)"}" stroke-width="${inv?3.4:2.8}" stroke-linecap="round"/>`}
   host.innerHTML=`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="Treasury yield curve ${esc(f.lab)}">${VL.ticks(ymn,ymx,5).map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" stroke="var(--line)"/><text x="${pl-5}" y="${(Y(t)+4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--mut)">${t}%</text>`).join("")}
    ${C.mats.map((m,j)=>(ph&&["1M","6M","3Y","7Y","20Y"].includes(m))?"":`<text x="${X(C.yrs[j]).toFixed(1)}" y="${h-8}" text-anchor="middle" font-size="11" fill="var(--mut)">${m}</text>`).join("")}
    ${k!==F.length-1?`<path d="${line(last)}" fill="none" stroke="var(--adv-gold,#c9a227)" stroke-width="1.4" opacity=".8"/>`:""}<path d="${line(prev)}" fill="none" stroke="var(--mut)" stroke-width="1.3" stroke-dasharray="5 4" opacity=".6"/>${segs}
    ${P.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3" fill="var(--panel)" stroke="var(--ax-c1)" stroke-width="1.5"><title>${esc(C.mats[C.yrs.indexOf(p[0])]+": "+p[1].toFixed(2)+"%")}</title></circle>`).join("")}</svg>`;
   const s210=(f.v[iy]-f.v[i2])*100,s3m=(f.v[iy]-f.v[i3])*100;$("#yc_d").textContent=f.lab;
   $("#yc_k").innerHTML=vlKpis([[VL.pc(f.v[iy]),"10-yr"],[VL.pc(f.v[i2]),"2-yr"],[isFinite(s210)?Math.round(s210)+" bp":"—","10y − 2y"+(s210<0?" · inverted":""),s210<0?"hot":""],[isFinite(s3m)?Math.round(s3m)+" bp":"—","10y − 3m"+(s3m<0?" · inverted":""),s3m<0?"hot":""]])};
  let timer=null;const stop=()=>{if(timer){clearInterval(timer);timer=null}const b=document.getElementById("yc_play");if(b)b.textContent="▶ Play"};
  $("#yc_play").onclick=()=>{if(timer)return stop();if(+sl.value>=F.length-1)sl.value=0;$("#yc_play").textContent="⏸ Pause";timer=setInterval(()=>{if(!document.getElementById("yc_play"))return stop();const k=+sl.value+1;if(k>F.length-1)return stop();sl.value=k;frame(k)},VL.rm()?600:+$("#yc_sp").value)};
  $("#yc_sp").onchange=()=>{if(timer){stop();$("#yc_play").click()}};sl.oninput=()=>{stop();frame(+sl.value)};VL.onLeave(stop);
  frame(F.length-1);
  const mF=F.filter(f=>!f.day),x=mF.map(f=>f.t),a=mF.map(f=>(f.v[iy]-f.v[i2])*100),b=mF.map(f=>(f.v[iy]-f.v[i3])*100);const sh=[];let st=null;x.forEach((t,j)=>{const inv=a[j]<0;if(inv&&st==null)st=t;if(!inv&&st!=null){sh.push({x0:st,x1:t,label:"10y−2y inverted"});st=null}});if(st!=null)sh.push({x0:st,x1:x[x.length-1]});
  VL.ts($("#yc_c2"),{aria:"10y minus 2y and 10y minus 3m spreads",h:200,series:[{name:"10y − 2y",x,y:a,color:VL.C[0],fmt:v=>Math.round(v)+" bp"},{name:"10y − 3m",x,y:b,color:VL.C[2],fmt:v=>Math.round(v)+" bp"}],shade:sh,shadeName:"10y−2y inverted",hlines:[{v:0,color:"var(--mut)"}],fmtL:v=>Math.round(v)+"bp",brush:true});
  $("#yc_s").innerHTML=VL.src(["curve"])}});

/* ---------- 4) Fed funds vs 10-yr vs mortgage ---------- */
vlAdd({id:"fedvs",g:"Rates & spreads",n:"Fed funds vs 10-yr vs mortgage rate",kw:"fed funds target range ten year treasury mortgage rate dual axis fomc",
 html:()=>`<div class="card"><h4 style="margin:0 0 4px">Monthly: fed funds (target range + effective), 10-yr Treasury, 30-yr PMMS <span class="sub">right axis: mortgage minus fed funds</span></h4>${VL.rangeBtns("fv_rng",vlRangeYears,store.get("vl_fv_rng",20))}<div id="fv_k"></div><div id="fv_c"></div><div id="fv_s"></div>
 <p class="vl-note">The Fed sets the overnight rate; mortgage rates follow the 10-yr Treasury plus a spread, so they can rise while the Fed cuts (and fall before it does). The target range is the value on the last day of each month (FRED DFEDTARU/DFEDTARL, from Dec 2008). PMMS is the monthly average of weekly readings. ${vlIll}</p>${VL.na("tgtOld","Single fed funds target before Dec 2008 (FRED DFEDTAR)")}</div>`,
 mount(){const ff=VL.ser("ffeff"),t10=VL.ser("t10m"),pm=VL.monthly("pmms30"),U=VL.ser("tgtU"),Lw=VL.ser("tgtL");if(!ff||!t10||!pm){$("#fv_c").innerHTML=VL.na(!ff?"ffeff":!t10?"t10m":"pmms30");$("#fv_s").innerHTML=VL.src(["ffeff","t10m","pmms30","tgtU","tgtL"]);return}
  const gap=pm.x.map((t,i)=>{const j=VL.bs(ff.x,t);return Math.abs(ff.x[j]-t)<20*864e5?pm.y[i]-ff.y[j]:NaN});
  const last=a=>{let k=a.y.length-1;while(k>0&&!isFinite(a.y[k]))k--;return k};const kf=last(ff),kt=last(t10),kp=pm.y.length-1;
  $("#fv_k").innerHTML=vlKpis([[U&&Lw?VL.f2(Lw.y[last(Lw)])+"–"+VL.f2(U.y[last(U)])+"%":"⚑","target range · "+(U?VL.ym(U.x[last(U)]):"")],[VL.pc(ff.y[kf]),"effective · "+VL.ym(ff.x[kf])],[VL.pc(t10.y[kt]),"10-yr avg · "+VL.ym(t10.x[kt])],[VL.pc(pm.y[kp]),"30-yr PMMS avg · "+VL.ym(pm.x[kp]),"hot"],[VL.f2(gap[kp])+" pts","mortgage − fed funds"]]);
  const yy=+store.get("vl_fv_rng",20);const end=pm.x[pm.x.length-1];
  VL.ts($("#fv_c"),{aria:"Fed funds, 10-year Treasury and 30-year mortgage rate",series:[{name:"Fed funds effective",x:ff.x,y:ff.y,color:VL.C[3],fmt:v=>VL.pc(v)},{name:"10-yr Treasury",x:t10.x,y:t10.y,color:VL.C[2],fmt:v=>VL.pc(v)},{name:"30-yr PMMS",x:pm.x,y:pm.y,color:VL.C[0],fmt:v=>VL.pc(v)},{name:"Mortgage − fed funds",x:pm.x,y:gap,color:VL.C[4],axis:"R",dash:1,w:1.4,fmt:v=>VL.f2(v)+" pts"}],
   bands:U&&Lw?[{name:"Target range",x:U.x,lo:Lw.y,hi:U.y,color:"var(--ax-c4)",op:.25}]:[],fmtL:v=>v.toFixed(0)+"%",fmtR:v=>v.toFixed(0)+" pts",brush:true,range:yy?[end-yy*365.25*864e5,end]:null});
  VL.wireRange("fv_rng",$("#fv_c"),y=>store.set("vl_fv_rng",y));$("#fv_s").innerHTML=VL.src(["tgtU","tgtL","ffeff","t10m","pmms30"])}});

/* ---------- 5) Inflation vs rates ---------- */
vlAdd({id:"infl",g:"Economy",n:"Inflation vs rates",kw:"cpi inflation core pce real mortgage rate",
 html:()=>`<div class="card"><h4 style="margin:0 0 4px">CPI inflation vs the 30-yr mortgage rate and 10-yr Treasury <span class="sub">monthly</span></h4>${VL.rangeBtns("in_rng",vlRangeYears,store.get("vl_in_rng",20))}<div id="in_k"></div><div id="in_c"></div><div id="in_s"></div>
 <p class="vl-note">Real mortgage rate = 30-yr PMMS monthly average minus CPI year-over-year (backward-looking; a simple teaching measure). Bond investors demand a return above expected inflation, so falling inflation has usually come with lower long rates — not always, and not on a schedule. ${vlIll}</p>${VL.na("pceyoy","Core PCE (FRED PCEPILFE) — the Fed's preferred gauge")}</div>`,
 mount(){const cp=VL.ser("cpiyoy"),pm=VL.monthly("pmms30"),t10=VL.ser("t10m");if(!cp||!pm){$("#in_c").innerHTML=VL.na(!cp?"cpiyoy":"pmms30");$("#in_s").innerHTML=VL.src(["cpiyoy","pmms30"]);return}
  const real=pm.x.map((t,i)=>{const j=VL.bs(cp.x,t);return Math.abs(cp.x[j]-t)<20*864e5?pm.y[i]-cp.y[j]:NaN});let k=cp.y.length-1;while(k>0&&!isFinite(cp.y[k]))k--;let r=real.length-1;while(r>0&&!isFinite(real[r]))r--;
  $("#in_k").innerHTML=vlKpis([[VL.pc(cp.y[k],1),"CPI y/y · "+VL.ym(cp.x[k])],[VL.pc(pm.y[r]),"30-yr PMMS avg · "+VL.ym(pm.x[r])],[VL.pc(real[r]),"real mortgage rate","hot"],[Math.round(VL.M.rank(real,real[r]))+"th","real-rate percentile since 1971"]]);
  const end=pm.x[pm.x.length-1],yy=+store.get("vl_in_rng",20);
  VL.ts($("#in_c"),{aria:"CPI inflation, mortgage rate and real mortgage rate",series:[{name:"CPI y/y",x:cp.x,y:cp.y,color:VL.C[3],fmt:v=>VL.pc(v,1)},{name:"30-yr PMMS",x:pm.x,y:pm.y,color:VL.C[0],fmt:v=>VL.pc(v)},...(t10?[{name:"10-yr Treasury",x:t10.x,y:t10.y,color:VL.C[2],fmt:v=>VL.pc(v),w:1.3}]:[]),{name:"Real mortgage rate",x:pm.x,y:real,color:VL.C[4],dash:1,fmt:v=>VL.pc(v)}],hlines:[{v:0,color:"var(--mut)"},{v:2,label:"2% inflation goal",color:"var(--good)"}],fmtL:v=>v.toFixed(0)+"%",brush:true,range:yy?[end-yy*365.25*864e5,end]:null});
  VL.wireRange("in_rng",$("#in_c"),y=>store.set("vl_in_rng",y));$("#in_s").innerHTML=VL.src(["cpiyoy","pmms30","t10m","pceyoy"])}});

/* ---------- 6) Affordability & payment-shock heatmap ---------- */
vlAdd({id:"afford",g:"Housing",n:"Affordability over time + payment-shock heatmap",kw:"affordability payment median home price income payment shock heatmap rate price",
 html:()=>{const mp=VL.ser("medprice");let k=mp?mp.y.length-1:0;if(mp)while(k>0&&!isFinite(mp.y[k]))k--;const p0=mp?Math.round(mp.y[k]/1000)*1000:500000;
  return`<div class="card"><div class="vl-grid">${vlInp("af_dn","Down payment %",20)}${vlInp("af_term","Term (years)",30,{sel:[[30,"30"],[15,"15"]]})}${vlInp("af_inc","Household income $/yr (yours — optional)","",{ph:"e.g. 120000"})}${vlInp("af_px","Heatmap: price $",p0)}</div>
  <h4 style="margin:12px 0 4px">P&I on the median new home at that month's 30-yr PMMS</h4><div id="af_k"></div><div id="af_c"></div><div id="af_s"></div>${VL.na("income","Median household income (Census / FRED MEHOINUSA646N) — payment-to-income history")}
  <h4 style="margin:14px 0 4px">Payment-shock heatmap <span class="sub">monthly P&I by rate × price · gold = today's PMMS and your price</span></h4><div id="af_h"></div>
  <p class="vl-note">P&I only (no taxes, insurance, MI or HOA). Census median is for <i>new</i> single-family houses sold (NSA, monthly); months between the history workbook and the current release are blank. ${vlIll}</p></div>`},
 mount(){const mp=VL.ser("medprice"),pm=VL.monthly("pmms30");
  const draw=()=>{const dn=Math.min(95,vlPos("af_dn",20)),n=(vlV("af_term",30)===15?15:30)*12,inc=vlPos("af_inc",0),px=vlPos("af_px",0);
   if(mp&&pm){const x=[],pi=[],rt=[];mp.x.forEach((t,i)=>{if(!isFinite(mp.y[i]))return;const j=VL.bs(pm.x,t);if(Math.abs(pm.x[j]-t)>20*864e5)return;x.push(t);pi.push(VL.M.pmt(mp.y[i]*(1-dn/100),pm.y[j],n));rt.push(pm.y[j])});
    const L=x.length-1;$("#af_k").innerHTML=L>=0?vlKpis([[VL.m(pi[L]),"P&I · "+VL.ym(x[L]),"hot"],[VL.m(mp.y[VL.bs(mp.x,x[L])]),"median new-home price"],[VL.pc(rt[L]),"30-yr PMMS avg"],[inc>0?VL.pc(pi[L]*12/inc*100,1):"enter income","P&I ÷ your income"],[(()=>{const j=VL.bs(x,x[L]-5*365.25*864e5);return(pi[L]/pi[j]*100-100>=0?"+":"")+VL.f2(pi[L]/pi[j]*100-100,0)+"%"})(),"P&I vs 5 years earlier"]]):"";
    VL.ts($("#af_c"),{aria:"Monthly principal and interest on the median new home",series:[{name:"P&I on median new home",x,y:pi,color:VL.C[0],area:1,fmt:v=>VL.m(v)},{name:"30-yr PMMS",x,y:rt,color:VL.C[1],axis:"R",w:1.3,fmt:v=>VL.pc(v)}],fmtL:v=>VL.k(v),fmtR:v=>v.toFixed(0)+"%",brush:true,range:[x[L]-20*365.25*864e5,x[L]]})}
   else $("#af_c").innerHTML=VL.na(!mp?"medprice":"pmms30");
   $("#af_s").innerHTML=VL.src(["medprice","pmms30"]);
   const p=VL.ser("pmms30");const r0=p?p.y[p.y.length-1]:6.5;const ph=VL.W($("#af_h"))<520;const step=.5,nc=ph?6:8;const rc=Math.round(r0/step)*step;const cols=[];for(let c=0;c<nc;c++)cols.push(+(rc-step*Math.floor(nc/2)+c*step).toFixed(2));const rows=[];const base=Math.max(50000,Math.round((px||500000)/50000)*50000);for(let r=-3;r<=3;r++)rows.push(Math.max(50000,base+r*50000));
   const V=rows.map(pr=>cols.map(rr=>VL.M.pmt(pr*(1-dn/100),Math.max(0,rr),n)));const ci=cols.indexOf(rc),ri=3;const ref=V[ri][ci];
   VL.heat($("#af_h"),{rows:rows.map(v=>VL.k(v)),cols:cols.map(v=>v.toFixed(1)+"%"),v:V,hi:[ri,ci],xLabel:"30-yr rate",yLabel:"Price ("+dn+"% down) · cells = P&I/mo",fmt:v=>VL.k(v).replace("$",""),aria:"Payment shock heatmap",
    tip:(i,j)=>`<b>${esc(VL.k(rows[i]))} at ${esc(cols[j].toFixed(2))}%</b>P&I ${esc(VL.m(V[i][j]))}/mo<br>vs today's cell ${esc((V[i][j]-ref>=0?"+":"−")+VL.m(Math.abs(V[i][j]-ref)).replace("−",""))}/mo${inc>0?`<br>${esc(VL.pc(V[i][j]*12/inc*100,1))} of your income`:""}`})};
  $$("#vl_body input,#vl_body select").forEach(e=>e.addEventListener("input",draw));draw()}});
