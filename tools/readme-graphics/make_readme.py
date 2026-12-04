import re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from make_svgs import SECTIONS
from make_gifs import ALGOS

src = open('/mnt/user-data/uploads/attachment.txt', encoding='utf-8').read().split('\n')
A = 'docs/assets/readme-v3'
out = []

HERO = f'''<p align="center">
  <img src="{A}/hero.svg" width="100%" alt="HydroGrid 3.0 — Every SOS counts. Real-time disaster response and rescue coordination, created and built by Manu Bharadwaj.">
</p>

<h1 align="center">HydroGrid 3.0</h1>
<h3 align="center"><b>Real-Time Disaster Response and Rescue Coordination Platform</b></h3>
<p align="center"><i>Every SOS counts — from an offline citizen report to a human-confirmed rescue, a responder milestone and a shelter bed.</i></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/Manu577228/HydroGrid/main/docs/assets/manu-bharadwaj.png" width="120" alt="Portrait of HydroGrid creator Manu Bharadwaj">
</p>

<p align="center"><b>Created and built by <a href="https://github.com/Manu577228">Manu Bharadwaj</a></b><br><i>Solo developer · Built with Codex · HydroGrid 3.0</i></p>

<p align="center">
  <a href="https://hydrogrid-response.vercel.app/"><b>Live app</b></a> ·
  <a href="docs/demo.md"><b>Judge walkthrough</b></a> ·
  <a href="#algorithmic-engineering-and-decision-intelligence"><b>12 animated algorithms</b></a> ·
  <a href="docs/evidence/CODEX_EVIDENCE_PACK.md"><b>Codex Evidence Pack</b></a>
</p>

### HydroGrid in six languages

| Language | *Every SOS counts* | *What it is* | *What it is not* |
| --- | --- | --- | --- |
| **English** | Every SOS counts | Real-time disaster response and rescue coordination | A practice exercise — not a real emergency service |
| **ಕನ್ನಡ** | ಪ್ರತಿ SOS ಮುಖ್ಯ | ನೈಜ-ಸಮಯದ ವಿಪತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಮತ್ತು ರಕ್ಷಣಾ ಸಮನ್ವಯ | ಅಭ್ಯಾಸ ಮಾತ್ರ — ನಿಜವಾದ ತುರ್ತು ಸೇವೆಯಲ್ಲ |
| **हिन्दी** | हर SOS मायने रखता है | रीयल-टाइम आपदा प्रतिक्रिया और बचाव समन्वय | केवल अभ्यास — वास्तविक आपातकालीन सेवा नहीं |
| **తెలుగు** | ప్రతి SOS ముఖ్యమే | రియల్-టైమ్ విపత్తు ప్రతిస్పందన & రక్షణ సమన్వయం | కేవలం అభ్యాసం — నిజమైన అత్యవసర సేవ కాదు |
| **தமிழ்** | ஒவ்வொரு SOS-ம் முக்கியம் | நிகழ்நேர பேரிடர் மீட்பு ஒருங்கிணைப்பு | பயிற்சி மட்டுமே — உண்மையான அவசர சேவை அல்ல |
| **മലയാളം** | ഓരോ SOS-ഉം പ്രധാനം | തത്സമയ ദുരന്ത പ്രതികരണവും രക്ഷാ ഏകോപനവും | പരിശീലനം മാത്രം — യഥാർത്ഥ അടിയന്തര സേവനമല്ല |

> **In an emergency in India, call [112](https://112.gov.in/).** · ತುರ್ತು: 112 · आपातकाल: 112 · అత్యవసరం: 112 · அவசரம்: 112 · അടിയന്തരം: 112

<details>
<summary><b>Typography system used in this README's graphics</b></summary>

| Role | Typeface | Where you see it |
| --- | --- | --- |
| **Headings** | ***Isometra*** | Hero, all 22 section banners, every algorithm GIF title |
| **Body and translations** | *Playwrite NG Modern* | Sub-titles, GIF trace panels, English captions |
| **Notes** | *Indie Flower* | Note cards and handwritten annotations inside GIFs |
| **Signature** | *Mr De Haviland* | Hero, banners, GIF footers and the closing signature |
| **Symbols** | *Noto Sans Symbols* | Section icons, ① – ⑫ step markers |
| **Indian scripts** | *Noto Sans Kannada · Devanagari · Telugu · Tamil · Malayalam* | Six-language captions |

All fonts are embedded as subsets inside the SVGs (GitHub blocks external web fonts), and baked into the GIFs, so the typography renders identically everywhere. Fonts are from Google Fonts under the SIL Open Font License.
</details>
'''

# drop original header (lines 1-17) and insert new hero
i = 0
while i < len(src) and not src[i].startswith('## Technology stack'):
    i += 1
out.append(HERO)
body = src[i:]

sec_titles = [s[0] for s in SECTIONS]
algo_tr = {k + 1: a[5] for k, a in enumerate(ALGOS)}
slugs = [a[0] for a in ALGOS]
NOTE_AFTER = {'## Complete setup': 'note-setup', '### Visual guide to every algorithm': 'note-algos',
              '## Optional Kafka and Redis infrastructure': 'note-streaming', '## Limitations and responsible use': 'note-safety'}


def banner(n, title):
    return (f'<p align="center"><img src="{A}/sec-{n:02d}.svg" width="100%" '
            f'alt="Section {n} of {len(SECTIONS)} — {title}"></p>\n')


in_code = False
for line in body:
    if line.startswith('```'):
        in_code = not in_code
    if not in_code and line.startswith('## '):
        h = line[3:].strip()
        for n, t in enumerate(sec_titles, 1):
            if h.startswith(t):
                out.append(banner(n, t))
                break
    if not in_code:
        for s in slugs:
            line = line.replace(f'docs/assets/readme-gifs/{s}.gif', f'docs/assets/readme-gifs-mono/{s}.gif')
    if not in_code and line.startswith('[Explore my other engineering projects'):
        out.append(f'<p align="center"><img src="{A}/signature.svg" width="520" alt="Signature of Manu Bharadwaj"></p>\n')
        out.append('<p align="center"><i>Thank you · ಧನ್ಯವಾದಗಳು · धन्यवाद · ధన్యవాదాలు · நன்றி · നന്ദി</i></p>\n')
        line = f'<p align="center"><a href="https://github.com/Manu577228?tab=repositories"><b>Explore my other engineering projects and algorithm repositories</b></a></p>'
    out.append(line)
    m = re.match(r'#### (\d+)\. ', line)
    if m and not in_code and int(m.group(1)) in algo_tr:
        out.append('')
        out.append('> *' + ' · '.join(algo_tr[int(m.group(1))]) + '*')
    for k, v in NOTE_AFTER.items():
        if line.startswith(k) and not in_code:
            out.append('')
            out.append(f'<p align="center"><img src="{A}/{v}.svg" width="100%" alt="Note"></p>')

txt = '\n'.join(out)
txt = txt.replace('<p align="center"><img src="' + A + '/note-setup.svg" width="100%" alt="Note"></p>',
                  '<p align="center"><img src="' + A + '/note-setup.svg" width="100%" alt="Note: Docker is the easiest path; the hosted demo needs no installation."></p>')
os.makedirs('/home/claude/readme-pack', exist_ok=True)
open('/home/claude/readme-pack/README.md', 'w', encoding='utf-8').write(txt)
print(len(txt.split('\n')), txt.count('readme-v3/sec-'), txt.count('readme-gifs-mono/'), txt.count('note-'))
