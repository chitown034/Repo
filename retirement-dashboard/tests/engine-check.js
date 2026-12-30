// Engine check: rules that must hold for any household, tested on random ones.
// Run:  node tests/engine-check.js [seed] [households]     (needs Playwright; exits 1 if a rule breaks)
const { chromium } = require('playwright'); const path = require('path');
const seed0 = +process.argv[2] || 1, N = +process.argv[3] || 60;
(async () => { const b = await chromium.launch(); const p = await b.newPage();
 await p.route(/^https?:/, r => r.abort()); // the engine needs no network; charts are skipped
 await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?nowelcome'); await p.waitForTimeout(500);
 const r = await p.evaluate(({ seed0, N }) => { const rng = mulberry32(seed0*977), U = (a, b) => a + (b - a)*rng(), P = a => a[Math.floor(rng()*a.length)], viol = {}, note = (k, d) => { (viol[k] = viol[k] || []).push(d); };
  const odds = (s, o) => { const q = project(s, o); return { m: monteCarlo(s, q, 300, 5).success, q }; }; let n = 0;
  for (let i = 0; i < N; i++) {
   const age = Math.round(U(30, 82)), ra = Math.max(age - 5, Math.round(U(50, 72)));
   const s = Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), { birth: `${2026 - age}-0${1 + Math.floor(rng()*8)}-15`, spBirth: `${2026 - age + Math.round(U(-8, 8))}-04-10`, filing: P(['mfj','single']), state: P(['IL','CA','TX','NY','FL'].filter(k => STATES[k])), retireAge: ra, le: Math.round(U(84, 100)),
    bPre: Math.round(U(0, 1.5e6)), bRoth: Math.round(U(0, 4e5)), bTax: Math.round(U(0, 8e5)), bHsa: Math.round(U(0, 6e4)), salary: Math.round(U(0, 25e4)), spend: Math.round(U(3e4, 16e4)), stock: Math.round(U(0, 10))*10, claim: Math.round(U(62, 70)), spClaim: Math.round(U(62, 70)), pia: Math.round(U(800, 4000)), pnChoice: P(['annuity','lump','none']), pnStart: Math.round(U(55, 67)), order: P(['conventional','bracket','proportional']), conv: P(['none','12','22']), anInclude: rng() < .4, infl: U(1.5, 4), rPre: U(3, 8), rPost: U(2, 7) });
   s.bBasis = Math.round(s.bTax*U(.2, 1)); const tag = `#${i} age${age} ret${ra} ${s.filing} sp${s.spend} sav${Math.round((s.bPre + s.bRoth + s.bTax)/1e3)}k`;
   let base; try { base = odds(s); } catch (e) { note('CRASH', tag + ' ' + e.message); continue; } n++;
   for (const row of base.q.rows) { for (const k of ['end','flow','pre','roth','taxB','hsa']) if (!isFinite(row[k])) { note('not a number', tag + ' ' + k); break; } if (row.end < -1 || row.pre < -1 || row.roth < -1 || row.taxB < -1) { note('negative balance', tag + ' age ' + row.age); break; } }
   const t = (name, ch, dir, tol = .012, o) => { const x = odds(Object.assign({}, s, ch), o); const d = x.m - base.m; if (dir > 0 ? d < -tol : d > tol) note(name, `${tag} ${base.m.toFixed(3)}->${x.m.toFixed(3)}`); const l = x.q.last.end/x.q.last.idx - base.q.last.end/base.q.last.idx, tl = Math.max(2000, .004*(base.q.last.end/base.q.last.idx)); if (dir > 0 ? l < -tl : l > tl) note(name + ' (money left)', `${tag} ${Math.round(base.q.last.end/base.q.last.idx/1e3)}k->${Math.round(x.q.last.end/x.q.last.idx/1e3)}k`); };
   t('spend 5% more raises odds', { spend: s.spend*1.05 }, -1); t('more pre-tax savings lowers odds', { bPre: s.bPre + 1e5 }, 1); t('more Roth lowers odds', { bRoth: s.bRoth + 1e5 }, 1); t('more taxable lowers odds', { bTax: s.bTax + 1e5, bBasis: s.bBasis + 1e5 }, 1);
   t('higher return lowers odds', { rPre: s.rPre + 1, rPost: s.rPost + 1 }, 1); t('bigger Social Security lowers odds', { pia: s.pia + 400 }, 1); t('benefit cut raises odds', { ssCut: true }, -1);
   if (age < ra && s.salary > 0) t('bigger salary lowers odds', { salary: s.salary*1.1 }, 1);
   if (age < ra) t('higher health cost raises odds', { health: s.health + 5000 }, -1);
   const det = odds(s); if (det.m !== base.m) note('not repeatable', tag);
   for (const row of base.q.rows) if (row.retired && row.shortfall < 1 && row.end > 0) { const inn = row.ss + row.ssSp + row.pension + row.annuity + (row.work || 0) + (row.rental || 0) + row.wPre + row.wTax + row.wRoth + row.wHsa + row.rmd + (row.loanCash || 0) + (row.evIn || 0), out = row.spend + row.total + row.surplus; if (Math.abs(inn - out) > Math.max(300, .01*out)) { note('cash in does not equal cash out', `${tag} age ${row.age} in ${Math.round(inn)} out ${Math.round(out)}`); break; } }
  }
  return { n, v: Object.fromEntries(Object.entries(viol).map(([k, a]) => [k, { count: a.length, ex: a.slice(0, 4) }])) }; }, { seed0, N });
 const bad = Object.keys(r.v).length; console.log(bad ? JSON.stringify(r, null, 1) : `${r.n} households, every rule held.`); await b.close(); process.exit(bad || !r.n ? 1 : 0); })();
