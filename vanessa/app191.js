/* app191: 2027 Game Plan — core. Persistence in the artifact database (collection "gameplan", one document per area, written one at a
   time per document; a browser copy is kept for views without the database), date helpers, the task model (every task, event, contact
   and KPI carries one line: mlo | npo | lpt), the follow-up queue over existing VANESSA data (ld_leads, pipeline, rq_clients) and the
   draft builders. Nothing here sends, books or posts anything. */
const GP={S:{},_q:{},_sub:false,db:null,ready:false,dbOk:false};
GP.e=s=>(typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])));
GP.getDb=async()=>{if(GP.db)return GP.db;try{let d=null;if(typeof ccDbGet==="function")d=await ccDbGet();if(!d&&window.claude&&typeof window.claude.use==="function")d=await window.claude.use("db");GP.db=d||null}catch(e){GP.db=null}return GP.db};
GP.local=n=>{try{return store.get("gp_"+n,null)}catch(e){return null}};
GP.get=(n,def)=>{const v=GP.S[n]!==undefined?GP.S[n]:GP.local(n);return v==null?def:v};
GP.load=async()=>{if(GP.ready)return;const db=await GP.getDb();GP.dbOk=!!db;
 if(db){try{const s=await db.collection("gameplan").get();(s.docs||[]).forEach(d=>{GP.S[d.id]=d.data()})}catch(e){GP.dbOk=false}
  if(!GP._sub){GP._sub=true;try{db.collection("gameplan").onSnapshot(s=>{let ch=false;(s.docs||[]).forEach(d=>{const v=d.data();if(GP._q[d.id])return;if(JSON.stringify(GP.S[d.id])!==JSON.stringify(v)){GP.S[d.id]=v;ch=true}});
    if(ch&&location.hash==="#gameplan"){const a=document.activeElement;if(!a||!/INPUT|TEXTAREA|SELECT/.test(a.tagName))GP.repaint&&GP.repaint()}},()=>{})}catch(e){}}}
 GP.ready=true};
/* one write at a time per document; the latest value wins */
GP.put=(n,v)=>{GP.S[n]=v;try{store.set("gp_"+n,v)}catch(e){}const q=GP._q[n]||(GP._q[n]={busy:false,next:null});q.next=v;
 const run=async()=>{if(q.busy)return;q.busy=true;try{while(q.next!==null){const val=q.next;q.next=null;const db=await GP.getDb();if(!db)break;try{await db.doc("gameplan/"+n).set(val)}catch(e){GP.err=String(e&&(e.code||e.message)||e)}}}finally{q.busy=false;if(q.next===null)delete GP._q[n]}};run()};
/* dates (local, date-only) */
GP.iso=d=>{const z=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
GP.d=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):null};
GP.today=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
GP.days=(a,b)=>Math.round((b-a)/864e5);
GP.week=t=>{t=t||GP.today();const dow=(t.getDay()+6)%7;const a=new Date(t.getFullYear(),t.getMonth(),t.getDate()-dow);const b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+6);return{a,b}};
GP.fmt=s=>{const d=typeof s==="string"?GP.d(s):s;return d?d.toLocaleDateString("en-US",{month:"short",day:"numeric"}):"—"};
GP.lineName=l=>((GP_PLAN().lines||{})[l]||{}).n||l;
GP.chip=l=>`<span class="gp-chip gp-${GP.e(l)}" data-line="${GP.e(l)}">${GP.e(GP.lineName(l))}</span>`;
/* tasks: every checkable item in the plan, flattened */
GP.tasks=()=>{const P=GP_PLAN(),out=[];const add=(id,t,l,pr,due,src,link)=>{if(id&&!out.some(x=>x.id===id))out.push({id,t,l,pr:pr||8,due:due||"",src,link:link||""})};
 (P.timeline||[]).forEach(([ph,pn,a,b,items])=>items.forEach(([id,t,l,pr,due])=>add(id,t,l,pr,due,pn)));
 (P.pillars||[]).forEach(p=>{(p.groups||[]).forEach(([g,items])=>items.forEach(it=>add(it[0],it[1],p.l,it[3]||p.pr,"",p.id+" · "+g,it[2]))); (p.trackA||[]).forEach(it=>add(it[0],it[1],"npo",p.pr,"",p.id+" · Track A")); (p.trackB||[]).forEach(it=>add(it[0],it[1],"lpt",p.pr,"",p.id+" · Track B"))});
 GP_SEARCH.forEach(([k])=>add("seo_"+k.replace(/\W/g,""),k+" checklist for the webinars","mlo",2,"","Marketing · search & ads"));
 return out};
