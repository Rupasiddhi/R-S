#!/usr/bin/env python3
"""පෙළ · අට්ඨකථා · ටීකා · අභිධානප්පදීපිකා · සද්දනීති — පදවල අර්ථ විවරණ (data/10_atthakatha/)

මූලාශ්‍රය: ඡට්ඨසඞ්ගායනා පාඨය (CST) — https://github.com/VipassanaTech/tipitaka-xml
           © Vipassana Research Institute; වාණිජ නොවන භාවිතයට, මූලාශ්‍රය සඳහන් කර. (TPR ද මෙම පාඨයම භාවිත කරයි)
           DPD හි එක් එක් අර්ථයට ගැළපූ අටුවා විවරණ, උදාහරණ, සමාන/විරුද්ධ පද — CC BY-NC-SA 4.0
භාවිතය:   python3 tools/build_atthakatha.py <tipitaka-xml path> <dpd-db path>      (build_padakosa.py ට පසුව)

පාඨය වෙනස් නොකරයි: වාක්‍ය සම්පූර්ණයෙන් ගනී; දිගු වාක්‍ය පමණක් "…" සලකුණින් කෙටි කරයි.
"""
import csv, json, re, sys
from collections import defaultdict
from pathlib import Path

csv.field_size_limit(10 ** 9)
CST, DPD = Path(sys.argv[1]) / 'romn', Path(sys.argv[2])
ROOT = Path(__file__).resolve().parent.parent
OUT, KOSA = ROOT / 'data/10_atthakatha', ROOT / 'data/9_padakosa'
NSH, XSH = 96, 1500
L = 'a-zāīūṅñṭḍṇḷṃ'

