#!/usr/bin/env python3
"""pitaka.lk පොත් ආකෘතියේ (1.html, 5-1.html …) ග්‍රන්ථයක් → data/18_books/<id>.json
AI සම්බන්ධතාව (api/) සිසුන්ගේ ප්‍රශ්නවලට පිළිතුරු දීමට කියවන්නේ මෙම ගොනුයි. නව පොතක් සඳහා පහත BOOKS වෙත විස්තරයක් එක් කරන්න.
පාඨයේ වචන වෙනස් නොකරයි: HTML ඉවත් කිරීම, වගු හා දෙතීරු පේළි කියවිය හැකි ලෙස තැබීම පමණි.
භාවිතය: python3 -I tools/build_book.py <book-id> <HTML ෆෝල්ඩරය>"""
import html, json, re, sys
from pathlib import Path

BOOKS = {
    'palibhasavatarana-1': {
        'title': 'පාලිභාෂාවතරණය 1', 'title_en': 'Pālibhāsāvataraṇaya, Book One (New Pali Course I)',
        'author': 'පොල්වත්තේ ශ්‍රී බුද්ධදත්ත මහානායක ස්ථවිර', 'level': 'ආරම්භක (beginner)',
        'source': 'https://pitaka.lk/books/palibhashavatharanaya-1/', 'credit': 'ඩිජිටල් පිටපත: pitaka.lk (පාඩම් පිටු 58)',
        'note': 'වාක්‍ය රචනයෙන් පාලිය උගන්වන ආරම්භක පෙළපොතකි; සූත්‍ර ග්‍රන්ථයක් නොවේ. වරනැගීම් හා විභක්ති නම් පාසල් ක්‍රමයට සරල කර ඇත (උදා: කරණ වෙනම පෙළක්). මුද්‍රිත පොතේ වචනමාලාව දෙතීරු බැවින් පේළි කිහිපයක අර්ථ අවට පේළිය සමඟ මිශ්‍ර විය හැක.',
        # 11-4.html තුළ 14 වන පාඩමේ සිට පොතේ අවසානය දක්වා නැවත ඇතුළත් වී ඇත
        'cut': {'11-4': '14'}, 'vocab': {'25-1': 1, '25-2': 0},
    },
}
WS = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t)).replace('\xa0', ' ')).strip()

