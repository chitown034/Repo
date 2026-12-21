/* app190: 2027 Game Plan — DEMO plan data and fixed reference content (business lines, KPIs, search acronyms, compliance checks).
   The repo carries only this generic DEMO plan. Steven's real plan (sponsor targets, family-office contact, referral terms) is
   private: it is injected into the published page as window.GP_PRIVATE and never committed. GP_PLAN() prefers it when present. */
const GP_DEMO={
v:"demo",asOf:"2026-12-21",title:"DEMO Game Plan — 2027 Rollout (sample data)",
structure:"Follow up on leads, book consultations on the calendar.",
lines:{
 mlo:{n:"MLO business",sub:"For-profit, under the sponsoring broker/lender. Originates loans and runs referral partnerships, niche programs and a quarterly home report."},
 npo:{n:"Homeowners Club (nonprofit)",sub:"Example nonprofit: sponsorship, donations, education, scholarships and community events."},
 lpt:{n:"Brokerage recruiting",sub:"Example team-building line: new agents under a sponsorship line, plus real estate referrals."}},
sites:{npo:["example.org (demo)","https://example.org/"],mlo:["example.com (demo)","https://example.com/"]},
related:{n:"Grants & sponsors workspace (demo link)",u:"#gameplan"},
referral:{t:"Real estate referrals (demo)",pct:"__%"},
membership:"Membership is free and open; member perks are available whatever lender or agent a member picks.",
marketing:{
 reels:[["First-time buyer basics","mlo","Pillar 7 · demo"],["VA entitlement in one minute","mlo","Pillar 6 · demo"],["DSCR basics","mlo","Pillar 6 · demo"],["Free credit workshop","npo","Pillar 3 · demo"],["Is real estate a career for you?","lpt","Pillar 7 · demo"]],
 drip:[["Past clients","Quarterly home report","mlo"],["Realtor partners","Monthly market update","mlo"],["VA buyers","VA series","mlo"],["DSCR investors","Deal-sheet series","mlo"],["Webinar registrants — MLO","Pre/post webinar","mlo"],["Workshop registrants — nonprofit","Class reminders only","npo"],["Info-session registrants — recruiting","Info-session reminders","lpt"]],
 blogSite:"example.com (demo)",blogIdeas:["Local market update","VA basics","First-time buyer checklist"]},
cadence:{1:["Outreach","5 partner and sponsor outreach touches",5],2:["Content","Content creation",3],3:["Meeting · class · event","Partner meeting, class or event",1],4:["Pipeline follow-up","Pipeline and past-client follow-up",5],5:["Metrics review","Metrics review and next-week planning",1]},
priorities:["Realtors and home report","VA and military channels","Nonprofit formation and first sponsor","Church financial literacy","DSCR and investors","University and recruiting pipeline","CPA, advisor and reverse partnerships","Real estate referrals"],
pillars:[
 {id:"p1",n:"Homeowners Club Nonprofit (demo)",l:"npo",pr:3,intro:"DEMO pillar: nonprofit setup and programs.",links:[["Nonprofit site (demo)","https://example.org/"]],
  groups:[["Setup",[["p1s1","Form a California nonprofit corporation","https://www.sos.ca.gov/business-programs/business-entities"],["p1s2","IRS Form 1023 or 1023-EZ","https://www.irs.gov/forms-pubs/about-form-1023"],["p1s3","CA AG Registry of Charitable Trusts","https://oag.ca.gov/charities"],["p1s4","CA Franchise Tax Board","https://www.ftb.ca.gov/"],["p1s5","Recruit an independent board (3+ unrelated members)"],["p1s6","Fiscal sponsor until the determination letter"],["p1s7","Candid profile"]]],["Programs",[["p1g1","Homebuyer education workshops (demo)"],["p1g2","Financial literacy courses (demo)"]]]],
  board:[["Veteran","npo"],["Community leader","npo"],["CPA or attorney","npo"]],programs:["Homebuyer education (demo)","Financial literacy (demo)"]},
 {id:"p2",n:"Sponsorship and Donations (demo)",l:"npo",pr:3,intro:"DEMO sponsors and grants.",
  groups:[["Approach",[["p2a1","Sponsorship deck with tiers (demo)"],["p2a2","Donations go to the nonprofit only"],["p2a3","Recognition only — no referrals or business in exchange"]]]],
  sponsors:[["Example Community Fund A","Foundation"],["Example Bank","Bank"],["Example Builder","Builder"]],
  tiers:["Presenting","Education","Scholarship","Event","Community Partner"],
  funders:[["Example Community Foundation",""],["Example Corporate Foundation",""]]},
 {id:"p3",n:"Churches and Schools (demo)",l:"npo",pr:4,intro:"DEMO financial literacy network.",groups:[["Actions",[["p3a1","Neutral, non-sales curriculum in person and on Zoom (demo)"]]]]},
 {id:"p4",n:"University Pipeline (demo)",l:"lpt",pr:6,intro:"DEMO university pipeline with two separate tracks.",unis:["Example University Career Center","Example Real Estate Club"],
  trackA:[["p4a1","Scholarship application with neutral criteria (demo)"],["p4a2","Selection committee (demo)"]],trackB:[["p4b1","Separate info session (demo)"],["p4b2","Students choose their brokerage freely"]],groups:[["Actions",[["p4c1","Contact career centers and clubs (demo)"]]]]},
 {id:"p5",n:"Referral Partner Engine (demo)",l:"mlo",pr:1,intro:"DEMO referral partners.",
  groups:[["Actions",[["p5a1","Quarterly home report to past clients and realtors (demo)",null,1],["p5a2","10 active realtor partners by day 90",null,1],["p5a3","Coffee + Scenarios meetings with professional partners (demo)",null,7]]]],familyOffice:"Example family office",homeReportTool:"home report tool (demo)"},
 {id:"p6",n:"Niche Loan Programs (demo)",l:"mlo",pr:2,
  niches:[["va","VA loans","Entitlement review and PCS content (demo).",2,"loanadv"],["dscr","DSCR","Deal sheet (demo).",5,"wealthlab"],["itin","ITIN and foreign national","Bilingual materials (demo).",5,"loanadv"],["hecm","Reverse mortgages (HECM)","Advisor partnerships (demo).",7,"mwp"],["defense","Defense contractors","HR lunch-and-learns (demo).",2,"vislab"],["uso","USO and base access","Separate base rules (demo).",2,"loanadv"],["refi","Refinances","Break-even reviews (demo).",1,"vislab"],["cma","Certified Mortgage Advisor / Annual Mortgage Review","Annual reviews (demo).",1,"mwp"]]},
 {id:"p7",n:"Seminars and Webinars (demo)",l:"mlo",pr:2,intro:"DEMO event calendar. Label each event; never blend lines in one event.",
  topics:["First-time buyer basics","VA basics","Is real estate a career for you?"],
  webinars:[["2027-01","Credit basics (demo)","npo",""],["2027-02","VA basics (demo)","mlo",""],["2027-03","First-time buyer basics (demo)","npo",""],["2027-04","DSCR basics (demo)","mlo",""],["2027-05","Real estate careers (demo)","lpt",""],["2027-06","Reverse mortgage facts (demo)","mlo",""],["2027-07","ITIN basics (demo)","mlo",""],["2027-08","Credit basics (demo)","npo",""],["2027-09","VA basics (demo)","mlo",""],["2027-10","First-time buyers (demo)","mlo",""],["2027-11","Real estate careers (demo)","lpt",""],["2027-12","Annual review (demo)","mlo",""]],
  seminars:[["2027-03","Homebuyer seminar (demo)","npo","Q1"],["2027-06","Investor seminar (demo)","mlo","Q2"],["2027-09","Reverse mortgage seminar (demo)","mlo","Q3"],["2027-11","Community event (demo)","npo","Q4"]]}],
timeline:[
 ["prep","Prep","2026-12-21","2026-12-31",[["tp1","Consult a nonprofit attorney (demo)","npo",3,"2026-12-28"],["tp3","Confirm brokerage recruiting rules (demo)","lpt",6,"2026-12-30"],["tp4","Confirm broker compliance requirements (demo)","mlo",1,"2026-12-23"]]],
 ["jan","January · Foundation","2027-01-01","2027-01-31",[["tj1","File nonprofit paperwork (demo)","npo",3,"2027-01-15"],["tj6","Set up CRM (demo)","mlo",1,"2027-01-08"],["tj11","Book 15 partner meetings (demo)","mlo",1,"2027-01-31"]]],
 ["feb","February · Outreach","2027-02-01","2027-02-28",[["tf3","First home report send (demo)","mlo",1,"2027-02-05"],["tf6","First webinar (demo)","mlo",2,"2027-02-24"]]],
 ["mar","March · Activation","2027-03-01","2027-03-31",[["tm1","First church class (demo)","npo",4,"2027-03-13"],["tm3","First recruiting info session (demo)","lpt",6,"2027-03-19"],["tm5","Review results (demo)","mlo",1,"2027-03-31"]]]],
outreach:{family:"Example family office",sponsorLead:"Example Community Fund A"}
};
const GP_PLAN=()=>(window.GP_PRIVATE&&window.GP_PRIVATE.pillars?window.GP_PRIVATE:GP_DEMO);
const GP_LINES=["mlo","npo","lpt"];
const GP_LIC={nmls:"2449246",co:"Patriot Pacific Financial Corp",coNmls:"1921615",dre:"01988316"};
const GP_GUARD=[
 ["Donations go to the nonprofit only","Never to you personally or to the MLO business."],
 ["No quid pro quo for donors","Donors get recognition (signage, newsletter, impact report) — no referrals, loan volume or business in exchange."],
 ["Scholarships are not conditioned on joining the brokerage","Open to all qualified applicants with neutral criteria; a conditioned voucher is recruiting, not charity."],
 ["Events are never blended","Each event is labelled nonprofit education, MLO marketing or recruiting — one label per event."],
 ["Member perks for everyone","Nonprofit perks are available whatever lender or agent a member uses."],
 ["Independent board","At least 3 unrelated members; not only you and your family."]];
