/* app140: Desk pages part 3 — shared helpers + Scenario Log (#scenlog).
   A rate-sheet-free log of the scenarios Steven runs for prospects: what was asked, the numbers, an illustrative rate he typed
   (never a lender rate sheet, never compensation), the market index on the day, status and follow-up date. Data stays in this browser
   (store). Nothing is sent. Shared helpers P3.* are used by app141–app144. */
const P3={
 n:v=>{const x=parseFloat(String(v??"").replace(/[$,%\s]/g,""));return isFinite(x)?x:0},
 p:v=>Math.max(0,P3.n(v)),
 m:v=>(typeof LX!=="undefined"?LX.m(v):"$"+Math.round(v||0).toLocaleString()),
 pc:(v,d=2)=>isFinite(v)?(+v).toFixed(d)+"%":"—",
 iso:d=>{if(!(d instanceof Date)||isNaN(d))return"";const z=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())},
 d:s=>{if(!s)return null;const m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return null;const d=new Date(+m[1],+m[2]-1,+m[3]);return isNaN(d)?null:d},
 fmt:d=>d?d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"}):"—",
 days:(a,b)=>a&&b?Math.round((b-a)/864e5):NaN,
 today:()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())},
 addM:(d,n)=>{if(!d)return null;const y=d.getFullYear(),m=d.getMonth()+n,last=new Date(y,m+1,0).getDate();return new Date(y,m,Math.min(d.getDate(),last))},
 uid:()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),
 get:(k,def)=>{try{const v=store.get(k,def);return v==null?def:v}catch(e){return def}},
 set:(k,v)=>{try{store.set(k,v)}catch(e){}},
 inp:(id,label,v,o={})=>`<div class="${o.ph?"lx-ph":""}"><label for="${id}">${o.ph?"⚑ ":""}${label}</label>${o.sel?`<select id="${id}" data-f="${o.f||id}">${o.sel.map(x=>{const [a,b]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}" ${String(a)===String(v)?"selected":""}>${esc(b)}</option>`}).join("")}</select>`:o.ta?`<textarea id="${id}" data-f="${o.f||id}" rows="${o.rows||3}" placeholder="${esc(o.hint||"")}">${esc(v??"")}</textarea>`:`<input id="${id}" data-f="${o.f||id}" type="${o.t||"text"}" inputmode="${o.t==="date"?"":o.num?"decimal":""}" value="${esc(v??"")}" placeholder="${esc(o.hint||"")}">`}</div>`,
 csv:rows=>rows.map(r=>r.map(c=>{const s=String(c??"");return/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}).join(",")).join("\n"),
 save:(name,text,type)=>{if(typeof dlSaveText==="function")return dlSaveText(name,text,type||"text/plain");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain"}));a.download=name;a.click()},
 copy:t=>{try{navigator.clipboard.writeText(t).then(()=>toast("Copied — draft only, nothing was sent"),()=>toast("Copy blocked — select the text instead"))}catch(e){toast("Copy blocked — select the text instead")}},
 foot:"DRAFT — review before use. Steven Shearrill · NMLS 2449246 · Patriot Pacific Financial Corp · NMLS 1921615 · Equal Housing Opportunity. Estimates for discussion only; not a loan approval, commitment or Loan Estimate. Rates are illustrative, not a quote.",
 mkt:()=>{try{const m=typeof ADV!=="undefined"&&ADV.mkt?ADV.mkt():(typeof market!=="undefined"?market:{});return{pmms30:+m.pmms30||0,pmms15:+m.pmms15||0,va:+m.vapar30||0,mnd:+m.mnd30||0,asOf:String(m.asOf||"").split(" · ")[0]}}catch(e){return{pmms30:0,pmms15:0,va:0,mnd:0,asOf:""}}},
 head:(t,sub,lead)=>`<div class="card" style="border-left:4px solid var(--accent,#c9a227)"><h3 style="margin:0">${t} <span class="sub">${sub}</span></h3>${lead?`<p class="sm mut" style="margin:6px 0 0">${lead}</p>`:""}</div>`,
 pill:(t,c)=>`<span class="ax-pill ${c||""}">${esc(t)}</span>`,
 anim:root=>{try{(root||document).querySelectorAll(".p3-in").forEach((e,i)=>{e.style.animationDelay=Math.min(i*40,400)+"ms"})}catch(e){}}
};
if(!document.getElementById("p3_css")){const st=document.createElement("style");st.id="p3_css";st.textContent=`
.p3-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px 10px}
.p3-grid label{font-size:12px;color:var(--mut,#6b7280);display:block;margin-bottom:2px}
.p3-grid input,.p3-grid select,.p3-grid textarea{width:100%;box-sizing:border-box;min-width:0}
.p3-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:10px 0}
.p3-kpi{border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:10px 12px;background:var(--panel,#fff)}
.p3-kpi b{display:block;font-size:20px;line-height:1.2}
.p3-kpi span{font-size:12px;color:var(--mut,#6b7280)}
.p3-kpi.hot{border-color:var(--adv-gold,#c9a227)}
.p3-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}
.p3-tw table{width:100%;border-collapse:collapse;font-size:13px}
.p3-tw th,.p3-tw td{padding:6px 8px;border-bottom:1px solid var(--line,#e5e7eb);text-align:left;vertical-align:top;white-space:nowrap}
.p3-tw td.w{white-space:normal;min-width:160px}
.p3-tw tr.sel td{background:color-mix(in srgb,var(--adv-gold,#c9a227) 14%,transparent)}
.p3-draft{white-space:pre-wrap;font-size:13px;border:1px dashed var(--line,#d1d5db);border-radius:10px;padding:10px;background:color-mix(in srgb,var(--panel,#fff) 92%,var(--adv-gold,#c9a227));max-width:100%;overflow-wrap:anywhere}
.p3-in{animation:p3in .35s ease both}
@keyframes p3in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.p3-in{animation:none}}
.p3-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.p3-warn{border-left:4px solid var(--warn,#d97706);padding:8px 12px;border-radius:8px;background:color-mix(in srgb,var(--warn,#d97706) 10%,transparent);font-size:13px}
.p3-ok{border-left:4px solid var(--good,#12805c);padding:8px 12px;border-radius:8px;background:color-mix(in srgb,var(--good,#12805c) 10%,transparent);font-size:13px}
.p3-cmp{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}
.p3-cmp .p3-kpi div{display:flex;justify-content:space-between;gap:6px;font-size:13px;padding:2px 0;border-bottom:1px dotted var(--line,#e5e7eb)}
`;document.head.appendChild(st)}

/* ---------- Scenario Log ---------- */
const SL_STATUS=[["quoted","Scenario run"],["considering","Client considering"],["applied","Applied"],["closed","Closed"],["dead","Did not proceed"]];
const SL_PROG=[["conv","Conventional"],["fha","FHA"],["va","VA"],["usda","USDA"],["jumbo","Jumbo"],["nonqm","Non-QM"],["heloc","HELOC / 2nd"],["other","Other"]];
const SL={
 all:()=>{const a=P3.get("sl_log",[]);return Array.isArray(a)?a:[]},
 put:a=>P3.set("sl_log",a),
 blank:()=>({id:P3.uid(),date:P3.iso(P3.today()),who:"",purpose:"purchase",prog:"conv",price:"",loan:"",fico:"",dti:"",term:"30",rate:"",pts:"",fees:"",status:"quoted",follow:"",notes:""}),
 calc:s=>{const price=P3.p(s.price),loan=P3.p(s.loan),r=P3.p(s.rate),n=Math.max(1,Math.round(P3.p(s.term)||30))*12,pts=P3.p(s.pts),fees=P3.p(s.fees);
  const ltv=price?loan/price*100:NaN;const pi=loan&&typeof ADV!=="undefined"?ADV.pmt(loan,r,n):0;const fc=loan*pts/100+fees;
  const apr=loan&&r&&typeof LX!=="undefined"?LX.apr(loan,r,n,fc):NaN;const mk=+s.mkt||0;const vs=r&&mk?r-mk:NaN;
  const fu=P3.d(s.follow),due=fu?P3.days(P3.today(),fu):NaN;return{price,loan,r,n,pts,fees,ltv,pi,fc,apr:isFinite(apr)?apr:NaN,vs,due}},
 stats:L=>{const by={};SL_STATUS.forEach(([k])=>by[k]=0);L.forEach(s=>by[s.status]=(by[s.status]||0)+1);const prog={};L.forEach(s=>prog[s.prog]=(prog[s.prog]||0)+1);
  const t=P3.today();const due=L.filter(s=>{const d=P3.d(s.follow);return d&&d<=t&&!/dead|closed/.test(s.status)}).length;
  const conv=L.length?((by.applied||0)+(by.closed||0))/L.length*100:0;return{by,prog,due,conv}}
};
PAGE.scenlog={html:()=>{return P3.head("Scenario Log",`rate-sheet-free · ${SL.all().length} saved in this browser · nothing is sent`,"Log each scenario you run for a prospect: the ask, the numbers, an illustrative rate you typed (never a lender rate sheet and never compensation), the market index that day, and the follow-up. Compare up to three side by side and export to CSV.")+
 `<div class="card"><h4 style="margin:0 0 8px">New / edit scenario</h4><div class="p3-grid" id="sl_form"></div><div class="p3-row" style="margin-top:10px"><button class="btn" id="sl_save" type="button">Save scenario</button><button class="btn ghost" id="sl_new" type="button">Clear form</button><span class="sp"></span><span class="sm mut" id="sl_live"></span></div></div>
 <div class="p3-kpis" id="sl_kpis"></div>
 <div class="card"><div class="p3-row"><h4 style="margin:0">Saved scenarios</h4><span class="sp"></span><select id="sl_filter" aria-label="Filter by status" style="max-width:200px"><option value="">All statuses</option>${SL_STATUS.map(([k,t])=>`<option value="${k}">${t}</option>`).join("")}<option value="due">Follow-up due</option></select><input id="sl_q" placeholder="Search name / notes" style="max-width:180px"><button class="btn ghost sm" id="sl_csv" type="button">⬇ CSV</button><button class="btn ghost sm" id="sl_ex" type="button">Load 3 examples</button></div><div class="p3-tw" id="sl_tbl" style="margin-top:8px"></div></div>
 <div class="card"><h4 style="margin:0 0 8px">Side by side <span class="sub">tick up to 3 rows</span></h4><div id="sl_cmp"></div></div>
 <div class="grid g2"><div class="card"><h4 style="margin:0 0 8px">Pipeline mix</h4><div id="sl_ch1"></div></div><div class="card"><h4 style="margin:0 0 8px">Typed rate vs. market index on the day</h4><div id="sl_ch2"></div></div></div>
 <div class="card"><h4 style="margin:0 0 8px">Follow-up note (draft)</h4><pre class="p3-draft" id="sl_draft">Select a scenario row to draft a follow-up note.</pre><div class="p3-row" style="margin-top:6px"><button class="btn ghost sm" id="sl_copy" type="button">Copy draft</button><span class="sm mut">Copy only — nothing is emailed or texted from here.</span></div></div>
 <p class="sm mut">APR is estimated from the typed rate, points and finance charges you enter. Rates are illustrative, not a quote; verify pricing with the lender/AE and issue a Loan Estimate for any application. Records stay in this browser.</p>`},
 mount(){let cur=SL.blank(),pick=[],sel=null;const mk=P3.mkt();
  const form=()=>{$("#sl_form").innerHTML=[P3.inp("sl_date","Date",cur.date,{t:"date",f:"date"}),P3.inp("sl_who","Client (initials or nickname)",cur.who,{f:"who",hint:"e.g. J.R. — keep PII out"}),P3.inp("sl_purpose","Purpose",cur.purpose,{f:"purpose",sel:[["purchase","Purchase"],["rateterm","Rate/term refi"],["cashout","Cash-out refi"],["heloc","HELOC / 2nd"]]}),P3.inp("sl_prog","Program",cur.prog,{f:"prog",sel:SL_PROG}),P3.inp("sl_price","Price / value $",cur.price,{f:"price",num:1}),P3.inp("sl_loan","Loan amount $",cur.loan,{f:"loan",num:1}),P3.inp("sl_fico","Credit score",cur.fico,{f:"fico",num:1}),P3.inp("sl_dti","DTI %",cur.dti,{f:"dti",num:1}),P3.inp("sl_term","Term (yrs)",cur.term,{f:"term",num:1}),P3.inp("sl_rate","Rate % (illustrative, typed)",cur.rate,{f:"rate",num:1}),P3.inp("sl_pts","Points %",cur.pts,{f:"pts",num:1}),P3.inp("sl_fees","Other finance charges $",cur.fees,{f:"fees",num:1}),P3.inp("sl_status","Status",cur.status,{f:"status",sel:SL_STATUS}),P3.inp("sl_follow","Follow-up date",cur.follow,{t:"date",f:"follow"}),P3.inp("sl_notes","Notes",cur.notes,{f:"notes",ta:1,rows:2})].join("");
   $$("#sl_form [data-f]").forEach(i=>i.addEventListener("input",()=>{cur[i.dataset.f]=i.value;live()}));live()};
  const live=()=>{const c=SL.calc(Object.assign({},cur,{mkt:cur.mkt||mk.pmms30}));$("#sl_live").textContent=c.loan?`LTV ${P3.pc(c.ltv,1)} · P&I ${P3.m(c.pi)} · APR est. ${isFinite(c.apr)?P3.pc(c.apr,3):"—"} · illustrative, not a quote`:"Enter a loan amount to see LTV, P&I and APR"};
  const draw=()=>{const L=SL.all(),f=$("#sl_filter").value,q=$("#sl_q").value.trim().toLowerCase(),t=P3.today();
   const V=L.filter(s=>(!f||(f==="due"?(P3.d(s.follow)&&P3.d(s.follow)<=t&&!/dead|closed/.test(s.status)):s.status===f))&&(!q||(s.who+" "+s.notes).toLowerCase().includes(q))).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
   const S=SL.stats(L);$("#sl_kpis").innerHTML=[[L.length,"scenarios logged"],[S.by.considering||0,"client considering"],[(S.by.applied||0)+(S.by.closed||0),"applied or closed"],[P3.pc(S.conv,0),"scenario → application"],[S.due,"follow-ups due",S.due?"hot":""],[mk.pmms30?P3.pc(mk.pmms30,2):"—","PMMS 30-yr today"+(mk.asOf?" ("+mk.asOf+")":"")]].map(([v,l,c])=>`<div class="p3-kpi p3-in ${c||""}"><b>${v}</b><span>${esc(l)}</span></div>`).join("");
   $("#sl_tbl").innerHTML=V.length?`<table><thead><tr><th></th><th>Date</th><th>Client</th><th>Program</th><th>Loan</th><th>LTV</th><th>Rate · APR est. (illustrative)</th><th>vs index</th><th>Status</th><th>Follow-up</th><th></th></tr></thead><tbody>${V.map(s=>{const c=SL.calc(s);return`<tr data-id="${s.id}" class="${sel===s.id?"sel":""}"><td><input type="checkbox" data-pick="${s.id}" ${pick.includes(s.id)?"checked":""} aria-label="Compare"></td><td>${esc(s.date)}</td><td>${esc(s.who||"—")}</td><td>${esc((SL_PROG.find(p=>p[0]===s.prog)||[,s.prog])[1])}</td><td>${c.loan?P3.m(c.loan):"—"}</td><td>${isFinite(c.ltv)?P3.pc(c.ltv,1):"—"}</td><td>${c.r?P3.pc(c.r,3):"—"} · ${isFinite(c.apr)?P3.pc(c.apr,3):"—"}</td><td>${isFinite(c.vs)?(c.vs>=0?"+":"")+c.vs.toFixed(2):"—"}</td><td>${esc((SL_STATUS.find(x=>x[0]===s.status)||[,s.status])[1])}</td><td>${s.follow?esc(s.follow)+(isFinite(c.due)&&c.due<=0&&!/dead|closed/.test(s.status)?" "+P3.pill("due","no"):""):"—"}</td><td><button class="btn ghost sm" data-ed="${s.id}" type="button">Edit</button> <button class="btn ghost sm" data-del="${s.id}" type="button" aria-label="Delete">✕</button></td></tr>`}).join("")}</tbody></table>`:`<p class="sm mut">No scenarios yet${f||q?" for this filter":""}. Save one above, or load the three examples to see the layout.</p>`;
   $$("#sl_tbl [data-pick]").forEach(b=>b.onchange=()=>{const id=b.dataset.pick;pick=b.checked?[...pick.filter(x=>x!==id),id].slice(-3):pick.filter(x=>x!==id);draw()});
   $$("#sl_tbl [data-ed]").forEach(b=>b.onclick=()=>{const s=SL.all().find(x=>x.id===b.dataset.ed);if(s){cur=Object.assign(SL.blank(),s);form();window.scrollTo({top:0,behavior:"smooth"})}});
   $$("#sl_tbl [data-del]").forEach(b=>b.onclick=()=>{if(!confirm("Delete this scenario from this browser?"))return;SL.put(SL.all().filter(x=>x.id!==b.dataset.del));pick=pick.filter(x=>x!==b.dataset.del);draw()});
   $$("#sl_tbl tr[data-id]").forEach(r=>r.addEventListener("click",e=>{if(e.target.closest("button,input"))return;sel=r.dataset.id;draft();$$("#sl_tbl tr").forEach(x=>x.classList.toggle("sel",x.dataset.id===sel))}));
   const C=pick.map(id=>L.find(s=>s.id===id)).filter(Boolean);$("#sl_cmp").innerHTML=C.length?`<div class="p3-cmp">${C.map((s,i)=>{const c=SL.calc(s);const best=C.length>1&&C.every(o=>{const x=SL.calc(o);return!isFinite(x.apr)||!isFinite(c.apr)||c.apr<=x.apr});return`<div class="p3-kpi p3-in ${best?"hot":""}"><b>${esc(s.who||"Scenario "+(i+1))}</b><span>${esc(s.date)} · ${esc((SL_PROG.find(p=>p[0]===s.prog)||[,s.prog])[1])}${best?" · lowest APR est.":""}</span>${[["Loan",c.loan?P3.m(c.loan):"—"],["LTV",isFinite(c.ltv)?P3.pc(c.ltv,1):"—"],["Rate (typed)",c.r?P3.pc(c.r,3):"—"],["APR est.",isFinite(c.apr)?P3.pc(c.apr,3):"—"],["P&I",c.pi?P3.m(c.pi):"—"],["Points + fees",P3.m(c.fc)],["Credit · DTI",(s.fico||"—")+" · "+(s.dti?s.dti+"%":"—")]].map(([a,b])=>`<div><span>${a}</span><b style="font-size:13px;display:inline">${b}</b></div>`).join("")}</div>`}).join("")}</div><p class="sm mut">Lowest APR estimate is highlighted only as arithmetic on the numbers you typed — not a recommendation of a lender or a quote.</p>`:`<p class="sm mut">Tick up to three rows in the table to compare them here.</p>`;
   const parts=SL_STATUS.map(([k,t],i)=>({l:t,v:S.by[k]||0,c:AX.C[i%4]}));
   $("#sl_ch1").innerHTML=L.length&&typeof axHBars==="function"?axHBars(parts,{fmt:v=>String(Math.round(v))}):`<p class="sm mut">Chart appears once scenarios are saved.</p>`;
   const R=L.filter(s=>P3.p(s.rate)&&+s.mkt).slice(-12);$("#sl_ch2").innerHTML=R.length&&typeof axHBars==="function"?axHBars(R.map(s=>({l:(s.who||"—")+" "+s.date.slice(5),v:+(P3.p(s.rate)-(+s.mkt)).toFixed(3),c:P3.p(s.rate)>=+s.mkt?AX.C[1]:AX.C[2],note:"index "+(+s.mkt).toFixed(2)+"%"})),{fmt:v=>(v>=0?"+":"")+v.toFixed(2)+" pt"}):`<p class="sm mut">Saved scenarios with a typed rate show the spread to the PMMS 30-yr index captured that day.</p>`;
   P3.anim($("#view"));draft()};
  const draft=()=>{const s=SL.all().find(x=>x.id===sel);if(!s){$("#sl_draft").textContent="Select a scenario row to draft a follow-up note.";return}const c=SL.calc(s);
   $("#sl_draft").textContent=`Hi ${s.who||"there"},\n\nThanks for talking through your ${s.purpose==="purchase"?"home purchase":"refinance"} on ${s.date}. Here is the scenario we looked at, for discussion only:\n• Program: ${(SL_PROG.find(p=>p[0]===s.prog)||[,s.prog])[1]}\n• Loan amount: ${c.loan?P3.m(c.loan):"—"}${isFinite(c.ltv)?` (about ${c.ltv.toFixed(1)}% of the price/value)`:""}\n• Illustrative rate ${c.r?c.r.toFixed(3)+"%":"—"} · estimated APR ${isFinite(c.apr)?c.apr.toFixed(3)+"%":"—"} · principal & interest about ${c.pi?P3.m(c.pi):"—"}/mo\n\nRates change daily and this is not a quote, a Loan Estimate or an approval. When you're ready, I'll run current pricing and send an official Loan Estimate.\n\n${P3.foot}`};
  $("#sl_save").onclick=()=>{const L=SL.all();const rec=Object.assign({},cur);if(!rec.mkt)rec.mkt=String(rec.prog==="va"&&mk.va?mk.va:mk.pmms30||"");rec.mktAsOf=rec.mktAsOf||mk.asOf;const i=L.findIndex(x=>x.id===rec.id);if(i>=0)L[i]=rec;else L.push(rec);SL.put(L);toast("Saved in this browser");cur=SL.blank();form();draw()};
  $("#sl_new").onclick=()=>{cur=SL.blank();form()};
  $("#sl_filter").onchange=draw;$("#sl_q").oninput=draw;
  $("#sl_csv").onclick=()=>{const L=SL.all();P3.save("scenario-log.csv",P3.csv([["date","client","purpose","program","price","loan","ltv","fico","dti","term","rate_typed","apr_est","points","fees","index_on_day","status","follow_up","notes"],...L.map(s=>{const c=SL.calc(s);return[s.date,s.who,s.purpose,s.prog,c.price,c.loan,isFinite(c.ltv)?c.ltv.toFixed(2):"",s.fico,s.dti,s.term,s.rate,isFinite(c.apr)?c.apr.toFixed(3):"",s.pts,s.fees,s.mkt||"",s.status,s.follow,s.notes]})]),"text/csv")};
  $("#sl_copy").onclick=()=>P3.copy($("#sl_draft").textContent);
  $("#sl_ex").onclick=()=>{const t=P3.today(),d=n=>P3.iso(new Date(t.getFullYear(),t.getMonth(),t.getDate()+n));const m=String(mk.pmms30||"");const ex=[{who:"Example A",prog:"va",purpose:"purchase",price:"650000",loan:"650000",fico:"712",dti:"41",rate:"",status:"considering",follow:d(-1),notes:"Example — first-time VA buyer, wants payment under $4,800"},{who:"Example B",prog:"conv",purpose:"purchase",price:"800000",loan:"640000",fico:"760",dti:"36",rate:"",status:"quoted",follow:d(3),notes:"Example — compare 20% down vs 10% + MI"},{who:"Example C",prog:"fha",purpose:"rateterm",price:"520000",loan:"430000",fico:"655",dti:"47",rate:"",status:"applied",follow:"",notes:"Example — FHA streamline candidate"}].map((e,i)=>Object.assign(SL.blank(),e,{date:d(-3-i),term:"30",pts:"0",fees:"4000",rate:(e.prog==="va"&&mk.va?mk.va:+m)?((e.prog==="va"&&mk.va?mk.va:+m)+[-0.25,0.125,-0.25][i]).toFixed(3):"",mkt:String(e.prog==="va"&&mk.va?mk.va:m),mktAsOf:mk.asOf}));SL.put([...SL.all(),...ex]);draw();toast("Loaded 3 example scenarios (local only)")};
  form();draw()}};
