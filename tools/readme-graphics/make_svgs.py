"""Animated SVG banners with embedded font subsets (GitHub-safe: no external fonts)."""
import base64, io, os, html
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import ImageFont, Image, ImageDraw

FD = os.path.join(os.path.dirname(__file__), '..', 'fonts')
OUT = os.path.join(os.path.dirname(__file__), '..', 'readme-pack', 'docs', 'assets', 'readme-v3')
os.makedirs(OUT, exist_ok=True)
FAM = {'iso': 'Isometra', 'pw': 'PlaywriteNG', 'if': 'IndieFlower', 'mdh': 'MrDeHaviland', 'sym': 'NotoSymbols',
       'kn': 'NotoKannada', 'hi': 'NotoDevanagari', 'te': 'NotoTelugu', 'ta': 'NotoTamil', 'ml': 'NotoMalayalam'}
_d = ImageDraw.Draw(Image.new('L', (10, 10)))
_static = {}


def static_font(key):
    if key not in _static:
        f = TTFont(os.path.join(FD, FAM[key] + '.ttf'))
        if 'fvar' in f:
            axes = {a.axisTag: (500 if a.axisTag == 'wght' else 100) for a in f['fvar'].axes}
            axes = {k: max(a.minValue, min(a.maxValue, v)) for (k, v), a in zip(axes.items(), f['fvar'].axes)}
            f = instancer.instantiateVariableFont(f, axes)
        buf = io.BytesIO(); f.save(buf); _static[key] = buf.getvalue()
    return _static[key]


def face(key, chars):
    f = TTFont(io.BytesIO(static_font(key)))
    opt = subset.Options(); opt.layout_features = ['*']; opt.name_IDs = ['*']; opt.notdef_outline = True
    s = subset.Subsetter(opt); s.populate(text=chars + ' '); s.subset(f)
    buf = io.BytesIO(); f.save(buf)
    b = base64.b64encode(buf.getvalue()).decode()
    return f"@font-face{{font-family:'{key}x';src:url(data:font/ttf;base64,{b}) format('truetype');}}"


def measure(key, size, s):
    f = ImageFont.truetype(os.path.join(FD, FAM[key] + '.ttf'), size)
    return _d.textlength(s, font=f)


def fit(key, size, s, maxw):
    while size > 10 and measure(key, size, s) > maxw:
        size -= 1
    return size


class SVG:
    def __init__(self, w, h, title):
        self.w, self.h, self.title, self.parts, self.used, self.css = w, h, title, [], {}, []

    def t(self, key, s, x, y, size, fill='#fff', anchor='start', cls='', extra=''):
        self.used[key] = self.used.get(key, '') + s
        self.parts.append(f'<text x="{x}" y="{y}" font-family="{key}x" font-size="{size}" fill="{fill}" '
                          f'text-anchor="{anchor}" class="{cls}" {extra}>{html.escape(s)}</text>')

    def raw(self, s):
        self.parts.append(s)

    def save(self, name):
        faces = ''.join(face(k, v) for k, v in self.used.items())
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}" '
               f'role="img" aria-label="{html.escape(self.title)}"><title>{html.escape(self.title)}</title>'
               f'<style>{faces}{"".join(self.css)}</style>{"".join(self.parts)}</svg>')
        open(os.path.join(OUT, name), 'w', encoding='utf-8').write(svg)
        return len(svg)


LK = ['kn', 'hi', 'te', 'ta', 'ml']
LN = ['ಕನ್ನಡ', 'हिन्दी', 'తెలుగు', 'தமிழ்', 'മലയാളം']
BASE_CSS = """
.fade{opacity:0;animation:fi .9s ease forwards}
@keyframes fi{to{opacity:1}}
.rise{opacity:0;transform:translateY(14px);animation:ri 1s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes ri{to{opacity:1;transform:none}}
.draw{stroke-dasharray:1600;stroke-dashoffset:1600;animation:dr 2.2s ease forwards}
@keyframes dr{to{stroke-dashoffset:0}}
.pulse{animation:pu 2.4s ease-in-out infinite;transform-origin:center;transform-box:fill-box}
@keyframes pu{0%,100%{opacity:.35}50%{opacity:1}}
"""


