#!/usr/bin/env python3
"""Builds public/riwayat/*.js and fonts from a checkout of https://github.com/quran-ws/quran-text (CC BY 4.0; the
Quranic text and fonts are King Fahd Complex (KFGQPC) material, used under the Complex's published usage terms).
Usage: python3 tools/build-riwayat.py /path/to/quran-text"""
import json, sys, os
from fontTools.ttLib import TTFont
src = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', 'public', 'riwayat')
os.makedirs(out, exist_ok=True)
amap = json.load(open(os.path.join(src, 'data/ayah-map.json')))['ayahs']
FONTS = {'warsh':'UthmanicWarsh-v-3.0','qalun':'UthmanicQaloun-v-3.0','duri':'UthmanicDouri-V20','shubah':'UthmanicShubah-v-3.0','bazzi':'UthmanicBazzi-v-3.0','susi':'UthmanicSousi-v-3.0'}
for rid, font in FONTS.items():
    m = json.load(open(os.path.join(src, 'data/mushaf/%s.json' % rid)))
    words, types = m['words'], m['mark_types']
    before, after = {}, {}
    for wi, ti in m['marks']:
        (before if types[ti]['side'] == 'before' else after).setdefault(wi, []).append(types[ti]['sign'])
    def word(i):
        return ''.join(s + ' ' for s in before.get(i, [])) + words[i] + ''.join(after.get(i, []))
    starts = m['ayah_starts'] + [len(words)]
    verses = []
    for s in m['surahs']:
        verses.append([' '.join(word(i) for i in range(starts[s['first_ayah'] + k], starts[s['first_ayah'] + k + 1])) for k in range(s['ayah_count'])])
    # reverse map: edition ayah -> list of Hafs ayahs it covers
    rev = {}
    for e in amap:
        x = e[rid]
        if x['relation'] == 'unnumbered' or x['ayah'] == 0: continue
        for a in range(x['ayah'], (x.get('ayah_last') or x['ayah']) + 1):
            rev.setdefault((x['surah'], a), []).append(e['ayah'] if e['surah'] == x['surah'] else (e['surah'], e['ayah']))
    mp = []
    for si, s in enumerate(m['surahs']):
        row = []
        for a in range(1, s['ayah_count'] + 1):
            hs = rev.get((s['number'], a), [])
            row.append([min(hs), max(hs)] if hs else [0, 0])
        mp.append(row)
    meta = {'id': rid, 'name': m['mushaf']['name_en'], 'ar': m['mushaf']['name_ar'], 'qiraah': m['mushaf']['qiraah_en'], 'qiraahAr': m['mushaf']['qiraah_ar'],
            'counting': m['counting']['system_name_en'], 'font': font, 'words': m['mushaf']['word_count'], 'sha256': m['provenance']['text']['sha256']}
    with open(os.path.join(out, rid + '.js'), 'w', encoding='utf-8') as f:
        f.write('/* %s (%s). Text: King Fahd Glorious Quran Printing Complex (KFGQPC), via quran-ws/quran-text (CC BY 4.0). Verses are in this riwayah\'s own numbering; map gives the Hafs verse range each one covers. */\n' % (meta['name'], meta['qiraah']))
        f.write('window.RIWAYA=' + json.dumps({'meta': meta, 'v': verses, 'map': mp}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    t = TTFont(os.path.join(src, 'data/fonts/%s.ttf' % font)); t.flavor = 'woff2'; t.save(os.path.join(out, font + '.woff2'))
    print(rid, sum(len(x) for x in verses), 'verses', os.path.getsize(os.path.join(out, rid + '.js')) // 1024, 'KB')
