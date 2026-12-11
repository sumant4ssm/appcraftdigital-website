# Builds the Sheetfox approval page: screenshots (now vs with Sheetfox) and every
# new word, read from the site's own data so the page shows exactly what ships.
import html, json, os, re, shutil, sys
from PIL import Image

REPO = 'H:/Sumant_Development/appcraftdigital-website'
SP = 'C:/Users/suman/AppData/Local/Temp/claude/s/508901686150/scratchpad'
OUT = f'{REPO}/docs/design/2026-12-11-sheetfox-mock'
os.makedirs(f'{OUT}/img', exist_ok=True)

def webp(src, name):
    Image.open(src).convert('RGB').save(f'{OUT}/img/{name}.webp', 'WEBP', quality=78)
    return f'img/{name}.webp'

pairs = [
    ('Home page, first screen', 'built/home-desk-00', 'sf/home-desk-00', 'Four free Android apps; the headline gains "Scan your documents."; the fan now includes Sheetfox\'s Documents screen.'),
    ('Apps intro', 'built/home-desk-01', 'sf/home-desk-01', '"Four apps. One promise." and the intro names scanning documents.'),
    ('App cards', 'built/home-desk-02', 'sf/home-desk-02', 'Four cards sit two by two; Sheetfox\'s card in the navy of its icon (an orange readable as text would sit right next to Internet Velocity\'s).'),
    ('Privacy folders', 'built/home-desk-03', 'sf/home-desk-04', 'Four folders two by two; Sheetfox\'s holds only its privacy policy (it has no Terms or Support pages).'),
    ('404 page', 'built/404-desk-00', 'sf/404-desk-00', 'The app links sit two by two.'),
]
singles = [
    ('Sheetfox page: top', 'sf/sheetfox-desk-00'),
    ('Sheetfox page: features', 'sf/sheetfox-desk-01'),
    ('Sheetfox page: privacy', 'sf/sheetfox-desk-04'),
    ('Sheetfox page on a phone', 'sf/sheetfox-phone-00'),
    ('Home page on a phone', 'sf/home-phone-00'),
]
e = html.escape
rows = []
for title, now, new, note in pairs:
    a = webp(f'{SP}/{now}.png', 'now-' + now.split('/')[1]); b = webp(f'{SP}/{new}.png', 'new-' + new.split('/')[1])
    rows.append(f'<section><h2>{e(title)}</h2><div class="pair"><figure><figcaption>Now</figcaption><img src="{a}" alt="{e(title)}, now" loading="lazy"></figure><figure class="new"><figcaption>With Sheetfox</figcaption><img src="{b}" alt="{e(title)}, with Sheetfox" loading="lazy"></figure></div><p class="note">{e(note)}</p></section>')
for title, new in singles:
    b = webp(f'{SP}/{new}.png', 'new-' + new.split('/')[1])
    phone = 'phone' in new
    rows.append(f'<section><h2>{e(title)}</h2><div class="pair{" phone" if phone else " one"}"><figure class="new"><figcaption>New</figcaption><img src="{b}" alt="{e(title)}" loading="lazy"></figure></div></section>')

c = json.load(open(f'{REPO}/src/content/sheetfox.json', encoding='utf-8'))
apps_ts = open(f'{REPO}/src/data/apps.ts', encoding='utf-8').read()
sf_entry = apps_ts[apps_ts.index("id: 'sheetfox'"):]
def ts(field):
    m = re.search(field + r":\s*\n?\s*'((?:[^'\\]|\\.)*)'", sf_entry)
    return m.group(1).replace("\\'", "'") if m else '?'
chips = re.search(r"chips: \[(.*?)\]", sf_entry).group(1)
alts = re.findall(r'alt: "((?:[^"\\]|\\.)*)"|alt: \'((?:[^\'\\]|\\.)*)\'', sf_entry)
alts = [a or b for a, b in alts]
strip = lambda s: re.sub(r'<[^>]+>', ' ', s)

