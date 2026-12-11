# Builds the site-text approval page: the live home page beside the new one,
# then sections 1-3 of docs/site-text-for-approval.md rendered as they are.
import html, os, re
from PIL import Image

REPO = 'H:/Sumant_Development/appcraftdigital-website'
SP = 'C:/Users/suman/AppData/Local/Temp/claude/s/508901686150/scratchpad'
OUT = f'{REPO}/docs/design/2026-12-11-site-text'
os.makedirs(f'{OUT}/img', exist_ok=True)
e = html.escape

def webp(src, name):
    Image.open(src).convert('RGB').save(f'{OUT}/img/{name}.webp', 'WEBP', quality=76)
    return f'img/{name}.webp'

pairs = [('Top of the page', 'live/home-desk-00', 'sf/home-desk-00'),
         ('Apps', 'live/home-desk-01', 'sf/home-desk-01'),
         ('App cards', 'live/home-desk-02', 'sf/home-desk-02'),
         ('Principles and policies', 'live/home-desk-03', 'sf/home-desk-04')]
shots = []
for i, (title, old, new) in enumerate(pairs):
    a = webp(f'{SP}/{old}.png', f'live-{i}'); b = webp(f'{SP}/{new}.png', f'new-{i}')
    shots.append(f'<section><h3>{e(title)}</h3><div class="pair"><figure><figcaption>Live today</figcaption><img src="{a}" alt="{e(title)}, the live site today" loading="lazy"></figure><figure class="new"><figcaption>New site</figcaption><img src="{b}" alt="{e(title)}, the new site" loading="lazy"></figure></div></section>')

md = open(f'{REPO}/docs/site-text-for-approval.md', encoding='utf-8').read()
body = md[md.index('## 1. New words'):md.index('## To approve')]

def inline(t):
    t = e(t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', t)

out, lines, i = [], body.split('\n'), 0
while i < len(lines):
    line = lines[i]
    if line.startswith('### '):
        out.append(f'<h4>{inline(line[4:])}</h4>'); i += 1
    elif line.startswith('## '):
        out.append(f'<h3>{inline(line[3:])}</h3>'); i += 1
    elif line.startswith('|'):
        rows = []
        while i < len(lines) and lines[i].startswith('|'):
            if not re.match(r'^\|[-| ]+\|$', lines[i]):
                rows.append([c.strip() for c in lines[i].strip('|').split('|')])
            i += 1
        head, *rest = rows
        out.append('<div class="scroll"><table><thead><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in head) + '</tr></thead><tbody>'
                   + ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rest) + '</tbody></table></div>')
    elif line.startswith('- '):
        items = []
        while i < len(lines) and (lines[i].startswith('- ') or lines[i].startswith('  ')):
            if lines[i].startswith('- '): items.append(lines[i][2:])
            else: items[-1] += ' ' + lines[i].strip()
            i += 1
        out.append('<ul>' + ''.join(f'<li>{inline(x)}</li>' for x in items) + '</ul>')
    elif line.strip():
        para = []
        while i < len(lines) and lines[i].strip() and not lines[i].startswith(('#', '|', '- ')):
            para.append(lines[i].strip()); i += 1
        out.append(f'<p>{inline(" ".join(para))}</p>')
    else:
        i += 1

page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AppCraft site: text for approval</title>
<meta name="claude:search" content="A review page listing every new or changed word on the redesigned AppCraft Digital website for approval, with the live home page shown beside the new one. Tables list new words, changed labels and the old lines no longer shown.">
<style>
/* VOICE: a plain copy deck for one decision: approve the site's new words.
   IDEA: a proof sheet: the live page beside the new, then the list of words.
   PICTURE: the real screenshots of both home pages, large.
   COLOUR and TYPE: the site's warm paper and ink, system type, tables set with care.
   LAYOUT: header, screenshot pairs, then sections 1-3; one column on phones. */
:root{{color-scheme:light dark;--bg:light-dark(#f4f1ea,#161513);--card:light-dark(#fffdf8,#1f1d1a);--ink:light-dark(#1b1915,#efe9de);--ink2:light-dark(#5e554a,#aaa398);--line:light-dark(rgba(27,25,21,.14),rgba(239,233,222,.14));--accent:light-dark(#9a1f55,#f08ab4)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:clip}}
header,section,.list{{max-width:1240px;margin:0 auto;padding:clamp(20px,3.5vw,40px) max(4vw,16px)}}
h1{{font-size:clamp(28px,4vw,40px);line-height:1.1;margin:0 0 12px;font-weight:650;text-wrap:balance}}
h2{{font-size:24px;margin:0 0 8px}} h3{{font-size:20px;margin:28px 0 10px}} h4{{font-size:17px;margin:20px 0 8px}}
p{{margin:0 0 10px;max-width:78ch;color:var(--ink2)}}
.pair{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
figure{{margin:0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px}}
figcaption{{font-size:14px;font-weight:600;margin:0 2px 8px;color:var(--ink2)}} figure.new figcaption{{color:var(--accent)}}
img{{display:block;width:100%;height:auto;border-radius:6px}}
.scroll{{overflow-x:auto}} table{{border-collapse:collapse;width:100%;background:var(--card);border:1px solid var(--line);border-radius:10px;font-size:15px}}
th,td{{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--line)}} th{{font-size:13px;color:var(--ink2);font-weight:600}}
li{{margin:6px 0;max-width:90ch}} code{{font-size:14px}}
.list{{border-top:1px solid var(--line)}}
@media(max-width:600px){{.pair{{grid-template-columns:minmax(0,1fr)}} table{{font-size:13px}}}}
</style>
</head>
<body>
<header>
  <h1>The new AppCraft Digital site: words for your approval</h1>
  <p>This is everything on the redesigned site that the live site doesn't say, plus labels that changed and old home-page lines that are gone. Everything not listed is word for word as on the live site. Sheetfox's words and the two privacy corrections were approved earlier today and are only noted here. The new site isn't live: approved words go live when you switch GitHub Pages and merge.</p>
  <p>The home page, live today beside the new one, so you can see where the words sit:</p>
</header>
{''.join(shots)}
<div class="list"><h2>The list</h2>{''.join(out)}
<h3>To approve</h3><p>The new words in section 1, the label changes in section 2 and the removals in section 3. Rows marked approved are already approved. Checked again today against the new build: every word on the home, app and 404 pages that the live site doesn't have is in this list or among today's approved Sheetfox words.</p></div>
</body>
</html>'''
open(f'{OUT}/index.html', 'w', encoding='utf-8', newline='\n').write(page)
print('ok', len(out), 'blocks;', sorted(os.listdir(f'{OUT}/img')))
