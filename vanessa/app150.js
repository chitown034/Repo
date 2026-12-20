/* app150: Rate-factors center — data core (RFX). Every factor that moves mortgage rates, with live readings from the artifact database.
   Data path (the page never fetches external URLs — the artifact is CSP-locked):
     db doc ratefactors/current  → {v, at, asOf, by, factors:{id:{v,txt,unit,date,rel,prev,prevDate,chg,basis,hist,src,url,ok,note,…}}, failed:[…]}
     db doc ratefactors/history  → {rows:[{at, d, t10, t2, pmms30, spread, …}]}  (one row per refresh run, newest last, ≤ 120)
     db doc ratefactors/econ     → economic-report readings and next dates (app153)
     db doc ratefactors/request  → {at, by, note} written by "Refresh now"; the daily scheduled refresh honors it (scripts/refresh-ratefactors.md)
   The scheduled refresh writes these docs from primary sources. When the db is missing or empty the page falls back to the dated MARKET
   snapshot for the few series it carries, and every other factor shows "not available — source ⚑". Values are never estimated.
   Fresher intraday values from the existing Claude Code rates feed (ccfeed/rates, app87) override the 10-yr, UMBS and PMMS cards when newer.
   Gauge rules (documented in RFX.RULES and shown on the page) are rule-based on the direction/level of the reading — educational, never a forecast. */
