/* app115: Loan Advisor — planning comparisons (part 3, uses L3 from app112):
   · Down-Payment Savings Timeline — months to reach each program's cash target (down + costs + reserves − gift) while the home price moves,
     with the effect of saving more.
   · Second Home vs Investment Property — same house financed both ways: down payment, LLPAs (⚑), MI, PITIA, rent offset, cash invested,
     APR estimate, cumulative net cost and equity over the hold; occupancy and gift rules.
   Verify against the current guide/AE. Rates illustrative, not a quote. Tax items: consult a CPA. No network fetches. */

/* ======================= 12) Down-Payment Savings Timeline ======================= */
ADV.dpsave=s=>{const price=LX.p(s.price),g=LX.n(s.growth)/100,y=LX.n(s.yield)/100,saved=LX.p(s.saved),mon=LX.p(s.monthly),cc=LX.p(s.cc),res=LX.p(s.res),gift=LX.p(s.gift),boost=Math.max(0,LX.p(s.boost,25))/100;
 const T=[["VA / USDA — $0 down",0,"vaCOE"],["FHA — 3.5%",3.5,"fhaDown"],["Conventional — "+(s.convMin===""||s.convMin==null?"⚑":LX.p(s.convMin))+"%",s.convMin===""||s.convMin==null?NaN:LX.p(s.convMin),"convDown"],["10% down",10,""],["20% — no MI",20,""]].filter(t=>isFinite(t[1]));
 const need=(dp,m)=>Math.max(0,price*Math.pow(1+g,m/12)*(dp+cc)/100+res-gift);
 const months=(dp,mo)=>{let b=saved;for(let m=0;m<=600;m++){if(b>=need(dp,m)-1e-6)return m;b=b*(1+y/12)+mo}return Infinity};
 const R=T.map(([n,dp,src])=>({n,dp,src,now:need(dp,0),m:months(dp,mon),mB:months(dp,mon*(1+boost))}));
 const H=Math.min(240,Math.max(12,...R.map(r=>isFinite(r.m)?r.m:0))+6);const bal=[];let b=saved;for(let m=0;m<=H;m++){bal.push(b);b=b*(1+y/12)+mon}
 return{R,H,bal,targets:R.map(r=>Array.from({length:H+1},(_,m)=>need(r.dp,m)))}};
