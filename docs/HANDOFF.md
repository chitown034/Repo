# Handoff: Hometown Hero app and Pay It Forward page

Last updated: December 28, 2026.

This document is for whoever picks up this work next, person or AI session. It covers what exists,
where it lives, what state it's in, the owner's standing rules, and what is still open.

## 1. What this is

Two deliverables for **Active Duty Veteran and Hometown Hero Home-Owners Club, Inc.**, a 501(c)(3)
nonprofit (EIN 84-3348125) led by Steven Shearrill. Its website is https://www.veteransresourcenetwork.org,
hosted on SiteFLEX (not in either repository; only the owner can edit it).

| | Repository | Branch | State |
| --- | --- | --- | --- |
| **Mobile app** (iPhone + Android, "Hometown Hero") | `chitown034/Repo` | `claude/gracious-bardeen-n4iawi` | Pull request #5 open into `claude/install-codex-plugin-o2qdmp` (the default branch), mergeable, not merged |
| **Pay It Forward web page** | `chitown034/pay-it-forward` | `main` (GitHub Pages) | Live at https://chitown034.github.io/pay-it-forward/; all work merged; no open pull requests |

## 2. The app (`chitown034/Repo`)

**What it is.** A Flutter rebuild (v2) of the 2021 app, with all website content built in and an
Apple-style, luxury design (large titles, iOS tab bar, grouped lists, dark mode): warm ivory and
midnight navy with champagne gold accents, DM Serif Display for titles over San Francisco (Inter on
Android) body text, one navy-and-gold icon style (red only for the Veterans Crisis Line). Five tabs: Home, Benefits,
Resources, Tools, Contact.

**Key facts**

| | |
| --- | --- |
| Framework | Flutter 3.50+, Dart 3.14. Material is `package:material_ui`, Cupertino is `package:cupertino_ui` |
| Version | `2.0.0+27` in `pubspec.yaml` (build number must beat whatever is live in each store) |
| Android ID | `com.active_duty.active_dutyMobile` (kept from v1), targets API 36 |
| iOS bundle ID | `com.activeduty.activedutyMobile`, team `FSUTAP9MFF` (kept from v1), iOS 15+, iPhone and iPad |
| Tests | 91, `flutter test`; `flutter analyze` clean |

**Where things are**

| Path | What |
| --- | --- |
| `lib/ui/apple.dart`, `lib/app/theme.dart` | Design system: palette (`AppPalette`, `Lux`, `Gradients`), type, scaffold, rows, cards, buttons (incl. `gold` and `ghost`), pickers |
| `assets/fonts/` | DM Serif Display (SIL Open Font License, registered in `main.dart`) |
| `lib/screens/` | Tabs and screens (`home_screen.dart`, `benefits/`, `resources_screen.dart`, `tools/`, `more/`) |
| `lib/screens/more/refer_screen.dart`, `lib/logic/referral.dart` | Pay It Forward (contacts, messages, send run) |
| `lib/services/message_composer.dart`, `ios/Runner/AppDelegate.swift`, `android/.../MainActivity.kt` | Native message sheet (iPhone) and SMS intent (Android) |
| `lib/app/org.dart` | Organization facts (phone, email, hours, links, `benefitCount`) |
| `assets/content/site.json` | All website pages, converted |
| `assets/content/benefits.json` | Benefits Finder data (2,389 programs, 52 state guides; rebuilt by `benefits_data.py`) |
| `assets/content/calculators.json` | Data for the Tax (SB 296) and Pay (2027 military pay) calculators, from the website's scripts |
| `lib/screens/tools/calculators_screen.dart`, `lib/logic/calculators.dart` | Six calculators: Payment, Fee, BAH, Rating, Tax, Pay |
| `lib/widgets/data_table_view.dart` | Website tables: numeric grid or one card per row |
| `assets/tools/*.html`, `lib/screens/tools/web_tool_screen.dart` | The website's 9 interactive tools (Career Command Center, Benefits Screener, Benefits by VA Rating, City Benefits Finder, CHAMPVA check, Resume Match, Retirement Planner, Stay-or-Go, GS Pay). They run offline in a WebView |
| `lib/services/links.dart` | Opens links; a link to a club website page opens that screen (and section) in the app |
| `tool/content/` | Website refresh pipeline (see section 4) |
| `store/` | App Store and Google Play screenshots, Play icon and feature graphic, `LISTING.md` listing text |
| `docs/PUBLISHING.md` | Step-by-step App Store and Google Play instructions |