const RFX={doc:null,hist:null,econ:null,src:"none",loadedAt:0,err:"",subs:false,listeners:[]};
RFX.CAD={d:["daily",4],w:["weekly",10],wl:["weekly (posted with a lag)",14],m:["monthly",40],q:["quarterly",100],a:["annual",400],e:["event",Infinity]};
RFX.GROUPS=["Fed policy","Treasuries","MBS & spreads","Inflation","Labor","Growth","Housing","Fiscal & supply","Risk & volatility","Global","Policy & GSE pricing","Lender-side"];
/* catalog: id, group, name, cadence, weight in the pressure board (0 = shown, not scored), rule, mechanism ("how it moves mortgage rates"), lag */
RFX.CAT=[
 ["fedrange","Fed policy","Fed funds target range","e",2,"policy","The Fed sets the overnight rate. Hikes tend to lift short-term yields and, when markets expect inflation to persist, can push the 10-yr and mortgage rates up; cuts tend to do the opposite. Mortgage rates follow the 10-yr more than the fed funds rate itself.","Immediate for short rates; long rates move on expectations, often before the meeting."],
 ["effr","Fed policy","Effective fed funds rate","d",1,"yield","The rate banks actually pay overnight; it sits inside the target range. A rising effective rate tends to lift other short rates and funding costs.","Same day."],
 ["dots","Fed policy","Dot plot (SEP median)","e",2,"policy","The FOMC's projected path. A higher median for next year tends to push yields up as markets price more tightening; a lower one tends to pull them down.","Immediate on release (4× a year)."],
 ["fedmbs","Fed policy","Fed balance sheet — MBS (H.4.1)","w",1,"runoff","As the Fed's MBS holdings run off, private investors must absorb more mortgage bonds; that tends to widen the MBS spread and lift mortgage rates relative to Treasuries.","Slow, cumulative (months)."],
 ["fedtsy","Fed policy","Fed balance sheet — Treasuries (H.4.1)","w",0,"info","Fed Treasury holdings affect how much duration private investors must hold. Shrinking holdings tend to add upward pressure on long yields (term premium); growth tends to ease it.","Slow, cumulative."],
 ["t2","Treasuries","2-yr Treasury","d",1,"yield","Tracks expected Fed policy over the next two years. A rising 2-yr signals markets expect a higher policy path; it pulls on the whole curve.","Same day."],
 ["t5","Treasuries","5-yr Treasury","d",1,"yield","ARM and 5-yr hybrid pricing key off the 5-yr area; a rising 5-yr tends to lift ARM rates.","Same day."],
 ["t10","Treasuries","10-yr Treasury","d",3,"yield","The benchmark for 30-yr fixed rates: mortgages typically prepay or refinance in under 10 years, so investors compare MBS with the 10-yr. With the spread unchanged, a move in the 10-yr passes about one-for-one into mortgage rates (identity: rate = 10-yr + spread).","Rate sheets reprice the same day, sometimes intraday."],
 ["t30","Treasuries","30-yr Treasury","d",1,"yield","Reflects long-run inflation and supply worries. A rising 30-yr usually travels with the 10-yr.","Same day."],
 ["c2s10s","Treasuries","2s10s curve","d",1,"curve","10-yr minus 2-yr. A bear steepener (long rates rising faster) tends to push mortgage rates up; a bull move (long rates falling) tends to pull them down. An inverted curve has historically coincided with wider mortgage spreads.","Same day."],
 ["real10","Treasuries","10-yr real yield (TIPS)","d",1,"yield","The inflation-adjusted part of the 10-yr. Rising real yields mean tighter financial conditions and tend to lift mortgage rates.","Same day."],
 ["be10","Treasuries","10-yr breakeven inflation","d",1,"yield","Nominal minus real 10-yr: the market's inflation compensation. Higher breakevens tend to push nominal yields and mortgage rates up.","Same day."],
 ["be5","Treasuries","5-yr breakeven inflation","d",0,"yield","Shorter-horizon inflation compensation; watched by the Fed. Shown for context.","Same day."],
 ["tp10","Treasuries","10-yr term premium (NY Fed ACM)","d",2,"yield","Extra yield investors demand to lock up money for 10 years instead of rolling short bills. Rising term premium (deficits, supply, uncertainty) tends to raise the 10-yr and mortgage rates even if the Fed path is unchanged.","Same day; the model is posted with a short lag."],
 ["tp10kw","Treasuries","10-yr term premium (Fed Board Kim-Wright)","wl",0,"yield","A second, independent term-premium model from Federal Reserve Board staff. Shown for context next to ACM.","Posted weekly."],
 ["pmms30","MBS & spreads","30-yr fixed average (Freddie Mac PMMS)","w",0,"outcome","The outcome the drivers add up to: a weekly survey average for strong-credit, 20%-down borrowers.","Weekly (Thursdays)."],
 ["mnd30","MBS & spreads","30-yr fixed daily index (MND)","d",0,"outcome","Daily index built from lender rate sheets — reacts to MBS prices the same day.","Same day."],
 ["umbs","MBS & spreads","UMBS 30-yr 6.0 price","d",2,"price","Lenders price rate sheets off TBA MBS prices. Higher MBS prices mean lower yields — rate sheets improve; falling prices tend to worsen them, even when Treasuries are flat.","Intraday reprices when prices move enough."],
 ["spread","MBS & spreads","Mortgage–Treasury spread (PMMS − 10-yr)","w",2,"spread","Everything between the 10-yr and the borrower's rate: MBS investors' compensation (prepayment, volatility) plus lender costs, servicing and guarantee fees. A wider spread tends to keep mortgage rates high even when the 10-yr falls.","Weekly; daily in practice through MBS prices."],
 ["mbsy","MBS & spreads","Current-coupon MBS yield","d",0,"outcome","Yield on a mortgage bond priced near par. Needed to split the spread into its two pieces.","Same day."],
 ["mbsspr","MBS & spreads","MBS spread over Treasuries","d",2,"spread","Current-coupon MBS yield minus the 10-yr: investors' pay for prepayment/convexity and rate-volatility risk. Wider = higher mortgage rates for the same 10-yr.","Same day."],
 ["pss","MBS & spreads","Primary–secondary spread","w",1,"spread","Borrower rate minus MBS yield: lender costs and margin, servicing strip, guarantee fee, hedging and capacity. Wider when lenders are busy or volatility is high.","Days to weeks."],
 ["prepay","MBS & spreads","Prepayment speeds (CPR)","m",0,"info","Faster expected prepayments make MBS less valuable to investors, who demand a wider spread; slower speeds tend to narrow it.","Monthly factor data; slow."],
 ["cpi","Inflation","CPI (headline)","m",2,"infl","Inflation above the Fed's 2% goal tends to keep long yields — and mortgage rates — higher, because investors demand compensation for lost purchasing power and expect tighter policy.","Immediate on release (8:30 a.m. ET)."],
 ["corecpi","Inflation","Core CPI","m",2,"infl","Strips out food and energy — the trend the Fed watches most in CPI. A hot core print tends to push yields up more than a hot headline.","Immediate on release."],
 ["pce","Inflation","PCE price index","m",2,"infl","The Fed's target measure. Hotter readings tend to push rate expectations and yields up.","Immediate on release (often pre-signaled by CPI/PPI)."],
 ["corepce","Inflation","Core PCE","m",2,"infl","The Fed's preferred trend gauge; above-target readings tend to keep policy tighter and yields higher.","Immediate on release."],
 ["ppi","Inflation","PPI (final demand)","m",1,"infl","Producer prices feed into consumer prices and into parts of PCE. Hot PPI tends to lift yields.","Immediate."],
 ["wages","Inflation","Wage growth (AHE / ECI)","m",1,"infl","Faster wage growth can sustain inflation; it tends to push yields up.","Immediate."],
 ["payrolls","Labor","Nonfarm payrolls (monthly change)","m",2,"payrolls","Strong hiring tends to push yields up (growth, wage pressure); weak hiring tends to pull them down as markets price easier policy. The jobs report is among the biggest single-day rate movers.","Immediate (8:30 a.m. ET, usually first Friday)."],
 ["unemp","Labor","Unemployment rate","m",2,"unemp","A rising unemployment rate tends to pull yields down (slack, easier policy expected); a falling rate tends to push them up.","Immediate."],
 ["claims","Labor","Initial jobless claims","w",1,"info","A real-time read on layoffs. Rising claims tend to pull yields down.","Immediate (Thursdays 8:30 a.m. ET)."],
 ["jolts","Labor","JOLTS job openings","m",1,"info","More openings per job seeker means a tight labor market — tends to push yields up.","Immediate."],
 ["gdp","Growth","Real GDP","m",1,"gdp","Faster growth tends to raise yields (more borrowing demand, inflation risk); a slowdown tends to lower them.","Immediate; revisions matter less."],
 ["retail","Growth","Retail sales","m",1,"retail","Consumer spending is about two-thirds of GDP. Strong sales tend to push yields up; weak sales tend to pull them down.","Immediate (8:30 a.m. ET)."],
 ["ip","Growth","Industrial production","m",1,"ip","Factory, mining and utility output. Strength tends to push yields up modestly.","Immediate (9:15 a.m. ET)."],
 ["ismm","Growth","ISM manufacturing PMI","m",1,"info","Above 50 = expansion. Stronger readings (and its prices-paid index) tend to lift yields.","Immediate (10:00 a.m. ET)."],
 ["isms","Growth","ISM services PMI","m",1,"info","Services are most of the economy; strength and prices-paid tend to lift yields.","Immediate."],
 ["starts","Housing","Housing starts","m",1,"housing","Weak housing activity tends to signal slower growth (rates down), but housing reports move markets less than inflation and jobs.","Same day, small."],
 ["permits","Housing","Building permits","m",1,"housing","Leading indicator of construction. Same direction logic as starts, small effect.","Same day, small."],
 ["newsales","Housing","New-home sales","m",1,"housing","Demand signal for builders; very noisy (wide confidence intervals). Small effect on rates.","Same day, small."],
 ["existing","Housing","Existing-home sales","m",1,"housing","Resale demand. Weak sales tend to signal softer growth; small effect on rates.","Same day, small."],
 ["pending","Housing","Pending home sales","m",0,"info","Contracts signed — leads existing sales by 1–2 months.","Small."],
 ["mbaapps","Housing","MBA mortgage applications","w",0,"info","Purchase and refi demand. A refi surge strains lender capacity and can widen the primary–secondary spread.","Weekly; capacity effects over weeks."],
 ["fhfahpi","Housing","FHFA house price index","m",0,"info","Home-price growth affects inflation (shelter) with a long lag and the value of the borrower's prepayment option; small direct effect.","Long lag."],
 ["cshiller","Housing","Case-Shiller national index","m",0,"info","Repeat-sales home prices; context for shelter inflation.","Long lag."],
 ["deficit","Fiscal & supply","Federal deficit (Monthly Treasury Statement)","m",1,"info","Bigger deficits mean more Treasury issuance; more supply tends to push yields and term premium up.","Slow; surfaces through auction sizes."],
 ["auctions","Fiscal & supply","Treasury coupon auction schedule","e",0,"info","Heavy supply weeks can cheapen Treasuries ahead of auctions; weak demand (low bid-to-cover, a tail) tends to push yields up, strong demand pulls them down.","Same day (1:00 p.m. ET results)."],
 ["auctres","Fiscal & supply","Auction results (bid-to-cover, tail)","e",1,"info","A 'tail' (high yield above the when-issued yield) signals weak demand — tends to push yields up.","Same day."],
 ["move","Risk & volatility","MOVE index (Treasury volatility)","d",2,"info","Higher rate volatility makes the borrower's prepayment option more valuable, so MBS investors demand a wider spread — mortgage rates can rise even if Treasuries don't.","Same day."],
 ["vix","Risk & volatility","VIX (equity volatility)","d",1,"info","Stock-market fear. Spikes often send money into Treasuries (yields down) but can widen MBS spreads at the same time.","Same day."],
 ["credit","Risk & volatility","Corporate credit spreads (IG OAS)","d",1,"info","Wider credit spreads signal stress; flight-to-quality tends to pull Treasury yields down while MBS spreads can widen.","Same day."],
 ["dollar","Risk & volatility","Broad dollar index (H.10)","w",0,"dollar","A stronger dollar tends to cool imported inflation (rates down over time) but can reflect higher U.S. yields; mixed for mortgage rates.","Indirect, slow."],
 ["bund","Global","German 10-yr Bund","m",1,"info","Global bonds compete for the same money. Higher yields abroad tend to pull U.S. yields up; falling ones tend to pull them down.","Same day (monthly series here)."],
 ["jgb","Global","Japan 10-yr JGB","m",1,"info","Japanese investors are large Treasury buyers; higher JGB yields can draw money home and lift U.S. yields.","Same day."],
 ["gilt","Global","UK 10-yr gilt","m",1,"info","Another global benchmark; gilt sell-offs have spilled into Treasuries.","Same day."],
 ["gfee","Policy & GSE pricing","GSE guarantee fees","a",1,"gfee","G-fees are part of the spread: they're built into the note rate or charged upfront. FHFA-directed changes move borrower pricing directly, with no market move.","On the effective date."],
 ["llpa","Policy & GSE pricing","LLPA matrices (Fannie/Freddie)","e",0,"info","Loan-level price adjustments by score, LTV, occupancy, property and product — they set why a borrower's rate differs from the average.","On the effective date."],
 ["scores","Policy & GSE pricing","Credit-score model changes","e",0,"info","New score models (VantageScore 4.0, FICO 10T) can shift which LLPA bucket a borrower lands in.","On implementation."],
 ["cll","Policy & GSE pricing","Conforming loan limit","a",0,"info","Loans above the limit are jumbo and priced by private investors, not the GSEs.","Jan 1."],
 ["hr9237","Policy & GSE pricing","Legislation: H.R. 9237 (VA funding fee)","e",0,"info","Program rules change borrower costs (e.g., VA funding fees) rather than market rates.","On enactment/effective date."]
].map(a=>({id:a[0],g:a[1],n:a[2],cad:a[3],w:a[4],rule:a[5],how:a[6],lag:a[7]}));
RFX.LENDER=[
 ["Lender capacity","When applications surge (a refi wave), lenders widen margins to ration volume; when volume is thin they compete harder. That moves the primary–secondary spread, not the 10-yr.","pss"],
 ["Lender margins","The gap between what an investor pays for a loan and what it costs to make it. Margins vary by lender and channel; this page never shows or uses compensation.","pss"],
 ["Lock & hedging costs","A rate lock is an option the lender hedges with TBA trades. Longer locks and more volatile markets cost more to hedge, so longer locks price worse (see the lock-length input in 'Your rate vs the average').","umbs"],
 ["Servicing value","Lenders sell or keep the servicing strip. When servicing is valued highly (slow prepayments), lenders can offer slightly better rates; when it's cheap, worse.","prepay"]];
