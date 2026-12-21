/* app127: CMA area integration for the CMA Advisor tools (app124–app126). Adds an "Advisor tools" tab and section to the CMA
   member-library view (#cma-view, when the page has it), a banner on the CMA Course Hub page (PAGE.cmahub, when present), and
   cross-links from the CMA Lab tabs. Everything is guarded: on a build without those views it does nothing. No branding copied. */
(function(R){
if(!R||typeof ADV_T==="undefined")return;
const TOOLS=[["cmas_cashout","Time to Cash-In on Cash-Out","Debt-consolidation cash-out refi on the slide example ($500k bought 5 yrs ago, $700k today, $362k at 3.5%, $6,330/mo outflow): new loan, PITI, cash flow, DTI, LTV — and the honest trade-offs: blended rate, total interest, stretching short-term debt, HELOC/2nd and pay-down alternatives, re-accumulation risk."],
 ["cmas_lev","Power of Leverage — when 3% > 10%","$60,000 at 10% = $6,000 vs the same $60,000 down on $600,000 at 3% = $18,000 (30% on cash). All-in toggle (carrying costs, rent avoided, principal, buy/sell costs), down-market path, home-vs-stocks Monte Carlo."],
 ["cmas_nw","Net Worth Tiers","The slide's net-worth ladder with each figure checked against the Fed's Survey of Consumer Finances (⚑ where unverified), where your client falls, years-to-tier projection and a DRAFT talk track."]];
R.open=(id,view)=>{try{const s=advS(id);s.view=view||"calc";store.set("adv_"+id,s)}catch(e){}
 const v=document.getElementById("cma-view");if(v&&v.classList.contains("on")){v.classList.remove("on");document.querySelectorAll("main .cma-hid").forEach(c=>c.classList.remove("cma-hid"));document.querySelectorAll("nav button[data-cma]").forEach(b=>b.classList.remove("on"))}
 advGo(id)};
const btns=id=>[["calc","Calculator"],["fx","Formulas"],["sim","Simulations"]].map(([v,n])=>`<button type="button" class="btn ${v==="calc"?"":"ghost "}sm" data-cmasgo="${id}" data-cmasv="${v}">${n}</button>`).join("");
const wire=root=>root.querySelectorAll("[data-cmasgo]").forEach(b=>{if(b.__c)return;b.__c=1;b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();R.open(b.dataset.cmasgo,b.dataset.cmasv)})});
R.cmaSection=()=>`<div class="cma-sec cmas-sec" data-g="advtools"><h3>CMA Advisor tools — formulas &amp; simulations</h3><p class="cma-blurb">Calculators built from conference slides (concept presented at an MBS Highway session; our own math and layout). Each one has a Calculator, a Formulas panel with every formula and your numbers, and seeded Simulations. Educational, illustrative, not a quote.</p><div class="cma-gridc">${TOOLS.map(([id,n,d])=>`<div class="cma-card" data-q="${esc((n+" "+d+" cma advisor formulas simulations").toLowerCase())}"><h4>${esc(n)}</h4><p>${esc(d)}</p><div class="cma-links" style="justify-content:flex-start;flex-wrap:wrap;gap:6px">${btns(id)}</div></div>`).join("")}</div></div>`;
/* 1) CMA member-library view (built by a separate inline script on the published page) */
function enhanceView(){const view=document.getElementById("cma-view");if(!view)return false;if(view.querySelector(".cmas-sec"))return true;
 const tabs=view.querySelector("#cma-tabs");if(tabs&&!tabs.querySelector('[data-t="advtools"]'))tabs.insertAdjacentHTML("beforeend",'<button type="button" data-t="advtools">Advisor Tools</button>');
 const hero=view.querySelector(".cma-hero");const html=R.cmaSection();
 if(tabs)tabs.insertAdjacentHTML("afterend",html);else if(hero)hero.insertAdjacentHTML("afterend",html);else view.insertAdjacentHTML("afterbegin",html);
 wire(view);return true}
R.enhanceView=enhanceView;
try{if(typeof document!=="undefined"&&!window.__cmasView){window.__cmasView=1;let n=0;const tick=setInterval(()=>{if(enhanceView()||++n>120)clearInterval(tick)},500);window.addEventListener("load",()=>setTimeout(enhanceView,300))}}catch(e){}
/* 2) CMA Course Hub page */
R.banner=()=>`<div class="card cmas-banner" style="padding:8px 12px;border-left:4px solid var(--adv-gold,#b8860b)"><div class="row" style="flex-wrap:wrap;gap:6px;align-items:center"><b class="sm">CMA Advisor tools (formulas &amp; simulations):</b>${TOOLS.map(([id,n])=>`<button class="btn ghost sm" type="button" data-cmasgo="${id}" data-cmasv="calc">${esc(n)}</button>`).join("")}</div></div>`;
function wrapHub(){try{if(typeof PAGE==="undefined"||!PAGE.cmahub||typeof PAGE.cmahub.html!=="function")return false;if(PAGE.cmahub.__cmas)return true;const P=PAGE.cmahub,h=P.html,m=P.mount;P.html=function(...a){return R.banner()+h.apply(this,a)};P.mount=function(...a){const r=m?m.apply(this,a):undefined;try{wire(document.getElementById("view")||document)}catch(e){}return r};P.__cmas=1;
 /* the hub page may already be on screen (defined after this module, rendered before the wrap) */
 if(location.hash==="#cmahub"){const v=document.getElementById("view");if(v&&!v.querySelector(".cmas-banner")){v.insertAdjacentHTML("afterbegin",R.banner());wire(v)}}return true}catch(e){return false}}
R.wrapHub=wrapHub;
try{if(!wrapHub()&&typeof window!=="undefined"){let n=0;const t=setInterval(()=>{if(wrapHub()||++n>120)clearInterval(t)},250);window.addEventListener("DOMContentLoaded",wrapHub);window.addEventListener("load",wrapHub)}}catch(e){}
/* 3) Loan Advisor: CMA Lab tabs get a one-line pointer to the CMA Advisor group */
try{ADV_T.filter(t=>t.g==="CMA Lab"&&!t.__cmas).forEach(t=>{const o=t.o;t.o=function(s){return o.call(this,s)+`<p class="sm cmas-xl" style="margin-top:10px">More CMA tools: ${TOOLS.map(([id,n])=>`<a href="#loanadv" onclick="advGo('${id}');return false">${esc(n)}</a>`).join(" · ")}</p>`};t.__cmas=1})}catch(e){}
})(typeof CMAS!=="undefined"?CMAS:null);
