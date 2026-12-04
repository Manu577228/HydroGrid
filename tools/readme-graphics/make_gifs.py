import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from scenes import *
from multiprocessing import Pool

ALGOS = [
 ('street-dijkstra', '①', 'State-augmented Dijkstra', 'Bengaluru street routing with turn restrictions', s_street,
  ['ಸ್ಥಿತಿ-ವರ್ಧಿತ ಡೈಕ್ಸ್ಟ್ರಾ — ಬೀದಿ ಮಾರ್ಗ ನಿರ್ಧಾರ', 'स्थिति-संवर्धित डाइक्स्ट्रा — सड़क मार्ग निर्धारण',
   'స్థితి-వర్ధిత డైక్‌స్ట్రా — వీధి మార్గ నిర్ణయం', 'நிலை-மேம்படுத்திய டைக்ஸ்ட்ரா — தெரு வழித்தடம்',
   'അവസ്ഥ-വർദ്ധിത ഡൈക്സ്ട്ര — തെരുവ് റൂട്ടിംഗ്']),
 ('restriction-trie', '②', 'Trie · prefix tree', 'Prohibited turn sequences', s_trie,
  ['ಟ್ರೈ (ಪೂರ್ವಪದ ವೃಕ್ಷ) — ನಿಷೇಧಿತ ತಿರುವು ಅನುಕ್ರಮಗಳು', 'ट्राई (उपसर्ग वृक्ष) — निषिद्ध मोड़ अनुक्रम',
   'ట్రై (ఉపసర్గ వృక్షం) — నిషేధిత మలుపు క్రమాలు', 'ட்ரை (முன்னொட்டு மரம்) — தடைசெய்யப்பட்ட திருப்ப வரிசைகள்',
   'ട്രൈ (പ്രിഫിക്സ് ട്രീ) — നിരോധിത തിരിവ് ശ്രേണികൾ']),
 ('min-heap', '③', 'Binary min-heap', 'Selecting the next best street candidate', s_heap,
  ['ಬೈನರಿ ಮಿನ್-ಹೀಪ್ — ಮುಂದಿನ ಉತ್ತಮ ಅಭ್ಯರ್ಥಿ', 'बाइनरी मिन-हीप — अगला सर्वश्रेष्ठ उम्मीदवार',
   'బైనరీ మిన్-హీప్ — తదుపరి ఉత్తమ అభ్యర్థి', 'பைனரி மின்-ஹீப் — அடுத்த சிறந்த வேட்பாளர்',
   'ബൈനറി മിൻ-ഹീപ്പ് — അടുത്ത മികച്ച സ്ഥാനാർത്ഥി']),
 ('weighted-dijkstra', '④', 'Weighted Dijkstra', 'Flood-aware rescue routing', s_weighted,
  ['ತೂಕದ ಡೈಕ್ಸ್ಟ್ರಾ — ಪ್ರವಾಹ-ಅರಿವಿನ ರಕ್ಷಣಾ ಮಾರ್ಗ', 'भारित डाइक्स्ट्रा — बाढ़-सजग बचाव मार्ग',
   'భారిత డైక్‌స్ట్రా — వరద-అవగాహన రక్షణ మార్గం', 'எடையிட்ட டைக்ஸ்ட்ரா — வெள்ள-விழிப்பு மீட்பு வழி',
   'ഭാരിത ഡൈക്സ്ട്ര — പ്രളയ-ബോധമുള്ള രക്ഷാ റൂട്ട്']),
 ('unit-fit', '⑤', 'Greedy constrained allocation', 'Choosing a rescue unit', s_unitfit,
  ['ನಿರ್ಬಂಧಿತ ಸಂಪನ್ಮೂಲ ಹಂಚಿಕೆ — ರಕ್ಷಣಾ ತಂಡ ಆಯ್ಕೆ', 'बाधित संसाधन आवंटन — बचाव इकाई चयन',
   'నిర్బంధిత వనరుల కేటాయింపు — రక్షణ బృంద ఎంపిక', 'கட்டுப்பாட்டு வள ஒதுக்கீடு — மீட்புக் குழு தேர்வு',
   'നിയന്ത്രിത വിഭവ വിന്യാസം — രക്ഷാ യൂണിറ്റ് തിരഞ്ഞെടുപ്പ്']),
 ('all-pairs', '⑥', 'All-pairs route precomputation', 'Fair policy replay', s_allpairs,
  ['ಎಲ್ಲಾ-ಜೋಡಿ ಮಾರ್ಗ ಪೂರ್ವಗಣನೆ — ನ್ಯಾಯಯುತ ಮರುಪ್ರದರ್ಶನ', 'सर्व-युग्म मार्ग पूर्वगणना — निष्पक्ष नीति पुनरावृत्ति',
   'అన్ని-జతల మార్గ ముందస్తు గణన — న్యాయమైన పునఃప్రదర్శన', 'அனைத்து-இணை வழி முன்கணிப்பு — நியாயமான மறுஓட்டம்',
   'എല്ലാ-ജോഡി റൂട്ട് മുൻകണക്കുകൂട്ടൽ — നീതിയുക്ത പുനരാവർത്തനം']),
 ('flood-intersection', '⑦', 'Line–polygon intersection', 'Identifying flooded roads', s_flood,
  ['ರೇಖೆ–ಬಹುಭುಜ ಛೇದನ — ಮುಳುಗಿದ ರಸ್ತೆಗಳ ಗುರುತು', 'रेखा–बहुभुज प्रतिच्छेदन — बाढ़ग्रस्त सड़कों की पहचान',
   'రేఖ–బహుభుజి ఖండన — మునిగిన రహదారుల గుర్తింపు', 'கோடு–பலகோண வெட்டு — வெள்ளச் சாலைகளை அடையாளம் காணுதல்',
   'രേഖ–ബഹുഭുജ ഛേദനം — വെള്ളം കയറിയ റോഡുകൾ കണ്ടെത്തൽ']),
 ('nearest-node', '⑧', 'Nearest-neighbour lookup', 'Snap an SOS to a graph node', s_nearest,
  ['ಸಮೀಪದ ನೆರೆ ಹುಡುಕಾಟ — SOS ಅನ್ನು ಗ್ರಾಫ್ ನೋಡ್‌ಗೆ ಜೋಡಿಸು', 'निकटतम पड़ोसी खोज — SOS को ग्राफ़ नोड से जोड़ें',
   'సమీప పొరుగు శోధన — SOSను గ్రాఫ్ నోడ్‌కు జతచేయి', 'அருகிலுள்ள அண்டை தேடல் — SOS-ஐ வரைபட முனையுடன் இணை',
   'ഏറ്റവും അടുത്ത അയൽ തിരയൽ — SOS ഗ്രാഫ് നോഡിലേക്ക്']),
 ('haversine', '⑨', 'Haversine formula', 'Geographic waypoint distances', s_haversine,
  ['ಹ್ಯಾವರ್ಸೈನ್ ಸೂತ್ರ — ಭೌಗೋಳಿಕ ದೂರ', 'हैवरसाइन सूत्र — भौगोलिक दूरी', 'హావర్‌సైన్ సూత్రం — భౌగోళిక దూరం',
   'ஹேவர்சைன் சூத்திரம் — புவியியல் தூரம்', 'ഹാവെർസൈൻ സൂത്രവാക്യം — ഭൂമിശാസ്ത്ര ദൂരം']),
 ('triage-priority', '⑩', 'Dynamic priority scheduling', 'Triage changes over time', s_triage,
  ['ಕ್ರಿಯಾಶೀಲ ಆದ್ಯತೆ ವೇಳಾಪಟ್ಟಿ — ಸಮಯದೊಂದಿಗೆ ಬದಲಾಗುವ ತುರ್ತು', 'गतिशील प्राथमिकता निर्धारण — समय के साथ बदलती तात्कालिकता',
   'డైనమిక్ ప్రాధాన్య షెడ్యూలింగ్ — కాలంతో మారే అత్యవసరత', 'இயங்கு முன்னுரிமை அட்டவணை — நேரத்துடன் மாறும் அவசரம்',
   'ചലനാത്മക മുൻഗണനാ ക്രമീകരണം — സമയത്തിനൊപ്പം മാറുന്ന അടിയന്തരത']),
 ('replay-timeline', '⑪', 'Fixed-time-step simulation', 'Tracking the rescue clock', s_timeline,
  ['ಸ್ಥಿರ-ಕಾಲಹಂತ ಅನುಕರಣೆ — ರಕ್ಷಣಾ ಗಡಿಯಾರ', 'स्थिर-समय-चरण अनुकरण — बचाव घड़ी',
   'స్థిర-కాల-దశ అనుకరణ — రక్షణ గడియారం', 'நிலையான நேர-படி உருவகப்படுத்தல் — மீட்புக் கடிகாரம்',
   'സ്ഥിര-സമയഘട്ട സിമുലേഷൻ — രക്ഷാ ഘടികാരം']),
 ('seed-replay', '⑫', 'Seeded pseudorandom generation', 'Reproducible scenarios', s_seed,
  ['ಬೀಜಾಧಾರಿತ ಯಾದೃಚ್ಛಿಕ ಉತ್ಪಾದನೆ — ಪುನರುತ್ಪಾದಿಸಬಹುದಾದ ಸನ್ನಿವೇಶಗಳು', 'बीज-आधारित छद्म-यादृच्छिक उत्पादन — पुनरुत्पादनीय परिदृश्य',
   'విత్తన-ఆధారిత యాదృచ్ఛిక ఉత్పత్తి — పునరుత్పాదక దృశ్యాలు', 'விதை-அடிப்படை போலி-சீரற்ற உருவாக்கம் — மீளுருவாக்கக் காட்சிகள்',
   'സീഡ് അധിഷ്ഠിത വ്യാജ-യാദൃച്ഛിക ഉത്പാദനം — പുനരുത്പാദിപ്പിക്കാവുന്ന സാഹചര്യങ്ങൾ']),
]

