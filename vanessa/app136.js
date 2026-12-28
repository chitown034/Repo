/* app136: Loan Advisor part 4a — "Income, Debt & Reserves". Six tools:
   varinc (overtime/bonus/commission), grossup (non-taxable income), writeoff (tax write-offs vs buying power),
   depart (rent from the home you are leaving), dtifix (which debts to pay off), reslab (reserves & financed-property count).
   Rule text read 2026-12-25 from: Fannie Mae Selling Guide published 2026-12-09; HUD Handbook 4000.1 last revised 2026-08-12;
   38 CFR 36.4340 (eCFR 2026-12-01). Anything else is a ⚑ editable placeholder. No network, nothing is sent. */
Object.assign(LX_SRC,{
 l4var:["Fannie bonus, commission, overtime and tips: two-year history recommended, 12 months minimum with positive factors. Stable or rising = year-to-date plus prior year ÷ months covered. Falling = not usable until the lender confirms it has stabilized, then year-to-date ÷ months since it stabilized","Fannie Mae Selling Guide B3-3.3-02 (03/04/2026)","v","2026-12-25"],
 l4varF:["FHA overtime, bonus and tips: two years received (one year minimum if consistent) and likely to continue. Use the LESSER of the two-year average or the last-year average","HUD Handbook 4000.1 II.A.4.c Overtime, Bonus, or Tip Income (rev. 8/12/2026)","v","2026-12-25"],
 l4varV:["VA overtime, part-time and second-job income generally needs 2 years; verified for at least 12 months it may offset debts of 6 to 24 months only. Commission income is generally stable at 2 years. The rule sets no averaging formula","38 CFR 36.4340(f)(3), (f)(8)","v","2026-12-25"],
 l4gu:["Fannie: add 25% of verified non-taxable income (or the actual federal + state tax rate if higher) when the income and its tax-exempt status are likely to continue","Fannie Mae Selling Guide B3-3.1-01","v","2026-12-25"],
 l4guSS:["Fannie Social Security: 15% of the benefit may be treated as non-taxable without extra documents, then grossed up 25%","Fannie Mae Selling Guide, Social Security income topic","v","2026-12-25"],
 l4guF:["FHA: gross-up may not exceed the greater of 15% or the borrower's prior-year tax rate; 15% if no return was required","HUD Handbook 4000.1 II.A.4.c Nontaxable Income (rev. 8/12/2026)","v","2026-12-25"],
 l4guV:["VA: use 125% of the non-taxable income, for DTI only. Residual income uses actual income","VA Lenders Handbook M26-7 Ch. 4, Topic 10; 38 CFR 36.4340(f)(4)","v","2026-12-28"],
 l4guU:["USDA gross-up percentage","HB-1-3555 Ch. 9 — not checked; set from the handbook","p"],
 l4dep:["Fannie departing residence: 75% of market rent less the full PITIA. A surplus only offsets that home's PITIA; a shortfall counts as debt. Rent is proved by an appraisal with market rents, Form 1007, or market tools with at least three comparables. Leases are not permitted. A current housing payment must be documented","Fannie Mae Selling Guide B3-3.8-05 (09/02/2026)","v","2026-12-25"],
 l4depS:["Fannie: a home pending sale is left out of the ratios with an executed contract and confirmation that financing contingencies are cleared","Fannie Mae Selling Guide B3-6-06","v","2026-12-25"],
 l4depF:["FHA home being vacated: must be relocating more than 100 miles, one-year lease, proof of deposit or first month's rent, and an appraisal showing market rent and at least 25% equity. Income = 75% of the lesser of market rent or lease, less PITI","HUD Handbook 4000.1 II.A.4.c Rental Income from Other Real Estate Holdings (rev. 8/12/2026)","v","2026-12-25"],
 l4depV:["VA: proposed rent on the veteran's existing home may offset that home's payment if it will not be hard to rent. A lease is obtained if available","38 CFR 36.4340(f)(12)(ii)","v","2026-12-25"],
 l4depVx:["Share of rent the VA lender will count","Lender policy — editable (VANESSA's VA page uses 100% of the lease as an offset)","p"],
 l4debt:["Fannie: installment debt counts when more than 10 payments remain, and may be paid off OR paid down to 10 or fewer. Shorter debts still count if they significantly affect ability to pay. Leases always count. Revolving balances paid off at or before closing drop out and need not be closed","Fannie Mae Selling Guide B3-6-05, B3-6-07","v","2026-12-25"],
 l4debtF:["FHA: closed-end debts may be left out only if they end within 10 months of closing AND together are 5% or less of gross monthly income. The borrower may not pay down a balance to reach 10 months","HUD Handbook 4000.1 II.A.4.b General Liabilities and Debts (rev. 8/12/2026)","v","2026-12-25"],
 l4debtV:["VA: debts of 10 months or more count. Shorter debts still count if the payment has a severe impact on the family's resources","38 CFR 36.4340(g)(9)","v","2026-12-25"],
 l4res:["Fannie DU reserves: 1-unit primary none; second home 2 months; 2–4 unit primary, investment, and cash-out with DTI above 45% 6 months. DU may ask for more","Fannie Mae Selling Guide B3-4.1-01","v","2026-12-25"],
 l4resM:["Second home or investment purchase with other financed homes: add 2% of their unpaid balances (1–4 financed properties), 4% (5–6) or 6% (7–10, DU only). Leaves out the subject, the primary home, and homes sold or pending sale","Fannie Mae Selling Guide B3-4.1-01","v","2026-12-25"],
 l4cnt:["Financed-property limit: primary residence none (HomeReady 2); second home or investment 10 in DU","Fannie Mae Selling Guide B2-2-03","v","2026-12-25"],
 l4resF:["FHA reserves: 3 months of PITI after closing for 3–4 units; 2 months when ADU rent is used on a one-unit home","HUD Handbook 4000.1 II.A.4.d Reserves (rev. 8/12/2026)","v","2026-12-25"],
 l4hc:["How much of stocks and retirement funds counts toward reserves","Lender / AUS policy — editable","p"],
 l4tax:["Combined marginal tax rate","Client's CPA — editable","p"]
});
(function(){const g="Income, Debt & Reserves";if(!ADV_GROUPS.includes(g)){const i=ADV_GROUPS.indexOf("Programs & Qualifying");ADV_GROUPS.splice(i>=0?i+1:ADV_GROUPS.length,0,g)}})();
const L4={
 g:"Income, Debt & Reserves",
 /* loan supported by a monthly P&I amount */
 loan(pi,rate,yrs=30){const k=ADV.pmt(1,LX.p(rate),Math.max(1,Math.round(yrs*12)));return pi>0&&k>0?pi/k:0},
 pct(a,b){return b>0?a/b*100:NaN},
 warn(t){return`<div class="adv-warn">${t}</div>`},
 ver:"Verify against the current guide/AE. Not a commitment to lend.",
 dti(x,lim){return isFinite(x)?`<b style="color:var(--${x<=lim?"good":"bad"})">${x.toFixed(1)}%</b>`:"—"}
};