# ------------------------------------------------------------------ section banners
SECTIONS = [
 ('Technology stack — what powers HydroGrid 3.0', '⚙', 'React · Java 21 · Spring Boot · PostGIS · Kafka · Redis',
  ['ತಂತ್ರಜ್ಞಾನ ಸ್ಟ್ಯಾಕ್', 'तकनीकी स्टैक', 'సాంకేతిక స్టాక్', 'தொழில்நுட்ப அடுக்கு', 'സാങ്കേതിക സ്റ്റാക്ക്']),
 ('Complete setup — from zero to a working application', '⚒', 'Hosted demo · Docker · native development',
  ['ಸಂಪೂರ್ಣ ಸ್ಥಾಪನೆ', 'पूर्ण सेटअप', 'పూర్తి సెటప్', 'முழுமையான அமைப்பு', 'സമ്പൂർണ്ണ സജ്ജീകരണം']),
 ('Start here — project at a glance', '⚑', 'What, why and how in one screen',
  ['ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭಿಸಿ', 'यहाँ से शुरू करें', 'ఇక్కడ ప్రారంభించండి', 'இங்கே தொடங்குங்கள்', 'ഇവിടെ തുടങ്ങുക']),
 ('Product Demo & Video Showcase', '⛳', 'Full walkthrough and presentation',
  ['ಉತ್ಪನ್ನ ಡೆಮೊ ಮತ್ತು ವೀಡಿಯೊ', 'उत्पाद डेमो और वीडियो', 'ఉత్పత్తి డెమో & వీడియో', 'தயாரிப்பு டெமோ & காணொளி', 'ഉൽപ്പന്ന ഡെമോ & വീഡിയോ']),
 ('HydroGrid 3.0 — engineering upgrade', '⚛', 'What changed in the third generation',
  ['ಎಂಜಿನಿಯರಿಂಗ್ ಉನ್ನತೀಕರಣ', 'इंजीनियरिंग उन्नयन', 'ఇంజనీరింగ్ అప్‌గ్రేడ్', 'பொறியியல் மேம்பாடு', 'എഞ്ചിനീയറിംഗ് നവീകരണം']),
 ('Experience HydroGrid in 90 Seconds', '⚐', 'The shortest path through the product',
  ['90 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಅನುಭವಿಸಿ', '90 सेकंड में अनुभव करें', '90 సెకన్లలో అనుభవించండి', '90 வினாடிகளில் அனுபவியுங்கள்', '90 സെക്കൻഡിൽ അനുഭവിക്കൂ']),
 ('Step-by-step role guide', '☸', 'Citizen · Coordinator · Responder · Shelter · Analyst',
  ['ಹಂತ-ಹಂತದ ಪಾತ್ರ ಮಾರ್ಗದರ್ಶಿ', 'चरण-दर-चरण भूमिका मार्गदर्शिका', 'దశల వారీ పాత్ర మార్గదర్శి', 'படிப்படியான பங்கு வழிகாட்டி', 'ഘട്ടം ഘട്ടമായുള്ള റോൾ ഗൈഡ്']),
 ('Product showcase', '⛶', 'Dashboard · command centre · offline SOS · simulation',
  ['ಉತ್ಪನ್ನ ಪ್ರದರ್ಶನ', 'उत्पाद प्रदर्शन', 'ఉత్పత్తి ప్రదర్శన', 'தயாரிப்புக் காட்சி', 'ഉൽപ്പന്ന പ്രദർശനം']),
 ('Why this problem matters', '⚖', 'Floods, delays and the cost of a lost report',
  ['ಈ ಸಮಸ್ಯೆ ಏಕೆ ಮುಖ್ಯ', 'यह समस्या क्यों मायने रखती है', 'ఈ సమస్య ఎందుకు ముఖ్యం', 'இந்தப் பிரச்சினை ஏன் முக்கியம்', 'ഈ പ്രശ്നം എന്തുകൊണ്ട് പ്രധാനം']),
 ('Disaster response intelligence loop', '♻', 'Report → triage → dispatch → rescue → shelter',
  ['ವಿಪತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಬುದ್ಧಿಮತ್ತೆ ಚಕ್ರ', 'आपदा प्रतिक्रिया बुद्धिमत्ता चक्र', 'విపత్తు ప్రతిస్పందన మేధో చక్రం', 'பேரிடர் மீட்பு நுண்ணறிவுச் சுழற்சி', 'ദുരന്ത പ്രതികരണ ബുദ്ധി ചക്രം']),
 ('Algorithmic engineering and decision intelligence', '⌬', 'Twelve algorithms, twelve monochrome 4K animations',
  ['ಅಲ್ಗಾರಿದಮ್ ಎಂಜಿನಿಯರಿಂಗ್ ಮತ್ತು ನಿರ್ಧಾರ ಬುದ್ಧಿಮತ್ತೆ', 'एल्गोरिथमिक इंजीनियरिंग और निर्णय बुद्धिमत्ता',
   'అల్గారిథమిక్ ఇంజనీరింగ్ & నిర్ణయ మేధస్సు', 'வழிமுறைப் பொறியியல் & முடிவு நுண்ணறிவு', 'അൽഗോരിതം എഞ്ചിനീയറിംഗ് & തീരുമാന ബുദ്ധി']),
 ('System architecture', '⌂', 'Vercel → Render → Neon, with secure WebSocket refresh',
  ['ವ್ಯವಸ್ಥೆಯ ವಾಸ್ತುಶಿಲ್ಪ', 'सिस्टम आर्किटेक्चर', 'సిస్టమ్ ఆర్కిటెక్చర్', 'அமைப்புக் கட்டமைப்பு', 'സിസ്റ്റം ആർക്കിടെക്ചർ']),
 ('Optional Kafka and Redis infrastructure', '⛯', 'Outbox relay · audit consumer · traffic cache',
  ['ಐಚ್ಛಿಕ Kafka ಮತ್ತು Redis', 'वैकल्पिक Kafka और Redis', 'ఐచ్ఛిక Kafka & Redis', 'விருப்ப Kafka & Redis', 'ഐച്ഛിക Kafka & Redis']),
 ('Observed streaming benchmark', '⏚', 'Measured on 2026-12-04',
  ['ಗಮನಿಸಿದ ಸ್ಟ್ರೀಮಿಂಗ್ ಮಾನದಂಡ', 'प्रेक्षित स्ट्रीमिंग बेंचमार्क', 'గమనించిన స్ట్రీమింగ్ బెంచ్‌మార్క్', 'கவனித்த ஸ்ட்ரீமிங் அளவீடு', 'നിരീക്ഷിച്ച സ്ട്രീമിംഗ് ബെഞ്ച്മാർക്ക്']),
 ('Scientific benchmark', '⚗', 'Paired, seeded, reproducible policy comparison',
  ['ವೈಜ್ಞಾನಿಕ ಮಾನದಂಡ', 'वैज्ञानिक बेंचमार्क', 'శాస్త్రీయ బెంచ్‌మార్క్', 'அறிவியல் அளவீடு', 'ശാസ്ത്രീയ ബെഞ്ച്മാർക്ക്']),
 ('Security, privacy, and test evidence', '⛨', 'Scoped authorization · audit · automated checks',
  ['ಭದ್ರತೆ, ಗೌಪ್ಯತೆ ಮತ್ತು ಪರೀಕ್ಷಾ ಸಾಕ್ಷ್ಯ', 'सुरक्षा, गोपनीयता और परीक्षण साक्ष्य', 'భద్రత, గోప్యత & పరీక్ష సాక్ష్యం',
   'பாதுகாப்பு, தனியுரிமை & சோதனைச் சான்று', 'സുരക്ഷ, സ്വകാര്യത & പരിശോധനാ തെളിവ്']),
 ('Run the demo', '⛵', 'One command, one synthetic exercise',
  ['ಡೆಮೊ ಚಲಾಯಿಸಿ', 'डेमो चलाएँ', 'డెమో నడపండి', 'டெமோவை இயக்குங்கள்', 'ഡെമോ പ്രവർത്തിപ്പിക്കുക']),
 ('Complete Software Development Lifecycle — Built with Codex', '⛭', 'Understand · build · review · ship',
  ['ಸಂಪೂರ್ಣ ತಂತ್ರಾಂಶ ಅಭಿವೃದ್ಧಿ ಜೀವನಚಕ್ರ', 'संपूर्ण सॉफ़्टवेयर विकास जीवनचक्र', 'పూర్తి సాఫ్ట్‌వేర్ అభివృద్ధి జీవనచక్రం',
   'முழு மென்பொருள் உருவாக்க வாழ்க்கைச் சுழற்சி', 'സമ്പൂർണ്ണ സോഫ്റ്റ്‌വെയർ വികസന ജീവിതചക്രം']),
 ('Built with Codex — Competition Evidence', '⚝', 'Traceable, reviewable engineering record',
  ['ಸ್ಪರ್ಧೆಯ ಸಾಕ್ಷ್ಯ', 'प्रतियोगिता साक्ष्य', 'పోటీ సాక్ష్యం', 'போட்டிச் சான்று', 'മത്സര തെളിവ്']),
 ('Repository map', '⛬', 'Where every part of the system lives',
  ['ರೆಪೊಸಿಟರಿ ನಕ್ಷೆ', 'रिपॉज़िटरी मानचित्र', 'రిపోజిటరీ పటం', 'களஞ்சிய வரைபடம்', 'റിപ്പോസിറ്ററി ഭൂപടം']),
 ('Limitations and responsible use', '⚠', 'A synthetic exercise — never a real emergency service',
  ['ಮಿತಿಗಳು ಮತ್ತು ಜವಾಬ್ದಾರಿಯುತ ಬಳಕೆ', 'सीमाएँ और ज़िम्मेदार उपयोग', 'పరిమితులు & బాధ్యతాయుత వినియోగం',
   'வரம்புகள் & பொறுப்பான பயன்பாடு', 'പരിമിതികളും ഉത്തരവാദിത്തമുള്ള ഉപയോഗവും']),
 ('Copyright and credits', '⚜', 'Created and built by Manu Bharadwaj',
  ['ಹಕ್ಕುಸ್ವಾಮ್ಯ ಮತ್ತು ಕೃತಜ್ಞತೆಗಳು', 'कॉपीराइट और श्रेय', 'కాపీరైట్ & క్రెడిట్స్', 'பதிப்புரிமை & நன்றிகள்', 'പകർപ്പവകാശവും കടപ്പാടും']),
]