RFX.get=id=>{const d=RFX.doc&&RFX.doc.factors&&RFX.doc.factors[id];if(d&&(d.ok!==false))return Object.assign({},d,{from:"db"});const fb=RFX.fallback(id);if(fb)return fb;return d?Object.assign({},d,{from:"db"}):null};
/* page snapshot fallback (MARKET in data.js) — only the series it carries; dated by its own asOf */
RFX.fallback=id=>{try{const m=typeof ADV!=="undefined"&&ADV.mkt?ADV.mkt():(typeof MARKET!=="undefined"?MARKET:{});const src="VANESSA MARKET snapshot ("+String(m.asOf||"").split(" · ")[0]+")";const num=x=>{x=+x;return isFinite(x)?x:null};
 const yd=String(m.yDate||"").match(/(\w{3}) (\d{1,2}), (\d{4})/);const ydi=yd?LX.iso(LX.d(yd[1]+" "+yd[2]+", "+yd[3])):"";
 const mk=(v,o)=>v==null?null:Object.assign({v,ok:true,from:"snapshot",src,url:"",basis:"page snapshot"},o);
 if(id==="t10")return mk(num(m.y10),{unit:"%",date:ydi,rel:ydi,chg:num(m.y10chg)!=null?m.y10chg/100:null,basis:"vs prior week (snapshot)"});
 if(id==="t2")return mk(num(m.y2),{unit:"%",date:ydi,rel:ydi,chg:num(m.y2chg)!=null?m.y2chg/100:null,basis:"vs prior week (snapshot)"});
 if(id==="t30")return mk(num(m.y30),{unit:"%",date:ydi,rel:ydi,chg:num(m.y30chg)!=null?m.y30chg/100:null,basis:"vs prior week (snapshot)"});
 if(id==="pmms30")return mk(num(m.pmms30),{unit:"%"});
 if(id==="mnd30")return mk(num(m.mnd30),{unit:"%",hist:Array.isArray(m.mndWeek)?m.mndWeek.map(Number).filter(isFinite):null});
 if(id==="umbs"&&m.umbs)return mk(num(m.umbs.price),{unit:"price",txt:m.umbs.coupon+" "+m.umbs.price,hist:Array.isArray(m.intraday)?m.intraday.map(Number).filter(isFinite):null});
 if(id==="spread"&&num(m.pmms30)!=null&&num(m.spreadY10)!=null)return mk(+(m.pmms30-m.spreadY10).toFixed(3),{unit:"pts",hist:Array.isArray(m.spreadHist)?m.spreadHist:null,basis:m.spreadNote||""});
 if(id==="fedrange"&&m.fed&&m.fed.range)return{v:null,txt:String(m.fed.range),ok:true,from:"snapshot",src,url:"",basis:String(m.fed.last||"")};
 return null}catch(e){return null}};