/* ===== 1) Variable income ===== */
ADV.varinc=s=>{const m=Math.min(12,LX.p(s.mo)),h=Math.max(0,Math.round(LX.p(s.hist))),ytd=LX.p(s.ytd),y1=LX.p(s.y1),y2=LX.p(s.y2),base=LX.p(s.base);
 const m1=Math.max(0,Math.min(12,h-m)),m2=Math.max(0,Math.min(12,h-m-12)),r0=m>0?ytd/m:0,r1=m1>0?y1/m1:0,r2=m2>0?y2/m2:0;
 /* total of the most recent k months, spreading each year evenly over its months */
 const last=k=>{k=Math.min(k,m+m1+m2);const a=Math.min(k,m),b=Math.min(k-a,m1),c=Math.min(k-a-b,m2);return k>0?(a*r0+b*r1+c*r2)/k:0};
 const falling=m1>0&&m>0&&r0<r1-0.005,trend=falling?"falling":(r0>r1+0.005?"rising":"stable"),P=[];
 const ok=h>=24?"fit":h>=12?"check":"no";
 let f=0,fw="";if(ok==="no")fw="Under 12 months of history";else if(falling){const sm=LX.p(s.stabMo);if(s.stab&&sm>0){f=LX.p(s.stabYtd)/sm;fw=`Falling, then stabilized: year-to-date since then ÷ ${sm} months`}else fw="Falling and not confirmed stable: not usable"}else{f=m+m1>0?(m*r0+m1*r1)/(m+m1):0;fw=`${trend==="rising"?"Rising":"Stable"}: average over ${m+m1} months`}
 P.push({n:"Conventional (Fannie)",v:f,st:f>0?ok:"no",w:fw});
 const a24=last(24),a12=last(12),fh=ok==="no"?0:Math.min(a24,a12);P.push({n:"FHA",v:fh,st:fh>0?ok:"no",w:ok==="no"?"Under one year of history":a12<a24?"Last-year average is the lower one":"Two-year average is the lower one"});
 const va=h>=24?Math.min(a24,a12):0;P.push({n:"VA",v:va,st:h>=24?"fit":h>=12?"check":"no",w:h>=24?"Two years received; conservative average shown (VA sets no formula)":h>=12?"Can only offset debts of 6 to 24 months":"Under 12 months of history"});
 const room=v=>v*LX.p(s.dti)/100;P.forEach(p=>{p.tot=base+p.v;p.pow=L4.loan(room(p.v),s.rate)});return{P,r0,r1,r2,m1,m2,trend,falling,ok,a24,a12}};
