/* app152: Rate-factors center — "Your rate vs the average" (borrower-level factors).
   Starts from the Freddie Mac PMMS average (a survey of rates offered to strong-credit borrowers putting 20% down) and shows how each
   borrower-level factor tends to move a rate away from it: credit score, LTV, DTI, loan type, occupancy, property type, points, lock length,
   loan size. The price adjustments are the user's entries from the lender's rate sheet — the Fannie Mae LLPA matrix could not be read from
   this build (singlefamily.fanniemae.com returned a challenge page, retried after 30 s), so no matrix values are pre-filled (⚑).
   The points-to-rate conversion is an editable illustrative rule of thumb. Output: illustrative rate, APR estimate and P&I — not a quote.
   No compensation is shown or used. */
RFX.YOU_D={score:"740-759",ltv:80,dti:36,type:"conv",occ:"pri",prop:"sfr",pts:0,lock:30,loan:500000,llpa:"",lockAdj:"",conv:4.5,fees:3000};
RFX.youS=()=>Object.assign({},RFX.YOU_D,store.get("rf_you",{})||{});
RFX.you=s=>{s=Object.assign({},RFX.YOU_D,s||{});const n=(v,d)=>{v=typeof v==="string"?v.replace(/[$,%\s]/g,""):v;if(v===""||v==null)return d;v=+v;return isFinite(v)?v:d};
 const p=RFX.read("pmms30");const base=RFX.has(p)?+p.v:null;const llpa=n(s.llpa,0),lockAdj=n(s.lockAdj,0),pts=Math.max(0,n(s.pts,0)),conv=Math.max(0.5,n(s.conv,4.5)),loan=Math.max(0,n(s.loan,0)),fees=Math.max(0,n(s.fees,0));
 const netPts=llpa+lockAdj-pts;const rate=base==null?null:Math.max(0,base+netPts/conv);const N=360;
 const pay=rate!=null&&loan>0?ADV.pmt(loan,rate,N):null;const payB=base!=null&&loan>0?ADV.pmt(loan,base,N):null;
 const fc=loan*pts/100+fees;const apr=rate!=null&&loan>0?LX.apr(loan,rate,N,fc):null;
 const sc=String(s.score),ltv=n(s.ltv,80),dti=n(s.dti,36),lock=n(s.lock,30);const low=/^(6|<)/.test(sc)||sc==="700-719"||sc==="680-699";
 const F=[["Credit score",sc,"760+ typical of the survey",low?1:sc.startsWith("78")||sc.startsWith("76")?0:0.5,"Lower scores carry larger LLPAs (and MI costs) — they tend to raise the rate or the points for the same rate."],
  ["LTV",ltv+"%","80% (20% down)",ltv>80?1:ltv<=60?-0.5:0,"Higher LTV means more risk: larger LLPAs above 60–80% and mortgage insurance above 80% (conventional)."],
  ["DTI",dti+"%","—",dti>45?0.5:0,"DTI drives approval (AUS) more than price on agency loans; some lenders and non-QM programs price high DTI."],
  ["Loan type",{conv:"Conventional",fha:"FHA",va:"VA",usda:"USDA",jumbo:"Jumbo"}[s.type]||s.type,"Conventional conforming",s.type==="fha"||s.type==="va"||s.type==="usda"?-0.5:s.type==="jumbo"?0.5:0,"FHA/VA/USDA rates often sit below conventional but add MIP or a funding/guarantee fee; jumbo is priced by private investors."],
  ["Occupancy",{pri:"Primary",sec:"Second home",inv:"Investment"}[s.occ]||s.occ,"Primary residence",s.occ==="inv"?1:s.occ==="sec"?0.5:0,"Second homes and especially investment properties carry larger LLPAs."],
  ["Property type",{sfr:"Single-family",condo:"Condo",u24:"2–4 units",mfg:"Manufactured"}[s.prop]||s.prop,"Single-family",s.prop==="sfr"?0:0.5,"Condos (some LTVs), 2–4 units and manufactured homes can carry adjustments or program limits."],
  ["Points paid",pts+" pt","—",pts>0?-1:0,"Discount points buy the rate down; see the break-even in Lock vs Float or True Break-Even."],
  ["Lock length",lock+" days","about 30 days",lock>30?0.5:lock<30?-0.25:0,"Longer locks cost more to hedge, so they price worse."],
  ["Loan size",LX.m(loan),"—",loan<150000?0.5:0,"Small loans can price worse (fixed costs spread over a small balance); loans above the conforming limit are jumbo."]];
 return{s,base,llpa,lockAdj,pts,conv,netPts,rate,apr,pay,payB,dPay:pay!=null&&payB!=null?pay-payB:null,loan,fees,F,flag:String(s.llpa).trim()===""}};
