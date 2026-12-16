"""Build data/years.json from the three CSV files documented in DATA-SOURCES.md."""
import csv, json, re, sys
from pathlib import Path

def key(s):
    return re.sub('[^a-z0-9]', '', s.lower())

cars = json.load(open('data/cars.json')) + json.load(open('data/pilot.json'))
years = {c['id']: {} for c in cars}
aliases = {'crosstrek':['xvcrosstrek'],'mazda3':['3'], 'mx5miata':['mx5'], 'silverado':['silverado1500'],
           'sierra1500':['sierra'], 'grsupra':['supra'], 'gr86':['86']}
def match(c,name):
    m = key(c['model'])
    n = key(name)
    if not any(n.startswith(t) for t in [m]+aliases.get(m,[])):
        return False
    if m=='cx5' and n.startswith('cx50'):return False
    if m=='impreza' and ('4door' in n or 'wrx' in n):return False
    if m=='forte' and n.startswith('forte5'):return False
    if m=='c300' and 'convertible' in n:return False
    if m=='z' and not re.match(r'^Z( |$)',name): return False
    if m=='mazda3' and n.startswith('3') and not n.startswith(('34door','35door')):return False
    exclude = ['corollacross','crownsignia','broncosport','grandcherokeel','mustangmache','atlascrosssport','priusprime','priusc','priusv','priusplugin','accordcrosstour','roguesport','silveradoev','silverado2500','silverado3500','sierra2500','sierra3500','sierraev','tahoepolice','f150lightning','1500classic']
    if any(n.startswith(t) and m!=t for t in exclude): return False
    if 'cabchassis' in n or 'plugin' in n or 'phev' in n: return False
    if c['body']=='Sedan' and any(t in n for t in ['coupe','2dr','5dr','hatchback']):return False
    if m=='mazda3' and '4door' in n: return False
    if m=='glc300' and 'coupe' in n:return False
    return True

def add(y,make,name,liters,cyl,trans,city,hwy,src,hybrid):
    if not 2015<=int(y)<=2026 or not cyl or not liters:return
    for c in cars:
        if c['make']!=make or not match(c,name):continue
        if c['model']=='Accord' and cyl=='6': cylinder='V6'
        else: cylinder=cyl+'-cyl'
        engine=f'{float(liters):.1f} L {cylinder}'+(' hybrid' if hybrid else '')
        if c['model']=='Accord' and int(y)>=2018 and not hybrid:engine+=' turbo'
        option=[engine,name,trans,int(city),int(hwy),src]
        opts=years[c['id']].setdefault(y,{})
        rank=(trans.startswith('M'),len(name),name,trans)
        if engine not in opts or rank<opts[engine][0]:opts[engine]=(rank,option)

for r in csv.DictReader(open(sys.argv[1])):
    if r['fuelType1'].endswith('Gasoline') and r['atvType']!='Plug-in Hybrid':
        add(r['year'],r['make'],r['model'],r['displ'],r['cylinders'],r['trany'],r['city08'],r['highway08'],int(r['id']),r['atvType']=='Hybrid')
for file in sys.argv[2:]:
    for r in csv.reader(open(file,encoding='latin1')):
        if len(r)<10 or not r[0].isdigit() or r[7] not in ('X','Z'):continue
        trans=('Manual' if r[6].startswith('M') else 'CVT' if r[6].startswith('AV') else 'Automatic')
        hybrid=bool(re.search(r'hybrid|\bHEV\b|\b\d{3}h\b|^Prius|^Sienna|^Sequoia|^Crown|^Camry|E-Ray',r[2],re.I)) or (r[0]=='2026' and r[2].startswith('RAV4'))
        add(r[0],r[1],r[2],r[4],r[5],trans,round(235.214583/float(r[8])),round(235.214583/float(r[9])),r[0],hybrid)
add('2026','Nissan','Altima SV FWD','2.5','4','CVT',26,36,'Nissan',False)
add('2026','Kia','K5 LXS FWD','2.5','4','8-speed automatic',26,37,'Kia',False)
for k,ys in years.items():
    for y,opts in ys.items():
        ys[y]=[x[1] for x in sorted(opts.values())]
    print(k,','.join(y for y in map(str,range(2016,2027)) if y not in ys))
Path('data/years.json').write_text(json.dumps(years,separators=(',',':'))+'\n')
