import re
A='''appearance:none;-webkit-appearance:none;padding-right:34px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%231c120b' stroke-width='2'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E") no-repeat right 12px center'''
f='invitacion.css';s=open(f,encoding='utf8',newline='').read()
a='.inv-f :is(input[type=text],textarea,select){';assert s.count(a)==1
i=s.index('\n',s.index(a));nl='\r\n' if '\r\n' in s else '\n'
s=s[:i+1]+'/* Safari dibuja su propio desplegable y no hace caso del alto mínimo: flecha propia */'+nl+'.inv-f select{'+A+'}'+nl+s[i+1:];open(f,'w',encoding='utf8',newline='').write(s)
f='studio-invitaciones.mjs';s=open(f,encoding='utf8',newline='').read();m=re.search(r"s\.textContent=`(.*?)`",s,re.S);print(re.findall(r'[^}]*select[^{]*\{[^}]*\}',m[1]))
s=s[:m.end(1)]+'.inv-g select{'+A.replace('%231c120b','%2317140f')+'}'+s[m.end(1):];open(f,'w',encoding='utf8',newline='').write(s)
