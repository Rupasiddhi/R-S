#!/usr/bin/env python3
"""පද විග්‍රහ දත්ත (data/9_padakosa/) ගොඩනැඟීම.

මූලාශ්‍රය: Digital Pāḷi Dictionary (DPD) — https://github.com/digitalpalidictionary/dpd-db
           © Bodhirasa Bhikkhu, CC BY-NC-SA 4.0. සිංහල තේරුම්: එම repo එකේ "dpd sinhala 1.2.xlsx".
භාවිතය:   git clone --depth 1 https://github.com/digitalpalidictionary/dpd-db
           pip install openpyxl ; python3 tools/build_padakosa.py <dpd-db path>

ප්‍රතිදානය: core.js   — සියලු ප්‍රකෘති + රටා + ධාතු (පළමු විග්‍රහයේදී පූරණය)
            pk_NN.js  — තේරුම් හා නිරුක්ති, SHARD ප්‍රවිෂ්ට බැගින් (අවශ්‍ය විටම පූරණය)
"""
import csv, json, math, re, sys
from pathlib import Path
import openpyxl

csv.field_size_limit(10 ** 9)
SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / 'data' / '9_padakosa'
SHARD = 1500
CREDIT = '// Digital Pāḷi Dictionary (DPD) © Bodhirasa Bhikkhu — CC BY-NC-SA 4.0 — tools/build_padakosa.py මගින් සකස් කළේ\n'

CONS = dict(zip('ක ඛ ග ඝ ඞ ච ඡ ජ ඣ ඤ ට ඨ ඩ ඪ ණ ත ථ ද ධ න ප ඵ බ භ ම ය ර ල ව ස හ ළ'.split(),
                'k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v s h ḷ'.split()))
VOW = dict(zip('අ ආ ඉ ඊ උ ඌ එ ඔ'.split(), 'a ā i ī u ū e o'.split()))
SIGN = dict(zip(['ා', 'ි', 'ී', 'ු', 'ූ', 'ෙ', 'ො'], 'ā i ī u ū e o'.split()))


def roman(s):
    s = re.sub('[\u200b-\u200d]', '', s)
    out, i = '', 0
    while i < len(s):
        c, n = s[i], s[i + 1:i + 2]
        if c in CONS:
            out += CONS[c]
            if n in SIGN: out += SIGN[n]; i += 1
            elif n == '්': i += 1
            else: out += 'a'
        elif c in VOW: out += VOW[c]
        elif c == 'ං': out += 'ṃ'
        else: out += c
        i += 1
    return out


def clean_lemma(s): return re.sub(r' \d.*$', '', s)
def tidy(s): return re.sub(r'\s+', ' ', re.sub(r'</?[bi]>', '', s or '')).strip()


heads = []
for f in sorted((SRC / 'db/backup_tsv').glob('dpd_headwords_part_*.tsv')):
    with f.open(newline='', encoding='utf-8') as fh:
        for r in csv.reader(fh, delimiter='\t'):
            if r[0] == 'id': cols = r
            else: heads.append(dict(zip(cols, r)))

# සිංහල තේරුම් — id සමඟ පදයද ගැළපෙන ඒවා පමණි; '✗' (ප්‍රතික්ෂේපිත) හැර
sinhala, dropped = {}, 0
wb = openpyxl.load_workbook(SRC / 'archive/db/sinhala/dpd sinhala 1.2.xlsx', read_only=True)
by_id = {int(h['id']): h for h in heads}
for r in wb.active.iter_rows(min_row=2, values_only=True):
    if not r[0] or int(r[0]) not in by_id or r[5] == '✗' or not r[4]: continue
    h = by_id[int(r[0])]
    if clean_lemma(roman(r[1])).strip() != clean_lemma(h['lemma_1']):
        dropped += 1
        continue
    sinhala[int(r[0])] = (tidy(r[4]), 1 if r[5] == '✓' else 0)

SKIP_POS = {'idiom', 'root', 'letter', 'suffix', 've', 'abbrev', 'cs'}
heads = [h for h in heads if h['pos'] not in SKIP_POS and ' ' not in clean_lemma(h['lemma_1'])]
heads.sort(key=lambda h: (clean_lemma(h['lemma_1']), int(h['id'])))

pats, tpl = [], {}
for f in sorted((SRC / 'db/inflections/templates').glob('*.tsv')):
    rows = [l.split('\t') for l in f.read_text(encoding='utf-8').rstrip('\n').split('\n')]
    pats.append(f.stem)
    # [ending, grammar] යුගල
    cells = []
    for r in rows[1:]:
        for i in range(1, len(r) - 1, 2):
            if r[i].strip(): cells.append([r[i + 1].strip(), r[i].split(', ')])
    tpl[f.stem] = cells