/* Claude Code rates feed overlay (ccfeed/rates via app87) — fresher intraday values win */
RFX.overlay=r=>{try{if(typeof ccState==="undefined"||!ccState.rates||!ccState.rates.at)return r;const c=ccState.rates;const at=new Date(c.at);const iso=LX.iso(at);if(!r)return r;
 const pick={t10:c.y10,umbs:c.umbs,pmms30:c.pmms}[r.id];if(pick==null||!isFinite(+pick))return r;if(r.rel&&iso<=r.rel)return r;
 return Object.assign({},r,{v:+pick,date:iso,rel:iso,from:"ccfeed",chg:r.v!=null&&isFinite(r.v)?+(+pick-r.v).toFixed(3):null,prev:r.v,prevDate:r.date,basis:"vs last refresh (Claude Code rates feed "+at.toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})+")"})}catch(e){return r}};
RFX.read=id=>{const c=RFX.CAT.find(x=>x.id===id)||{id};let r=RFX.get(id);if(r)r=Object.assign({id},r);r=RFX.overlay(r);return r};
RFX.has=r=>!!r&&r.ok!==false&&((r.v!=null&&isFinite(+r.v))||!!r.txt);
/* stale: days since the reading was published/observed exceed the series' normal cadence (plus grace) */
RFX.ageDays=(r,now)=>{if(!r||!r.rel)return null;const d=LX.d(String(r.rel).slice(0,10));if(!d)return null;return Math.floor(((now||new Date())-d)/864e5)};
RFX.stale=(id,now,r)=>{const c=RFX.CAT.find(x=>x.id===id);r=r||RFX.read(id);if(!RFX.has(r)||!c)return false;const lim=(RFX.CAD[c.cad]||RFX.CAD.m)[1];const a=RFX.ageDays(r,now);return a!=null&&a>lim};
/* gauge rules — p: +1 = upward pressure on mortgage rates, −1 = downward, 0 = neutral, null = no reading */
RFX.RULES={
 yield:"Yields: change ≥ +3 bp vs the comparison point → ↑ pressure; ≤ −3 bp → ↓; otherwise neutral.",
 curve:"2s10s: bear steepener (10-yr up ≥ 3 bp and curve steeper) → ↑; 10-yr down ≥ 3 bp → ↓; otherwise neutral.",
 spread:"Spreads: change ≥ +5 bp → ↑; ≤ −5 bp → ↓; otherwise neutral.",
 price:"MBS price: up ≥ 0.10 → ↓ pressure (higher prices = lower rates); down ≥ 0.10 → ↑; otherwise neutral.",
 policy:"Fed range / dots: a hike or a higher projected path → ↑; a cut or lower path → ↓; unchanged → neutral.",
 runoff:"Fed MBS holdings falling (runoff) → ↑ (private investors absorb more MBS); otherwise neutral.",
 infl:"Inflation: level score (+1 if y/y ≥ 3.0%, −1 if ≤ 2.0%) + momentum score (+1 if m/m ≥ 0.3%, −1 if ≤ 0.1%); sum > 0 → ↑, < 0 → ↓, 0 → neutral.",
 payrolls:"Payrolls: monthly change ≥ +150K → ↑; ≤ +50K → ↓; otherwise neutral.",
 unemp:"Unemployment: up ≥ 0.1 pt → ↓; down ≥ 0.1 pt → ↑; unchanged or no prior → neutral.",
 gdp:"GDP: annualized growth ≥ 2.5% → ↑; ≤ 1.0% → ↓; otherwise neutral.",
 retail:"Retail sales: m/m ≥ +0.4% → ↑; ≤ 0.0% → ↓; otherwise neutral.",
 ip:"Industrial production: m/m ≥ +0.4% → ↑; ≤ −0.2% → ↓; otherwise neutral.",
 housing:"Housing activity: m/m ≥ +3% → ↑ (stronger growth); ≤ −3% → ↓; otherwise neutral (small weight).",
 gfee:"G-fees: change ≥ +2 bp → ↑; ≤ −2 bp → ↓; otherwise neutral.",
 dollar:"Dollar: mixed effect — always neutral.",
 outcome:"Rate averages (PMMS, MND, MBS yield) are outcomes, not drivers — shown, not scored.",
 info:"Context only — shown, not scored (or not scored until a reading exists)."};
