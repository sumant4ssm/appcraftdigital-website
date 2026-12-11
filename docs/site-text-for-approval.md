# Site text for the owner's approval

Every word on the new site that the old site doesn't have, page by page, plus
the labels that changed and the old home-page lines that are gone. Everything
not listed here is word for word as on the old site (the app pages' features,
privacy notes and questions, the 404 page, the footer's lines); the tests and
`npm run check` prove that.

Found by comparing each built page's text (and its alt text and screen-reader
labels) with the old site's commit `93195bc` (since 2026-12-11 `89f632a`, which only updates the Sheetfox policy), then checked by hand.

## 1. New words

### Home page

| Place | Text | From |
|---|---|---|
| Small label above the headline | Four free Android apps | Board C. The number counts the apps list ("Four" since Sheetfox). |
| App cards, the line under each name | App locker · Free · Premium | Board C's card layout |
| | Photo and file vault · Free · Pro | |
| | Speed meter and data usage · Free | |
| | Document scanner · Free · Pro | Approved with Sheetfox, 2026-12-11 |
| Under the app cards (only with a mouse; hidden on phones) | Move the pointer over the cards to bring their colour back. | New: the cards show in grey until the pointer is over them |
| Privacy policies section, heading | Privacy policies, one per app. | Board C |
| Privacy policy folders, names read by screen readers | AppLock Ultra folder · Encrypted Gallery folder · Internet Velocity folder · Sheetfox folder | New |
| Each folder's policy link, read by screen readers | AppLock Ultra privacy policy · Encrypted Gallery privacy policy · Internet Velocity privacy policy · Sheetfox privacy policy | New |

### Screenshots (home page fan and each app page)

Descriptions of the phone screenshots, read by screen readers and shown if an
image fails to load:

| Screenshot | Text |
|---|---|
| AppLock Ultra, home | AppLock Ultra home screen with 10 locked apps |
| AppLock Ultra, lock | AppLock Ultra's lock screen over a locked Calendar app |
| Encrypted Gallery, gallery | Encrypted Gallery showing a private photo and video grid |
| Encrypted Gallery, vault home | Encrypted Gallery's vault home: 7 photos, 2 videos, 1 audio file, 6 files and 1 note |
| Internet Velocity, home | Internet Velocity showing a live download speed of 4.2 MB/s |
| Internet Velocity, Apps screen (its page only) | Internet Velocity's Apps screen: 1.9 GB used by apps in the last 24 hours |
| Sheetfox, Documents (approved 2026-12-11) | Sheetfox's Documents screen: recent scans and the ID card, Book, Text, QR and Import tools |
| Sheetfox, scanned page (approved 2026-12-11) | A scanned electricity bill in Sheetfox, with its colour filters |

### Every page

| Place | Old | New |
|---|---|---|
| The menu's name for screen readers | Primary | Main |

The feature filters on the app pages show counts ("Locking 6"). They are the
same numbers the old site's script added after the page loaded; now they are
in the page itself.

## 2. Changed labels and layout

| Place | Old | New |
|---|---|---|
| Menu (every page) | Home · AppLock Ultra · Encrypted Gallery · Internet Velocity · Contact, and a dark-mode switch | Home · Apps · Principles · Contact (board C); no dark-mode switch (spec) |
| Black "Contact" button next to the menu | Always shown | Hidden on screens narrower than 820 px; the menu keeps its own Contact link |
| Phones | "Menu" button | "Menu" button, opening the same four links as a dropdown under the header (it works before the page's script has loaded) |
| Home page footer | Columns: Apps · Privacy policies · Contact (Email) | Apps · Privacy policies; the email address stays in the first column |
| App page footer | Columns: Apps · this app's documents · Contact | Apps · Privacy policies · this app's documents; the email address in the first column |

## 3. Old home-page lines no longer shown

Board C's home page replaced these:

- Section labels: "01 / Our apps", "02 / The lineup", "03 / Principles",
  "04 / Contact", and the "On this page" links "Our apps" and "Lineup" (part
  of the side ruler, which the spec drops).
- Top of the page: "Three apps · Android · No account"; the paragraph
  "Locking apps, encrypting photos and files, and watching your internet speed
  and data. All three are free on Google Play, with optional upgrades. Open an
  app to explore every feature in detail."; the button "Browse the lineup";
  "Private by default: every app keeps your data on your phone, and none of
  them asks you to make an account."
- App cards: "Pick an app to explore", "On Google Play", "Android 8.0+",
  "Highlights", and the one-line descriptions under each highlight (the
  highlight names stay as the cards' chips):
  - AppLock Ultra: "Message previews from locked apps stay private", "Lock
    more at work or at night, relax at home", "Photograph whoever keeps
    guessing your PIN", "Look like a calculator, clock or weather app";
  - Encrypted Gallery: "Every file is encrypted before it's stored", "A second
    PIN opens a harmless fake vault", "An encrypted notebook with
    checklists", "Save a still-encrypted copy where you choose";
  - Internet Velocity: "A live readout at the top of your screen", "Find
    what used the most in 24 hours", "Day-by-day data use, kept on your
    phone", "Cut chosen apps off, no root needed".
- Principles: "Shared by every app" and "Four things that hold for every
  AppCraft Digital app." (the four principles themselves stay).
- Contact: "Questions · Bugs · Business" and "Write to the developer" (the
  email address, "Have an idea for the next one?" and "Suggest an app" stay).

The 404 page loses no words. The app pages lose only their numbered section
labels (design pass of 2026-12-11, as in the approved mock version 2): "01 /
Features" with "25 features" (37 and 15 on the other two apps), "02 / Privacy"
with "Ads · Analytics · Permissions", "03 / Questions" with "Answers before
you install", and "04 / More apps" with "From AppCraft Digital". The section
headings under them stay, and the feature count stays in the "All 25" filter.

The same design pass also changed how two home-page lines look, not their
words: "Three free Android apps" and the three facts under the buttons are
now plain lines of text instead of pill badges.

## To approve

The new words in section 1, the label changes in section 2, and the removals
in section 3 (rows marked approved are already approved). Approved wording
goes live with the merge (README.md, "Going live").

Checked again on 2026-12-11 against today's build: every word on the home,
app and 404 pages that the old site doesn't have is either in sections 1-3 or
in the approved list below.

## Approved 2026-12-11 (owner: "Approve as written")

Sheetfox as the fourth app and two privacy corrections, every word as shown on
https://claude.ai/artifact/7qqqmdNg8hXYdZzwxEKj6f (the page is in
`docs/design/2026-12-11-sheetfox-mock/`, made from the site's own data):

- Sheetfox's page (`src/content/sheetfox.json`), card, links and screenshot
  descriptions (`src/data/apps.ts`), from its approved Play listing and its
  published privacy policy.
- The home page: the headline's fourth line "Scan your documents.", the apps
  intro, principles 1 and 3, and the home description and share text
  (`src/data/home.ts`, `src/content/home-head.json`).
- Encrypted Gallery's privacy section: "Data collected" rewritten (Google
  Analytics for Firebase and Firebase Crashlytics), a new "Security checks"
  row (Google Play Integrity), and the end of "Permissions".
- AppLock Ultra's "Ads" row: precise location for partner networks when
  location is allowed for Wi-Fi profiles.

The rest of this list (sections 1-3) still waits for approval.