# ---------------- මූලාශ්‍ර ග්‍රන්ථ: file → (ස්තරය, නම) ----------------
# ස්තර: m පෙළ, a අට්ඨකථා, t ටීකා, b අභිධානප්පදීපිකා, s සද්දනීති / ව්‍යාකරණ
def books():
    B = {}
    def put(names, layer, suffix, files):
        for f, n in zip(files.split(), names): B[f] = (layer, n + suffix)
    DN = ['දීඝනිකාය සීලක්ඛන්ධවග්ග', 'දීඝනිකාය මහාවග්ග', 'දීඝනිකාය පාථිකවග්ග']
    MN = ['මජ්ඣිමනිකාය මූලපණ්ණාස', 'මජ්ඣිමනිකාය මජ්ඣිමපණ්ණාස', 'මජ්ඣිමනිකාය උපරිපණ්ණාස']
    SN = ['සංයුත්තනිකාය සගාථාවග්ග', 'සංයුත්තනිකාය නිදානවග්ග', 'සංයුත්තනිකාය ඛන්ධවග්ග', 'සංයුත්තනිකාය සළායතනවග්ග', 'සංයුත්තනිකාය මහාවග්ග']
    AN = ['අඞ්ගුත්තරනිකාය එකකනිපාත', 'අඞ්ගුත්තරනිකාය දුක-තික-චතුක්කනිපාත', 'අඞ්ගුත්තරනිකාය පඤ්චක-ඡක්ක-සත්තකනිපාත', 'අඞ්ගුත්තරනිකාය අට්ඨකාදිනිපාත']
    A, T = ' අට්ඨකථා', ' ටීකා'
    for names, d in ((DN, '1'), (MN, '2'), (SN, '3'), (AN, '4')):
        put(names, 'a', A, ' '.join(f's0{d}0{i+1}a.att' for i in range(len(names))))
        put(names, 't', T, ' '.join(f's0{d}0{i+1}t.tik' for i in range(len(names))))
    put(['දීඝනිකාය සීලක්ඛන්ධවග්ග අභිනවටීකා (1)', 'දීඝනිකාය සීලක්ඛන්ධවග්ග අභිනවටීකා (2)'], 't', '', 's0104t.nrf s0105t.nrf')
    KN = 'ඛුද්දකපාඨ ධම්මපද උදාන ඉතිවුත්තක සුත්තනිපාත විමානවත්ථු පෙතවත්ථු'.split()
    put(KN, 'a', A, ' '.join(f's050{i+1}a.att' for i in range(7)))
    put(['ථෙරගාථා', 'ථෙරගාථා', 'ථෙරීගාථා', 'අපදාන', 'බුද්ධවංස', 'චරියාපිටක', 'ජාතක', 'ජාතක', 'ජාතක', 'ජාතක', 'ජාතක', 'ජාතක', 'ජාතක', 'මහානිද්දෙස', 'චූළනිද්දෙස', 'පටිසම්භිදාමග්ග', 'නෙත්තිප්පකරණ'], 'a', A,
        's0508a1.att s0508a2.att s0509a.att s0510a.att s0511a.att s0512a.att s0513a1.att s0513a2.att s0513a3.att s0513a4.att s0514a1.att s0514a2.att s0514a3.att s0515a.att s0516a.att s0517a.att s0519a.att')
    put(['නෙත්තිප්පකරණ ටීකා', 'නෙත්තිවිභාවිනී'], 't', '', 's0519t.tik s0501t.nrf')
    put(['පාරාජිකපාළි', 'පාචිත්තියපාළි', 'මහාවග්ගපාළි', 'චූළවග්ගපාළි', 'පරිවාරපාළි', 'මහානිද්දෙසපාළි', 'චූළනිද්දෙසපාළි', 'පටිසම්භිදාමග්ගපාළි', 'නෙත්තිප්පකරණපාළි', 'පෙටකොපදෙසපාළි'], 'm', '', 'vin01m.mul vin02m1.mul vin02m2.mul vin02m3.mul vin02m4.mul s0515m.mul s0516m.mul s0517m.mul s0519m.mul s0520m.nrf')
    put(['පාරාජිකකණ්ඩ', 'පාචිත්තිය', 'මහාවග්ග', 'චූළවග්ග', 'පරිවාර'], 'a', A + ' (සමන්තපාසාදිකා)', 'vin01a.att vin02a1.att vin02a2.att vin02a3.att vin02a4.att')
    put(['සාරත්ථදීපනී ටීකා (1)', 'සාරත්ථදීපනී ටීකා (2)', 'සාරත්ථදීපනී ටීකා (3)', 'විනයසඞ්ගහ අට්ඨකථා', 'වජිරබුද්ධි ටීකා', 'විමතිවිනොදනී ටීකා', 'විනයාලඞ්කාර ටීකා', 'කඞ්ඛාවිතරණී පුරාණ-අභිනව ටීකා', 'විනයවිනිච්ඡය ටීකා', 'පාචිත්‍යාදියොජනා'], 't', '', 'vin01t1.tik vin01t2.tik vin02t.tik vin05t.nrf vin06t.nrf vin07t.nrf vin08t.nrf vin09t.nrf vin11t.nrf vin12t.nrf')
    B['vin04t.nrf'] = ('a', 'කඞ්ඛාවිතරණී අට්ඨකථා (පාතිමොක්ඛ)'); B['vin05t.nrf'] = ('a', B['vin05t.nrf'][1])
    put(['ධම්මසඞ්ගණී අට්ඨකථා (අට්ඨසාලිනී)', 'විභඞ්ග අට්ඨකථා (සම්මොහවිනොදනී)', 'පඤ්චපකරණ අට්ඨකථා'], 'a', '', 'abh01a.att abh02a.att abh03a.att')
    put(['ධම්මසඞ්ගණී මූලටීකා', 'විභඞ්ග මූලටීකා', 'පඤ්චපකරණ මූලටීකා', 'ධම්මසඞ්ගණී අනුටීකා', 'පඤ්චපකරණ අනුටීකා', 'අභිධම්මාවතාරාදි', 'අභිධම්මත්ථවිභාවිනී ටීකා', 'අභිධම්මාවතාර පුරාණ-අභිනව ටීකා', 'අභිධම්මමාතිකා / මොහවිච්ඡෙදනී'], 't', '', 'abh01t.tik abh02t.tik abh03t.tik abh04t.nrf abh05t.nrf abh06t.nrf abh07t.nrf abh08t.nrf abh09t.nrf')
    put(['විසුද්ධිමග්ග (1)', 'විසුද්ධිමග්ග (2)'], 'a', '', 'e0101n.mul e0102n.mul')
    put(['විසුද්ධිමග්ග මහාටීකා (1)', 'විසුද්ධිමග්ග මහාටීකා (2)'], 't', '', 'e0103n.att e0104n.att')
    put(['සද්දනීති පදමාලා', 'සද්දනීති ධාතුමාලා', 'පදරූපසිද්ධි'], 's', '', 'e0803n.nrf e0804n.nrf e0805n.nrf')
    B['e0809n.nrf'] = ('b', 'අභිධානප්පදීපිකා'); B['e0810n.nrf'] = ('b', 'අභිධානප්පදීපිකා ටීකා')
    return B

