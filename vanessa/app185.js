/* app185: Loan Advisor — Other Income (16 types), Close the Gap, What Moves the Payment, Document Expiration.
   Rules read from the Fannie Mae Selling Guide published December 9, 2026. FHA and VA document ages are the ones already cited in the Handbook Library.
   Also gives five older tools a plain message when their main number is blank or zero, where they used to stop or show NaN. */
(function(){
const FG="Fannie Mae Selling Guide ",D="2026-12-30";
Object.assign(LX_SRC,{
 xoTrend:["When an average is used: stable or rising income uses the most recent two years; falling income uses the most recent year only",FG+"B3-3.4-05, -07, -08, -17","v",D],
 xoCont:["Income that must be shown to continue is measured as at least three years from the application date",FG+"B3-3.4-11, -12, -13, -15, -16, -18","v",D],
 xoSS:["Social Security: 15% may be treated as nontaxable without extra papers, then grossed up 25%",FG+"B3-3.4-15 (10/07/2026)","v",D],
 xoAge:["Credit, income and asset documents may be no more than four months old on the note date. The newest statement in a series is the one that counts",FG+"B1-1-03 (04/02/2025)","v",D],
 xoApp:["Appraisal: over four months old needs an update done within four months of the note; over 12 months needs a new appraisal",FG+"B4-1.2-04 (06/04/2025)","v",D],
 xoFha:["FHA: documents 120 days at funding; appraisal 180 days","HUD Handbook 4000.1, general requirements (Handbook Library)","v","2026-12-29"],
 xoVa:["VA: 120 days, or 180 for new construction","VA Pamphlet 26-7 ch. 4 (Handbook Library)","v","2026-12-29"]});

/* ===== 1) Other income ===== */
/* key,label,method avg|doc,months of history,must show 3 years,section,documents,note */
const T=[
 ["ssown","Social Security, own work record","doc",0,0,"B3-3.4-15",["SSA award letter, SSA-1099, tax return, or proof of receipt"],"Payments must start by the first mortgage payment.","ss"],
 ["ssoth","Social Security, someone else's record or for a child","doc",0,1,"B3-3.4-15",["SSA award letter","Proof of receipt","Proof it lasts 3 years, such as the child's age"],"","ss"],
 ["vadis","VA disability or retirement","doc",0,0,"B3-3.4-18",["VA award letter or benefit statement","Proof at least one payment arrives by the first payment date"],"VA disability is tax-free.","tf"],
 ["vaedu","VA education benefits","no",0,0,"B3-3.4-18",[],"Fannie Mae does not accept education benefits as income."],
 ["ltd","Long-term disability policy","doc",0,0,"B3-3.4-09",["Policy or benefits statement with amount and any end date","Proof at least one payment arrives by the first payment date"],"If short-term pay will drop to a long-term amount within 3 years, use the lower amount."],
 ["pub","Public or adoption assistance","doc",0,1,"B3-3.4-12",["Agency letter with amount, frequency and length","Proof at least one payment arrives by the first payment date"],""],
 ["sec8","Section 8 homeownership voucher","doc",0,0,"B3-3.4-14",["Proof of the payment from the housing agency"],"The full amount is nontaxable.","tf"],
 ["trustf","Trust, fixed payments","doc",12,1,"B3-3.4-16",["Trust agreement or trustee's statement","Proof of one month's receipt"],"A newer trust can work if payments are fixed, the borrower did not fund it, and one payment arrives before closing."],
 ["trustv","Trust, changing payments","avg2",24,1,"B3-3.4-16",["Trust agreement or trustee's statement","Two years of returns","Proof of one month's receipt"],"12 to 24 months may work with strong offsetting factors."],
 ["note","Payments on a note you hold","doc",12,1,"B3-3.4-11",["The note","12 months of receipt"],"A note signed within the past 12 months does not count."],
 ["roy","Royalties","doc",12,1,"B3-3.4-13",["Royalty contract or statement","Latest return with Schedule E"],""],
 ["div","Interest and dividends","avg",24,0,"B3-3.4-08",["Two years of returns or 24 months of statements","Proof the borrower still owns the assets"],"Take out any assets being spent on the purchase.","assets"],
 ["cap","Capital gains","avg",24,0,"B3-3.4-05",["Two years of returns with Schedule D","Proof of assets left to sell"],"Losses do not have to be counted."],
 ["fost","Foster care","avg",24,0,"B3-3.4-07",["Letter from the state or county agency","12 or 24 months of receipt"],"12 to 23 months works only if it is no more than 30% of total income."],
 ["board","Boarder or live-in aide","doc",12,0,"B3-3.4-04",["Proof of shared address","12 months of receipt"],"Normally not allowed. The main exception is a live-in aide for a borrower with a disability, up to 30% of total income. HomeReady has its own rule."],
 ["seas","Seasonal job, or its unemployment pay","avg",24,0,"B3-3.3-08, B3-3.4-17",["Employment verification, or a paystub plus two years of W-2s","Two years of returns for unemployment pay"],"Unemployment counts only when tied to seasonal work and expected to repeat."]];
ADV.othinc=s=>{const t=T.find(x=>x[0]===s.type)||T[0],y1=LX.p(s.y1),y2=LX.p(s.y2),h=LX.p(s.hist),oth=LX.p(s.oth),bad=[],avg=t[2]==="avg"||t[2]==="avg2";let base=0,how="";
 if(t[2]==="no")bad.push("This benefit is not accepted as income");
 const short=h<t[3],fost=t[0]==="fost"&&h>=12&&h<24;
 if(short&&!fost)bad.push(`Needs ${t[3]} months of history; this has ${h}`);
 if(t[4]&&LX.p(s.yrs)<3)bad.push("Must be shown to last at least 3 years");
 if(t[2]==="doc"){base=LX.p(s.mo);how="Documented monthly amount"}
 else if(avg){const fall=t[2]==="avg"&&y1<y2;if(fost||fall){base=y1/12;how=fost?"Latest 12 months":"Falling, so the latest year only"}else{base=(y1+y2)/24;how="Two-year average"}
  if(t[8]==="assets")base*=1-Math.min(100,LX.p(s.spent))/100}
 const cap=oth*.3/.7;let capped=false;
 if(t[0]==="board"){if(!s.aide)bad.push("Only a live-in aide for a borrower with a disability, or HomeReady, is an exception");else if(base>cap){base=cap;capped=true}}
 if(fost&&base>cap+.005)bad.push("With under 24 months of history it cannot be more than 30% of total income");
 const nt=t[8]==="ss"?.15:(t[8]==="tf"||s.tf)?1:0,gross=base*nt*.25,use=bad.length?0:base+gross,H=LX.p(s.piti)+LX.p(s.debts);
 return{t,avg,base,how,nt,gross,use,bad,capped,cap,x0:L4.pct(H,oth),x1:L4.pct(H,oth+use),pow:L4.loan(use*LX.p(s.lim)/100,s.rate)}};
ADV_T.push({id:"othinc",g:L4.g,n:"Other Income: Does It Count?",kw:"social security disability trust royalty note receivable interest dividend capital gains foster care boarder public assistance section 8 seasonal unemployment va benefits other income type qualify",
 d:()=>({type:"ssown",mo:2400,y1:24000,y2:21000,hist:24,yrs:5,spent:0,aide:false,tf:false,oth:5200,piti:2900,debts:350,lim:45,rate:lxR30()}),
 f:s=>{const t=T.find(x=>x[0]===s.type)||T[0],avg=t[2][0]==="a";return`<div class="adv-form">${advF("type","Income type",s.type,{sel:T.map(x=>[x[0],x[1]])})}${t[2]==="doc"?advF("mo","Amount per month, from the letter $",s.mo):avg?advF("y1","Latest year $",s.y1)+advF("y2","Year before $",s.y2):""}${t[3]?advF("hist","Months received so far",s.hist):""}${t[4]?advF("yrs","Years it will continue",s.yrs):""}${t[8]==="assets"?advF("spent","Share of those assets being spent to close %",s.spent):""}${t[0]==="board"?advF("aide","Live-in aide for a borrower with a disability",s.aide,{chk:1}):""}${!t[8]||t[8]==="assets"?advF("tf","Proven tax-free",s.tf,{chk:1}):""}
 <div class="adv-sec">The loan</div>${advF("oth","Other qualifying income $/mo",s.oth)}${advF("piti","House payment $",s.piti)}${advF("debts","Other debts $",s.debts)}${advF("lim","DTI limit used %",s.lim)}${advF("rate","Rate % (illustrative)",s.rate)}</div>`},
 o:s=>{const R=ADV.othinc(s),t=R.t;return`<div class="adv-kpis">${advK(R.bad.length?"Not yet":"Yes","counts toward the loan",R.bad.length?"bad":"good")}${advK(LX.m(R.use),"usable per month","navy")}${advK(LX.pc(R.x1,1),`DTI, from ${LX.pc(R.x0,1)}`)}${advK(LX.m(R.pow),"added loan amount")}</div>
 ${R.bad.length?`<div class="adv-alert"><b>Why not:</b> ${R.bad.map(esc).join(". ")}.</div>`:""}
 ${R.bad.length?"":axHBars([{l:"Counted amount",v:R.base},{l:"Tax-free gross-up",v:R.gross},{l:"Usable",v:R.use}])}
 ${advTable(["Step","Result"],[["Method",esc(R.how||"Not accepted")],["History needed",t[3]?t[3]+" months":"None"],["Must show 3 more years",t[4]?"Yes":"Not unless there is a reason to doubt it"],["Tax-free share",R.nt===1?"All of it, plus 25%":R.nt?"15%, plus 25% of that part":"None entered"],...(R.capped?[["Limit","Held to 30% of total income: "+LX.m(R.cap)]]:[]),["Guide section",esc(t[5])]])}
 ${t[7]?`<p class="sm"><b>Watch for:</b> ${esc(t[7])}</p>`:""}${t[6].length?`<h4 style="margin:10px 0 4px">Collect</h4>${L5.li(t[6].map(esc))}`:""}
 ${L4.warn("These are Fannie Mae rules. FHA, VA, USDA and Freddie Mac differ, so check the Handbook Library for those. "+L4.ver)}<p class="sm">${LX.ill}</p>${L3.go([["grossup","Gross-up by program"],["seinc","Self-employed and rental"],["#handbooks","Handbook Library"]].filter(x=>x[0][0]!=="#"||PAGE[x[0].slice(1)]))}${l3Src(["xoTrend","xoCont","xoSS","l4gu"])}`},
 b:()=>{L3.after("othinc");const e=document.querySelector('#adv_form [data-k="type"]');if(e&&!e.__x){e.__x=1;e.addEventListener("change",()=>setTimeout(()=>advGo("othinc"),30))}},
 txt:s=>{const R=ADV.othinc(s);return`${R.t[1]}: ${R.bad.length?"does not count yet. "+R.bad.join(". "):`${LX.m(R.use)}/mo usable (${R.how.toLowerCase()})`}\nFannie Mae ${R.t[5]}. The underwriter decides.`}});

/* ===== 2) Close the gap ===== */
ADV.closegap=s=>{const inc=LX.p(s.inc),debts=LX.p(s.debts),price=LX.p(s.price),dn=Math.min(100,LX.p(s.down)),rate=LX.p(s.rate),tg=LX.p(s.lim)/100,n=Math.max(1,Math.round(LX.p(s.term,30)*12)),mi=LX.p(s.mi)/100;
 const pay=(P,dp,r)=>{const L=P*(1-dp/100);return ADV.pmt(L,r,n)+P*LX.p(s.ti)/1200+LX.p(s.hoa)+(dp<20?L*mi/12:0)};
 const now=pay(price,dn,rate),max=inc*tg,ok=x=>x+debts<=max+.005,need=Math.max(0,now+debts-max);
 const bis=(lo,hi,f)=>{for(let i=0;i<60;i++){const m=(lo+hi)/2;f(m)?hi=m:lo=m}return hi};/* smallest x that works */
 const o={inc:tg>0?Math.max(0,(now+debts)/tg-inc):NaN,debt:need<=debts?need:null,price:null,down:null,rate:null};
 if(need>0){const f=c=>ok(pay(price*(1-c),dn,rate));if(f(.6))o.price=price*bis(0,.6,f);
  const g=d=>ok(pay(price,d,rate));if(g(100))o.down=bis(dn,100,g);
  const h=c=>ok(pay(price,dn,Math.max(0,rate-c)));if(h(rate))o.rate=bis(0,rate,h)}else{o.debt=0;o.price=0;o.down=dn;o.rate=0;o.inc=0}
 return{inc,price,dn,rate,now,max,need,dti:L4.pct(now+debts,inc),tg:tg*100,o,cash:o.down!=null?price*(o.down-dn)/100:null,have:LX.p(s.cash)}};
ADV_T.push({id:"closegap",g:"Programs & Qualifying",n:"Close the Gap: 5 Ways to Qualify",kw:"denied declined turn a no into a yes qualify gap dti too high co-borrower lower price more down buydown pay off debt what will it take",
 d:()=>({inc:12500,debts:850,price:650000,down:5,cash:25000,rate:lxR30(),term:30,ti:1.5,hoa:0,mi:.5,lim:45}),
 f:s=>`<div class="adv-form">${advF("inc","Qualifying income $/mo",s.inc)}${advF("debts","Monthly debts $",s.debts)}${advF("price","Price $",s.price)}${advF("down","Down payment %",s.down)}${advF("cash","Extra cash available $",s.cash)}${advF("rate","Rate % (illustrative)",s.rate)}${advF("term","Term, years",s.term)}${advF("ti","Taxes and insurance, % of price a year",s.ti)}${advF("hoa","HOA $/mo",s.hoa)}${advF("mi","Mortgage insurance %, under 20% down",s.mi)}${advF("lim","DTI limit used %",s.lim)}</div>`,
 o:s=>{const R=ADV.closegap(s),o=R.o;if(!R.inc)return L4.warn("Enter the qualifying income to see the ways to close the gap.")+`<p class="sm">${L4.ver}</p>`;
 if(!R.need)return`<div class="adv-kpis">${advK("Fits","at this DTI limit","good")}${advK(LX.pc(R.dti,1),"DTI today")}${advK(LX.m(R.max-LX.p(s.debts)-R.now),"payment room left each month")}</div><p class="sm">This file already meets the DTI you entered. Credit, funds and the property still have to qualify. ${L4.ver}</p>`;
 const st=(v,easy)=>v==null?'<span class="ax-pill no">no</span>':easy?'<span class="ax-pill ok">yes</span>':'<span class="ax-pill mid">hard alone</span>',half=Math.min(LX.p(s.debts),R.need/2),rest=(R.need-half)/(R.tg/100);
 return`<div class="adv-kpis">${advK(LX.pc(R.dti,1),"DTI today","bad")}${advK(LX.m(R.need),"too much each month","bad")}${advK(LX.m(R.max),"most allowed for housing and debts","navy")}</div>
 <h4 style="margin:10px 0 4px">Any one of these closes the gap alone</h4>${advTable(["Way","What it takes","Realistic alone?"],[
  ["Pay off debt",o.debt==null?"Debts are too small to cover it":`Remove ${LX.m(o.debt)} a month in payments`,st(o.debt,true)],
  ["Add income or a co-borrower",`${LX.m(o.inc)} more a month`,st(o.inc,o.inc<=R.inc*.15)],
  ["Lower the price",o.price==null?"Would need more than 60% off":`${LX.m(o.price)} less, to ${LX.m(R.price-o.price)}`,st(o.price,o.price!=null&&o.price<=R.price*.07)],
  ["Put more down",o.down==null?"Even paying cash is not enough":`${LX.pc(o.down,1)} down, ${LX.m(R.cash)} more cash`,st(o.down,R.cash!=null&&R.cash<=R.have)],
  ["Get a lower rate",o.rate==null?"No rate closes it":`${LX.pc(o.rate,2)} lower, to ${LX.pc(R.rate-o.rate,2)}`,st(o.rate,o.rate!=null&&o.rate<=.75)]])}
 <h4 style="margin:10px 0 4px">Two together</h4>${L5.li([`${half>0?`Pay off debts costing ${LX.m(half)} a month and add`:"Add"} ${LX.m(rest)} a month in income`,"Ask the seller for a credit to buy the rate down, then trim the price for the rest","Check whether a lender's automated approval allows a higher DTI for this file"])}
 ${L4.warn("A temporary buydown does not lower the payment used to qualify on most loans; a permanent one does. Do not add a co-borrower who will not really be on the loan. "+L4.ver)}<p class="sm">${LX.ill}</p>${L3.go([["dtifix","Which debt to pay off"],["othinc","Other income"],["nocb","Co-borrower rules"],["sellercr","Seller credit"],["elig","Every program"]])}`},
 b:()=>L3.after("closegap"),txt:s=>{const R=ADV.closegap(s),o=R.o;return R.need?`DTI ${LX.pc(R.dti,1)} vs ${LX.pc(R.tg,0)} limit: ${LX.m(R.need)}/mo over. Any one closes it: ${o.debt!=null?`cut debts ${LX.m(o.debt)}/mo; `:""}add ${LX.m(o.inc)}/mo income; ${o.price!=null?`price ${LX.m(o.price)} lower; `:""}${o.down!=null?`${LX.pc(o.down,1)} down; `:""}${o.rate!=null?`rate ${LX.pc(o.rate,2)} lower`:""}. Illustrative.`:`Fits at ${LX.pc(R.dti,1)} DTI. Illustrative.`}});

/* ===== 3) What moves the payment ===== */
ADV.whatmoves=s=>{const n=Math.max(1,Math.round(LX.p(s.term,30)*12)),b={price:LX.p(s.price),down:Math.min(100,LX.p(s.down)),rate:LX.p(s.rate),tax:LX.p(s.tax),ins:LX.p(s.ins),hoa:LX.p(s.hoa),mi:LX.p(s.mi)};
 const f=o=>{const v={...b,...o},L=v.price*(1-v.down/100);return ADV.pmt(L,v.rate,n)+v.price*v.tax/1200+v.ins/12+v.hoa+(v.down<20?L*v.mi/1200:0)},p=f({});
 const row=(l,k,d,sfx)=>{const lo=f({[k]:Math.max(0,b[k]-d)}),hi=f({[k]:k==="down"?Math.min(100,b[k]+d):b[k]+d});return{l:`${l} ±${sfx}`,a:lo-p,b:hi-p,v:Math.abs(hi-lo)}};
 return{p,R:[row("Rate","rate",.5,"0.5 pt"),row("Price","price",b.price*.05,"5%"),row("Down payment","down",5,"5 pts"),row("Property tax","tax",.25,"0.25 pt"),row("Insurance","ins",b.ins*.5,"50%"),row("HOA","hoa",100,"$100"),row("Mortgage insurance","mi",.3,"0.3 pt")].sort((x,y)=>y.v-x.v)}};
ADV_T.push({id:"whatmoves",g:"Purchase",n:"What Moves the Payment Most",kw:"sensitivity tornado payment drivers rate price down payment insurance tax hoa which matters most",
 d:()=>({price:700000,down:10,rate:lxR30(),term:30,tax:1.2,ins:2400,hoa:75,mi:.5}),
 f:s=>`<div class="adv-form">${advF("price","Price $",s.price)}${advF("down","Down payment %",s.down)}${advF("rate","Rate % (illustrative)",s.rate)}${advF("term","Term, years",s.term)}${advF("tax","Property tax % a year",s.tax)}${advF("ins","Home insurance $/year",s.ins)}${advF("hoa","HOA $/mo",s.hoa)}${advF("mi","Mortgage insurance %",s.mi)}</div>`,
 o:s=>{const R=ADV.whatmoves(s),sg=v=>(v<-.5?"−":v>.5?"+":"")+LX.m(Math.abs(v)),t=R.R[0];return`<div class="adv-kpis">${advK(LX.m(R.p),"full monthly payment","navy")}${advK(esc(t.l.split(" ±")[0]),"moves it most","good")}${advK(LX.m(t.v),"swing from that alone")}</div>
 <h4 style="margin:10px 0 4px">Total swing, low to high</h4>${axHBars(R.R.map(r=>({l:r.l,v:r.v})))}${advTable(["If this changes","Lower","Higher"],R.R.map(r=>[r.l,sg(r.a),sg(r.b)]))}
 <p class="sm">Spend the client's effort at the top of the list. Insurance quotes and tax rates are often guesses early on, so confirm them before the offer. ${L4.ver}</p><p class="sm">${LX.ill}</p>${L3.go([["sellercr","Buydown or price cut"],["dpopt","How much to put down"],["insstress","Insurance stress test"],["closegap","Close the gap"]])}`},
 b:()=>L3.after("whatmoves"),txt:s=>{const R=ADV.whatmoves(s);return`Payment ${LX.m(R.p)}/mo. Biggest drivers: ${R.R.slice(0,3).map(r=>`${r.l} swings it ${LX.m(r.v)}`).join("; ")}. Illustrative, not a quote.`}});

/* ===== 4) Document expiration ===== */
ADV.docage=s=>{const c=LX.d(s.close);if(!c)return{ok:false};const slip=LX.addD(c,Math.round(LX.p(s.slip))),fha=s.prog==="fha",va=s.prog==="va",k=va&&s.nc?180:120,lim=d=>fha||va?LX.addD(d,k):LX.addM(d,4),day=(a,b)=>Math.round((b-a)/864e5);
 const R=[["cr","Credit report"],["ps","Paystub"],["bk","Newest bank statement"]].map(([f,l])=>{const d=LX.d(s[f]);if(!d)return{l,d:null};const e=lim(d);return{l,d,e,left:day(c,e),slip:day(slip,e)}});
 const a=LX.d(s.ap);let ap={l:"Appraisal",d:null};if(a){const e=fha?LX.addD(a,180):LX.addM(a,4),e2=fha?e:LX.addM(a,12);ap={l:"Appraisal",d:a,e,left:day(c,e),slip:day(slip,e),upd:!fha&&slip>e&&slip<=e2,neu:slip>e2,va}}
 if(!va)R.push(ap);const D=R.filter(r=>r.d).sort((x,y)=>x.e-y.e);return{ok:true,c,slip,R,D,first:D[0]||null,bad:D.filter(r=>r.slip<0),va,ap}};
ADV_T.push({id:"docage",g:"Closing & Funds",n:"Will the Documents Expire?",kw:"document expiration age of documents credit report expires 120 days four months paystub bank statement appraisal update delayed closing new construction",
 d:()=>{const t=new Date();t.setHours(12,0,0,0);return{prog:"conv",nc:false,close:LX.iso(LX.addD(t,45)),slip:30,cr:LX.iso(LX.addD(t,-60)),ps:LX.iso(LX.addD(t,-15)),bk:LX.iso(LX.addD(t,-20)),ap:""}},
 f:s=>`<div class="adv-form">${advF("prog","Loan",s.prog,{sel:[["conv","Conventional (Fannie Mae)"],["fha","FHA"],["va","VA"]]})}${advF("close","Planned closing",s.close,{t:"date"})}${advF("slip","Days it could slip",s.slip)}${advF("nc","New construction (VA)",s.nc,{chk:1})}<div class="adv-sec">Dates on the documents</div>${advF("cr","Credit report",s.cr,{t:"date"})}${advF("ps","Paystub",s.ps,{t:"date"})}${advF("bk","Newest bank statement",s.bk,{t:"date"})}${advF("ap","Appraisal effective date",s.ap,{t:"date"})}</div>`,
 o:s=>{const R=ADV.docage(s);if(!R.ok)return L4.warn("Enter the planned closing date.")+`<p class="sm">${L4.ver}</p>`;const f=R.first;
 return`<div class="adv-kpis">${advK(f?LX.ds(f.e):"—",f?`first to expire: ${esc(f.l.toLowerCase())}`:"add document dates",f&&f.left<0?"bad":"navy")}${advK(f?(f.left<0?"Expired":f.left+" days"):"—","to spare at closing",f&&f.left<0?"bad":"good")}${advK(String(R.bad.length),`would expire if closing slips ${Math.round(LX.p(s.slip))} days`,R.bad.length?"bad":"good")}</div>
 ${advTable(["Document","Dated","Good through","At closing","If it slips"],R.R.map(r=>r.d?[esc(r.l),LX.ds(r.d),LX.ds(r.e),r.left<0?L3.st("no"):r.left+" days left",r.slip<0?"<b>Expired</b>":r.slip+" days left"]:[esc(r.l),"not entered","—","—","—"]))}
 ${R.ap.upd?L4.warn("<b>Appraisal update needed if it slips.</b> Between 4 and 12 months, the appraiser must inspect the outside and confirm the value has not dropped. If it has dropped, a new appraisal is required."):R.ap.neu?L4.warn("<b>A new appraisal would be needed.</b>"):""}
 ${R.va?L4.warn("VA appraisals follow the date on the Notice of Value. Check that notice; this tool does not calculate it."):""}
 <h4 style="margin:10px 0 4px">What to do</h4>${L5.li([f?`Set a reminder to refresh the ${esc(f.l.toLowerCase())} by ${LX.ds(LX.addD(f.e,-14))}`:"Enter the dates on file","A new credit report can change the score, so protect it: no new accounts, no missed payments","Lender limits can be shorter. Ask before you rely on the last day"])}
 ${L4.warn("Conventional counts to the note date. FHA counts to funding, so leave extra days. "+L4.ver)}${L3.go([["lockfloat","Lock extension cost"],["closedate","Closing date"],["#sops","Checklists"]].filter(x=>x[0][0]!=="#"||PAGE[x[0].slice(1)]))}${l3Src(["xoAge","xoApp","xoFha","xoVa"])}`},
 b:()=>L3.after("docage"),txt:s=>{const R=ADV.docage(s);return!R.ok||!R.first?"Enter the closing and document dates.":`Closing ${LX.ds(R.c)}: first to expire is the ${R.first.l.toLowerCase()}, good through ${LX.ds(R.first.e)}. ${R.bad.length} document(s) would expire if closing moves to ${LX.ds(R.slip)}. Lender limits may be shorter.`}});

/* ---------- registration ---------- */
const N=[["othinc","Other income: 16 types and whether they count"],["closegap","Five ways to close a DTI gap"],["whatmoves","What moves the payment most"],["docage","Document and appraisal expiration dates"]];
try{N.forEach(([id,l])=>{if(!ADV_ELITE.some(e=>e[1]===id))ADV_ELITE.push([l,id])})}catch(e){}
const go=id=>({hash:"loanadv",pre:()=>store.set("adv_tab",id)});
if(typeof SEARCH_ROUTES!=="undefined")SEARCH_ROUTES.unshift([/^(other income|social security income|trust income|royalt|foster care|boarder|capital gains income|dividend income|notes? receivable|unemployment income|seasonal income|public assistance)/i,go("othinc")],[/^(close the gap|dti too high|denied|turn(ed)? down|ways to qualify|what will it take)/i,go("closegap")],[/^(what moves|payment drivers|payment sensitivity)/i,go("whatmoves")],[/^(document (age|expir)|expired? doc|credit report expir|docs? expir|appraisal expir)/i,go("docage")]);
try{if(typeof AP_ACTIONS!=="undefined")N.forEach(([id])=>AP_ACTIONS.push({t:"Loan Advisor › "+advTool(id).n,k:"Action",run:()=>advGo(id)}))}catch(e){}
if(typeof PB_TOOLS==="function"&&!PB_TOOLS.__x185){const t0=PB_TOOLS,num={type:"number"},str={type:"string"},mk=(name,id,description,p,out)=>({name,description,inputSchema:{type:"object",properties:p},execute:async i=>out(Object.assign(advTool(id).d(),i||{}))});PB_TOOLS=()=>[...t0(),
 mk("adv_other_income","othinc","Does a non-job income type count (Fannie Mae), and how much. type: "+T.map(x=>x[0]).join("|")+". mo (monthly) or y1,y2 (yearly), hist (months), yrs (years left), oth, piti, debts.",{type:str,mo:num,y1:num,y2:num,hist:num,yrs:num,oth:num,piti:num,debts:num},s=>{const R=ADV.othinc(s);return{income:R.t[1],counts:!R.bad.length,why:R.bad,monthly:R.use,method:R.how,documents:R.t[6],section:R.t[5],note:L4.ver}}),
 mk("adv_close_gap","closegap","Five single changes that would bring DTI to a limit. inc, debts, price, down, rate, lim.",{inc:num,debts:num,price:num,down:num,rate:num,lim:num},s=>{const R=ADV.closegap(s);return{dti:R.dti,overBy:R.need,...R.o,note:"Illustrative. "+L4.ver}}),
 mk("adv_document_age","docage","When loan documents expire. prog (conv|fha|va), close, cr, ps, bk, ap as YYYY-MM-DD, slip days.",{prog:str,close:str,cr:str,ps:str,bk:str,ap:str,slip:num},s=>{const R=ADV.docage(s);return R.ok?{first:R.first&&{doc:R.first.l,goodThrough:LX.iso(R.first.e)},expireIfDelayed:R.bad.map(x=>x.l),note:L4.ver}:{error:"closing date needed"}})];Object.assign(PB_TOOLS,t0);PB_TOOLS.__x185=1}

/* ---------- older tools: plain message when the main number is missing ---------- */
[["mil",["price"],"the price"],["ioarm",["loan"],"the loan amount"],["bonds",["par","yrs"],"the par value and years"]].forEach(([id,ks,l])=>{const t=ADV_T.find(x=>x.id===id);if(!t||t.__g)return;t.__g=1;const miss=s=>ks.some(k=>!(LX.n(s[k])>0)),o=t.o,x=t.txt,b=t.b;
 t.o=s=>miss(s)?L4.warn(`Enter ${l} to see results.`):o(s);if(x)t.txt=s=>miss(s)?`Enter ${l} first.`:x(s);if(b)t.b=(s,...a)=>miss(s)?undefined:b(s,...a)});
{const t=ADV_T.find(x=>x.id==="assetdep");if(t&&t.txt&&!t.__g){t.__g=1;const x=t.txt;t.txt=s=>x(s).replace(/(Infinity|NaN)%/,"not available without income")}}
})();