pidx = {p: i for i, p in enumerate(pats)}

# ශබ්දකෝෂ ශීර්ෂ රූපය (gacchanta, guṇavant …) විභක්ති රූපයක් නොවන රටා සඳහා 'citation' අන්තය
cite = {}
for h in heads:
    st, lem = h['stem'], clean_lemma(h['lemma_1'])
    if h['pattern'] in tpl and st[:1] not in '!-' and lem.startswith(st.replace('*', '')):
        cite.setdefault(h['pattern'], {}).setdefault(lem[len(st.replace('*', '')):], 0)
        cite[h['pattern']][lem[len(st.replace('*', '')):]] += 1
for p, c in cite.items():
    have = {e for _, es in tpl[p] for e in es}
    irregular = any(h['stem'] == '*' and h['pattern'] == p for h in heads)
    es = [e for e in c if e not in have and (c[e] >= 2 or irregular or len(c) == 1)]
    if p.startswith('ant '): es += ['antu', 'anta']
    if es: tpl[p].append(['citation', sorted(set(es) - have)])

lines, recs = [], []
for h in heads:
    lemma = clean_lemma(h['lemma_1'])
    try: n = sum(json.loads(h['freq_data'])['CstFreq'])
    except Exception: n = 0
    fr = min(9, int(math.log(n + 1, 4)))
    st, pat = h['stem'], h['pattern']
    if st.startswith('!'): stem, p = lemma, -2          # තනි රූපයක් පමණි
    elif st in ('-', '') or pat not in pidx: stem, p = lemma, -1   # අව්‍යය / සන්ධි
    else: stem, p = st.replace('*', ''), pidx[pat]
    lines.append(f'{stem},{p},{fr}')
    si, ok = sinhala.get(int(h['id']), ('', 0))
    con = '\n'.join(re.sub(r'(\s*\+)+\s*$', '', tidy(x)) for x in h['construction'].split('\n') if tidy(x))
    rec = [lemma, h['pos'], tidy(h['grammar']), si, ok,
           tidy(h['meaning_1'] or h['meaning_2']), tidy(h['meaning_lit']),
           h['root_key'], h['root_sign'], tidy(h['root_base']), con,
           h['derivative'], h['suffix'], h['phonetic'].strip().replace('\r', ''), h['compound_type'],
           h['compound_construction'].strip(), h['verb'], h['derived_from'], h['trans']]
    while rec and rec[-1] in ('', 0): rec.pop()
    recs.append(rec)

roots = {}
for r in csv.DictReader((SRC / 'db/backup_tsv/dpd_roots_part_001.tsv').open(newline='', encoding='utf-8'), delimiter='\t'):
    dhatu, pali = '', ''
    bare = re.sub(r'[√ \d.]', '', r['root'])
    for a in ('dhatupatha', 'dhatumanjusa', 'dhatumala'):
        d, m = r[a + '_root'].strip(), r[a + '_pali'].strip()
        if d in ('', '-') or not m or m == '-': continue
        d = re.split(r'[ ,]', d)[0]
        if not pali: pali = m
        # ධාතු පාඨයේ අන්ත ස්වරය සහිත රූපය (paca, isu, rudhi …)
        if not dhatu and d[:-1] == bare and d[-1] in 'aiuī': dhatu = d
    roots[r['root']] = [int(r['root_group'] or 0), r['root_sign'], tidy(r['root_meaning']), dhatu, pali]

for f in OUT.glob('*.js'): f.unlink()
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
core = {'shard': SHARD, 'pats': pats, 'tpl': tpl, 'roots': roots, 'idx': '\n'.join(lines)}
(OUT / 'core.js').write_text(CREDIT + 'window.PadaKosaCore=' + dump(core) + ';\n', encoding='utf-8')
n = 0
for i in range(0, len(recs), SHARD):
    k = i // SHARD
    (OUT / f'pk_{k:02d}.js').write_text(CREDIT + f'(window.PadaKosaData=window.PadaKosaData||{{}})[{k}]=' + dump(recs[i:i + SHARD]) + ';\n', encoding='utf-8')
    n += 1
print(f'{len(recs)} entries, {n} shards, sinhala {sum(1 for r in recs if len(r) > 3 and r[3])} (checked {sum(1 for r in recs if len(r) > 4 and r[4])}), mismatched ids dropped {dropped}, roots {len(roots)}')
print('size MB', round(sum(f.stat().st_size for f in OUT.glob('*.js')) / 1e6, 1), 'core', round((OUT / 'core.js').stat().st_size / 1e6, 2))
