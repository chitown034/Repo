/* app182: Mortgage Wealth Planner — reading financial documents IN THE BROWSER. PDF text via pdf.js (cdnjs 3.11.174, the same build the
   Document Screener uses), CSV and text parsed directly, images and scanned PDFs (no text layer) read through the page's `sample`
   capability (images) only when Steven clicks "Read with AI". Raw documents stay in memory for this session and are never stored;
   everything displayed or saved is masked (SSNs / account numbers → last 4). Every figure found keeps its document, page and confidence;
   nothing is estimated — a figure that isn't printed stays blank (⚑). */
window.MW=window.MW||{};
(function(M){
M.DOCT=[["mortgage","Mortgage statement",/mortgage statement|principal balance|unpaid principal|escrow balance|amount due|loan servic/i],["paystub","Pay stub",/earnings statement|pay ?stub|pay date|pay period|gross pay|net pay|ytd/i],["w2","W-2",/w-?2\b|wage and tax statement|wages, tips/i],
 ["tax","Tax return",/form 1040|u\.s\. individual income tax|adjusted gross income/i],["bank","Bank statement",/statement period|beginning balance|ending balance|checking|savings account/i],["brokerage","Brokerage / retirement statement",/brokerage|portfolio|total account value|401\(k\)|\bira\b|thrift savings|account value/i],
 ["credit","Credit report",/credit report|fico|equifax|experian|transunion|tradeline/i],["le","Loan Estimate",/loan estimate/i],["cd","Closing Disclosure",/closing disclosure/i],["hoa","HOA statement",/homeowners association|\bhoa\b|association dues|assessment/i],["ins","Insurance declarations",/declarations page|policy declarations|dwelling coverage|premium/i],
 ["les","LES (Leave and Earnings Statement)",/leave and earnings statement|\bles\b.*entitlements|entitlements.*deductions.*allotments/i],["dd214","DD-214",/dd[- ]?214|certificate of release or discharge/i],["coe","VA Certificate of Eligibility",/certificate of eligibility|entitlement code|funding fee.*exempt/i],["award","VA award / rating letter",/combined (disability )?(evaluation|rating)|disability compensation|award letter/i],["csv","CSV data",/^$/],["other","Other",/^$/]];
M.docLabel=t=>(M.DOCT.find(d=>d[0]===t)||[0,"Other"])[1];
M.classify=(name,text)=>{const t=String(name||"")+"\n"+String(text||"").slice(0,6000);const order=["dd214","coe","award","les","cd","le","mortgage","w2","tax","paystub","credit","brokerage","bank","hoa","ins"];for(const id of order){const d=M.DOCT.find(x=>x[0]===id);if(d&&d[2].test(t))return id}return"other"};
/* ---------- number / date finders ---------- */
const MON="\\$?\\s*\\(?(-?[0-9]{1,3}(?:,[0-9]{3})+(?:\\.[0-9]{1,2})?|-?[0-9]+(?:\\.[0-9]{1,2})?)\\)?";
M.money=s=>{const v=parseFloat(String(s).replace(/[$,()\s]/g,""));return isFinite(v)?v:null};
M.findM=(pages,labels,o={})=>{for(let i=0;i<pages.length;i++){const t=pages[i];for(const L of labels){const re=new RegExp("(?:"+L+")[^0-9$\\n%]{0,"+(o.gap||40)+"}"+(o.pct?"([0-9]{1,2}(?:\\.[0-9]{1,4})?)\\s*%":MON),"i");const m=t.match(re);if(m){const v=M.money(m[1]);if(v!=null&&(o.min==null||v>=o.min)&&(o.max==null||v<=o.max))return{v,page:i+1,q:m[0].slice(0,80)}}}}return null};
M.findLine=(pages,labels)=>{for(let i=0;i<pages.length;i++){const lines=pages[i].split(/\n/);for(const ln of lines){if(new RegExp(labels,"i").test(ln)){const nums=(ln.match(/\$?\s*-?[0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]{2})?|\$?\s*-?[0-9]+\.[0-9]{2}/g)||[]).map(M.money).filter(v=>v!=null);if(nums.length)return{nums,page:i+1,q:ln.slice(0,100)}}}}return null};
const MOS={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12};
M.pdate=s=>{s=String(s||"").trim();let m;const z=n=>String(n).padStart(2,"0");const y4=y=>{y=+y;return y<100?(y<70?2000+y:1900+y):y};
 if((m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)))return m[1]+"-"+z(m[2])+"-"+z(m[3]);if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/)))return y4(m[3])+"-"+z(m[1])+"-"+z(m[2]);
 if((m=s.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/))){const mo=MOS[m[1].slice(0,3).toLowerCase()];if(mo)return m[3]+"-"+z(mo)+"-"+z(m[2])}
 if((m=s.match(/^(\d{4})(\d{2})(\d{2})$/)))return m[1]+"-"+m[2]+"-"+m[3];if((m=s.match(/^(\d{2})(\d{2})(\d{2})$/)))return y4(m[1])+"-"+m[2]+"-"+m[3];return null};