ADV_T.push({id:"dpsave",g:"Purchase",n:"Down-Payment Savings Timeline",kw:"down payment savings plan timeline how long to save first time buyer save for a house goal months",
 d:()=>({price:550000,growth:3,saved:12000,monthly:1500,yield:4,cc:3,res:6000,gift:0,convMin:"",boost:25}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Target home</div>${advF("price","Target price today $",s.price)}${advF("growth","Home price change %/yr (assumption)",s.growth)}${lxPH("cc","Closing costs + prepaids % of price",s.cc)}${advF("res","Reserves to keep $",s.res)}${lxPH("convMin","Conventional minimum down %",s.convMin)}
 <div class="adv-sec">Savings</div>${advF("saved","Saved today $",s.saved)}${advF("monthly","Monthly saving $",s.monthly)}${advF("yield","Savings yield %/yr",s.yield)}${advF("gift","Expected gift $",s.gift)}${axR("boost","What if I save more (+%)",s.boost,0,100,5)}</div>`,
 o:s=>{const R=ADV.dpsave(s);const fm=m=>isFinite(m)?(m===0?"ready now":L3.yrs(m)):"over 50 yrs";const lbl=Array.from({length:R.H+1},(_,m)=>m%12===0?"yr "+m/12:"m"+m);
  return`<div class="adv-kpis">${R.R.slice(0,3).map((r,i)=>advK(fm(r.m),esc(r.n),i===0?"navy":"")).join("")}</div>
  ${axChart({labels:lbl,series:[{name:"Savings",vals:R.bal,color:"var(--good)",w:3.2,area:true},...R.R.map((r,i)=>({name:r.n+" target",vals:R.targets[i],color:AX.C[i%4],dash:true,w:1.8}))],aria:"Savings vs cash needed by program"})}
  ${advTable(["Program","Cash needed today","Months to goal","Saving "+LX.p(s.boost,25)+"% more"],R.R.map(r=>[esc(r.n),LX.m(r.now),fm(r.m),fm(r.mB)]))}
  <div class="adv-warn">Targets = down payment + closing costs (⚑ estimate) + reserves − gift, on a price that moves with your assumption. VA needs eligibility; USDA needs an eligible rural address and income under the limit. Seller credits and assistance programs (see Assistance & Grants) can shorten the wait. Not a guarantee of approval.</div>
  ${l3Src(["fhaDown","convDown","vaCOE","usda151","fmGift"])}`},
 b:()=>L3.after("dpsave"),txt:s=>{const R=ADV.dpsave(s);return"Down-payment timeline:\n"+R.R.map(r=>`${r.n}: ${LX.m(r.now)} today → ${isFinite(r.m)?r.m+" months":"over 50 yrs"}`).join("\n")+"\nEstimates only."}});

/* ======================= 13) Second Home vs Investment Property ======================= */
ADV.occcost=s=>{const price=LX.p(s.price),Y=Math.max(1,Math.min(30,Math.round(LX.p(s.hold,7)||7))),a=LX.n(s.appr)/100,tax=price*LX.p(s.taxPct)/100/12,ins=LX.p(s.ins)/12,hoa=LX.p(s.hoa),cc=LX.p(s.cc);
 const opt=(k,n,dp,rate,llpa,mi,rent,vac)=>{const down=price*Math.min(100,dp)/100,loan=price-down,pts=loan*llpa/100,pi=ADV.pmt(loan,rate,360),miM=dp<20?loan*mi/1200:0,pitia=pi+miM+tax+ins+hoa,netRent=rent*(1-vac/100),net=pitia-netRent,R=ADV.sched(loan,rate,360);
  const cum=[];let c=down+pts+cc;for(let yy=1;yy<=Y;yy++){c+=net*12;cum.push(c)}const bal=ADV.balAt(loan,R,Y*12),val=price*Math.pow(1+a,Y);
  return{k,n,dp,rate,down,loan,pts,pi,miM,pitia,rent,netRent,net,cash:down+pts+cc,cum,equity:val-bal,apr:LX.apr(loan,rate,360,pts),qualRent:rent*0.75}};
 const S=opt("sec","Second home",LX.p(s.dp2),LX.p(s.rate2),LX.p(s.llpa2),LX.p(s.mi2),s.rent2?LX.p(s.rent2):0,LX.p(s.vac));
 const I=opt("inv","Investment property",LX.p(s.dpI),LX.p(s.rateI),LX.p(s.llpaI),0,LX.p(s.rentI),LX.p(s.vac));
 return{S,I,Y,best:S.cum[Y-1]<=I.cum[Y-1]?0:1}};
ADV_T.push({id:"occcost",g:"Programs & Qualifying",n:"Second Home vs Investment Property",kw:"second home vs investment property cost comparison vacation home rental property down payment llpa rate difference occupancy rent",
 d:()=>({price:700000,dp2:10,dpI:20,rate2:lxR30(),rateI:"",llpa2:"",llpaI:"",mi2:"",taxPct:1.1,ins:2400,hoa:0,cc:12000,rent2:0,rentI:3600,vac:10,appr:3,hold:7}),
 f:s=>`<div class="adv-form"><div class="adv-sec">Property</div>${advF("price","Price $",s.price)}${advF("taxPct","Property tax %/yr",s.taxPct)}${advF("ins","Insurance $/yr",s.ins)}${advF("hoa","HOA $/mo",s.hoa)}${advF("cc","Closing costs $",s.cc)}${advF("appr","Appreciation %/yr (assumption)",s.appr)}${axR("hold","Hold (yrs)",s.hold,1,30,1)}
 <div class="adv-sec">Second home</div>${lxPH("dp2","Down % (matrix minimum)",s.dp2)}${advF("rate2","Rate % (illustrative)",s.rate2)}${lxPH("llpa2","Second-home LLPA % of loan",s.llpa2)}${lxPH("mi2","MI annual % (if < 20% down)",s.mi2)}${advF("rent2","Occasional rent $/mo (not for qualifying)",s.rent2)}
 <div class="adv-sec">Investment</div>${lxPH("dpI","Down % (matrix minimum)",s.dpI)}${lxPH("rateI","Rate % (illustrative)",s.rateI)}${lxPH("llpaI","Investment LLPA % of loan",s.llpaI)}${advF("rentI","Market rent $/mo",s.rentI)}${advF("vac","Vacancy + management %",s.vac)}</div>`,
 o:s=>{const R=ADV.occcost(s);const col=o=>({h:o.n,rows:[["Down payment",LX.m(o.down)+" ("+o.dp+"%)"],["Loan",LX.m(o.loan)],["Rate / APR (est.)",(o.rate?LX.pc(o.rate,3):"⚑")+" / "+LX.pc(o.apr,3)],["LLPA as points",o.pts?LX.m(o.pts):"⚑ —"],["P&I + MI",LX.m(o.pi+o.miM)],["PITIA",LX.m(o.pitia)],["Rent after vacancy",LX.m(o.netRent)],["Net monthly cost",LX.m(o.net)],["Cash in at closing",LX.m(o.cash)],["Equity after "+R.Y+" yrs",LX.m(o.equity)],["Rent usable to qualify",o.k==="inv"?LX.m(o.qualRent)+" (75%)":"none"]]});
  return`<div class="adv-kpis">${advK(LX.m(R.S.net),"second home net / mo","navy")}${advK(LX.m(R.I.net),"investment net / mo")}${advK(LX.m(R.I.cash-R.S.cash),"extra cash to buy as investment")}${advK(LX.m(R.I.cum[R.Y-1]-R.S.cum[R.Y-1]),"difference in cash out, "+R.Y+" yrs")}</div>
  ${axCols([col(R.S),col(R.I)],R.best)}
  ${axChart({labels:R.S.cum.map((_,i)=>"yr "+(i+1)),series:[{name:"Second home — cash out",vals:R.S.cum,color:AX.C[0]},{name:"Investment — cash out",vals:R.I.cum,color:AX.C[1],dash:true}],aria:"Cumulative cash out: second home vs investment"})}
  <div class="adv-warn">Occupancy has to be real: a second home is one unit, suitable year-round, under the borrower's exclusive control, not primarily a rental, with no management company controlling occupancy — rental income cannot be used to qualify. Calling a rental a second home to get better pricing is occupancy fraud. Gifts: second home allowed (5% own funds above 80% LTV); investment none. Depreciation, passive-loss and personal-use-day rules change the after-tax picture — consult a CPA.</div>
  <p class="sm">${LX.ill}</p>${l3Src(["fm2nd","fmGift","rent75","llpaM","fmMatrix","miRate"])}`},
 b:()=>L3.after("occcost"),txt:s=>{const R=ADV.occcost(s);return`Second home vs investment (${R.Y} yrs): second home ${LX.m(R.S.net)}/mo net, cash in ${LX.m(R.S.cash)}; investment ${LX.m(R.I.net)}/mo net, cash in ${LX.m(R.I.cash)}.\nRates illustrative, not a quote. Consult a CPA on tax.`}});
Object.assign(LX_SRC,{fm2nd:["Second home: one unit, suitable for year-round occupancy, under the borrower's exclusive control, not primarily a rental or timeshare, no management-firm control of occupancy; rental income may exist but is not used to qualify; DU Approve/Eligible; a second-home LLPA applies","Fannie Mae Selling Guide B2-1.1-01 (11/04/2026)","v"]});
