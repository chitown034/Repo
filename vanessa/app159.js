/* app159: Economic Reports guide — registration. Extends AI tool adv_econ_reports to answer "how do I read X / what does X mean / when is X"
   (inputs q, ask), adds search routes, ⌘K action, Elite/What's-new entries and tab keywords. Educational only: no forecasts, no consensus invented. */
(function(){try{
 const T=typeof ADV_T!=="undefined"&&ADV_T.find(x=>x.id==="econreports");
 if(T&&!/how to read/.test(T.kw))T.kw+=" how to read interpret what does it mean glossary saar diffusion index core headline consensus surprise revisions release day playbook chicago pmi kansas city richmond dallas fed survey adp challenger nfib wholesale inventories business inventories factory orders senior loan officer sloos fannie mae esr nar affordability corelogic ice mortgage monitor realtor.com inventory car california association of realtors regional cpi los angeles san francisco san diego riverside edd unemployment";
 if(typeof SEARCH_ROUTES!=="undefined"&&!SEARCH_ROUTES.__econg){SEARCH_ROUTES.__econg=1;
  const go=()=>store.set("adv_tab","econreports");
  SEARCH_ROUTES.unshift([/^(how (do i|to) read|how to interpret|interpret(ing)?|what does (the )?.+ (report )?mean|what is (saar|core|a diffusion index|nonfarm payrolls|birth[- ]death|term premium|breakeven|mbs|a basis point)|economic (reports? )?(guide|primer|glossary)|econ(omic)? glossary|glossary of economic|release[- ]day playbook|economic reports? (explained|meaning)|reading economic data|which (reports?|economic data) move mortgage rates)/i,{hash:"loanadv",pre:go}])}
 if(typeof AP_ACTIONS!=="undefined"){[["Loan Advisor › Economic Reports guide (how to read · what it means)","econreports"],["Loan Advisor › Release-day playbook","econreports"]].forEach(([t,id])=>{if(!AP_ACTIONS.some(a=>a.t===t))AP_ACTIONS.push({t,k:"Action",run:()=>advGo(id)})})}
 if(typeof ADV_ELITE!=="undefined"&&!ADV_ELITE.some(x=>/how to read/.test(x[0])))ADV_ELITE.push(["Economic reports guide — "+ECO.R.length+" reports: when released, how to read, what it means","econreports"]);
 if(typeof LX_NEW!=="undefined")LX_NEW.push(["econreports","Economic reports guide: how to read & what it means"]);
}catch(e){}})();
if(typeof PB_TOOLS==="function"&&!PB_TOOLS.__econg){const t1=PB_TOOLS;
 ECO.answer=(q,ask,max)=>{const R=ECO.find(q).slice(0,max||3);const ql=String(q||"").toLowerCase();ask=ask||(/^when\b|release|come out|date/.test(ql)?"when":/read|interpret/.test(ql)?"read":/mean|what is|what's|why/.test(ql)?"means":"all");
  const G=ECO.GLOSS.filter(([t])=>{const tl=t.toLowerCase();return ql.includes(tl)||tl.split(/[ (/]/).some(w=>w.length>3&&ql.includes(w))}).map(([term,definition])=>({term,definition}));
  return{ask,reports:R.map(r=>{const g=ECO.guide(r.id);const nx=ECO.next(r.id);const o={id:r.id,name:r.n,agency:r.ag,category:r.cat,source:r.url||null};
   if(ask==="when"||ask==="all")Object.assign(o,{releaseRule:ECO.ruleTxt(r),time:ECO.tz(r.t),pattern:r.pat,patternSource:r.patSrc,next:nx?{date:nx.d,status:nx.st==="c"?"confirmed (agency schedule)":"projected by rule — check the agency calendar"}:"⚑ no verified date"});
   if(ask==="read"||ask==="all")Object.assign(o,{lookAtFirst:g.first,seasonalAdjustment:g.sa,revisions:g.rev,quirks:g.quirks||null,consensus:g.consensus,hotCoolRule:g.hotRule,trend:ECO.trail(ECO.reading(r.id)),workedExample:ECO.example(r.id)||"⚑ no reading in the database"});
   if(ask==="means"||ask==="all")Object.assign(o,{meaning:g.mean+" "+g.what,whyRatesReact:g.chain,hotter:g.hot,cooler:g.cool,sensitivity:g.sens,sensitivityRule:g.sensTxt,talkTrackDraft:ECO.talk(r.id)});
   return o}),glossary:G,playbook:/playbook|lock|float|release day/.test(ql)?ECO.PLAYBOOK.map(([h,t])=>({step:h,guidance:t})):undefined,
   note:"Educational. No rate predictions; no consensus figures are supplied (user-entered only, ⚑). Rates illustrative, not a quote; APR applies. Client text is DRAFT — nothing is sent."}};
 PB_TOOLS=()=>t1().map(t=>{if(t.name!=="adv_econ_reports")return t;const ex0=t.execute;return Object.assign({},t,{
  description:t.description+" Also answers questions: pass q (e.g. 'how do I read the jobs report', 'what does PCE mean', 'when is CPI', 'what is SAAR') and optional ask (when|read|means|all) to get the plain-English release rule with ET/PT time and next date (confirmed/projected), how to read it (first number, SA, revisions, quirks, consensus vs surprise, hot/cool vs trailing average), what it means for mortgage rates, a DRAFT talk track and glossary hits.",
  inputSchema:{type:"object",properties:Object.assign({},t.inputSchema.properties,{q:{type:"string"},ask:{type:"string",enum:["when","read","means","all"]}})},
  execute:async i=>{i=i||{};if(i.q){const a=ECO.answer(i.q,i.ask);if(a.reports.length||a.glossary.length||a.playbook)return a;return Object.assign(await ex0(i),{q:i.q,matched:"no report or glossary term matched — showing the calendar"})}return ex0(i)}})});
 PB_TOOLS.__econg=1;PB_TOOLS.__rfx=1}