const DT="(\\d{4}-\\d{1,2}-\\d{1,2}|\\d{1,2}\\/\\d{1,2}\\/\\d{2,4}|[A-Z][a-z]{2,8}\\.?\\s+\\d{1,2},?\\s+\\d{4}|\\d{8}|\\d{6})";
M.findD=(pages,labels,gap)=>{for(let i=0;i<pages.length;i++){for(const L of labels){const m=pages[i].match(new RegExp("(?:"+L+")[^0-9A-Za-z\\n]{0,"+(gap||25)+"}"+DT,"i"));if(m){const d=M.pdate(m[1]);if(d)return{v:d,page:i+1}}}}return null};
M.findT=(pages,re)=>{for(let i=0;i<pages.length;i++){const m=pages[i].match(re);if(m)return{v:m[1],page:i+1}}return null};
/* ---------- CSV ---------- */
M.csv=text=>{const rows=[];let row=[],cell="",q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}else if(c==='"')q=true;else if(c===","||c==="\t"){row.push(cell);cell=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cell);rows.push(row);row=[];cell=""}else cell+=c}if(cell!==""||row.length){row.push(cell);rows.push(row)}return rows.filter(r=>r.some(x=>String(x).trim()!==""))};
const ALIAS={gross:/gross (monthly )?income|monthly gross|gross pay monthly/i,net:/net (monthly )?income|take.?home/i,bal:/mortgage balance|principal balance|loan balance/i,rate:/note rate|interest rate|mortgage rate/i,pi:/principal (and|&) interest|p&i/i,escrow:/escrow/i,mi:/pmi|mip|mortgage insurance/i,value:/property value|home value|current value/i,liquid:/liquid|checking|savings|cash/i,retire:/retirement|401k|401\(k\)|ira|tsp/i,expenses:/living expenses|monthly expenses/i,score:/credit score|fico/i,origAmt:/original (loan )?amount/i,origValue:/original value|purchase price/i,origDate:/origination|first payment/i,maturity:/maturity/i,loanType:/loan type/i,hoa:/\bhoa\b/i,age:/\bage\b/i,state:/^state$/i,employer:/employer/i};
M.fromCSV=(doc,S)=>{const R=M.csv(doc.text||"");const found=[];if(!R.length)return found;const H=R[0].map(h=>String(h).trim().toLowerCase());const meta=(page,conf)=>({doc:doc.name,page,conf:conf||"high",how:"CSV"});
 /* 1) debts table: name, balance, payment, apr[, opened, type] */
 const hi=k=>H.findIndex(h=>k.test(h));const iB=hi(/balance/),iP=hi(/payment|pmt|monthly/),iA=hi(/apr|rate|interest/),iN=hi(/name|creditor|account|debt/),iO=hi(/opened|open date|date opened|start/),iT=hi(/type/);
 if(iB>=0&&iP>=0&&iN>=0&&!H.some(h=>/^(field|item|key)$/.test(h))){R.slice(1).forEach((r,j)=>{const bal=M.money(r[iB]),pay=M.money(r[iP]);if(bal==null&&pay==null)return;const nm=M.mask(String(r[iN]||"Debt")).slice(0,60);const ty=iT>=0?String(r[iT]||"").toLowerCase():"";
   const type=/card|revolv/.test(ty+nm.toLowerCase())?"card":/auto|vehicle|car/.test(ty+nm.toLowerCase())?"auto":/student/.test(ty+nm.toLowerCase())?"student":/heloc|second|2nd/.test(ty+nm.toLowerCase())?"heloc":/payday|title/.test(ty)?"payday":/personal|install/.test(ty+nm.toLowerCase())?"personal":"other";
   const d={id:"c"+Date.now().toString(36)+j,name:nm,type,bal,pay,apr:iA>=0?M.money(r[iA]):null,opened:iO>=0?M.pdate(r[iO])||"":"",doc:doc.name,page:j+2,conf:"high"};if(!S.debts.some(x=>x.name===d.name&&x.bal===d.bal)){S.debts.push(d);found.push({k:"debt",v:d.name+" "+M.m(bal),page:j+2,conf:"high"})}});return found}
 /* 2) transactions: date + amount (or debit/credit) [+ balance] */
 const iD=hi(/date/),iAmt=hi(/^amount$|amount/),iDr=hi(/debit|withdraw/),iCr=hi(/credit|deposit/),iBal=hi(/balance/);
 if(iD>=0&&(iAmt>=0||iDr>=0||iCr>=0)){const tx=R.slice(1).map(r=>{const d=M.pdate(r[iD]);let a=iAmt>=0?M.money(r[iAmt]):null;if(a==null){const dr=iDr>=0?M.money(r[iDr]):null,cr=iCr>=0?M.money(r[iCr]):null;a=(cr||0)-Math.abs(dr||0)}return{d,a,b:iBal>=0?M.money(r[iBal]):null}}).filter(t=>t.d&&t.a!=null);
  if(tx.length){const months=new Set(tx.map(t=>t.d.slice(0,7))).size||1;const inn=tx.filter(t=>t.a>0).reduce((s,t)=>s+t.a,0)/months,out=-tx.filter(t=>t.a<0).reduce((s,t)=>s+t.a,0)/months;
   const last=[...tx].sort((a,b)=>a.d<b.d?-1:1).filter(t=>t.b!=null).pop();if(last){(S.acct=S.acct||{})[doc.id]={k:"liquid",v:last.b,page:null,doc:doc.name};found.push({k:"liquid",v:last.b,conf:"med",note:"last running balance "+last.d})}
   doc.notes=(doc.notes||[]).concat([`${tx.length} transactions over ${months} month(s): deposits ≈ ${M.m(inn)}/mo, withdrawals ≈ ${M.m(out)}/mo (withdrawals include housing and debt payments — not used as living expenses automatically ⚑)`]);
   if(M.put(S,"net",Math.round(inn),{doc:doc.name,conf:"low",how:"average monthly deposits (CSV)"}))found.push({k:"net",v:Math.round(inn),conf:"low"})}return found}
 /* 3) key,value rows (field names or plain-language labels) */
 R.forEach((r,j)=>{if(r.length<2)return;const key=String(r[0]).trim();const val=String(r[1]).trim();if(!key||val==="")return;let k=M.FK[key]?key:Object.keys(ALIAS).find(a=>ALIAS[a].test(key));if(!k)return;const t=M.FK[k][3];
  let v=t==="$"||t==="%"||t==="n"?M.money(val):t==="date"?M.pdate(val):val;if(t==="sel"){const opt=M.FK[k][4]||[];const o=opt.find(x=>String(x[0]).toLowerCase()===val.toLowerCase()||String(x[1]).toLowerCase().startsWith(val.toLowerCase()));v=o?o[0]:null}
  if(v==null||v==="")return;if(M.put(S,k,v,meta(j+1)))found.push({k,v,page:j+1,conf:"high"})});return found};