ADV_T.push({id:"varinc",g:L4.g,n:"Overtime, Bonus & Commission Income",kw:"variable income overtime bonus commission tips average two years declining income trend qualify",
 d:()=>({base:7500,mo:11,ytd:16500,hist:35,y1:15600,y2:13200,stab:false,stabMo:"",stabYtd:"",dti:45,rate:lxR30()}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Income</div>${advF("base","Base pay $/mo",s.base)}${advF("hist","Months this income has been received",s.hist)}${advF("ytd","Variable income this year $",s.ytd)}${advF("mo","Months covered this year",s.mo)}${advF("y1","Last year's total $",s.y1)}${advF("y2","Year before $",s.y2)}
 <div class="adv-sec">If it is falling</div>${advF("stab","Lender confirmed it has stabilized",s.stab,{chk:1})}${advF("stabMo","Months since it stabilized",s.stabMo)}${advF("stabYtd","Earned since it stabilized $",s.stabYtd)}
 <div class="adv-sec">Buying power</div>${advF("dti","DTI limit %",s.dti)}${advF("rate","Rate % (illustrative)",s.rate)}</div>`,
 o:s=>{const R=ADV.varinc(s),b=R.P.reduce((a,p)=>p.v>a.v?p:a,R.P[0]);
  return`<div class="adv-kpis">${advK(LX.m(b.v),"most usable per month · "+esc(b.n),"navy")}${advK(esc(R.trend),"trend, this year vs last",R.falling?"bad":"good")}${advK(LX.m(b.pow),"added loan amount at "+LX.p(s.dti)+"% DTI")}${advK(LX.m(R.r0),"earning per month right now")}</div>
  ${R.falling?`<div class="adv-alert"><b>This income is falling.</b> Fannie will not allow it until the lender confirms the lower level has stabilized. Get a letter from the employer explaining the change.</div>`:""}
  ${axHBars([{l:"This year / mo",v:R.r0},{l:"Last year / mo",v:R.r1},{l:"Year before / mo",v:R.r2}].filter(x=>x.v>0))}
  ${advTable(["Program","Usable / mo","Status","Why","With base pay","Adds to loan"],R.P.map(p=>[esc(p.n),LX.m(p.v),L3.st(p.st),esc(p.w),LX.m(p.tot),LX.m(p.pow)]))}
  <p class="sm"><b>Ask for:</b> latest paystub with year-to-date, two years of W-2s, and a verification of employment that breaks out overtime, bonus and commission. For an annual bonus, enter one twelfth per month covered.</p>
  ${L4.warn("Each year's total is spread evenly over its months. If a documented one-time event outside the borrower's control stopped the income, Fannie may let the lender leave that period out. "+L4.ver)}<p class="sm">${LX.ill}</p>${l3Src(["l4var","l4varF","l4varV"])}`},
 b:()=>L3.after("varinc"),txt:s=>{const R=ADV.varinc(s);return"Variable income (estimate):\n"+R.P.map(p=>`${p.n}: ${LX.m(p.v)}/mo — ${p.w}`).join("\n")+"\nThe underwriter makes the final calculation."}});

/* ===== 2) Non-taxable gross-up ===== */
ADV.grossup=s=>{const tx=LX.p(s.taxable),dis=LX.p(s.dis),bah=LX.p(s.bah),oth=LX.p(s.oth),ss=LX.p(s.ss),sp=Math.min(100,LX.p(s.ssPct,15))/100,tr=LX.p(s.tax),nt=dis+bah+oth+ss*sp,act=tx+dis+bah+oth+ss,h=LX.p(s.piti),d=LX.p(s.debts);
 const row=(n,p,w,lim)=>{const has=p!=null,add=has?nt*p/100:0,q=act+add,x=L4.pct(h+d,q);return{n,p,add,q,x,w,lim,has,pow:L4.loan(add*lim/100,s.rate)}};const b=v=>v===""||v==null?null:LX.p(v);
 return{nt,act,x0:L4.pct(h+d,act),P:[row("Conventional (Fannie)",Math.max(25,tr),tr>25?"actual tax rate is above 25%":"flat 25%",LX.p(s.dC,50)),row("FHA",Math.max(15,tr),tr>15?"prior-year tax rate":"15% floor",LX.p(s.dF,50)),row("VA",b(s.vaP),"VA handbook: 125% of the income; DTI only",LX.p(s.dV,41)),row("USDA",b(s.usP),"set from the handbook",LX.p(s.dU,41))]}};
ADV_T.push({id:"grossup",g:L4.g,n:"Non-Taxable Income Gross-Up",kw:"gross up grossup non taxable income va disability compensation bah bas social security child support dti veterans",
 d:()=>({taxable:5200,dis:2400,bah:0,ss:0,ssPct:15,oth:0,tax:12,vaP:25,usP:"",piti:3600,debts:450,rate:lxR30(),dC:50,dF:50,dV:41,dU:41}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Monthly income</div>${advF("taxable","Taxable income $",s.taxable)}${advF("dis","VA disability $",s.dis)}${advF("bah","BAH, BAS and other allowances $",s.bah)}${advF("ss","Social Security $",s.ss)}${advF("ssPct","Non-taxable share of Social Security %",s.ssPct)}${advF("oth","Other verified non-taxable $",s.oth)}
 <div class="adv-sec">Gross-up</div>${advF("tax","Prior-year tax rate %, federal + state",s.tax)}${advF("vaP","VA %",s.vaP)}${lxPH("usP","USDA %",s.usP)}
 <div class="adv-sec">Payment</div>${advF("piti","New house payment $",s.piti)}${advF("debts","Other debts $",s.debts)}${advF("rate","Rate % (illustrative)",s.rate)}
 <div class="adv-sec">DTI limits used</div>${advF("dC","Conventional %",s.dC)}${advF("dF","FHA %",s.dF)}${advF("dV","VA guideline %",s.dV)}${advF("dU","USDA %",s.dU)}</div>`,
 o:s=>{const R=ADV.grossup(s),c=R.P[0];
  return`<div class="adv-kpis">${advK(LX.pc(R.x0,1),"DTI on actual income")}${advK(LX.pc(c.x,1),"DTI after the Fannie gross-up","navy")}${advK(LX.m(c.add),"added qualifying income / mo","good")}${advK(LX.m(c.pow),"added loan amount, conventional")}</div>
  ${axHBars([{l:"Actual income",v:R.act},...R.P.filter(p=>p.has).map(p=>({l:p.n,v:p.q,note:"+"+p.p+"%"}))])}
  ${advTable(["Program","Gross-up","Added / mo","Qualifying income","DTI","Added loan","Basis"],R.P.map(p=>p.has?[esc(p.n),p.p+"%",LX.m(p.add),LX.m(p.q),L4.dti(p.x,p.lim),LX.m(p.pow),esc(p.w)]:[esc(p.n),"⚑ set it","—","—","—","—",esc(p.w)]))}
  <div class="adv-alert"><b>VA residual income uses actual income, never the grossed-up figure.</b> Check it in VA Residual Income before you promise a price.</div>
  ${L4.warn("The income must be verified as tax-free and likely to continue. Get the award letter, and the prior-year return for FHA. FHA allows the greater of 15% or the tax rate, so a client in a low bracket gets 15%. "+L4.ver)}<p class="sm">${LX.ill}</p>${L3.go([["vares","VA Residual Income"],["maxprice","Max price by program"]])}${l3Src(["l4gu","l4guSS","l4guF","l4guV","l4guU"])}`},
 b:()=>L3.after("grossup"),txt:s=>{const R=ADV.grossup(s);return`Non-taxable income ${LX.m(R.nt)}/mo. DTI on actual income ${LX.pc(R.x0,1)}.\n`+R.P.filter(p=>p.has).map(p=>`${p.n}: +${p.p}% → DTI ${LX.pc(p.x,1)}`).join("\n")+"\nEstimate only. VA residual uses actual income."}});

/* ===== 3) Write-offs vs buying power ===== */
ADV.writeoff=s=>{const D=LX.p(s.ded),ab=Math.min(D,LX.p(s.addback)),t=Math.min(100,LX.p(s.tax))/100,yrs=Math.max(1,Math.min(2,Math.round(LX.p(s.yrs,1)||1))),k=LX.p(s.dti)/100;
 const at=d=>{const a=Math.min(d,ab*(D>0?d/D:0)),inc=(d-a)/12*yrs/2;return{d,tax:d*t*yrs,inc,loan:L4.loan(inc*k,s.rate)}};
 const net=LX.p(s.net),F=at(D),q0=net/12,room=q=>Math.max(0,q*k-LX.p(s.debts)-LX.p(s.ti));return{F,yrs,pts:[0,.25,.5,.75,1].map(x=>at(D*x)),q1:q0,q2:q0-F.inc,L1:L4.loan(room(q0),s.rate),L2:L4.loan(room(q0-F.inc),s.rate)}};
ADV_T.push({id:"writeoff",g:L4.g,n:"Tax Write-Offs vs Buying Power",kw:"self employed write offs deductions buying power tax savings schedule c depreciation section 179 qualifying income planning cpa",
 d:()=>({net:120000,ded:30000,addback:10000,yrs:1,tax:"",dti:45,debts:500,ti:900,rate:lxR30()}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Business</div>${advF("net","Yearly income before the new write-offs $",s.net)}${advF("ded","New legitimate write-offs $/yr",s.ded)}${advF("addback","Part that is depreciation or another add-back $",s.addback)}${advF("yrs","Tax years affected",s.yrs,{sel:[[1,"One of the two years"],[2,"Both years"]]})}${lxPH("tax","Combined tax rate % (from the CPA)",s.tax)}
 <div class="adv-sec">Loan</div>${advF("dti","DTI limit %",s.dti)}${advF("debts","Other debts $/mo",s.debts)}${advF("ti","Taxes, insurance, HOA $/mo",s.ti)}${advF("rate","Rate % (illustrative)",s.rate)}</div>`,
 o:s=>{const R=ADV.writeoff(s),noT=s.tax===""||s.tax==null;const loss=R.L1-R.L2;
  return`<div class="adv-kpis">${advK(noT?"⚑ set rate":LX.m(R.F.tax),"tax saved over "+R.yrs+" year"+(R.yrs>1?"s":""),"good")}${advK(LX.m(loss),"loan amount given up","bad")}${advK(LX.m(R.F.inc),"less qualifying income / mo")}${advK(LX.m(R.L2),"loan supported after write-offs","navy")}</div>
  ${axHBars([{l:"Loan before",v:R.L1,c:AX.C[0]},{l:"Loan after",v:R.L2,c:AX.C[2]}])}
  ${advTable(["Write-offs taken","Tax saved","Qualifying income lost / mo","Loan lost"],R.pts.map(p=>[LX.m(p.d),noT?"⚑":LX.m(p.tax),LX.m(p.inc),LX.m(p.loan)]))}
  ${L4.warn("<b>Tax returns must be accurate.</b> This is for planning timing with a CPA before year-end: when to buy equipment, or whether to close before the next return is filed. It is never a reason to leave out income or to change a true return to qualify. Lenders average two years, and depreciation is normally added back. A bank-statement loan may also fit. "+L4.ver)}
  <p class="sm">${LX.ill} Tax items: consult a CPA.</p>${L3.go([["seinc","Self-employed income"],["#nonqm","Bank-statement and non-QM options"]])}${l3Src(["schC","l4tax"])}`},
 b:()=>L3.after("writeoff"),txt:s=>{const R=ADV.writeoff(s);return`New write-offs of ${LX.m(LX.p(s.ded))} would lower qualifying income about ${LX.m(R.F.inc)}/mo and the loan about ${LX.m(R.L1-R.L2)}. Returns must be accurate; review timing with a CPA.`}});

/* ===== 4) Departing residence ===== */
ADV.depart=s=>{const rent=LX.p(s.rent),lease=s.lease?LX.p(s.leaseAmt):0,p=LX.p(s.piti),v=LX.p(s.value),b=LX.p(s.bal),mi=LX.p(s.miles),inc=LX.p(s.inc),d=LX.p(s.debts),n=LX.p(s.newPiti),eq=v>0?(v-b)/v*100:NaN;
 const out=(name,st,offset,w)=>{const short=Math.max(0,p-offset);return{n:name,st,offset:Math.min(p,offset),short,x:L4.pct(n+d+short,inc),w}};
 const P=[];const noCur=!s.pay;P.push(out("Conventional (Fannie)",noCur?"no":rent>0?"fit":"no",noCur?0:rent*.75,noCur?"A current housing payment must be documented":"75% of market rent; a lease is not accepted"));
 const why=[];if(!(mi>100))why.push("move is not over 100 miles");if(!(eq>=25))why.push("equity under 25%");if(!s.lease)why.push("no one-year lease");if(!s.dep)why.push("no deposit or first month's rent");
 /* FHA: positive net rent is income; shown separately so the offset stays comparable */
 const fr=Math.min(rent||0,lease||0)*.75;P.push(out("FHA",why.length?"no":"fit",why.length?0:fr,why.length?why.join("; "):"75% of the lower of market rent or lease"));
 if(!why.length&&fr>p){const f=P[1];f.x=L4.pct(n+d,inc+fr-p);f.w+="; the surplus counts as income"}
 const vr=(lease||rent)*Math.min(100,LX.p(s.vaF,100))/100;P.push(out("VA",vr>0?"check":"no",vr,"Offsets that home's payment if it will rent easily"));
 return{P,eq,xAll:L4.pct(n+d+p,inc),xSold:L4.pct(n+d,inc),need:p/.75}};
ADV_T.push({id:"depart",g:L4.g,n:"Rent Out the Home You're Leaving",kw:"departing residence departure home convert primary to rental keep house pcs rental income offset 100 miles 25 percent equity pending sale two payments",
 d:()=>({rent:3400,lease:false,leaseAmt:3400,dep:false,piti:2700,value:650000,bal:430000,miles:40,pay:true,newPiti:4300,debts:500,inc:14500,vaF:100,lim:50}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Home being left</div>${advF("rent","Market rent $/mo",s.rent)}${advF("piti","Full payment (PITIA) $",s.piti)}${advF("value","Value $",s.value)}${advF("bal","Loan balance $",s.bal)}${advF("miles","Miles to the new area",s.miles)}
 <div class="adv-sec">Paperwork</div>${advF("pay","Current housing payment documented",s.pay,{chk:1})}${advF("lease","One-year lease signed",s.lease,{chk:1})}${advF("leaseAmt","Lease rent $/mo",s.leaseAmt)}${advF("dep","Deposit or first month's rent received",s.dep,{chk:1})}${lxPH("vaF","VA lender counts % of rent",s.vaF)}
 <div class="adv-sec">New purchase</div>${advF("newPiti","New house payment $",s.newPiti)}${advF("debts","Other debts $",s.debts)}${advF("inc","Gross income $/mo",s.inc)}${advF("lim","DTI limit %",s.lim)}</div>`,
 o:s=>{const R=ADV.depart(s),L=LX.p(s.lim,50),f=R.P[0];
  return`<div class="adv-kpis">${advK(LX.pc(R.xAll,1),"DTI counting both payments",R.xAll>L?"bad":"")}${advK(LX.pc(f.x,1),"DTI with Fannie rent offset","navy")}${advK(LX.pc(R.xSold,1),"DTI if the old home is sold","good")}${advK(LX.m(R.need),"market rent that fully covers it")}</div>
  ${axHBars([{l:"Both payments",v:R.xAll||0},...R.P.map(p=>({l:p.n,v:p.x||0})),{l:"Old home sold",v:R.xSold||0}],{fmt:v=>v.toFixed(1)+"%"})}
  ${advTable(["Program","Status","Payment offset","Still counts as debt","DTI","Why"],R.P.map(p=>[esc(p.n),L3.st(p.st),LX.m(p.offset),LX.m(p.short),L4.dti(p.x,L),esc(p.w)]))}
  <div class="adv-alert"><b>Do not rely on a lease:</b> Fannie's guide, as updated September 2, 2026, does not permit one for a departing home. Use an appraisal with market rents, Form 1007, or three comparable rentals from a market tool.</div>
  <p class="sm"><b>Selling instead?</b> With a signed contract and proof that financing contingencies are cleared, Fannie leaves the old payment out even if the sale closes later. <b>Equity:</b> ${LX.pc(R.eq,1)}.</p>
  ${L4.warn("Fannie's rule is reported as required for applications dated December 1, 2026 or later. Freddie Mac still wants a current signed lease, backed by an appraisal or proof of the deposit and first month's rent (Guide 5306.1). Other lender rules may differ. A VA borrower also needs enough entitlement for a second loan. "+L4.ver)}${L3.go([["vaent","VA entitlement"],["bridge","Buy before you sell"],["reslab","Reserves"]])}${l3Src(["l4dep","l4depS","l4depF","l4depV","l4depVx"])}`},
 b:()=>L3.after("depart"),txt:s=>{const R=ADV.depart(s);return`Keeping the current home as a rental: DTI ${LX.pc(R.xAll,1)} with both payments.\n`+R.P.map(p=>`${p.n}: ${p.st==="no"?"rent not usable ("+p.w+")":"DTI "+LX.pc(p.x,1)}`).join("\n")+"\nEstimate only."}});

/* ===== 5) Which debt to pay off ===== */
ADV.dtifix=s=>{const inc=LX.p(s.inc),h=LX.p(s.piti),cash=LX.p(s.cash),lim=LX.p(s.lim),prog=s.prog||"conv",rate=LX.p(s.rate);const D=[];
 for(let i=1;i<=6;i++){const b=LX.p(s["b"+i]),t=s["t"+i]||"inst";let p=LX.p(s["p"+i]);if(t==="rev"&&!p&&b)p=b*.05;if(!(p>0))continue;D.push({i,n:String(s["n"+i]||"Debt "+i),b,p,t,mo:t==="inst"?Math.ceil(b/p-1e-9):Infinity})}
 /* what counts today */
 const short=D.filter(d=>d.t==="inst"&&d.mo<=10),shortSum=short.reduce((a,d)=>a+d.p,0);
 D.forEach(d=>{d.cnt=!(d.t==="inst"&&(prog==="conv"?d.mo<=10:prog==="va"?d.mo<10:(d.mo<=10&&shortSum<=inc*.05+1e-9)));d.opt=[{k:"keep",c:0,f:0}];if(d.cnt&&d.t!=="lease"){d.opt.push({k:"off",c:d.b,f:d.p});if(prog==="conv"&&d.t==="inst"&&d.b>10*d.p)d.opt.push({k:"down",c:d.b-10*d.p,f:d.p})}});
 const cur=D.filter(d=>d.cnt).reduce((a,d)=>a+d.p,0),x0=L4.pct(h+cur,inc);
 /* every combination (≤ 3^6): cheapest that reaches the limit; and the most payment removed with the cash on hand */
 let best=null,most={c:0,f:0,ch:D.map(()=>0)};const rec=(k,c,f,ch)=>{if(k===D.length){const x=L4.pct(h+cur-f,inc);if(x<=lim+1e-9&&(!best||c<best.c-1e-9||(Math.abs(c-best.c)<1e-9&&f>best.f)))best={c,f,ch,x};if(c<=cash+1e-9&&(f>most.f+1e-9||(Math.abs(f-most.f)<1e-9&&c<most.c)))most={c,f,ch,x};return}D[k].opt.forEach((o,j)=>rec(k+1,c+o.c,f+o.f,[...ch,j]))};if(inc>0)rec(0,0,0,[]);most.x=L4.pct(h+cur-most.f,inc);
 const plan=r=>r?D.map((d,k)=>({d,o:d.opt[r.ch[k]]})).filter(z=>z.o&&z.o.k!=="keep"):[];
 const rank=D.filter(d=>d.cnt&&d.t!=="lease").flatMap(d=>d.opt.slice(1).map(o=>({n:d.n,k:o.k,c:o.c,f:o.f,e:o.c>0?o.f/o.c*1000:0,pow:L4.loan(o.f,rate)}))).sort((a,b)=>b.e-a.e);
 return{D,cur,x0,best,most,bestP:plan(best),mostP:plan(most),rank,powMost:L4.loan(most.f,rate),ok:x0<=lim}};
const L4_ACT={off:"Pay off",down:"Pay down to 10 payments"};
ADV_T.push({id:"dtifix",g:L4.g,n:"Which Debt to Pay Off",kw:"pay off debt to qualify dti optimizer car loan credit card ten payments remaining 10 months paydown lower debt to income",
 d:()=>({prog:"conv",inc:9500,piti:3700,lim:45,cash:15000,rate:lxR30(),n1:"Car loan",t1:"inst",b1:9800,p1:520,n2:"Credit card",t2:"rev",b2:6400,p2:190,n3:"Personal loan",t3:"inst",b3:3900,p3:310,n4:"Truck lease",t4:"lease",b4:0,p4:0,n5:"Student loan",t5:"inst",b5:21000,p5:215,n6:"",t6:"inst",b6:0,p6:0}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Goal</div>${advF("prog","Program",s.prog,{sel:[["conv","Conventional (Fannie)"],["fha","FHA"],["va","VA"]]})}${advF("inc","Gross income $/mo",s.inc)}${advF("piti","New house payment $",s.piti)}${advF("lim","DTI needed %",s.lim)}${advF("cash","Cash available for debts $",s.cash)}${advF("rate","Rate % (illustrative)",s.rate)}
 ${[1,2,3,4,5,6].map(i=>`<div class="adv-sec">Debt ${i}</div>${advF("n"+i,"Name",s["n"+i],{t:"text"})}${advF("t"+i,"Type",s["t"+i],{sel:[["inst","Installment"],["rev","Credit card / revolving"],["lease","Lease"]]})}${advF("b"+i,"Balance $",s["b"+i])}${advF("p"+i,"Payment $/mo",s["p"+i])}`).join("")}</div>`,
 o:s=>{const R=ADV.dtifix(s),L=LX.p(s.lim),li=P=>P.map(z=>`<li><b>${esc(L4_ACT[z.o.k])}: ${esc(z.d.n)}</b> — ${LX.m(z.o.c)} removes ${LX.m(z.o.f)}/mo</li>`).join("");
  const head=R.ok?`<div class="adv-note"><b>Already at or under ${L}%.</b> No payoff is needed to qualify; keep the cash for reserves.</div>`:R.best?`<div class="card" style="border-left:4px solid var(--good)"><b>Least cash to reach ${L}%: ${LX.m(R.best.c)}</b>${R.best.c>LX.p(s.cash)?` <span class="ax-pill no">more than the ${LX.m(LX.p(s.cash))} available</span>`:""}<ul>${li(R.bestP)}</ul><p class="sm">DTI goes from ${LX.pc(R.x0,1)} to <b>${LX.pc(R.best.x,1)}</b>.</p></div>`:`<div class="adv-alert"><b>Paying off debts alone will not reach ${L}%.</b> Look at price, a co-borrower, or another program.</div>`;
  return`<div class="adv-kpis">${advK(LX.pc(R.x0,1),"DTI today",R.ok?"good":"bad")}${advK(R.best?LX.m(R.best.c):"—","least cash to reach "+L+"%","navy")}${advK(LX.m(R.most.f),"most payment your cash can remove")}${advK(LX.m(R.powMost),"added loan amount from that")}</div>${head}
  ${R.rank.length?`<h4>Payment removed per $1,000 spent</h4>${axHBars(R.rank.map(r=>({l:r.n+(r.k==="down"?" (pay down)":""),v:r.e})),{fmt:v=>"$"+v.toFixed(0)})}${advTable(["Move","Cash","Payment removed","Per $1,000","Added loan"],R.rank.map(r=>[esc(L4_ACT[r.k]+": "+r.n),LX.m(r.c),LX.m(r.f),"$"+r.e.toFixed(0),LX.m(r.pow)]))}`:""}
  ${advTable(["Debt","Payments left (est.)","Counts now?"],R.D.map(d=>[esc(d.n),isFinite(d.mo)?String(d.mo):d.t==="lease"?"lease":"revolving",d.cnt?"yes":"no — short term"]))}
  ${s.prog==="fha"?`<div class="adv-alert"><b>FHA:</b> a loan cannot be paid down to reach 10 months. It must be paid off, or already end within 10 months with all such debts at 5% of income or less.</div>`:""}
  ${L4.warn("Payments left = balance ÷ payment, so use the servicer's count. A short debt can still count if it strains the budget. Source the payoff money and do not pay anything until underwriting agrees. Paying a card to zero may also move the credit score. "+L4.ver)}<p class="sm">${LX.ill}</p>${L3.go([["#credit","Credit Simulator"],["studrules","Student-loan rules"],["dpopt","Or use the cash as down payment"]])}${l3Src(["l4debt","l4debtF","l4debtV"])}`},
 b:()=>L3.after("dtifix"),txt:s=>{const R=ADV.dtifix(s);return`DTI today ${LX.pc(R.x0,1)}. `+(R.ok?"No payoff needed.":R.best?`Least cash to reach ${LX.p(s.lim)}%: ${LX.m(R.best.c)} — `+R.bestP.map(z=>L4_ACT[z.o.k]+" "+z.d.n).join("; ")+".":"Payoffs alone will not reach the target.")+" Do not pay anything until underwriting confirms."}});

/* ===== 6) Reserves & financed properties ===== */
ADV.reslab=s=>{const o=s.occ||"pri",p=LX.p(s.piti),n=Math.max(1,Math.round(LX.p(s.count,1)||1)),u=LX.p(s.upb),inv=o==="sec"||o==="inv";
 const base=o==="sec"?2:o==="inv"||o==="pri24"?6:0,co=s.co&&LX.p(s.dti)>45?6:0,mo=Math.max(base,co),pct=x=>x<=4?2:x<=6?4:6;
 const extra=inv?u*pct(n)/100:0,need=mo*p+extra,have=Math.max(0,LX.p(s.cash)-LX.p(s.close))+LX.p(s.stk)*Math.min(100,LX.p(s.hs))/100+LX.p(s.ret)*Math.min(100,LX.p(s.hr))/100;
 const fha=o==="pri24"&&LX.p(s.units)>=3?3:s.adu&&o==="pri"?2:0;
 return{mo,base,co,pct:inv?pct(n):0,extra,need,have,gap:have-need,n,over:inv&&n>10,mos:p>0?have/p:NaN,fha,fhaNeed:fha*p,ladder:Array.from({length:10},(_,i)=>({n:i+1,v:mo*p+(inv?u*pct(i+1)/100:0)}))}};
ADV_T.push({id:"reslab",g:L4.g,n:"Reserves & Number of Financed Homes",kw:"reserves months pitia financed properties limit ten investor second home 2 percent 4 percent 6 percent unpaid principal balance",
 d:()=>({occ:"inv",units:2,adu:false,co:false,dti:42,piti:3100,count:4,upb:900000,cash:140000,close:95000,stk:60000,hs:100,ret:180000,hr:""}),
 f:s=>`<div class="adv-form"><div class="adv-sec">This loan</div>${advF("occ","Occupancy",s.occ,{sel:[["pri","Primary, one unit"],["pri24","Primary, 2–4 units"],["sec","Second home"],["inv","Investment"]]})}${advF("units","Units (if 2–4)",s.units)}${advF("piti","Full payment (PITIA) $",s.piti)}${advF("co","Cash-out refinance",s.co,{chk:1})}${advF("dti","DTI %",s.dti)}${advF("adu","FHA using ADU rent",s.adu,{chk:1})}
 <div class="adv-sec">Other financed homes</div>${advF("count","Financed homes, counting this one and the primary",s.count)}${advF("upb","Balances on the others $ (not this one or the primary)",s.upb)}
 <div class="adv-sec">Money</div>${advF("cash","Cash and savings $",s.cash)}${advF("close","Needed to close $",s.close)}${advF("stk","Stocks and funds $",s.stk)}${lxPH("hs","Count % of stocks",s.hs)}${advF("ret","Vested retirement $",s.ret)}${lxPH("hr","Count % of retirement",s.hr)}</div>`,
 o:s=>{const R=ADV.reslab(s);
  return`<div class="adv-kpis">${advK(LX.m(R.need),"reserves required (Fannie DU)","navy")}${advK(LX.m(R.have),"reserves after closing")}${advK(LX.m(Math.abs(R.gap)),R.gap>=0?"to spare":"short",R.gap>=0?"good":"bad")}${advK(isFinite(R.mos)?R.mos.toFixed(1):"—","months of payments covered")}</div>
  ${R.over?`<div class="adv-alert"><b>${R.n} financed homes is over Fannie's limit of 10</b> for a second home or investment. Look at DSCR or portfolio loans.</div>`:""}
  ${advTable(["Piece","How","Amount"],[["This loan",R.mo+" months × "+LX.m(LX.p(s.piti)),LX.m(R.mo*LX.p(s.piti))],["Other financed homes",R.pct?R.pct+"% × "+LX.m(LX.p(s.upb)):"does not apply to a primary residence",LX.m(R.extra)],["<b>Total</b>","","<b>"+LX.m(R.need)+"</b>"]])}
  ${R.pct?`<h4>Same balances, by number of financed homes</h4>${axHBars(R.ladder.map(x=>({l:x.n+(x.n===R.n?" (now)":""),v:x.v,c:x.n===R.n?AX.C[1]:AX.C[0]})))}`:""}
  ${R.fha?`<p class="sm"><b>FHA instead:</b> ${R.fha} months of PITI after closing = ${LX.m(R.fhaNeed)}.</p>`:""}
  <p class="sm"><b>Counting homes:</b> count properties, not loans. A fourplex is one. Jointly owned homes count once. The primary counts if it is financed.</p>
  ${L4.warn("DU can ask for more, and lenders often add their own overlay. Cash from this cash-out, gifts of equity, unsecured loans and seller credits do not count. "+L4.ver)}${L3.go([["dscrq","DSCR qualifier"],["portfolio","Portfolio leverage"],["liquidity","Reserves runway"]])}${l3Src(["l4res","l4resM","l4cnt","l4resF","l4hc"])}`},
 b:()=>L3.after("reslab"),txt:s=>{const R=ADV.reslab(s);return`Reserves required (Fannie DU): ${LX.m(R.need)}. Available after closing: ${LX.m(R.have)} (${R.gap>=0?"spare":"short"} ${LX.m(Math.abs(R.gap))}). Estimate only.`}});
