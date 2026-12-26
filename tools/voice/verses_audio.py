from gen import *
import subprocess,shutil,unicodedata,sys
WHO='steinn' if 'steinn' in sys.argv[1:] else 'salka'; SUB='steinn/' if WHO=='steinn' else ''  # his files sit in practice/steinn/
src=json.load; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../content/')
ST={}
for f in os.listdir(R+'stanzas'):
    for s in json.load(open(R+'stanzas/'+f))['stanzas']: ST[s['id']]=s
D=sorted((d for f in os.listdir(R+'daily') for d in json.load(open(R+'daily/'+f))['days']),key=lambda d:d['day'])
def spell(t):
    t=re.sub(r'[\[\]?!“”"]','',t); t=re.sub(r'(?<=\w)-(?=\w)','',t).replace('- ',' ').replace(' -','').replace(':',',').replace(';',',')
    return re.sub(r'(?<=[bdðfghklmnpstvxþj])r\b','ur',t).strip()
OV=[('ˌalˈɪn','ˈaːlɪn'),('ˌœlˈyːr','ˈœːlyr'),('ˌalfˈyːm','ˈalʋym'),('ˌaldərˈeɪːjɪ','ˈaldreɪːjɪ'),('ˌalˈaː','ˈaːla'),('ɡhnjˈɛː','knjˈɛː'),('ˈɛda','ˈɛdda'),('ˌaldˈaː','ˈalda'),('ˌaldˈɪn','ˈaldɪn'),('ˌaldərdˈaːɣa','ˈaldrˌdaːɣa'),('ˌalfˈaːr','ˈalʋar')]
def phon(t):
    x=' '.join(''.join(q) for q in P.phonemize('is',spell(t)))
    x=re.sub(r'(^|\s|θ)l#',r'\1hl',x).replace('#','')  # the voice drops the h in hl- unless it is spelled out
    for a,b in OV: x=x.replace(a,b)
    return unicodedata.normalize('NFC',re.sub('ər','r',x))
if __name__=='__main__':
    O=R+'audio/practice/'+SUB+'verses/'; os.makedirs(O,exist_ok=True); cf=R+'audio/verse-cues'+('-steinn' if SUB else '')+'.json'; cues=json.load(open(cf)) if os.path.exists(cf) else {}; v=V(WHO); log=[]
    for d in D:  # makes only what's missing: delete an MP3 to redo it
        if all(f"day{d['day']:02d}-{t}" in cues and os.path.exists(O+f"day{d['day']:02d}-{t}.mp3") for t in 'ns'): continue
        s=ST[d['stanza']]; a,b=d['card_lines']
        for tag,ls,gap in(('n',1.15,.38),('s',1.7,.8)):
            pcs=[];t=0;c=[]
            for l in s['old_norse'][a-1:b]:
                p=phon(l); w=trim(v.say(p,ls)); c.append([round(t,2),round(t+len(w)/22050,2)]); pcs+=[w,np.zeros(int(gap*22050),'f4')]; t+=len(w)/22050+gap
                if tag=='n': log.append((d['day'],l,p))
            sf.write('/tmp/t.wav',np.concatenate(pcs),22050); n=f"day{d['day']:02d}-{tag}"
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/t.wav','-ac','1','-b:a','40k',O+n+'.mp3'],check=True); cues[n]=c
    json.dump(cues,open(cf,'w'))
    for d,l,p in log: print(d,l,'|',p)
