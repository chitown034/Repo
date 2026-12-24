/* Mortgage Wealth Planner (app180–app184).
   node vanessa/tests/mortwealth.test.js http://localhost:8765/vanessa-dashboard.html
   Upload (CSV, text, text-PDF when pdf.js can load), masking, ⚑ for missing figures, manual entry, assessment math, strategy library,
   4 COAs + matrix + goal-driven ranking, DRAFT required lines, 390px light/dark, Loan Advisor tab + link bar + Coverage, search, AI tools,
   military: SCRA 6% (pre-service debts only), MLA 36% flag + mortgage exclusion, military COA set gating, VA entitlement math.
   pdf.js: cdnjs is routed to a local pdfjs-dist@3.11.174 when PDFJS_DIR (or require.resolve) finds one; otherwise the PDF case is SKIPPED. */
const {chromium}=require("playwright");const fs=require("fs"),path=require("path");
const URL=process.argv[2]||"http://localhost:8765/vanessa-dashboard.html";
let pass=0,fail=0,skip=0;const ok=(c,msg)=>{c?pass++:fail++;console.log((c?"PASS ":"FAIL ")+msg)};const sk=m=>{skip++;console.log("SKIP "+m)};
const BAD=/(^|[^A-Za-z])(NaN|undefined|Infinity|\[object Object\])/;
const pdfDir=(()=>{const c=[process.env.PDFJS_DIR];try{c.push(path.dirname(require.resolve("pdfjs-dist/build/pdf.min.js")))}catch(e){}return c.find(d=>d&&fs.existsSync(path.join(d,"pdf.min.js"))&&fs.existsSync(path.join(d,"pdf.worker.min.js")))})();
/* a minimal one-page text PDF (Helvetica), xref offsets computed */
const mkPdf=lines=>{const tx="BT /F1 11 Tf 50 750 Td 14 TL "+lines.map(l=>"("+l.replace(/[\\()]/g,m=>"\\"+m)+") Tj T*").join(" ")+" ET";
 const objs=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",`<< /Length ${tx.length} >>\nstream\n${tx}\nendstream`,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
 let s="%PDF-1.4\n";const off=[];objs.forEach((o,i)=>{off.push(s.length);s+=`${i+1} 0 obj\n${o}\nendobj\n`});const x=s.length;
 s+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;return Buffer.from(s,"latin1")};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:1000},acceptDownloads:true});
 if(pdfDir)await ctx.route(/pdf\.js\/3\.11\.174\/pdf(\.worker)?\.min\.js/,r=>r.fulfill({path:path.join(pdfDir,/worker/.test(r.request().url())?"pdf.worker.min.js":"pdf.min.js"),contentType:"application/javascript"}));
 const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push("pageerror: "+e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR|Content Security Policy|favicon/i.test(m.text()))errs.push("console: "+m.text())});p.on("dialog",d=>d.accept());
 await p.goto(URL);await p.waitForTimeout(2500);
 await p.evaluate(()=>{["mw_a","mw_g","mw_w","mw_tab","mw_sf"].forEach(k=>store.set(k,null))});
 const body=()=>p.evaluate(()=>document.getElementById("mw_body").innerText);
 const tab=async t=>{await p.click(`#view .mw-tabs [data-mwt="${t}"]`);await p.waitForTimeout(350)};
 const go=async()=>{await p.evaluate(()=>{location.hash="#today"});await p.waitForTimeout(150);await p.evaluate(()=>{location.hash="#mortwealth"});await p.waitForTimeout(700)};
 const setF=async(k,v)=>{await p.evaluate(([k,v])=>{const el=document.getElementById("mwf_"+k);el.value=v;el.dispatchEvent(new Event("change",{bubbles:true}))},[k,v]);await p.waitForTimeout(120)};
 const up=async(name,mime,buf)=>{await p.setInputFiles("#mw_file",{name,mimeType:mime,buffer:buf});await p.waitForFunction(n=>MW.S.docs.some(d=>d.name===n&&(d.method||d.err)),name,{timeout:20000}).catch(()=>{});await p.waitForTimeout(400)};

 /* 1) nav, title, hero */
 ok(await p.evaluate(()=>!!document.querySelector('#nav button[data-p="mortwealth"]')),"Mortgage Wealth Planner is in the nav");
 ok(await p.evaluate(()=>{const G=PAGES.find(g=>g[1].some(x=>x[0]==="mortwealth"));const i=G[1].findIndex(x=>x[0]==="mortwealth"),j=G[1].findIndex(x=>x[0]==="vislab");return G[0]==="Loan Intelligence"&&(j<0||i===j+1)}),"nav: Loan Intelligence, right after Visual Lab");
 await go();ok(await p.evaluate(()=>document.getElementById("title").textContent)==="Mortgage Wealth Planner","title \"Mortgage Wealth Planner\"");
 { const t=await p.evaluate(()=>document.getElementById("view").innerText);ok(/Documents contain NPI; process only with borrower consent; don't upload SSNs you don't need/.test(t),"NPI notice shown");ok(/not stored by default/.test(t),"privacy: not stored by default");ok(await p.evaluate(()=>document.querySelectorAll("#view .mw-tabs [data-mwt]").length)===7,"7 section tabs") }

 /* 2) blank snapshot: every field ⚑, nothing invented */
 await p.click("#mw_clear");{const y=await p.$("dialog[open] button:last-of-type");if(y)await y.click()}await tab("snap");
 { const r=await p.evaluate(()=>({miss:document.querySelectorAll("#mw_body .mw-fld.mw-miss").length,all:document.querySelectorAll("#mw_body .mw-fld").length,vals:[...document.querySelectorAll("#mw_body input[data-mwf]")].filter(i=>i.value).length}));ok(r.all>=30&&r.miss===r.all&&r.vals===0,`blank snapshot: ${r.miss}/${r.all} fields ⚑, no values invented`) }
 await tab("assess");{ const t=await body();ok(/What's missing/.test(t)&&/⚑/.test(t)&&!BAD.test(t),"blank assessment: ⚑ missing list, clean text") }
 await tab("coa");{ const t=await body();ok(!BAD.test(t),"blank COAs: clean text") }

 /* 3) manual entry */
 await tab("snap");for(const [k,v] of [["gross","10000"],["net","7600"],["pi","2000"],["escrow","500"],["bal","300000"],["rate","6.5"],["value","500000"],["liquid","20000"],["expenses","2500"],["state","CA"]])await setF(k,v);
 { const r=await p.evaluate(()=>({conf:MW.S.f.gross.conf,ok:MW.S.f.gross.ok,src:document.querySelector("#mwf_gross").closest(".mw-fld").innerText}));ok(r.conf==="manual"&&r.ok&&/Manual entry/.test(r.src)&&/entered/.test(r.src),"manual entry: marked 'entered', confirmed, source 'Manual entry'") }
 { const X=await p.evaluate(()=>{const X=MW.assess(MW.S,MW.A(MW.S));return{front:X.front,ltv:X.ltv,use80:X.use80,use90:X.use90,equity:X.equity}});
   ok(Math.abs(X.front-25)<1e-9,`front-end DTI = (2,000+500)/10,000 = 25% (${X.front})`);ok(Math.abs(X.ltv-60)<1e-9&&X.equity===200000,"LTV 60%, equity $200,000");ok(X.use80===100000&&X.use90===150000,"usable equity: $100,000 at 80% CLTV, $150,000 at 90%") }
 await p.evaluate(()=>{const el=document.getElementById("mwf_gross");el.value="abc";el.dispatchEvent(new Event("change",{bubbles:true}))});ok(await p.evaluate(()=>MW.S.f.gross.v)===10000,"non-numeric entry rejected (value kept)");
 await tab("assess");{ const t=await body();ok(/25\.0%/.test(t)&&/\$100,000/.test(t)&&!BAD.test(t),"assessment scorecard shows 25.0% DTI and $100,000 usable equity") }

 /* 4) uploads: CSV (debts + key/value), text statement with SSN/account → masked, PDF */
 await p.click("#mw_clear");{const y=await p.$("dialog[open] button:last-of-type");if(y)await y.click()}await tab("docs");
 await up("debts.csv","text/csv",Buffer.from("Creditor,Type,Balance,Monthly Payment,APR,Opened\nVisa,card,12000,360,22.9,2017-03-01\nAuto loan,auto,18000,450,6.4,2022-01-15\n"));
 { const r=await p.evaluate(()=>MW.S.debts.map(d=>({n:d.name,bal:d.bal,apr:d.apr,o:d.opened,doc:d.doc})));ok(r.length===2&&r[0].bal===12000&&r[0].apr===22.9&&r[0].o==="2017-03-01"&&r[0].doc==="debts.csv","CSV debts table → 2 debts with balance, APR, date taken out, source");}
 await up("figures.csv","text/csv",Buffer.from("field,value\nGross monthly income,9000\nProperty value,650000\nChecking balance,25000\n"));
 { const r=await p.evaluate(()=>({g:MW.S.f.gross,v:MW.S.f.value}));ok(r.g&&r.g.v===9000&&r.g.doc==="figures.csv"&&r.v&&r.v.v===650000,"CSV key/value → gross income and property value with document name") }
 const stmt=["ACME MORTGAGE SERVICING  Mortgage Statement","Borrower SSN: 123-45-6789","Loan Number 4455667788991234","Statement Date 11/15/2026","Unpaid Principal Balance $412,345.67","Interest Rate 6.875%","Principal and Interest $2,709.12","Escrow (Taxes and Insurance) $640.00","Loan Type: Conventional"].join("\n");
 await up("mortgage-statement.txt","text/plain",Buffer.from(stmt));
 { const r=await p.evaluate(()=>({bal:MW.S.f.bal,rate:MW.S.f.rate,pi:MW.S.f.pi}));ok(r.bal&&Math.abs(r.bal.v-412345.67)<0.01&&r.bal.doc==="mortgage-statement.txt"&&r.bal.page===1&&!!r.bal.conf,"text statement → balance with document, page and confidence");ok(r.rate&&r.rate.v===6.875&&r.pi&&Math.abs(r.pi.v-2709.12)<0.01,"text statement → rate 6.875% and P&I") }
 await p.evaluate(()=>document.querySelectorAll("#mw_docs details").forEach(d=>d.open=true));
 { const t=await p.evaluate(()=>document.getElementById("view").innerText);ok(!/123-45-6789/.test(t)&&/\*\*\*-\*\*-6789/.test(t),"SSN masked to last 4 in the preview");ok(!/4455667788991234/.test(t)&&/••••1234/.test(t),"account number masked to last 4");ok(/11\/15\/2026/.test(t),"dates are not masked") }
 { const m=await p.evaluate(()=>MW.mask("SSN 987654321 acct 0000111122223333 date 2026-11-15"));ok(!/987654321|0000111122223333/.test(m)&&/4321/.test(m)&&/3333/.test(m)&&/2026-11-15/.test(m),"mask(): bare 9-digit SSN and 16-digit account → last 4; ISO date kept") }
 { const pk=await p.evaluate(()=>JSON.stringify(MW.packFigures(MW.S)));ok(!/123-45-6789|4455667788991234/.test(pk)&&!/Unpaid Principal|ACME MORTGAGE SERVICING  Mortgage/.test(pk),"save payload = extracted figures only (no raw document text, no SSN/account)") }
 await tab("snap");{ const r=await p.evaluate(()=>{const f=k=>document.getElementById("mwf_"+k).closest(".mw-fld");return{bal:f("bal").innerText,age:f("age").classList.contains("mw-miss"),ageTxt:f("age").innerText,ageVal:document.getElementById("mwf_age").value}});ok(/mortgage-statement\.txt/.test(r.bal)&&/p\.1/.test(r.bal),"snapshot shows source document + page");ok(r.age&&/⚑/.test(r.ageTxt)&&r.ageVal==="","missing figure (age) stays blank with ⚑") }
 if(pdfDir){await tab("docs");await up("statement.pdf","application/pdf",mkPdf(["Mortgage Statement","Unpaid Principal Balance $398,000.00","Interest Rate 5.750%","Account Number 1111222233334444"]));
  const r=await p.evaluate(()=>{const d=MW.S.docs.find(x=>x.name==="statement.pdf");return{m:d&&d.method,err:d&&d.err,found:d&&d.found.map(f=>f.k),alt:(MW.S.f.bal.alt||[]).map(a=>a.v)}});
  ok(!r.err&&r.found&&r.found.includes("bal")&&r.found.includes("rate"),`text PDF read with pdf.js → balance and rate found (${r.m||r.err}; ${JSON.stringify(r.found)})`);ok(r.alt.includes(398000),"conflicting balance from a second document kept as an alternate (not overwritten)");
  const t=await p.evaluate(()=>document.getElementById("view").innerText);ok(!/1111222233334444/.test(t),"PDF account number masked")}else sk("text-PDF upload (pdf.js not available locally — set PDFJS_DIR)");
 { await tab("docs");const n=await p.evaluate(()=>MW.S.docs.length);await p.evaluate(()=>document.querySelector("[data-mwrm]").click());await p.waitForTimeout(250);ok(await p.evaluate(()=>MW.S.docs.length)===n-1,"remove a document") }
 { await tab("docs");await p.setInputFiles("#mw_file",{name:"scan.png",mimeType:"image/png",buffer:Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4b00000000049454e44ae426082","hex")});await p.waitForTimeout(800);
   const t=await body();ok(/Read with AI/.test(t),"image upload → 'Read with AI' offered (no figures invented)");ok(await p.evaluate(()=>{const d=MW.S.docs.find(x=>x.name==="scan.png");return d&&!(d.found||[]).length}),"image: no figures until AI read + verify") }
 { const e0=errs.length;await p.click("#mw_save");await p.waitForTimeout(200);const t=await p.evaluate(()=>document.getElementById("mw_savemsg").textContent);ok(/nothing was saved|Choose a client/i.test(t),"save without client/consent → nothing saved");ok(errs.length===e0,"no errors on save attempt") }
 await p.click("#mw_clear");{const y=await p.$("dialog[open] button:last-of-type");if(y)await y.click()}ok(await p.evaluate(()=>MW.S.docs.length===0&&!Object.keys(MW.S.f).length&&!MW.S.debts.length),"Clear all removes documents and figures");

 /* 5) DEMO: assessment known answers, strategies, 4 COAs */
 await p.click("#mw_demo");
 { const X=await p.evaluate(()=>{const X=MW.assess(MW.S,MW.A(MW.S));return{front:X.front,ltv:X.ltv,use80:X.use80,res:X.reserves,mi:X.mi_.kind,m80:X.mi_.m80,miss:X.miss.length,hi:X.hi.bal,demo:MW.S.demo}});
   ok(X.demo==="DEMO","DEMO profile is labelled DEMO");ok(Math.abs(X.front-(3638+780+210)/14500*100)<1e-9,"DEMO front-end DTI = (P&I+escrow+PMI)/gross");ok(Math.abs(X.ltv-523400/705000*100)<1e-9&&X.use80===40600,"DEMO LTV and usable equity at 80% ($40,600)");
   ok(Math.abs(X.res-38000/(3638+780+210))<1e-9,"reserves = liquid ÷ PITI");ok(X.mi==="conv"&&X.m80>0,"PMI drop month computed (conventional, HPA)");ok(X.hi===18400+9000,"high-interest debt = debts ≥ 10% APR") }
 await tab("assess");{ const r=await p.evaluate(()=>({svg:document.querySelectorAll("#mw_body svg").length,t:document.getElementById("mw_body").innerText}));ok(r.svg>=4&&!BAD.test(r.t),`scorecard renders ${r.svg} graphics, clean text`);ok(/PMMS|ratefactors\/current/.test(r.t),"market rate source stated (or ⚑ ratefactors/current missing)") }
 await tab("strat");{ const r=await p.evaluate(()=>({n:document.querySelectorAll("#mw_body .mw-card").length,lib:MW.STRAT.length,t:document.getElementById("mw_body").innerText,all:document.getElementById("mw_body").textContent,go:document.querySelectorAll("#mw_body [data-mwgo]").length}));
   ok(r.lib>=20&&r.n===r.lib,`strategy library: ${r.lib} strategies rendered`);ok(!BAD.test(r.t),"strategies: clean text");ok(r.go>=15,`strategies link to existing tools (${r.go} buttons)`);ok((r.all.match(/verify against current guide\/AE/gi)||[]).length>=15,"program rules carry 'verify against current guide/AE' ("+(r.all.match(/verify against current guide\/AE/gi)||[]).length+")");
   ok(!/guarantee(d|s)? (to|you)|will outperform|we recommend (buying|purchasing) (an? )?(annuit|whole life|stock|fund)/i.test(r.t),"no guarantees / no product recommendations");
   ok(await p.evaluate(()=>MW.STRAT.every(s=>s.src&&s.risks.length&&typeof s.fit==="function"&&typeof s.math==="function")),"every strategy has fit rules, math, risks and a source") }
 { await p.click('#mw_body [data-mwsf="ok"]');await p.waitForTimeout(250);const n=await p.evaluate(()=>[...document.querySelectorAll("#mw_body .mw-card")].every(c=>c.dataset.fit==="ok"));ok(n,"filter 'Fits now'");await p.click('#mw_body [data-mwsf="all"]');await p.waitForTimeout(200) }
 { const e0=errs.length;const id=await p.evaluate(()=>{const b=document.querySelector('#mw_body [data-mwgo^="adv:"]');return b&&b.dataset.mwgo});if(id){await p.click(`#mw_body [data-mwgo="${id}"]`);await p.waitForTimeout(800);ok(await p.evaluate(()=>location.hash==="#loanadv")&&errs.length===e0,`strategy tool link opens the Loan Advisor (${id})`);await go()}else ok(false,"no adv: tool link") }
 await tab("coa");
 { const r=await p.evaluate(()=>({cards:[...document.querySelectorAll("#mw_body .mw-coa")].map(c=>c.id),rows:document.querySelectorAll("#mw_matrix tbody tr").length,t:document.getElementById("mw_body").innerText,rec:!!document.getElementById("mw_rec"),svg:!!document.getElementById("mw_proj_svg")}));
   ok(r.cards.length===4&&["c1","c2","c3","c4"].every(i=>r.cards.includes("mwc_"+i)),"4 COAs rendered (c1–c4)");ok(r.rows===4,"comparison matrix has 4 rows");ok(r.rec&&/Recommended:/.test(r.t),"recommended COA with reasoning");ok(r.svg,"projection chart");
   ok(/Conservative/.test(r.t)&&/Balanced/.test(r.t)&&/Growth/.test(r.t)&&/Accelerated payoff/.test(r.t),"standard set: Conservative / Balanced / Growth / Accelerated payoff");
   ok(/Mission\./.test(r.t)&&/5 years/.test(r.t)&&/10 years/.test(r.t)&&/Risk/.test(r.t)&&/Mitigation/.test(r.t)&&/Decision triggers/.test(r.t)&&/Advantages/.test(r.t)&&/Disadvantages/.test(r.t),"each COA: mission, 5/10-yr projection, risks/mitigations, triggers, advantages/disadvantages");
   ok(!BAD.test(r.t),"COAs: clean text");ok(!/\bcompensation\b(?! is never)/i.test(r.t.replace(/Compensation is never shown or weighted/g,"")),"no compensation shown");
   ok(!/\(APR /.test(r.t)||/rate [\d.]+% \(APR [\d.]+%\)/.test(r.t),"any rate shown carries its APR") }
 { await p.evaluate(()=>store.set("mw_a",{rate:5.5}));await go();await tab("coa");const t=await body();const L=await p.evaluate(()=>MW.calc().C.list.filter(c=>c.sim.loan).map(c=>c.sim.loan));
   ok(L.length>=1&&L.every(l=>l.apr>=l.rate&&l.pay>0&&l.be!=null),`rate assumption 5.5% → ${L.length} COA(s) with a loan: payment, cash to close, break-even, APR ≥ rate`);ok(/rate 5\.5\d*% \(APR 5\.\d+%\)/.test(t)&&/cash to close/.test(t)&&/break-even \d+ months/.test(t)&&/Illustrative, not a quote/.test(t),"loan facts: rate (APR), cash to close, break-even, 'Illustrative, not a quote'");
   await p.evaluate(()=>store.set("mw_a",null));await go() }
 /* goals drive the ranking */
 { const best0=await p.evaluate(()=>MW.calc().C.best.id);await p.fill("#mwg_liquidity","60000");await p.dispatchEvent("#mwg_liquidity","change");await p.waitForTimeout(300);await p.selectOption("#mwg_risk","low");await p.waitForTimeout(400);
   const r=await p.evaluate(()=>{const C=MW.calc().C;return{best:C.best.id,why:C.best.goalWhy,rank1:document.querySelector('#mw_body .mw-coa[data-rank="1"]').id}});
   ok(best0!==r.best,`goals change the ranking: ${best0} → ${r.best} (liquidity need $60,000, low risk)`);ok(r.rank1==="mwc_"+r.best,"rank #1 card matches the recommendation");
   await p.evaluate(()=>{const el=document.getElementById("mww_goal");el.value="0";el.dispatchEvent(new Event("change",{bubbles:true}))});await p.waitForTimeout(300);const w=await p.evaluate(()=>MW.calc().C.best.id);ok(typeof w==="string","weights editable (goal weight 0 → "+w+")");
   await p.evaluate(()=>{store.set("mw_g",null);store.set("mw_w",null)});await go() }
 { const e0=errs.length;await tab("coa");await p.click("#mw_ai");await p.waitForTimeout(600);const t=await p.evaluate(()=>document.getElementById("mw_ai_out").innerText);ok(t.length>0&&errs.length===e0,"AI review: graceful when sample is unavailable ("+t.slice(0,50)+")") }
 { await p.evaluate(()=>{document.getElementById("mw_adet").open=true});const e0=errs.length;await p.fill("#mwa_appr","0");await p.dispatchEvent("#mwa_appr","change");await p.waitForTimeout(300);const t=await body();ok(!BAD.test(t)&&errs.length===e0,"assumption appreciation 0% → clean");await p.evaluate(()=>store.set("mw_a",null));await go() }

 /* 6) DRAFT summary */
 await tab("draft");
 { const t=await p.evaluate(()=>document.getElementById("mw_draft").value);
   for(const [re,l] of [[/^DRAFT/m,"DRAFT line"],[/NMLS 2449246/,"NMLS 2449246"],[/Patriot Pacific Financial Corp · NMLS 1921615/,"PPFC NMLS 1921615"],[/Equal Housing Opportunity/,"Equal Housing Opportunity"],[/APR/,"APR"],[/[Ii]llustrative, not a quote/,"illustrative, not a quote"],[/This is educational, not tax\/legal\/investment advice; consult your CPA, attorney, or licensed financial advisor\./,"educational, not tax/legal/investment advice line"],[/DEMO profile/,"DEMO marker"],[/nothing has been sent/i,"nothing sent"],[/not guaranteed/,"no guarantees"],[/COURSES OF ACTION/,"4 COAs"],[/RECOMMENDED COURSE OF ACTION/,"recommendation"]])ok(re.test(t),"draft: "+l);
   ok(!BAD.test(t),"draft: clean text");ok(!/MILITARY PROTECTIONS/.test(t),"standard draft has no military section");
   const dl=p.waitForEvent("download",{timeout:4000}).catch(()=>null);await p.click("#mw_dtxt");const d=await dl;ok(!!d&&/DRAFT\.txt$/.test(d.suggestedFilename()),"draft downloads as .txt ("+(d&&d.suggestedFilename())+")");
   const dp=p.waitForEvent("download",{timeout:6000}).catch(()=>null);await p.click("#mw_dpng");const pd=await dp;ok(!!pd&&/\.(png|svg)$/.test(pd.suggestedFilename()),"projection chart downloads ("+(pd&&pd.suggestedFilename())+")") }

 /* 7) military */
 await p.click("#mw_demo");await tab("mil");ok(/Set Military status/.test(await body()),"military tab: prompt only when status is not military");
 await tab("coa");ok(await p.evaluate(()=>MW.calc().C.set==="standard"&&!document.getElementById("mw_set")),"non-military snapshot → standard COA set, no military set toggle");
 await p.click("#mw_demom");await p.waitForTimeout(300);
 { const r=await p.evaluate(()=>{const sc=MW.scra(MW.S);return{cov:sc.covered,names:sc.items.map(i=>i.name),tot:sc.total,yr:sc.items.map(i=>i.saveYr)}});
   ok(r.cov&&r.names.length===1&&/Credit card/.test(r.names[0]),"SCRA: only the debt taken out before active duty (2018 card) qualifies — 2024 loan and 2023 mortgage excluded");ok(Math.abs(r.tot-18400*(24.99-6)/100)<0.01,`SCRA savings = $18,400 × (24.99% − 6%) = $3,494.16 (${r.tot})`) }
 { const r=await p.evaluate(()=>{const S=JSON.parse(JSON.stringify(MW.S));S.f.adEntry={v:"2025-01-01",conf:"manual"};const sc=MW.scra(S);return{n:sc.items.map(i=>i.name),tot:sc.total}});
   ok(r.n.length===4&&!r.n.some(n=>/Student/.test(n))&&Math.abs(r.tot-(18400*18.99+32000*1.9+9000*33+523400*1.125)/100)<0.05,`SCRA with active-duty entry 2025: card, auto, 39% loan and mortgage qualify; 5.5% student loan does not (${r.tot.toFixed(2)})`) }
 { const r=await p.evaluate(()=>{const S=JSON.parse(JSON.stringify(MW.S));S.f.milStatus={v:"vet",conf:"manual"};return MW.scra(S).covered});ok(r===false,"SCRA cap not applied to a veteran (not in service)") }
 { const r=await p.evaluate(()=>{const ml=MW.mla(MW.S);return{flags:ml.flags.map(x=>x.name),mort:ml.rows.find(x=>/Mortgage/.test(x.name))}});
   ok(r.flags.length===1&&/Installment/.test(r.flags[0]),"MLA: only the 39% debt is flagged (card 24.99% not)");ok(r.mort&&r.mort.excluded&&!r.mort.flag&&/excluded/.test(r.mort.why),"MLA: residential mortgage excluded") }
 { const r=await p.evaluate(()=>{const S=JSON.parse(JSON.stringify(MW.S));S.debts=[{name:"A",type:"personal",bal:1000,pay:50,apr:36},{name:"B",type:"personal",bal:1000,pay:50,apr:36.01},{name:"C",type:"auto",bal:1000,pay:50,apr:40,purchaseMoney:true},{name:"D",type:"heloc",bal:1000,pay:50,apr:40}];return MW.mla(S).rows.map(x=>[x.name,x.flag,x.excluded])});
   ok(r.find(x=>x[0]==="A")[1]===false&&r.find(x=>x[0]==="B")[1]===true,"MLA: 36% not flagged, 36.01% flagged");ok(r.find(x=>x[0]==="D")[2]===true&&r.find(x=>x[0]==="D")[1]===false,"MLA: HELOC (dwelling-secured) excluded") }
 { const r=await p.evaluate(()=>{const S=MW.S;const e=MW.ent(S,600000,855400);const S2=JSON.parse(JSON.stringify(S));S2.f.entUsed={v:0,conf:"manual"};S2.f.vaLoans={v:0,conf:"manual"};return{e,full:MW.ent(S2,600000,855400).full}});
   ok(r.e.remaining===78850,"VA entitlement: 25% × $855,400 − $135,000 used = $78,850 remaining");ok(r.e.maxNoDown===315400,"VA ladder: $0-down purchase up to 4 × $78,850 = $315,400");ok(r.e.down===71150,"VA ladder: $600,000 next home → 25% × 600,000 − 78,850 = $71,150 down");ok(r.full===true,"no prior VA use → full entitlement") }
 await tab("mil");
 { const t=await body();ok(/50 U\.S\.C\. § 3937/.test(t)&&/§ 3953/.test(t)&&/§ 3955/.test(t),"SCRA §§ 3937 / 3953 / 3955 cited");ok(/10 U\.S\.C\. § 987/.test(t)&&/32 CFR part 232/.test(t)&&/Residential mortgages .* excluded/.test(t),"MLA cited; mortgages stated as excluded");
   ok((t.match(/verify with JAG \/ legal assistance or your attorney/gi)||[]).length>=3,"military checks carry 'verify with JAG / legal assistance or your attorney'");ok(/Rights the client may not be using/.test(t),"rights the client may not be using");
   ok(/Not affiliated with or endorsed by the Department of Veterans Affairs/.test(t),"VA non-endorsement line");ok(/\$4,464/.test(t),"BAH from existing 2027 data (CA038 E-7 with dependents $4,464)");ok(!BAD.test(t),"military tab: clean text");
   ok(await p.evaluate(()=>document.querySelectorAll("#mw_body .mw-card").length)===await p.evaluate(()=>MW.MSTRAT.length),"military strategy cards rendered");
   ok(await p.evaluate(()=>["m_ladder","m_hack","m_bah","m_ff","m_irrrl","m_assume","m_scra","m_mapr","m_liquidity","m_deploy","m_state","m_transition","m_tsp"].every(id=>MW.strat(id))),"13 military strategies present") }
 await tab("coa");
 { const r=await p.evaluate(()=>({set:MW.calc().C.set,ids:[...document.querySelectorAll("#mw_body .mw-coa")].map(c=>c.id),t:document.getElementById("mw_body").innerText,sel:!!document.getElementById("mw_set")}));
   ok(r.set==="military"&&["m1","m2","m3","m4"].every(i=>r.ids.includes("mwc_"+i)),"military snapshot → military COA set (m1–m4)");ok(/Protect & stabilize/.test(r.t)&&/PCS rental ladder/.test(r.t)&&/Accelerated debt-free before ETS/.test(r.t)&&/Hybrid/.test(r.t),"military COA names");ok(r.sel,"military set toggle offered");ok(!BAD.test(r.t),"military COAs: clean text");
   await p.selectOption("#mw_set","standard");await p.waitForTimeout(300);ok(await p.evaluate(()=>MW.calc().C.set==="standard"),"toggle back to the standard set");await p.evaluate(()=>store.set("mw_a",null));await go() }
 await tab("draft");{ const t=await p.evaluate(()=>document.getElementById("mw_draft").value);ok(/MILITARY PROTECTIONS/.test(t)&&/educational, not legal or tax advice/.test(t)&&/Not affiliated with or endorsed by the Department of Veterans Affairs/.test(t)&&/NMLS 2449246/.test(t)&&/Equal Housing Opportunity/.test(t),"military draft: protections, not legal/tax advice, VA non-endorsement, NMLS, EHO") }

 /* 8) Loan Advisor tab, link bar, Coverage, search, palette, AI tools */
 { const r=await p.evaluate(()=>{const t=ADV_T.find(x=>x.id==="mortwealth");return t&&{g:t.g,n:t.n,inG:ADV_GROUPS.includes(t.g)}});ok(r&&r.n==="Wealth Strategies & 4 COAs"&&r.inG,"Loan Advisor tab 'Wealth Strategies & 4 COAs' registered") }
 await p.evaluate(()=>advGo("mortwealth"));await p.waitForTimeout(900);
 { const r=await p.evaluate(()=>({lite:!!document.getElementById("mw_lite"),btn:!!document.querySelector('.adv-tab[data-t="mortwealth"]'),t:document.getElementById("adv_out").innerText,bar:document.querySelectorAll(".mw-xlink [data-mwx]").length,rows:document.querySelectorAll("#mwl_coas tbody tr").length}));
   ok(r.lite&&r.btn,"Loan Advisor shows the compact launcher on its tab");ok(r.rows===4&&/Recommended:/.test(r.t),"launcher: 4-COA summary with recommendation (current snapshot)");ok(/NPI/.test(r.t)&&!BAD.test(r.t),"launcher: NPI notice, clean text");ok(r.bar>=4,"Loan Advisor link bar to the planner") }
 { await p.click("#mwl_demo");await p.waitForTimeout(300);ok(await p.evaluate(()=>MW.S.demo==="DEMO"&&document.querySelectorAll("#mwl_coas tbody tr").length===4),"launcher: Load DEMO");
   await p.setInputFiles("#mwl_file",{name:"kv.csv",mimeType:"text/csv",buffer:Buffer.from("field,value\nGross monthly income,15000\n")});await p.waitForTimeout(700);ok(await p.evaluate(()=>MW.S.docs.some(d=>d.name==="kv.csv")),"launcher: upload works");
   await p.click("#mwl_open");await p.waitForTimeout(800);ok(await p.evaluate(()=>location.hash==="#mortwealth"&&document.getElementById("title").textContent==="Mortgage Wealth Planner"),"'Open full planner' opens #mortwealth");ok(await p.evaluate(()=>MW.S.docs.some(d=>d.name==="kv.csv")),"snapshot carries over to the full planner") }
 { await p.evaluate(()=>{location.hash="#loanadv"});await p.waitForTimeout(800);await p.click('.mw-xlink [data-mwx="coa"]');await p.waitForTimeout(800);ok(await p.evaluate(()=>location.hash==="#mortwealth"&&store.get("mw_tab")==="coa"&&!!document.getElementById("mw_matrix")),"link bar '4 COAs' opens the planner on the COA tab") }
 { const r=await p.evaluate(()=>ADV_ELITE.filter(e=>/Mortgage Wealth|wealth strategies & 4 COAs|Military wealth/i.test(e[0])));ok(r.length>=3&&r.some(e=>e[1]==="mortwealth")&&r.some(e=>e[1]==="#mortwealth"),"Coverage entries (tab + page)");
   await p.evaluate(()=>advGo("coverage"));await p.waitForTimeout(900);const n=await p.evaluate(()=>[...document.querySelectorAll('#adv_out [data-go="mortwealth"],#adv_out [data-go="#mortwealth"]')].filter(b=>!b.disabled).length);ok(n>=2,"Coverage renders enabled buttons to the planner");
   await p.click('#adv_out [data-go="mortwealth"]');await p.waitForTimeout(700);ok(await p.evaluate(()=>!!document.getElementById("mw_lite")),"Coverage → Loan Advisor tab") }
 { const r=await p.evaluate(()=>{const idx=searchIndex();const m=s=>SEARCH_ROUTES.find(x=>x[0].test(s));const a=m("scra"),b=m("mortgage wealth planner");return{idx:idx.filter(x=>/Mortgage Wealth Planner/.test(x.src)).length,a:a&&a[1].hash,b:b&&b[1].hash,ap:AP_ACTIONS.filter(x=>/Mortgage Wealth Planner/.test(x.t)).length}});
   ok(r.idx>=20,`search index has ${r.idx} planner entries`);ok(r.a==="mortwealth"&&r.b==="mortwealth","search routes: 'scra' and 'mortgage wealth planner' → #mortwealth");ok(r.ap>=3,"command palette actions") }
 { const r=await p.evaluate(async()=>{const T=PB_TOOLS();const s=T.find(t=>t.name==="mortwealth_summary"),m=T.find(t=>t.name==="mortwealth_military_checks");MW.S=MW.demo(true);const a=await s.execute({}),c=await m.execute({});return{a:!!(a&&a.coas&&a.coas.length===4),c:!!(c&&c.scraTotal>3494&&c.mlaFlags.length===1),txt:JSON.stringify(a)+JSON.stringify(c)}});
   ok(r.a&&r.c,"AI tools: mortwealth_summary (4 COAs) and mortwealth_military_checks");ok(!BAD.test(r.txt.replace(/"maxNoDown":null/g,"")),"AI tool output clean") }

 /* 9) 390px light + dark: no horizontal overflow on any tab */
 for(const theme of ["light","dark"]){const c2=await b.newContext({viewport:{width:390,height:844}});await c2.addInitScript(t=>{try{localStorage.setItem("vanessa.theme",JSON.stringify(t))}catch(e){}},theme);
  if(pdfDir)await c2.route(/pdf\.js\/3\.11\.174\/pdf(\.worker)?\.min\.js/,r=>r.fulfill({path:path.join(pdfDir,/worker/.test(r.request().url())?"pdf.worker.min.js":"pdf.min.js"),contentType:"application/javascript"}));
  const q=await c2.newPage();const e2=[];q.on("pageerror",e=>e2.push(e.message));await q.goto(URL+"#mortwealth");await q.waitForTimeout(2500);
  for(const set of ["demo","demom"]){await q.click("#mw_"+set);await q.waitForTimeout(300);for(const t of ["docs","snap","assess","strat","mil","coa","draft"]){await q.click(`#view .mw-tabs [data-mwt="${t}"]`);await q.waitForTimeout(300);
   const r=await q.evaluate(()=>{const de=document.documentElement;const wide=[...document.querySelectorAll("#mw_body *")].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&!el.closest(".mw-tw,.mw-hidden-chart,pre,textarea")}).slice(0,3).map(el=>el.tagName+"."+el.className);return{sw:de.scrollWidth,w:innerWidth,wide}});
   ok(r.sw<=r.w&&!r.wide.length,`390px ${theme} ${set} ${t}: no overflow (${r.sw}/${r.w}${r.wide.length?" "+r.wide.join(","):""})`)}}
  await q.evaluate(()=>advGo("mortwealth"));await q.waitForTimeout(800);ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`390px ${theme}: Loan Advisor launcher no overflow`);
  ok(!e2.length,`390px ${theme}: no page errors${e2.length?" — "+e2[0]:""}`);await c2.close()}
 ok(!errs.length,"no page/console errors"+(errs.length?" — "+errs.slice(0,3).join(" | "):""));
 console.log(`\n${pass} passed, ${fail} failed, ${skip} skipped`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
