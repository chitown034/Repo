/* app106: Health-sweep fixes (v155, 2026-12-20) — found by visiting every page and tab at 1280px light and 390px dark.
   1. Phone layout (390px): long-option <select>s, 2-column .form grids, long words in list items and <code>, and the 14-day runs
      chart on Runbooks › Ops metrics pushed the page sideways. CSS only; nothing is hidden.
   2. Navigation: four pages were listed twice in the sidebar (Best Loan Finder, AI Coverage Command, Integration Hub, Service
      Excellence each had a second copy in Operate). Each page now appears once, in its topical section; Favorites still pin any page.
      Runs right before boot() builds the nav, so it also covers entries added by modules that load after this one. */
(function(){
 if(!document.getElementById("app106css")){const s=document.createElement("style");s.id="app106css";s.textContent=`
#view select{max-width:100%}
#view .row>label{max-width:100%}
#view code{overflow-wrap:anywhere}
@media(max-width:760px){
 #view .form{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 #view .form>*{min-width:0}
 #view .form input,#view .form select,#view .form textarea{max-width:100%;min-width:0}
 #view li{overflow-wrap:anywhere}
 #view div[style*="align-items:flex-end;gap:4px;height:120px"]{overflow-x:auto}
}`;document.head.appendChild(s)}
 window.navDedupe=function(){if(typeof PAGES==="undefined")return 0;const where={};
  PAGES.forEach((g,gi)=>(g[1]||[]).forEach(x=>{(where[x[0]]=where[x[0]]||[]).push(gi)}));let n=0;
  for(const [id,gs] of Object.entries(where)){if(gs.length<2)continue;const keep=gs.find(gi=>PAGES[gi][0]!=="Operate")??gs[0];
   PAGES.forEach((g,gi)=>{if(gi===keep)return;const i=g[1].findIndex(x=>x[0]===id);if(i>=0){g[1].splice(i,1);n++}});
   const k=PAGES[keep][1];const fi=k.findIndex(x=>x[0]===id),li=k.map(x=>x[0]).lastIndexOf(id);if(li!==fi){k.splice(li,1);n++}}
  return n};
 if(typeof boot==="function"&&!boot.__dedupe){const b0=boot;boot=function(){try{navDedupe()}catch(e){}return b0.apply(this,arguments)};boot.__dedupe=1}
})();