GP.checks=()=>GP.get("checks",{})||{};
GP.isDone=id=>!!GP.checks()[id];
GP.setDone=(id,v)=>{const c=Object.assign({},GP.checks());if(v)c[id]=GP.iso(GP.today());else delete c[id];GP.put("checks",c)};
GP.focusN=()=>{const n=+GP.get("cfg",{}).focus;return n>=1&&n<=8?n:8};
GP.inFocus=t=>(t.pr||8)<=GP.focusN();
GP.phaseNow=t=>{t=t||GP.today();const P=GP_PLAN();return(P.timeline||[]).find(([,,a,b])=>t>=GP.d(a)&&t<=GP.d(b))||null};
GP.thisWeek=t=>{t=t||GP.today();const W=GP.week(t);return GP.tasks().filter(x=>x.due&&!GP.isDone(x.id)&&GP.inFocus(x)&&GP.d(x.due)<=W.b&&(GP.d(x.due)>=W.a||GP.d(x.due)<t)).sort((a,b)=>a.due.localeCompare(b.due)||a.pr-b.pr)};
GP.progress=()=>{const T=GP.tasks().filter(x=>x.due);const d=T.filter(x=>GP.isDone(x.id)).length;return{done:d,total:T.length,pct:T.length?Math.round(d/T.length*100):0}};
/* follow-up queue over existing VANESSA data, most overdue first */
GP.fu=()=>GP.get("fu",{})||{};
GP.followups=t=>{t=t||GP.today();const F=GP.fu(),out=[];const now=Date.now();
 const touched=k=>F[k]&&F[k].next?GP.d(F[k].next):null;
 let L=[];try{L=store.get("ld_leads",[])||[]}catch(e){}
 (Array.isArray(L)?L:[]).forEach(l=>{if(!l||!l.name)return;const k="ld:"+(l.id||l.name);if(/closed|dead|lost|not interested/i.test(l.outcome||""))return;
  let due=touched(k);if(!due){const base=l.contacted?new Date(l.contacted+3*864e5):new Date((l.ts||now)+5*6e4);due=new Date(base.getFullYear(),base.getMonth(),base.getDate())}
  out.push({k,src:"Lead",name:String(l.name),what:[l.prog,l.src].filter(Boolean).join(" · "),phone:l.phone||"",email:l.email||"",due,why:l.contacted?"Contacted "+new Date(l.contacted).toLocaleDateString()+" — next touch":"Not contacted yet (5-minute standard)",href:"#speed"})});
 let PL=null;try{PL=typeof pipeline!=="undefined"?pipeline:store.get("pipeline",null)}catch(e){}
 if(PL&&typeof PL==="object")Object.entries(PL).forEach(([stage,arr])=>{if(/closed|funded|lost|dead/i.test(stage)||!Array.isArray(arr))return;arr.forEach(c=>{if(!c||!c.n)return;const k="pl:"+stage+":"+c.n;const due=touched(k)||(F[k]&&F[k].seen?GP.d(F[k].seen):t);out.push({k,src:"Pipeline · "+stage,name:String(c.n),what:[c.p,c.v].filter(x=>x&&x!=="—").join(" · "),due,why:F[k]&&F[k].next?"Next touch":"No touch logged yet",href:"#pipeline"})})});
 let R=[];try{R=typeof RQ!=="undefined"?RQ.all():(store.get("rq_clients",[])||[])}catch(e){}
 (Array.isArray(R)?R:[]).forEach(c=>{if(!c||!c.name)return;const k="rq:"+(c.id||c.name);let due=touched(k);let why="Annual review";
  if(!due){const last=GP.d(c.last),cl=GP.d(c.close);if(last)due=new Date(last.getFullYear()+1,last.getMonth(),last.getDate());else if(cl){due=new Date(t.getFullYear(),cl.getMonth(),cl.getDate());if(due>t&&GP.days(t,due)>60)due=new Date(t.getFullYear()-1,cl.getMonth(),cl.getDate());if(due<cl)due=new Date(cl.getFullYear()+1,cl.getMonth(),cl.getDate());why="Closing anniversary / no review logged"}else{due=t;why="No review logged"}}
  else why="Next touch";if(GP.days(t,due)>60)return;out.push({k,src:"Past client",name:String(c.name),what:String(c.prog||"").toUpperCase(),due,why,href:"#reviewq"})});
 out.forEach(x=>{x.l="mlo";x.over=GP.days(x.due,t)});return out.sort((a,b)=>b.over-a.over||a.name.localeCompare(b.name))};
