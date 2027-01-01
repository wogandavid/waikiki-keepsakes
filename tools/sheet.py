import sys,os
from PIL import Image
S=os.environ.get('SC','out');c=int(sys.argv[1]);w=int(sys.argv[2]);I=[Image.open(f'{S}/{n}.png').convert('RGB') for n in sys.argv[3:] if os.path.exists(f'{S}/{n}.png')]
I=[i.resize((w,i.height*w//i.width),1) for i in I];h=I[0].height;W=Image.new('RGB',(c*w,-(-len(I)//c)*h))
for k,i in enumerate(I):W.paste(i,(k%c*w,k//c*h))
W.save(S+'/'+os.environ.get('OUT','g')+'.png')
