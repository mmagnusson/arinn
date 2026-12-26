from cand import *
import json
O='/home/claude/arinn-repo/content/poems/'
SL={'h':'havamal','v':'voluspa','g':'grimnismal','t':'vafthrudnismal','s':'sigrdrifumal','f':'fafnismal','k':'skirnismal','b':'harbardsljod','m':'hymiskvida','l':'lokasenna','j':'thrymskvida','a':'alvissmal','r':'rigsthula','y':'hyndluljod','d':'baldrs-draumar','w':'hamdismal'}
PO['d']=('Baldrs draumar','baldrs-draumar'); D['d']=(load('Baldrs draumar'),se('baldrs-draumar'),fj('baldrs_draumar'))
EN={'h':'Sayings of the High One','v':'The Seeress\'s Prophecy','g':'Sayings of Grimnir','t':'Sayings of Vafthrudnir','s':'Sayings of Sigrdrifa','f':'Sayings of Fafnir','k':'Skirnir\'s Journey','b':'Harbard\'s Song','m':'Hymir\'s Poem','l':'Loki\'s Quarrel','j':'Thrym\'s Poem','a':'Sayings of All-Wise','r':'Rig\'s List','y':'Hyndla\'s Song','d':'Baldr\'s Dreams','w':'Sayings of Hamdir'}
AB={'h':'Odin\'s advice on guests, friends, drink, love and fame, then the runes and the spells.','v':'A seeress tells Odin how the world began, how it ends, and what grows after.','g':'Odin, held between two fires, names the halls of the gods and the rivers of the world.','t':'Odin trades questions with a wise giant, and the loser pays with his head.','s':'A valkyrie wakes, prays, and teaches runes and counsel. The morning prayer comes from here.','f':'A dying dragon talks with the man who killed him.','k':'Frey falls in love, and his servant rides to win Gerd by gifts and then by threats.','b':'Thor wants a ferry. The ferryman, who is Odin in disguise, would rather trade insults.','m':'Thor goes fishing for the world serpent and brings home a kettle.','l':'Loki insults every god at the feast, one after another. Coarse, and very funny in places.','j':'Thor\'s hammer is stolen, and he dresses as a bride to get it back.','a':'Thor keeps a dwarf talking about the names of things until sunrise.','r':'A god called Rig visits three households. The poem sorts people by rank and looks, and it shows its age.','y':'Freyja rides to a giantess to learn a man\'s family line.','d':'Odin rides to Hel to ask why Baldr\'s dreams are bad.','w':'Two brothers ride out to avenge their sister, and quarrel on the road.'}
FORCE={('h',80):79,('h',134):134,('h',137):137,('j',4):4}
mac=lambda t:unicodedata.normalize('NFC',unicodedata.normalize('NFD',t).replace('\u0304','\u0301'))
tok=lambda L:set(nz(L).split())
rep=[]
for p,sl in SL.items():
    on,S,J=D[p]; J={int(re.sub(r'\D','',k)):v.get('original',[]) for k,v in J.items() if re.sub(r'\D','',k or '')}
    # split stanzas that the source runs together ("9. ..." inside another stanza)
    N={}
    for n,L in on.items():
        k=n; N.setdefault(k,[])
        for l in L:
            m=re.match(r'^(\d+)\.\s*(.*)$',l)
            if m: k=int(m[1]); N[k]=[m[2]]
            else: N[k].append(l)
    out=[]; who=None
    for n in sorted(N):
        L=N[n]; st={'n':n}; nxt=None; keep=[]; prose=False
        for i,l in enumerate(L):
            if re.fullmatch(r'[-– ]+',l): keep.append('…'); continue
            m=re.fullmatch(r'(\S+(?: \S+)?) kvað:',l)
            if m and (i==len(L)-1 or prose) and not l.startswith(('alls','fyrst')): nxt=m[1]; continue
            if len(l)>60: prose=True; continue
            if prose: continue
            if re.fullmatch(r'[IVX]+\.',l): continue
            keep.append(l)
        if who: st['who']=who
        who=nxt; st['on']=keep
        if keep: out.append(st)
    # pair with Bellows through the Hildebrand and Gering text, which has Bellows' numbering
    r=lambda a,k:difflib.SequenceMatcher(None,nz(a),nz(J[k])).ratio() if J[k] else 0
    sc=[{k:r(s['on'],k) for k in J} for s in out]
    best=[max(c,key=lambda k:c[k]-.003*abs(k-s['n'])) for c,s in zip(sc,out)]
    ok=[c[b]>=.74 for c,b in zip(sc,best)]
    for i,s in enumerate(out):
        b=best[i]=FORCE.get((p,s['n']),best[i]); ok[i]=ok[i] or (p,s['n']) in FORCE
    for i,s in enumerate(out):
        b=best[i]
        if not ok[i]:
            lo=next((best[j] for j in range(i-1,-1,-1) if ok[j]),0); hi=next((best[j] for j in range(i+1,len(out)) if ok[j]),max(J)+1)
            c=[k for k in range(min(lo,hi),max(lo,hi)+1) if k in J]; b=max(c,key=lambda k:sc[i][k]-.003*abs(k-s['n'])-(.12 if any(ok[j] and best[j]==k for j in range(len(out))) else 0)) if c else None
            if b is None or sc[i][b]<.42: rep.append((sl,s['n'],b,round(sc[i][b],2) if b else 0)); b=None
        if b and S.get(b): s['b']=b; s['en']=S[b]
        s['_']=round(sc[i][b],2) if b else 0
    used={s.get('b') for s in out}; miss=[k for k in sorted(J) if k not in used and S.get(k)]
    left=[]
    for k in miss:  # already inside a longer Old Norse stanza: add its English there
        near=[x for x in out if tok(J[k]) and x.get('b') and abs(x['b']-k)<=2 and len(tok(J[k])&tok(x['on']))/len(tok(J[k]))>.55]
        if near:
            x=near[0]; x['en']=(S[k]+x['en']) if k<x['b'] else (x['en']+S[k]); x['bs']=f"{min(k,x['b'])}–{max(k,x['b'])}"
        else: left.append(k)
    miss=left
    for k in miss:  # Bellows stanzas with no partner: use the Hildebrand and Gering Old Norse
        after=max([i for i,s in enumerate(out) if s.get('b') and s['b']<k and k-s['b']<=len(miss)+3] or [-1],key=lambda i:out[i].get('b',0)) if any(s.get('b') for s in out) else -1
        out.insert(after+1,{'n':None,'hg':1,'on':[mac(x) for x in J[k]],'b':k,'en':S[k]})
    print(sl,len(out),'extra',miss,'low',[(s['n'],s.get('b'),s['_']) for s in out if s.get('_',1)<.6])
    for s in out: s.pop('_',None)
    json.dump({'id':sl,'title':PO[p][0],'english':EN[p],'about':AB[p],'stanzas':out},open(O+sl+'.json','w'),ensure_ascii=False,separators=(',',':'))
print('unpaired',rep)
