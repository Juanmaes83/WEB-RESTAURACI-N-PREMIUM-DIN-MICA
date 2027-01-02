s=open('pr.md').read()
m="## Pendiente"
x="## Lo que se escribe no se pierde\n\nEl motor de Safari encontró un fallo de esta PR: si la pestaña se cerraba a media palabra, se perdía lo último, y «Guardado» podía seguir puesto con algo sin guardar. Ahora cada letra se apunta al momento y «Guardado» solo sale cuando es verdad. La prueba nueva falla con el código de antes.\n\n"
print(m in s); 
s=s.replace(m,x+m,1) if m in s else s.replace("\nhttps://claude.ai/code/","\n"+x+"https://claude.ai/code/",1) if "\nhttps://claude.ai/code/" in s else s+"\n"+x
open('pr.md','w').write(s)