BOOKS = books()
FILES = [f for f in BOOKS if (CST / (f + '.xml')).exists()]
for f in BOOKS:
    if f not in FILES: print('missing file', f)

# ---------------- රූපය → ලෙමා (pada-engine.js හි forms() ක්‍රමයම) ----------------
core = json.loads((KOSA / 'core.js').read_text(encoding='utf-8').split('window.PadaKosaCore=', 1)[1].rstrip().rstrip(';'))
recs = []
for f in sorted(KOSA.glob('pk_*.js')): recs += json.loads(f.read_text(encoding='utf-8').split(']=', 1)[1].rstrip().rstrip(';'))
stems, ends = defaultdict(list), []
for i, l in enumerate(core['idx'].split('\n')):
    s, p, fr = l.split(','); stems[s].append((i, int(p), int(fr)))
for p in core['pats']:
    m = set()
    for g, es in core['tpl'][p]: m.update(es)
    ends.append(m)
CACHE = {}
def lemmas(w):
    if w in CACHE: return CACHE[w]
    out = {}
    for c in range(len(w), -1, -1):
        for i, p, fr in stems.get(w[:c], ()):
            if (not w[c:]) if p < 0 else w[c:] in ends[p]:
                lem = recs[i][0]
                # අවශේෂ තනි-රූප ප්‍රවිෂ්ට අඩු ප්‍රමුඛතාවෙන්
                out[lem] = max(out.get(lem, -1), fr + (0.5 if lem == w else 0) - (0.4 if p == -2 else 0))
    if out:
        mx = max(out.values())
        out = [k for k, v in sorted(out.items(), key=lambda x: -x[1]) if v >= mx - 2][:2]
    CACHE[w] = out = out or []
    return out

# ---------------- XML කියවීම ----------------
TAG = re.compile(r'<[^>]+>')
def pg_no(s):
    v, p = s.split('.')          # කාණ්ඩය.පිටුව (Myanmar මුද්‍රණය — TPR හි පිටු අංකයම)
    return int(v) * 10000 + int(p)
def paragraphs(fn):
    x = (CST / (fn + '.xml')).read_text(encoding='utf-16')
    x = re.sub(r'<note>.*?</note>', '', x, flags=re.S)
    page, head, num = 0, '', ''
    for m in re.finditer(r'<(p|head)\b([^>]*)>(.*?)</\1>|<pb ed="M" n="([\d.]+)"\s*/>', x, re.S):
        if m[4]: page = pg_no(m[4]); continue
        attr, body = m[2], m[3]
        rend = (re.search(r'rend="(\w+)"', attr) or [0, ''])[1]
        n = re.search(r'\bn="([\d\-]+)"', attr)
        if n: num = n[1]
        first = page
        body = re.sub(r'<pb ed="M" n="([\d.]+)"\s*/>', lambda k: f'\x03{pg_no(k[1])}\x04', body)
        body = re.sub(r'<hi rend="(paranum|dot)">[^<]*</hi>', '', body)
        body = re.sub(r'<hi rend="bold">(.*?)</hi>', '\x01\\1\x02', body, flags=re.S)
        body = re.sub(r'[ \t\r\n]+', ' ', TAG.sub('', body)).replace('&amp;', '&').strip()
        if rend in ('book', 'title', 'chapter', 'subhead', 'subsubhead', 'nikaya') or m[1] == 'head':
            if rend not in ('nikaya', 'book'): head = re.sub('[\x01-\x04]', '', re.sub('\x03\\d+\x04', '', body)).strip(' .')
        else: yield rend, num, page, head, body
        for k in re.findall('\x03(\\d+)\x04', body): page = int(k)