GP.touchFU=(k,days)=>{const F=Object.assign({},GP.fu());const n=new Date(GP.today().getTime()+(days||7)*864e5);F[k]={at:GP.iso(GP.today()),next:GP.iso(n)};GP.put("fu",F)};
/* weekly cadence touch counter */
GP.cad=t=>{t=t||GP.today();const C=GP_PLAN().cadence||{};const d=t.getDay();const c=C[d];return c?{day:d,t:c[0],d:c[1],goal:c[2]}:null};
GP.touches=t=>{const T=GP.get("touch",{})||{};return+T[GP.iso(t||GP.today())]||0};
GP.addTouch=(n,t)=>{const T=Object.assign({},GP.get("touch",{})||{});const k=GP.iso(t||GP.today());T[k]=Math.max(0,(+T[k]||0)+n);GP.put("touch",T)};
/* trackers: rows live in gameplan/t_<id>; first view seeds from the plan (planned items only, never invented facts) */
GP.rows=(id,seed)=>{const v=GP.get("t_"+id,null);if(v&&Array.isArray(v.rows))return v.rows;return(seed||[]).map((r,i)=>Object.assign({_id:id+"_"+i},r))};
GP.setRows=(id,rows)=>GP.put("t_"+id,{rows,at:Date.now()});
/* required compliance lines for copy */
GP.req=l=>{const L=[];if(l==="mlo"){L.push(`Steven Shearrill, NMLS ${GP_LIC.nmls} · ${GP_LIC.co}, NMLS ${GP_LIC.coNmls} · Equal Housing Opportunity.`,"Not affiliated with or endorsed by the U.S. Department of Veterans Affairs or any government agency.","Any rate shown is quoted with its APR. Illustrative, not a quote — not a commitment to lend; subject to credit approval and program guidelines.")}
 else if(l==="npo"){L.push("Nonprofit education only — no loan products are offered, and nothing here is a solicitation for any lender or agent.","Program perks are available to every member regardless of which lender or agent they choose.","Donations go to the nonprofit only; donors receive recognition, never referrals or business in exchange. Illustrative, not a quote.")}
 else{L.push(`Recruiting information from a licensed real estate agent (DRE ${GP_LIC.dre}). You are free to choose any brokerage.`,"Scholarships and nonprofit programs are never conditioned on joining any brokerage. Revenue-share/sponsorship terms are set by the brokerage — ask for current documents.","Illustrative, not a quote.")}
 return L};