def section(i, title, sym, sub, tr):
    W, H = 1600, 290
    s = SVG(W, H, f'Section {i + 1}: {title}')
    s.css.append(BASE_CSS)
    s.raw(f'<rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="26" fill="#0b0b0b" stroke="#ffffff" stroke-opacity=".35"/>')
    # wave texture
    s.raw('<g stroke="#fff" stroke-opacity=".08" fill="none" stroke-width="2">' + ''.join(
        f'<path d="M0 {200 + k * 18} q100 -16 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0">'
        f'<animateTransform attributeName="transform" type="translate" from="0 0" to="-200 0" dur="{6 + k}s" repeatCount="indefinite"/></path>'
        for k in range(5)) + '</g>')
    if sym == '⚠':
        sym = '⚑'
    s.t('sym', sym, 92, 128, 86, cls='pulse', anchor='middle')
    s.t('pw', f'{i + 1:02d} / {len(SECTIONS)}', 92, 182, 18, '#bbbbbb', 'middle')
    size = fit('iso', 56, title, 1380)
    s.t('iso', title, 170, 105, size, cls='rise')
    s.raw('<path d="M170 128 H1540" stroke="#fff" stroke-width="3" class="draw"/>')
    s.t('pw', sub, 170, 165, 22, '#d6d6d6', cls='fade', extra='style="animation-delay:.5s;font-style:italic"')
    xs = [(170, 222), (630, 222), (1090, 222), (170, 266), (630, 266)]
    for k, ((x, y), lk, ln, tx) in enumerate(zip(xs, LK, LN, tr)):
        sz = fit(lk, 22, tx, 430 - 90)
        s.t(lk, ln, x, y, 13, '#9a9a9a', cls='fade', extra=f'style="animation-delay:{.8 + k * .25}s"')
        s.t(lk, tx, x + 80, y, sz, '#ffffff', cls='fade', extra=f'style="animation-delay:{.9 + k * .25}s"')
    s.t('mdh', 'Manu Bharadwaj', 1540, 262, 40, '#ffffff', 'end', cls='fade', extra='style="animation-delay:2.2s"')
    return s.save(f'sec-{i + 1:02d}.svg')


