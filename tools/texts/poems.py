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
# Pairs set by hand, 2026-12-26, after reading every stanza that didn't match cleanly.
# {poem: {our stanza: ([(Bellows stanza, first line, last line), ...], label, note)}}. Lines count from 1; None = to the end.
A=(1,None)
SPLIT={
 'voluspa':{46:([(46,*A)],None,"Bellows trades the last line here with the one about Mim's head in the next stanza."),47:([(47,*A)],None,"Bellows' third line belongs with the stanza before, and that stanza's last line belongs here."),
   54:([(58,*A)],'58, the same refrain',None),56:([(55,*A),(56,*A)],'55–56',None)},
 'vafthrudnismal':{40:([(40,*A)],None,None)},
 'sigrdrifumal':{7:([(7,1,4)],None,None),8:([(7,5,None)],None,None)},
 'fafnismal':{3:([(3,*A)],None,"Bellows' last two lines aren't in this Old Norse text."),18:([(18,*A)],None,"Bellows' last two lines aren't in this Old Norse text.")},
 'skirnismal':{30:([(30,1,2),(35,3,None),(30,3,None)],'30 and 35',None),35:([(35,1,2),(36,*A)],'35–36',None)},
 'hymiskvida':{17:([(17,*A),(18,1,2)],'17–18',None),18:([(18,3,None),(19,1,2)],'18–19',None),19:([(19,3,None),(20,*A)],'19–20',None),26:([(27,*A)],None,"Bellows' last line belongs with the next stanza.")},
 'thrymskvida':{4:([(4,1,2)],None,None),5:([(4,3,None)],None,None)},
 'rigsthula':{14:([(14,1,3),(15,1,1)],'14–15',None),15:([(15,2,None)],None,None),16:([(16,*A),(14,4,4)],'16 and 14',None),26:([(26,1,3)],None,None),27:([(26,4,4),(27,1,2)],'26–27',None),28:([(27,3,None),(28,1,2)],'27–28',None),29:([(28,3,None)],None,None),
   33:([(32,*A),(33,*A)],'32–33',"Two of Bellows' lines about the bed aren't in this Old Norse text."),46:([(47,1,2)],None,None),47:([(47,3,None),(48,*A)],'47–48',None)},
 'hyndluljod':{22:([(22,1,2)],None,None),25:([(22,3,None),(25,*A)],'22 and 25',None)},
 'hamdismal':{13:([(14,*A),(15,*A)],'14–15',None),26:([(27,1,2)],None,None),27:([(27,3,None)],None,None)}}
# Hildebrand and Gering stanzas that turned out to be inside a longer stanza of ours
INSIDE={'voluspa':[55],'vafthrudnismal':[40],'skirnismal':[35],'hymiskvida':[18],'rigsthula':[32],'hamdismal':[14]}
# loose half-stanzas at the end of the source file that repeat lines from stanzas 23 and 29
STRAY={'rigsthula':[49,50]}
# the digital Bellows drops the second speaker's lines in these four, so take them whole from the other copy
WHOLE={'sigrdrifumal':[1],'hymiskvida':[6],'thrymskvida':[6],'baldrs-draumar':[13]}
WHO={('lokasenna',53):'Sif',('lokasenna',54):'Loki',('lokasenna',57):'Þórr',('skirnismal',10):'Skírnir',('hamdismal',27):'Sörli'}
def mend(sl,out,S,Jx):
    full={int(re.sub(r'\D','',k)):v for k,v in Jx.items() if re.sub(r'\D','',k or '')}
    for i in range(len(out)-1,-1,-1):
        s=out[i]
        if s.get('hg') and s['b'] in INSIDE.get(sl,[]): del out[i]
        elif s['n'] in STRAY.get(sl,[]):
            rest=nz(sum((x['on'] for x in out if x is not s),[])); assert all(nz([l]) in rest for l in s['on']),s; del out[i]
    for s in out:
        if s.get('b') in WHOLE.get(sl,[]) and not s.get('hg'): s['en']=[x.replace("'","’") for x in full[s['b']]['translation']]
        f=SPLIT.get(sl,{}).get(s['n'])
        if f:
            pr,lab,note=f; s['en']=sum((S[b][i-1:j] for b,i,j in pr),[]); s['b']=pr[0][0]; s.pop('bs',None)
            if lab: s['bs']=lab
            if note: s['note']=note
        # stage directions left at the end of a stanza
        while re.match(r'(þá gekk Sif|Hann tók við|Þá kom Þórr|Skírnir mælti|Sörli Kvað|Þetta eru)',s['on'][-1]): s['on'].pop()
        if (sl,s['n']) in WHO: s['who']=WHO[(sl,s['n'])]
    seen={}
    for s in out:  # the same English twice is only right where the Old Norse repeats too, as in a refrain
        t=' '.join(s.get('en',[]))
        if t in seen: assert difflib.SequenceMatcher(None,nz(s['on']),nz(seen[t]['on'])).ratio()>.6,(sl,s['n'],seen[t]['n'])
        if t: seen[t]=s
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
    mend(sl,out,S,D[p][2])
    json.dump({'id':sl,'title':PO[p][0],'english':EN[p],'about':AB[p],'stanzas':out},open(O+sl+'.json','w'),ensure_ascii=False,separators=(',',':'))
print('unpaired',rep)
