from gen import ph
# id, Old Norse, what the voice is given (Icelandic sounds; r -> ur after a consonant), overrides
L=[('p1','Heill dagr!','Heill dagur!'),('p2','Heilir æsir! Heilar ásynjur!','Heilir æsir! Heilar ásynjur!'),('p3','Gefendr heilir!','Gefendur heilir!'),('p4','Gjöf við gjöf.','Gjöf við gjöf.'),('p5','Mál ok mannvit.','Mál ok mannvit.'),('p6','Til árs ok friðar.','Til árs ok friðar.'),('p7','Maðr er manns gaman.','Maður er manns gaman.'),('p8','Deyr fé, deyja frændr.','Deyr fé, deyja frændur.'),('p9','Heill þú farir! Heill þú aftr komir!','Heill þú farir! Heill þú aftur komir!'),
('d1','Heill dagr!','Heill dagur!'),('d2','Heilir dags synir!','Heilir dags synir!'),('d3','Heil nótt ok nift!','Heil nótt ok nift!'),('d4','Óreiðum augum','Óreiðum augum'),('d5','lítið okkr þinig','lítið okkur þinig'),('d6','ok gefið sitjöndum sigr!','ok gefið sitjöndum sigur!'),
('g1','Heilir æsir!','Heilir æsir!'),('g2','Heilar ásynjur!','Heilar ásynjur!'),('g3','Heil sjá in fjölnýta fold!','Heil sjá in fjölnýta fold!'),('g4','Mál ok mannvit','Mál ok mannvit'),('g5','gefið okkr mærum tveim','gefið okkur mærum tveim'),('g6','ok læknishendr, meðan lifum.','ok læknishendur, meðan lifum.'),
('h1','Deyr fé,','Deyr fé,'),('h2','deyja frændr,','deyja frændur,'),('h3','deyr sjalfr it sama,','deyr sjalfur it sama,'),('h4','en orðstírr','en orðstír'),('h5','deyr aldregi,','deyr aldregi,'),('h6','hveim er sér góðan getr.','hveim er sér góðan getur.')]
FIX=[('ˌaldərˈeɪːjɪ','ˈaldreɪːjɪ'),('sˈɪːdjœndym','sˈɪːtjœndym')]
def phon(t):
    x=ph(t)
    for a,b in FIX: x=x.replace(a,b)
    return x
