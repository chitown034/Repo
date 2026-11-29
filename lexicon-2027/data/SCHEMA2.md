# Lexicon 2027 — data contract, part 2 (new volumes)

Read SCHEMA.md first: the same file rules apply (plain JS appending to window.LEX, `node --check` clean,
double-quoted strings, typographic ’ apostrophes, no template literals, no emoji, accuracy over quantity).
"Today" for this edition is 29 November 2026. Never state anything after that date as having happened.

Work only in your own scratch folder:  /tmp/claude-0/-home-user-Repo/93de0c57-e5a3-54ac-a173-c053397ffdc2/scratchpad/<your-batch-name>/
Other agents share the scratchpad root; never write outside your own subfolder except your one output file.
Lists of what already exists (avoid duplicates):  .../scratchpad/existing/{dict,thes,ency,idioms,wordorigins,rhymes,loans}.txt

### LEX.atlas  (countries)
{ n:"France", official:"French Republic", iso:"FRA", iso2:"FR", cap:"Paris",
  reg:"Europe", sub:"Western Europe",          // reg: Africa | Asia | Europe | North America | South America | Oceania
  pop:68.6,                                    // millions, rounded mid-2020s estimate (UN WPP 2024 or national estimate)
  area:551695,                                 // km², total area, integer
  lang:["French"], cur:"Euro (EUR)", gov:"Unitary semi-presidential republic",
  indep:"",                                    // independence/formation date or event, short, "" if not meaningful
  call:"+33", tld:".fr", drive:"right",        // driving side
  hi:"Mont Blanc, 4,806 m",                    // highest point
  un:1945,                                     // year joined UN (integer) or 0 for non-members
  fact:"One or two sentences: a distinctive, accurate fact." }

### LEX.usage  (usage guide)
{ kind:"Confused words",      // Confused words | Grammar | Punctuation | Spelling | Style & tone
  t:"affect / effect",
  rule:"Affect is usually a verb meaning to influence; effect is usually a noun meaning a result.",
  right:["The weather affected our plans.","The effect was immediate."],   // 1–3 correct examples
  wrong:["The weather effected our plans."],                               // 0–2 incorrect examples (what people mistakenly write)
  tip:"A for action (affect = verb), E for end result (effect = noun)." }  // memory aid or note, may be ""

### LEX.lists  (word lists & tables)
{ id:"collective-animals", title:"Collective nouns for animals", cat:"Word lists",  // cat: Word lists | Science tables | Writing systems | Numbers & measures
  intro:"One or two sentences.",
  cols:["Animal","Group term"],          // column headings, 2–5 columns
  rows:[["crows","a murder"],["lions","a pride"]],   // rows of strings, same length as cols
  note:"Optional caveat, e.g. which terms are whimsical inventions from medieval hunting books." }

### LEX.yir  (2026 year in review)  — VERIFIED FACTS ONLY
{ d:"2026-07-19",              // ISO date (use the first day for multi-day events)
  t:"Short headline",
  cat:"World",                 // World | Politics & Elections | Sport | Science & Space | Technology & AI | Business & Economy | Disasters & Climate | Culture & Entertainment | Deaths
  sum:"Two or three neutral, factual sentences.",
  src:"https://… (one source URL you actually opened or saw in search results)" }

### LEX.woty  (Words of the Year)
{ year:2026, pub:"Oxford", word:"…", note:"What it means / why chosen.", src:"https://…" }

### LEX.intl  (fixed-date international days, used by the 2027 almanac)
{ m:3, d:22, t:"World Water Day", by:"UN", note:"Short description." }   // by: UN | UNESCO | WHO | other body name