**Pay It Forward in the app.** It has its own card (`lib/widgets/pay_it_forward_card.dart`) on Home and
Contact, is first under Featured Tools, and is also in the Home hero, Tools, Webinar and More. Keep it
prominent, and keep it in any preview of the app: the owner asked for it back when a preview left it out. On open it asks for contacts and lists them with checkboxes. Tapping
"Send to N Friends" opens one 3-way text per friend (friend + sender + Steven, 619-368-7141) with the
chosen message and the friend's first name. iPhone uses Apple's in-app message sheet and moves to the
next friend as soon as one is sent; Android opens the texting app and moves on when the user returns.

## 3. The Pay It Forward page (`chitown034/pay-it-forward`)

A single `index.html` (plus `privacy.html`, the privacy policy both stores link to). Same messages as
the app. People can be picked three ways, in this order: "Choose several contacts", "Open Messages with
Steven added", and typing a name and number. Up to 20 people; each gets their own 3-way text.

- **Android Chrome:** the browser's contact picker (tick several at once).
- **iPhone:** Safari cannot open Contacts for a web page, so "Choose several contacts" runs an Apple
  Shortcut named exactly **Pay It Forward Contacts** (install link in `SHORTCUT_INSTALL` in
  `index.html`). It opens Contacts with checkboxes, then opens each friend's 3-way text, then returns to
  the page (`#sent`). Without the Shortcut, iPhones use AutoFill Contact one person at a time.
- `shortcut/make_shortcut.py` builds the unsigned Shortcut; it must be signed on a Mac
  (`shortcut/README.md`).

## 4. How to update the app from the website

```bash
pip install beautifulsoup4
```

```bash
tool/content/refresh.sh
```

```bash
flutter test
```

`refresh.sh` also rebuilds `assets/content/calculators.json` (`calc_data.py`) and fails loudly if the
website's calculator scripts change shape, and rebuilds `assets/content/benefits.json` from the Benefits
Finder page (`benefits_data.py`; it prints the program count: update `Org.benefitCount`,
`test/content_test.dart` and `store/LISTING.md` to match). `app_edits.py` turns the website's tiles
(label, small heading, description, link) into resource cards and drops the website's own search and
filter text. A new website page must also be added to `lib/data/catalog.dart` (a test fails until it is). It downloads every page in the sitemap (plus `terms-and-conditions`,
`why-do-you-want-this-job`, `veteran-services-by-state`, which the sitemap leaves out), converts them
(`convert.py`) and reapplies the app's edits (`app_edits.py`): no street address, "Temecula" never as
the organization's location, footer text removed, sentences split around links rejoined, empty
headings and menus dropped. Board Members, Testimonials and Home are left mostly untouched because
their screens read the blocks directly.

**Not covered by `refresh.sh`:** the Benefits Finder data. It lives in the website's
`veteran-benefits-finder` page as a gzip + base64 `<script id="mpdata">`; inside the decoded HTML is
`const DB = {...}`. The app keeps `items` (minus the unused `scope` and `src` fields), `states`,
`contacts` and `asOf`. After updating it, set `Org.benefitCount`; a test fails if they disagree. The
Career Command Center is the `ccdata` script on `career-command-center`, used as-is.

New pages need a line in `lib/data/catalog.dart` (and county guides in the Home county list).

## 5. The owner's standing rules

- **No street address anywhere** in the app or store listings (a test checks every shipped file).
- **"Temecula" only as a place name**, never as where the organization is located (the website
  says "Temecula-based" in several places; `app_edits.py` rewrites those to Southern California).
- The referral feature is called **Pay It Forward** (it was "Invite Friends").
- Pay It Forward messages: personal, the friend's first name filled in, **no em dashes**, 300
  characters or fewer. Four tones (Default, Short, Family, Direct); the app also keeps the original v1
  "Seminar Invite". Steven's number in every text: 619-368-7141.
- Design: "like a developer from Apple" on both platforms, with a "high quality luxury professional look".
- Real Estate Careers links to https://stevenshearrill.lpt.com/.

## 6. Status

**Done and pushed**
- App content matches the website as of December 28, 2026: 8 new pages (Benefits by VA Rating, Free
  Services for Veterans, Health/Legal/Family Help, Family Benefits, Hometown Heroes, Fellowships,
  Volunteer Opportunities, Benefits in Your City), a "New for 2027" section on Home, 2027 VA rates, SB 296
  tax and 2027 military pay calculators; Benefits Finder 2,389 programs (data checked Dec 27, 2026).
