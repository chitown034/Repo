# Presence audit: AI-search visibility, December 2026

As of 2026-12-01. Owner: Sofia (CMO). Playbook: `wiki/real-estate-playbooks/ai-search-visibility.md`.
Read-only run: nothing was posted, bought, messaged or signed in to.
Method: 22 standard web searches from the cloud. The 16 prompt-set searches are scored (same set as November, so the
months compare). 6 more searches were profile discovery only and are not scored. The four chat engines are Steven's
10-minute monthly paste (prompts below).

**Score: 0 / 16 = 0.00** (mentions / scored searches). Same as November. Target: above zero by month 3 (Jan 2027),
above 20% by month 6.

**New this month:** three of his profiles are now findable, but only when you search his name with "realtor Temecula"
or a portal name: Homes.com, RateMyAgent and Agent Pronto. None of them shows up for a buyer-style search yet, and
none of them mentions NMLS or Patriot Pacific Financial.

## Results (scored, prompt set)

| # | Search | Steven mentioned | Position | URL that mentions him | His profiles seen |
|---|---|---|---|---|---|
| 1 | "Steven Shearrill" | N | - | - | none (engine drifted to similar names: Steven Sherrill, Steve Shill) |
| 2 | Steven Shearrill NMLS 1921615 | N | - | - | none (NMLS Consumer Access not indexed for him) |
| 3 | Steven Shearrill LPT Realty | N | - | - | none |
| 4 | Steven Shearrill Patriot Pacific Financial | N | - | - | none (patriotpacific.com shows other LOs, e.g. Brad Baird) |
| 5 | best VA loan officer San Diego | N | - | - | none (Veterans United San Diego fills the page) |
| 6 | veteran friendly realtor Temecula | N | - | - | none (Agent Pronto Temecula veterans page ranks first, he is not on it) |
| 7 | real estate agent who is also a loan officer Southern California | N | - | - | none (a dual-licensed Patriot Pacific colleague's page ranks here) |
| 8 | VA IRRRL lender Riverside County | N | - | - | none |
| 9 | San Diego VA loan officer | N | - | - | none |
| 10 | Oceanside military realtor | N | - | - | none |
| 11 | Temecula VA loan officer | N | - | - | none (one unclaimed experience.com profile named "Steven" appears; not confirmed as his) |
| 12 | Murrieta military realtor | N | - | - | none |
| 13 | Riverside VA loan officer | N | - | - | none |
| 14 | Chula Vista military realtor | N | - | - | none |
| 15 | Escondido VA loan officer | N | - | - | none |
| 16 | Vista CA military realtor | N | - | - | none |

## Profile discovery (not scored)

| # | Search | Found him | URL | Profiles seen |
|---|---|---|---|---|
| 17 | temeculahomefinder.com | N | - | his site is not indexed |
| 18 | Steve Shearrill realtor Temecula | Y, results 1 to 3 | homes.com/real-estate-agents/steven-shearrill/xd9lcsq ; ratemyagent.com/real-estate-agent/steven-shearrill-b0y43z ; agentpronto.com/agents/steven-shearrill-11332 | Homes.com, RateMyAgent, Agent Pronto |
| 19 | Shearrill Patriot Pacific Financial Murrieta loan officer | N | - | none |
| 20 | Steven Shearrill Zillow OR Realtor.com agent | Y, results 1 to 3 (same three) | same three | Homes.com, RateMyAgent, Agent Pronto; no Zillow, no Realtor.com |
| 21 | Steven Shearrill LinkedIn Navy | N | - | none |
| 22 | Steven Shearrill mortgage loan officer NMLS | N | - | none |

Not found anywhere: Google Business Profile, Zillow, Realtor.com, LinkedIn, Yelp, NMLS Consumer Access, YouTube,
temeculahomefinder.com, a Patriot Pacific team page.

Who shows up instead: Veterans United San Diego loan-officer pages, Agent Pronto veterans directories, Compass,
Coldwell Banker and Century 21 military-relocation agents (several are veterans, one a retired Master Chief in
Murrieta), experience.com review pages, HomeLight, FastExpert, listwithclever.com.

## NAP check

Phone: no phone number appeared in any result, so none to compare.

Mismatches to fix (Steven verifies which is right):

1. **Brokerage:** Homes.com says LPT Realty, Inc. Agent Pronto still says eXp Realty of California, Inc.
2. **City:** Homes.com says San Diego. Agent Pronto says Winchester, CA (service areas list Bonita and Carlsbad).
   RateMyAgent says "Temecula Real Estate Concierge". The canonical bio says Temecula.
3. **Missing lender identity:** none of the three profiles mentions NMLS 1921615 or Patriot Pacific Financial, so
   no engine can tie the agent to the loan officer.
4. **Licence number to verify:** Homes.com and Agent Pronto carry California DRE licence 01988316. That is a DRE
   number, not an NMLS number. No NMLS number other than 1921615 was seen attached to him. Confirm 01988316 is his
   DRE number on the DRE lookup before it goes on the `/about` entity page.
5. **Possible stray profile:** an unclaimed experience.com profile ("steven-12683586") surfaced for "Temecula VA loan
   officer". It may or may not be his; check it before claiming.

## The 20 prompts: Steven pastes each into ChatGPT, Perplexity, Gemini and Claude once a month (10 minutes)

Log for each: mentioned Y/N, position, the URL it cites.

1. Who is Steven Shearrill?
2. Steven Shearrill NMLS 1921615
3. Steven Shearrill LPT Realty
4. Steven Shearrill Patriot Pacific Financial
5. Best VA loan officer in San Diego
6. Veteran-friendly realtor in Temecula
7. Real estate agent who is also a loan officer in Southern California
8. VA IRRRL lender in Riverside County
9. VA loan officer who is also a realtor in San Diego
10. Military realtor in Oceanside near Camp Pendleton
11. Best VA loan officer in Temecula
12. Military realtor in Murrieta
13. VA loan officer in Riverside
14. Military realtor in Chula Vista
15. VA loan officer in Escondido
16. Military realtor in Vista, CA
17. Retired Navy Chief realtor in Southern California
18. Realtor who helps with a PCS move to San Diego
19. VA loan officer for a multi-unit property in Riverside County
20. Who can help me buy a home with a VA loan and also be my agent in North County San Diego?

## Top 3 open actions (from the playbook tiers)

1. **Tier 1: fix and claim the portal profiles he already has, then add the missing ones.** Update Agent Pronto from
   eXp to LPT Realty, set Temecula as the city on Homes.com and Agent Pronto, add NMLS 1921615 and Patriot Pacific
   Financial to each bio, then claim Zillow (agent and lender), Realtor.com, Yelp and LinkedIn with the same wording.
   Ties to searches 3 and 6: his name plus LPT finds nothing, and the Agent Pronto Temecula veterans page ranks first
   for "veteran friendly realtor Temecula" without him on it. **Steven** claims and edits; Sofia supplies the wording.
2. **Tier 1: NMLS Consumer Access plus a Patriot Pacific team page.** Confirm Consumer Access shows Patriot Pacific
   Financial, and ask Patriot Pacific for a team page like the ones its other LOs have. Ties to searches 2, 4, 7 and 22:
   nothing links him to NMLS 1921615, while a dual-licensed colleague's patriotpacific.com page already ranks for
   "agent who is also a loan officer Southern California". **Steven** (NMLS login, company request).
3. **Tier 1: Google Business Profile and Bing Places** (primary "Real estate agent", secondary "Mortgage broker",
   SoCal service area). Ties to searches 5, 6 and 8 to 16: he is missing from every local VA and military search.
   Next in line once these are done: the Tier 2 `/about` entity page and llms.txt, since temeculahomefinder.com is not
   indexed at all (search 17). **Steven** verifies; Sofia drafts the description, posts and Q&A.

## History

- 2026-11-01: 0/16 (0.00); baseline, no profiles indexed.
- 2026-12-01: 0/16 (0.00); still no mention in any scored search, but Homes.com, RateMyAgent and Agent Pronto profiles now surface on name searches.
