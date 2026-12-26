import re,json,sys,os,warnings; warnings.filterwarnings('ignore')
import numpy as np, onnxruntime as ort, soundfile as sf
from piper_tts.phonemize_espeak import EspeakPhonemizer
P=EspeakPhonemizer()
class V:
    def __init__(s,n):
        d=f'vits-piper-is_IS-{n}-medium/is_IS-{n}-medium.onnx'; s.c=json.load(open(d+'.json')); s.s=ort.InferenceSession(d,providers=['CPUExecutionProvider'])
    def say(s,ph,ls=1.0,seed=0):
        m=s.c['phoneme_id_map']; ids=[1,0]; miss=[]
        for ch in ph:
            if ch in m: ids+=m[ch]+[0]
            else: miss.append(ch)
        ids+=[2]
        if miss: print('  no sound for',set(miss),ph)
        a=s.s.run(None,{'input':np.array([ids],dtype=np.int64),'input_lengths':np.array([len(ids)],dtype=np.int64),'scales':np.array([.4,ls,.5],dtype=np.float32)})[0].squeeze()
        return a
def ph(t):
    x=' '.join(''.join(q) for q in P.phonemize('is',t)); return x.replace('fər','fr').replace('#','')
def trim(a):
    i=np.where(np.abs(a)>.012)[0]; a=a[max(0,i[0]-900):i[-1]+2600]; a=a/np.abs(a).max()*.85; n=300; a[:n]*=np.linspace(0,1,n); a[-n:]*=np.linspace(1,0,n); return a.astype('f4')