/* KPI definitions: [key, label, line, kind] — kind n = count, $ = dollars, d = derived */
const GP_KPI=[
 ["mtg","Partner meetings","mlo","n"],["partners","Active referral partners","mlo","n"],
 ["ld_realtor","Leads — realtor partners","mlo","n"],["ld_past","Leads — past clients","mlo","n"],["ld_web","Leads — web / ads","mlo","n"],["ld_event","Leads — webinars / events","mlo","n"],["ld_other","Leads — other","mlo","n"],
 ["apps","Applications","mlo","n"],["funded","Funded loans","mlo","n"],["spend","Marketing spend","mlo","$"],
 ["raised","Dollars raised","npo","$"],["sponsors","Sponsors secured","npo","n"],["grads","Class graduates","npo","n"],["schol","Scholarships awarded","npo","n"],["families","Families served","npo","n"],
 ["stud","Student applicants","lpt","n"],["lic","Licenses earned","lpt","n"],["agents","Agents joined","lpt","n"]];
const GP_KPI_D=[["a2c","Application-to-close ratio","mlo","%"],["cpfl","Cost per funded loan","mlo","$"],["leads","Leads (all sources)","mlo","n"]];
const GP_SEARCH=[
 ["AEO","Answer Engine Optimization","Write pages as clear question-and-answer blocks (FAQ schema) so voice assistants and answer boxes can quote you."],
 ["AIO","AI Optimization (AI Overviews)","Make content easy for AI summaries such as Google's AI Overviews to cite: direct answers, dated facts, author and license shown."],
 ["SEO","Search Engine Optimization","Classic organic search: local pages, titles, internal links, Google Business Profile, reviews and page speed."],
 ["GEO","Generative Engine Optimization","Be cited by chat assistants (ChatGPT, Claude, Perplexity-style engines): original data, consistent name/NMLS/address, sources they trust. Some people use GEO for local geo-targeting — that is covered under SEO and PPC here."],
 ["PPC","Pay-per-click","Paid ads billed per click. Track cost per webinar registration and cost per funded loan."],
 ["Google Ads","Google Ads campaigns for the webinars","Search campaigns that drive webinar registrations: keyword list, landing page, conversion tracking, negative keywords, ad copy run through the compliance lines below."]];
