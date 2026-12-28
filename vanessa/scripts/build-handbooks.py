#!/usr/bin/env python3
"""Build the Handbook Library data files (dist/data/hb_*.js) from official downloads.

  python3 -I scripts/build-handbooks.py <src-dir> <out-dir>

U.S. government publications (HUD 4000.1, VA circulars and handbook, USDA handbook, CFR) are stored as text.
The Fannie Mae and Freddie Mac guides are copyrighted, so only section titles, dates and a word index are stored: no guide text.
Downloads are untrusted input: they are parsed as data only."""
import sys,re,json,subprocess,pathlib,html,collections
SRC,OUT=pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]);OUT.mkdir(parents=True,exist_ok=True)
norm=lambda s:re.sub(r'\s+',' ',s.replace('\u00a0',' ').replace('ﬁ','fi').replace('ﬂ','fl').replace('ﬀ','ff').replace('ﬃ','ffi').replace('ﬄ','ffl')).strip()
def pages(pdf):
    return subprocess.run(['pdftotext',str(pdf),'-'],capture_output=True,check=True).stdout.decode('utf-8','replace').split('\f')
def outline(pdf):
    import pypdf
    r=pypdf.PdfReader(str(pdf));out=[]
    def w(o,d):
        for x in o:
            if isinstance(x,list):w(x,d+1)
            else:
                try:p=r.get_destination_page_number(x)
                except Exception:p=None
                if p is not None and p>=0:out.append((d,norm(str(x.title)),p))
    w(r.outline,0);return out
BUL=re.compile(r'^[•■●▪–○◦]\s*')
ENUM=re.compile(r'^(\([a-zA-Z0-9]{1,4}\)|[ivxl]+\.|[a-z]\.|[A-Z]\.|\d{1,2}\.)\s')
def flow(lines):
    """rejoin wrapped PDF lines into paragraphs"""
    P=[];W=max([len(x) for x in lines]+[40]);pend=False;last=0
    for l in lines:
        l=norm(l)
        if not l:continue
        if BUL.match(l):
            t=BUL.sub('',l);P.append('• '+t);pend=not t;continue
        if pend:P[-1]='• '+l;pend=False;continue
        prev=P[-1] if P else ''
        if not P or prev.startswith('## ') or ENUM.match(l) or (re.search(r'[.:;?!]$',prev) and last<W*.82) or (last<W*.55 and l[:1].isupper()):P.append(l)
        else:P[-1]=prev+' '+l
        last=len(l)
    return P
DATE=re.compile(r'\s*\((\d{2})/(\d{2})/(\d{2,4})\)')
FUT=re.compile(r'\(Future effective date (\d{2})/(\d{2})/(\d{2,4})\)')
def iso(t):
    m=DATE.search(t) or FUT.search(t)
    if not m:return ''
    y=m[3];y='20'+y if len(y)==2 else y
    return f'{y}-{m[1]}-{m[2]}'