RFX.gauge=(id,r)=>{const c=RFX.CAT.find(x=>x.id===id)||{rule:"info"};r=r===undefined?RFX.read(id):r;if(!RFX.has(r))return{p:null,why:"no reading"};const v=+r.v,ch=r.chg!=null&&isFinite(+r.chg)?+r.chg:null;const s=(p,why)=>({p,why});
 switch(c.rule){
  case"yield":return ch==null?s(0,"no comparison point"):ch>=0.03?s(1,"up "+Math.round(ch*100)+" bp"):ch<=-0.03?s(-1,"down "+Math.round(-ch*100)+" bp"):s(0,"within ±3 bp");
  case"curve":{const t=RFX.read("t10"),tc=t&&t.chg!=null?+t.chg:null;if(tc==null||ch==null)return s(0,"no comparison point");return tc>=0.03&&ch>0?s(1,"bear steepener"):tc<=-0.03?s(-1,"10-yr falling"):s(0,"no clear bear/bull move")}
  case"spread":return ch==null?s(0,"no comparison point"):ch>=0.05?s(1,"wider by "+Math.round(ch*100)+" bp"):ch<=-0.05?s(-1,"narrower by "+Math.round(-ch*100)+" bp"):s(0,"within ±5 bp");
  case"price":return ch==null?s(0,"no comparison point"):ch>=0.1?s(-1,"price up "+ch.toFixed(2)):ch<=-0.1?s(1,"price down "+(-ch).toFixed(2)):s(0,"price within ±0.10");
  case"policy":return ch==null?s(0,"no change data"):ch>0?s(1,"higher path"):ch<0?s(-1,"lower path"):s(0,"unchanged");
  case"runoff":return ch!=null&&ch<0||(r.yoy!=null&&+r.yoy<0)?s(1,"holdings shrinking"):s(0,"not shrinking");
  case"infl":{const lv=v>=3?1:v<=2?-1:0;const mm=r.mm!=null&&isFinite(+r.mm)?+r.mm:null;const mo=mm==null?0:mm>=0.3?1:mm<=0.1?-1:0;const t=lv+mo;return s(t>0?1:t<0?-1:0,`level ${v}%${mm!=null?", m/m "+mm+"%":""}`)}
  case"payrolls":return v>=150?s(1,"strong hiring"):v<=50?s(-1,"weak hiring"):s(0,"moderate hiring");
  case"unemp":return ch==null?s(0,"no prior month"):ch>=0.1?s(-1,"rising"):ch<=-0.1?s(1,"falling"):s(0,"unchanged");
  case"gdp":return v>=2.5?s(1,"above-trend growth"):v<=1?s(-1,"slow growth"):s(0,"moderate growth");
  case"retail":return v>=0.4?s(1,"strong month"):v<=0?s(-1,"flat or falling"):s(0,"modest gain");
  case"ip":return v>=0.4?s(1,"strong month"):v<=-0.2?s(-1,"falling output"):s(0,"little changed");
  case"housing":{const p=r.pct!=null?+r.pct:null;return p==null?s(0,"no change data"):p>=3?s(1,"up "+p+"%"):p<=-3?s(-1,"down "+(-p)+"%"):s(0,"within ±3%")}
  case"gfee":return ch==null?s(0,"no change data"):ch>=2?s(1,"higher fees"):ch<=-2?s(-1,"lower fees"):s(0,"little changed");
  default:return s(0,"context only")}};