function rfxYouHtml(){const s=RFX.youS(),R=RFX.you(s);const o=(k,v,l)=>`<option value="${rfxE(v)}" ${String(s[k])===String(v)?"selected":""}>${rfxE(l)}</option>`;
 const sel=(k,l,opts)=>`<label class="adv-f"><span>${rfxE(l)}</span><select data-yk="${k}">${opts.map(([v,t])=>o(k,v,t)).join("")}</select></label>`;
 const inp=(k,l,ph)=>`<label class="adv-f"><span>${rfxE(l)}</span><input data-yk="${k}" inputmode="decimal" value="${rfxE(s[k])}" ${ph?`placeholder="${rfxE(ph)}"`:""}></label>`;
 return`<div class="rfx-you"><h4 style="margin:12px 0 4px">Your rate vs the average <span class="sm mut">(borrower-level factors)</span></h4>
 <div class="adv-form">${sel("score","Credit score",["780+","760-779","740-759","720-739","700-719","680-699","660-679","640-659","620-639","<620"].map(x=>[x,x]))}${inp("ltv","LTV %")}${inp("dti","DTI %")}
 ${sel("type","Loan type",[["conv","Conventional"],["fha","FHA"],["va","VA"],["usda","USDA"],["jumbo","Jumbo"]])}${sel("occ","Occupancy",[["pri","Primary"],["sec","Second home"],["inv","Investment"]])}${sel("prop","Property type",[["sfr","Single-family"],["condo","Condo"],["u24","2–4 units"],["mfg","Manufactured"]])}
 ${inp("pts","Discount points paid")}${sel("lock","Lock length",[[15,"15 days"],[30,"30 days"],[45,"45 days"],[60,"60 days"],[90,"90 days"]])}${inp("loan","Loan amount")}
 <div class="adv-sec">From your rate sheet (⚑ not pre-filled)</div>${inp("llpa","Total LLPAs / price adjustments (points)","e.g. 1.25 from the rate sheet")}${inp("lockAdj","Lock-length adjustment (points)","from the rate sheet")}${inp("conv","Points per 1% of rate (illustrative)")}${inp("fees","Other finance charges $ (for APR)")}</div>
 <div id="rfx_yout">${rfxYouOut(R)}</div></div>`}
function rfxYouOut(R){if(R.base==null)return`<div class="adv-warn">⚑ No PMMS average available — the comparison needs the Freddie Mac survey value (database or page snapshot).</div>`;
 return`<div class="adv-kpis">${advK(LX.pc(R.base),"PMMS 30-yr average (baseline)")}${advK(LX.pc(R.rate,3),"illustrative rate for this profile","navy")}${advK(LX.pc(R.apr,3),"APR (estimate)")}${advK(R.pay!=null?LX.m(R.pay):"—","P&I / month")}${advK(R.dPay!=null?(R.dPay>=0?"+":"")+LX.m(R.dPay):"—","vs the average",R.dPay>0?"bad":"good")}</div>
 <p class="sm">Net price adjustments ${R.netPts>=0?"+":""}${R.netPts.toFixed(3)} pts (LLPAs ${R.llpa} + lock ${R.lockAdj} − points paid ${R.pts}) ÷ ${R.conv} points per 1% (illustrative) = ${R.netPts>=0?"+":""}${(R.netPts/R.conv).toFixed(3)}% vs the average. ${R.flag?"<b>⚑ LLPAs not entered</b> — the Fannie Mae LLPA matrix could not be verified from this build; enter the total from the lender's rate sheet, or see the <button type=\"button\" class=\"ax-btn\" data-rfxgo=\"llpa\">LLPA Explainer</button>.":""}</p>
 <div class="ax-tbl"><table class="lx-t"><thead><tr><th>Factor</th><th>You</th><th>Survey baseline</th><th>Tends to</th><th>Why</th></tr></thead><tbody>${R.F.map(([n,y,b,d,w])=>`<tr><td>${rfxE(n)}</td><td>${rfxE(y)}</td><td>${rfxE(b)}</td><td>${d>0?'<span class="rfx-g up">raise</span>':d<0?'<span class="rfx-g dn">lower</span>':'<span class="rfx-g nu">neutral</span>'}</td><td class="sm">${rfxE(w)}</td></tr>`).join("")}</tbody></table></div>
 <p class="sm mut">Illustrative averages, not quotes. The PMMS average assumes strong credit and 20% down and may include points. Your actual rate depends on the lender's rate sheet on the day you lock. No compensation is shown or used. ${rfxE(typeof ADV_NMLS!=="undefined"?ADV_NMLS:"NMLS 2449246 · Equal Housing Opportunity")}</p>`}
RFX.bindYou=()=>{const box=document.getElementById("rfx_you");if(!box)return;box.innerHTML=rfxYouHtml();
 $$("[data-yk]",box).forEach(el=>{const h=()=>{const s=RFX.youS();s[el.dataset.yk]=el.tagName==="SELECT"?el.value:el.value;store.set("rf_you",s);const o=document.getElementById("rfx_yout");if(o){o.innerHTML=rfxYouOut(RFX.you(s));$$("[data-rfxgo]",o).forEach(b=>b.onclick=()=>advGo(b.dataset.rfxgo))}};el.tagName==="SELECT"?el.onchange=h:el.oninput=h});
 $$("[data-rfxgo]",box).forEach(b=>b.onclick=()=>advGo(b.dataset.rfxgo))};
(function(){if(document.getElementById("rfxy_css"))return;const c=document.createElement("style");c.id="rfxy_css";c.textContent=".rfx-you{border-top:1px solid var(--line);margin-top:12px;padding-top:4px}.rfx-you .ax-tbl{overflow-x:auto;max-width:100%}.rfx-you table{min-width:520px}";document.head.appendChild(c)})();
