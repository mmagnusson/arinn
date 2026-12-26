import re,html,unicodedata,difflib
from lxml import etree
G='galenhz_anonymous_the-poetic-edda_henry-adams-bellows/src/epub/text/'; F='fjarri_poetic_edda/chapters/'
def se(name):
    t=etree.parse(G+name+'.xhtml'); ns={'h':'http://www.w3.org/1999/xhtml'}; d={}
    for div in t.xpath(f'//h:div[starts-with(@id,"{name}-")]',namespaces=ns):
        n=div.get('id').split('-')[-1]
        if not n.isdigit(): continue
        for a in div.xpath('.//h:a',namespaces=ns):
            p=a.getparent(); prev=a.getprevious(); tail=a.tail or ''
            if prev is not None: prev.tail=(prev.tail or '')+tail
            else: p.text=(p.text or '')+tail
            p.remove(a)
        L=[]
        for p in div.xpath('./h:p',namespaces=ns):
            for sp in p.xpath('./h:span',namespaces=ns):
                L.append(re.sub(r'\s+',' ',' '.join(x.strip() for x in sp.itertext() if x.strip())).strip())
        d[int(n)]=[x.replace('\u2060','') for x in L]
    return d
def fj(name):
    t=etree.parse(F+name+'.xml'); d={}
    for b in t.xpath('//block[@class="stanza"]'):
        o={}
        for k in('original','translation'):
            e=b.find(k)
            if e is None: continue
            s=etree.tostring(e,encoding='unicode',with_tail=False); s=re.sub(r'<(note|footnote).*?</\1>','',s,flags=re.S)
            s=re.sub(r'<sep\s*/>',' ',s); s=re.sub(r'<br\s*/>','\n',re.sub(r'\s*\n\s*',' ',s)); s=html.unescape(re.sub('<[^>]+>','',s))
            o[k]=[re.sub(r'\s+',' ',x).strip() for x in s.split('\n') if x.strip()]
        d[b.get('number')]=o
    return d
