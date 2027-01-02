import json,sys
j=json.load(open(sys.argv[1]));c=j.get('content',j)
if isinstance(c,str): c=json.loads(c)
out=[]
def els(cont,pre=''):
    for e in cont:
        if 'paragraph' in e:
            p=e['paragraph'];t=''
            for x in p.get('elements',[]):
                r=x.get('textRun')
                if r:
                    u=r.get('textStyle',{}).get('link',{}).get('url'); s=r['content']
                    t+=s if not u or u.strip()==s.strip() else s.rstrip('\n')+' <'+u+'>'+('\n' if s.endswith('\n') else '')
                elif 'richLink' in x: rp=x['richLink'].get('richLinkProperties',{}); t+='[['+str(rp.get('title'))+' <'+str(rp.get('uri'))+'>]]'
                elif 'inlineObjectElement' in x: t+='[IMAGEN]'
            st=p.get('paragraphStyle',{}).get('namedStyleType','')
            t=t.rstrip('\n')
            if t.strip(): out.append(f"{e.get('startIndex',0)}|{'#'*int(st[-1])+' ' if st.startswith('HEADING') else ''}{'- ' if 'bullet' in p else ''}{pre}{t}")
        elif 'table' in e:
            for row in e['table']['tableRows']:
                for cell in row['tableCells']: els(cell['content'],'[celda] ')
def tabs(ts):
    for t in ts:
        out.append('=== PESTAÑA '+t.get('tabProperties',{}).get('title','')); els(t['documentTab']['body']['content']); tabs(t.get('childTabs',[]))
tabs(c['tabs']) if c.get('tabs') else els(c['body']['content'])
print('REV',c.get('revisionId'),c.get('title'));print('\n'.join(out))
