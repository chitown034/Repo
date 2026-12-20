/* app99: Agent Partner Intel (v153, 2026-12-20) — referral-partner intelligence inside VANESSA (#agentintel, nav group "Referral Partners").
   Port of the standalone page https://claude.ai/artifact/1Jfg85DovAgjcsBYtyomKs; the same core also runs in the Command Deck.
   Data: VANESSA's artifact database, collections api_imports, api_rows, api_manual, api_agents, api_settings/main, api_alertstate/main;
   browser-storage fallback under vanessa.api_store_v1. Each dashboard keeps its own copy — Export/Import data (JSON) moves it.
   Never invents agent or LO production; never weighs LO compensation; drafts only (nothing sent); RESPA Section 8 caution kept. */
/* Agent Partner Intel — embeddable core (2026-12-20). Ported from the standalone page
/* Agent Partner Intel — embeddable core (2026-12-20). Ported from the standalone page
   https://claude.ai/artifact/1Jfg85DovAgjcsBYtyomKs so it runs inside VANESSA (#agentintel) and the Command Deck.
   Referral-partner tracker for Steven Shearrill (NMLS 2449246, Patriot Pacific Financial Corp NMLS 1921615, CA DRE 01988316):
   CSV import (MLS closed sales, listings/open houses, agent roster) or manual entry → agent production, wallet share,
   competing loan officers, alert queue (competitor · prospect · listing/open house · connect · congrats), agent snapshot,
   call / email / co-marketing / social DRAFTS (copy only — nothing is sent), CSV export, a clearly labelled fictional demo,
   and Export/Import data (JSON) so the same data can be moved between the three copies (artifacts can't share a database).
   Rules: never invents agent or loan-officer production (only what is imported or typed); never weighs LO compensation;
   co-marketing drafts carry the RESPA Section 8 caution; drafts carry NMLS / DRE / Equal Housing lines.
   Storage: the host's artifact database (collections prefixed api_) when granted, else this browser's storage.
   Everything lives inside one closure; the host calls APIntelCore(cfg) and then .attach(element). */
window.APIntelCore=window.APIntelCore||function(cfg){
cfg=Object.assign({ls:'api.',host:'this dashboard',toast:null,vars:'',others:[]},cfg||{});
let R=null;                                   // the mounted root element
const $=s=>R?R.querySelector(s):null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const toDate=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=toDate(s);d.setDate(d.getDate()+n);return ymd(d)};
const daysBetween=(a,b)=>Math.round((toDate(b)-toDate(a))/864e5);
const fmtDate=s=>s?toDate(s).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'—';
const fmtTime=iso=>{try{return new Date(iso).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return iso}};
const money=v=>v?'$'+(v>=1e6?(v/1e6).toFixed(v>=1e7?1:2)+'M':v>=1e3?Math.round(v/1e3)+'K':Math.round(v)):'—';
const moneyFull=v=>v?'$'+Math.round(v).toLocaleString('en-US'):'—';
const pct=v=>isFinite(v)?Math.round(v*100)+'%':'—';
const slug=s=>(String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120))||'x';
const cleanName=s=>String(s||'').replace(/\s+/g,' ').trim();
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const lsGet=(k,d)=>{try{const v=localStorage.getItem(cfg.ls+k);return v?JSON.parse(v):d}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(cfg.ls+k,JSON.stringify(v));return true}catch(e){return false}};
const C={imports:'api_imports',rows:'api_rows',manual:'api_manual',agents:'api_agents',settings:'api_settings',alertstate:'api_alertstate'};

/* ---------- field definitions ---------- */
const TF=[
 ['la','Listing agent',['listagentfullname','listingagentname','listingagentfullname','listingagent','listagentname','listagent','sellersagent','selleragent','laname']],
 ['lof','Listing brokerage',['listofficename','listingofficename','listingoffice','listoffice','listingbrokerage','listbrokerage','sellerbrokerage','listingfirm']],
 ['ba','Buyer agent',['buyeragentfullname','buyeragentname','buyersagentname','buyersagent','buyeragent','sellingagentfullname','sellingagentname','sellingagent','buyagent','coopagent','baname']],
 ['bof','Buyer brokerage',['buyerofficename','buyersofficename','buyeroffice','buyersbrokerage','buyerbrokerage','sellingofficename','sellingoffice','buyoffice']],
 ['lnd','Lender / company',['lendername','lendercompany','mortgagecompany','mortgagelender','lender','financecompany']],
 ['lo','Loan officer',['loanofficername','loanofficer','loname','=lo','=mlo','originatorname','originator']],
 ['p','Price',['closeprice','closedprice','soldprice','saleprice','salesprice','listprice','currentprice','price']],
 ['cd','Close date',['closedate','closingdate','solddate','closeddate','=coe','settlementdate','recordingdate']],
 ['lt','Loan type',['loantype','buyerfinancing','financingtype','financing','financetype','=terms']],
 ['ad','Address',['streetaddress','fulladdress','propertyaddress','unparsedaddress','address']],
 ['ci','City',['city','municipality']],
 ['st','Status',['standardstatus','mlsstatus','status']],
 ['oh','Open house date',['openhousedate','openhousestart','openhouse','ohdate','ohstart']],
 ['ld','List date',['listingcontractdate','listdate','listingdate','onmarketdate']],
 ['mls','MLS #',['mlsnumber','mlsno','listingid','mlsid','=mls']]];
const RF=[
 ['ag','Agent name',['agentfullname','agentname','membername','memberfullname','fullname','=agent','=name']],
 ['of','Brokerage',['officename','brokeragename','brokerage','=office','company','firm']],
 ['ci','City',['city','officecity']],
 ['u','Units / sides',['totalunits','totalsides','closedunits','units','sides','transactions']],
 ['v','Volume ($)',['totalvolume','closedvolume','salesvolume','volume']],
 ['lu','List-side units',['listunits','listsides','listingsides','listingunits']],
 ['bu','Buy-side units',['buyunits','buysides','buyersides','sellingsides','buyerunits']],
 ['ph','Phone',['mobilephone','cellphone','phone','mobile','cell']],
 ['em','Email',['email']],
 ['lic','License #',['licensenumber','license','=dre','drenumber']]];
const KINDS={t:'Closed transactions',l:'Listings & open houses',r:'Agent roster / production'};
const NAMEISH=new Set(['la','ba','ag','lo']);
const norm=h=>String(h).toLowerCase().replace(/[^a-z0-9]/g,'');
function guessMap(headers,fields){
  const nh=headers.map(norm),used=new Set(),m={};
  const order=[...fields].sort((a,b)=>(/of$/.test(b[0])?1:0)-(/of$/.test(a[0])?1:0));
  for(const [k,,syn] of order){
    let hit=-1;
    for(const s of syn){
      const ex=s[0]==='=',t=ex?s.slice(1):s;
      hit=nh.findIndex((h,i)=>!used.has(i)&&(ex?h===t:h.includes(t))&&!(NAMEISH.has(k)&&(/(email|phone|id$|key$|license|mui|brokerage)/.test(h)||(k!=='lo'&&/office/.test(h)))));
      if(hit>=0)break;
    }
    if(hit>=0){used.add(hit);m[k]=headers[hit]}
  }
  return m;
}
function guessKind(headers){
  const g=guessMap(headers,TF),r=guessMap(headers,RF);
  if(!g.cd&&(r.u||r.v)&&r.ag)return 'r';
  if(!g.cd&&(g.oh||g.st||g.ld))return 'l';
  return 't';
}

/* ---------- CSV ---------- */
function parseCSV(text){
  text=text.replace(/^\uFEFF/,'');
  const first=text.slice(0,text.indexOf('\n')>0?text.indexOf('\n'):text.length);
  const cnt=c=>first.split(c).length;
  const dl=[',','\t',';','|'].sort((a,b)=>cnt(b)-cnt(a))[0];
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&f==='')q=true;
    else if(c===dl){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[]}
    else f+=c;
  }
  row.push(f);if(row.some(x=>x.trim()!==''))rows.push(row);
  if(!rows.length)return {headers:[],data:[]};
  const headers=rows[0].map((h,i)=>h.trim()||('Column '+(i+1)));
  const data=rows.slice(1).map(r=>{const o={};headers.forEach((h,i)=>o[h]=(r[i]??'').trim());return o});
  return {headers,data};
}
function parseDate(v){
  v=String(v||'').trim();if(!v)return '';
  let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+pad(+m[2])+'-'+pad(+m[3]);
  m=v.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if(m){let y=+m[3];if(y<100)y+=y>70?1900:2000;return y+'-'+pad(+m[1])+'-'+pad(+m[2])}
  m=v.match(/^(\d{4})(\d{2})(\d{2})$/);if(m)return m[1]+'-'+m[2]+'-'+m[3];
  const d=new Date(v);return isNaN(d)?'':ymd(d);
}
const parseNum=v=>{const n=parseFloat(String(v||'').replace(/[$,\s]/g,''));return isFinite(n)?n:0};
function loanType(v){
  const s=String(v||'').toLowerCase();if(!s)return '';
  if(/\bva\b|veteran/.test(s))return 'VA';if(/fha/.test(s))return 'FHA';if(/usda|rural/.test(s))return 'USDA';
  if(/jumbo/.test(s))return 'Jumbo';if(/cash/.test(s))return 'Cash';if(/conv|convent|fannie|freddie/.test(s))return 'Conventional';
  if(/seller|owner carry|private|hard/.test(s))return 'Private/Seller';if(/1031|exchange/.test(s))return 'Exchange';return 'Other';
}
const statusClass=(st,cd)=>{const s=String(st||'').toLowerCase();
  if(/sold|closed|clsd|settled|recorded/.test(s))return 'closed';
  if(/pend|contract|escrow|contingent|ucb|backup/.test(s))return 'pending';
  if(/active|coming|new|open|for sale/.test(s))return 'active';
  if(/expired|cancel|withdrawn|terminated|off/.test(s))return 'off';
  return cd?'closed':'active';};

/* ---------- state ---------- */
const DEFAULT_SETTINGS={myLOs:['Steven Shearrill'],name:'Steven Shearrill',title:'Mortgage Loan Officer',phone:'',email:'',web:'',snoozeDays:7,compDays:180,mappings:{}};
const S={imports:{},chunks:{},manual:{},meta:{},settings:{...DEFAULT_SETTINGS},alerts:{},demo:null,ready:false,mode:'connecting',ver:0};
const UI=Object.assign({tab:'alerts',q:'',city:'',office:'',range:'12m',partnerOnly:false,minUnits:0,sort:{k:'vol',d:-1},atype:'all',aview:'open',wallAll:false,loPartners:true,loSort:{k:'n',d:-1},show:200},lsGet('api_ui',{}));
const saveUI=()=>lsSet('api_ui',{tab:UI.tab,range:UI.range,partnerOnly:UI.partnerOnly,atype:UI.atype,wallAll:UI.wallAll,loPartners:UI.loPartners,sort:UI.sort});

/* ---------- persistence ---------- */
let db=null;const queues={};
function q(path,fn){const p=(queues[path]||Promise.resolve()).then(fn,fn);queues[path]=p.catch(()=>{});return p}
function dbErr(e){const c=e&&e.code;toast(c==='quota_exceeded'?'Storage is full — delete an old import on the Data tab, then try again.':c==='not_granted'||c==='revoked'?'You can view this page but not save changes to it.':'Could not save: '+(e&&e.message||'unknown error'))}
function localSave(){if(S.mode!=='local')return;if(!lsSet('api_store_v1',{imports:S.imports,chunks:S.chunks,manual:S.manual,meta:S.meta,settings:S.settings,alerts:S.alerts}))toast('This browser could not hold that much data. Open the dashboard from claude.ai to save it to your account.')}
const Store={
  async putImport(imp,rows,onProg){
    const size=300,n=Math.ceil(rows.length/size)||1;imp.chunks=n;
    if(S.mode==='local'){for(let i=0;i<n;i++)S.chunks[imp.id+'-'+i]={imp:imp.id,rows:rows.slice(i*size,(i+1)*size)};S.imports[imp.id]=imp;localSave();bump();return}
    for(let i=0;i<n;i++){onProg&&onProg(i,n);await db.collection(C.rows).doc(imp.id+'-'+i).set({imp:imp.id,rows:rows.slice(i*size,(i+1)*size)})}
    await db.collection(C.imports).doc(imp.id).set(imp);
  },
  async delImport(imp){
    if(S.mode==='local'){delete S.imports[imp.id];for(let i=0;i<(imp.chunks||1);i++)delete S.chunks[imp.id+'-'+i];localSave();bump();return}
    await db.collection(C.imports).doc(imp.id).delete();
    for(let i=0;i<(imp.chunks||1);i++)await db.collection(C.rows).doc(imp.id+'-'+i).delete();
  },
  async putManual(r){if(S.mode==='local'){S.manual[r.id]=r;localSave();bump();return}await q('manual/'+r.id,()=>db.collection(C.manual).doc(r.id).set(r))},
  async delManual(id){if(S.mode==='local'){delete S.manual[id];localSave();bump();return}await q('manual/'+id,()=>db.collection(C.manual).doc(id).delete())},
  async putMeta(sl,m){S.meta[sl]=m;if(S.mode==='local'){localSave();bump();return}await q('agents/'+sl,()=>db.collection(C.agents).doc(sl).set(m))},
  async putSettings(){if(S.mode==='local'){localSave();bump();return}const body=JSON.parse(JSON.stringify(S.settings));await q('settings/main',()=>db.doc(C.settings+'/main').set(body))},
  async putAlerts(){if(S.mode==='local'){localSave();bump();return}const body={s:JSON.parse(JSON.stringify(S.alerts))};await q('alertstate/main',()=>db.doc(C.alertstate+'/main').set(body))}
};
function safe(p){return Promise.resolve(p).catch(e=>{dbErr(e);throw e})}

let rt=0;
function bump(){S.ver++;cancelAnimationFrame(rt);rt=requestAnimationFrame(render)}

