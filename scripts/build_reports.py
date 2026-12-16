"""Build the public model-year snapshot from sanitized NHTSA extracts (DATA-SOURCES.md)."""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"


def key(value):
    return re.sub('[^A-Z0-9]', '', value.upper())


def family(make, model):
    for suffix in ('IFORCEMAXHYBRID','FHEV','MHEV','PHEV','HYBRID'):
        if model.endswith(suffix):
            model = model[:-len(suffix)]
            break
    aliases = {
        ('TOYOTA','86'): 'GR86',
        ('TOYOTA','SUPRA'): 'GRSUPRA',
        ('CHEVROLET','SUBURBAN1500'): 'SUBURBAN',
        ('CHEVROLET','CORVETTECOUPE'): 'CORVETTE',
        ('CHEVROLET','CORVETTECONVERTIBLE'): 'CORVETTE',
        ('CHEVROLET','SILVERADO1500'): 'SILVERADO',
        ('MAZDA','MX5'): 'MX5MIATA',
        ('SUBARU','XVCROSSTREK'): 'CROSSTREK',
        ('BMW','330IXDRIVE'): '330I',
        ('MERCEDESBENZ','C3004MATIC'): 'C300',
        ('MERCEDESBENZ','GLC3004MATIC'): 'GLC300',
    }
    if make == 'LEXUS' and re.fullmatch(r'(ES|IS|NX|GX|RX)\d{3}[HTL]?', model):
        return model[:2]
    return aliases.get((make, model), model)


def build(folder, snapshot):
    years = json.loads((DATA/'years.json').read_text())
    cars = json.loads((DATA/'cars.json').read_text()) + json.loads((DATA/'pilot.json').read_text())
    lookup = {(key(c['make']),key(c['model'])): c['id'] for c in cars}
    counts = defaultdict(set)
    components = defaultdict(lambda: defaultdict(set))
    for kind in ['complaints','recalls']:
        with (folder / (kind+'.tsv')).open(encoding='latin1') as rows:
            for row in rows:
                number, make, model, year, component, date = row.strip('\r\n').split('\t')
                make, model = key(make), key(model)
                base = lookup.get((make, family(make, model)))
                if not number.strip() or year not in years.get(base, {}):
                    continue
                counts[base,year,kind].add(number.strip())
                part = component.split(':')[0].strip().title()
                if kind == 'complaints' and part and part not in ('Unknown Or Other','Other','Unknown'):
                    components[base,year][part].add(number.strip())
    out = {}
    for base, records in years.items():
        out[base] = {}
        for year in records:
            parts = [(part,len(ids)) for part,ids in components[base,year].items()]
            out[base][year] = dict(complaints=len(counts[base,year,'complaints']),
                                   recalls=len(counts[base,year,'recalls']),
                                   topics=sorted(parts,key=lambda p:(-p[1],p[0]))[:3])
    (DATA/'reports.json').write_text(json.dumps(dict(asOf=snapshot,models=out),separators=(',',':'))+'\n')


if __name__ == '__main__':
    build(Path(sys.argv[1]), sys.argv[2])