/* Compliance checks: verified sources were read on 2026-12-21 (eCFR versioner, Dec 1 2026 text; IRS pages). ⚑ = not verified here. */
const GP_COMP=[
 {k:"respa",t:"RESPA Section 8 — referral fees and things of value",who:"PPFC compliance / your attorney",
  body:"No person may give or accept a fee, kickback or other thing of value under an agreement or understanding to refer settlement-service business on a federally related mortgage loan; a referral is not a compensable service (12 CFR 1024.14(b)). Fee splits are allowed only for services actually performed (1024.14(c)). Payments for goods or facilities actually furnished or services actually performed are permitted (1024.14(g)(1)(iv)) — so co-marketing with realtors or builders should be split at fair market value for what each party actually gets. Normal promotional and educational activities are allowed only if not conditioned on referrals (1024.14(g)(1)(vi)).",
  src:[["12 CFR 1024.14 (eCFR)","https://www.ecfr.gov/current/title-12/chapter-X/part-1024/subpart-A/section-1024.14"]],ok:"verified 2026-12-21 (eCFR text as of 2026-12-01)"},
 {k:"refer",t:"Real estate referral fees vs. mortgage referrals",who:"PPFC compliance / your attorney / your broker",ref:1,
  body:"RESPA's cooperative-brokerage exemption covers fee divisions between real estate agents and brokers only when every party is acting in a real estate brokerage capacity; it has no application to fee arrangements between real estate brokers and mortgage brokers (12 CFR 1024.14(g)(1)(v)). So a broker-to-broker real estate referral fee between licensees is a different question from a mortgage referral, and is governed by DRE rules, your brokerage's policy and the referral agreement. You may not pay or accept any referral fee tied to the mortgage loan. When you act in two roles on one transaction (real estate licensee and loan originator), California dual-capacity disclosure rules apply ⚑ — confirm the exact code section, form and timing with PPFC compliance before it happens.",
  src:[["12 CFR 1024.14(g)(1)(v) (eCFR)","https://www.ecfr.gov/current/title-12/chapter-X/part-1024/subpart-A/section-1024.14"],["CA DRE (dual capacity) ⚑ not reachable from here","https://www.dre.ca.gov/"]],ok:"RESPA text verified 2026-12-21; CA dual-capacity rule ⚑ not verified"},
 {k:"locomp",t:"LO Compensation Rule — Reg Z 12 CFR 1026.36",who:"PPFC compliance",
  body:"A loan originator may not be paid compensation based on a term of a transaction or a proxy for one (1026.36(d)(1)). If an LO is paid directly by the consumer, no one else may pay the LO on that transaction (dual compensation, 1026.36(d)(2)). Anti-steering: don't steer a consumer to a loan because it pays you more, unless it is in the consumer's interest (1026.36(e)). Nothing in this plan's referral, sponsorship or recruiting lines may change what you're paid on a loan.",
  src:[["12 CFR 1026.36 (eCFR)","https://www.ecfr.gov/current/title-12/chapter-X/part-1026/subpart-E/section-1026.36"]],ok:"verified 2026-12-21 (eCFR text as of 2026-12-01)"},
 {k:"inure",t:"Nonprofit: private benefit and inurement",who:"your attorney / CPA",
  body:"A 501(c)(3) must not be organized or operated for private interests such as the creator or the creator's family, and no part of its net earnings may inure to any private shareholder or individual. Keep the nonprofit's leads, donor lists and events away from the MLO business and the recruiting line; pay yourself nothing from it without independent-board approval at fair value.",
  src:[["IRS — Inurement / private benefit","https://www.irs.gov/charities-non-profits/charitable-organizations/inurement-private-benefit-charitable-organizations"]],ok:"verified 2026-12-21 (IRS page reviewed 09-Oct-2026)"},
 {k:"qpq",t:"Nonprofit: donor quid pro quo disclosure over $75",who:"your CPA",
  body:"When a donor pays more than $75 and receives goods or services in return (e.g. a gala ticket or event package), the charity must give a written disclosure that only the amount above the fair market value of what was received is deductible, with a good-faith estimate of that value. Sponsor recognition benefits should be valued the same way.",
  src:[["IRS — Quid pro quo contributions","https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contributions-quid-pro-quo-contributions"]],ok:"verified 2026-12-21"},
 {k:"adv",t:"Advertising: VA, APR, NMLS, Equal Housing, base access",who:"PPFC compliance",
  body:"Don't misrepresent that you or a product is affiliated with, endorsed or sponsored by a government entity or program, including look-alike formats, symbols or logos (Reg N / MAP rule, 12 CFR 1014.3(n)) — VA advertising must not imply VA endorsement. If an ad states a rate, it must state it as an \"annual percentage rate\" using that term (12 CFR 1026.24(c)). Show NMLS 2449246 and the company NMLS, and Equal Housing Opportunity, per PPFC policy and state rules ⚑. On-base marketing follows the installation's commercial-solicitation rules (DoD Instruction 1344.07 ⚑) and the base vendor process; nonprofit education at a base event stays separate from MLO marketing.",
  src:[["12 CFR 1014.3 (eCFR)","https://www.ecfr.gov/current/title-12/chapter-X/part-1014/section-1014.3"],["12 CFR 1026.24 (eCFR)","https://www.ecfr.gov/current/title-12/chapter-X/part-1026/subpart-C/section-1026.24"]],ok:"1014.3(n) and 1026.24(c) verified 2026-12-21; NMLS/EHO placement and DoDI 1344.07 ⚑ not verified"},
 {k:"lpt",t:"Brokerage recruiting: LPT revenue share and sponsorship rules",who:"LPT's current policy documents / your attorney",
  body:"Recruiting runs under LPT's own revenue-share and sponsorship rules. Read the current plan documents before pitching, disclose to recruits that you may earn revenue share or sponsorship income if they join under you, and keep scholarships and nonprofit events free of any recruiting condition. ⚑ LPT terms change — confirm with LPT.",
  src:[],ok:"⚑ not verified here"},
 {k:"fair",t:"Fair lending: the down-payment fund",who:"PPFC compliance / your attorney",
  body:"Grant the First Home Fund by neutral, published criteria applied the same way to everyone, never by who uses your loan products. A creditor may not discriminate against an applicant on a prohibited basis in any aspect of a credit transaction (Reg B, 12 CFR 1002.4(a)); tying assistance to your loans could also raise a RESPA thing-of-value question.",
  src:[["12 CFR 1002.4 (eCFR)","https://www.ecfr.gov/current/title-12/chapter-X/part-1002/section-1002.4"]],ok:"1002.4(a) verified 2026-12-21"}];
/* California pre-licensing facts (salesperson). dre.ca.gov was not reachable from this session on 2026-12-21 → ⚑ */
const GP_DRE={facts:["3 college-level courses of 45 hours each = 135 hours of DRE-approved pre-licensing education","Required: Real Estate Principles and Real Estate Practice, plus one elective from the DRE list","Then pass the state salesperson exam and submit fingerprints (Live Scan)"],
 src:[["CA DRE — salesperson requirements","https://www.dre.ca.gov/Examinees/RequirementsSales.html"]],flag:"⚑ dre.ca.gov was not reachable from this session (2026-12-21) — verify hours, course list and fingerprint steps on the DRE site."};
