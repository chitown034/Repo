/* app177: SOP & Checklist Repository data — the operations the manual did not cover yet. Same shapes as omdata2 (OM_SOPS, OM_CHECKS), so the
   Operations Manual, Library Desk review log and search pick them up. Every item has `area` and `go` (page or Loan Advisor tool links).
   Timing rules quoted here were read in the Handbook Library: 12 CFR 1026.19, 1026.23 and 1026.25, 12 CFR 1002.9 and 1002.12, HUD 4000.1,
   VA M26-7, 7 CFR 3555. Anything set by a lender, a state or a contract says so instead of giving a number. Training content, not legal advice. */
(function(){
if(typeof OM_SOPS==="undefined"||typeof OM_CHECKS==="undefined")return;
const S=(area,id,t,owner,when,why,steps,qc,go,tools="")=>{if(!OM_SOPS.some(x=>x.id===id))OM_SOPS.push({id,t,cat:area,owner,when,why,steps:steps.map(x=>{const i=x.indexOf(" :: ");return[x.slice(0,i),x.slice(i+4)]}),qc,tools,area,go:go||[]})};
const C=(area,id,t,owner,items,go)=>{if(!OM_CHECKS.some(x=>x.id===id))OM_CHECKS.push({id,t,cat:area,owner,items:items.map(x=>{const i=x.indexOf(" :: ");return i<0?[x,""]:[x.slice(0,i),x.slice(i+4)]}),area,go:go||[]})};
let A="Leads & sales";
S(A,"nurture","Long-term lead nurture","ISA","A lead is real but not ready in the next 60 days","Most leads buy later. A steady, useful touch keeps you first in mind.",[
"Record why they are waiting :: Lease end, credit, savings, orders, or just looking. Write it in the CRM in their words.",
"Set the next date with them :: Ask when to check back and put that date on the task. Do not guess.",
"Confirm contact consent :: Note whether they agreed to calls, texts and email, and how. No consent, no automated messages.",
"Give one next step :: A savings target, a debt to pay down, or a class to attend.",
"Start the right sequence :: Pick the one that fits the reason for waiting. Stop any other sequence first.",
"Call at the agreed time :: Open with what they told you last time.",
"Move them :: Ready goes to a consult. Still waiting gets a new date. Asked to stop goes to the opt-out SOP."],
["Every waiting lead has a reason, a date and a consent note","No lead sits in two sequences"],[["#leadflow","Lead Workflow"],["dpsave","Savings timeline"],["waitper","Waiting periods"]]);
S(A,"optout","Opt-out and do-not-call request","Everyone","Anyone says stop, unsubscribe, remove me or do not call","It is the law and it is respectful. One missed request can turn into a claim.",[
"Say yes right away :: “Done. You won't get more calls or texts from us.” Do not try to change their mind.",
"Mark it in the CRM :: Set do-not-contact for calls, texts and email. Use the phone number and email, not just the name.",
"Stop every sequence :: Texts, email, AI calls, ringless voicemail and any co-host's list built from yours.",
"Tell the other tools :: Update the phone system, email platform, AI call tool and the realtor CRM.",
"Tell the company :: Send the request to Patriot Pacific if it keeps a company-wide list.",
"Log it :: Date, time, channel, who took it.",
"Check before each campaign :: Scrub the new list against your own list and the national registry."],
["Marked the same day","A test search for the number shows do-not-contact in every tool"],[["#cms","Compliance Management"],["#callcenter","AI Call Center"]]);
S(A,"aicall","Approve and run an AI call campaign","MLO","Before any Bland or other AI voice campaign","AI voice calls need prior consent and a person who owns the result.",[
"Name the purpose :: One goal only, such as confirming a class seat.",
"Prove consent :: The list may hold only people who agreed in writing to automated or AI calls from you. Keep the form and date.",
"Scrub the list :: Remove opt-outs, wrong states and anyone already in a live file.",
"Approve the script :: It must say it is an AI assistant, who it calls for, and that the call may be recorded. No rates, approvals or advice.",
"Set limits :: Calling hours by the person's own time zone, one attempt a day, a stop date, and a spending cap.",
"Test on yourself :: Call your own phone. Try “stop”, “are you a robot?” and a rate question.",
"Release a small batch :: Ten calls. Listen to every recording before sending more.",
"Work the results :: Call back hot answers the same day and process each opt-out."],
["Consent record for every number called","Transfer reaches a real person during calling hours"],[["#callcenter","AI Call Center"],["#agentloop","Agent Loop"]],"One agent loop per lead");
S(A,"annualrev","Annual mortgage review for a past client","MLO + ISA","Once a year on the closing month, and after big rate or life changes","It protects the client and brings back loans without buying leads.",[
"Pull the closing facts :: Rate, balance, loan type, MI, value at purchase.",
"Ask what changed :: Income, family, job, orders, disability rating, plans for the home.",
"Estimate value and equity :: Use a range and say it is an estimate.",
"Check four things :: MI removal, refinance benefit, cash needs, and property-tax or insurance savings.",
"Run the math both ways :: Include the choice to do nothing.",
"Send a one-page summary :: Show rate with APR and mark it illustrative.",
"Book next year's review :: Ask for a review or introduction only if they are happy."],
["A clear reason for any refinance is written down","No refinance is suggested without a client benefit"],[["#annual","Annual Mortgage Review"],["refiwait","Refinance now or wait"],["pmi","MI removal"]]);
S(A,"pcs","Military relocation client (PCS)","MLO","A service member has orders or expects them","Two homes, one deadline, and rules most lenders miss.",[
"Get the dates :: Orders, report date, house-hunting leave and family move date.",
"Decide on the current home :: Sell, rent or keep. Run each one.",
"Check entitlement :: Order the COE and see what is tied up in the current VA loan.",
"Settle occupancy :: Who will live there, and when. Get the intent in writing.",
"Set the income :: Current LES, new BAH only as the lender allows, and any special pay ending with the move.",
"Plan the closing :: Remote signing or power of attorney approved by the lender and title early.",
"Refer the agent :: Introduce agents in both cities. Pay or receive nothing for loan referrals.",
"Stay on the timeline :: Weekly update until keys, then a 30-day check-in."],
["Orders and occupancy intent in the file","Entitlement math done before the offer"],[["#pcs","PCS Relocation Desk"],["vaent","VA entitlement"],["depart","Rent out the old home"]]);
A="Marketing & events";
S(A,"seminar","In-person VA homebuying seminar, start to finish","MLO + ISA","Six weeks before the event date","A full room with fast follow-up is the best source of veteran buyers.",[
"Six weeks out: set the plan :: State, city, date, goal for attendees, budget and co-host. Confirm you and the company are licensed there.",
"Book the room :: Written price, seats, screen, parking, access and cancellation terms. Get base permission before using a base or its name in an official way.",
"Settle the cost split :: Each host pays a fair share. Put it in writing.",
"Four weeks out: build the page :: Registration form with consent boxes for calls and texts, NMLS numbers and Equal Housing.",
"Approve the ads :: Run the ad approval SOP. Mark the ad as a Special Ad Category.",
"Three weeks out: start ads and invites :: Use the campaign name format so each state sorts itself in Marketing Metrics.",
"One week out: confirm :: Call or text people who agreed to it. Print sign-in sheets, handouts and name tags.",
"Day of: run the room :: Arrive 90 minutes early, test sound and slides, sign everyone in, and offer booking before questions.",
"Within 24 hours: follow up :: Thank everyone, call people who asked for a consult first, then no-shows with the next date.",
"Within a week: score it :: Enter cost, registrations, attendance and appointments. Write one change for next time."],
["Every attendee has a next step within 24 hours","Numbers entered in Marketing Metrics within a week"],[["#classes","Class Playbook"],["#mktmetrics","Marketing Metrics"],["#comarket","Cost split"],["#adcheck","Ad check"]]);
S(A,"webinar","Online homebuying webinar, start to finish","MLO + ISA","Three weeks before the webinar","It reaches every licensed state with no room cost.",[
"Pick one topic and one state group :: “VA loans in Arizona” beats “home loans.”",
"Set up the room :: Webinar link, waiting room, recording, captions, and a co-host to watch chat.",
"Build the page :: Form with consent, your states, NMLS numbers and Equal Housing.",
"Approve ads and emails :: Use the ad approval SOP. Start ads 10 to 14 days ahead.",
"Send reminders :: Day before, one hour before and at start, only to people who agreed.",
"Rehearse :: Test slides, sound, screen share and the booking link.",
"Run it :: 30 minutes of teaching, then questions. Say it is recorded. Do not quote a rate without APR and terms.",
"Offer booking live :: Put the link in chat before questions begin.",
"Follow up the same day :: Attendees by phone first, then the replay to no-shows.",
"Enter the numbers :: Spend, registrations, live attendance, appointments."],
["Replay reviewed before it is shared","Personal questions are moved to a private call"],[["#classes","Class Playbook"],["#mktmetrics","Marketing Metrics"]]);
S(A,"fbads","Launch and manage a Facebook or Instagram campaign","MLO + Marketing","Each new seminar, webinar or offer","Clean setup keeps the account open and the numbers honest.",[
"Write the goal :: One event, one state, one number: cost per registration.",
"Name it right :: Use the name builder in Marketing Metrics, for example FB-SEMINAR | NV | date.",
"Choose the Special Ad Category :: Housing, or Financial products and services.",
"Set the audience :: Location of at least 15 miles around a point. No age, gender or ZIP targeting. Let the words do the work.",
"Build three ads :: Same offer, different picture or first line. No claim that you know the reader is a veteran.",
"Check the landing page :: Loads fast on a phone, form works, consent and license lines show.",
"Get approval :: Save the approval and a copy of each ad.",
"Launch and wait :: Leave it alone for three days unless something is broken or over budget.",
"Trim twice a week :: Pause the weakest ad. Change one thing at a time.",
"Close it out :: Export the report, import it, and write what won."],
["Conversion test done with a real form entry","Approval and ad copy saved"],[["#mktmetrics","Marketing Metrics"],["#adcheck","Ad check"]]);
S(A,"gads","Google Ads and Ad Grant weekly routine","Marketing","Every Monday","Small weekly fixes protect the budget and the nonprofit's grant.",[
"Open the right account :: Paid ads belong to the loan business. The Ad Grant belongs to the approved nonprofit. Never mix them.",
"Check spend :: Paid against budget; the grant against $10,000 for the month.",
"Read search terms :: Add poor matches as negative keywords.",
"Grant only: check click-through rate :: It must be at least 5% for the month. Pause high-impression, low-click keywords.",
"Grant only: clean keywords :: Remove single words and quality scores of 1 or 2. Keep two ad groups per campaign.",
"Check conversions :: Submit a test registration and make sure it counts once.",
"Check the ads :: License lines on the page, right state, no expired dates.",
"Import the numbers :: Add the week to Marketing Metrics and read the findings."],
["Grant ads send people only to the nonprofit's own workshop page","Two low months in a row never happen"],[["#mktmetrics","Marketing Metrics"]]);
S(A,"content","Weekly content and video","Marketing + MLO","Every Friday for the next week","One recording can feed a week of posts.",[
"Pick one client question :: Take it from this week's calls. Remove names and details.",
"Write a 60-second script :: Answer first, one example, one next step.",
"Check the facts :: Use the Handbook Library or 2027 Numbers. Add the source to your notes.",
"Record three takes :: Quiet room, face the light, captions on.",
"Cut it for each channel :: Video, short post, email and Google Business update.",
"Run the ad check :: Any rate, payment, “no money down” or benefit claim needs review.",
"Schedule :: You approve each post before it goes out.",
"Answer comments :: Move personal questions to a call."],
["License lines in the profile and post","Nothing posts without your approval"],[["#mkttools","Marketing Toolkit"],["#adcheck","Ad check"],["#handbooks","Handbook Library"]]);
S(A,"adreview","Approve and keep an advertisement","MLO + Compliance","Before any ad, flyer, post, email blast, sign or landing page goes live","Regulators ask for the ad and proof you reviewed it.",[
"Collect the full piece :: Every image, caption, link and landing page.",
"Check who and where :: Your name, NMLS number, company name and NMLS number, Equal Housing, and only licensed states.",
"Check claims :: Remove guarantees, “best rate”, fake urgency and anything that looks like a government notice.",
"Check trigger terms :: A rate, payment, down payment or term may require APR and full loan terms.",
"Check veteran wording :: No hint that VA or the military sponsors or endorses you.",
"Send for company approval :: Follow Patriot Pacific's review process. Wait for the yes.",
"Save the record :: Final ad, approval, dates used, places used, and rate source.",
"Take it down on time :: Set an end date so old rates and dates come off."],
["A dated approval exists for each live ad","How long to keep it: follow company policy and state rules"],[["#adcheck","Marketing Compliance Pre-Check"],["#cms","Compliance Management"]]);
S(A,"reviews","Ask for a review or testimonial","ISA","After funding, or when a client says thank you","Real reviews win the next client.",[
"Check the file is happy :: No open complaint or unresolved issue.",
"Ask in person or by phone :: “Would you share your experience?” Ask everyone the same way.",
"Send one link :: Google or Zillow. Send one reminder, then stop.",
"Offer nothing :: No gift, discount or drawing for a review or referral.",
"Reply to each review :: Thank them without confirming loan details.",
"Handle a bad review :: Do not argue. Call the client, then use the complaint SOP.",
"Get written permission :: Needed before using a name, photo or quote in an ad."],
["Permission saved before reuse","Loan details never appear in a reply"],[["#service","5-Star Service"]]);
A="Partners";
S(A,"prospect","Realtor prospecting block","MLO","Every weekday, same hour","Partners send buyers for years. Leads you buy come once.",[
"Pick the list the day before :: 20 names from the CRM: due follow-ups first, then new agents.",
"Know one fact about each :: A listing, a recent sale, or their area.",
"Block the hour :: Phone up, email closed.",
"Open with help :: A payment sheet for a listing, a condo check, or a buyer who was told no.",
"Ask one question :: “What part of the loan process costs you the most time?”",
"Set one next step :: Coffee, a class for the office, or a scenario to run.",
"Log each call :: Outcome and next date before the next dial.",
"Keep a promise the same day :: Send what you offered."],
["Every call has an outcome and a next date","Nothing of value is offered for referrals"],[["#agentcrm","Realtor Prospecting CRM"],["listinc","Listing payment sheet"],["offercmp","Compare offers"]]);
S(A,"comktg","Co-marketing with a partner","MLO + Compliance","Before sharing any ad, event or mailer cost","Paying more than your share can look like paying for referrals.",[
"Write down the piece :: What it is, where it runs, and how much space or time each side gets.",
"Get the full cost :: Quotes for design, printing, ads, room and food.",
"Split by share :: Each side pays for its own part of the exposure.",
"Put it in writing :: No promise of referrals from either side.",
"Get company approval :: Send the agreement and the ad together.",
"Pay the vendor directly :: Each side pays its own bill. Avoid paying the partner.",
"Keep proof :: Agreement, invoices, payments and a copy of the piece."],
["Each side's payment matches its share","No referral count is tied to the money"],[["#comarket","Co-Marketing Planner"]]);
S(A,"builder","New-construction builder outreach","MLO","Monthly, by community","Builder sites have buyers with no agent and no lender yet.",[
"Choose five communities :: In licensed states with homes ready in the next six months.",
"Learn the offer :: Prices, finish dates, incentives and whether the credit is tied to their lender.",
"Visit the sales office :: Meet the sales associate, learn their biggest closing delay.",
"Bring one useful thing :: A VA new-build guide or a backup approval for a buyer their lender declined.",
"Compare fairly :: Show buyers both Loan Estimates, credits included.",
"Agree on updates :: Who gets what, and which day.",
"Log and return :: Notes in the CRM and a visit every 30 days."],
["Buyers are told they may choose any lender","No payment to the sales office for business"],[["#agentcrm","Realtor Prospecting CRM"],["builderinc","Builder's lender vs another"]]);
S(A,"vendor","Add or review a vendor or service partner","MLO + Compliance","Before first use, then yearly","Their mistake becomes your problem.",[
"State the need :: What they will do and what client data they will see.",
"Check them :: License, insurance, reviews, and complaints.",
"Check data safety :: How they store, send and delete client information.",
"Read the contract :: Price, end date, auto-renewal, breach notice and who owns the data.",
"Get approval :: Company review if they touch loan files.",
"Give the least access :: Own login, only what they need, with two-step sign-in.",
"Review yearly :: Still needed? Still insured? Still safe? Remove access if not."],
["Signed agreement and insurance on file","Access list matches active vendors"],[["#vendors","Vendor Management"]]);
A="Loans, start to finish";
S(A,"vapurch","VA purchase loan","MLO + Processor","Veteran, service member or eligible spouse is buying","VA has steps other loans do not. Missing one costs a week.",[
"Order the COE :: Read the entitlement, funding fee status and any conditions. Eligibility comes before the appraisal.",
"Qualify twice :: DTI and residual income by region and family size, using real income for residual.",
"Issue the pre-approval :: Note funding fee, taxes, HOA and insurance used.",
"Review the contract :: VA escape clause, buyer-broker agreement, credits, and who pays what.",
"Disclose on time :: Loan Estimate within three business days of application.",
"Order the VA appraisal :: Through VA's system after eligibility is set. Send comparable sales if value looks tight.",
"Work the notice of value :: Repairs, pest report and condo status by state rules.",
"Check fees :: What the veteran may pay and the 1% limit.",
"Clear conditions and confirm occupancy :: Who moves in and when.",
"Close and hand off :: Review the Closing Disclosure, confirm fee exemption, and book a 30-day call."],
["COE, residual worksheet and escape clause in the file","Exempt veterans are not charged the funding fee"],[["#va","VA Toolkit"],["vares","Residual income"],["vaent","Entitlement"],["guardva","Guard and Reserve"]]);
S(A,"irrrlsop","VA streamline refinance (IRRRL)","MLO + Processor","A client with a VA loan could lower the rate or leave an ARM","Fast loans still have hard tests.",[
"Confirm it is VA to VA :: Get the current note, statement and payment history.",
"Check the waiting time :: The later of 210 days after the first payment and six payments made.",
"Test the benefit :: Required rate drop and costs recovered within 36 months.",
"Compare doing nothing :: Show time to break even and total cost.",
"Disclose :: Loan Estimate and the VA comparison.",
"Collect only what is needed :: Follow the lender's list. It may ask for more than VA does.",
"Order payoff and title :: Watch the good-through date.",
"Review the Closing Disclosure :: Received three business days before signing.",
"Allow for the right to cancel :: Usually three business days after signing on a home they live in. Ask the lender if an exception applies."],
["Benefit test saved","No pressure to skip payments as a selling point"],[["irrrl","IRRRL test"],["vantb","VA cash-out test"],["refiwait","Refinance or wait"]]);
S(A,"cashsop","Cash-out refinance","MLO + Processor","A homeowner wants money from equity","The cheapest money may be a second loan. Prove it first.",[
"Ask what the money is for :: Amount, date needed and backup plan.",
"Compare three ways :: Cash-out, home-equity loan or line, and leaving it alone.",
"Check timing and limits :: Title time, loan age and maximum loan by program.",
"Check the home :: Listed for sale recently, PACE, solar or tax liens.",
"Disclose and order :: Loan Estimate, appraisal, title and payoffs.",
"Set up debt payoffs :: Creditors paid at closing, with account numbers checked by phone.",
"Review the Closing Disclosure :: Cash to client matches what was promised.",
"Observe the right to cancel :: No money goes out until the period ends.",
"Confirm payoffs :: Zero balance letters within 45 days."],
["Written reason and comparison in the file","Client understands the home secures the debt"],[["cashoutmax","How much and how soon"],["heloc","HELOC vs cash-out"],["blend3","Blended rate"]]);
S(A,"fhasop","FHA purchase loan","MLO + Processor","Buyer needs flexible credit or a small down payment","FHA is forgiving on credit and strict on paperwork.",[
"Check eligibility :: Residency status, primary home, and any federal debt or past claim.",
"Run credit rules :: Waiting periods, collections, judgments and student loans.",
"Set the numbers :: 3.5% down where allowed, upfront and yearly MIP, county loan limit.",
"Review the contract :: Amendatory clause, real estate certification and seller credits up to 6%.",
"Check the seller's date :: Resales within 90 days are not eligible; 91 to 180 days may need a second appraisal.",
"Disclose and order the case number :: Then the FHA appraisal.",
"Clear property repairs :: Safety items fixed and reinspected before closing.",
"Document the funds :: Gifts and deposits traced.",
"Close and set MIP expectations :: Tell the client how and when it ends."],
["Amendatory clause signed by all parties","Case number and appraisal match the contract"],[["fhaflip","FHA flip rule"],["derog","Collections and tax debt"],["micomp","MI comparison"],["#handbooks","Handbook Library"]]);
S(A,"convsop","Conventional purchase loan","MLO + Processor","Good credit, second home, investment, or no FHA/VA need","Pricing moves with score, down payment and property type.",[
"Pull the right numbers :: County limit, down payment, units and occupancy.",
"Price the choices :: Score and loan-to-value steps, points, and MI types.",
"Run the automated approval :: Read every finding, not just the answer.",
"Check the property :: Condo review, solar, ADU or departing home rules.",
"Disclose and lock :: Match the lock to the real closing date.",
"Order appraisal or accept a waiver :: Tell the client what a waiver does not cover.",
"Clear conditions :: One complete package.",
"Verify again before closing :: Employment, credit and funds.",
"Close :: Give the client the MI removal plan."],
["Findings and file match","MI end date explained"],[["llpa","Pricing explainer"],["micomp","MI options"],["condochk","Condo check"],["quotes","Compare quotes"]]);
S(A,"usdasop","USDA guaranteed purchase loan","MLO + Processor","Home may be in an eligible rural area","No down payment, but two approvals: the lender's and USDA's.",[
"Check the address :: Use USDA's map on the day of the offer.",
"Check household income :: Count everyone in the home, not only the borrowers.",
"Check the use :: Primary home only. Homes with an income-producing ADU are now allowed, but that rent is not counted.",
"Set the fees :: Use the current year's upfront and yearly fee.",
"Submit to the lender :: Complete file, then the lender sends it to USDA.",
"Plan for USDA's queue :: Ask the lender for current turn times and set the contract dates around them.",
"Get the conditional commitment :: Do not schedule signing before it arrives.",
"Close and confirm the guarantee :: Lender's final package goes to USDA."],
["Map printout and income worksheet dated","Check student loans, collections and gross-up in the current USDA handbook"],[["elig","Program router"],["#handbooks","Handbook Library"]]);
S(A,"dscrsop","DSCR or investor loan","MLO + Processor","An investor will qualify on rent instead of income","Rules come from the investor, so read the matrix first.",[
"Confirm business purpose :: The client will not live there. Get it in writing.",
"Set the rent :: Market rent form or lease. Ask how the lender treats short-term rent.",
"Run the ratio :: Rent divided by the full payment, at the lender's method.",
"Pick two or three lenders :: Compare ratio, reserves, prepayment penalty and entity rules.",
"Explain the penalty :: Years, amount and what a sale would cost.",
"Order the appraisal with rent schedule :: And title in the right name.",
"Collect entity papers :: Articles, operating agreement, good standing and signer authority.",
"Close :: Landlord insurance and reserves verified."],
["Business-purpose statement signed","Prepayment penalty explained before lock"],[["dscrq","DSCR qualifier"],["delayfin","Bought with cash"],["#ex1031","1031 Desk"]]);
S(A,"hecmsop","Reverse mortgage (HECM)","MLO","A homeowner 62 or older asks about equity without a payment","This client needs time, family and no pressure.",[
"Listen first :: Goals, health of the budget, heirs and how long they plan to stay.",
"Show other choices :: Selling, a home-equity loan, property-tax help or doing nothing.",
"Give the counseling list :: HUD-approved agencies. Do not steer or sit in.",
"Wait for the certificate :: Follow state waiting rules before going further.",
"Do the financial assessment :: Taxes, insurance, HOA and income.",
"Explain what can go wrong :: Must live there, pay taxes and insurance, and keep it up. Cover a non-borrowing spouse.",
"Compare payout choices :: Line of credit, monthly money or lump sum.",
"Close and respect the right to cancel :: Then check in yearly.",
"Never bundle :: No annuity, insurance or investment sale tied to the loan."],
["Counseling certificate before fees","Client can repeat the main duties in their own words"],[["hecm_elig","Eligibility and suitability"],["hecm_pl","Principal limit"],["#reverse","Reverse Mortgage Studio"]]);
S(A,"newcon","New-construction purchase","MLO + Processor","Buyer signs with a builder","Finish dates move. Locks and approvals must move with them.",[
"Read the builder contract :: Deposit rules, finish date, lender incentive and delay terms.",
"Compare lenders :: Same day, same loan, with the credit in both columns.",
"Approve early, refresh often :: Recheck credit, income and rates every 60 days.",
"Match the lock :: Long lock, float-down or wait. Write down the choice.",
"Budget for taxes :: Use the finished home's value, not the land bill.",
"Track the build :: Call the builder every two weeks.",
"Order the final inspection :: Certificate of occupancy and builder warranty papers.",
"Rerun everything 30 days out :: Then follow the pre-closing SOP."],
["Tax estimate uses the full value","Lock expiry is after the realistic finish date"],[["builderinc","Builder's lender vs another"],["suptax","Supplemental tax"],["lockfloat","Lock or float"]]);
A="Processing";
S(A,"coesop","Order and read a VA Certificate of Eligibility","Processor","First day of any VA file","The lender must establish eligibility before the appraisal is ordered.",[
"Try the online system first :: Many answers are instant.",
"Send proof if it is not :: DD214, statement of service, or Guard and Reserve points record.",
"Read the entitlement line :: Basic amount, amount in use, and prior loans.",
"Read the fee line :: Exempt, not exempt or pending claim.",
"Read the conditions :: Active-duty statement, restoration, or reserve condition.",
"Fix problems now :: Old loan not cleared, wrong name, or pending rating.",
"Recalculate if entitlement is in use :: Work out the no-down limit.",
"Save it :: Put the COE and the math in the file."],
["Fee status matches the Loan Estimate","No appraisal ordered before eligibility"],[["vaent","Entitlement"],["guardva","Guard and Reserve"],["survva","Surviving spouse"]]);
S(A,"selfinc","Self-employed income review","Processor + MLO","Any borrower with 25% or more ownership or 1099 income","The tax return says one number. The guide may allow another.",[
"List every business :: Name, type, ownership and start date.",
"Collect the set :: Two years of personal and business returns, all schedules, and K-1s.",
"Work the cash-flow form :: Add back what the guide allows. Subtract what it does not.",
"Compare the years :: Falling income needs a reason and the lower figure.",
"Check the business can pay :: Liquidity or a history of distributions.",
"Add the year-to-date papers :: Profit-and-loss and bank statements as the lender requires.",
"Have a second person check it :: Same form, fresh eyes.",
"Plan B :: Bank-statement or 1099 loan if it falls short."],
["Worksheet saved and signed off by a second person","Numbers match the application"],[["seinc","Self-employed income"],["writeoff","Write-offs vs buying power"]]);
S(A,"insure","Homeowners and flood insurance","Processor","As soon as the contract is signed","In some areas the policy now decides the deal.",[
"Start on day one :: Have the client call at least two agents.",
"Check the flood zone :: Order the certificate early.",
"Ask about hard areas :: Wildfire, wind, roof age and past claims.",
"Get the full quote :: Dwelling amount, deductible, yearly cost and start date.",
"Update the payment :: Rerun DTI with the real premium.",
"Match the lender's rules :: Coverage amount, deductible limit and mortgagee wording.",
"Condos: get both policies :: The association's master policy and the owner's policy.",
"Collect the binder and paid receipt :: Before the final package."],
["Real premium used before the loan contingency ends","Mortgagee clause exactly as the lender wrote it"],[["insstress","Insurance stress test"],["#insdesk","Insurance Desk"]]);
S(A,"condosop","Condo project review","Processor","Same day a condo contract arrives","Projects fail late when nobody asks early. There is no low-down shortcut anymore.",[
"Count units and type :: Attached, detached, 2–4 units or part of a larger association.",
"Check the lists :: VA's own list, FHA's list, and the Fannie and Freddie flags.",
"Order the papers :: Questionnaire, budget, reserve study, insurance and 12 months of minutes.",
"Screen it :: Late dues, reserves, commercial space, one-owner share, lawsuits and repairs.",
"Tell everyone the answer :: Client and agent, before the contingency date.",
"Send it to the lender :: The lender makes the decision.",
"Have Plan B ready :: A project waiver, reserve study, another program or non-warrantable loan."],
["Screen done within two business days","Lender's approval saved with its expiry date"],[["condochk","Condo Project Check"],["#hoadesk","HOA & Condo Desk"]]);
S(A,"switch","Move a file to a different lender","MLO + Processor","Denial, pricing, turn time or program change","A clean switch saves the closing. A messy one loses it.",[
"Write the reason :: It must help the client.",
"Talk to the client :: New terms, new dates, and what happens to the lock and appraisal fee. Get agreement.",
"Close out the first lender :: Withdraw in writing and get any required notice sent.",
"Ask about the appraisal :: Transfer or re-use rules differ by program and lender.",
"Re-disclose :: New lender's Loan Estimate and forms.",
"Rebuild the package :: Fresh dates on credit, income and assets.",
"Reset the calendar :: Contingencies, lock and closing. Tell the agents.",
"Review it Friday :: What would have caught this sooner?"],
["Client benefit is written in the file","Never moved because one lender pays more"],[["#lendermatch","Lender Match"],["#timeline","Compliance Clock"]]);
S(A,"withdraw","Lost, withdrawn or stalled file","Processor","The client stops, goes silent or picks someone else","The notice rules still apply when a file dies.",[
"Confirm it in writing :: Ask the client to reply that they want to withdraw.",
"If they went silent :: Send a dated notice of what is missing and by when.",
"Hand it to the lender for notices :: Notice is due within 30 days of a complete application, or of a denial.",
"Cancel orders :: Appraisal, title and lock where possible.",
"Record the outcome correctly :: Withdrawn, incomplete or denied are different.",
"Ask why :: One friendly call by you, no arguing.",
"Set a future date :: Offer help later if they agree.",
"Store the file safely :: Keep it for the required time."],
["Outcome code matches the paper trail","Notice date is on the calendar"],[["#timeline","Compliance Clock"],["#cms","Compliance Management"]]);
S(A,"payoff1","First-payment and early-payoff follow-up","ISA + Processor","Day 1, 15, 30, 60 and 180 after funding","Early problems hurt the client's credit and your standing with the lender.",[
"Day 1: explain the first payment :: Date, amount, and what to do if no bill arrives.",
"Day 15: watch for a transfer :: Tell them how to spot a real servicer letter.",
"Day 30: confirm payment :: And that automatic pay works.",
"Day 60: check escrow surprises :: Supplemental tax, exemption forms and insurance.",
"Note the lender's early-payoff window :: Follow company policy. Never tell a client not to refinance to protect yourself.",
"Day 180: check in :: Ask how the home is and update the yearly review.",
"Log problems :: Any late payment goes to you the same day."],
["First payment confirmed","Homestead or veteran exemption forms sent"],[["suptax","Supplemental tax"],["sb296","Veteran property tax"]]);
A="Compliance & risk";
S(A,"complaint","Handle a complaint","MLO + Compliance","Any sign of a complaint, by any channel","A fast, fair answer fixes most of them. A hidden one gets bigger.",[
"Listen and write it down :: Their words, date, channel and what they want.",
"Thank them and give a time :: Say when you will call back, and do it.",
"Tell the company the same day :: Use Patriot Pacific's complaint process.",
"Protect the file :: Save emails, texts and call notes. Do not edit anything.",
"Find the facts :: Build a timeline. Flag any claim of discrimination, fraud, privacy or licensing at once.",
"Agree on the answer :: Company approves the reply and any refund.",
"Reply in writing :: Plain words, what you found, what you did.",
"Fix the cause :: Change the SOP and log it.",
"Watch the regulator deadline :: Portal complaints have their own dates. Put them on the calendar."],
["Logged the day it arrived","No reply sent before company review"],[["#cms","Compliance Management"]]);
S(A,"incident","Lost device or client-data incident","Everyone","Lost laptop or phone, wrong recipient, strange login, or suspected scam","The first hour matters most. Reporting early is never punished.",[
"Tell the company security contact now :: By phone, not from the affected account.",
"Contain it :: Disconnect the device, change passwords from a clean one, sign out all sessions, lock or wipe a lost phone.",
"Wrong email? :: Ask the person to delete it and confirm in writing. Do not try to hide it.",
"Money at risk? :: Call the bank and escrow at a known number right away, and stop the wire.",
"Write the timeline :: What, when, whose data, and what kind.",
"Save the evidence :: Do not delete messages or reset the device before you are told.",
"Let the company decide on notices :: Federal, state and client notices have legal deadlines.",
"Close the gap :: Two-step sign-in, training or a tool change."],
["Reported within the hour it was found","Company confirms in writing who will be notified"],[["#continuity","Continuity & Disaster Plan"]]);
S(A,"redflag","Identity or fraud red flag in a file","MLO + Processor","Something does not match","One bad file can cost your license.",[
"Stop and note it :: Exactly what does not match, and where.",
"Do not coach :: Never suggest a different answer or fix a document.",
"Check it at the source :: Call the employer or bank on a number you looked up.",
"Tell the company :: Follow its fraud and suspicious-activity steps. Do not tell the client a report was made.",
"Pause the file :: No submission until cleared in writing.",
"Follow the decision :: Continue, decline or report.",
"Protect real victims :: If it is identity theft, point them to IdentityTheft.gov."],
["Independent phone number used","Discussion of any report stays private"],[["#docscreen","Document Screener"]]);
S(A,"licren","License renewal and education","MLO","Start each September. Renewal season usually ends December 31","A lapse in one state stops every loan there.",[
"List every license :: State, number, status and expiry for you and the company.",
"Check each state's education :: Federal hours plus state-specific courses.",
"Book classes early :: Avoid the December rush.",
"Update your record :: Addresses, jobs and disclosure answers.",
"Ask for renewals and pay :: Save receipts.",
"Check real-estate license dates :: The broker license has its own cycle and courses.",
"Watch for state notes :: Clear any deficiency at once.",
"Confirm on January 2 :: Every state shows approved before you quote or advertise there."],
["Screenshot of approved status saved","Ads paused in any state that is not renewed"],[["#trackers","Practice Trackers"],["#licensing","Licensing"]]);
S(A,"examreq","Regulator exam or records request","MLO + Compliance","Any letter, email or call from a regulator","Calm, complete and on time.",[
"Check it is real :: Call the agency on a number from its website.",
"Tell the company at once :: It leads the response, with counsel if needed.",
"Put the deadline on the calendar :: Ask for more time early if needed.",
"Freeze deletion :: Files, emails, texts, ads and call logs.",
"Gather exactly what was asked :: Make an index and keep a copy.",
"Have someone else check it :: Complete, right loans, no extra client data.",
"Send it the safe way :: Use the agency's portal and keep proof.",
"Fix findings :: Owner, date and proof for each one."],
["One person speaks for the business","Index matches what was sent"],[["#cms","Compliance Management"]]);
S(A,"records","Keep and destroy records","Compliance / EA","Monthly filing and a yearly clean-out","Keep what the law needs. Safely destroy the rest.",[
"Save to one place :: Company system, not a phone or personal email.",
"Use one name format :: Year, last name, loan number, document.",
"Know the federal minimums :: Applications 25 months. Loan Estimate records three years. Closing Disclosure records five years, held by the lender.",
"Use the longest rule that applies :: State, company and investor rules may be longer.",
"Put holds first :: Never destroy anything tied to a complaint, exam or lawsuit.",
"Destroy safely :: Shred paper and wipe drives. Keep a log.",
"Test it :: Pick two old files and time how long they take to find."],
["Any file can be found within a day","Destruction log signed"],[["#cms","Compliance Management"],["#handbooks","Handbook Library"]]);
A="Real estate";
S(A,"dualrole","Keep the realtor and lender roles separate","Broker / MLO","You might act as both agent and lender, or a client asks","One client, two licenses. The paperwork has to be spotless.",[
"Ask if it is allowed :: Company policy, the loan program and state law. FHA, VA and investor rules differ.",
"Get approval first :: Before any agreement is signed.",
"Tell the client in writing :: Both roles, how each is paid, and that they may choose anyone for either.",
"Use separate files :: Separate forms, email threads and checklists.",
"Never tie them together :: No better service or price for using both.",
"Bring in another person :: Consider a different agent or loan officer when interests clash.",
"Disclose pay correctly :: On the agency forms and loan disclosures."],
["Signed disclosures before work starts","Company approval saved"],[["#bridge","Broker Bridge"],["#cms","Compliance Management"]]);
S(A,"buyerrep","Represent a buyer","Agent / Broker","A buyer wants to tour homes with you","The agreement comes before the first showing.",[
"Meet and explain :: Your duties, your pay and that it is negotiable.",
"Sign the buyer agreement :: Before touring. Fill in pay as a clear number and the end date.",
"Give the agency disclosure :: Keep the signed copy.",
"Confirm the money :: Pre-approval from any lender they choose, and proof of funds.",
"Tour with notes :: Facts only. No steering or neighborhood opinions.",
"Write the offer :: Price, terms, contingencies and who pays your fee.",
"Run the escrow calendar :: Inspections, appraisal, loan and final walk-through.",
"Close and stay in touch :: Keys, exemption forms and a 30-day call."],
["Agreement signed before the first tour","Every contingency removal is in writing"],[["#brbc","Buyer-Broker Agreements"],["buyfee","Who pays the fee"],["#carforms","Forms Library"]]);
S(A,"listing","Take and sell a listing","Agent / Broker","An owner wants to sell","A tidy launch week sets the price.",[
"Prepare :: Title profile, taxes, recent sales and repairs.",
"Meet the seller :: Goals, timing, price range and net sheet.",
"Sign the papers :: Listing agreement, agency and seller disclosures.",
"Get the home ready :: Repairs, cleaning, photos and safety for showings.",
"Check financing roadblocks :: Condo status, solar, FHA resale date and needed repairs.",
"Launch :: Accurate listing, fair-housing check on every word, and a showing plan.",
"Review offers together :: Compare net, financing and risk. The seller decides.",
"Run escrow :: Disclosures, repairs, appraisal and contingency dates.",
"Close :: Final net, keys, and a review request."],
["Seller disclosures delivered on time","All offers shown to the seller"],[["#netsheet","Seller Net Sheet"],["offercmp","Compare offers"],["listinc","Payment sheet"],["condochk","Condo check"]]);
A="Team & office";
S(A,"monthclose","Month-end money and numbers","MLO + EA","First three business days of each month","You can't steer by guesswork.",[
"List every funded loan :: Date, amount, source and whether you were paid.",
"Match pay to the company statement :: Ask about any gap within the week.",
"Enter expenses :: Ads, software, events, mileage and licenses, with receipts.",
"Set money aside :: Taxes and reserves, as your CPA advises.",
"Update the scorecard :: Leads, consults, applications, locks, fundings and cycle time.",
"Read Marketing Metrics :: Cost per attendee and per application, by state.",
"Cancel one waste :: A tool, list or ad that did nothing.",
"Pick three goals :: Put them on the calendar."],
["Every funded loan is matched to pay","Receipts attached to expenses"],[["#gci","GCI Planner"],["#mktmetrics","Marketing Metrics"],["#qbr","Quarterly Review"]]);
S(A,"crmclean","Weekly CRM cleanup","EA / ISA","Every Friday, 30 minutes","A messy CRM loses people you already paid for.",[
"Open tasks past due :: Finish, move or delete each one.",
"Find records with no next date :: Give every live person one.",
"Merge duplicates :: Keep the older record and the newest phone.",
"Fix stages :: Match the CRM to the loan system.",
"Check consent and opt-outs :: Spot-check ten.",
"Check sources :: No blank lead source.",
"Back up :: Save the Realtor CRM backup and a CRM export."],
["Zero live records without a next date","Backup file is dated today"],[["#zoho","Zoho CRM"],["#agentcrm","Realtor CRM"]]);
S(A,"dashcare","Weekly VANESSA update and backup","MLO + EA","Every Monday morning","Old numbers in front of a client are worse than none.",[
"Check the dates :: Rates, limits and market numbers show when they were updated.",
"Import new files :: Ads, loans and partner numbers.",
"Review what is due :: Library Desk lists SOPs and scripts to re-read.",
"Read handbook changes :: Open “What changed” in the Handbook Library.",
"Clear the board :: Close finished cards and assign the rest.",
"Download a backup :: Store it where the company allows.",
"Note anything wrong :: Page, tool and what you expected."],
["Nothing regulated is older than its review date","Backup opens"],[["#freshness","Data Freshness"],["#libdesk","Library Desk"],["#handbooks","Handbook Library"]]);
S(A,"outage","System, power or office outage","Everyone","A key tool, internet, power or office is down","Closings do not wait for the internet.",[
"Check on people first :: Then find out what is down.",
"Name one leader :: One person gives updates.",
"Protect today's deadlines :: List closings, locks, disclosures and contingencies due in 48 hours.",
"Switch to backup :: Phone hotspot, second laptop, printed contact list.",
"Call the people affected :: Clients, agents, title and lender. Give a time for the next update.",
"Do not use unsafe shortcuts :: No client files over personal email or text.",
"Recheck when it returns :: Look for missed leads, messages and failed automations.",
"Write the lesson :: What broke, how long, what to change."],
["Every 48-hour deadline has an owner","Contact list is printed and current"],[["#continuity","Continuity & Disaster Plan"]]);
S(A,"offboard","Team member or contractor leaves","MLO + EA","As soon as a last day is set","Access left open is the easiest way in.",[
"Confirm the last day :: Written, with the company told.",
"List what they touch :: Files, leads, logins, phone numbers and keys.",
"Hand over work :: Each live client gets a new name and a call.",
"Turn off access on time :: Email, CRM, loan system, shared drives, phone, AI tools and vendors.",
"Change shared passwords :: Any they knew.",
"Collect equipment :: Laptop, phone, badge, files and signs.",
"Final pay and papers :: Follow state law. Ask payroll or counsel.",
"Update licenses and ads :: Sponsorship, website and team pages.",
"Learn :: Ask what one thing should change."],
["Access list checked by a second person","No client left without a contact"],[["#teamops","Team Ops"]]);
S(A,"sopnew","Write or change an SOP","Anyone","A step is missing, wrong or someone asks the same question twice","The best SOP is written by the person who does the work.",[
"Do the job once and take notes :: Write each click or call.",
"Start each step with a verb :: One action per step.",
"Name the owner and the trigger :: Who starts it, and when.",
"Add the check :: How will you know it was done right?",
"Have someone else run it :: Watch without helping.",
"Fix what confused them :: Then save the new version here.",
"Date it and set a review :: Yearly, or sooner when a rule changes.",
"Tell the team :: Show the change in the next huddle."],
["A new person can finish it without asking","Regulated steps cite the current rule"],[["#sops","SOP Repository"],["#libdesk","Library Desk"]]);
/* ---------- checklists ---------- */
A="Marketing & events";
C(A,"semday","Seminar day-of checklist","MLO + ISA",["Room open, seats and signs set :: 90 minutes before","Projector, sound and slides tested","Sign-in sheet with consent boxes","Handouts show NMLS numbers and Equal Housing","Booking link and QR code tested on a phone","Co-host knows their part and time","Water and food out 30 minutes before","Someone watches the door for late arrivals","Consult booking offered before questions","Sign-in sheet photographed and locked away","Thank-you messages ready to send","Attendance count written down :: For Marketing Metrics"],[["#mktmetrics","Marketing Metrics"]]);
C(A,"webday","Webinar day-of checklist","MLO + ISA",["Link opened from another device","Recording and captions on","Co-host ready to run chat","Slides checked for old rates or dates","Booking link pasted and ready","Phone on silent, second device charged","Recording notice said at the start","Questions with personal details moved to private","Attendance report downloaded","Attendees called the same day","Replay reviewed before sending"],[["#mktmetrics","Marketing Metrics"]]);
C(A,"adlive","Before an ad goes live","Marketing + Compliance",["Company approval saved","Only licensed states","Names, NMLS numbers and Equal Housing on the ad or page","Special Ad Category selected","No rate or payment without full terms and APR","No sign of VA or military endorsement","Campaign name uses the standard format","Form tested, with consent wording","Budget and end date set","Copy of the final ad saved"],[["#adcheck","Ad check"]]);
A="Processing";
C(A,"coechk","COE review checklist","Processor",["Name and service match the ID","Entitlement available is enough for the price","Prior loans explained or cleared","Funding fee status read and matched to disclosures","Conditions on the COE listed and assigned","Active-duty or reserve proof is current","Eligibility confirmed before the appraisal order"],[["vaent","Entitlement"]]);
C(A,"filetransfer","Lender switch checklist","MLO + Processor",["Reason helps the client and is written down","Client agreed to new terms","First lender withdrawn in writing","Lock and fees explained","Appraisal re-use answered","New Loan Estimate sent on time","Contingency and closing dates updated","Agents and title told"],[["#timeline","Compliance Clock"]]);
A="Closing";
C(A,"refiwk","Refinance closing-week checklist","Processor",["Closing Disclosure received at least three business days before signing","Payoff good-through date covers funding day","Cash to client matches the promise","Payoff accounts confirmed by phone","Right to cancel explained, with the last day written down","No funding before the cancel period ends","Insurance shows the new lender","First payment date given to the client"],[["#timeline","Compliance Clock"]]);
A="Compliance & risk";
C(A,"audit10","Monthly 10-file self-audit","Compliance",["Application date and Loan Estimate date line up :: Within three business days","Each changed fee has a reason and a date","Closing Disclosure timing proved","Client benefit written on each refinance","No sign of steering for pay","Denied and withdrawn files have the right notice","Income worksheet matches the application","Consent on file for calls and texts","Ad used by each lead source was approved","Problems logged with an owner and date"],[["#cms","Compliance Management"]]);
C(A,"security","Quarterly security checklist","Everyone",["Two-step sign-in on email, CRM and loan system","Old users removed","Devices updated and encrypted","Lost-phone wipe tested","Password manager in use","Wire instructions script reviewed","Practice scam email sent and discussed","Backup restored as a test","Vendor access list reviewed"],[["#continuity","Continuity"]]);
A="Real estate";
C(A,"escrowchk","Escrow dates checklist","Agent / Broker",["Contract fully signed and dated","Deposit received by escrow","Disclosures sent and signed","Inspection date and contingency date set","Appraisal ordered and contingency date set","Loan contingency date set with the lender","HOA papers ordered","Repair requests answered in writing","Each contingency removal signed","Final walk-through done","Wire details confirmed by phone"],[["#closings","Closing Calendar"]]);
A="Team & office";
C(A,"newtool","New software or AI tool checklist","MLO + Compliance",["Clear job it will do","Company allows it","Client data it will see is listed","It does not train on your data :: Check the setting","Two-step sign-in on","Price, end date and auto-renewal noted","Owner named","A person approves anything it sends","Way to export and delete your data"],[["#vendors","Vendor Management"]]);
C(A,"dayplan","Owner's daily checklist","MLO",["Rates and calendar read","Hot leads called first","Files closing in 14 days checked","Prospecting hour done","Client updates sent","Tomorrow's three jobs picked","Inbox and board cleared"],[["#today","Today"],["#producer","Producer Desk"]]);
C(A,"qtrplan","Quarterly planning checklist","MLO",["Goals against results reviewed","Top three lead sources and their cost","Slowest step in the loan process","Partner list: who grew and who went quiet","License and insurance dates checked","SOPs past their review date","One thing to stop","Three goals with owners and dates"],[["#qbr","Quarterly Review"]]);
})();