def li(items): return '<ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'
meta = {m.get('property') or m.get('name'): m['content'] for m in c['head']['meta']}
words = []
words.append('<h3>Home page</h3>' + li([
    'Headline, new fourth line: <q>Scan your documents.</q>',
    'Apps intro: <q>Locking apps, encrypting photos and files, watching your internet speed and data, and scanning documents. All four are free on Google Play, with optional upgrades.</q>',
    'Principle 1: <q>PINs, photos, files, <b>scanned documents</b>, notes, intruder photos and usage history are stored on the device, and the sensitive ones are encrypted. None of it is uploaded to us.</q>',
    'Principle 3 (it said every app is "supported by ads", not true for Sheetfox): <q>Every app is free on Google Play. Paid plans add extra features, and remove the ads in the apps that show them; each app page marks exactly what\'s included.</q>',
    'Search description: <q>AppCraft Digital makes AppLock Ultra, Encrypted Gallery, Internet Velocity and Sheetfox: focused Android apps to lock apps, encrypt photos and files, watch your internet speed and data usage, and scan documents.</q>',
    'Share text: <q>Lock your apps, encrypt your photos, watch your data and scan your documents with AppLock Ultra, Encrypted Gallery, Internet Velocity and Sheetfox.</q>',
    'Counts change by themselves: "Four free Android apps", "Four apps. One promise.", "All four".',
]))
words.append('<h3>Sheetfox card and links</h3>' + li([
    f'Line under the name: <q>{e(ts("kind"))}</q>',
    f'Card text: <q>{e(ts("summary"))}</q>',
    f'Card tags: {e(chips)}',
    f'Line in "More from AppCraft Digital" and on the 404 page: <q>{e(ts("related"))}</q>',
    *[f'Screenshot description (for screen readers): <q>{e(a)}</q>' for a in alts],
]))
words.append('<h3>Sheetfox page: search and sharing</h3>' + li([
    f'Title: <q>{e(c["head"]["title"])}</q>',
    f'Search description: <q>{e(c["head"]["description"])}</q>',
    f'Share title and text: <q>{e(meta["og:title"])}</q> / <q>{e(meta["og:description"])}</q> (the approved Play short description)',
    f'Share picture: Sheetfox\'s approved feature graphic; its description: <q>{e(meta["og:image:alt"])}</q>',
]))
h = c['hero']
words.append('<h3>Sheetfox page: top</h3>' + li([
    f'Above the name: <q>{e(h["status"])}</q>; name: Sheet<b>fox</b>',
    f'Text: <q>{e(h["tagline"])}</q>',
    *[f'{e(f["term"])}: <q>{e(f["value"])}</q>' for f in h['facts']],
]))
groups = {g['id']: g['name'] for g in c['features']['groups']}
feat = [f'Heading: <q>{e(c["features"]["heading"])}</q>', f'Intro: <q>{e(strip(c["features"]["introHtml"]))}</q>']
for g in c['features']['groups']:
    items = [i for i in c['features']['items'] if i['group'] == g['id']]
    sub = ''.join(f'<li><b>{e(i["name"])}</b>{" (" + ", ".join(i["tags"]) + ")" if i["tags"] else ""}: <q>{e(i["summary"])}</q> Details: <q>{e(re.sub(r"\s+", " ", strip(re.sub(r"</dt>", ": ", re.sub(r"</dd>", ". ", i["detailsHtml"])))).strip())}</q></li>' for i in items)
    feat.append(f'Group <b>{e(g["name"])}</b><ul>{sub}</ul>')
words.append('<h3>Sheetfox page: features</h3>' + li(feat))
p = c['privacy']
words.append('<h3>Sheetfox page: privacy</h3>' + li([f'Heading: <q>{e(p["heading"])}</q>', f'Intro: <q>{e(strip(p["introHtml"]))}</q>', *[f'<b>{e(r["term"])}</b>: <q>{e(strip(r["html"]))}</q>' for r in p['rows']]]))
words.append('<h3>Sheetfox page: questions</h3>' + li([f'<b>{e(q["q"])}</b> <q>{e(strip(q["aHtml"]).strip())}</q>' for q in c['faq']['items']]))

