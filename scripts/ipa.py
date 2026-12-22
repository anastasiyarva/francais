"""Фонетическая запись всех фраз (espeak-ng, французский). Запускать при изменении текстов:
  npx tsx scripts/phrases.ts && pip install espeakng-loader phonemizer-fork && python3 scripts/ipa.py
Чего нет в списке, приложение произносит по правилам чтения само (src/lib/translit.ts)."""
import json, logging, espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
log = logging.getLogger('x'); log.setLevel(logging.ERROR)
P = json.load(open('scripts/phrases.json', encoding='utf-8'))
ks = list(P)
out = phonemize([P[k].replace('’', "'") for k in ks], language='fr-fr', backend='espeak', with_stress=True, language_switch='remove-flags', strip=True, logger=log)
json.dump(dict(zip(ks, out)), open('src/data/ipa.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(ks), 'chars:', sorted(set(''.join(out))))