RFX.dirTxt=p=>p===1?"↑ pressure":p===-1?"↓ pressure":p===0?"neutral":"no reading";
RFX.suggest=(id,r,g)=>{const c=RFX.CAT.find(x=>x.id===id)||{n:id,rule:"info"};r=r===undefined?RFX.read(id):r;if(!RFX.has(r))return"No current reading, so nothing to read from it today.";g=g||RFX.gauge(id,r);
 const d=g.p===1?"tends to push mortgage rates up":g.p===-1?"tends to pull mortgage rates down":"is not a clear push either way";
 if(c.rule==="outcome")return`This is where the averages landed (${g.why}); it reflects the drivers rather than causing them.`;
 if(c.rule==="info"&&g.p===0)return`Context for the other cards; on its own this reading ${d}.`;
 return`Reading: ${g.why}${r.basis?" ("+r.basis+")":""}. On its own, that ${d}. Educational only — markets react to surprises versus expectations, and many factors move at once; this is not a forecast.`};
/* pressure board: weighted sum of scored gauges */
RFX.board=now=>{const rows=RFX.CAT.filter(c=>c.w>0).map(c=>{const r=RFX.read(c.id);const g=RFX.gauge(c.id,r);return{c,r,g,stale:RFX.stale(c.id,now,r)}});const sc=rows.filter(x=>x.g.p!=null);
 const up=sc.filter(x=>x.g.p===1),dn=sc.filter(x=>x.g.p===-1),nu=sc.filter(x=>x.g.p===0);const net=sc.reduce((a,x)=>a+x.c.w*x.g.p,0),tot=sc.reduce((a,x)=>a+x.c.w,0);
 return{rows,up,dn,nu,none:rows.filter(x=>x.g.p==null),net,tot,tilt:net>=3?"up":net<=-3?"down":"balanced",groups:RFX.GROUPS.map(g=>{const R=sc.filter(x=>x.c.g===g);return{g,net:R.reduce((a,x)=>a+x.c.w*x.g.p,0),n:R.length}}).filter(x=>x.n)}};