fixes = '''
<h3>Encrypted Gallery's page (its policy changed on 8 December with 0.2.4)</h3>
<ul>
<li><b>Data collected</b>, now: <q>We run no analytics or crash reporting of our own. In the free version, Google's ads SDK collects ...</q><br>Proposed: <q>Google Analytics for Firebase and Firebase Crashlytics show us which features are used and help us fix crashes. They record what happens in the app as fixed labels, never your files, file names, PIN or recovery code, and aren't linked to your name or Google account. In the free version, Google's ads SDK collects device and advertising IDs, app interactions, diagnostics and approximate location, for ads, analytics and fraud prevention. Firebase Remote Config, used to tell the app when an update is required, uses an installation ID.</q></li>
<li><b>Security checks</b> (new row): <q>Each time the vault opens, the app looks for signs that the phone is rooted, that a tool is changing how apps run, or that the app has been changed. Every few weeks and after updates it also asks Google Play to confirm that the app and the phone are genuine (Google Play Integrity); our checking service reads Google's answer and keeps only a short log of the result, without your name or account.</q></li>
<li><b>Permissions</b>, now ends: <q>Internet is used only for ads, purchases and the update check.</q><br>Proposed end: <q>Internet is used for ads, purchases, the update check, the Google Play Integrity check, usage statistics and crash reports, and showing our other apps.</q></li>
</ul>
<h3>AppLock Ultra's page</h3>
<ul>
<li><b>Ads</b>, now: <q>... Ad networks may use your approximate location. Premium removes all ads.</q><br>Proposed: <q>... Ad networks may use your approximate location, and if you allow location for Wi-Fi profiles, partner networks such as InMobi may receive your precise location. Premium removes all ads.</q></li>
</ul>
<p>Internet Velocity's page matches its policy (June 17).</p>'''

page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sheetfox on the AppCraft site: mock and words</title>
<meta name="claude:search" content="A review page for adding the Sheetfox document scanner app to the AppCraft Digital website. It shows screenshots of the site now and with Sheetfox side by side, then lists every new word for approval, and proposed corrections to two other apps' privacy sections.">
<style>
/* VOICE: a calm review sheet for one decision: approve the pictures and the words.
   IDEA: a proof sheet, now on the left and with Sheetfox on the right, then the copy deck.
   PICTURE: the real screenshots, large, at their own proportions.
   COLOUR and TYPE: the site's warm paper and ink, system type, Sheetfox's navy for "With Sheetfox".
   LAYOUT: header, screenshot rows, then the word list; one column on phones. */
:root{{color-scheme:light dark;--bg:light-dark(#f4f1ea,#161513);--card:light-dark(#fffdf8,#1f1d1a);--ink:light-dark(#1b1915,#efe9de);--ink2:light-dark(#5e554a,#aaa398);--line:light-dark(rgba(27,25,21,.12),rgba(239,233,222,.12));--accent:light-dark(#24345c,#a9bce6)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:clip}}
header,section,.words{{max-width:1240px;margin:0 auto;padding:clamp(24px,4vw,44px) max(4vw,16px)}}
h1{{font-size:clamp(28px,4vw,40px);line-height:1.1;margin:0 0 12px;font-weight:650;text-wrap:balance}}
h2{{font-size:22px;margin:0 0 16px;font-weight:650}} h3{{font-size:19px;margin:28px 0 8px}}
p{{margin:0 0 10px;max-width:75ch;color:var(--ink2)}}
.pair{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
.pair.one{{grid-template-columns:minmax(0,1fr);max-width:820px}}
.pair.phone{{grid-template-columns:minmax(0,300px)}}
figure{{margin:0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px}}
figcaption{{font-size:14px;font-weight:600;margin:0 2px 8px;color:var(--ink2)}} figure.new figcaption{{color:var(--accent)}}
img{{display:block;width:100%;height:auto;border-radius:6px}}
.note{{margin-top:12px}} section+section{{border-top:1px solid var(--line)}}
.words{{border-top:1px solid var(--line)}} .words li{{margin:6px 0;max-width:95ch}} q{{quotes:"\\201C" "\\201D"}}
@media(max-width:600px){{.pair{{grid-template-columns:minmax(0,1fr)}}}}
</style>
</head>
<body>
<header>
  <h1>Sheetfox on the AppCraft Digital website</h1>
  <p>Screenshots of the new site as it is now (three apps) and with Sheetfox as the fourth app, then every new word for your approval. The words come from Sheetfox's approved Play listing and its published privacy policy; the screens are its real screens. This is on its own branch (<code>feat/sheetfox</code>); nothing is live.</p>
</header>
{''.join(rows)}
<div class="words"><h2>Every new word, for approval</h2>{''.join(words)}</div>
<div class="words"><h2>Proposed corrections to two other apps' privacy sections</h2><p>Checked against their published privacy policies on 11 December. Not changed yet.</p>{fixes}</div>
</body>
</html>'''
open(f'{OUT}/index.html', 'w', encoding='utf-8', newline='\n').write(page)
print('ok', len(page), 'chars;', len(os.listdir(f'{OUT}/img')), 'images')