# ------------------------------------------------------------------ hero
def hero():
    W, H = 1600, 640
    s = SVG(W, H, 'HydroGrid 3.0 — Every SOS counts. Real-time disaster response and rescue coordination.')
    s.css.append(BASE_CSS + """
.cyc{opacity:0;animation:cy 15s infinite}
@keyframes cy{0%{opacity:0}2%{opacity:1}18%{opacity:1}20%{opacity:0}100%{opacity:0}}
.sig{clip-path:inset(0 100% 0 0);animation:sg 3s 1.2s ease forwards}
@keyframes sg{to{clip-path:inset(0 0 0 0)}}
""")
    s.raw(f'<rect width="{W}" height="{H}" rx="30" fill="#060606"/>')
    s.raw('<g fill="none" stroke="#fff" stroke-width="2">' + ''.join(
        f'<path stroke-opacity="{.05 + k * .03}" d="M-400 {470 + k * 26} q100 -{20 + k * 4} 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0">'
        f'<animateTransform attributeName="transform" type="translate" from="0 0" to="400 0" dur="{5 + k * 1.3}s" repeatCount="indefinite"/></path>'
        for k in range(6)) + '</g>')
    # radar pulses
    for k in range(3):
        s.raw(f'<circle cx="1360" cy="190" r="20" fill="none" stroke="#fff" stroke-width="2">'
              f'<animate attributeName="r" from="20" to="150" dur="3s" begin="{k}s" repeatCount="indefinite"/>'
              f'<animate attributeName="stroke-opacity" from=".8" to="0" dur="3s" begin="{k}s" repeatCount="indefinite"/></circle>')
    s.raw('<circle cx="1360" cy="190" r="16" fill="#fff"/>')
    s.t('iso', 'SOS', 1360, 250 + 20, 30, '#fff', 'middle')
    s.t('pw', 'HYDROGRID · VERSION 3.0', 90, 70, 22, '#bdbdbd', cls='fade')
    s.t('iso', 'HydroGrid 3.0', 84, 210, 120, cls='rise')
    s.raw('<path d="M90 240 H1080" stroke="#fff" stroke-width="4" class="draw"/>')
    s.t('pw', 'Every SOS counts.', 90, 300, 40, cls='fade', extra='style="animation-delay:.6s"')
    s.t('pw', 'Real-time disaster response and rescue coordination', 90, 348, 24, '#cfcfcf', cls='fade',
        extra='style="animation-delay:.9s;font-style:italic"')
    tag = ['ಪ್ರತಿ SOS ಮುಖ್ಯ — ನೈಜ-ಸಮಯದ ವಿಪತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಮತ್ತು ರಕ್ಷಣಾ ಸಮನ್ವಯ',
           'हर SOS मायने रखता है — रीयल-टाइम आपदा प्रतिक्रिया और बचाव समन्वय',
           'ప్రతి SOS ముఖ్యమే — రియల్-టైమ్ విపత్తు ప్రతిస్పందన & రక్షణ సమన్వయం',
           'ஒவ்வொரு SOS-ம் முக்கியம் — நிகழ்நேர பேரிடர் மீட்பு ஒருங்கிணைப்பு',
           'ഓരോ SOS-ഉം പ്രധാനം — തത്സമയ ദുരന്ത പ്രതികരണവും രക്ഷാ ഏകോപനവും']
    for k, (lk, ln, tx) in enumerate(zip(LK, LN, tag)):
        s.t(lk, ln, 90, 405, 16, '#9a9a9a', cls='cyc', extra=f'style="animation-delay:{k * 3}s"')
        s.t(lk, tx, 90, 440, fit(lk, 28, tx, 1300), '#ffffff', cls='cyc', extra=f'style="animation-delay:{k * 3}s"')
    s.t('pw', 'Created and built by', 90, 560, 20, '#bdbdbd', cls='fade', extra='style="animation-delay:1s"')
    s.raw('<g class="sig">')
    s.t('mdh', 'Manu Bharadwaj', 330, 575, 74)
    s.raw('</g>')
    s.t('pw', 'Solo developer · Built with Codex', 1510, 590, 18, '#bdbdbd', 'end')
    return s.save('hero.svg')


