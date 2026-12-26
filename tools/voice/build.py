from gen import *; from lines import *; from gen import trim
import subprocess,shutil,unicodedata
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../content/audio/practice'); os.makedirs(O,exist_ok=True)
def mp3(a,name):
    sf.write('/tmp/t.wav',a,22050); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/t.wav','-ac','1','-b:a','48k',f'{O}/{name}.mp3'],check=True)
def slug(w):
    w=w.lower().replace('þ','th').replace('ð','dh').replace('æ','ae').replace('ö','oe').replace('ø','oe'); w=''.join(c+('x' if unicodedata.normalize('NFD',c)!=c else '') for c in w); return re.sub('[^a-z]','',''.join(unicodedata.normalize('NFD',c)[0] for c in w))
V2={n:V(n) for n in('salka','steinn')}
W={}
for i,on,t in L:
    for n,v in V2.items():
        for tag,ls in(('n',1.15),('s',1.8)): mp3(trim(v.say(phon(t),ls)),f'{n}-{i}-{tag}')
    a=[w for w in re.sub(r'[!.,]','',on).split()]; b=re.sub(r'[!.,]','',t).split(); assert len(a)==len(b)
    for x,y in zip(a,b): W.setdefault(x.lower(),y)
S={}
for x,y in W.items():
    k=slug(x); assert k not in S.values(),(x,k); S[x]=k; mp3(trim(V2['salka'].say(phon(y)+'.',1.45)),'w-'+k)
json.dump(S,open(os.path.join(O,'../words.json'),'w'),ensure_ascii=False); print(len(S),len(os.listdir(O)))