/* formatting */
RFX.fmt=(r,id)=>{if(!RFX.has(r))return"not available";if(r.txt&&(r.v==null||id==="fedrange"||id==="dots"))return r.txt;const v=+r.v,u=String(r.unit||"");
 if(u.startsWith("%"))return v.toFixed(2)+"%"+(u.length>2&&u!=="% (midpoint)"?" "+u.slice(2):"");
 if(u==="bp")return(v>0?"+":"")+v.toFixed(0)+" bp";if(u==="pts")return v.toFixed(2)+" pts";if(u==="price")return v.toFixed(2);
 if(u==="$ billions")return"$"+(v>=1000?(v/1000).toFixed(3)+" trillion":v.toFixed(1)+" billion");if(/thousand/.test(u))return(v<0?"−":"")+Math.abs(v).toLocaleString()+"K"+(/SAAR/.test(u)?" SAAR":"");
 if(/million/.test(u))return v.toFixed(2)+"M"+(/SAAR/.test(u)?" SAAR":"");if(/^\$/.test(u))return"$"+v.toLocaleString();if(/bp per year/.test(u))return v.toFixed(1)+" bp/yr";
 return(Math.abs(v)>=1000?v.toLocaleString():(+v.toFixed(3)).toString())+(u&&!/index|event|schedule/.test(u)?" "+u:"")};
