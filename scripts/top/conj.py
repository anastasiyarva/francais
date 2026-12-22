"""Собирает src/data/conj.json: формы всех глаголов из 3000 частых слов.
Формы: french-verbs-lefff (Apache-2.0, на основе Lefff). Сверка: Lexique 3.83.
  python3 scripts/top/conj.py conjugations.json Lexique383.tsv"""
import csv, json, sys, re, collections, copy
C = json.load(open(sys.argv[1])); T = json.load(open('src/data/top3000.json'))['w']
EXTRA = [("s'appeler", 'называться (меня зовут)'), ('se laver', 'мыться, умываться'), ('se sentir', 'чувствовать себя'), ('se rappeler', 'вспоминать'), ('se préparer', 'готовиться, собираться'), ('se perdre', 'заблудиться')]
ETRE = set('aller venir revenir devenir redevenir parvenir intervenir provenir survenir partir repartir arriver rester naître mourir tomber retomber entrer rentrer sortir ressortir monter remonter descendre redescendre retourner passer'.split())
fut = ['ai', 'as', 'a', 'ons', 'ez', 'ont']; imp = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient']
C['pouvoir']['P'][0] = 'peux'
A = C['asseoir']; A['P'] = 'assieds assieds assied asseyons asseyez asseyent'.split(); A['S'] = 'asseye asseyes asseye asseyions asseyiez asseyent'.split(); A['I'] = ['assey' + x for x in imp]
A['F'] = ['assiér' + x for x in fut]; A['C'] = ['assiér' + x for x in imp]; A['Y'] = ['NA', 'assieds', 'NA', 'asseyons', 'asseyez', 'NA']; A['G'] = ['asseyant']
for v, d in C.items():
    if v.endswith('ayer'):  # paie и paye верны оба, берем более частое paie
        st = v[:-3]
        for k, i in (('P', (0, 1, 2, 5)), ('S', (0, 1, 2, 5)), ('Y', (1,)), ('F', range(6)), ('C', range(6))):
            for j in i: d[k][j] = d[k][j].replace(st + 'ye', st + 'ie').replace(st + 'ie', st + 'ie')
for k in C['sortir']: C['ressortir'][k] = [('res' + x if x not in (None, 'NA') else x) for x in C['sortir'][k]]
C['résoudre']['K'] = ['résolu', 'résolus', 'résolue', 'résolues']; C['taire']['P'][2] = 'tait'; C['luire']['K'] = ['lui'] * 4
for k in 'PIFCSJ': C['pleuvoir'][k][5] = None
KEY = {'ind:pre': 'P', 'ind:imp': 'I', 'ind:fut': 'F', 'cnd:pre': 'C', 'sub:pre': 'S', 'ind:pas': 'J', 'imp:pre': 'Y'}
PN = {'1s': 0, '2s': 1, '3s': 2, '1p': 3, '2p': 4, '3p': 5}
L = collections.defaultdict(lambda: collections.defaultdict(dict))
for r in csv.DictReader(open(sys.argv[2], encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE):
    if r['cgram'] not in ('VER', 'AUX'): continue
    v = float(r['freqfilms2'] or 0) + float(r['freqlivres'] or 0)
    for x in r['infover'].split(';'):
        p = x.split(':')
        if len(p) == 3 and ':'.join(p[:2]) in KEY and p[2] in PN: L[r['lemme']][(KEY[':'.join(p[:2])], PN[p[2]])][r['ortho']] = v
        elif x.startswith('par:pas'): L[r['lemme']][('K', 0)][r['ortho']] = v
out, bad, cmp_ = [], [], 0
seen = set()
for inf, ru, ref in [(w[0], w[1], i) for i, w in enumerate(T) if w[2] == 'v'] + [(a, b, -1) for a, b in EXTRA]:
    if inf == "s'en ficher" or inf in seen: continue
    seen.add(inf); b = re.sub(r"^(se |s')", '', inf); d = C[b]; refl = b != inf
    if ref < 0: ref = next((i for i, w in enumerate(T) if w[0] == b), 2999)
    g = lambda k, n=6: [('' if x in (None, 'NA') else x) for x in (d.get(k) or [''] * n)]
    row = {k: g(k) for k in 'PIFCSJY'}; K = g('K', 4); G = (d.get('G') or [''])[0]
    for (k, i), fs in L[b].items():
        if k == 'K':
            if fs and max(fs.values()) > 1: cmp_ += 1; (set(K) & {max(fs, key=fs.get)}) or bad.append((b, k, K, max(fs, key=fs.get)))
            continue
        f = row[k][i]
        if f and fs and max(fs.values()) > .3:
            cmp_ += 1
            if f not in fs: bad.append((b, k, i, f, max(fs, key=fs.get)))
    out.append([inf, ru, ref + 1, 'e' if refl or b in ETRE else 'a'] + [' '.join(x or '-' for x in row[k]) for k in 'PIFCSJY'] + [' '.join(x or '-' for x in K), G])
print(len(out), 'сверено форм', cmp_, 'расхождений', len(bad)); [print(x) for x in bad]
json.dump(out, open('src/data/conj.raw.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# звуки: espeak по одному слову; в приложение попадут только те, где правила чтения ошибаются
import logging, espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
ws = sorted({x for r in out for f in r[4:] for x in f.split() if x != '-'})
log = logging.getLogger('x'); log.setLevel(logging.ERROR)
p3 = {r[i].split()[5] for r in out for i in range(4, 10) if r[i].split()[5].endswith('ent')} - {x for r in out for x in r[5].split() + r[7].split()}
ip = phonemize([w[:-2] if w in p3 else w for w in ws], language='fr-fr', backend='espeak', with_stress=True, language_switch='remove-flags', strip=True, logger=log)
NOUN = {w[0].split(' ')[-1] for w in T if w[2] != 'v'}
json.dump({w: i for w, i in zip(ws, ip) if w not in NOUN}, open(sys.argv[3], 'w'), ensure_ascii=False)