# ------------------------------------------------------------------ notes (Indie Flower)
NOTES = {
 'note-setup': 'Docker is the easiest path: it builds the React frontend, the Java API and the PostGIS database together. The hosted demo needs no installation at all.',
 'note-algos': 'Every animation below follows one concrete input all the way to its result. Monochrome, 4K, with the trace on the right and the algorithm name in five Indian languages along the bottom.',
 'note-safety': 'HydroGrid is a synthetic training exercise. It is not a real emergency service — in an emergency, contact your local authorities.',
 'note-streaming': 'Kafka and Redis are optional. PostgreSQL always stays the authoritative store, and the ordinary exercise never needs either of them.',
}


def note(name, txt):
    W = 1600
    f = ImageFont.truetype(os.path.join(FD, 'IndieFlower.ttf'), 34)
    words, lines, cur = txt.split(), [], ''
    for w in words:
        if _d.textlength((cur + ' ' + w).strip(), font=f) < 1330:
            cur = (cur + ' ' + w).strip()
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    H = 110 + 46 * len(lines)
    s = SVG(W, H, 'Note: ' + txt)
    s.css.append(BASE_CSS)
    s.raw(f'<path d="M2 2 H{W - 60} L{W - 2} 60 V{H - 2} H2 Z" fill="#f3f3f3" stroke="#111" stroke-width="3"/>')
    s.raw(f'<path d="M{W - 60} 2 V60 H{W - 2}" fill="#d9d9d9" stroke="#111" stroke-width="3"/>')
    s.t('sym', '⚑', 60, 72, 40, '#111', 'middle')
    s.t('if', 'note', 92, 68, 34, '#111', extra='style="font-weight:bold"')
    s.raw('<path d="M92 80 H170" stroke="#111" stroke-width="3" class="draw"/>')
    for k, ln in enumerate(lines):
        s.t('if', ln, 92, 124 + k * 46, 34, '#111', cls='fade', extra=f'style="animation-delay:{.3 + k * .35}s"')
    return s.save(name + '.svg')


