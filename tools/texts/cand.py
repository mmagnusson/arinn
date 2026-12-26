from parse import *
import functools
def load(p):
    d={};k=None
    for l in open('/home/claude/cltk/old_norse_texts_heimskringla/Sæmundar-Edda/'+p+'/txt_files/complete.txt',encoding='utf8').read().replace('\xa0',' ').split('\n'):
        l=l.strip(); m=re.fullmatch(r'(\d+)\.',l)
        if m: k=int(m[1]); d[k]=[]
        elif k and l: d[k].append(l)
    return d
def nz(x):
    x=unicodedata.normalize('NFD',' '.join(x).lower()); x=''.join(c for c in x if not unicodedata.combining(c)); return re.sub('[^a-zþðæøœ ]','',x.replace('ø','o').replace('œ','ae').replace('ð','þ'))
PO={'h':('Hávamál','hovamol'),'v':('Völuspá','voluspo'),'s':('Sigrdrífumál','sigrdrifumol'),'f':('Fáfnismál','fafnismol'),'t':('Vafþrúðnismál','vafthruthnismol'),'g':('Grímnismál','grimnismol'),'k':('Skírnismál','skirnismol'),'y':('Hyndluljóð','hyndluljoth'),'l':('Lokasenna','lokasenna'),'a':('Alvíssmál','alvissmol'),'b':('Hárbarðsljóð','harbarthsljoth'),'r':('Rígsþula','rigsthula'),'j':('Þrymskviða','thrymskvitha'),'m':('Hymiskviða','hymiskvitha'),'w':('Hamðismál','hamthesmol'),'o':('Oddrúnarkviða','oddrunargratr'),'q':('Atlamál in grænlenzku','atlamol'),'d':('Baldrs draumar','baldrs_draumar')}
PO={k:v for k,v in PO.items() if __import__('os').path.exists(G+v[1]+'.xhtml') or print('no Bellows file',v)}
D={k:(load(a),se(b),fj(b)) for k,(a,b) in PO.items()}
def match(p,n):
    on,S,J=D[p]; r=lambda k:difflib.SequenceMatcher(None,nz(on[n]),nz(J[k].get('original',['']))).ratio(); b=max(J,key=r); return b,r(b)