/* ---------- text extraction by document type ---------- */
M.fromText=(doc,S)=>{const P=doc.pages||[];const found=[];const T=doc.type;const put=(k,r,conf,how)=>{if(!r||r.v==null)return;const used=M.put(S,k,r.v,{doc:doc.name,page:r.page,conf:conf||"high",how:how||"text"});found.push({k,v:r.v,page:r.page,conf:conf||"high",alt:!used})};
 const all=P.join("\n");
 if(T==="mortgage"||T==="cd"){const cd=T==="cd";
  put("bal",M.findM(P,["unpaid principal balance","outstanding principal(?: balance)?","principal balance","current principal"],{min:1000}));
  put("rate",M.findM(P,["interest rate","note rate","current rate"],{pct:true,max:25,gap:30}));
  {const l=M.findLine(P,"principal\\s*(and|&)\\s*interest|\\bp\\s*&\\s*i\\b");if(l)put("pi",{v:l.nums[0],page:l.page},cd?"med":"high")}
  put("escrow",M.findM(P,["escrow(?: payment| amount)?(?! balance)","estimated escrow"],{gap:25}),"med");
  put("mi",M.findM(P,["mortgage insurance","\\bpmi\\b","\\bmip\\b"],{max:5000,gap:25}),"med");
  put("maturity",M.findD(P,["maturity date"]));put("origAmt",M.findM(P,["original (?:loan |principal )?(?:amount|balance)",cd?"loan amount":"original loan amount"],{min:1000}),cd?"high":"high");
  if(cd)put("origDate",M.findD(P,["closing date","disbursement date"]),"med");
  const lt=M.findT(P,/loan type[^A-Za-z\n]{0,10}(conventional|fha|va|usda)/i)||M.findT(P,/\b(FHA|VA|USDA)\b (?:loan|case)/);if(lt)put("loanType",{v:lt.v.toLowerCase().replace("conventional","conv"),page:lt.page},"med");
  put("value",M.findM(P,["(?:estimated |current )?(?:property|home) value","appraised value"],{min:10000}),"med")}
 if(T==="paystub"){const fq=/bi-?weekly/i.test(all)?26:/semi-?monthly/i.test(all)?24:/\bweekly\b/i.test(all)?52:/\bmonthly\b/i.test(all)?12:null;
  const g=M.findLine(P,"gross (pay|earnings)|total gross");const n=M.findLine(P,"\\bnet pay\\b|net amount");
  if(g){if(fq)put("gross",{v:Math.round(g.nums[0]*fq/12),page:g.page},"med","current gross × "+fq+" ÷ 12");else doc.notes=(doc.notes||[]).concat(["⚑ pay frequency not printed — gross monthly not computed"]);if(g.nums.length>1)put("ytd",{v:g.nums[g.nums.length-1],page:g.page},"high")}
  if(n&&fq)put("net",{v:Math.round(n.nums[0]*fq/12),page:n.page},"med","current net × "+fq+" ÷ 12");
  const em=M.findT(P,/employer(?: name)?\s*[:\-]\s*([A-Za-z0-9&.,' \-]{3,60})/i);if(em)put("employer",{v:em.v.trim(),page:em.page},"med")}
 if(T==="w2"){const w=M.findM(P,["wages, tips,? other comp(?:ensation)?","box 1"],{min:100});put("w2",w);const em=M.findT(P,/employer'?s name[^\n]*\n\s*([A-Za-z0-9&.,' \-]{3,60})/i);if(em)put("employer",{v:em.v.trim(),page:em.page},"low")}
 if(T==="tax")put("agi",M.findM(P,["adjusted gross income"],{gap:60}));
 if(T==="bank"||T==="brokerage"){const r=M.findM(P,["ending balance","closing balance","new balance","total account value","ending account value","total value","net account value"],{gap:30});if(r){const ret=/401\(k\)|\bira\b|403\(b\)|thrift savings|\btsp\b|retirement/i.test(all);(S.acct=S.acct||{})[doc.id]={k:ret?"retire":"liquid",v:r.v,page:r.page,doc:doc.name};found.push({k:ret?"retire":"liquid",v:r.v,page:r.page,conf:"high"})}}
 if(T==="credit"){const sc=[];P.forEach((t,i)=>{const re=/(?:fico|score|equifax|experian|transunion)[^0-9\n]{0,30}\b([3-8][0-9]{2})\b/gi;let m;while((m=re.exec(t))&&sc.length<6){const v=+m[1];if(v>=300&&v<=850)sc.push({v,page:i+1})}});if(sc.length){const s=sc.slice(0,3).sort((a,b)=>a.v-b.v);const mid=s.length>=3?s[1]:s[0];put("score",mid,"med","middle of "+s.length+" score(s)")}doc.notes=(doc.notes||[]).concat(["Tradelines are not parsed automatically — enter debts in the debts table or upload a debts CSV."])}
 if(T==="hoa"){const r=M.findM(P,["monthly (?:assessment|dues)","assessment","dues"],{gap:30});if(r){const div=/quarterly/i.test(all)?3:/annual/i.test(all)&&!/monthly/i.test(all)?12:1;put("hoa",{v:Math.round(r.v/div),page:r.page},div>1?"med":"high")}}
 if(T==="ins")put("insAnn",M.findM(P,["total (?:annual )?premium","annual premium","policy premium"],{gap:30,min:100}));
 if(T==="les"){const b=M.findM(P,["\\bbah\\b"],{min:100,max:15000,gap:20});put("bah",b);const tot=M.findM(P,["tot(?:al)? ent(?:itlements)?"],{min:500});if(tot)put("gross",tot,"med","LES total entitlements");
  const g=M.findT(P,/\b(?:pay )?grade\s*[:\-]?\s*([EWO])[- ]?0?([1-9]|10)\b/i);if(g){const m=String(P[g.page-1]).match(/\b(?:pay )?grade\s*[:\-]?\s*([EWO])[- ]?0?([1-9]|10)\b/i);put("grade",{v:m[1].toUpperCase()+"-"+m[2],page:g.page},"med")}
  const e=M.findT(P,/\bETS\b[^0-9\n]{0,10}(\d{6}|\d{8})/i);if(e)put("etsDate",{v:M.pdate(e.v),page:e.page},"med");put("milStatus",{v:"ad",page:1},"med","LES present")}
 if(T==="dd214"){put("adEntry",M.findD(P,["date entered a\\.?d\\.? this period","entered active duty"],40));put("etsDate",M.findD(P,["separation date this period","date of separation"],40));if(!M.v(S,"milStatus"))put("milStatus",{v:"vet",page:1},"low","DD-214 present")}
 if(T==="coe"){const u=M.findM(P,["(?:total )?entitlement charged"],{gap:20});put("entUsed",u);const f=M.findT(P,/funding fee[^A-Za-z\n]{0,10}(non-?exempt|exempt)/i);if(f)put("ffExempt",{v:/non/i.test(f.v)?"no":"yes",page:f.page})}
 if(T==="award"){const r=M.findT(P,/combined (?:disability )?(?:evaluation|rating)[^0-9\n]{0,25}(\d{1,3})\s*%/i);if(r)put("rating",{v:+r.v,page:r.page});put("vaDis",M.findM(P,["monthly (?:entitlement|payment|award)(?: amount)?","total amount"],{gap:25,min:10}),"med");if(!M.v(S,"milStatus")&&r&&+r.v>0)put("milStatus",{v:"dv",page:r.page},"low")}
 const br=all.match(/\b(NAVY|ARMY|AIR FORCE|MARINE CORPS|SPACE FORCE|COAST GUARD)\b/);if(br&&["les","dd214","coe"].includes(T))put("branch",{v:br[1].replace(/\b\w/g,c=>c).toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()),page:P.findIndex(t=>t.includes(br[1]))+1},"med");
 if(!["csv"].includes(T)){const sv=M.findM(P,["(?:estimated |current )?(?:property|home) value"],{min:10000});if(sv&&T!=="mortgage"&&T!=="cd")put("value",sv,"low")}
 return found};
M.rollAccts=S=>{const A=S.acct||{};["liquid","retire"].forEach(k=>{const rows=Object.values(A).filter(a=>a.k===k);if(!rows.length)return;const cur=S.f[k];if(cur&&cur.how!=="sum of statement ending balances")return;const sum=rows.reduce((s,a)=>s+a.v,0);S.f[k]={v:Math.round(sum),doc:rows.length===1?rows[0].doc:rows.length+" statements ("+rows.map(r=>r.doc).join(", ").slice(0,80)+")",page:rows.length===1?rows[0].page:null,conf:"high",ok:false,how:"sum of statement ending balances"}})};
/* ---------- reading files ---------- */
M.LIB={pdf:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",pdfw:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"};
M.pdfLib=async()=>{if(typeof dsPdfLib==="function")return dsPdfLib();if(!window.pdfjsLib)await new Promise((ok,no)=>{const s=document.createElement("script");s.src=M.LIB.pdf;s.onload=ok;s.onerror=()=>no(new Error("pdf.js could not load (offline or blocked)"));document.head.appendChild(s)});window.pdfjsLib.GlobalWorkerOptions.workerSrc=M.LIB.pdfw;return window.pdfjsLib};
M.ACCEPT=".pdf,.png,.jpg,.jpeg,.webp,.gif,.heic,.csv,.tsv,.txt,.text,application/pdf,image/*,text/csv,text/plain";
M.kindOf=f=>{const n=String(f.name||"").toLowerCase(),t=String(f.type||"");if(/\.pdf$/.test(n)||t==="application/pdf")return"pdf";if(/^image\//.test(t)||/\.(png|jpe?g|webp|gif|heic)$/.test(n))return"image";if(/\.(csv|tsv)$/.test(n)||/csv/.test(t))return"csv";if(/\.(txt|text)$/.test(n)||/^text\//.test(t))return"text";return null};
M.readFile=async f=>{const kind=M.kindOf(f);const doc={id:"doc"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:M.mask(String(f.name||"document")).slice(0,90),size:f.size||0,kind,pages:[],text:"",method:"",notes:[],found:[],file:f,err:""};
 if(!kind){doc.err="Unsupported file type — use PDF, an image, CSV or text.";return doc}
 if(f.size>25*1024*1024){doc.err="File is over 25 MB — split it or export the pages you need.";return doc}
 try{if(kind==="csv"||kind==="text"){doc.text=await f.text();doc.pages=[doc.text];doc.method=kind==="csv"?"CSV parsed in the browser":"Text read in the browser"}
  else if(kind==="pdf"){let lib;try{lib=await M.pdfLib()}catch(e){doc.err="pdf.js could not load in this view — use “Read with AI” or upload a CSV/text export.";doc.method="pdf.js unavailable";return doc}
   const buf=await f.arrayBuffer();const pdf=await lib.getDocument({data:new Uint8Array(buf)}).promise;for(let p=1;p<=Math.min(pdf.numPages,40);p++){const pg=await pdf.getPage(p);const tc=await pg.getTextContent();let out=[],line=[],lastY=null;tc.items.forEach(it=>{if(!("str" in it))return;const y=Math.round(it.transform[5]);if(lastY!==null&&Math.abs(y-lastY)>2){out.push(line.join(" ").replace(/\s+/g," ").trim());line=[]}line.push(it.str);lastY=y});out.push(line.join(" ").replace(/\s+/g," ").trim());doc.pages.push(out.filter(Boolean).join("\n"))}
   doc.numPages=pdf.numPages;doc.text=doc.pages.join("\n\n");doc.scanned=doc.text.replace(/\s/g,"").length<40*Math.max(1,doc.pages.length);doc.method=doc.scanned?"PDF has no text layer (scanned) — needs “Read with AI”":"PDF text layer (pdf.js, in the browser)";doc._pdf=pdf}
  else{doc.method="Image — needs “Read with AI”"}}catch(e){doc.err="Could not read this file ("+(e&&e.message||"error")+")."}
 return doc};
M.ingest=(doc,S,typeOverride)=>{doc.type=typeOverride||(doc.kind==="csv"?"csv":M.classify(doc.name,doc.text));doc.found=[];if(doc.err||(!doc.text&&doc.kind!=="csv"))return doc;
 doc.found=doc.kind==="csv"?M.fromCSV(doc,S):M.fromText(doc,S);M.rollAccts(S);return doc};
M.addFiles=async(files,S,onEach)=>{const out=[];for(const f of files){const d=await M.readFile(f);M.ingest(d,S);S.docs.push(d);out.push(d);onEach&&onEach(d)}return out};
M.removeDoc=(S,id)=>{const d=S.docs.find(x=>x.id===id);S.docs=S.docs.filter(x=>x.id!==id);if(S.acct)delete S.acct[id];if(!d)return;Object.keys(S.f).forEach(k=>{const c=S.f[k];if(c&&!c.ok&&c.conf!=="manual"&&c.doc===d.name)delete S.f[k]});S.debts=S.debts.filter(x=>x.doc!==d.name||x.conf==="manual");M.rollAccts(S)};
/* ---------- AI path (images, scanned PDFs) through the page's `sample` capability ---------- */
M.pageImages=async(doc,max)=>{if(doc.kind==="image")return[doc.file];if(doc.kind!=="pdf"||!doc._pdf)return[];const out=[];for(let p=1;p<=Math.min(doc._pdf.numPages,max||4);p++){const pg=await doc._pdf.getPage(p);const vp=pg.getViewport({scale:1.6});const c=document.createElement("canvas");c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;out.push(await new Promise(r=>c.toBlob(r,"image/png")))}return out.filter(Boolean)};
M.aiPrompt=(doc,withText)=>{const keys=M.F.map(f=>`${f[0]} (${f[1]}${f[4]?"; one of: "+f[4].map(o=>o[0]).filter(Boolean).join("|"):""}${f[3]==="date"?"; YYYY-MM-DD":""})`).join("\n");
 return`You are reading ONE financial document for a mortgage loan officer's internal worksheet. Extract only figures that are clearly printed. Never estimate, infer or calculate a value; if a figure is not printed, leave it out. Do NOT return Social Security numbers, full account numbers, dates of birth or names of people.
Return JSON only: {"docType": short label, "fields":[{"key": one of the keys below, "value": number or string, "page": page number (1 for a single image), "confidence": "high"|"med"|"low", "quote": up to 8 words copied from the document with digits of any account number replaced by X}], "debts":[{"name","type": card|auto|student|personal|payday|heloc|other,"balance","payment","apr","opened": YYYY-MM-DD,"page"}]}
Monthly amounts must be monthly as printed; if only a per-pay-period amount and the frequency are printed, put the per-period amount in "quote" and omit the field.
Keys:
${keys}
${withText?"\nDocument text (already masked):\n"+M.mask(doc.text).slice(0,60000):""}`};
M.aiRead=async(doc,S)=>{let sample=null;try{sample=window.claude&&window.claude.use?await window.claude.use("sample"):null}catch(e){}if(!sample)throw{code:"unavailable",message:"AI reading isn't available in this view (open VANESSA inside claude.ai)."};
 let images=[];const needImg=doc.kind==="image"||doc.scanned;if(needImg){let lim=null;try{lim=sample.limits?await sample.limits():null}catch(e){}if(lim&&!lim.images)throw{code:"images_unavailable",message:"This view can't send images to Claude."};images=await M.pageImages(doc,4)}
 const r=await sample.json(M.aiPrompt(doc,!needImg),Object.assign({modelTier:"default"},images.length?{images}:{}));const found=[];
 (r&&Array.isArray(r.fields)?r.fields:[]).forEach(x=>{const f=M.FK[x&&x.key];if(!f)return;let v=x.value;const t=f[3];if(t==="$"||t==="%"||t==="n")v=M.money(v);else if(t==="date")v=M.pdate(v);else if(t==="sel"){const o=(f[4]||[]).find(o=>o[0]===String(v));v=o?o[0]:null}else v=M.mask(String(v||"")).slice(0,80);if(v==null||v==="")return;
  const conf=["high","med","low"].includes(x.confidence)?x.confidence:"low";if(M.put(S,f[0],v,{doc:doc.name,page:+x.page||1,conf,how:"AI-read (verify)"}))found.push({k:f[0],v,page:+x.page||1,conf})});
 (r&&Array.isArray(r.debts)?r.debts:[]).forEach((d,j)=>{const bal=M.money(d.balance);if(bal==null)return;const nd={id:"ai"+Date.now().toString(36)+j,name:M.mask(String(d.name||"Debt")).slice(0,60),type:M.DEBT_T.some(t=>t[0]===d.type)?d.type:"other",bal,pay:M.money(d.payment),apr:M.money(d.apr),opened:M.pdate(d.opened)||"",doc:doc.name,page:+d.page||1,conf:"low"};S.debts.push(nd);found.push({k:"debt",v:nd.name,page:nd.page,conf:"low"})});
 doc.found=(doc.found||[]).concat(found);doc.method+=" · AI-read ("+found.length+" figure(s); verify each)";if(r&&r.docType&&doc.type==="other")doc.type=M.classify(String(r.docType),String(r.docType));return found};
})(window.MW);
