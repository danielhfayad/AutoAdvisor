"""Extract matching inspection counts for research only. Never write to AAS."""
import csv
import hashlib
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
digest = hashlib.sha256(source.read_bytes()).hexdigest()
if digest != 'd4bbbe180b0c66b0e0ca156a2decd5af7654b04f2b82037400453bac59216b2a':
    raise ValueError("Review changed inspection file and method before refreshing")

def load(name):
    return json.loads((root/'data'/name).read_text())

catalog = load('cars.json') + load('pilot.json')
years = load('years.json')
lookup = {(c['make'].upper(),c['model'].upper()):c['id'] for c in catalog}
matches = {}
with source.open(encoding='utf-8-sig') as stream:
    next(stream)
    for row in csv.DictReader(stream):
        key = lookup.get((row['make'],row['model']))
        year = row['year']
        if year not in years.get(key,{}):
            continue
        n, failures = int(row['ready']), int(row['computer_failures'])
        if not 0 <= failures <= n <= int(row['tests']) or n == 0:
            raise ValueError((key,year))
        if abs(failures*100/n - float(row['rate_percent'])) > .005001:
            raise ValueError((key,year,'rate'))
        if year in matches.setdefault(key,{}):
            raise ValueError((key,year,'duplicate'))
        matches[key][year] = dict(ready=n, failed=failures)
out = dict(source="When Cars Fail, Numbers Publishing, method-verdicts.csv v1.2",
           url="https://whencarsfail.com/data/",license="https://creativecommons.org/licenses/by/4.0/",
           sha256=digest, scope="2025 NJ first noncommercial tests, engine/emissions only. Filtered to exact catalog names and years, fields reduced. Excluded from AAS.",
           inspections=matches)
(root/'research'/'inspections.json').write_text(json.dumps(out,indent=2,sort_keys=True)+'\n')
print(len(matches), sum(map(len,matches.values())), min(y for m in matches.values() for y in m),max(y for m in matches.values() for y in m))