OUT = os.path.join(os.path.dirname(__file__), '..', 'readme-pack', 'docs', 'assets', 'readme-gifs-mono')


def job(i):
    slug, badge, title, sub, fn, tr = ALGOS[i]
    meta = dict(badge=badge, title=title, subtitle=sub, tr=tr)
    n = render(meta, fn(), os.path.join(OUT, slug + '.gif'), sub=SUB)
    return slug, n, os.path.getsize(os.path.join(OUT, slug + '.gif'))


SUB = 6
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if len(sys.argv) > 1 and sys.argv[1] == 'preview':
        from PIL import Image, ImageDraw
        for i in map(int, sys.argv[2].split(',')):
            slug, badge, title, sub, fn, tr = ALGOS[i]
            steps = fn()
            si = min(int(sys.argv[3]), len(steps) - 1)
            img = Image.new('L', (W, H), BG)
            steps[si]['draw'](img, ImageDraw.Draw(img), 1.0)
            chrome(img, dict(badge=badge, title=title, subtitle=sub, tr=tr), steps, si, 1.0)
            img.resize((1920, 1080), Image.LANCZOS).save(sys.argv[4] + f'/p{i}.png')
    else:
        with Pool(2) as p:
            for r in p.imap_unordered(job, range(len(ALGOS))):
                print(r, flush=True)