let connecting=null;
function connect(){if(connecting)return connecting;connecting=(async()=>{
  const local=()=>{S.mode='local';const v=lsGet('api_store_v1',null);if(v){Object.assign(S,{imports:v.imports||{},chunks:v.chunks||{},manual:v.manual||{},meta:v.meta||{},alerts:v.alerts||{}});S.settings={...DEFAULT_SETTINGS,...(v.settings||{})}}S.ready=true;bump()};
  let d=null;
  try{d=cfg.getDb?await cfg.getDb():(window.claude&&typeof window.claude.use==='function'?await window.claude.use('db'):null)}catch(e){d=null}
  if(!d){local();return}
  db=d;S.mode='db';
  const want=new Set(['imports','rows','manual','agents','settings','alertstate']);const got=new Set();
  const timer=setTimeout(()=>{if(!S.ready){S.ready=true;S.stale=true;bump()}},10000);
  const done=(k,snap)=>{if(!(snap&&snap.metadata&&snap.metadata.fromCache))got.add(k);if(got.size===want.size){clearTimeout(timer);S.ready=true;S.stale=false}bump()};
  const onErr=k=>e=>{got.add(k);if(got.size===want.size){clearTimeout(timer);S.ready=true}S.err=(e&&e.message)||'error';bump()};
  const coll=(k,apply)=>{try{db.collection(C[k]).onSnapshot(s=>{const o={};for(const x of s.docs)o[x.id]=x.data();apply(o);done(k,s)},onErr(k))}catch(e){onErr(k)(e)}};
  coll('imports',o=>S.imports=o);
  coll('rows',o=>S.chunks=o);
  coll('manual',o=>S.manual=o);
  coll('agents',o=>S.meta=o);
  try{db.doc(C.settings+'/main').onSnapshot(s=>{if(s.exists)S.settings={...DEFAULT_SETTINGS,...s.data()};done('settings',s)},onErr('settings'))}catch(e){onErr('settings')(e)}
  try{db.doc(C.alertstate+'/main').onSnapshot(s=>{if(s.exists)S.alerts={...(s.data().s||{})};done('alertstate',s)},onErr('alertstate'))}catch(e){onErr('alertstate')(e)}
})();return connecting}

/* ---------- derive ---------- */
let D=null,Dver=-1;
function isMine(lo){const s=(lo||'').toLowerCase();if(!s)return false;return (S.settings.myLOs||[]).some(n=>n&&s.includes(n.toLowerCase().trim()))}
function allRows(){
  if(S.demo)return S.demo;
  const deals=[],roster=[];
  for(const c of Object.values(S.chunks)){const imp=S.imports[c.imp];if(!imp)continue;for(const r of c.rows||[]){(r.k==='r'?roster:deals).push({...r,src:imp.id})}}
  for(const r of Object.values(S.manual))deals.push({...r,src:'manual'});
  return {deals,roster};
}
function derive(){
  if(Dver===S.ver&&D)return D;
  const t=today(),{deals,roster}=allRows();
  for(const r of deals){r.sc=statusClass(r.st,r.cd);r.mine=isMine(r.lo||r.lnd);r.lt2=loanType(r.lt);r.date=r.cd||r.oh||r.ld||''}
  const agents={};
  const ag=(name,office,city)=>{name=cleanName(name);if(!name)return null;const k=slug(name);const a=agents[k]||(agents[k]={k,name,offices:{},cities:{},deals:[],ros:null});if(office)a.offices[office]=(a.offices[office]||0)+1;if(city)a.cities[city]=(a.cities[city]||0)+1;return a};
  for(const r of deals){
    const a1=ag(r.la,r.lof,r.ci);if(a1)a1.deals.push({r,side:'L'});
    const a2=ag(r.ba,r.bof,r.ci);if(a2&&a2!==a1)a2.deals.push({r,side:'B'});else if(a2&&a2===a1)a1.deals[a1.deals.length-1].side='D';
  }
  for(const r of roster){const a=ag(r.ag,r.of,r.ci);if(a)a.ros=r}
  for(const [k,m] of Object.entries(S.meta)){if(m&&m.name&&!agents[k])ag(m.name,m.office,m.city)}
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]||'';
  for(const a of Object.values(agents)){
    const m=S.meta[a.k]||{};a.meta=m;
    a.office=m.office||top(a.offices)||(a.ros&&a.ros.of)||'';a.city=m.city||top(a.cities)||(a.ros&&a.ros.ci)||'';
    a.deals.sort((x,y)=>(y.r.date||'').localeCompare(x.r.date||''));
    a.myAll=a.deals.filter(d=>d.r.sc==='closed'&&d.r.mine).length;
    a.partner=m.partner===true||(m.partner!==false&&a.myAll>0);
    a.watch=!!m.watch;
    a.last=a.deals[0]?.r.date||'';
    a.active=a.deals.filter(d=>d.r.sc==='active'&&(d.side!=='B'));
  }
  D={t,deals,roster,agents,list:Object.values(agents)};
  D.partners=D.list.filter(a=>a.partner);
  D.alerts=computeAlerts(D);
  Dver=S.ver;return D;
}
function rangeStart(r,t){if(r==='12m')return addDays(t,-365);if(r==='ytd')return t.slice(0,4)+'-01-01';if(r==='24m')return addDays(t,-730);return '0000'}
function stats(a,from){
  const c=a.deals.filter(d=>d.r.sc==='closed'&&(d.r.cd||'')>=from);
  const o={units:0,vol:0,L:0,B:0,loans:{},los:{},fin:0,mine:0,prices:[],co:{}};
  for(const d of c){const r=d.r,n=d.side==='D'?2:1;o.units+=n;o.vol+=(r.p||0)*n;if(d.side==='L'||d.side==='D')o.L++;if(d.side==='B'||d.side==='D')o.B++;if(r.p)o.prices.push(r.p);
    if(r.lt2)o.loans[r.lt2]=(o.loans[r.lt2]||0)+1;
    const lo=cleanName(r.lo||r.lnd);if(lo&&r.lt2!=='Cash'){o.fin++;if(r.mine)o.mine++;const x=o.los[lo]||(o.los[lo]={n:0,vol:0,lnd:r.lnd,mine:r.mine});x.n++;x.vol+=r.p||0}
    const other=d.side==='L'?r.ba:d.side==='B'?r.la:'';if(other&&cleanName(other))o.co[cleanName(other)]=(o.co[cleanName(other)]||0)+1}
  if(!c.length&&a.ros&&from<=rangeStart('12m',today())){o.units=a.ros.u||0;o.vol=a.ros.v||0;o.L=a.ros.lu||0;o.B=a.ros.bu||0;o.fromRoster=true}
  o.avg=o.prices.length?o.prices.reduce((s,x)=>s+x,0)/o.prices.length:(o.units?o.vol/o.units:0);
  o.share=o.fin?o.mine/o.fin:NaN;
  o.topLoans=Object.entries(o.loans).sort((a,b)=>b[1]-a[1]);
  o.topLOs=Object.entries(o.los).sort((a,b)=>b[1].n-a[1].n);
  return o;
}
const median=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const LOANS=['Conventional','FHA','VA','USDA','Jumbo','Cash','Other'];
const mixVec=loans=>{const t=Object.values(loans).reduce((s,x)=>s+x,0)||1;return LOANS.map(k=>(loans[k]||0)/t)};
const cos=(a,b)=>{let d=0,x=0,y=0;for(let i=0;i<a.length;i++){d+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}return x&&y?d/Math.sqrt(x*y):0};

/* ---------- alerts ---------- */
function computeAlerts(D){
  const t=D.t,out=[],y=t.slice(0,4),from12=addDays(t,-365),fromComp=addDays(t,-(S.settings.compDays||180));
  const name=a=>a.name;
  const prof=D.partners.map(a=>({a,s:stats(a,addDays(t,-730))})).filter(x=>x.s.mine>0).sort((p,q)=>q.s.mine-p.s.mine).slice(0,5);
  if(prof.length){
    const pm=median(prof.flatMap(x=>x.s.prices)),loans={};prof.forEach(x=>{for(const [k,v] of Object.entries(x.s.loans))loans[k]=(loans[k]||0)+v});
    const pv=mixVec(loans),pu=prof.reduce((s,x)=>s+stats(x.a,from12).units,0)/prof.length||1;
    D.profile={price:pm,mix:loans,units:pu,names:prof.map(x=>x.a.name)};
    for(const a of D.list){if(a.partner)continue;const s=stats(a,from12);if(s.units<3||!s.prices.length||!pm)continue;
      const cm=median(s.prices),ps=Math.max(0,1-Math.abs(Math.log(cm/pm))/Math.log(2)),ms=cos(mixVec(s.loans),pv),vs=Math.min(s.units,pu)/Math.max(s.units,pu);
      const sc=.4*ps+.35*ms+.25*vs;a.score=sc;
      if(sc>=.65){a.prospect=true;out.push({key:'pros|'+a.k,type:'prospect',agent:a.k,date:a.last||t,src:a.deals[0]?.r.src||'',title:`${a.name} looks like your best partners`,body:`Match ${Math.round(sc*100)}% · median price ${money(cm)} vs ${money(pm)} for your top partners · ${s.units} sides in 12 months · loan mix ${s.topLoans.slice(0,2).map(x=>x[0]).join(', ')||'n/a'}${s.topLOs[0]?' · mostly closes with '+s.topLOs[0][0]:''}.`})}}
  }
  for(const a of D.list){
    const tracked=a.partner||a.watch;
    for(const d of a.deals){const r=d.r;
      if(a.partner&&r.sc==='closed'&&r.cd>=fromComp&&!r.mine&&r.lt2!=='Cash'&&cleanName(r.lo||r.lnd))
        out.push({key:'comp|'+a.k+'|'+r.id,type:'competitor',agent:a.k,date:r.cd,src:r.src,title:`${name(a)} closed with ${cleanName(r.lo||r.lnd)}`,body:`${r.ad||'Address n/a'}${r.ci?', '+r.ci:''} · ${moneyFull(r.p)} · ${r.lt2||'loan type n/a'}${r.lnd&&r.lo?' · '+r.lnd:''} · closed ${fmtDate(r.cd)} (${d.side==='L'?'listing side':'buyer side'})`});
      if(tracked&&r.sc==='closed'&&r.cd>=addDays(t,-30))
        out.push({key:'soc|'+a.k+'|'+r.id,type:'social',agent:a.k,date:r.cd,src:r.src,title:`Congratulate ${name(a)} on a closing`,body:`${r.ad||'A closing'}${r.ci?', '+r.ci:''} closed ${fmtDate(r.cd)}${r.mine?' — one of yours':''}.`});
      if((d.side==='L'||d.side==='D')&&r.sc==='active'){
        const oh=r.oh&&r.oh>=addDays(t,-1)&&r.oh<=addDays(t,14),nl=r.ld&&r.ld>=addDays(t,-14);
        if((oh||nl)&&(tracked||a.prospect||!D.partners.length))
          out.push({key:'lst|'+a.k+'|'+r.id,type:'listing',agent:a.k,date:oh?r.oh:r.ld,src:r.src,title:oh?`${name(a)} has an open house ${fmtDate(r.oh)}`:`${name(a)} listed a new property`,body:`${r.ad||'Address n/a'}${r.ci?', '+r.ci:''} · ${moneyFull(r.p)}${nl?' · listed '+fmtDate(r.ld):''}. Offer a financing flyer or co-hosting (split costs fairly).`});
      }
    }
    const ytd=a.deals.filter(d=>d.r.sc==='closed'&&(d.r.cd||'').startsWith(y));
    const n=ytd.reduce((s,d)=>s+(d.side==='D'?2:1),0);
    const th=[100,50,25,10].find(x=>n>=x);
    if(th){const sorted=[...ytd].sort((p,q)=>(p.r.cd).localeCompare(q.r.cd));let c=0,hit=sorted[sorted.length-1];for(const d of sorted){c+=d.side==='D'?2:1;if(c>=th){hit=d;break}}
      out.push({key:'mile|'+a.k+'|'+y+'|'+th,type:'milestone',agent:a.k,date:hit.r.cd,src:hit.r.src,title:`${name(a)} reached ${th} closings in ${y}`,body:`${n} closed sides so far this year. A good reason to reach out and recognize it.`})}
    const mineY=ytd.filter(d=>d.r.mine).length,th2=[10,5,3].find(x=>mineY>=x);
    if(th2&&a.partner)out.push({key:'mile2|'+a.k+'|'+y+'|'+th2,type:'milestone',agent:a.k,date:ytd.filter(d=>d.r.mine)[0]?.r.cd||t,src:'',title:`${th2} deals together with ${name(a)} in ${y}`,body:`You've closed ${mineY} with them this year. Say thank you and plan the next quarter together.`});
  }
  const seen=new Set();return out.filter(x=>!seen.has(x.key)&&seen.add(x.key)).sort((p,q)=>(q.date||'').localeCompare(p.date||''));
}
function alertStatus(x){const s=S.alerts[x.key];if(!s)return 'open';if(s.s==='done')return 'done';if(s.s==='snooze'&&s.until>today())return 'snoozed';return 'open'}

/* ---------- sources line ---------- */
function srcLine(kinds){
  if(S.demo)return `<div class="api-src"><span class="api-pill demo">DEMO — fictional</span> generated in this browser, not saved</div>`;
  const imps=Object.values(S.imports).filter(i=>!kinds||kinds.includes(i.kind)).sort((a,b)=>(b.at||'').localeCompare(a.at||''));
  const man=Object.keys(S.manual).length;
  if(!imps.length&&!man)return '';
  const parts=imps.slice(0,3).map(i=>`<span>Source: <b>${esc(i.file)}</b> · imported ${esc(fmtTime(i.at))}</span>`);
  if(imps.length>3)parts.push(`<span>+${imps.length-3} more files</span>`);
  if(man)parts.push(`<span>${man} manual ${man===1?'entry':'entries'}</span>`);
  return `<div class="api-src">${parts.join('<span>·</span>')}</div>`;
}
const impName=id=>id==='manual'?'Manual entry':id==='demo'?'DEMO':(S.imports[id]?.file||'—');

/* ---------- render ---------- */
const TABS=[['alerts','Alerts'],['agents','Agents'],['wallet','Wallet share'],['lenders','Loan officers'],['data','Data']];
function shell(d){
  const open=d?d.alerts.filter(x=>alertStatus(x)==='open').length:0;
  return `<div class="api-top"><div class="api-brand"><b>Agent Partner Intel</b><span>Steven Shearrill · NMLS 2449246 · Patriot Pacific Financial Corp · NMLS 1921615</span></div>
   <nav class="api-tabs" aria-label="Agent Partner Intel sections">${TABS.map(([k,l])=>`<button type="button" data-act="tab" data-tab="${k}"${UI.tab===k?' aria-current="page"':''}>${l}${k==='alerts'&&open?` <span class="api-count">${open}</span>`:''}</button>`).join('')}</nav></div>
  ${S.demo?`<div class="api-demo-banner">DEMO — fictional data. Nothing here is a real agent, lender or deal. <button type="button" class="api-sm" data-act="cleardemo">Clear demo data</button></div>`:''}`;
}
function ensureFrame(){if(R.querySelector(':scope > .api-view'))return;
  R.innerHTML=`<div class="api-shell"></div><div class="api-view"></div><dialog class="api-sheet" aria-label="Agent snapshot"></dialog><input type="file" class="api-file" accept=".csv,.tsv,.txt,text/csv" hidden><input type="file" class="api-jfile" accept=".json,application/json" hidden>`}