PG = re.compile('\x03(\\d+)\x04 ?')
def sentences(t):
    """'. ' තැන්වලින් වාක්‍ය; වරහන් (මූලාශ්‍ර කෙටි යෙදුම්) තුළ නොකඩයි."""
    t2 = re.sub(r'\([^()]*\)', lambda m: m[0].replace('. ', '.\x05').replace('.', '\x06'), t)
    parts = re.split(r'(?<=[.?!])(\x02?)\s+(?=[\x01‘“\x03]*[A-ZĀĪŪṄÑṬḌṆḶ])', t2)
    out, i = [], 0
    while i < len(parts):
        s = parts[i] + (parts[i + 1] if i + 1 < len(parts) else ''); out.append(s.replace('\x05', ' ').replace('\x06', '.')); i += 2
    return out
norm = lambda s: re.sub(r' (?=[,.;?!])', '', re.sub(r'\s+', ' ', re.sub('[\x01\x02]', '', PG.sub('', s)))).strip()
def clip(s, n):
    s = norm(s)
    if len(s) <= n: return s
    k = max(s.rfind(',', 0, n), s.rfind(';', 0, n), s.rfind(' – ', 0, n))
    if k < n * .6: k = s.rfind(' ', 0, n)
    return s[:k].rstrip(' ,;–') + ' …'

def unquote(word):
    """dhammanti → dhammaṃ ; dhammoti → dhammo ; dhammāti → dhammā / dhamma"""
    w = word.lower()
    if w.endswith('nti'): return [w[:-3] + 'ṃ']
    if w.endswith('ti') and len(w) > 3:
        b = w[:-2]
        return [b] + ([b[:-1] + {'ā': 'a', 'ī': 'i', 'ū': 'u'}[b[-1]]] if b[-1] in 'āīū' else [])
    return [w]
def resolve(cands):
    """ශබ්දකෝෂයේ ඇති පළමු කියවීම; දීර්ඝ අන්තයේදී (dhammāti) කියවීම් දෙකම."""
    hit = [(w, lemmas(w)) for w in cands if lemmas(w)]
    return hit or [(cands[0], [])]

E = defaultdict(dict)          # key → {text: entry}
src = {f: i for i, f in enumerate(FILES)}
stat = defaultdict(int)
def add(keys, f, page, num, head, word, text, kind, score):
    for k in dict.fromkeys(keys):
        sig = re.sub('[^' + L + ']', '', text.lower())[:90]
        if sig in E[k] and E[k][sig][-1] >= score: continue
        E[k][sig] = [src[f], page, num, head, word, text, kind, score]
    stat[BOOKS[f][0] + kind] += 1