def put(key,meta,rows):
    s='HBK.put('+json.dumps(key)+','+json.dumps(meta,ensure_ascii=False)+','+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+');\n'
    s=s.replace('</','<\\/').replace('\u2028',' ').replace('\u2029',' ')
    (OUT/f'hb_{key}.js').write_text(s,encoding='utf-8');print(key,len(rows),'sections',len(s.encode())//1024,'KB')
def pdfbook(pdf,maxd,head,split=None):
    """sections from bookmarks; headings deeper than maxd become '## ' lines inside the text"""
    pg,ol=pages(pdf),outline(pdf);L=[]
    for i,p in enumerate(pg):
        q=[x for x in p.split('\n')]
        q=head(q);L+= [(i,x) for x in q]
    start=collections.defaultdict(lambda:len(L))
    for j,(i,_) in enumerate(L):start[i]=min(start[i],j)
    cur=0;marks=[]
    for d,t,p in ol:
        key=norm(t).lower();k=max(cur,start[p] if p in start else cur);hit=None
        for j in range(k,min(k+260,len(L))):
            if L[j][0]>p+2:break
            a=norm(L[j][1]).lower()
            if len(a)<3 or not key.startswith(a[:60]):continue
            b,e=a,j
            while len(b)<len(key) and e-j<4 and e+1<len(L):
                e+=1;b=norm(b+' '+L[e][1]).lower()
            if b[:len(key)]==key or b==key:hit=(j,e);break
        if hit:marks.append((d,t,p,hit[0],hit[1]));cur=hit[1]+1
        else:marks.append((d,t,p,None,None))
    rows=[];miss=0;body=[]
    def close():
        if rows:rows[-1][4]=body[:]
    pos=None
    idx=[m for m in marks if m[3] is not None];miss=len(marks)-len(idx)
    for n,(d,t,p,a,e) in enumerate(marks):
        if a is None:
            if d<=maxd:close();body=[];rows.append([t,d,iso(t),p+1,[]])
            continue
        nx=next((m[3] for m in marks[n+1:] if m[3] is not None),len(L));tx=flow([x for _,x in L[e+1:nx]])
        if d<=maxd:close();body=tx;rows.append([t,d,iso(t),p+1,[]])
        else:body+=['## '+t]+tx
    close();print('  bookmarks',len(marks),'unmatched',miss)
    return [[re.sub(r'\s*\[Text was deleted in this section\.\]','',DATE.sub('',r[0])).strip(),r[1],r[2],r[3],'\n'.join(r[4])] for r in rows]
def cfr(xml):
    s=xml.read_text(encoding='utf-8');rows=[]
    for m in re.finditer(r'<(DIV[5-9])\b([^>]*)>\s*<HEAD>(.*?)</HEAD>|<(FP-1|FP-2|FP|P|HD1|HD2|HD3|TABLE)(?=[ >])[^>]*>(.*?)</\4>',s,re.S):
        if m[1]:
            t=norm(html.unescape(re.sub(r'<[^>]+>','',m[3])));d={'DIV5':0,'DIV6':1,'DIV7':2,'DIV8':3,'DIV9':3}[m[1]];rows.append([t,d,'',0,[]])
        elif rows:
            x=m[5]
            if m[4]=='TABLE':
                for tr in re.findall(r'<TR\b.*?</TR>',x,re.S):
                    c=[norm(html.unescape(re.sub(r'<[^>]+>','',k))) for k in re.findall(r'<T[DH]\b[^>]*>(.*?)</T[DH]>',tr,re.S)]
                    if any(c):rows[-1][4].append('| '+' | '.join(c))
            else:
                t=norm(html.unescape(re.sub(r'<[^>]+>','',x)))
                if t:rows[-1][4].append(('## ' if m[4].startswith('HD') else '')+t)
    out=[]
    for r in rows:
        P=r[4]
        if sum(map(len,P))<9000:out.append([r[0],r[1],'',0,'\n'.join(P)]);continue
        # long section: split commentary at its headings, rules at top-level (a), (b), (c)
        head=re.match(r'§ [\d.]+|[A-Z][a-z]+ \w+ to Part \d+',r[0]);lab=head[0] if head else r[0][:40];com=sum(p.startswith('## ') for p in P)>3 and r[0].startswith(('Supp','Appen'))
        cur=[r[0],r[1],'',0,[]];out.append(cur);want='a'
        for p in P:
            m=re.match(r'\(([a-z])\)\s*(?:\(1\)\s*)?(.{0,70})',p)
            if com and p.startswith('## ') and len(p)<200:cur=[f'{lab}: {p[3:]}',4,'',0,[]];out.append(cur)
            elif not com and m and m[1]==want:
                t=re.split(r'(?<=[a-z])\.(?:\s|$)',m[2])[0];cur=[f'{lab}({m[1]}) {t}',4,'',0,[p]];out.append(cur);want=chr(ord(want)+1)
            else:cur[4].append(p)
        for x in out:
            if isinstance(x[4],list):x[4]='\n'.join(x[4])
    return out
STOP=set('the of to a and in for or is be that by on as with an are must may not if this from at it its has have any all was were will been which who whom their they them than then such other each when where there these those can shall should also only into under over more no use used using see per i ii iii iv'.split())
def stem(w):
    for a in ('ies','ing','ed','es','s'):
        if w.endswith(a) and len(w)-len(a)>=4:return w[:-len(a)]+('y' if a=='ies' else '')
    return w[:-1] if w.endswith('e') and len(w)>4 else w
def index(key,meta,rows):
    """word index: section list plus word -> [section, weight] pairs, with no running text"""
    secs=[r[:4] for r in rows];ix=collections.defaultdict(dict)
    for n,r in enumerate(rows):
        c=collections.Counter(stem(w) for w in re.findall(r'[a-z0-9][a-z0-9.%-]*[a-z0-9%]|[a-z0-9]',(r[4]).lower()) if w not in STOP and len(w)<24)
        for w in re.findall(r'[a-z0-9]+',r[0].lower()):
            if w not in STOP:c[stem(w)]+=12
        for w,k in c.items():ix[w][n]=min(k,40)
    W={w:[x for n,k in d.items() for x in (n,k)] for w,d in sorted(ix.items()) if not re.fullmatch(r'[\d.,-]{5,}',w)}
    put(key,{**meta,'indexOnly':True,'words':W},secs)
def hud_head(q):
    q=[x for x in q if x.strip()]
    o=[];top=True
    for n,x in enumerate(q):
        y=norm(x)
        if n<6 and top and (re.match(r'^(I|II|III|IV|V|VI|APPENDI\w*)\.? [A-Z /-]{8,}',y) and y.isupper() or re.match(r'^[A-H]\. [A-Z]',y) and n<3 or re.match(r'^\d{1,2}\. [A-Z]',y) and n<4) and any(re.search('Handbook 4000',z) for z in q):
            HH[y]+=1
            if HH[y]>1:continue
        else:top=False
        if re.match(r'^(Handbook 4000\.1|Last Revised:|FHA Single Family Housing Policy Handbook$|\d{1,4}$|Effective Date:)',y):continue
        o.append(x)
    return o
HH=collections.Counter()
def gse_head(q):
    return [x for x in q if not re.match(r'^\s*(Published [A-Z][a-z]+ \d+, \d{4}|\d{1,4}|Freddie Mac Single-Family Seller/Servicer Guide|As of \d\d/\d\d/\d\d|Chapter \d{4} ?- ?\d+|Page .*)\s*$',x)]
if __name__=='__main__':
    B='2026-12-28';J=lambda *a:SRC.joinpath(*a)
    if J('hud.pdf').exists():
        R=pdfbook(J('hud.pdf'),5,hud_head);parts=[];
        for r in R:
            if r[1]==0:parts.append([])
            if parts:parts[-1].append(r)
        A=[r for p in parts for r in p if p[0][0].startswith('II.')];C=[r for p in parts for r in p if not p[0][0].startswith('II.')]
        m={'agency':'FHA','name':'HUD Handbook 4000.1','edition':'Update 18, last revised August 12, 2026','checked':B,'url':'https://www.hud.gov/sites/default/files/Housing/documents/40001-hsgh-Update-18.pdf','pdf':True}
        put('fha',{**m,'part':'Origination, underwriting, closing and HECM'},A);put('fha2',{**m,'part':'Lender approval, servicing, claims, quality control and appendices'},C)
    for k,f,ag,nm,u in (('va36','e36.xml','VA','38 CFR Part 36, VA loan guaranty','title-38/part-36'),('usda7','e3555.xml','USDA','7 CFR Part 3555, USDA guaranteed loans','title-7/part-3555'),('fha203','e203.xml','FHA','24 CFR Part 203, FHA single family','title-24/part-203'),('hecm206','e206.xml','FHA','24 CFR Part 206, HECM reverse mortgages','title-24/part-206'),('regz','e1026.xml','CFPB','Regulation Z, 12 CFR Part 1026','title-12/part-1026'),('regx','e1024.xml','CFPB','Regulation X, 12 CFR Part 1024','title-12/part-1024'),('regb','e1002.xml','CFPB','Regulation B, 12 CFR Part 1002','title-12/part-1002')):
        if J(f).exists():put(k,{'agency':ag,'name':nm,'edition':'eCFR, current to December 22, 2026','checked':B,'url':'https://www.ecfr.gov/current/'+u,'cfr':True},cfr(J(f)))
    if J('circ').is_dir():
        T=json.loads(J('circ','list.json').read_text());R=[]
        for c in T:
            f=J('circ',c['f'])
            if not f.exists():continue
            sub=norm(' '.join(' '.join(pages(f)[:1]).split('\n')));m=re.search(r'(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, 20\d\d (.{12,170}?) (?:1\. (?:Purpose|PURPOSE)|PURPOSE|Purpose)',sub)
            if m and 'xhibit' not in c['f']:c['t']=c['t'].split(':')[0]+': '+m[1]
            elif ':' in c['t'] and (len(c['t'].split(': ',1)[1])<14 or not c['t'].split(': ',1)[1][:1].isupper()):c['t']=c['t'].split(':')[0]
            c['t']=re.sub(r'(: )Veterans Benefits Administration.*?20420 |\s+1\. Background and$',lambda z:z[1] or '',c['t'])
            if not c['d']:
                z=re.search(r'(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), (20\d\d)',sub)
                if z:c['d']=f"{z[3]}-{'jan feb mar apr may jun jul aug sep oct nov dec'.split().index(z[1][:3].lower())+1:02d}-{int(z[2]):02d}"
            R.append([c['t'],1,c['d'],1,'\n'.join(flow([x for p in pages(f) for x in p.split('\n') if not re.match(r'^\s*(\d{1,2}|Circular 26-\d\d-\d+.*|\(LOCAL REPRODUCTION AUTHORIZED\))\s*$',x)])),c['u']])
        put('vacirc',{'agency':'VA','name':'VA loan circulars','edition':'VA list read December 28, 2026','checked':B,'url':'https://www.benefits.va.gov/homeloans/resources_circulars.asp'},R)
    if J('news','list.json').exists():
        R=[]
        for c in json.loads(J('news','list.json').read_text()):
            f=J('news',c['f'])
            t='\n'.join(flow([x for p in pages(f) for x in p.split('\n') if not re.match(r'^\s*\d{1,2}\s*$',x)])) if f.suffix=='.pdf' else f.read_text(encoding='utf-8')
            R.append([c['t'],1,c['d'],0,t,c['u']])
        put('news',{'agency':'New rules','name':'New rules not yet folded into the handbooks','edition':'Read December 28, 2026','checked':B,'url':'https://www.federalregister.gov/'},R)
    for sub,k,ag,nm,u,ed in (('va267','va267','VA','VA Lenders Handbook, M26-7','https://www.knowva.ebenefits.va.gov/','Change 47, August 24, 2026'),('usda3555','usdahb','USDA','USDA Handbook HB-1-3555','https://www.rd.usda.gov/resources/directives/handbooks','see each chapter')):
        if J(sub).is_dir():
            R=[]
            for f in sorted(J(sub).glob('*.json')):R+=json.loads(f.read_text())
            put(k,{'agency':ag,'name':nm,'edition':ed,'checked':B,'url':u},R)
    if J('fan.pdf').exists():index('fannie',{'agency':'Fannie Mae','name':'Fannie Mae Selling Guide','edition':'December 9, 2026','checked':B,'url':'https://selling-guide.fanniemae.com/'},[r for r in pdfbook(J('fan.pdf'),6,gse_head) if r[1]>=1])
    if J('fre.pdf').exists():index('freddie',{'agency':'Freddie Mac','name':'Freddie Mac Seller/Servicer Guide','edition':'Bulletin 2026-17, December 9, 2026','checked':B,'url':'https://guide.freddiemac.com/app/guide/'},pdfbook(J('fre.pdf'),5,gse_head))