RFX.chgTxt=(r)=>{if(!r||r.chg==null||!isFinite(+r.chg))return"";const c=+r.chg,u=String(r.unit||"");const sg=c>0?"+":c<0?"−":"±";const a=Math.abs(c);
 if(u.startsWith("%")||u==="pts")return sg+(a*100).toFixed(0)+" bp";if(u==="bp")return sg+a.toFixed(0)+" bp";if(u==="price")return sg+a.toFixed(2);if(u==="$ billions")return sg+"$"+a.toFixed(1)+"B";
 if(/thousand/.test(u))return sg+a.toLocaleString()+"K";if(/^\$/.test(u))return sg+"$"+a.toLocaleString();return sg+(+a.toFixed(3))};
RFX.safeUrl=u=>/^https:\/\//.test(String(u||""))?String(u):"";
/* db access */
RFX.db=async()=>{try{if(typeof ccDbGet==="function")return await ccDbGet();return window.claude&&window.claude.use?await window.claude.use("db"):null}catch(e){return null}};
RFX.ingest=(doc,hist,econ)=>{if(doc&&typeof doc==="object"&&doc.factors&&typeof doc.factors==="object"){RFX.doc=doc;RFX.src="db"}if(hist&&Array.isArray(hist.rows))RFX.hist=hist;if(econ&&typeof econ==="object")RFX.econ=econ;RFX.loadedAt=Date.now();RFX.listeners.forEach(f=>{try{f()}catch(e){}})};
RFX.load=async()=>{const db=await RFX.db();if(!db){RFX.err="database not available in this view";RFX.loadedAt=Date.now();return false}
 try{const g=async p=>{try{const s=await db.doc(p).get();return s&&s.exists?s.data():null}catch(e){return null}};const [c,h,e]=await Promise.all([g("ratefactors/current"),g("ratefactors/history"),g("ratefactors/econ")]);RFX.err=c?"":"no ratefactors/current document yet";RFX.ingest(c,h,e);return!!c}catch(e){RFX.err=String(e&&e.message||e);return false}};
RFX.subscribe=async()=>{if(RFX.subs)return;const db=await RFX.db();if(!db)return;RFX.subs=true;
 ["current","history","econ"].forEach(k=>{try{db.doc("ratefactors/"+k).onSnapshot(s=>{if(!s||!s.exists)return;const d=s.data();if(k==="current")RFX.ingest(d);else if(k==="history")RFX.ingest(null,d);else RFX.ingest(null,null,d);if(/^#(loanadv|market|today)/.test(location.hash)&&typeof route==="function"){const t=store.get("adv_tab","");if(location.hash!=="#loanadv"||t==="ratefactors"||t==="econreports")try{RFX.repaint&&RFX.repaint()}catch(_){}}},()=>{})}catch(e){}})};
RFX.requestRefresh=async(note)=>{const db=await RFX.db();if(!db)return{ok:false,msg:"The database isn't available in this view — open VANESSA inside claude.ai. Showing the last saved values."};
 try{await db.doc("ratefactors/request").set({at:Date.now(),note:String(note||"Refresh requested from the Rate Factors page").slice(0,200)});return{ok:true,msg:"Refresh requested — the next scheduled refresh run picks it up. Values below are re-read from the database now."}}catch(e){return{ok:false,msg:"Couldn't queue the refresh ("+(e&&e.code||"error")+"); values below are the last saved ones."}}};
setTimeout(()=>{RFX.load().then(()=>RFX.subscribe()).catch(()=>{})},1800);
