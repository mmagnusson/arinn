import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from verses_audio import *
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../content/')
O=R+'audio/practice/'+SUB+'names/'; os.makedirs(O,exist_ok=True)
import re
j=lambda f:json.load(open(R+'lore/'+f))
W=[p['on'] for p in j('powers.json')['powers']]+[f['on'] for f in j('feasts.json')['feasts'].values()]+[r['name'] for r in j('runes.json')['runes']]+['sunnudagr','mánadagr','týsdagr','óðinsdagr','þórsdagr','frjádagr','laugardagr','blót','minni','arinn']
def slug(t):
    t=t.lower()
    for a,b in zip('áéíóúýðþæöø',('ax','ex','ix','ox','ux','yx','dh','th','ae','oe','oe')): t=t.replace(a,b)
    return re.sub('[^a-z]+','-',t).strip('-')
v=V(WHO); m={}
for w in W:
    if w in m: continue
    p=phon(w); n=slug(w); print(w,p,end=' | '); a=trim(v.say(p+'.',1.25)); sf.write('/tmp/t.wav',a,22050)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/t.wav','-ac','1','-b:a','40k',O+n+'.mp3'],check=True); m[w]='names/'+n
sf.write('/tmp/t.wav',np.concatenate([trim(v.say(phon('Hljóðs bið ek allar'),1.2)),np.zeros(6000,'f4'),trim(v.say(phon('helgar kindir'),1.2))]),22050)  # Völuspá 1, the opening of the blót
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/t.wav','-ac','1','-b:a','40k',O+'hearing.mp3'],check=True)
if SUB:  # build.py makes the woman's single words
    for w,k in json.load(open(R+'audio/words.json')).items():
        sf.write('/tmp/t.wav',trim(v.say(phon(w)+'.',1.45)),22050); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/t.wav','-ac','1','-b:a','40k',R+'audio/practice/steinn/w-'+k+'.mp3'],check=True)
json.dump(m,open(R+'audio/names.json','w'),ensure_ascii=False,indent=0); print(len(m))