GOOD = re.compile(r'\b(attho|adhippāyo|vuccati|nāma|vuttaṃ hoti|adhivacanaṃ|ariyati)\b|ti attho')
WORD = re.compile(f'([{L}{L.upper()}’]*)\x01([^\x01\x02]+)\x02([{L}’]*)')
def gloss_entries(f):
    layer = BOOKS[f][0]
    anyb = f == 'e0810n.nrf'
    for rend, num, page, head, body in paragraphs(f):
        if '\x01' not in body and 'sadd' not in body: continue
        body = re.sub(f'\x02 \x01', ' ', body)          # යාබද bold එක් කිරීම
        body = re.sub('\x02( ?\x03\\d+\x04 ?)\x01', '\\1', body)
        ss, pg = sentences(body), page
        for i, s in enumerate(ss):
            here = pg
            for k in re.findall('\x03(\\d+)\x04', s): pg = int(k)
            # අත්ථුද්ධාරය: "dhammasaddo … dissati"
            one = norm(s)
            # ක්‍රියාපදයට (dissati …) ආසන්නම "X-saddo" ගනී
            v = re.search(r'(ādīsu|atthesu|esu)\b[^.]*?\b(dissati|dissatī|dissanti|āgato|vattati|pavattati)|anekatthappabhedo', one) if 'saddo' in one and layer != 'b' else None
            m = None
            if v:
                for m in re.finditer(f'(?:^|(?<=[ ‘“]))([{L}{L.upper()}]{{1,18}}?)’?-? ?saddo\\b', one[:v.start() + 1]): pass
            if m and m.start() < 160 and v.start() - m.end() < 220:
                w = m[1].lower()
                if w not in ('ayaṃ', 'iti', 'esa', 'yaṃ', 'taṃ', 'hi', 'ca') and lemmas(w):
                    txt = one if m.start() < 90 else '… ' + one[m.start():]
                    j = i + 1
                    while j < len(ss) and len(txt) + len(norm(ss[j])) < 900: txt += ' ' + norm(ss[j]); j += 1
                    add(lemmas(w), f, here, num, head, w, clip(txt, 900), 'u', 9 + (2 if layer == 'a' else 0) + min(3, txt.count('‘‘') * .5))
            for m in WORD.finditer(s):
                pre, bold, post = m[1], m[2], m[3].replace('’', '')
                bold = PG.sub('', bold).strip()
                if pre or ' ' in bold.strip(' .,;:!?-') : continue
                b = bold.strip(' .,;:!?-‘’“”')
                if not re.fullmatch(f'[{L}{L.upper()}’]+', b) or len(b) < 2: continue
                b = b.replace('’', '')
                closed = bold[-1:] in '.,;:!?-'
                full = (b + ('' if closed else post)).lower()
                quoted = not closed and re.search(r'ti$', post) and (post in ('ti', 'nti') or b[-1] in 'aiuāīūeoṃ')
                if not quoted and not (anyb and (closed or not post)): continue
                if quoted and full.endswith('āti') and post == 'ti' and b[-1] == 'ā': cands = unquote(full)
                else: cands = unquote(full) if quoted else [full]
                after = norm(s[m.end():]).strip(' –-,')
                txt, j = norm(s), i + 1
                # වාක්‍යය ලෙමාව පමණක් නම් ඊළඟ වාක්‍යය විවරණයයි
                while len(after) < 25 and j < len(ss) and not ss[j].startswith('\x01'):
                    after += ' ' + norm(ss[j]); txt += ' ' + norm(ss[j]); j += 1
                if not re.search(f'[{L}]{{4}}', re.sub('^[‘’“”]*n?ti\\b', '', after), re.I) and not anyb: continue
                # වාක්‍යයේ මුලට වඩා ලෙමාව බොහෝ දුර නම් එතැන් සිට ගනී
                at = len(norm(s[:m.start()]))
                pno = here
                if at > 160 and not anyb:
                    for k in re.findall('\x03(\\d+)\x04', s[:m.start()]): pno = int(k)
                if at > 160: txt = '… ' + norm(s[m.start():]) if not anyb else txt
                # උද්ධෘතය මැදින් නොකැපෙන සේ ’’ දක්වා ගනී
                while txt.count('‘‘') > txt.count('’’') and j < len(ss) and len(txt) < 420: txt += ' ' + norm(ss[j]); j += 1
                txt = clip(txt, 420)
                if len(txt) < 12: continue
                score = 3 + (2 if GOOD.search(after[:200]) else 0) + (1.5 if 20 < len(txt) < 260 else 0) - (1.5 if at > 90 else 0) - (1 if txt.endswith('…') else 0)
                if txt.count('‘‘') > txt.count('’’'): score -= 2
                if re.match(r'(ādi|ādīsu|ettha|pana|idaṃ|pucchā|evaṃ)\b', after): score -= 1.5
                for w, ls in resolve(cands): add(ls or [w], f, pno, num, head, w, txt, 'g', score)

