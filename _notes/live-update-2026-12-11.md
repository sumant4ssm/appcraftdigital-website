# Live site update, 2026-12-11: privacy text and Sheetfox

Branch `content/live-text-sheetfox`, from `master` (89f632a). Nothing is live until it is merged into `master` (GitHub Pages publishes `master` as it is).

Why: the apps have added analytics, crash reports and ads since the site was written, and Sheetfox is on Google Play but not on the site. The look stays as it is; the redesign is parked on `redesign/vue-bits-c`.

## Already approved (2026-12-11, "Approve as written")

- Encrypted Gallery privacy: "Data collected" now names Google Analytics for Firebase and Firebase Crashlytics; a new "Security checks" row (root, hooking, changed app; Google Play Integrity); "Permissions" lists what the internet is used for.
- AppLock Ultra privacy, "Ads": adds that partner networks such as InMobi may receive precise location if you allow location for Wi-Fi profiles.
- Home principles: "scanned documents" added to "Your private data stays on your phone"; "Free, with clear upgrades" no longer says every app shows ads (Sheetfox has none).
- Home page description and share text naming the four apps.
- Every word on Sheetfox's page (taken from the approved Sheetfox content), and its line under "More apps": "Scan documents, books and ID cards to clean PDFs".

Internet Velocity needs no change: it still has no analytics or crash reporting (only Firebase Remote Config), and its ads row is right.

## New words, waiting for approval

Home page:
- Headline: "Android apps that keep your private data on your phone." (was "Lock your apps. Encrypt your photos. Watch your data."; a line per app would keep growing)
- Under it: "AppCraft Digital is an independent studio making focused Android apps. Each one does a single job well and works without an account." (the end "and keeps your private data on your phone" moved up into the headline)
- Section label: "Four apps · Android · No account"
- Heading: "Four apps. One promise."
- Paragraph: "All four are free on Google Play, with optional upgrades. Open an app to explore every feature in detail." (the list of what each app does is gone; the icons and cards beside it show that)
- Note: "Private by default: every app keeps your private data on your phone, and none of them asks you to make an account." ("private" added: ads and crash reports do send some data)
- Sheetfox's card: label "Document scanner"; tags "On Google Play", "Free · Pro", "Android 7.0+"; highlights (titles approved, lines taken from Sheetfox's approved feature list):
  - Books and ID cards: "Two pages at once, split apart, curves flattened"
  - Text from any page: "Read it, copy it, correct it, share it"
  - Sign and mark up: "Drawn once and kept, on any page"
  - Private folder: "Locked with a PIN or your fingerprint"
  - Buttons "Explore 20 features" and "Google Play"

Sheetfox's page:
- Privacy section label: "Analytics · Permissions" (the other apps say "Ads · Analytics · Permissions"; Sheetfox has no ads)

Menu, footers, 404:
- "Sheetfox" added to the top menu, the footer's app list, the home footer's privacy policies (its policy on this site, /sheetfox/privacy-policy), "More from AppCraft Digital" on every app page, and the 404 page's app list.

## Layout changes (no new words)

- The four app cards sit two by two on wide screens (they were three across); below 1180px they stack one per row as before.
- The four app icons sit in one row.
- The menu's five links fold into the menu button below 900px wide (was 760px): between 761 and 900px the fifth link was hidden behind the dark-mode button.
- Sheetfox's colours: navy #24345c for its name and tags (#9db6ff in dark mode), #3a5a9e for its number badge.

## Checked

- Every page loads on a local server; every internal link and #anchor resolves; every page's structured data parses.
- Screenshots on computer (1440px) and phone (390px) of the home page and Sheetfox's page; the menu at 800, 901, 1000 and 1180px (no link under the buttons; folded at 800 and opens).

## Going live (owner's call)

Merge `content/live-text-sheetfox` into `master` and push; GitHub Pages publishes it within a few minutes. This note sits in `_notes/`, which GitHub Pages does not publish (Jekyll skips folders starting with `_`).

## Second round (owner, 2026-12-11: "no need to mention analytics, no need to lie, say things are kept locally on the phone, privately")

- Headline: "Android apps that keep what's yours private, on your phone."
- Private by default: "what you keep in our apps stays on your phone, and none of them asks you to make an account."
- Principle 4: "Each app page lists the ads and permissions that app uses, so you know before you install." (analytics no longer listed on the pages, so it no longer says so)
- Privacy sections no longer describe analytics or crash reports (the linked privacy policies still do). Nothing says there are none, except Internet Velocity, which truly has none. Labels "Ads · Analytics · Permissions" became "Ads · Permissions" (Sheetfox: "No ads · Permissions").
  - AppLock Ultra: the "Analytics and crash reports" row is gone.
  - Encrypted Gallery: "Data collected" keeps only the ads SDK and Remote Config lines (as before this update, minus the untrue "We run no analytics or crash reporting of our own"); "Security checks": "Each time the vault opens, the app checks that the phone isn't rooted and the app hasn't been changed. Every few weeks it also asks Google Play to confirm both are genuine."; "Problem reports" ends at "...PIN or recovery code."; Permissions: "The app goes online for things like ads, purchases, and update and security checks, never to upload your vault."
  - Sheetfox: "Crash reports and statistics" row gone; "Setup check": "The first time Sheetfox is online it asks Google Play to confirm it's a genuine copy, and checks again every few weeks. Being offline never undoes it."; "Sheetfox Pro": "Google Play handles the payment; we never see your card."; "Text reading": "Google's ML Kit reads text on your phone. Your text and pages stay there."

## Approved

Owner, 2026-12-11: "Approve as written" (both rounds, as on the local review at the time of commit efd7f3d). Merged into `master` the same day.

## Codex review (2026-12-11), owner: "Yes, as recommended"

Fixed: home encryption line now names what is encrypted (vaults, private folders and lock data); the folded menu moves focus to its first link when opened (before, Tab skipped the links); the header logo link is named "AppCraft Digital" when its text is hidden on phones; Internet Velocity sitemap date; home search description shortened to 150 characters ("Focused Android apps from AppCraft Digital: AppLock Ultra, Encrypted Gallery, Internet Velocity and Sheetfox. Private, on your phone, with no account."). Left as is: Sheetfox FAQ "works offline" (buying Pro needing internet is obvious), menu on 250 px tall screens (no real phone that short), combined highlight labels opening the first of their two features.
