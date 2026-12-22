"""Собирает src/data/top3000.json.
Порядок слов: Lexique 3.83 (lexique.org, CC BY-SA 4.0), частоты лемм: 3/4 субтитры фильмов, 1/4 книги.
Переводы: scripts/top/1.txt, 2.txt, 3.txt (lemme[>как показать]=перевод). Примеры: фразы самого приложения.
  npx tsx scripts/top/sentences.ts sent.json && python3 scripts/top/build.py Lexique383.tsv sent.json"""
import csv, json, sys, re, collections, logging, os, espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
D = os.path.dirname(os.path.abspath(__file__))
fl = lambda x: float(x or 0)
P = collections.defaultdict(lambda: collections.defaultdict(float)); G = collections.defaultdict(collections.Counter)
F = collections.defaultdict(lambda: collections.defaultdict(float)); FEM = collections.defaultdict(lambda: collections.defaultdict(float)); own = collections.defaultdict(lambda: collections.defaultdict(float))
tot = 0
for r in csv.DictReader(open(sys.argv[1], encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE):
    v = fl(r['freqfilms2']) * .75 + fl(r['freqlivres']) * .25; tot += v
    l, o, p = r['lemme'], r['ortho'], r['cgram'].split(':')[0]
    if p == 'AUX': p = 'VER'
    if l == 'suivre' and o == 'suis': continue  # это почти всегда être
    P[l][p] += v; F[l][o] += v; own[o][l] += v
    if p == 'NOM' and r['genre']: G[l][r['genre']] += v
    if p in ('ADJ', 'NOM') and r['genre'] == 'f' and r['nombre'] in ('s', ''): FEM[l][(p, o)] += v
rows = []
for f in '123':
    for ln in open(f'{D}/{f}.txt', encoding='utf-8'):
        if '=' not in ln: continue
        k, ru = ln.strip().split('=', 1); l, _, d = k.partition('>')
        rows.append([sum(P[l].values()), l, d, ru])
rows.sort(key=lambda r: -r[0])
NOART = set('bonjour bonsoir salut adieu madame monsieur mademoiselle maman papa minuit midi bienvenue janvier février mars avril mai juin juillet août septembre octobre novembre décembre dieu grand-chose pardon russe arabe imbécile domestique rebelle maudit japonais calme suspect franc creux trouble indien bourgeois écrit chinois merde putain gay sexy volontaire'.split())
ASP = ('hasard', 'héros', 'haine', 'hauteur', 'honte', 'haut', 'hall', 'hâte', 'hanche', 'hors', 'huit', 'onze')
S = [[*ln.strip().split('=', 1), -5] for ln in open(f'{D}/extra.txt', encoding='utf-8') if '=' in ln] + json.load(open(sys.argv[2]))
FUNC = set('mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs ce cet cette ces quel quelle quels quelles quoi quelque quelques aucun aucune plusieurs certaines certains chaque tout toute tous tel deux trois quatre cinq six sept huit neuf dix onze douze quinze seize vingt trente quarante cinquante cent mille ok'.split())
NOFEM = set('chat chien cochon con prêtre canard ours loup lion précédent disparu'.split())
tok = lambda s: re.findall(r"[a-zàâçéèêëîïôûùüÿœ]+(?:-[a-zàâçéèêëîïôûùüÿœ]+)*", s.lower().replace('oe', 'œ'))
idx = collections.defaultdict(list)
for i, (fr, ru, pen) in enumerate(S):
    n = len(tok(fr))
    if 2 <= n <= 10 and len(fr) < 62:
        for t in set(tok(fr)): idx[t].append((abs(n - 5) + pen, i))
out, seen, forms_seen, warn = [], set(), set(), []
for fq, l, d, ru in rows:
    p = max(P[l], key=P[l].get) if P[l] else ''
    g = ''; fem = ''
    if p == 'NOM' and G[l] and l not in NOART: g = G[l].most_common(1)[0][0]
    if g and len(G[l]) == 2 and min(G[l].values()) > .12 * sum(G[l].values()): g = 'm'
    if d.startswith('la '): g = 'f'
    if d.startswith('le '): g = 'm'
    if d.startswith("l'"): g = 'f' if l in ('aide', 'ombre', 'orange', 'oeuvre') else 'm'
    if d.startswith(('les ', 'se ', "s'")) or ',' in d: g = ''
    fr = d or l
    if not d and g:
        el = re.match(r'[aàâeéèêiîoôuœhy]', l) and l not in ASP
        fr = ("l'" if el else 'la ' if g == 'f' else 'le ') + l
    fr = re.sub(r'oe(?=[ui])', 'œ', fr)
    if not d and FEM[l] and (p == 'ADJ' or (p == 'NOM' and g == 'm')):
        c = {o: v for (q, o), v in FEM[l].items() if q == p}
        if c:
            o = max(c, key=c.get)
            if o != l and l not in NOFEM and c[o] > .02 * sum(P[l].values()): fem = o
    if fr in seen: continue
    seen.add(fr)
    if p == 'NOM' and re.search(r'(ый|ий|ой)\b', ru.split(';')[0].split(',')[0]): warn.append(f'{fr}={ru}')
    fs = [o for o, v in F[l].items() if v >= .15 and max(own[o], key=own[o].get) == l and o != l]
    ex = -1
    c = sorted(x for o in [l] + fs if max(own[o], key=own[o].get) == l for x in idx.get(o.replace('oe', 'œ'), []))
    if c: ex = c[0][1]
    pos = 'n' if p == 'NOM' and g else 'v' if p == 'VER' else 'a' if p == 'ADJ' and not l.endswith('!') and l not in FUNC else 'o'
    out.append([fr, ru, pos + g if pos == 'n' else pos, fem, ex, ' '.join(o for o in fs if o not in forms_seen), fq])
    forms_seen.update(fs)
    if len(out) == 3000: break
log = logging.getLogger('x'); log.setLevel(logging.ERROR)
ipa = phonemize([r[0] for r in out], language='fr-fr', backend='espeak', with_stress=True, language_switch='remove-flags', strip=True, logger=log)
bad = re.compile('[ðɹɜɒʊɪ]|iː|uː|ɑː')
ipa = ['' if bad.search(x) else x.replace('ː', '') for x in ipa]
used = sorted({r[4] for r in out if r[4] >= 0}); re_ = {o: i for i, o in enumerate(used)}
cov, c, n = [], 0, 0
for r in out: r[4] = re_.get(r[4], -1); c += r.pop(); n += 1; cov += [round(100 * c / tot, 1)] if n % 100 == 0 else []
json.dump({'cov': cov, 'ex': [S[i][:2] for i in used], 'w': [r[:4] + [i] + r[4:] for r, i in zip(out, ipa)]}, open(f'{D}/../../src/data/top3000.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'с примером', sum(r[4] >= 0 for r in out), 'первые 300 с примером', sum(r[4] >= 0 for r in out[:300]), cov[:3], cov[-1])
print('ADJ?', '; '.join(warn)); print('без примера', ' '.join(r[0] for r in out[:400] if r[4] < 0))
print('fem', ' '.join(f'{r[0]}/{r[3]}' for r in out if r[3])[:6000])
