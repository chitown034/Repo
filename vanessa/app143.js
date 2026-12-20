/* app143: Document Age & Expiration Tracker (#docage) — per file, enter the dates on the credit report, paystub, bank statement,
   written VOE, verbal VOE and appraisal, plus the planned note (closing) date. Shows each document's last good note date, which ones
   expire before closing, the latest safe closing date, and a timeline. Fannie Mae rules are sourced from the Selling Guide (checked
   2026-12-20); FHA / VA / USDA day counts are ⚑ placeholders until set from the current handbook or the AE. Files stay in this browser. */
if(typeof LX_SRC!=="undefined")Object.assign(LX_SRC,{
 fmAge:["Credit documents (credit reports and employment, income and asset documentation) must be no more than four months old on the note date; with consecutive documents (e.g., two monthly statements) the most recent one sets the age; older documents must be updated","Fannie Mae Selling Guide B1-1-03 (04/02/2025)","v"],
 fmTax:["'Most recent year' tax return = the last return scheduled to have been filed with the IRS; application Oct 15 – Apr 14 with disbursement in the same window requires it (no Form 4868 extension)","Fannie Mae Selling Guide B1-1-03 (04/02/2025)","v"],
 fmVVOE:["Verbal VOE: employment income — no more than 10 business days on or before the note date (up to 15 business days when relying on documentation dated within 15 business days); self-employment or K-1 <25% — no more than 120 calendar days on or before the note date; may be obtained after closing up to delivery","Fannie Mae Selling Guide B3-3.1-04 (10/07/2026)","v"],
 fmAppr:["Appraisal: property appraised within 12 months before the note date; if the effective date is more than 4 but less than 12 months before the note date, an appraisal update (Form 1004D, exterior inspection) is required, and the update must be within 4 months of the note date","Fannie Mae Selling Guide B4-1.2-04 (06/04/2025)","v"],
 govAge:["FHA / VA / USDA allowable age of credit documents, VOE timing and appraisal validity periods","HUD Handbook 4000.1; VA Pamphlet 26-7; USDA HB-1-3555 — set from the current handbook/AE","p"],
 bizDay:["Business days counted here as Monday–Friday excluding federal holidays (assumption — confirm the investor's definition)","Counting convention — confirm with the investor/AE","p"]
});
const DA_DOCS=[["credit","Credit report","credit"],["paystub","Most recent paystub","credit"],["bank","Most recent bank/asset statement","credit"],["wvoe","Written VOE / W-2 transcript","credit"],["vvoe","Verbal VOE (employment)","vvoe"],["vvoese","Verbal VOE (self-employed / K-1 <25%)","vvoese"],["appr","Appraisal effective date","appr"],["upd","Appraisal update (1004D) date, if any","upd"]];
const DA={
 all:()=>{const a=P3.get("da_files",[]);return Array.isArray(a)?a:[]},
 put:a=>P3.set("da_files",a),
 blank:()=>({id:P3.uid(),name:"",prog:"conv",note:"",docs:{},gov:{credit:"",vvoe:"",appr:""}}),
 biz:d=>{const w=d.getDay();return w!==0&&w!==6&&!(typeof dlHolidays==="function"&&dlHolidays(d.getFullYear()).has(P3.iso(d)))},
 fwdBiz:(d,n)=>{let t=new Date(d),k=0;while(k<n){t=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1);if(DA.biz(t))k++}return t},
 addD:(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),
 /* last note date on which the document is still acceptable */
 lastGood:(f,k,kind,dt)=>{const conv=f.prog==="conv"||f.prog==="jumbo";const g=f.gov||{};
  if(kind==="credit")return conv?{d:P3.addM(dt,4),rule:"4 months (B1-1-03)"}:(P3.p(g.credit)?{d:DA.addD(dt,P3.p(g.credit)),rule:P3.p(g.credit)+" days ⚑"}:{d:null,rule:"set ⚑",ph:1});
  if(kind==="vvoe")return conv?{d:DA.fwdBiz(dt,10),rule:"10 business days (B3-3.1-04)"}:(P3.p(g.vvoe)?{d:DA.fwdBiz(dt,P3.p(g.vvoe)),rule:P3.p(g.vvoe)+" business days ⚑"}:{d:null,rule:"set ⚑",ph:1});
  if(kind==="vvoese")return conv?{d:DA.addD(dt,120),rule:"120 calendar days (B3-3.1-04)"}:(P3.p(g.vvoe)?{d:DA.fwdBiz(dt,P3.p(g.vvoe)),rule:P3.p(g.vvoe)+" business days ⚑"}:{d:null,rule:"set ⚑",ph:1});
  if(kind==="appr")return conv?{d:P3.addM(dt,12),soft:P3.addM(dt,4),rule:"12 months; update needed after 4 (B4-1.2-04)"}:(P3.p(g.appr)?{d:DA.addD(dt,P3.p(g.appr)),rule:P3.p(g.appr)+" days ⚑"}:{d:null,rule:"set ⚑",ph:1});
  if(kind==="upd")return conv?{d:P3.addM(dt,4),rule:"update within 4 months (B4-1.2-04)"}:{d:null,rule:"set ⚑",ph:1};
  return{d:null,rule:"—"}},
 calc:f=>{const note=P3.d(f.note);const rows=[];DA_DOCS.forEach(([k,l,kind])=>{const dt=P3.d((f.docs||{})[k]);if(!dt)return;const g=DA.lastGood(f,k,kind,dt);let st="ok",why="";
   const age=note?P3.days(dt,note):NaN;
   if(note&&dt>note){st="mid";why="dated after the note date — check"}
   else if(g.ph){st="ph";why="validity period not set ⚑"}
   else if(note&&g.d&&note>g.d){st="no";why="expired by the note date — update"}
   else if(kind==="appr"&&note&&g.soft&&note>g.soft){const u=P3.d((f.docs||{}).upd);const ug=u?P3.addM(u,4):null;if(u&&ug&&note<=ug){st="ok";why="update on file covers the note date"}else{st="mid";why="over 4 months: Form 1004D update required"}}
   else if(note&&g.d&&P3.days(note,g.d)<=7){st="mid";why="expires within 7 days of the note date"}
   rows.push({k,l,kind,dt,last:g.d,soft:g.soft,rule:g.rule,age,st,why,left:note&&g.d?P3.days(note,g.d):NaN})});
  const hasU=rows.some(x=>x.kind==="upd"&&x.last);const lim=rows.filter(r=>r.last).map(r=>r.kind==="appr"&&r.soft&&!hasU?r.soft:r.last);
  const safe=lim.length?new Date(Math.min(...lim.map(Number))):null;
  const exp=rows.filter(r=>r.st==="no").length,warn=rows.filter(r=>r.st==="mid").length,ph=rows.filter(r=>r.st==="ph").length;return{note,rows,safe,exp,warn,ph}}
};
PAGE.docage={html:()=>P3.head("Document Age & Expiration Tracker",`${DA.all().length} file(s) in this browser · Fannie Mae ages sourced · FHA/VA/USDA ⚑ set from guide/AE`,"Enter the date on each document and the planned note date. See which documents expire before closing, the latest safe note date without re-pulling anything, and a timeline. Verify against the current guide/AE — investor overlays may be stricter.")+
 `<div class="card"><div class="p3-row"><h4 style="margin:0">File</h4><span class="sp"></span><select id="da_pick" aria-label="Saved files"></select><button class="btn ghost sm" id="da_new" type="button">New file</button><button class="btn ghost sm" id="da_ex" type="button">Example</button></div>
 <div class="p3-grid" id="da_head" style="margin-top:8px"></div><div class="p3-grid" id="da_gov" style="margin-top:8px"></div>
 <h4 style="margin:12px 0 6px">Document dates</h4><div class="p3-grid" id="da_docs"></div>
 <div class="p3-row" style="margin-top:10px"><button class="btn" id="da_save" type="button">Save file</button><button class="btn ghost sm" id="da_del" type="button">Delete file</button></div></div>
 <div class="p3-kpis" id="da_kpis"></div>
 <div class="card"><h4 style="margin:0 0 8px">Status by document</h4><div class="p3-tw" id="da_tbl"></div></div>
 <div class="card"><h4 style="margin:0 0 8px">Timeline — document date → last good note date</h4><div id="da_tl"></div></div>
 <div class="card"><h4 style="margin:0 0 8px">All saved files</h4><div class="p3-tw" id="da_all"></div></div>
 <div id="da_src"></div>`,
 mount(){let cur=DA.all()[0]?JSON.parse(JSON.stringify(DA.all()[0])):DA.blank();
  const pickL=()=>{const L=DA.all();$("#da_pick").innerHTML=`<option value="">${L.length?"Saved files…":"No saved files"}</option>`+L.map(f=>`<option value="${f.id}" ${f.id===cur.id?"selected":""}>${esc(f.name||"Untitled")}</option>`).join("")};
  const head=()=>{$("#da_head").innerHTML=[P3.inp("da_name","File / borrower",cur.name,{f:"name",hint:"initials or loan #"}),P3.inp("da_prog","Program",cur.prog,{f:"prog",sel:[["conv","Conventional (Fannie Mae)"],["jumbo","Jumbo (using Fannie ages)"],["fha","FHA"],["va","VA"],["usda","USDA"]]}),P3.inp("da_note","Planned note / closing date",cur.note,{t:"date",f:"note"})].join("");
   $$("#da_head [data-f]").forEach(i=>i.addEventListener("input",()=>{cur[i.dataset.f]=i.value;if(i.dataset.f==="prog")gov();out()}));gov();
   $("#da_docs").innerHTML=DA_DOCS.map(([k,l])=>P3.inp("da_d_"+k,l,(cur.docs||{})[k]||"",{t:"date",f:k})).join("");$$("#da_docs [data-f]").forEach(i=>i.addEventListener("input",()=>{cur.docs=cur.docs||{};cur.docs[i.dataset.f]=i.value;out()}))};
  const gov=()=>{const g=cur.gov=cur.gov||{};const show=!/conv|jumbo/.test(cur.prog);$("#da_gov").innerHTML=show?[P3.inp("da_g_credit","Credit docs valid (days)",g.credit,{f:"credit",num:1,ph:1,hint:"set from guide/AE"}),P3.inp("da_g_vvoe","Verbal VOE window (business days)",g.vvoe,{f:"vvoe",num:1,ph:1,hint:"set from guide/AE"}),P3.inp("da_g_appr","Appraisal valid (days)",g.appr,{f:"appr",num:1,ph:1,hint:"set from guide/AE"})].join(""):"";$$("#da_gov [data-f]").forEach(i=>i.addEventListener("input",()=>{cur.gov[i.dataset.f]=i.value;out()}))};
  const out=()=>{const R=DA.calc(cur);const t=P3.today();
   $("#da_kpis").innerHTML=[[R.rows.length,"documents dated"],[R.exp,"expired by note date",R.exp?"hot":""],[R.warn,"need attention"],[R.ph,"⚑ period not set"],[R.safe?R.safe.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"—","latest note date without updates"],[R.note&&R.safe?(P3.days(R.note,R.safe)>=0?P3.days(R.note,R.safe)+" days spare":Math.abs(P3.days(R.note,R.safe))+" days short"):"—","vs. planned note date",R.note&&R.safe&&R.safe<R.note?"hot":""]].map(([v,l,c])=>`<div class="p3-kpi p3-in ${c||""}"><b>${v}</b><span>${esc(l)}</span></div>`).join("");
   const pl={ok:["good","ok"],mid:["check","mid"],no:["expired","no"],ph:["⚑ set period","mid"]};
   $("#da_tbl").innerHTML=R.rows.length?`<table><thead><tr><th>Document</th><th>Dated</th><th>Rule</th><th>Last good note date</th><th>Age at note</th><th>Status</th></tr></thead><tbody>${R.rows.map(r=>`<tr><td>${esc(r.l)}</td><td>${P3.iso(r.dt)}</td><td>${esc(r.rule)}</td><td>${r.last?P3.iso(r.last):"—"}${r.soft?` <span class="sm mut">(update after ${P3.iso(r.soft)})</span>`:""}</td><td>${isFinite(r.age)?r.age+" days":"—"}</td><td class="w">${P3.pill(pl[r.st][0],pl[r.st][1])} <span class="sm">${esc(r.why)}</span></td></tr>`).join("")}</tbody></table>`:`<p class="sm mut">Enter at least one document date.</p>`;
   const T=R.rows.filter(r=>r.dt);if(T.length){const lo=Math.min(...T.map(r=>+r.dt),R.note?+R.note:Infinity,+t),hi=Math.max(...T.map(r=>+(r.last||r.dt)),R.note?+R.note:0,+t)+864e5;const x=v=>((v-lo)/(hi-lo)*100).toFixed(2);
    $("#da_tl").innerHTML=`<div style="position:relative;padding:4px 0 18px">${T.map(r=>`<div class="p3-in" style="display:grid;grid-template-columns:minmax(90px,30%) 1fr;gap:8px;align-items:center;margin:5px 0"><span class="sm" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.l)}</span><div style="position:relative;height:14px;background:var(--line,#e5e7eb);border-radius:7px;overflow:hidden"><i style="position:absolute;left:${x(+r.dt)}%;width:${Math.max(1,x(+(r.last||r.dt))-x(+r.dt))}%;top:0;bottom:0;background:${r.st==="no"?"var(--bad,#dc2626)":r.st==="ok"?AX.C[2]:AX.C[1]};border-radius:7px"></i>${R.note?`<b style="position:absolute;left:${x(+R.note)}%;top:-2px;bottom:-2px;width:2px;background:var(--ink,#111)"></b>`:""}</div></div>`).join("")}<div class="sm mut" style="margin-top:6px">Bars run from the document date to its last good note date. The dark line is the planned note date${R.note?" ("+P3.iso(R.note)+")":""}.</div></div>`}else $("#da_tl").innerHTML=`<p class="sm mut">Timeline appears once document dates are entered.</p>`;
   const L=DA.all();$("#da_all").innerHTML=L.length?`<table><thead><tr><th>File</th><th>Program</th><th>Note date</th><th>Expired</th><th>Attention</th><th>Latest safe note date</th></tr></thead><tbody>${L.map(f=>{const r=DA.calc(f);return`<tr><td>${esc(f.name||"—")}</td><td>${esc(f.prog)}</td><td>${esc(f.note||"—")}</td><td>${r.exp?P3.pill(r.exp,"no"):"0"}</td><td>${r.warn+r.ph}</td><td>${r.safe?P3.iso(r.safe):"—"}</td></tr>`}).join("")}</tbody></table>`:`<p class="sm mut">Saved files appear here.</p>`;
   $("#da_src").innerHTML=typeof lxSources==="function"?lxSources(["fmAge","fmTax","fmVVOE","fmAppr","govAge","bizDay"],"Investor and lender overlays may be stricter."):"";P3.anim($("#view"))};
  $("#da_save").onclick=()=>{const L=DA.all();const i=L.findIndex(x=>x.id===cur.id);const rec=JSON.parse(JSON.stringify(cur));if(i>=0)L[i]=rec;else L.push(rec);DA.put(L);pickL();out();toast("File saved in this browser")};
  $("#da_del").onclick=()=>{if(!confirm("Delete this file from this browser?"))return;DA.put(DA.all().filter(x=>x.id!==cur.id));cur=DA.blank();pickL();head();out()};
  $("#da_new").onclick=()=>{cur=DA.blank();pickL();head();out()};
  $("#da_pick").onchange=e=>{const f=DA.all().find(x=>x.id===e.target.value);if(f){cur=JSON.parse(JSON.stringify(f));head();out()}};
  $("#da_ex").onclick=()=>{const t=P3.today(),d=n=>P3.iso(new Date(t.getFullYear(),t.getMonth(),t.getDate()+n));cur=Object.assign(DA.blank(),{name:"Example file",prog:"conv",note:d(21),docs:{credit:d(-110),paystub:d(-20),bank:d(-45),vvoe:d(-2),appr:d(-150)}});head();out()};
  pickL();head();out()}};