function render(){
  if(!R||!R.isConnected)return;
  ensureFrame();const V=R.querySelector(':scope > .api-view'),H=R.querySelector(':scope > .api-shell');
  if(!S.ready){H.innerHTML='';V.innerHTML=`<div class="api-card api-empty"><h3 class="api-h2">Loading your partner data…</h3><p class="api-mute">Connecting to your saved imports.</p></div>`;return}
  const d=derive();
  const empty=!d.deals.length&&!d.roster.length&&!Object.keys(S.meta).length;
  H.innerHTML=shell(d);
  V.innerHTML=(empty&&UI.tab!=='data')?emptyView():({alerts:viewAlerts,agents:viewAgents,wallet:viewWallet,lenders:viewLenders,data:viewData}[UI.tab]||viewAlerts)(d);
}
function statusLine(){
  if(S.demo)return '';
  if(S.mode==='local')return `<div class="api-status"><span class="api-dot"></span>Saved in this browser only — open ${esc(cfg.host)} from claude.ai to keep it in your account.</div>`;
  if(S.stale)return `<div class="api-status"><span class="api-dot"></span>Your saved data can't be reached yet; what's shown may be out of date.</div>`;
  return `<div class="api-status"><span class="api-dot ok"></span>Saved to ${esc(cfg.host)}'s database (private to you and editors you invite).</div>`;
}
function emptyView(){
  return `<div class="api-card api-empty">
  <h3 class="api-h1">Find, engage and protect your agent partners</h3>
  <p class="api-lede">Bring in an MLS or closed-transaction export and this builds agent production, your wallet share, the competing loan officers, and a daily alert queue — with ready-to-copy outreach drafts.</p>
  <div class="api-row" style="justify-content:center"><button type="button" class="api-pri" data-act="pick">Import a CSV</button><button type="button" data-act="tab" data-tab="data">Add manually</button><button type="button" data-act="jpick">Import data (JSON)</button><button type="button" class="api-ghost" data-act="demo">Try fictional demo data</button></div>
  <div class="api-steps">
   <div><b>1 · Export</b><span class="api-mute api-small">From your MLS (closed sales or agent roster/production) or a closed-transaction report with lender/LO columns.</span></div>
   <div><b>2 · Map columns</b><span class="api-mute api-small">Match your file's headers to listing agent, buyer agent, lender/LO, price, close date, loan type and more.</span></div>
   <div><b>3 · Work the queue</b><span class="api-mute api-small">Competitor, prospect, listing, milestone and congrats alerts refresh on every import.</span></div>
  </div>
  <div class="api-note">This page can't pull live MLS or public-record feeds — a published dashboard is not allowed to reach outside websites. Data comes only from files you export and import here, or from what you type in. Nothing is ever sent to agents automatically.</div>
  <div class="api-note" style="margin-top:10px"><b>Already using Agent Partner Intel somewhere else?</b> Each copy (${esc([cfg.host,...cfg.others].join(', '))}) keeps its own data because dashboards can't share a database. Use <b>Export data (JSON)</b> on the Data tab of the copy that has your imports, then <b>Import data (JSON)</b> here.</div>
  <p style="margin-top:14px">${statusLine()}</p></div>`;
}
function kpiRow(d){
  const from=rangeStart('12m',d.t);let fin=0,mine=0;
  for(const a of d.partners){const s=stats(a,from);fin+=s.fin;mine+=s.mine}
  const closed=d.deals.filter(r=>r.sc==='closed').length,open=d.alerts.filter(x=>alertStatus(x)==='open').length;
  return `<div class="api-kpis">
   <div class="api-kpi"><div class="v acc">${open}</div><div class="l">Open alerts</div></div>
   <div class="api-kpi"><div class="v">${d.partners.length}</div><div class="l">Partner agents</div></div>
   <div class="api-kpi"><div class="v">${fin?pct(mine/fin):'—'}</div><div class="l">Your share of partners' financed deals, 12 mo</div></div>
   <div class="api-kpi"><div class="v">${closed.toLocaleString()}</div><div class="l">Closed deals in your data</div></div></div>`;
}
const TYPES={competitor:['Competitor','!'],prospect:['Prospect','+'],listing:['Listing / open house','⌂'],milestone:['Connect','★'],social:['Congrats','✓']};
function viewAlerts(d){
  const st=x=>alertStatus(x);
  const pool=d.alerts.filter(x=>st(x)===UI.aview);
  const list=pool.filter(x=>UI.atype==='all'||x.type===UI.atype);
  const latest=Object.values(S.imports).sort((a,b)=>(b.at||'').localeCompare(a.at||''))[0];
  const cnt=t=>pool.filter(x=>x.type===t).length;
  return `<h3 class="api-h1">Today's partner moves</h3>${srcLine()}${kpiRow(d)}
  <div class="api-row" style="margin-bottom:10px"><div class="api-seg" role="group" aria-label="Queue">${['open','snoozed','done'].map(v=>`<button type="button" data-act="aview" data-v="${v}" aria-pressed="${UI.aview===v}">${v[0].toUpperCase()+v.slice(1)} (${d.alerts.filter(x=>st(x)===v).length})</button>`).join('')}</div><span class="api-spacer"></span>${statusLine()}</div>
  <div class="api-chips">${[['all','All',pool.length],...Object.entries(TYPES).map(([k,v])=>[k,v[0],cnt(k)])].map(([k,l,n])=>`<button type="button" data-act="atype" data-v="${k}" aria-pressed="${UI.atype===k}">${esc(l)} ${n}</button>`).join('')}</div>
  ${!d.partners.length?`<div class="api-note" style="margin-bottom:12px"><b>No partners yet.</b> Partners are agents who closed with a loan officer name you list on the Data tab (now: ${esc((S.settings.myLOs||[]).join(', ')||'none')}), or agents you mark as partners in their snapshot. Competitor and prospect alerts start once you have partners.</div>`:''}
  <div class="api-alerts">${list.slice(0,300).map(x=>{const a=d.agents[x.agent];return `<div class="api-alert"><div class="ic ${x.type}" aria-hidden="true">${TYPES[x.type][1]}</div><div>
   <div class="t">${esc(x.title)}${latest&&x.src===latest.id?' <span class="api-pill me">New from latest import</span>':''}</div>
   <div class="d">${esc(x.body)}</div>
   <div class="d api-small">${esc(TYPES[x.type][0])} · ${esc(fmtDate(x.date))}${x.src?' · '+esc(impName(x.src)):''}${st(x)==='snoozed'?' · snoozed until '+esc(fmtDate(S.alerts[x.key].until)):''}</div>
   <div class="acts"><button type="button" class="api-sm api-pri" data-act="snap" data-k="${esc(x.agent)}" data-draft="${x.type==='social'?'social':x.type==='listing'?'promo':x.type==='competitor'?'call':'email'}">Open ${esc(a?a.name.split(' ')[0]:'agent')} + draft</button>
   ${st(x)!=='done'?`<button type="button" class="api-sm" data-act="done" data-key="${esc(x.key)}">Done</button>`:''}${st(x)==='open'?`<button type="button" class="api-sm" data-act="snooze" data-key="${esc(x.key)}">Snooze ${S.settings.snoozeDays||7}d</button>`:''}${st(x)!=='open'?`<button type="button" class="api-sm api-ghost" data-act="reopen" data-key="${esc(x.key)}">Reopen</button>`:''}</div>
  </div></div>`}).join('')||`<div class="api-card api-empty"><h3 class="api-h2">${UI.aview==='open'?'Queue clear':'Nothing here'}</h3><p class="api-mute">${UI.aview==='open'?'New alerts appear after each import. Snoozed alerts come back on their date.':'Alerts you mark appear here.'}</p></div>`}</div>
  ${list.length>300?`<p class="api-mute api-small">Showing the newest 300 of ${list.length}.</p>`:''}`;
}
function agentRows(d){
  const from=rangeStart(UI.range,d.t),qv=UI.q.toLowerCase();
  let rows=d.list.map(a=>({a,s:stats(a,from)}));
  rows=rows.filter(({a,s})=>(!qv||(a.name+' '+a.office+' '+a.city+' '+s.topLOs.map(x=>x[0]).join(' ')).toLowerCase().includes(qv))&&(!UI.city||a.city===UI.city)&&(!UI.office||a.office===UI.office)&&(!UI.partnerOnly||a.partner||a.watch)&&s.units>=(+UI.minUnits||0)&&(s.units>0||a.active.length||a.meta.name));
  const k=UI.sort.k,dir=UI.sort.d,val=({a,s})=>({name:a.name.toLowerCase(),office:(a.office||'').toLowerCase(),city:(a.city||'').toLowerCase(),units:s.units,vol:s.vol,avg:s.avg,L:s.L,B:s.B,share:isNaN(s.share)?-1:s.share,last:a.last}[k]);
  rows.sort((x,y)=>{const p=val(x),q2=val(y);return (p<q2?-1:p>q2?1:0)*dir});
  return rows;
}
function th(k,l,cls=''){const s=UI.sort;return `<th class="${cls}" data-k="${k}" aria-sort="${s.k===k?(s.d>0?'ascending':'descending'):'none'}">${l}${s.k===k?`<span class="ar">${s.d>0?'▲':'▼'}</span>`:''}</th>`}
const RANGES=[['12m','Last 12 months'],['ytd','Year to date'],['24m','Last 24 months'],['all','All data']];
const rangeSel=()=>`<select data-id="frange">${RANGES.map(([v,l])=>`<option value="${v}"${UI.range===v?' selected':''}>${l}</option>`).join('')}</select>`;
function viewAgents(d){
  const rows=agentRows(d),cities=[...new Set(d.list.map(a=>a.city).filter(Boolean))].sort(),offices=[...new Set(d.list.map(a=>a.office).filter(Boolean))].sort();
  const tv=rows.reduce((s,r)=>s+r.s.vol,0),tu=rows.reduce((s,r)=>s+r.s.units,0);
  return `<h3 class="api-h1">Agent production</h3>${srcLine()}
  <div class="api-filters"><label class="api-f q">Search<input data-id="fq" type="search" placeholder="Agent, brokerage, city or loan officer" value="${esc(UI.q)}"></label>
   <label class="api-f">Period${rangeSel()}</label>
   <label class="api-f">City<select data-id="fcity"><option value="">All cities</option>${cities.map(c=>`<option${UI.city===c?' selected':''}>${esc(c)}</option>`).join('')}</select></label>
   <label class="api-f">Brokerage<select data-id="foffice"><option value="">All brokerages</option>${offices.map(c=>`<option${UI.office===c?' selected':''}>${esc(c)}</option>`).join('')}</select></label>
   <label class="api-f">Min. sides<input data-id="fmin" type="number" min="0" inputmode="numeric" value="${esc(UI.minUnits||'')}" placeholder="0"></label></div>
  <div class="api-row" style="margin-bottom:12px"><label class="api-chk"><input type="checkbox" data-id="fpart"${UI.partnerOnly?' checked':''}> Partners &amp; watched only</label><span class="api-mute api-small">${rows.length} agents · ${tu} sides · ${money(tv)}</span><span class="api-spacer"></span><button type="button" class="api-sm" data-act="export" data-what="agents">Export CSV</button><button type="button" class="api-sm" data-act="copycsv" data-what="agents">Copy CSV</button></div>
  <div class="api-tablewrap"><table class="api-stack"><thead><tr>${th('name','Agent')}${th('city','City')}${th('units','Sides','n')}${th('vol','Volume','n')}${th('avg','Avg price','n')}${th('L','List / buy','n')}<th>Loan types</th><th>Top loan officers</th>${th('share','Your share','n')}${th('last','Last activity','n')}</tr></thead><tbody>
  ${rows.slice(0,UI.show).map(({a,s})=>`<tr class="click" data-act="snap" data-k="${esc(a.k)}" tabindex="0"><td><span class="api-name">${esc(a.name)}</span> ${a.partner?'<span class="api-pill p">Partner</span>':''}${a.watch?'<span class="api-pill">Watch</span>':''}${a.prospect?'<span class="api-pill me">Prospect</span>':''}<div class="api-sub">${esc(a.office||'—')}</div></td><td>${esc(a.city||'—')}</td><td class="n">${s.units}${s.fromRoster?'<div class="api-sub">roster</div>':''}</td><td class="n">${money(s.vol)}</td><td class="n">${money(s.avg)}</td><td class="n">${s.L} / ${s.B}</td><td>${s.topLoans.slice(0,3).map(([k,n])=>`<span class="api-pill">${esc(k)} ${n}</span>`).join('')||'—'}</td><td>${s.topLOs.slice(0,2).map(([k,x])=>`<span class="api-pill${x.mine?' me':''}">${esc(k)} ${x.n}</span>`).join('')||'—'}</td><td class="n">${s.fin?pct(s.share):'—'}</td><td class="n">${esc(fmtDate(a.last))}</td></tr>`).join('')}
  </tbody></table></div>
  ${rows.length>UI.show?`<p class="api-row" style="margin-top:12px"><span class="api-mute api-small">Showing ${UI.show} of ${rows.length}.</span><button type="button" class="api-sm" data-act="more">Show 200 more</button></p>`:''}
  ${!rows.length?'<p class="api-mute" style="margin-top:12px">No agents match these filters.</p>':''}`;
}
function quarters(t,n){const out=[];let y=+t.slice(0,4),q=Math.floor((+t.slice(5,7)-1)/3);for(let i=0;i<n;i++){out.unshift({y,q,k:y+'Q'+(q+1),from:y+'-'+pad(q*3+1)+'-01',to:(q===3?(y+1)+'-01-01':y+'-'+pad(q*3+4)+'-01')});q--;if(q<0){q=3;y--}}return out}
function walletRows(d){
  const from=rangeStart(UI.range,d.t),qs=quarters(d.t,8);
  return d.list.filter(a=>UI.wallAll||a.partner||a.watch).map(a=>{const s=stats(a,from);
    const tr=qs.map(Q=>{let f=0,m=0;for(const x of a.deals){const r=x.r;if(r.sc==='closed'&&r.cd>=Q.from&&r.cd<Q.to&&r.lt2!=='Cash'&&cleanName(r.lo||r.lnd)){f++;if(r.mine)m++}}return {k:Q.k,f,m}});
    return {a,s,tr}}).filter(x=>x.s.fin>0||x.a.partner).sort((p,q)=>(q.s.fin-q.s.mine)-(p.s.fin-p.s.mine)||q.s.fin-p.s.fin);
}
function viewWallet(d){
  const rows=walletRows(d);let fin=0,mine=0;rows.forEach(r=>{fin+=r.s.fin;mine+=r.s.mine});
  const comp={};rows.forEach(r=>r.s.topLOs.forEach(([k,x])=>{if(!x.mine){comp[k]=(comp[k]||0)+x.n}}));const tc=Object.entries(comp).sort((a,b)=>b[1]-a[1])[0];
  return `<h3 class="api-h1">${fin?`You finance ${pct(mine/fin)} of your partners' deals`:'Wallet share by partner'}</h3>${srcLine()}
  <div class="api-kpis"><div class="api-kpi"><div class="v acc">${mine}</div><div class="l">Financed with you</div></div><div class="api-kpi"><div class="v">${fin-mine}</div><div class="l">Financed with other loan officers</div></div><div class="api-kpi"><div class="v" style="font-size:20px">${tc?esc(tc[0]):'—'}</div><div class="l">Most-used competing LO${tc?' · '+tc[1]+' deals':''}</div></div></div>
  <div class="api-row" style="margin-bottom:12px"><label class="api-f" style="width:200px">Period${rangeSel()}</label><label class="api-chk"><input type="checkbox" data-id="wall"${UI.wallAll?' checked':''}> Include non-partner agents</label><span class="api-spacer"></span><button type="button" class="api-sm" data-act="export" data-what="wallet">Export CSV</button></div>
  <p class="api-mute api-small">Counts closed, financed deals (cash excluded) on either side of the transaction. Trend shows your share per quarter for the last 8 quarters; grey dashes are quarters with no financed deals. Counts only — loan officer compensation is never shown or weighed.</p>
  <div class="api-tablewrap"><table class="api-stack"><thead><tr><th>Agent</th><th class="n">Financed</th><th class="n">With you</th><th class="n">Others</th><th>Share</th><th>8-quarter trend</th><th>Who else they use</th></tr></thead><tbody>
  ${rows.slice(0,300).map(({a,s,tr})=>`<tr class="click" data-act="snap" data-k="${esc(a.k)}" tabindex="0"><td><span class="api-name">${esc(a.name)}</span><div class="api-sub">${esc(a.office||'')}</div></td><td class="n">${s.fin}</td><td class="n">${s.mine}</td><td class="n">${s.fin-s.mine}</td><td><div class="api-row" style="gap:8px;flex-wrap:nowrap"><div class="api-meter" style="flex:1"><i style="width:${s.fin?Math.round(s.share*100):0}%"></i></div><b>${s.fin?pct(s.share):'—'}</b></div></td><td><div class="api-spark" title="${esc(tr.map(x=>x.k+': '+x.m+'/'+x.f).join(', '))}">${tr.map(x=>x.f?`<i style="height:${Math.max(3,Math.round(x.m/x.f*28))}px" title="${x.k}: ${x.m} of ${x.f}"></i>`:'<i class="e"></i>').join('')}</div></td><td>${s.topLOs.filter(([,x])=>!x.mine).slice(0,2).map(([k,x])=>`<span class="api-pill">${esc(k)} ${x.n}</span>`).join('')||'—'}</td></tr>`).join('')||`<tr><td colspan="7" class="api-mute">No partner agents with financed deals in this period. Check your loan officer names on the Data tab.</td></tr>`}
  </tbody></table></div>`;
}
function loRows(d){
  const from=rangeStart(UI.range,d.t),m={};
  for(const r of d.deals){if(r.sc!=='closed'||(r.cd||'')<from||r.lt2==='Cash')continue;const lo=cleanName(r.lo||r.lnd);if(!lo)continue;
    const ka=slug(r.la),kb=slug(r.ba),pa=d.agents[ka]?.partner,pb=d.agents[kb]?.partner;if(UI.loPartners&&!pa&&!pb)continue;
    const x=m[lo]||(m[lo]={lo,lnd:{},n:0,vol:0,mine:r.mine,ag:{},pag:{},loans:{}});x.n++;x.vol+=r.p||0;if(r.lnd)x.lnd[r.lnd]=(x.lnd[r.lnd]||0)+1;if(r.lt2)x.loans[r.lt2]=(x.loans[r.lt2]||0)+1;
    for(const [k,nm,p] of [[ka,r.la,pa],[kb,r.ba,pb]]){if(!cleanName(nm))continue;x.ag[cleanName(nm)]=(x.ag[cleanName(nm)]||0)+1;if(p)x.pag[cleanName(nm)]=(x.pag[cleanName(nm)]||0)+1}}
  const rows=Object.values(m).map(x=>({...x,lender:Object.entries(x.lnd).sort((a,b)=>b[1]-a[1])[0]?.[0]||'',agents:Object.keys(x.ag).length,pAgents:Object.keys(x.pag).length,avg:x.n?x.vol/x.n:0}));
  const k=UI.loSort.k,dir=UI.loSort.d;rows.sort((a,b)=>{const p=k==='lo'?a.lo.toLowerCase():a[k],q2=k==='lo'?b.lo.toLowerCase():b[k];return (p<q2?-1:p>q2?1:0)*dir});
  return rows;
}
function viewLenders(d){
  const rows=loRows(d),max=Math.max(1,...rows.map(r=>r.n)),thl=(k,l,c='')=>{const s=UI.loSort;return `<th class="${c}" data-lk="${k}" style="cursor:pointer">${l}${s.k===k?`<span class="ar">${s.d>0?'▲':'▼'}</span>`:''}</th>`};
  const topComp=rows.filter(r=>!r.mine).sort((a,b)=>b.n-a.n)[0];
  return `<h3 class="api-h1">${topComp?`${esc(topComp.lo)} is the loan officer to beat`:'Loan officers in your market'}</h3>${srcLine()}
  <div class="api-row" style="margin-bottom:12px"><div class="api-seg" role="group" aria-label="Scope"><button type="button" data-act="loscope" data-v="1" aria-pressed="${UI.loPartners}">Your partners' deals</button><button type="button" data-act="loscope" data-v="0" aria-pressed="${!UI.loPartners}">All deals</button></div>
   <label class="api-f" style="width:190px">Period${rangeSel()}</label><span class="api-spacer"></span><button type="button" class="api-sm" data-act="export" data-what="lenders">Export CSV</button></div>
  ${rows.length?`<div class="api-card" style="margin-bottom:16px"><h4 class="api-h3">Deals by loan officer${UI.loPartners?' with your partners':''}</h4>${[...rows].sort((a,b)=>b.n-a.n).slice(0,10).map(r=>`<div class="api-hbar"><span title="${esc(r.lo)}">${esc(r.lo)}</span><div class="t"><i class="${r.mine?'me':''}" style="width:${Math.round(r.n/max*100)}%"></i></div><span class="api-mute">${r.n} · ${money(r.vol)}</span></div>`).join('')}<p class="api-mute api-small" style="margin:8px 0 0">Green is you. Deal counts and volume from your imports only — compensation is never part of this.</p></div>`:''}
  <div class="api-tablewrap"><table class="api-stack"><thead><tr>${thl('lo','Loan officer')}<th>Lender</th>${thl('n','Deals','n')}${thl('vol','Volume','n')}${thl('avg','Avg price','n')}${thl('agents','Agents','n')}${thl('pAgents','Your partners','n')}<th>Top agents</th><th>Loan mix</th></tr></thead><tbody>
  ${rows.slice(0,300).map(r=>`<tr><td><span class="api-name">${esc(r.lo)}</span>${r.mine?' <span class="api-pill me">You</span>':''}</td><td>${esc(r.lender||'—')}</td><td class="n">${r.n}</td><td class="n">${money(r.vol)}</td><td class="n">${money(r.avg)}</td><td class="n">${r.agents}</td><td class="n">${r.pAgents}</td><td>${Object.entries(r.ag).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n,c])=>`<button type="button" class="api-sm api-ghost api-tiny" data-act="snap" data-k="${esc(slug(n))}">${esc(n)} ${c}</button>`).join('')}</td><td>${Object.entries(r.loans).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>`<span class="api-pill">${esc(k)} ${n}</span>`).join('')}</td></tr>`).join('')||`<tr><td colspan="9" class="api-mute">${UI.loPartners?'No financed deals by your partners yet. Switch to All deals, or check your loan officer names on the Data tab.':'No deals with a lender or loan officer column in this period.'}</td></tr>`}
  </tbody></table></div>`;
}

/* ---------- data tab ---------- */
let pendingImport=null;
function viewData(d){
  const imps=Object.values(S.imports).sort((a,b)=>(b.at||'').localeCompare(a.at||''));
  const man=Object.values(S.manual).sort((a,b)=>(b.cd||b.ld||'').localeCompare(a.cd||a.ld||''));
  const st=S.settings;
  return `<h3 class="api-h1">Your data</h3><p class="api-lede">Import exports, add deals by hand, tell the page which loan officer names are yours, and move your data between dashboards.</p>${statusLine()}
  <div class="api-grid" style="margin-top:16px">
  <div class="api-card">${pendingImport?mappingView():`<h4 class="api-h2">Import a CSV</h4><p class="api-mute">MLS closed sales, listings with open-house dates, an agent roster/production export, or a closed-transaction report with lender and LO columns. Save Excel files as CSV first.</p>
   <div class="api-drop" data-drop="1"><p><b>Drop a .csv file here</b></p><button type="button" class="api-pri" data-act="pick">Choose file</button></div>`}</div>
  <div class="api-card"><h4 class="api-h2">Move your data between dashboards</h4>
   <p class="api-mute">Agent Partner Intel lives in three places — ${esc([cfg.host,...cfg.others].join(', '))}. Each keeps its own imports, because dashboards can't share a database. To move everything (imports, manual entries, agent notes and partner flags, your LO names and alert states): <b>Export data (JSON)</b> here, then <b>Import data (JSON)</b> in the other copy. Importing merges — rows already there are skipped, nothing is deleted.</p>
   <div class="api-row"><button type="button" class="api-pri" data-act="jexport"${S.demo?' disabled title="Clear the demo first — demo data is never exported"':''}>Export data (JSON)</button><button type="button" data-act="jpick">Import data (JSON)</button><button type="button" class="api-ghost" data-act="jcopy"${S.demo?' disabled':''}>Copy JSON</button></div>
   <details style="margin-top:10px"><summary class="api-small api-mute">Paste JSON instead of choosing a file</summary><textarea data-id="jpaste" placeholder='{"kind":"agent-partner-intel", …}' style="margin-top:8px"></textarea><button type="button" class="api-sm" data-act="jpasteimp" style="margin-top:8px">Import pasted JSON</button></details>
   <p class="api-mute api-small" style="margin-top:8px">The file holds agent names, deals and any phone/email you added — keep it private and delete it after moving.</p></div>
  <div class="api-note"><b>Where data comes from.</b> A published dashboard cannot reach any outside website, so it can't pull live MLS, title or public-record feeds itself. To keep it current, export from your MLS or data provider and import here — weekly works well — or have a scheduled job produce the CSV for you to drop in. Duplicate rows already imported are skipped automatically.</div>
  <div class="api-card"><h4 class="api-h2">Imports</h4>${imps.length?`<div class="api-list">${imps.map(i=>`<div class="api-li"><div class="grow"><b>${esc(i.file)}</b><div class="api-sub">${esc(KINDS[i.kind]||i.kind)} · ${i.rows} rows · imported ${esc(fmtTime(i.at))}${i.skipped?' · '+i.skipped+' duplicates skipped':''}${i.via?' · moved in from '+esc(i.via):''}</div></div><span class="api-confirm"><button type="button" class="api-sm api-danger" data-act="delimp" data-id="${esc(i.id)}">Delete</button></span></div>`).join('')}</div>`:'<p class="api-mute">No files imported yet.</p>'}</div>
  <div class="api-card"><h4 class="api-h2">Your loan officer names</h4><p class="api-mute">Any lender/LO value containing one of these names counts as your deal. Add spelling variants your MLS uses, separated by commas.</p>
   <form data-form="my" class="api-row"><input data-id="myLOs" value="${esc((st.myLOs||[]).join(', '))}" style="flex:1 1 260px"><button class="api-pri">Save names</button></form></div>
  <div class="api-card"><h4 class="api-h2">Add a deal or listing</h4><form data-form="man" class="api-map">
   ${TF.map(([k,l])=>`<label class="api-f">${esc(l)}<input data-id="m_${k}" ${k==='p'?'inputmode="decimal"':''} ${['cd','oh','ld'].includes(k)?'type="date"':''} ${k==='lt'?'list="api_ltl"':''} ${k==='st'?'list="api_stl"':''}></label>`).join('')}
   <datalist id="api_ltl">${LOANS.map(x=>`<option>${x}</option>`).join('')}</datalist><datalist id="api_stl"><option>Closed</option><option>Active</option><option>Coming soon</option><option>Pending</option></datalist>
   <div class="api-row" style="grid-column:1/-1"><button class="api-pri">Add entry</button><span class="api-mute api-small">Needs at least one agent name.</span></div></form>
   ${man.length?`<h4 class="api-h3" style="margin-top:18px">Manual entries</h4><div class="api-list">${man.slice(0,100).map(r=>`<div class="api-li"><div class="grow"><b>${esc(r.ad||'No address')}</b>${r.ci?', '+esc(r.ci):''}<div class="api-sub">${esc([r.la&&'List: '+r.la,r.ba&&'Buy: '+r.ba,r.lo||r.lnd,moneyFull(r.p),r.lt,r.st,fmtDate(r.cd||r.ld)].filter(Boolean).join(' · '))}</div></div><span class="api-confirm"><button type="button" class="api-sm api-danger" data-act="delman" data-id="${esc(r.id)}">Delete</button></span></div>`).join('')}</div>`:''}</div>
  <div class="api-card"><h4 class="api-h2">Add an agent</h4><form data-form="ag" class="api-map">
   <label class="api-f">Name<input data-id="a_name" required></label><label class="api-f">Brokerage<input data-id="a_office"></label><label class="api-f">City<input data-id="a_city"></label><label class="api-f">Phone<input data-id="a_phone" type="tel"></label><label class="api-f">Email<input data-id="a_email" type="email"></label>
   <label class="api-chk"><input type="checkbox" data-id="a_partner"> Partner</label><label class="api-chk"><input type="checkbox" data-id="a_watch" checked> Watch</label>
   <div class="api-row" style="grid-column:1/-1"><button class="api-pri">Save agent</button></div></form></div>
  <div class="api-card"><h4 class="api-h2">Draft signature &amp; preferences</h4><p class="api-mute">Used on client-facing drafts. NMLS, DRE and Equal Housing lines are always added. Lines left blank are left out.</p>
   <form data-form="sig" class="api-map"><label class="api-f">Name<input data-id="s_name" value="${esc(st.name)}"></label><label class="api-f">Title<input data-id="s_title" value="${esc(st.title)}"></label><label class="api-f">Phone<input data-id="s_phone" type="tel" value="${esc(st.phone)}"></label><label class="api-f">Email<input data-id="s_email" type="email" value="${esc(st.email)}"></label><label class="api-f">Website<input data-id="s_web" value="${esc(st.web)}"></label>
   <label class="api-f">Snooze length (days)<input data-id="s_snooze" type="number" min="1" value="${esc(st.snoozeDays)}"></label><label class="api-f">Competitor alert look-back (days)<input data-id="s_comp" type="number" min="7" value="${esc(st.compDays)}"></label>
   <div class="api-row" style="grid-column:1/-1"><button class="api-pri">Save</button></div></form></div>
  ${S.demo?'':`<div class="api-card"><h4 class="api-h2">Demo</h4><p class="api-mute">Load clearly labelled fictional data to see how the page works. It stays in this browser tab only and is never saved or exported.</p><button type="button" data-act="demo">Load fictional demo data</button></div>`}
  </div>`;
}
function mappingView(){
  const p=pendingImport,fields=p.kind==='r'?RF:TF;
  return `<h4 class="api-h2">Map columns</h4><p class="api-src"><span>File: <b>${esc(p.file)}</b> · ${p.data.length} rows · ${p.headers.length} columns</span></p>
  <label class="api-f" style="max-width:320px;margin-bottom:12px">This file contains<select data-id="mkind">${Object.entries(KINDS).map(([k,l])=>`<option value="${k}"${p.kind===k?' selected':''}>${l}</option>`).join('')}</select></label>
  <div class="api-map">${fields.map(([k,l])=>`<label class="api-f">${esc(l)}<select data-map="${k}"><option value="">— not in file —</option>${p.headers.map(h=>`<option${p.map[k]===h?' selected':''}>${esc(h)}</option>`).join('')}</select></label>`).join('')}</div>
  <h4 class="api-h3" style="margin-top:16px">Preview</h4>
  <div class="api-tablewrap" style="box-shadow:none;border:1px solid var(--a-line)"><table><thead><tr>${fields.filter(([k])=>p.map[k]).map(([,l])=>`<th>${esc(l)}</th>`).join('')}</tr></thead><tbody>${p.data.slice(0,4).map(r=>`<tr>${fields.filter(([k])=>p.map[k]).map(([k])=>`<td>${esc(r[p.map[k]])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  ${p.kind!=='r'&&!p.map.la&&!p.map.ba?'<p class="api-warnbox" style="margin-top:12px">Map at least a listing agent or buyer agent column.</p>':''}${p.kind==='r'&&!p.map.ag?'<p class="api-warnbox" style="margin-top:12px">Map the agent name column.</p>':''}
  <div class="api-row" style="margin-top:14px"><button type="button" class="api-pri" data-act="doimport" ${(p.kind==='r'?!p.map.ag:!p.map.la&&!p.map.ba)?'disabled':''}>Import ${p.data.length} rows</button><button type="button" data-act="cancelimp">Cancel</button><span class="api-mute api-small" data-id="impProg"></span></div>`;
}
function normRow(r,map,kind){
  const g=k=>map[k]?String(r[map[k]]??'').trim():'';
  if(kind==='r')return {k:'r',ag:cleanName(g('ag')),of:g('of'),ci:g('ci'),u:parseNum(g('u')),v:parseNum(g('v')),lu:parseNum(g('lu')),bu:parseNum(g('bu')),ph:g('ph'),em:g('em'),lic:g('lic')};
  const o={k:kind,la:cleanName(g('la')),lof:g('lof'),ba:cleanName(g('ba')),bof:g('bof'),lnd:g('lnd'),lo:cleanName(g('lo')),p:parseNum(g('p')),cd:parseDate(g('cd')),lt:g('lt'),ad:g('ad'),ci:g('ci'),st:g('st')||(kind==='l'?'Active':''),oh:parseDate(g('oh')),ld:parseDate(g('ld')),mls:g('mls')};
  for(const k of Object.keys(o))if(o[k]===''||o[k]===0)delete o[k];o.k=kind;return o;
}
const rowId=o=>hash([o.k,o.la,o.ba,o.ad,o.cd,o.p,o.lo,o.lnd,o.oh,o.ld,o.st,o.mls,o.ag,o.u,o.v].join('|'));
async function doImport(){
  const p=pendingImport;if(!p)return;
  if(S.demo){S.demo=null;Dver=-1;S.alerts=await savedAlerts()}
  const existing=new Set();for(const c of Object.values(S.chunks))for(const r of c.rows||[])existing.add(r.id);
  const rows=[];let skipped=0;
  for(const raw of p.data){const o=normRow(raw,p.map,p.kind);if(p.kind==='r'?!o.ag:!o.la&&!o.ba){skipped++;continue}o.id=rowId(o);if(existing.has(o.id)){skipped++;continue}existing.add(o.id);rows.push(o)}
  if(!rows.length){toast('Nothing new to import — every row was empty or already imported.');return}
  const imp={id:'i'+uid(),file:p.file,at:new Date().toISOString(),kind:p.kind,rows:rows.length,skipped,map:p.map};
  const before=new Set(derive().alerts.map(x=>x.key));
  const prog=$('[data-id=impProg]');const btn=$('[data-act=doimport]');if(btn)btn.disabled=true;
  try{await Store.putImport(imp,rows,(i,n)=>{if(prog)prog.textContent=`Saving ${i+1} of ${n}…`});}catch(e){dbErr(e);if(btn)btn.disabled=false;return}
  S.settings.mappings=S.settings.mappings||{};S.settings.mappings[p.sig]={kind:p.kind,map:p.map};safe(Store.putSettings()).catch(()=>{});
  pendingImport=null;
  if(S.mode==='db'){S.imports[imp.id]=imp;for(let i=0;i<imp.chunks;i++)S.chunks[imp.id+'-'+i]={imp:imp.id,rows:rows.slice(i*300,(i+1)*300)};bump()}
  const fresh=derive().alerts.filter(x=>!before.has(x.key)&&alertStatus(x)==='open').length;
  toast(`Imported ${rows.length} rows from ${p.file}${skipped?` (${skipped} skipped)`:''}. ${fresh} new alert${fresh===1?'':'s'}.`);
  go(fresh?'alerts':'agents');
}
async function readFile(file){
  if(!file)return;
  if(/\.xlsx?$/i.test(file.name)){toast('Save the spreadsheet as CSV first, then import it.');return}
  const text=await file.text();const {headers,data}=parseCSV(text);
  if(!headers.length||!data.length){toast('That file has no rows to import.');return}
  const sig=hash(headers.join('|')),saved=S.settings.mappings?.[sig];
  const kind=saved?.kind||guessKind(headers);
  pendingImport={file:file.name,headers,data,sig,kind,map:saved?.map||guessMap(headers,kind==='r'?RF:TF)};
  go('data');
}

/* ---------- JSON export / import (move data between the three copies) ---------- */
function exportObj(){return {kind:'agent-partner-intel',v:1,exportedAt:new Date().toISOString(),from:cfg.host,
  note:'Agent Partner Intel data. Import it with "Import data (JSON)" in VANESSA (#agentintel), the Command Deck, or the standalone page. Contains agent names and any contact details you entered — keep private.',
  imports:S.imports,rows:S.chunks,manual:S.manual,agents:S.meta,settings:S.settings,alerts:S.alerts}}
async function exportJSON(){
  if(S.demo){toast('Clear the demo first — demo data is never exported.');return}
  const data=JSON.stringify(exportObj()),name=`agent-partner-intel-${today()}.json`;
  try{const dl=window.claude&&window.claude.use&&await window.claude.use('downloads');if(dl){await dl.save({filename:name,data:new Blob([data],{type:'application/json'})});toast('Saved '+name+'. Import it in the other dashboard.');return}}catch(e){if(e&&(e.code==='cancelled'||e.code==='declined'))return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Downloading '+name+'. If nothing downloads, use Copy JSON.')}catch(e){toast('Download is not available here — use Copy JSON.')}
}
/* leaving the demo: reload the saved done/snoozed alert states (the demo used a throwaway copy), so a later save keeps them */
async function savedAlerts(){
  if(S.mode==='local')return lsGet('api_store_v1',null)?.alerts||{};
  if(db){try{const s=await db.doc(C.alertstate+'/main').get();return s.exists?{...(s.data().s||{})}:{}}catch(e){}}
  return {};
}
async function importJSON(text,label){
  let o;try{o=JSON.parse(text)}catch(e){toast('That is not valid JSON.');return}
  if(!o||(o.kind&&o.kind!=='agent-partner-intel')||(!o.imports&&!o.manual&&!o.agents)){toast('That file is not an Agent Partner Intel export.');return}
  if(S.mode==='db'&&!S.ready){toast('Still loading your saved data — try again in a moment.');return}
  if(S.demo){S.demo=null;Dver=-1;S.alerts=await savedAlerts()}
  const existing=new Set();for(const c of Object.values(S.chunks))for(const r of c.rows||[])existing.add(r.id);
  const inRows={};for(const c of Object.values(o.rows||o.chunks||{})){if(!c||!c.imp)continue;(inRows[c.imp]=inRows[c.imp]||[]).push(...(c.rows||[]))}
  let nImp=0,nRows=0,nSkip=0,nMan=0,nAg=0;
  try{
    for(const imp of Object.values(o.imports||{})){if(!imp||!imp.id)continue;
      const rows=(inRows[imp.id]||[]).filter(r=>{if(!r||!r.id||existing.has(r.id)){nSkip++;return false}existing.add(r.id);return true});
      if(S.imports[imp.id]||!rows.length)continue;
      const ni={...imp,rows:rows.length,via:o.from||label||'JSON import'};delete ni.chunks;
      await Store.putImport(ni,rows);if(S.mode==='db'){S.imports[ni.id]=ni;for(let i=0;i<ni.chunks;i++)S.chunks[ni.id+'-'+i]={imp:ni.id,rows:rows.slice(i*300,(i+1)*300)}}
      nImp++;nRows+=rows.length}
    for(const r of Object.values(o.manual||{})){if(!r||!r.id||S.manual[r.id])continue;await Store.putManual(r);if(S.mode==='db')S.manual[r.id]=r;nMan++}
    for(const [k,m] of Object.entries(o.agents||{})){if(!m)continue;const cur=S.meta[k]||{};const merged={...m,...Object.fromEntries(Object.entries(cur).filter(([,v])=>v!==''&&v!=null))};
      if(m.lastTouch&&(!cur.lastTouch||m.lastTouch>cur.lastTouch))merged.lastTouch=m.lastTouch;
      if(JSON.stringify(merged)!==JSON.stringify(cur)){await Store.putMeta(k,merged);nAg++}}
    if(o.settings){const s=o.settings,cur=S.settings;cur.myLOs=[...new Set([...(cur.myLOs||[]),...(s.myLOs||[])].map(x=>String(x).trim()).filter(Boolean))];
      cur.mappings={...(s.mappings||{}),...(cur.mappings||{})};for(const k of ['phone','email','web'])if(!cur[k]&&s[k])cur[k]=s[k];await Store.putSettings()}
    if(o.alerts){let ch=false;for(const [k,v] of Object.entries(o.alerts))if(!S.alerts[k]){S.alerts[k]=v;ch=true}if(ch)await Store.putAlerts()}
  }catch(e){dbErr(e);bump();return}
  bump();toast(`Imported ${nImp} file${nImp===1?'':'s'} (${nRows} rows${nSkip?`, ${nSkip} already here`:''}), ${nMan} manual entr${nMan===1?'y':'ies'}, ${nAg} agent note${nAg===1?'':'s'}.`);
}

/* ---------- snapshot + drafts ---------- */
let snapK=null,draftTab='call';
function insights(a,s,s24){
  const out=[];
  if(s.fin){const [lo,x]=s.topLOs[0];out.push(x.mine?`You are their most-used loan officer (${x.n} of ${s.fin} financed deals).`:`${pct(x.n/s.fin)} of their financed deals go to ${lo}${x.lnd&&x.lnd!==lo?' ('+x.lnd+')':''}.`)}
  if(s.units)out.push(s.L>s.B*1.5?`Mostly a listing agent (${s.L} list vs ${s.B} buy sides) — buyers on their listings are a co-marketing angle.`:s.B>s.L*1.5?`Mostly works with buyers (${s.B} buy vs ${s.L} list sides) — pre-approval speed matters most to them.`:`Balanced between listing and buyer sides (${s.L} / ${s.B}).`);
  if(s24.prices.length>=3){const p=[...s24.prices].sort((x,y)=>x-y);out.push(`Typical price band ${money(p[Math.floor(p.length*.1)])}–${money(p[Math.floor(p.length*.9)])} (median ${money(median(p))}).`)}
  const tl=s24.topLoans.filter(([k])=>k!=='Cash');if(tl.length){const tot=tl.reduce((x,[,n])=>x+n,0);out.push(`Loan mix leans ${tl[0][0]} (${pct(tl[0][1]/tot)} of financed deals)${tl[0][0]==='VA'?' — strong fit for VA-focused outreach':tl[0][0]==='FHA'?' — first-time buyer focus':''}.`)}
  const cash=s24.loans.Cash||0;if(cash>=2)out.push(`${cash} cash deals in 24 months.`);
  const lastMine=a.deals.find(d=>d.r.mine&&d.r.sc==='closed');out.push(lastMine?`Last deal with you closed ${fmtDate(lastMine.r.cd)}.`:'No closed deals with you in your data yet.');
  if(a.active.length)out.push(`${a.active.length} active listing${a.active.length>1?'s':''} in your data.`);
  out.push(a.meta.lastTouch?`Last touch logged ${fmtDate(a.meta.lastTouch)} (${daysBetween(a.meta.lastTouch,today())} days ago).`:'No touch logged yet.');
  return out;
}
function nextTouch(a,t){
  const comp=a.deals.find(d=>d.r.sc==='closed'&&!d.r.mine&&d.r.lt2!=='Cash'&&cleanName(d.r.lo||d.r.lnd)&&d.r.cd>=addDays(t,-60));
  const oh=a.active.find(d=>d.r.oh&&d.r.oh>=t&&d.r.oh<=addDays(t,14));
  const rc=a.deals.find(d=>d.r.sc==='closed'&&d.r.cd>=addDays(t,-21));
  const lt=a.meta.lastTouch;
  if(a.partner&&comp)return ['call',`Call this week. They closed ${comp.r.ad||'a deal'} with ${cleanName(comp.r.lo||comp.r.lnd)} on ${fmtDate(comp.r.cd)}. Ask how it went and what would have made them call you.`];
  if(oh)return ['promo',`Offer financing support for the open house at ${oh.r.ad||'their listing'} on ${fmtDate(oh.r.oh)} — a flyer or co-hosting, with costs split fairly.`];
  if(rc)return ['social',`Congratulate them on ${rc.r.ad||'their recent closing'} (${fmtDate(rc.r.cd)}) — a quick text or a public post if they're OK with it.`];
  if(!lt||daysBetween(lt,t)>30)return [a.partner?'call':'email',a.partner?`It's been ${lt?daysBetween(lt,t)+' days':'a while'} since your last logged touch. Call to check on their pipeline.`:`Introduce yourself with a short, specific email and ask for 20 minutes.`];
  return ['email',`You touched base ${daysBetween(lt,t)} days ago. Send a market note or a useful resource for their buyers.`];
}
function sig(full){
  const s=S.settings;const lines=[s.name||'Steven Shearrill',`${s.title||'Mortgage Loan Officer'} | NMLS #2449246`,'Patriot Pacific Financial Corp | NMLS #1921615','California DRE #01988316'];
  if(full){if(s.phone)lines.push(s.phone);if(s.email)lines.push(s.email);if(s.web)lines.push(s.web);lines.push('Equal Housing Opportunity')}
  return lines.join('\n');
}
const shortSig=()=>`${S.settings.name||'Steven Shearrill'}, NMLS #2449246 | Patriot Pacific Financial Corp, NMLS #1921615 | CA DRE #01988316 | Equal Housing Opportunity`;
const RESPA=`RESPA Section 8 — read before agreeing to anything:
• No fee, kickback or other thing of value may be given or accepted for referring settlement-service business. Nothing in this proposal is conditioned on referrals.
• Shared marketing costs are split by each party's fair share of the piece (space, prominence and use), at fair market value — each party pays its own share directly to the vendor.
• Keep a written co-marketing agreement and copies of invoices. Have your compliance team review before it runs.
• Don't add rates, payments or APRs to the piece without the full Regulation Z (trigger-term) disclosures.`;
function drafts(a){
  const first=a.name.split(' ')[0],me=S.settings.name||'Steven Shearrill',meFirst=me.split(' ')[0],t=today();
  const s=stats(a,rangeStart('12m',t)),s24=stats(a,rangeStart('24m',t));
  const rc=a.deals.find(d=>d.r.sc==='closed'),lst=a.active.find(d=>d.r.oh&&d.r.oh>=t)||a.active[0];
  const comp=a.partner&&a.deals.find(d=>d.r.sc==='closed'&&!d.r.mine&&d.r.lt2!=='Cash'&&cleanName(d.r.lo||d.r.lnd));
  const mainLoan=s24.topLoans.filter(([k])=>k!=='Cash')[0]?.[0];
  const area=a.city||rc?.r.ci||'your area';
  const reason=comp?`I saw ${comp.r.ad||'your recent deal'} closed — congratulations. I'd like to understand how the financing went and where I can make the next one easier for you.`:a.partner?`Checking in on your pipeline and anything your buyers need from me.`:`I've watched your business in ${area}${s.units?` — ${s.units} closed sides in the last year`:''} — and I'd like to be a resource for your buyers.`;
  const call=`CALL SCRIPT — ${a.name}${a.office?' ('+a.office+')':''}
Internal notes — not for the agent.

Opener
"Hi ${first}, it's ${meFirst} with Patriot Pacific Financial. Do you have two minutes?"

Why I'm calling
"${reason}"

Questions
• "What's slowing your buyers down most right now?"
• "Do you have anyone who was told 'no' or 'not yet' by a lender that I could take a second look at?"${mainLoan?`\n• "A lot of your deals are ${mainLoan}. Any ${mainLoan} buyers coming up I could help with?"`:''}${lst?`\n• "How is ${lst.r.ad||'your new listing'} going? Want help with financing questions from buyers there?"`:''}
• "How do you like to get updates on a loan — text, call or email?"

Ask
"Could we grab 20 minutes next week, coffee or a quick call?"

Remember: never offer or accept anything of value for referrals (RESPA Section 8).`;
  const email=`Subject: ${comp?'Congrats on '+(comp.r.ad||'the recent closing'):a.partner?'Checking in, '+first:'Quick intro — '+me+', Patriot Pacific Financial'}

Hi ${first},

${comp?`Congratulations on ${comp.r.ad||'your recent closing'}${comp.r.ci?' in '+comp.r.ci:''}. `:''}${a.partner?`Thanks again for the trust you've put in me with your clients. I wanted to check in and see what's coming up for you and your buyers.`:`I'm ${me}, a loan officer with Patriot Pacific Financial Corp${area!=='your area'?', working with buyers in '+area:''}. I've noticed your work${s.units?` — ${s.units} closed sides over the last year`:''} and I'd like to be a resource for you.`}

What I can offer your buyers:
• Clear, upfront pre-approvals and a straight answer on what's possible
• Proactive updates to you and your client at every step to closing${mainLoan?`\n• Experience with ${mainLoan} financing, which shows up often in your deals`:''}

Would you have 20 minutes next week for coffee or a call?

Best,
${sig(true)}`;
  const L=lst?.r;
  const promo=`CO-MARKETING / LISTING-PROMO BUNDLE — ${L?(L.ad||'listing')+(L.ci?', '+L.ci:''):'for '+a.name}

${RESPA}

— Flyer copy —
${L?`${L.ad||'Featured home'}${L.ci?', '+L.ci:''}
Offered at ${moneyFull(L.p)}${L.oh?`\nOpen house: ${fmtDate(L.oh)}`:''}

Listed by ${a.name}${a.office?', '+a.office:''}`:`Featured listing: address, price and open-house date

Listed by ${a.name}${a.office?', '+a.office:''}`}

Thinking about buying? Get your financing questions answered before you write an offer.
Talk with ${me} — ${sig(false).split('\n').slice(1).join(' | ')}${S.settings.phone?' | '+S.settings.phone:''}
Equal Housing Opportunity. This is not a commitment to lend; all loans subject to credit approval and program guidelines.

— Social caption for the listing —
${L?`Just listed${L.ci?' in '+L.ci:''}: ${L.ad||'a beautiful home'}, offered at ${moneyFull(L.p)}.${L.oh?` Open house ${fmtDate(L.oh)}.`:''} Listing by ${a.name}. Questions about financing? Reach out to ${me}.`:`New listing with ${a.name} — financing questions? Reach out to ${me}.`}
${shortSig()}

— Cost-split worksheet (fill in) —
Total cost: $____  | ${a.name}'s share of space/use: ___%  = $____ | ${me}'s share: ___% = $____
Each party pays its own share directly to the vendor.`;
  const social=`${rc?`Congratulations to ${a.name}${a.office?' of '+a.office:''} on another closing${rc.r.ci?' in '+rc.r.ci:''}! 🎉`:`Shout-out to ${a.name}${a.office?' of '+a.office:''} for the great work${area!=='your area'?' in '+area:''}!`} ${a.partner?`Always a pleasure working alongside you.`:`Great to see the hard work paying off.`} #RealEstate${a.city?' #'+a.city.replace(/[^A-Za-z]/g,''):''} #Homeownership

${shortSig()}

Before posting: get ${first}'s OK, and don't name the buyers or the address without their permission.`;
  return {call,email,promo,social};
}
const DT={call:'Call script',email:'Email',promo:'Co-marketing bundle',social:'Social congrats'};
function openSnap(k,tab){
  const d=derive(),a=d.agents[k];if(!a){toast('That agent is not in your data.');return}
  snapK=k;if(tab)draftTab=tab;
  const t=d.t,s=stats(a,rangeStart('12m',t)),s24=stats(a,rangeStart('24m',t)),[nt,ntText]=nextTouch(a,t);if(!tab)draftTab=nt;
  const dr=drafts(a),m=a.meta,maxLo=Math.max(1,...s24.topLOs.map(([,x])=>x.n)),loanTot=Math.max(1,...s24.topLoans.map(x=>x[1]));
  const co=Object.entries(s24.co).sort((p,q)=>q[1]-p[1]).slice(0,10);
  const srcs=[...new Set(a.deals.map(x=>x.r.src))].map(impName);
  const el=R.querySelector('dialog.api-sheet');if(!el)return;
  el.innerHTML=`<div class="api-sheet-h"><div style="flex:1"><h3 class="api-h1" style="margin:0">${esc(a.name)}</h3><div class="api-mute api-small">${esc([a.office,a.city].filter(Boolean).join(' · ')||'No brokerage on file')}${a.ros&&(a.ros.ph||a.ros.em)?' · '+esc([a.ros.ph,a.ros.em].filter(Boolean).join(' · ')):''}</div>
   <div class="api-row" style="margin-top:6px;gap:4px">${a.partner?'<span class="api-pill p">Partner</span>':''}${a.prospect?'<span class="api-pill me">Prospect</span>':''}${S.demo?'<span class="api-pill demo">DEMO — fictional</span>':''}<span class="api-sub">Sources: ${esc(srcs.join(', ')||'manual')}</span></div></div>
   <button type="button" class="api-sm" data-act="close" aria-label="Close">Close</button></div>
  <div class="api-sheet-b">
   <div class="api-kpis" style="margin:0"><div class="api-kpi"><div class="v">${s.units}</div><div class="l">Sides, 12 mo${s.fromRoster?' (roster)':''}</div></div><div class="api-kpi"><div class="v">${money(s.vol)}</div><div class="l">Volume, 12 mo</div></div><div class="api-kpi"><div class="v">${money(s.avg)}</div><div class="l">Avg price</div></div><div class="api-kpi"><div class="v">${s.L} / ${s.B}</div><div class="l">List / buy sides</div></div><div class="api-kpi"><div class="v acc">${s.fin?pct(s.share):'—'}</div><div class="l">Your wallet share (${s.mine} of ${s.fin})</div></div></div>
   <div class="api-next"><b>Suggested next touch</b><p style="margin:4px 0 8px">${esc(ntText)}</p><div class="api-row"><button type="button" class="api-sm api-pri" data-act="draft" data-v="${nt}">Open ${esc(DT[nt].toLowerCase())}</button><button type="button" class="api-sm" data-act="touch">Log a touch today</button></div></div>
   <div class="api-two"><div class="api-card"><h4 class="api-h3">Key insights</h4><ul class="api-ins">${insights(a,s,s24).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="api-card"><h4 class="api-h3">Loan types · 24 mo</h4>${s24.topLoans.map(([k2,n])=>`<div class="api-hbar"><span>${esc(k2)}</span><div class="t"><i style="width:${Math.round(n/loanTot*100)}%"></i></div><span class="api-mute">${n}</span></div>`).join('')||'<p class="api-mute">No loan types in the data.</p>'}
    <h4 class="api-h3" style="margin-top:14px">Top loan officers · 24 mo</h4>${s24.topLOs.slice(0,6).map(([k2,x])=>`<div class="api-hbar"><span title="${esc(k2)}">${esc(k2)}</span><div class="t"><i class="${x.mine?'me':''}" style="width:${Math.round(x.n/maxLo*100)}%"></i></div><span class="api-mute">${x.n}</span></div>`).join('')||'<p class="api-mute">No lender or LO data.</p>'}</div></div>
   <div class="api-card"><h4 class="api-h3">Agents they close with</h4><div class="api-row" style="gap:6px">${co.map(([n,c])=>`<button type="button" class="api-sm" data-act="snap" data-k="${esc(slug(n))}">${esc(n)} · ${c}</button>`).join('')||'<span class="api-mute">No other-side agents in the data.</span>'}</div></div>
   <div class="api-card"><div class="api-row"><h4 class="api-h3" style="margin:0">Drafts</h4><span class="api-mute api-small">Copy and send yourself — nothing is sent from here.</span></div>
    <div class="api-seg" role="group" aria-label="Draft type" style="margin:10px 0">${Object.entries(DT).map(([k2,l])=>`<button type="button" data-act="draft" data-v="${k2}" aria-pressed="${draftTab===k2}">${l}</button>`).join('')}</div>
    ${draftTab==='promo'?'<p class="api-warnbox">RESPA Section 8: no thing of value for referrals; shared costs split by each party\'s fair share of use. The caution is included in the copied text.</p>':''}
    <pre class="api-draft" data-id="draftText">${esc(dr[draftTab])}</pre>
    <div class="api-row" style="margin-top:10px"><button type="button" class="api-pri" data-act="copy">Copy ${esc(DT[draftTab].toLowerCase())}</button></div></div>
   <div class="api-card"><h4 class="api-h3">Transaction history</h4><div class="api-tablewrap" style="box-shadow:none"><table class="api-stack"><thead><tr><th>Date</th><th>Address</th><th>Side</th><th class="n">Price</th><th>Status</th><th>Loan</th><th>Loan officer</th><th>Source</th></tr></thead><tbody>
    ${a.deals.slice(0,150).map(({r,side})=>`<tr><td>${esc(fmtDate(r.date))}</td><td>${esc(r.ad||'—')}${r.ci?'<div class="api-sub">'+esc(r.ci)+'</div>':''}</td><td>${side==='L'?'List':side==='B'?'Buy':'Both'}</td><td class="n">${moneyFull(r.p)}</td><td>${esc(r.st||r.sc)}</td><td>${esc(r.lt2||'—')}</td><td>${r.lo||r.lnd?`<span class="api-pill${r.mine?' me':''}">${esc(cleanName(r.lo||r.lnd))}</span>`:'—'}</td><td class="api-sub">${esc(impName(r.src))}</td></tr>`).join('')||'<tr><td colspan="8" class="api-mute">No transactions yet.</td></tr>'}</tbody></table></div></div>
   <div class="api-card"><h4 class="api-h3">Contact &amp; notes</h4><form data-form="meta" class="api-map">
    <label class="api-f">Brokerage<input data-id="mm_office" value="${esc(m.office||a.office||'')}"></label><label class="api-f">City<input data-id="mm_city" value="${esc(m.city||a.city||'')}"></label>
    <label class="api-f">Phone<input data-id="mm_phone" type="tel" value="${esc(m.phone||a.ros?.ph||'')}"></label><label class="api-f">Email<input data-id="mm_email" type="email" value="${esc(m.email||a.ros?.em||'')}"></label>
    <label class="api-f" style="grid-column:1/-1">Notes<textarea data-id="mm_notes">${esc(m.notes||'')}</textarea></label>
    <label class="api-f">Partner status<select data-id="mm_partner"><option value="auto"${m.partner==null?' selected':''}>Automatic (closed with you)</option><option value="yes"${m.partner===true?' selected':''}>Partner</option><option value="no"${m.partner===false?' selected':''}>Not a partner</option></select></label>
    <label class="api-chk"><input type="checkbox" data-id="mm_watch"${m.watch?' checked':''}> Watch this agent</label>
    <div class="api-row" style="grid-column:1/-1"><button class="api-pri">Save</button></div></form></div>
  </div>`;
  if(!el.open){try{el.showModal()}catch(e){el.setAttribute('open','')}}
}

/* ---------- exports ---------- */
function csvOf(rows){return rows.map(r=>r.map(v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\n')}
function tableCSV(what){
  const d=derive();
  if(what==='agents')return csvOf([['Agent','Brokerage','City','Partner','Sides','Volume','Avg price','List sides','Buy sides','Loan types','Top loan officers','Your share','Financed deals','Last activity'],...agentRows(d).map(({a,s})=>[a.name,a.office,a.city,a.partner?'yes':'',s.units,Math.round(s.vol),Math.round(s.avg),s.L,s.B,s.topLoans.map(([k,n])=>k+' '+n).join('; '),s.topLOs.slice(0,3).map(([k,x])=>k+' '+x.n).join('; '),s.fin?Math.round(s.share*100)+'%':'',s.fin,a.last])]);
  if(what==='wallet')return csvOf([['Agent','Brokerage','Financed','With you','Others','Share',...quarters(d.t,8).map(q=>q.k+' you/total')],...walletRows(d).map(({a,s,tr})=>[a.name,a.office,s.fin,s.mine,s.fin-s.mine,s.fin?Math.round(s.share*100)+'%':'',...tr.map(x=>x.m+'/'+x.f)])]);
  return csvOf([['Loan officer','Lender','Deals','Volume','Avg price','Agents','Your partners','Top agents'],...loRows(d).map(r=>[r.lo,r.lender,r.n,Math.round(r.vol),Math.round(r.avg),r.agents,r.pAgents,Object.entries(r.ag).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,c])=>n+' '+c).join('; ')])]);
}
async function exportCSV(what){
  const data=tableCSV(what),name=`partner-intel-${what}-${today()}${S.demo?'-DEMO':''}.csv`;
  try{const dl=window.claude&&window.claude.use&&await window.claude.use('downloads');if(dl){await dl.save({filename:name,data:new Blob([data],{type:'text/csv'})});toast('Saved '+name);return}}catch(e){if(e&&(e.code==='cancelled'||e.code==='declined'))return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('If no download started, use Copy CSV instead.')}catch(e){toast('Download is not available here — use Copy CSV.')}
}
async function copyText(t,msg){try{await navigator.clipboard.writeText(t);toast(msg||'Copied.')}catch(e){toast('Copy was blocked — select the text and copy it manually.')}}

/* ---------- demo (fictional, never saved) ---------- */
function makeDemo(){
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
  const agents=Array.from({length:16},(_,i)=>'Demo Agent '+String.fromCharCode(65+i)),offices=['Demo Realty North','Demo Homes Coastal','Demo Brokerage Group','Demo Properties'];
  const off={};agents.forEach((a,i)=>off[a]=offices[i%4]);
  const me=(S.settings.myLOs||[])[0]||'Steven Shearrill',los=[[me,'Patriot Pacific Financial Corp'],['Demo LO Alpha','Demo Lender One'],['Demo LO Bravo','Demo Lender Two'],['Demo LO Charlie','Demo Lender Three'],['Demo LO Delta','Demo Lender One']];
  const cities=['Demo City East','Demo City West','Demo Harbor','Demo Valley'],loans=['Conventional','Conventional','FHA','VA','VA','Jumbo','Cash'],t=today(),deals=[];
  for(let i=0;i<260;i++){
    const la=agents[Math.floor(rnd()**1.6*16)],ba=agents[Math.floor(rnd()**1.4*16)],lt=pick(loans),lo=lt==='Cash'?null:(agents.indexOf(ba)%5===0&&rnd()<.65?los[0]:pick(los.slice(rnd()<.2?0:1)));
    const cd=addDays(t,-Math.floor(rnd()*700)),p=Math.round((450+rnd()*900)/5)*5000;
    deals.push({id:'d'+i,k:'t',la,lof:off[la],ba,bof:off[ba],lo:lo?.[0],lnd:lo?.[1],p,cd,lt,ad:(100+i)+' Demo St',ci:pick(cities),st:'Closed',src:'demo'});
  }
  for(let i=0;i<14;i++){const la=agents[i];deals.push({id:'l'+i,k:'l',la,lof:off[la],p:Math.round((500+rnd()*800)/5)*5000,ld:addDays(t,-Math.floor(rnd()*20)),oh:rnd()<.6?addDays(t,Math.floor(rnd()*12)):undefined,ad:(500+i)+' Sample Ave',ci:pick(cities),st:'Active',src:'demo'})}
  return {deals,roster:[]};
}

/* ---------- toast & nav ---------- */
function toast(m){if(typeof cfg.toast==='function'){try{cfg.toast(m);return}catch(e){}}let e=document.querySelector('.api-toast');if(!e){e=document.createElement('div');e.className='api-toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=m;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,4200)}
function go(tab){UI.tab=tab;UI.show=200;saveUI();bump();try{R&&R.scrollIntoView({block:'start'})}catch(e){}}

/* ---------- events (delegated on the root, so they go away with it) ---------- */
function setAlert(key,val){if(S.demo){if(val)S.alerts[key]=val;else delete S.alerts[key];bump();return}
  if(S.mode==='db'&&!S.ready){toast('Still loading your saved data — try again in a moment.');return}
  if(val)S.alerts[key]=val;else delete S.alerts[key];
  const live=new Set(derive().alerts.map(x=>x.key));for(const k of Object.keys(S.alerts))if(!live.has(k))delete S.alerts[k];
  bump();safe(Store.putAlerts()).catch(()=>{})}
function clearDemo(){S.demo=null;S.alerts={};Dver=-1;
  if(S.mode==='local'){const v=lsGet('api_store_v1',null);S.alerts=v?.alerts||{}}
  else if(db){try{db.doc(C.alertstate+'/main').get().then(s=>{S.alerts=s.exists?{...(s.data().s||{})}:{};bump()}).catch(()=>{})}catch(e){}}
  bump();toast('Demo data cleared.')}
const guard=()=>{if(S.demo){toast('Clear the demo data first — demo mode does not save.');return false}if(S.mode==='db'&&!S.ready){toast('Still loading your saved data — try again in a moment.');return false}return true};
const val=id=>{const e=$('[data-id="'+id+'"]');return e?String(e.value).trim():''};
async function onClick(e){
  const b=e.target.closest('[data-act],th[data-k],th[data-lk]');if(!b||!R.contains(b))return;
  if(b.matches('th[data-k]')){const k=b.dataset.k;UI.sort=UI.sort.k===k?{k,d:-UI.sort.d}:{k,d:['name','office','city'].includes(k)?1:-1};saveUI();bump();return}
  if(b.matches('th[data-lk]')){const k=b.dataset.lk;UI.loSort=UI.loSort.k===k?{k,d:-UI.loSort.d}:{k,d:k==='lo'?1:-1};bump();return}
  const act=b.dataset.act;
  if(act==='tab'){go(b.dataset.tab)}
  else if(act==='pick'){$('.api-file').click()}
  else if(act==='jpick'){$('.api-jfile').click()}
  else if(act==='jexport'){exportJSON()}
  else if(act==='jcopy'){if(S.demo){toast('Clear the demo first — demo data is never exported.');return}copyText(JSON.stringify(exportObj()),'Data JSON copied — paste it into Import data (JSON) in the other dashboard.')}
  else if(act==='jpasteimp'){const t=val('jpaste');if(!t){toast('Paste the exported JSON first.');return}importJSON(t,'pasted JSON')}
  else if(act==='demo'){if(!(S.settings.myLOs||[]).length)S.settings.myLOs=['Steven Shearrill'];S.demo=makeDemo();S.alerts={};Dver=-1;go('alerts');toast('Fictional demo data loaded. It is not saved.')}
  else if(act==='cleardemo'){clearDemo()}
  else if(act==='aview'){UI.aview=b.dataset.v;bump()}
  else if(act==='atype'){UI.atype=b.dataset.v;saveUI();bump()}
  else if(act==='snap'){openSnap(b.dataset.k,b.dataset.draft)}
  else if(act==='done'){setAlert(b.dataset.key,{s:'done',at:today()})}
  else if(act==='snooze'){setAlert(b.dataset.key,{s:'snooze',until:addDays(today(),+S.settings.snoozeDays||7)})}
  else if(act==='reopen'){setAlert(b.dataset.key,null)}
  else if(act==='more'){UI.show+=200;bump()}
  else if(act==='export'){exportCSV(b.dataset.what)}
  else if(act==='copycsv'){copyText(tableCSV(b.dataset.what),'CSV copied — paste it into a spreadsheet.')}
  else if(act==='loscope'){UI.loPartners=b.dataset.v==='1';saveUI();bump()}
  else if(act==='close'){const dl=$('dialog.api-sheet');if(dl&&dl.open)dl.close();else if(dl)dl.removeAttribute('open')}
  else if(act==='draft'){openSnap(snapK,b.dataset.v)}
  else if(act==='copy'){const p=$('[data-id=draftText]');copyText(p?p.textContent:'','Draft copied. Nothing was sent.')}
  else if(act==='touch'){if(S.demo){toast('Demo mode: not saved.');return}const a=derive().agents[snapK];try{await safe(Store.putMeta(snapK,{...a.meta,name:a.name,lastTouch:today()}));bump();toast('Touch logged for today.');openSnap(snapK,draftTab)}catch(e){}}
  else if(act==='doimport'){doImport()}
  else if(act==='cancelimp'){pendingImport=null;bump()}
  else if(act==='delimp'||act==='delman'){const w=b.closest('.api-confirm');w.innerHTML=`<span class="api-small">Delete for good?</span><button type="button" class="api-sm api-danger" data-act="${act}2" data-id="${esc(b.dataset.id)}">Delete</button><button type="button" class="api-sm" data-act="nodel">Keep</button>`}
  else if(act==='nodel'){bump()}
  else if(act==='delimp2'){const imp=S.imports[b.dataset.id];if(imp){try{await safe(Store.delImport(imp));if(S.mode==='db'){delete S.imports[imp.id];for(let i=0;i<(imp.chunks||1);i++)delete S.chunks[imp.id+'-'+i];bump()}toast('Import deleted.')}catch(e){}}}
  else if(act==='delman2'){try{await safe(Store.delManual(b.dataset.id));if(S.mode==='db'){delete S.manual[b.dataset.id];bump()}toast('Entry deleted.')}catch(e){}}
}
let inT=0;
function onInput(e){const id=e.target.dataset&&e.target.dataset.id;
  if(id==='fq'){clearTimeout(inT);inT=setTimeout(()=>{UI.q=e.target.value;UI.show=200;const pos=e.target.selectionStart;render();const f=$('[data-id=fq]');if(f){f.focus();try{f.setSelectionRange(pos,pos)}catch(_){}}},200)}
  if(id==='fmin'){clearTimeout(inT);inT=setTimeout(()=>{UI.minUnits=+e.target.value||0;render();const f=$('[data-id=fmin]');if(f)f.focus()},400)}}
function onChange(e){const t=e.target,id=t.dataset&&t.dataset.id;
  if(t.classList.contains('api-file')){readFile(t.files[0]);t.value='';return}
  if(t.classList.contains('api-jfile')){const f=t.files[0];t.value='';if(f)f.text().then(x=>importJSON(x,f.name));return}
  if(id==='frange'){UI.range=t.value;saveUI();bump()}
  else if(id==='fcity'){UI.city=t.value;bump()}else if(id==='foffice'){UI.office=t.value;bump()}
  else if(id==='fpart'){UI.partnerOnly=t.checked;saveUI();bump()}else if(id==='wall'){UI.wallAll=t.checked;saveUI();bump()}
  else if(id==='mkind'&&pendingImport){pendingImport.kind=t.value;pendingImport.map=guessMap(pendingImport.headers,t.value==='r'?RF:TF);bump()}
  else if(t.dataset&&t.dataset.map&&pendingImport){pendingImport.map[t.dataset.map]=t.value;bump()}}
async function onSubmit(e){const f=e.target.dataset&&e.target.dataset.form;if(!f)return;e.preventDefault();
  if(f==='meta'){const a=derive().agents[snapK];if(!a)return;const m=a.meta||{},pv=val('mm_partner');
    const nm={...m,name:a.name,office:val('mm_office'),city:val('mm_city'),phone:val('mm_phone'),email:val('mm_email'),notes:val('mm_notes'),partner:pv==='yes'?true:pv==='no'?false:null,watch:$('[data-id=mm_watch]').checked};
    if(S.demo){toast('Demo mode: changes are not saved.');return}
    try{await safe(Store.putMeta(a.k,nm));bump();toast('Saved.');openSnap(a.k,draftTab)}catch(_){}return}
  if(!guard())return;
  if(f==='my'){S.settings.myLOs=val('myLOs').split(',').map(s=>s.trim()).filter(Boolean);bump();safe(Store.putSettings()).then(()=>toast('Loan officer names saved.')).catch(()=>{})}
  else if(f==='sig'){Object.assign(S.settings,{name:val('s_name')||'Steven Shearrill',title:val('s_title')||'Mortgage Loan Officer',phone:val('s_phone'),email:val('s_email'),web:val('s_web'),snoozeDays:+val('s_snooze')||7,compDays:+val('s_comp')||180});bump();safe(Store.putSettings()).then(()=>toast('Saved.')).catch(()=>{})}
  else if(f==='man'){const raw={};TF.forEach(([k])=>raw[k]=val('m_'+k));const map={};TF.forEach(([k])=>map[k]=k);
    const o=normRow(raw,map,raw.st&&!/sold|closed/i.test(raw.st)?'l':'t');if(!o.la&&!o.ba){toast('Add a listing or buyer agent name.');return}
    o.id='m'+uid();o.at=new Date().toISOString();try{await safe(Store.putManual(o));if(S.mode==='db'){S.manual[o.id]=o;bump()}toast('Entry added.')}catch(_){}}
  else if(f==='ag'){const name=cleanName(val('a_name'));if(!name)return;const k=slug(name);
    try{await safe(Store.putMeta(k,{...(S.meta[k]||{}),name,office:val('a_office'),city:val('a_city'),phone:val('a_phone'),email:val('a_email'),partner:$('[data-id=a_partner]').checked?true:null,watch:$('[data-id=a_watch]').checked}));bump();toast(name+' saved.')}catch(_){}}
}
function onKey(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('tr[data-act=snap]'))openSnap(e.target.dataset.k)}
function onDrag(e){const z=e.target.closest&&e.target.closest('[data-drop]');if(!z)return;e.preventDefault();
  if(e.type==='dragover')z.classList.add('over');else if(e.type==='dragleave')z.classList.remove('over');else if(e.type==='drop'){z.classList.remove('over');readFile(e.dataTransfer.files[0])}}

/* ---------- styles (scoped to .api; colours come from the host's own variables) ---------- */
const CSS=`.api{${cfg.vars}--a-demo:color-mix(in srgb,var(--a-warn) 16%,var(--a-card));color:var(--a-ink);font-size:15px;line-height:1.5;min-width:0}
.api *{box-sizing:border-box;min-width:0}.api [hidden]{display:none!important}
.api .api-top{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.api .api-brand{display:flex;flex-direction:column;line-height:1.25;margin-right:auto}.api .api-brand b{font-size:17px}.api .api-brand span{font-size:12px;color:var(--a-mute)}
.api .api-tabs{display:flex;gap:4px;background:var(--a-fill);border-radius:10px;padding:3px;overflow-x:auto;max-width:100%}
.api .api-tabs button{flex:none;border:0;background:transparent;color:var(--a-ink);padding:7px 12px;border-radius:8px;font-size:14px;font-weight:500;min-height:36px;display:flex;align-items:center;gap:6px;cursor:pointer;box-shadow:none}
.api .api-tabs button[aria-current=page]{background:var(--a-card);box-shadow:0 1px 3px rgb(0 0 0/.14);color:var(--a-ink)}
.api .api-count{background:var(--a-bad);color:#fff;border-radius:10px;font-size:11px;padding:0 6px;min-width:18px;text-align:center}
.api .api-h1{font-size:clamp(22px,3.4vw,30px);line-height:1.1;letter-spacing:-.02em;margin:4px 0 8px;font-weight:700;text-transform:none;font-family:inherit}
.api .api-h2{font-size:19px;margin:0 0 4px;line-height:1.25;font-weight:650;font-family:inherit;text-transform:none}
.api .api-h3{font-size:15px;margin:0 0 8px;font-weight:650;font-family:inherit;text-transform:none;letter-spacing:0}
.api p{margin:0 0 10px}.api .api-mute{color:var(--a-mute)}.api .api-small{font-size:13px}
.api .api-lede{font-size:16px;color:var(--a-mute);max-width:64ch;margin:0 0 16px}.api .api-empty .api-lede{margin-inline:auto}
.api .api-card{background:var(--a-card);border:1px solid var(--a-line);border-radius:var(--a-radius);padding:16px;box-shadow:var(--a-shadow)}
.api .api-grid{display:grid;gap:14px}
.api .api-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin-bottom:16px}
.api .api-kpi{background:var(--a-card);border:1px solid var(--a-line);border-radius:var(--a-radius);padding:12px 14px}
.api .api-kpi .v{font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.1;font-variant-numeric:tabular-nums}.api .api-kpi .l{font-size:12px;color:var(--a-mute)}.api .api-kpi .v.acc{color:var(--a-acc)}
.api .api-src{font-size:12.5px;color:var(--a-mute);margin:-2px 0 12px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}.api .api-src b{color:var(--a-ink)}
.api .api-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.api .api-spacer{margin-left:auto}
.api button{font:inherit;font-size:14px;font-weight:550;border:1px solid var(--a-line);border-radius:999px;padding:7px 15px;min-height:40px;cursor:pointer;background:var(--a-fill);color:var(--a-ink);display:inline-flex;align-items:center;gap:6px;justify-content:center;text-transform:none;letter-spacing:0}
.api button:hover{border-color:var(--a-acc)}
.api button.api-pri{background:var(--a-acc);border-color:var(--a-acc);color:var(--a-acc-ink)}
.api button.api-ghost{background:transparent;border-color:transparent;color:var(--a-acc);padding-inline:10px}
.api button.api-danger{background:transparent;border-color:transparent;color:var(--a-bad)}
.api button.api-sm{min-height:34px;padding:4px 12px;font-size:13px}.api button.api-tiny{min-height:30px;padding:2px 6px}
.api button:disabled{opacity:.45;cursor:default}
.api :focus-visible{outline:2px solid var(--a-acc);outline-offset:2px}
.api input,.api select,.api textarea{font:inherit;font-size:15px;color:var(--a-ink);background:var(--a-soft);border:1px solid var(--a-line);border-radius:8px;padding:8px 10px;min-height:42px;width:100%}
.api textarea{min-height:110px;resize:vertical;line-height:1.45}
.api label.api-f{display:grid;gap:4px;font-size:12.5px;color:var(--a-mute);margin:0;text-transform:none;letter-spacing:0;font-family:inherit}
.api label.api-chk{display:inline-flex;gap:8px;align-items:center;font-size:14px;min-height:40px;cursor:pointer;color:var(--a-ink);margin:0}
.api label.api-chk input{width:18px;height:18px;min-height:0;accent-color:var(--a-acc)}
.api .api-filters{display:grid;grid-template-columns:2fr repeat(4,minmax(0,1fr));gap:10px;margin-bottom:12px}
@media(max-width:820px){.api .api-filters{grid-template-columns:1fr 1fr}.api .api-filters .q{grid-column:1/-1}}
.api .api-tablewrap{overflow-x:auto;background:var(--a-card);border:1px solid var(--a-line);border-radius:var(--a-radius)}
.api table{border-collapse:collapse;width:100%;font-size:13.5px}
.api th,.api td{padding:9px 11px;text-align:left;border-bottom:1px solid var(--a-line);vertical-align:top}
.api tr:last-child td{border-bottom:0}
.api th{font-size:11.5px;font-weight:600;color:var(--a-mute);white-space:nowrap;background:var(--a-card);position:sticky;top:0;text-transform:none;letter-spacing:0}
.api th[data-k],.api th[data-lk]{cursor:pointer;user-select:none}.api th .ar{font-size:10px;margin-left:3px}
.api td.n,.api th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.api tbody tr.click{cursor:pointer}.api tbody tr.click:hover{background:var(--a-soft)}
.api .api-name{font-weight:600}.api .api-sub{font-size:12px;color:var(--a-mute)}
.api .api-pill{display:inline-block;font-size:11.5px;padding:2px 8px;border-radius:20px;background:var(--a-fill);margin:1px 2px 1px 0;white-space:nowrap}
.api .api-pill.me{background:color-mix(in srgb,var(--a-acc) 16%,transparent);color:var(--a-acc);font-weight:600}
.api .api-pill.p{background:color-mix(in srgb,var(--a-good) 16%,transparent);color:var(--a-good);font-weight:600}
.api .api-pill.demo{background:var(--a-demo);color:var(--a-warn);font-weight:700}
.api .api-meter{height:8px;border-radius:4px;background:var(--a-fill);overflow:hidden;min-width:60px}.api .api-meter i{display:block;height:100%;background:var(--a-acc);border-radius:4px;transition:width .6s ease}
.api .api-spark{display:flex;align-items:flex-end;gap:2px;height:28px}.api .api-spark i{width:8px;border-radius:2px;background:var(--a-acc);display:block}.api .api-spark i.e{background:var(--a-line);height:2px!important}
.api .api-hbar{display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr) auto;gap:8px;align-items:center;font-size:13.5px;margin-bottom:6px}
.api .api-hbar .t{height:12px;background:var(--a-fill);border-radius:6px;overflow:hidden}.api .api-hbar .t i{display:block;height:100%;background:var(--a-acc);border-radius:6px}.api .api-hbar .t i.me{background:var(--a-good)}
.api .api-hbar span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.api .api-demo-banner{background:var(--a-demo);color:var(--a-warn);border:1px solid var(--a-warn);border-radius:12px;padding:10px 14px;margin-bottom:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-weight:650}
.api .api-note{background:var(--a-soft);border:1px solid var(--a-line);border-radius:12px;padding:12px 14px;font-size:13.5px;color:var(--a-mute)}.api .api-note b{color:var(--a-ink)}
.api .api-empty{text-align:center;padding:36px 18px}
.api .api-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px;margin:18px 0;text-align:left}
.api .api-steps div{background:var(--a-soft);border-radius:12px;padding:12px}.api .api-steps b{display:block;margin-bottom:4px}
.api .api-drop{border:2px dashed var(--a-line);border-radius:14px;padding:24px;text-align:center;background:var(--a-card);transition:border-color .15s}.api .api-drop.over{border-color:var(--a-acc)}
.api .api-alerts{display:grid;gap:10px}
.api .api-alert{background:var(--a-card);border:1px solid var(--a-line);border-radius:var(--a-radius);padding:12px 14px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:start;animation:apiIn .35s ease both}
@keyframes apiIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.api .api-alert .ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:700;font-size:14px}
.api .ic.competitor{background:var(--a-bad)}.api .ic.prospect{background:var(--a-acc)}.api .ic.listing{background:#8e44ad}.api .ic.milestone{background:var(--a-warn)}.api .ic.social{background:var(--a-good)}
.api .api-alert .t{font-weight:600}.api .api-alert .d{font-size:13.5px;color:var(--a-mute)}.api .api-alert .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.api .api-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.api .api-chips button{min-height:34px;padding:5px 12px;font-size:13px}
.api .api-chips button[aria-pressed=true]{background:var(--a-ink);color:var(--a-card);border-color:var(--a-ink)}
.api .api-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}@media(max-width:760px){.api .api-two{grid-template-columns:1fr}}
.api dialog.api-sheet{border:0;padding:0;border-radius:18px;background:var(--a-bg);color:var(--a-ink);width:min(980px,calc(100vw - 20px));max-height:calc(100dvh - 20px);box-shadow:0 30px 80px rgb(0 0 0/.35)}
.api dialog.api-sheet::backdrop{background:rgb(0 0 0/.45)}
.api .api-sheet-h{position:sticky;top:0;background:color-mix(in srgb,var(--a-bg) 90%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);padding:14px 18px;display:flex;gap:12px;align-items:flex-start;border-bottom:1px solid var(--a-line);z-index:2}
.api .api-sheet-b{padding:16px 18px;display:grid;gap:14px}
.api .api-ins{margin:0;padding-left:18px}.api .api-ins li{margin-bottom:4px}
.api .api-next{background:color-mix(in srgb,var(--a-acc) 10%,var(--a-card));border-radius:12px;padding:12px 14px}.api .api-next b{color:var(--a-acc)}
.api .api-seg{display:flex;gap:4px;background:var(--a-fill);border-radius:10px;padding:3px;overflow-x:auto}
.api .api-seg button{flex:none;min-height:34px;border-radius:8px;background:transparent;border-color:transparent;font-size:13px;padding:5px 11px}
.api .api-seg button[aria-pressed=true]{background:var(--a-card);box-shadow:0 1px 3px rgb(0 0 0/.14)}
.api pre.api-draft{white-space:pre-wrap;font:13.5px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--a-card);border-radius:12px;padding:14px;margin:0;max-height:420px;overflow:auto;border:1px solid var(--a-line);color:var(--a-ink)}
.api .api-warnbox{border-left:4px solid var(--a-warn);background:color-mix(in srgb,var(--a-warn) 10%,var(--a-card));border-radius:10px;padding:9px 13px;font-size:13.5px}
.api .api-map{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}
.api .api-confirm{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}
.api .api-status{font-size:12.5px;color:var(--a-mute);display:flex;align-items:center;gap:6px}
.api .api-dot{width:8px;height:8px;border-radius:50%;background:var(--a-warn);display:inline-block;flex:none}.api .api-dot.ok{background:var(--a-good)}
.api .api-list{display:grid;gap:8px}.api .api-li{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--a-soft);border-radius:10px;padding:9px 11px;font-size:13.5px}.api .api-li .grow{flex:1 1 200px}
.api details summary{cursor:pointer;min-height:32px;display:flex;align-items:center}
.api-toast{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:#1d1d1f;color:#fff;padding:11px 16px;border-radius:12px;font-size:14px;z-index:9999;max-width:calc(100vw - 32px)}
@media(prefers-reduced-motion:reduce){.api *{transition:none!important;animation:none!important}}
@media(max-width:600px){.api table{font-size:12.5px}.api .api-stack thead{display:none}.api .api-stack tr{display:grid;padding-block:8px;border-bottom:1px solid var(--a-line)}.api .api-stack td{display:flow-root;border:0;padding:3px 10px;padding-inline-start:calc(7.5em + 10px);text-align:start}.api .api-stack td::before{content:attr(data-l);float:inline-start;width:7em;margin-inline-start:-7.5em;white-space:normal;color:var(--a-mute);font-size:11.5px}.api .api-stack td:empty{display:none}.api .api-stack td.n{text-align:start}.api .api-tabs button{padding:6px 9px;font-size:13px}}`;
function injectCSS(){if(document.getElementById('api-core-css'))return;const s=document.createElement('style');s.id='api-core-css';s.textContent=CSS;document.head.appendChild(s)}
/* stacked-table labels for phone width */
let mo=null;
function labelCells(){if(!R)return;for(const c of R.querySelectorAll('.api-stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;const tb=c.closest('table');c.dataset.l=(tb&&tb.rows[0]&&tb.rows[0].cells[i]?tb.rows[0].cells[i].textContent:'')||''}}

return {
  attach(el){
    injectCSS();R=el;R.classList.add('api');
    if(!R.__apiBound){R.__apiBound=1;
      R.addEventListener('click',onClick);R.addEventListener('input',onInput);R.addEventListener('change',onChange);R.addEventListener('submit',onSubmit);R.addEventListener('keydown',onKey);
      ['dragover','dragleave','drop'].forEach(t=>R.addEventListener(t,onDrag));
      try{mo&&mo.disconnect();mo=new MutationObserver(labelCells);mo.observe(R,{childList:true,subtree:true})}catch(e){}}
    render();connect();return this},
  render(){render()},
  state(){return {mode:S.mode,ready:S.ready,imports:Object.keys(S.imports).length,rows:Object.values(S.chunks).reduce((s,c)=>s+(c.rows||[]).length,0),manual:Object.keys(S.manual).length,agents:Object.keys(S.meta).length,demo:!!S.demo,tab:UI.tab}},
  /* summary for host widgets (Today cards etc.) — counts only, never invented */
  summary(){if(!S.ready)return null;const d=derive();return {open:d.alerts.filter(x=>alertStatus(x)==='open').length,partners:d.partners.length,agents:d.list.length,demo:!!S.demo,mode:S.mode}},
  connect,go,exportObj,importJSON,collections:C
};
};
/* ---------- VANESSA wiring: page #agentintel in a "Referral Partners" nav group ---------- */
(function(){
 if(typeof PAGE==="undefined"||typeof window.APIntelCore!=="function")return;
 const core=window.APIntelCore({
  ls:"vanessa.",host:"VANESSA",others:["the Command Deck","the standalone Agent Partner Intel page"],
  toast:m=>{if(typeof toast==="function")toast(m,4200)},
  getDb:async()=>{try{if(typeof ccDbGet==="function"){const d=await ccDbGet();if(d)return d}return window.claude&&window.claude.use?await window.claude.use("db"):null}catch(e){return null}},
  vars:"--a-bg:var(--bg);--a-card:var(--panel);--a-ink:var(--ink);--a-mute:var(--mut);--a-line:var(--line);--a-fill:var(--panel2);--a-soft:var(--panel2);--a-acc:var(--acc);--a-acc-ink:#fff;--a-good:var(--good);--a-warn:var(--warn);--a-bad:var(--bad);--a-radius:12px;--a-shadow:var(--shadow);"
 });
 window.API_CORE=core;
 PAGE.agentintel={html:()=>`<div id="api_root" style="margin-top:16px"></div>
  <p class="sm mut" style="margin:14px 0 0">Agent Partner Intel also runs as a <a href="https://claude.ai/artifact/1Jfg85DovAgjcsBYtyomKs" target="_blank" rel="noopener">standalone page ↗</a> and inside the Command Deck (Lending &amp; Real Estate). Each copy keeps its own data — move it with <b>Export data (JSON)</b> / <b>Import data (JSON)</b> on the Data tab. Drafts only; nothing is sent. RESPA Section 8: no thing of value for referrals.</p>`,
  mount(){const el=document.getElementById("api_root");if(el)core.attach(el)}};
 TITLES.agentintel="Agent Partner Intel";
 if(typeof PAGES!=="undefined"&&!PAGES.some(g=>g[1].some(x=>x[0]==="agentintel"))){
  let G=PAGES.find(p=>p[0]==="Referral Partners");
  if(!G){G=["Referral Partners",[]];const i=PAGES.findIndex(p=>p[0]==="Growth & Ops");PAGES.splice(i<0?PAGES.length:i+1,0,G)}
  G[1].unshift(["agentintel","Agent Partner Intel"]);
 }
 if(typeof SEARCH_ROUTES!=="undefined")SEARCH_ROUTES.unshift([/^(agent partner|partner intel|wallet share|referral partner|competitor lo|competing loan officer)/i,{hash:"agentintel"}]);
})();
