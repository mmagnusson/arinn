from gen import *
import subprocess,shutil,unicodedata
src=json.load; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../content/')
ST={}
for f in('havamal','voluspa'):
    for s in json.load(open(R+f'stanzas/{f}.json'))['stanzas']: ST[s['id']]=s
D=json.load(open(R+'daily/first-thirty.json'))['days']
def spell(t):
    t=re.sub(r'(?<=\w)-(?=\w)','',t).replace('- ',' ').replace(' -','').replace(':',',').replace(';',',')
    return re.sub(r'(?<=[bdðfghklmnpstvxþj])r\b','ur',t).strip()
OV=[('ˌaldərˈeɪːjɪ','ˈaldreɪːjɪ'),('ˌalˈaː','ˈaːla'),('ɡhnjˈɛː','knjˈɛː')]
def phon(t):
    x=' '.join(''.join(q) for q in P.phonemize('is',spell(t))).replace('#','')
    for a,b in OV: x=x.replace(a,b)
    return unicodedata.normalize('NFC',re.sub('ər','r',x))
if __name__=='__main__':
    O=R+'audio/practice/verses/'; os.makedirs(O,exist_ok=True); cues={}; v=V('salka'); log=[]
    for d in D:
        s=ST[d['stanza']]; a,b=d['card_lines']
        for tag,ls,gap in(('n',1.15,.38),('s',1.7,.8)):
            pcs=[];t=0;c=[]
            for l in s['old_norse'][a-1:b]:
                p=phon(l); w=trim(v.say(p,ls)); c.append([round(t,2),round(t+len(w)/22050,2)]); pcs+=[w,np.zeros(int(gap*22050),'f4')]; t+=len(w)/22050+gap
                if tag=='n': log.append((d['day'],l,p))
            sf.write('/tmp/t.wav',np.concatenate(pcs),22050); n=f"day{d['day']:02d}-{tag}"
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/t.wav','-ac','1','-b:a','40k',O+n+'.mp3'],check=True); cues[n]=c
    json.dump(cues,open(R+'audio/verse-cues.json','w'))
    for d,l,p in log: print(d,l,'|',p)
