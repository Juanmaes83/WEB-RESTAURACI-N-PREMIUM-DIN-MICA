from PIL import Image
W=Image.new('RGB',(1600,1200),'gray')
for i in range(12):
    try:
        im=Image.open(f'th/a{i}.png').convert('RGB');im.thumbnail((396,396));W.paste(im,(i%4*400,i//4*400))
    except Exception as e:print(i,e)
W.save('hoja.jpg')
