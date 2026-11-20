"""Build Sou Matome study records from local index OCR and a local JMdict.

Only exact dictionary headwords are admitted. Raw OCR remains outside dist.
The generated, inspectable source JSON is the website's content source.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path


def rows(data):
    words = sorted((w for line in data['lines'] for w in line['words']), key=lambda w: w['y'] + w['height'] / 2)
    result = []
    for word in words:
        center = word['y'] + word['height'] / 2
        if result and abs(result[-1][0] - center) < 14:
            result[-1][1].append(word)
        else:
            result.append([center, [word]])
    return [(y, sorted(words, key=lambda w: w['x'])) for y, words in result]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ocr', type=Path, required=True)
    parser.add_argument('--dictionary', type=Path, required=True)
    parser.add_argument('--lessons', type=Path, required=True)
    args = parser.parse_args()
    dictionary = json.loads(args.dictionary.read_text(encoding='utf-8'))
    lookup = {}
    for item in dictionary['words']:
        for kanji in item['kanji']:
            if any(tag in kanji['tags'] for tag in ['sK', 'rK']):
                continue
            lookup.setdefault(kanji['text'], []).append(item)
    accepted, rejected = {}, []
    for path in sorted(args.ocr.glob('*.json')):
        data = json.loads(path.read_text(encoding='utf-8-sig'))
        for y, row in rows(data):
            # The serial number and single-kanji heading occupy the left gutter.
            text = ''.join(w['text'] for w in row if w['x'] > 110)
            if not any(w['height'] >= 27 for w in row) or not re.search(r'[\u4e00-\u9fff]', text):
                continue
            match = re.match(r'([\u3041-\u30fa\u4e00-\u9fff々ー]+?)[・.\s]*(\d[\d.,]*)$', text)
            if not match:
                rejected.append({'indexPage': data['pdfPage'], 'text': text, 'reason': 'unreadable headword/page'})
                continue
            word, refs = match.groups()
            pages = [int(p) for p in re.findall(r'\d+', refs)]
            if not all(12 <= p <= 138 for p in pages) or word not in lookup or len(word) < 2:
                rejected.append({'indexPage': data['pdfPage'], 'text': text, 'reason': 'no exact dictionary match or lesson page'})
                continue
            # Prefer common lexical records to obscure homographs. The bank is
            # word practice; standalone character readings are outside its scope.
            records = sorted(lookup[word], key=lambda record: (
                not any(k['common'] and k['text'] == word for k in record['kanji']),
                not any(k['common'] for k in record['kana'])))
            readings, meanings = [], []
            for record in records:
                for kana in sorted(record['kana'], key=lambda kana: not kana['common']):
                    if kana['appliesToKanji'] != ['*'] and word not in kana['appliesToKanji']:
                        continue
                    if any(tag in kana['tags'] for tag in ['sk', 'ok', 'rk']):
                        continue
                    if kana['text'] not in readings:
                        readings.append(kana['text'])
                for sense in record['sense']:
                    if sense['appliesToKanji'] != ['*'] and word not in sense['appliesToKanji']:
                        continue
                    if any(tag in sense['misc'] for tag in ['arch', 'obs', 'rare']):
                        continue
                    for gloss in sense['gloss']:
                        if gloss['lang'] == 'eng' and gloss['text'] not in meanings:
                            meanings.append(gloss['text'])
                    if meanings:
                        break
                if readings and meanings:
                    break
            if not readings or not meanings:
                continue
            entry = accepted.setdefault(word, {'id': 'sk-' + hashlib.sha256(word.encode()).hexdigest()[:12],
                'word': word, 'readings': readings, 'meanings': meanings[:3], 'pages': [], 'indexPages': []})
            entry['pages'] = sorted(set(entry['pages'] + pages))
            entry['indexPages'] = sorted(set(entry['indexPages'] + [data['pdfPage']]))
    lesson_texts = {json.loads(p.read_text(encoding='utf-8-sig'))['pdfPage'] - 1:
        ''.join(json.loads(p.read_text(encoding='utf-8-sig'))['text'].split())
        for p in args.lessons.glob('*.ja.json')}
    for word in list(accepted):
        entry = accepted[word]
        verified = [p for p in entry['pages'] if word in lesson_texts.get(p, '')]
        if not verified:
            rejected.append({'word': word, 'pages': entry['pages'], 'indexPages': entry['indexPages'],
                             'reason': 'exact headword not corroborated by OCR on the referenced lesson page'})
            del accepted[word]
        else:
            entry['pages'] = verified
    entries = sorted(accepted.values(), key=lambda e: (e['pages'][0], e['word']))
    root = Path(__file__).resolve().parent.parent
    out = root / 'docs' / 'kanji'
    out.mkdir(parents=True, exist_ok=True)
    source = {'schemaVersion': 1, 'sourceTitle': '日本語総まとめ N2 漢字',
              'dictionary': 'JMdict / jmdict-eng ' + dictionary['version'], 'entries': entries}
    (out / 'bank.json').write_text(json.dumps(source, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (out / 'ocr-review.json').write_text(json.dumps(rejected, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'entries': len(entries), 'rejectedRows': len(rejected),
                      'weeks': {week: sum(any(12 + (week-1)*16 <= p < 28+(week-1)*16 for p in e['pages']) for e in entries) for week in range(1,9)}}))


if __name__ == '__main__':
    main()