- Luxury redesign (December 28, 2026), checked in light and dark mode on every tab.
- Store screenshots, Play graphics, listing text, privacy policy, publishing guide.
- Website coverage check (December 28, 2026, build 25): all 85 website pages are in the app, and every
  link on them except the site's own footer and menu. Added 8 interactive tools, links inside sentences
  and FAQ answers, all 338 BAH areas (searchable), the board overview, "How we can help" on Contact,
  calculator FAQs, and a file-attachment note on the two forms that take uploads.
- Website update of December 28, 2026 (build 27): Trump Accounts and other benefits for kids, saving and
  investing for a child, kids sports, camps and teen jobs, hometown hero banners, free things to do near
  you, money for veteran-owned businesses, VA claims and appeals, VA travel pay, safe refinancing, and
  VA-listed apprenticeships in Los Angeles, Orange County and Las Vegas. Links inside card descriptions
  are kept, and long pages have the website's "jump to section" buttons.
- iPhone Duo and regular iPhones (build 27): the layout follows the window's size, never the device name.
  Tabs move to the side when a window is short for its width (Duo cover screen, Duo open sideways, Split
  View, any phone on its side) and stay at the bottom otherwise; resource cards use two columns from 700
  points wide; grids always have 2 or 4 columns so nothing sits on the fold; opening or folding keeps the
  current page. Tested at 466 x 678, 890 x 626 and 626 x 890 points. **Build with Xcode 27.1 or newer**,
  or the app does not fill the Duo's screen. Flutter 3.50 does not report a half-folded Duo to apps
  (flutter/flutter#192515), so nothing moves away from the fold in that pose yet.
- Google Play bundle for 2.0.0 (27) was built in a cloud session and sent to the owner **unsigned**
  (built files are not committed; `dist/` is git-ignored).

**Not done / not verified**
1. **Nothing has run on a real phone.** The Swift message sheet and Kotlin SMS intent were written
   without Xcode or an Android device; Android does compile, iOS has never been built.
2. **App Store build:** either on a Mac with Xcode 27.1+ (`flutter build ipa`, then upload from Xcode's
   Organizer), or with the GitHub Actions workflow `.github/workflows/ios-testflight.yml` (GitHub's
   Macs; needs three App Store Connect API key secrets, see `docs/PUBLISHING.md` section 2f). The
   workflow has not run yet: it waits for the owner to add the secrets, and it has never been tested.
3. **Google Play upload:** the owner must sign the bundle with the existing upload key (`jarsigner`
   command in `docs/PUBLISHING.md`, section 3b) and upload in Play Console. If the key is lost, request
   an upload key reset (section 3a).
4. **Pull request #5** is not merged.
5. **iPhone Shortcut:** the first version failed ("an action could not be found"); a corrected version
   was signed and linked. When the owner tried again the same error appeared, most likely because the
   old copy was still on the phone under the same name. Unconfirmed: the owner was asked to delete old
   copies, reinstall from the link, and send a screenshot of "Show" if it fails again.
6. **Store screenshots** were taken when the Benefits Finder had 2,345 programs and show that number;
   retake them (or leave them) before the next submission. `LISTING.md` text already says 2,389. The screenshots also show the old (pre-luxury) design.
7. **Website (SiteFLEX) edits** the owner asked about earlier (removing a sunset photo, menu order,
   Real Estate Careers link, address and Temecula) can only be made by the owner in SiteFLEX. The address
   is now gone from the site; "Temecula" still appears there.
8. The 1024-pixel app icon comes from a 560-pixel logo and is slightly soft; a higher-resolution logo
   from the owner would fix it.

### December 24 review: fixes for iPhone and Android (still 2.0.0+23)
A full code review found and fixed these. Tests went from 47 to 65 (`test/forms_test.dart` and
`test/layout_test.dart` are new; the layout test scrolls every tab on a small iPhone, a normal one and an
iPad at 1x, 1.35x and 2x text).
- **Benefits Finder:** 91 state-level items that name no state (Mortgage Credit Certificate, SCRA, ...)
  disappeared once a home state was set; they now show for every state, and state names match whole
  names only ("West Virginia" is not Virginia). The state agency Call button dialed two numbers run
  together for 28 states; it now dials the first. Curly apostrophes typed on an iPhone now match. The
  Saved list ignores the other filters. Detail titles read "Guard & Reserve", not "GuardReserve".
- **Calculators:** very long pasted numbers crashed the screen; amounts are capped and show "—" if out
  of range, percentages are kept between 0 and 100, comma decimals ("6,25") and comma thousands work,
  and the iPhone number pad closes on a drag or a tap elsewhere. The Tools tab now lists the CA
  Property Tax and Military Pay calculators. Lien years are in order.
- **Website forms:** answers typed in long forms (Scholarship, Job Questionnaire) were lost when they
  scrolled off screen, and those fields skipped their required checks; fixed. Two- and three-option
  questions no longer assert, and a double tap no longer opens two Mail drafts.
- **Pay It Forward:** a cancelled friend no longer blocks the queue (Skip button). On Android, or when
  the app stays on screen (split screen, a second screen), "Mark as Sent" and "Skip" keep the run from
  getting stuck. "Share Another Way" now includes Steven's number and the website. iOS 18 limited
  contacts access offers "Choose Another Contact" and Settings. On iPhone, swiping the message sheet down
  counts as Cancel (`AppDelegate.swift`, not yet compiled in Xcode).
- **Both platforms:** content stays clear of the notch and of Android's side navigation bar in
  landscape and is at most 720 pt wide on iPad and tablets; the tab bar keeps its size with large text;
  Android's back button at Home now sends the app to the background (with the predictive-back preview)
  instead of closing it; Android's navigation bar follows the in-app light/dark setting; dark-mode
  filled buttons use #3A74D0 so white text passes contrast; rows, pickers, Home shelves and the Benefits
  filter chips grow with large text instead of overflowing.
- **Not changed (owner's call):** the support-local-charities page (from the website) has the heading
  "Support Local Veteran Charities in Temecula and Southern California". It describes where the
  charities are, not where the organization is, but check it against the Temecula rule.

## 7. Next steps, in order

1. Owner: sign and upload the Play bundle to **Internal testing**, install on an Android phone, and test
   Pay It Forward (contacts, several friends, texts open with names).
2. Owner adds the App Store Connect API key secrets (`docs/PUBLISHING.md` section 2f); then push a
   `testflight-*` tag (or use "Run workflow" once merged), fix anything the first run reports, and
   test the TestFlight build on an iPhone before submitting.
3. Fix anything the device tests find, then merge pull request #5.
4. Confirm the iPhone Shortcut works after a clean reinstall.

## 8. Notes for cloud sessions

- Flutter is at `/opt/sdk/flutter/bin` (add it to `PATH`). The Android SDK was installed by hand at
  `/opt/android-sdk` and will not exist in a new container; reinstall the command-line tools from
  dl.google.com, then `platform-tools`, `platforms;android-36`, `build-tools;36.0.0`, and run
  `flutter config --android-sdk /opt/android-sdk`.
- The environment's allowed hosts include the website, dl.google.com and maven.google.com. Maven
  Central sometimes rate-limits (429s, and false 404s that Gradle then caches as missing); wait, then
  build with `./gradlew ... --refresh-dependencies`. On December 24 an init script outside the repo
  (`~/.gradle/init.d/central-mirror.gradle`) that rewrites repo.maven.apache.org to Google's mirror
  `https://maven-central.storage-download.googleapis.com/maven2/` fixed this; keep it out of the repo.
- Without `android/key.properties`, release builds fall back to the debug key. For Play, strip the
  signature (`zip -d app.aab META-INF/ANDROIDD.SF META-INF/ANDROIDD.RSA META-INF/MANIFEST.MF`) and let
  the owner sign it.
- Web builds (`flutter build web --release --no-web-resources-cdn`) plus Playwright are the only way
  to see screens in a cloud container; YouTube thumbnails don't load there.
- GitHub: the built-in GitHub MCP tools are retired for this organization; use `gh api` (REST only).
  Force-pushes are refused by the permission rules. For the reused `pay-it-forward` branch after a
  squash merge: `git checkout -B claude/gracious-bardeen-n4iawi origin/main`, commit,
  `git fetch origin claude/gracious-bardeen-n4iawi && git merge -s ours --no-edit FETCH_HEAD`, push.
- Commit and pull request attribution lines come from the session's system reminders; no model names
  in commits or pushed files.