def dhatu_entries(f='e0804n.nrf'):
    """සද්දනීති ධාතුමාලා: "Dhara dhāraṇe. Dhāreti …" """
    for rend, num, page, head, body in paragraphs(f):
        t = PG.sub('', body)
        m = re.match('^\x01([^\x02]{4,160})\x02?', t)
        if not m or rend.startswith('gatha'): continue
        first = re.split(r'[.]', m[1])[0]
        ws = [w.lower() for w in re.findall(f'[{L}{L.upper()}]+', first)]
        # ධාතු අර්ථය සත්තමී (…e / …su / …yaṃ) පදයකින් ආරම්භ වේ
        k = next((i for i, w in enumerate(ws) if i and re.search(r'(e|su|yaṃ|mhi|smiṃ)$', w)), None)
        if not k or k > 12: continue
        for w in ws[:k]:
            if re.search(r'[aiuī]$', w): add(['√' + w], f, page, num, head, w, clip(t, 700), 'd', 8 - .1 * k)

def abhidhana():
    """ගාථාව (පෙළ) — ටීකාවේ එම අංකය යටතේ bold කළ පද මගින් පදවලට ගැළපීම"""
    f, verse, info = 'e0809n.nrf', defaultdict(list), {}
    # පෙරවදන් ගාථා (1–9) ට පසු අංක නැවත 1න් ඇරඹේ; ඉන්පසු අඩු වන අංක මුද්‍රණ දෝෂ (810 → 81) බැවින් ඊළඟ අංකය ලෙස ගනී
    seq, prev, raw_prev = 0, 0, ''
    for rend, num, page, head, body in paragraphs(f):
        if num != raw_prev and num:
            a = int(num.split('-')[0]); raw_prev = num
            if a <= prev and not seq: seq = 1
            elif a <= prev: a = prev + 1
            prev = a
        if num and rend.startswith('gatha'):
            k = (seq, str(prev)); verse[k].append(body); info.setdefault(k, (page, head))
    # ටීකාව: අංකය ඇති ඡේදයේ සිට ඊළඟ අංකය දක්වා
    bolds = defaultdict(set)
    for rend, num, page, head, body in paragraphs('e0810n.nrf'):
        a, *z = num.split('-') if num else ['']
        if not a: continue
        for n in range(int(a), int(z[0] if z else a) + 1):
            for b in re.findall('\x01([^\x02]+)\x02', body):
                for w in re.findall(f'[{L}]+', b.lower()): bolds[str(n)].update(lemmas(w))
    for (sq, n), ls in verse.items():
        raw = ' '.join(ls); txt = norm(raw); page, head = info[sq, n]; main = sq == 1
        own = {w.lower() for b in re.findall('\x01([^\x02]+)\x02', raw) for w in re.findall(f'[{L}{L.upper()}]+', b)}
        for w in dict.fromkeys(x.lower() for x in re.findall(f'[{L}{L.upper()}]+', txt)):
            lm = lemmas(w)
            if len(w) < 3 or not lm: continue
            if w in own: add(lm, f, page, n, head, w, txt, 'v', 9)
            elif not main: continue
            elif lm[0] in bolds[n] or not int(n) >= 777 and any(x in bolds[n] for x in lm): add(lm[:1], f, page, n, head, w, txt, 'v', 6)

for f in FILES:
    if f != 'e0809n.nrf': gloss_entries(f)
dhatu_entries(); abhidhana()

# ---------------- තෝරා ගැනීම ----------------
UCAP = 4
CAP = {'m': 4, 'a': 7, 't': 5, 'b': 5, 's': 3}
heads, hid = [], {}
shard = [dict() for _ in range(NSH)]
def h(k):
    x = 7
    for c in k: x = (x * 31 + ord(c)) % 1000003
    return x % NSH