GP.REQ_ALL=["NMLS "+GP_LIC.nmls,"Equal Housing Opportunity","Not affiliated with or endorsed by the U.S. Department of Veterans Affairs","APR","Illustrative, not a quote"];
/* outreach drafts (copy only) */
GP.draft=(kind,org,contact,extra)=>{const P=GP_PLAN();org=String(org||"").trim()||"[Organization]";contact=String(contact||"").trim()||"[Name]";kind=kind||"partner";
 const M={sponsor:{l:"npo",s:`Sponsorship invitation — ${P.lines.npo.n}`,b:`Hi ${contact},\n\nI'm reaching out on behalf of the ${P.lines.npo.n}, a community nonprofit serving active duty, veterans and hometown heroes with free homebuyer education, financial literacy classes and career-pathway scholarships.\n\nWe'd be honored to have ${org} consider a sponsorship. Tiers (Presenting, Education, Scholarship, Event, Community Partner) come with recognition only: event signage, newsletter mentions and our annual impact report. Our one-page impact budget shows exactly what each gift funds (families served, workshops, scholarships).\n\nAll gifts go to the nonprofit. Sponsors receive recognition — no referrals, loan volume or business of any kind in exchange.\n\nCould we find 20 minutes to share the impact budget?\n\nWith gratitude,\nSteven Shearrill\n${P.lines.npo.n}`},
  partner:{l:"mlo",s:`Coffee + Scenarios — ${org}`,b:`Hi ${contact},\n\nI'm Steven Shearrill, a mortgage loan originator with ${GP_LIC.co} and a retired Navy Chief. I work with realtors, CPAs, planners and advisors in Temecula, Murrieta and San Diego.\n\nWould you be open to a 30-minute "Coffee + Scenarios" meeting? I'll bring a one-page guide on how mortgage strategy fits your clients' plans (VA, DSCR, reverse, refinance timing), and you tell me what your clients run into.\n\nNo referral fees or anything of value is offered or expected for referrals; any co-marketing is paid at fair market value for what each side actually provides.\n\nThanks,\nSteven`},
  church:{l:"npo",s:`Free financial literacy classes for your members — ${P.lines.npo.n}`,b:`Hi ${contact},\n\nThe ${P.lines.npo.n} offers free, neutral financial literacy classes (credit, budgeting and homebuying basics) taught by trained volunteers, in person or on Zoom.\n\nWe'd love for ${org} to consider endorsing and hosting a class for your members. Content is non-sales: no loan products are offered, and members are welcome to use any lender or agent they choose.\n\nCould we talk about a date this spring?\n\nWarmly,\nSteven Shearrill\n${P.lines.npo.n}`},
  university:{l:"npo",s:`Career pathway scholarship — ${org}`,b:`Hi ${contact},\n\nThe ${P.lines.npo.n} funds career-pathway scholarships for California real estate pre-licensing courses. We'd like ${org} to help promote the scholarship to students (guest speaking, club sponsorship or a career-fair table).\n\nThe scholarship is open to all qualified applicants, selected by neutral criteria and an independent committee. It is not conditioned on joining any brokerage or team.\n\nWould a short call work in the next few weeks?\n\nThank you,\nSteven Shearrill\n${P.lines.npo.n}`},
  infosession:{l:"lpt",s:`Real estate career info session — separate event`,b:`Hi ${contact},\n\nI'm hosting a separate real estate career info session for students who are licensed or studying for the California exam. I'll share how my team trains and mentors new agents and how the LPT Realty model works, including how revenue share and sponsorship work so there are no surprises.\n\nThis is a recruiting event, separate from any nonprofit program or scholarship — attending (or not) has no effect on any scholarship, and you are free to choose any brokerage.\n\nBest,\nSteven Shearrill`}};
 const m=M[kind]||M.partner;const body=`DRAFT — copy only. Nothing is sent from VANESSA.\nLine of business: ${GP.lineName(m.l)}\nSubject: ${m.s}\n\n${m.b}${extra?"\n\n"+String(extra).slice(0,600):""}\n\n— — —\n${GP.req(m.l).join("\n")}`;
 return{kind,line:m.l,lineName:GP.lineName(m.l),subject:m.s,body,draftOnly:true,sent:false}};
/* calendar draft (.ics text only, never sent or booked) */
GP.ics=(title,date,time,mins,note)=>{const d=String(date||GP.iso(GP.today())).replace(/-/g,""),t=String(time||"10:00").replace(":","")+"00";const st=d+"T"+t;const e=new Date(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6,8),+t.slice(0,2),+t.slice(2,4)+(+mins||30));const z=n=>String(n).padStart(2,"0");const en=e.getFullYear()+z(e.getMonth()+1)+z(e.getDate())+"T"+z(e.getHours())+z(e.getMinutes())+"00";
 return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//VANESSA//Game Plan draft//EN","BEGIN:VEVENT","UID:gp-"+Date.now()+"@vanessa","DTSTART:"+st,"DTEND:"+en,"SUMMARY:"+String(title||"Consultation (DRAFT)").replace(/[\r\n]/g," "),"DESCRIPTION:DRAFT — not sent. "+String(note||"").replace(/[\r\n]+/g," "),"STATUS:TENTATIVE","END:VEVENT","END:VCALENDAR"].join("\r\n")};
GP.BOOK=[["Discovery call","https://tidycal.com/stevenshearrill/discovery-call"],["VA loan pre-qual","https://tidycal.com/stevenshearrill/va-loan-prequal"],["Home seller consultation","https://tidycal.com/stevenshearrill/home-seller-consultation"],["Realtor & partner intro","https://tidycal.com/stevenshearrill/partner-intro"]];
GP.copy=async txt=>{try{await navigator.clipboard.writeText(txt);toast("Copied — nothing was sent")}catch(e){const ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");toast("Copied — nothing was sent")}catch(_){toast("Select the text and copy it")}ta.remove()}};
/* page id helpers for cross-links */
GP.pg=id=>{try{if(id==="mwp"){const k=Object.keys(TITLES).find(k=>/mortgage wealth/i.test(TITLES[k])&&PAGE[k]);return k||(PAGE.wealthlab?"wealthlab":"loanadv")}return PAGE[id]?id:null}catch(e){return null}};
GP.pgName=id=>{const k=GP.pg(id);return k?(TITLES[k]||k):""};