# ------------------------------------------------------------------ signature
def signature():
    W, H = 1000, 300
    s = SVG(W, H, 'Signature — Manu Bharadwaj')
    s.css.append(BASE_CSS + '.sig{clip-path:inset(0 100% 0 0);animation:sg 3.2s .3s ease forwards}'
                            '@keyframes sg{to{clip-path:inset(0 0 0 0)}}')
    s.raw(f'<rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="24" fill="#fbfbfb" stroke="#111" stroke-width="2"/>')
    s.raw('<g class="sig">')
    s.t('mdh', 'Manu Bharadwaj', W / 2, 165, 130, '#0a0a0a', 'middle')
    s.raw('</g>')
    s.raw('<path d="M220 190 C 420 175, 620 205, 800 182" stroke="#111" stroke-width="2.5" fill="none" class="draw" style="animation-delay:2.6s"/>')
    s.t('pw', 'Software engineer · HydroGrid creator', W / 2, 238, 22, '#333', 'middle', cls='fade', extra='style="animation-delay:3s"')
    s.t('kn', 'ಧನ್ಯವಾದಗಳು', 150, 276, 18, '#555', 'middle', cls='fade', extra='style="animation-delay:3.3s"')
    s.t('hi', 'धन्यवाद', 330, 276, 18, '#555', 'middle', cls='fade', extra='style="animation-delay:3.5s"')
    s.t('te', 'ధన్యవాదాలు', 500, 276, 18, '#555', 'middle', cls='fade', extra='style="animation-delay:3.7s"')
    s.t('ta', 'நன்றி', 670, 276, 18, '#555', 'middle', cls='fade', extra='style="animation-delay:3.9s"')
    s.t('ml', 'നന്ദി', 850, 276, 18, '#555', 'middle', cls='fade', extra='style="animation-delay:4.1s"')
    return s.save('signature.svg')


if __name__ == '__main__':
    print('hero', hero())
    for i, sec in enumerate(SECTIONS):
        section(i, *sec)
    for k, v in NOTES.items():
        print(k, note(k, v))
    print('sig', signature())
    print(sorted(os.listdir(OUT)))
