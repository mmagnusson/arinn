from cand import *
import json,sys
D['d']=(load('Baldrs draumar'),se('baldrs-draumar'),fj('baldrs_draumar'))
exec(re.search(r"^SL=.*$",open('poems.py').read(),re.M)[0])
strip=lambda x:re.sub('[^a-z ]','',unicodedata.normalize('NFD',' '.join(x).lower().replace('þ','th').replace('ð','th')).encode('ascii','ignore').decode())
R='/home/claude/arinn-repo/content/poems/'
def J_(p): return {int(re.sub(r'\D','',k)):v for k,v in D[p][2].items() if re.sub(r'\D','',k or '')}
def words(L): return nz(L).split()
def bnums(t):  # '55–56' or '16 and 14' or '58, the same refrain'
    n=[int(x) for x in re.findall(r'\d+',t)]
    return list(range(n[0],n[1]+1)) if '–' in t else n
def cover(a,b): # share of a's words with a close partner in b
    b=list(b); n=0
    for w in a:
        m=difflib.get_close_matches(w,b,1,.72)
        if m: n+=1; b.remove(m[0])
    return n/max(1,len(a))
if __name__=='__main__':
    # 1. are the two Bellows digitizations the same, stanza for stanza?
    tot=bad=0
    for p in SL:
        J=J_(p)
        for k,v in J.items():
            if D[p][1].get(k) and v.get('translation'):
                tot+=1; r=difflib.SequenceMatcher(None,strip(D[p][1][k]),strip(v['translation'])).ratio()
                if r<.9: bad+=1; print('digit',SL[p],k,round(r,2))
    print('Bellows stanzas compared',tot,'differ',bad)
    # 2. each pair: does the Old Norse cover the same words as the text Bellows' number belongs to?
    fl=[];n=0
    for p,sl in SL.items():
        J=J_(p); st=json.load(open(R+sl+'.json'))['stanzas']; seen={}
        for i,s in enumerate(st):
            n+=1
            if s.get('hg'): continue
            b=s.get('b')
            if not b: fl.append((sl,i,s['n'],None,0,0,'none')); continue
            ks=[b]
            if s.get('bs'): ks=bnums(s['bs'])
            g=words(sum((J[k].get('original',[]) for k in ks),[])); o=words(s['on'])
            x,y=cover(o,g),cover(g,o); why=''
            if x<.8 or y<.8: why='partial'
            if b in seen: why+=' shared'
            if i and st[i-1].get('b') and b<st[i-1]['b']: why+=' order'
            seen[b]=1
            if why: fl.append((sl,i,s['n'],s.get('bs',b),round(x,2),round(y,2),why))
        allb=set(D[p][1]); used=set()
        for s in st:
            if s.get('bs'): used|=set(bnums(s['bs']))
            elif s.get('b'): used.add(s['b'])
        if allb-used: print('Bellows stanza not shown',sl,sorted(allb-used))
    print('stanzas',n,'flagged',len(fl))
    for f in fl: print(*f)
    json.dump(fl,open('/tmp/flags.json','w'))