def table(m):
    halves = [[]]; rows = re.findall(r'<tr[^>]*>(.*?)(?=<tr|</tbody|$)', m.group(1), re.S)
    for r in rows:
        k = 0
        for part in re.split(r'<td class="separator"[^>]*>.*?</td>', r, flags=re.S):
            c = [WS(x) for x in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', part, re.S)]
            while k >= len(halves): halves.append([])
            if any(c): halves[k].append('| ' + ' | '.join(c) + ' |')
            k += 1
    out = list(halves[0])
    for h in halves[1:]: out += h[1:] if h and out and h[0] == out[0] else h     # දකුණු තීරුවේ ශීර්ෂය දෙවරක් නොතබයි
    return '\n\n' + '\n'.join(out) + '\n\n'

def ol(m):
    n = [int((re.search(r'start="(\d+)"', m.group(1)) or [0, 1])[1]) - 1]
    def li(x): n[0] += 1; return f'\n{n[0]}. '
    return '\n' + re.sub(r'<li[^>]*>', li, m.group(2)) + '\n'

def body(s):
    i = s.index('</div>', s.index('class="heading-bar"')) + 6; s = s[i:]
    for stop in ('<nav class="bottom"', '<div class="TOC-container', '<div class="subheadings'):
        if stop in s: s = s[:s.index(stop)]
    s = re.sub(r'<(script|style).*?</\1>', '', s, flags=re.S); s = re.sub(r'\s+', ' ', s)
    s = re.sub(r'<table[^>]*>(.*?)</table>', table, s, flags=re.S); s = re.sub(r'<ol([^>]*)>(.*?)</ol>', ol, s, flags=re.S)
    s = re.sub(r'<br ?/?>|</?(p|div|ul|h\d)[^>]*>|</li>', '\n', s); s = re.sub(r'<li[^>]*>', '\n- ', s)
    s = html.unescape(re.sub(r'<[^>]+>', '', s)).replace('\xa0', ' ')
    s = '\n'.join(re.sub(r'[ \t]+', ' ', l).strip() for l in s.split('\n'))
    s = re.sub(r'\n(අනු මාතෘකා)\s*$', '', s.strip()); s = re.sub(r'\n(\d+\.) *\n+(?=[^\s|])', r'\n\1 ', '\n' + s)
    return re.sub(r'\n{3,}', '\n\n', s).strip()

def vocab(t, one):
    """දෙතීරු වචනමාලාව → පේළියකට එක් වචනයක්. one: මාතෘකා පදය තනි වචනයකි (පාලි)"""
    out = []; prev = -1                                   # prev: වම් තීරුවේ අවසන් වචනයේ ස්ථානය
    for l in t.split('\n'):
        if not l: continue
        p = l.split('=')
        def cut(x):                                       # "අර්ථය. ඊළඟ-පදය" → [අර්ථය, ඊළඟ-පදය]
            x = x.strip(); m = re.match(r'(.*[.;)]|.*\b3)\s+([^.;)]+)$', x)
            if one: m = re.match(r'(.*)\s(\S+)$', x)
            return (m.group(1).strip(), m.group(2).strip()) if m else None
        if len(p) == 3 and (c := cut(p[1])):
            prev = len(out); out += [f'{p[0].strip()} = {c[0]}', f'{c[1]} = {p[2].strip()}']
        elif len(p) == 2 and (c := cut(p[0])) and out and prev >= 0:
            out[prev] += ' ' + c[0]; out.append(f'{c[1]} = {p[1].strip()}')
        elif len(p) == 1 and out and len(l) > 2: out[-1] += ' ' + l
        else: prev = len(out); out.append(l)
    return '\n'.join(out)

def main(bid, src):
    B = BOOKS[bid]; src = Path(src); key = lambda p: [int(x) for x in p.stem.split('-')]
    fs = sorted((p for p in src.glob('*.html') if re.fullmatch(r'\d+(-\d+)*', p.stem)), key=key)
    secs = []; T = {}
    for p in fs:
        s = p.read_text(encoding='utf8'); h = re.search(r'<h[12]>(.*?)</h[12]>', s, re.S)
        T[p.stem] = body(s); secs.append({'id': p.stem, 'title': re.sub(r'(්‍ර)[\u200d්ර]+(?=ක්‍රියා)', r'\1', WS(h.group(1))), 'text': T[p.stem]})
    for a, b in B.get('cut', {}).items():
        x = next(q for q in secs if q['id'] == a); sq = lambda t: re.sub(r'\s+', ' ', t)
        ls = x['text'].split('\n'); heads = [sq(l) for l in T[b].split('\n') if len(l) > 30][:3]
        i = next(i for i, l in enumerate(ls) if any(sq(l)[:28] == q[:28] for q in heads)); t = '\n'.join(ls[:i]).strip(); n = next(q for q in secs if q['id'] == b)['title']
        x['text'] = t[:-len(n)].strip() if t.endswith(n) else t
    for a, one in B.get('vocab', {}).items():
        x = next(q for q in secs if q['id'] == a); x['text'] = vocab(x['text'], one)
    out = {'id': bid, **{k: v for k, v in B.items() if k not in ('cut', 'vocab')}, 'sections': secs}
    dst = Path(__file__).resolve().parent.parent / 'data/18_books'; dst.mkdir(exist_ok=True)
    (dst / f'{bid}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    print(bid, len(secs), 'කොටස්', sum(len(x['text']) for x in secs), 'අකුරු')
    return secs

if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
