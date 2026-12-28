I'm Steven Shearrill, owner of the nonprofit Active Duty Veteran and Hometown Hero Home-Owners Club, Inc. (website https://www.veteransresourcenetwork.org). You're picking up work on my "Hometown Hero" mobile app (iPhone and Android).

Start by reading these two files in the GitHub repository chitown034/Repo, branch claude/gracious-bardeen-n4iawi:
- docs/HANDOFF.md: what exists, my rules, what's done and what's still open
- docs/PUBLISHING.md: step-by-step App Store and Google Play instructions

Where things stand:
- The app is a Flutter app (version 2.0.0, build 25), updated from my website as of December 27, 2026, with a luxury navy, ivory and gold design. The code is pushed on that branch; pull request #5 is open and not merged.
- Google Play: an unsigned bundle for build 25 was made. I still need to sign it with my upload key and upload it in Play Console.
- Apple App Store: build 25 has NOT been built or uploaded yet. It needs Xcode on my Mac (or the GitHub Actions workflow .github/workflows/ios-testflight.yml, which needs three App Store Connect secrets I haven't added yet).
- Nothing has been tested on a real phone yet.

My rules (always follow them):
- No street address anywhere in the app or store listings.
- "Temecula" only as a place name, never as where my organization is located.
- The referral feature is called "Pay It Forward". Its texts use the friend's first name, have no em dashes, and include me at 619-368-7141.
- Design should look like it was made by an Apple developer, on both iPhone and Android.
- Real Estate Careers links to https://stevenshearrill.lpt.com/.
- Never ask me to paste passwords, keystores or API keys into the chat.

What I want now: [WRITE YOUR REQUEST HERE, for example "build version 2.0.0 build 25 and upload it to the App Store with Xcode on this Mac, team FSUTAP9MFF" or "update the app from my website again"].

Explain things to me in plain steps, one command at a time.