total = 0
for k, d in E.items():
    by = defaultdict(list)
    for e in d.values(): by[BOOKS[FILES[e[0]]][0]].append(e)
    keep = []
    for lay, es in by.items():
        es.sort(key=lambda e: -e[-1])
        keep += [(lay, e) for e in es if e[6] == 'u'][:UCAP]
        es = [e for e in es if e[6] != 'u']
        # රූප විවිධත්වය: එකම රූපයෙන් 3කට වඩා නොගනී
        cnt, n = defaultdict(int), 0
        for e in es:
            if n >= CAP[lay]: break
            if cnt[e[4]] >= 3: continue
            cnt[e[4]] += 1; n += 1; keep.append((lay, e))
    row = []
    for lay, e in sorted(keep, key=lambda x: ('u' != x[1][6], 'matbs'.index(x[0]), -x[1][-1])):
        if e[3] not in hid: hid[e[3]] = len(heads); heads.append(e[3])
        row.append([e[0], e[1], e[2], hid[e[3]], e[4], e[5], e[6]])
    shard[h(k)][k] = row; total += len(row)

# ---------------- DPD: අර්ථයෙන් අර්ථයට අටුවා, සමාන පද, උදාහරණ ----------------
heads_d = {}
for f in sorted((DPD / 'db/backup_tsv').glob('dpd_headwords_part_*.tsv')):
    for r in csv.reader(f.open(newline='', encoding='utf-8'), delimiter='\t'):
        if r[0] == 'id': cols = r
        else: x = dict(zip(cols, r)); heads_d[int(x['id'])] = x
SKIP = {'idiom', 'root', 'letter', 'suffix', 've', 'abbrev', 'cs'}
cl = lambda s: re.sub(r' \d.*$', '', s)
order = sorted((x for x in heads_d.values() if x['pos'] not in SKIP and ' ' not in cl(x['lemma_1'])), key=lambda x: (cl(x['lemma_1']), int(x['id'])))
assert len(order) == len(recs) and all(cl(o['lemma_1']) == r[0] for o, r in zip(order, recs)), 'build_padakosa.py නැවත ධාවනය කරන්න'
def txt(s): return re.sub(r'[ \t]+', ' ', re.sub(r'</?[^>]+>', '', s)).strip()
ext = []
for x in order:
    com = '' if x['commentary'].strip() in ('-', '') else txt(x['commentary'])
    ex, so = txt(x['example_1']), ' '.join(y for y in (x['source_1'], x['sutta_1']) if y)
    if len(ex) > 260: ex = ''
    r = [com, x['synonym'], x['antonym'], ex, so if ex else '', txt(x['sanskrit'])]
    while r and not r[-1]: r.pop()
    ext.append(r or 0)

for f in OUT.glob('*.js'): f.unlink()
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
C1 = '// ඡට්ඨසඞ්ගායනා පාඨය (CST) © Vipassana Research Institute — tipitaka.org ; වාණිජ නොවන භාවිතයට — tools/build_atthakatha.py\n'
C2 = '// Digital Pāḷi Dictionary (DPD) © Bodhirasa Bhikkhu — CC BY-NC-SA 4.0 — tools/build_atthakatha.py\n'
(OUT / 'index.js').write_text(C1 + 'window.AtthakathaIndex=' + dump({'n': NSH, 'books': [BOOKS[f] for f in FILES], 'heads': heads}) + ';\n', encoding='utf-8')
for i, d in enumerate(shard): (OUT / f'at_{i:02d}.js').write_text(C1 + f'(window.AtthakathaData=window.AtthakathaData||{{}})[{i}]=' + dump(d) + ';\n', encoding='utf-8')
for i in range(0, len(ext), XSH): (OUT / f'px_{i // XSH:02d}.js').write_text(C2 + f'(window.PadaKosaExt=window.PadaKosaExt||{{}})[{i // XSH}]=' + dump(ext[i:i + XSH]) + ';\n', encoding='utf-8')
mb = lambda p: round(sum(f.stat().st_size for f in OUT.glob(p)) / 1e6, 1)
print('entries', total, 'keys', len(E), 'heads', len(heads), dict(stat)); print('MB: at', mb('at_*'), 'px', mb('px_*'), 'index', mb('index.js'))
