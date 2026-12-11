# Design pass with unslop: audit and proposed direction (2026-12-11)

The site being checked: the rebuilt appcraftdigital.co.in on branch
`redesign/vue-bits-c` (look C, Vue + Vite + Vue Bits), built and looked at in a
browser at 1440 px (desktop) and 390 px (phone): the home page, the AppLock
Ultra page (the other two app pages share its layout) and the 404 page.

Method: unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)),
CC BY 4.0. It lists the signs that make a page look machine-made, then fixes
them in nine passes (spacing, colour, icons, copy, type, layout, details,
visuals, motion) without changing what the site says or the order of its
sections.

Status: **waiting for the owner's answer**. Nothing in the site has changed yet.

**Owner's notes on the first mock (2026-12-11):** "I don't like the too much
rounded design and yes it mostly looks AI thing but there are things we can
keep like gradient and colorful text and Vue animation we had added". So the
gradient headline, the coloured words and every Vue Bits animation (gooey menu,
circling button light, grey-to-colour cards, screen fan, folders) STAY, and the
table below about removing them no longer applies. Second mock: much less
rounding (panels 16 px, cards 12, buttons and search 8, tags 6; app icons,
phone screenshots and the gooey menu keep their shapes), headings 800 to 700,
quiet badge and facts line, normal-case labels, fan moved up. The principle
cards keep their colours.

Mock, side by side (now version 2): https://claude.ai/artifact/B74HWk8nPrwqJA8tcoBPqP (files in
[`2026-12-11-unslop-mock/`](2026-12-11-unslop-mock/index.html): the proposed
styles in `mock.css` were laid over a copy of the built site and screenshotted
at 1440 px and 390 px; word changes and motion are not in it).

## Verdict: light, polish only

The site is mostly designed already: a warm paper-coloured page, each app in
its own real colour, real screenshots of the apps, one typeface (Bricolage
Grotesque, one of the families unslop itself suggests for a playful site).
So this is a polish pass: keep the palette, the typeface, the sections and
the pictures, and fix only what is listed below.

## Direction (what every change follows)

- **Product.** AppCraft Digital, an independent studio making three free
  Android apps (AppLock Ultra, Encrypted Gallery, Internet Velocity) for people
  who want what's on their phone to stay private.
- **Character.** Plain-spoken, private, a little playful.
- **World.** The phone in your hand: app screens, locks, folders of papers, on
  a warm paper page.
- **Moments** (the only places with rich colour and movement): the fan of
  real app screens in the home page's first screen, and the privacy-policy
  folders. The app cards and app pages carry their own app's colour.
- **Signature.** Each app's own colour appears only where that app is (its
  card, its page, its folder, a small dot by its name in the menu and footer),
  never on general buttons, headings or the menu.

## What the audit found

### Effects from Vue Bits (the one decision for the owner)

The owner picked Vue Bits for its animations. Unslop's view is that effects
belong on the things worth looking at (the apps), not on the menu, buttons and
headings. Measured facts on this site:

| Effect | Where | Unslop says | Cost measured |
|---|---|---|---|
| Moving colour gradient on the headline (GradientText) | home hero | gradient text, a shimmer on the headline: remove | animates forever |
| Orbiting light around the button (StarBorder) | "Suggest an app" | a glow: remove | animates forever |
| Floating pill with drops and a WebGL burst (GooeyNav) | the menu | the menu should be quiet | about 0.7 s of a slow phone's processor at every page load, part of why the new site scored 65-66 against the live site's 72 |
| Cards grey until the pointer comes near (ChromaGrid) | home app cards | hides the apps' colours; needs a line telling people to move the pointer | none |
| Fan of real app screens (BounceCards) | home hero | this is the page's best moment: keep | none |
| Folders that open to show the papers (Folder) | privacy policies | a real-world picture of what it is: keep | fixed on 2026-12-03 |

**Proposed:** keep the fan and the folders (they show the apps and the
policies), keep the app cards but in colour from the start (the hover light
stays, the hint line goes), and replace the moving headline, the orbiting
button light and the gooey menu with plain, solid versions. This also removes
three animations that run all the time and most of the slow-phone cost.

### Colour

- Headline in a moving gradient (home): solid dark text.
- Single words in another colour inside headings ("promise" violet, "phone"
  pink, "Ultra" in the app page's title): solid dark text.
- The four principle cards each in a different pastel with an icon in its own
  colour, though they aren't about one app each (the blue isn't any app's
  colour): one white surface for all four, icons in the text colour.
- Glow round the "Suggest an app" button: none.

### Type

- Headings at weight 800 with tight letter spacing everywhere, and six
  different weights in use (500 to 800): headings at 600, text at 400 and 500;
  tight spacing only on the large headings (up to -0.03em), none on small text.
- Labels in spaced capitals in five places (app page facts "PRICE",
  "REQUIRES"; "01 / FEATURES"; feature groups "LOCKING"; the detail table
  "HOW MANY"; footer "APPS"): ordinary sentence case, e.g. "Price", "Locking".

### Shapes and small parts

- Almost everything is a full pill (13 places: buttons, menu, search box,
  chips, badges): buttons and the search box get rounded corners instead
  (12 px), small tags 6-8 px. Cards keep their current rounding.
- A pill badge with a green dot above the home headline ("Three free Android
  apps") and on each app page ("On Google Play"): the same words as a quiet
  line of text, no pill, no dot (a dot suggests something live).
- Three fact chips under the home buttons (Android 8.0 and later, Free on
  Google Play, No account needed): one quiet line of text with the same words.
- The menu's floating shadow: none.
- "01 /", "02 /" numbers and the thick black rule over app-page sections:
  dropped; the section title is enough.
- Spacing values off the 4 px grid (6, 9, 10, 14, 18, 22, 26 and 50 px in
  places): moved to the nearest step.

### Layout

- On a desktop screen the fan of app screens only peeks in at the bottom of the
  first screen (just the phones' tops show): move it up so it's clearly part
  of the first screen.
- The header shows "Contact" twice on desktop (a menu link and the black
  button): keep the button, drop the menu link.

### Words (need the owner's approval, as all site text does)

- Headings that are one phrase lose their full stop ("Privacy policies, one
  per app", "Get in touch", "Built to stay on your phone"). The home headline
  keeps its stops, as it is three sentences.
- "Three apps. One promise." could be said of any company: a suggestion only,
  for the owner to decide, e.g. "Three apps, each for one job".
- The hint "Move the pointer over the cards to bring their colour back" goes
  with the grey cards.

### Not changed

- The AppCraft Digital logo (a purple-to-pink shield tile). Unslop counts
  gradient tiles as a sign, but this is the company's real logo, used
  elsewhere, so it stays unless the owner wants a new one.
- The sections, their order, the screenshots, the app colours, the typeface,
  the warm page colour, all content.

## After the design pass

Then the speed fix that was next before this pass (the browser rebuilding the
page instead of reusing the built one), a new speed measurement, and the end of
plan Task 10.
