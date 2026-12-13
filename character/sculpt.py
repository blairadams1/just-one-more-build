"""Generate Dev in Blender. Model coordinates are right, up, forward."""
import bpy, math, random, os
from math import pi, sin, cos, sqrt, exp
from mathutils import Vector as V
from pathlib import Path
here=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
random.seed(42)
tau=pi*2
def xyz(p):return (p[0],-p[2],p[1])
def mat(name,color,rough=.52,metal=0,emit=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 rgb=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 m.diffuse_color=rgb
 bs=m.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',rgb),('Roughness',rough),('Metallic',metal),('Emission Color',rgb),('Emission Strength',emit)]:bs.inputs[k].default_value=v
 return m
skin=mat('Chestnut','a85534',.55);rose=mat('Sienna','823421');lip=mat('Vermilion','a44636');shade=mat('Umber','4a1819');ink=mat('Ink','170d1b',.34);mouth=mat('Smile interior','2c0b1b');tongue=mat('Coral','d04b5c');tooth=mat('Ivory','f4d9bf');eye=mat('Sclera','fff5e5',.26);iris=mat('Hazel','713111',.25);glint=mat('Catchlights','ffffff',.13,0,1.3)
curl=[mat('Espresso '+str(i),c,.84) for i,c in enumerate(['221723','21151b','130f1a','2b191c'])]
gold=mat('Brass','ffb854',.26,.7);cyan=mat('Ice','38edff',.23,.22,1.2);rim=mat('Acetate','26182a',.21,.2);pad=mat('Leather','22172c',.61);plum=mat('Anodised violet','7437bb',.29,.47)
cloth=mat('Violet knit','673596',.9);cuff=mat('Rib knit','49206b',.94);stitch=mat('Piping','9956c7',.8);cord=mat('Cotton','ffe1be',.84);nail=mat('Nail','bd7153')
def node(name,p=(0,0,0),parent=None):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=xyz(p);o.empty_display_size=.09;return o
root=node('Dev');head=node('Head',(0,2.53,0),root)
def start(name,parent):
 global verts,faces,inds,mats,label,pivot
 verts=[];faces=[];inds=[];mats=[];label=name;pivot=parent
def done():
 me=bpy.data.meshes.new(label);me.from_pydata(verts,[],faces);me.update()
 for m in mats:me.materials.append(m)
 for poly,i in zip(me.polygons,inds):poly.use_smooth=True;poly.material_index=i
 obj=bpy.data.objects.new(label,me);bpy.context.collection.objects.link(obj);obj.parent=pivot;return obj
def grid(m,n,k,fun,reverse=False):
 if m not in mats:mats.append(m)
 mi=mats.index(m);offset=len(verts)
 for j in range(k+1):
  for i in range(n):verts.append(xyz(fun(i*tau/n,j/k)))
 for j in range(k):
  for i in range(n):
   a=offset+n*j+i;b=offset+n*j+(i+1)%n;f=(a,b,b+n,a+n)
   faces.append(f[::-1] if reverse else f);inds.append(mi)
def oval(m,p,r,n=24,k=14,tilt=0):
 def fn(a,u):
  b=(u-.5)*pi;x=r[0]*cos(b)*sin(a);y=r[1]*sin(b)
  return (p[0]+x*cos(tilt)-y*sin(tilt),p[1]+y*cos(tilt)+x*sin(tilt),p[2]+r[2]*cos(b)*cos(a))
 grid(m,n,k,fn)
def tube(m,pts,r,n=9):
 pts=[V(q) for q in pts];frames=[];a=None
 for i,q in enumerate(pts):
  t=(pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)]).normalized()
  if a is None:a=t.orthogonal().normalized()
  b=t.cross(a).normalized();a=b.cross(t).normalized();frames.append((a,b))
 def fn(th,u):
  i=round(u*(len(pts)-1));a,b=frames[i]
  return pts[i]+(a*cos(th)+b*sin(th))*(r(u) if callable(r) else r)
 grid(m,n,len(pts)-1,fn)
def line(m,f,r,k=26,n=9):tube(m,[f(i/k) for i in range(k+1)],r,n)
def loop(m,p,r,d,axis=2,tilt=0):
 def f(t):
  a=t*tau;x=r*cos(a);y=r*sin(a)
  offset=[(0,y,x),(x,0,y),(x*cos(tilt),y,-x*sin(tilt))][axis]
  return V(p)+V(offset)
 line(m,f,d,54,10)
# Continuous cranium, modeled zygomatic arch, muzzle, alar folds and nasal bridge.
def bell(x,c,w):return exp(-((x-c)/w)**2)
def width(y):
 return .82*sqrt(max(0,1-y*y))*(1+.155*y+.044*bell(y,-.30,.19)-.043*bell(y,.1,.25)+.093*bell(y,-.78,.20))
def relief(x,y):
 a=abs(x)
 cheek=.103*bell(a,.488,.201)*bell(y,-.266,.16)
 orbit=-.089*bell(a,.35,.194)*bell(y,.048,.188)+.036*bell(a,.34,.25)*bell(y,.342,.111)
 nose=.128*bell(x,0,.109)*bell(y,-.068,.216)+.203*exp(-(abs(x)/.135)**2.6-(abs(y+.177)/.096)**2.8)+.098*bell(a,.137,.053)*bell(y,-.206,.052)
 smileFold=-.032*bell(a,.455-.19*(y+.28),.027)*bell(y,-.322,.09)
 return cheek+orbit+nose+smileFold+.096*bell(x,0,.27)*bell(y,-.769,.162)-.029*bell(a,.116,.045)*bell(y,-.258,.038)
def faceZ(x,y):
 return .823*sqrt(max(.00001,1-y*y))*sqrt(max(.00001,1-(x/max(.001,width(y)))**2))+.205*max(0,-y)**1.32+relief(x,y)
def skinSurface(a,u):
 y=sin((u-.5)*pi);x=width(y)*sin(a)
 z=.823*cos(a)*sqrt(max(0,1-y*y))+.205*max(0,-y)**1.32+relief(x,y)*min(1,max(0,cos(a)*3))
 return (x,y,z)
start('Sculpt',head);grid(skin,184,132,skinSurface)
for s in [-1,1]:
 def ear(a,t):
  r=sin(t*pi/2);x=.844+.196*r*cos(a);y=-.092+.239*r*sin(a)+.037*r*cos(a)
  return (s*x,y,.096+.085*bell(r,.792,.20)-.054*r**9)
 grid(skin,44,18,ear,s<0)
 oval(skin,(s*.829,-.088,.009),(.201,.235,.12),32,22,s*.24)
 oval(rose,(s*.846,-.101,.112),(.116,.128,.027))
 line(skin,lambda t:(s*(.841+.09*sin(t*pi)),.033-.238*t,.151),lambda t:.028*sin(pi*t)**.45)
 oval(skin,(s*.764,-.131,.146),(.068,.058,.052))
 oval(gold,(s*.869,-.26,.163),(.029,.029,.025),16,12)
 oval(shade,(s*.117,-.219,faceZ(.117,-.219)+.003),(.028,.011,.013),24,10,s*.28)
done()
for s,side in [(-1,'L'),(1,'R')]:
 e=node('Eye'+side,(s*.335,.059,.727),head)
 start('Eyelids'+side,e)
 oval(rose,(0,0,-.037),(.244,.245,.147),44,30)
 for sign in [1,-1]:
  def lid(t):
   a=pi*t
   return (.208*cos(a),sign*(.188 if sign==1 else .177)*sin(a)-.006,.048+.039*sin(a))
  line(skin if sign<0 else rose,lid,lambda t:(.011+.026*sin(pi*t)**.6),36,12)
  line(ink if sign>0 else lip,lambda t:(lid(t)[0],lid(t)[1]-.013*sign,lid(t)[2]+.027),lambda t:(.013 if sign>0 else .005)*sin(t*pi)**.4,32,7)
 line(rose,lambda t:(.191*cos(t*pi),-.199*sin(pi*t)-.049,.034+.012*sin(t*pi)),lambda t:.009*sin(t*pi),30,8)
 oval(eye,(0,0,0),(.21,.208,.146),40,24)
 line(ink,lambda t:(.217*cos(t*pi),.221*sin(t*pi),.024),lambda t:.004+.015*sin(pi*t))
 done()
 gaze=node('Gaze'+side,(.022,-.033,.10),e)
 start('Iris'+side,gaze)
 oval(ink,(0,0,0),(.156,.168,.071))
 oval(iris,(0,0,.022),(.14,.153,.058))
 for q in range(32):
  a=q*tau/32
  line(gold if q%4==0 else rose,lambda t:((.103+t*.026)*cos(a),(.117+t*.022)*sin(a),.062-t*.016),.0027,3,5)
 oval(ink,(.007,.01,.042),(.113,.126,.061))
 oval(glint,(-.043,.058,.096),(.031,.032,.009),14,9)
 oval(glint,(.068,-.048,.091),(.016,.016,.008),10,6)
 done()
 b=node('Brow'+side,(s*.342,.393,.746),head)
 start('Arch'+side,b)
 for j in range(52):
  u=(j+.5)/52
  def browhair(t):
   v=u*.91+.089*t
   return (s*(v-.5)*.493,.116*sin(pi*v)-.01*v+(t-.49)*.124*sin(pi*v)**.48+.008*cos(17*u),-.254*v*v+.104+.026*sin(pi*v))
  line(curl[j%4],browhair,lambda t:.006*sin(t*pi)**.32,6,4)
 line(curl[2],lambda t:(s*(t-.5)*.493,.12*sin(pi*t)-.01*t,-.254*t**2+.057),lambda t:.006+.054*sin(pi*t)**.42*(1.28-.6*t),32,12)
 done()
start('Midnight frames',head)
for s in [-1,1]:
 x=s*.355
 loop(rim,(x,.058,.91),.298,.033,2,s*.159)
 loop(ink,(x,.058,.89),.297,.022,2,s*.159)
 for j in range(2):
  oval(gold,(s*(.661+.013*j),.068,.878),(.007,.011,.01),10,8)
 line(rim,lambda t:(s*(.635+.15*t),.047+.028*sin(t*pi),.871-.31*t),.031)
 oval(rim,(s*.083,-.037,.924),(.019,.05,.017),18,10,-s*.31)
 loop(gold,(x,.058,.917),.272,.006,2,s*.159)
 line(ink,lambda t:(s*(.642+.24*t-.04*t*t),.054+.067*sin(pi*t),.86-.883*t),.026)
 oval(gold,(s*.662,.062,.862),(.028,.022,.017),12,8)
 for j in range(2):
  line(gold,lambda t:(s*(.647+.028*j),.063+.029*t,.868),.006,4,6)
line(rim,lambda t:((t-.5)*.145,.088+.028*sin(t*pi),.958),.027)
done()
smile=node('Grin',(0,-.398,0),head)
start('Smile',smile)
def grinZ(x,y):
 return .874-.117*(x/.425)**2+.246*y-.222*y*y
def border(u,top):
 return .06+.046*u*u-.014*bell(u,0,.14) if top else -.319+.425*u*u
def patch(m,w,top,low,offset):
 def fn(a,t):
  u=sin(a);x=w*u;y=low(u)+(top(u)-low(u))*t
  return (x,y,grinZ(x,y)+offset+.004*cos(a)-.046*min(1,max(0,(y+.24)/.1)))
 grid(m,96,14,fn)
patch(mouth,.435,lambda u:border(u,True),lambda u:border(u,False),.017)
# Rounded lip vermilion and wet edge.
for upper in (True,False):
 def verm(a,t):
  u=2*t-1;x=.436*u;w=max(0,1-u*u)**.58
  y=border(u,upper)+(1 if upper else -1)*w*(.017+.035*cos(a))
  return (x,y,grinZ(x,y)+.041+w*.048*sin(a))
 grid(lip if not upper else rose,14,66,verm,not upper)
line(lip,lambda t:((t-.5)*.375,-.322+.077*(2*t-1)**2,grinZ((t-.5)*.375,-.322+.077*(2*t-1)**2)+.057),lambda t:.007*sin(t*pi),32,6)
# Six individually rounded crowns sharing the Grin deformation cage.
# Derive the whole enamel surface from the opening, leaving a dark lip margin.
enamel_start=len(verts)
for j in range(6):
 def crown(a,t):
  side=sin(a)
  u=(j-2.5)*.275+.1368*side
  x=.435*u
  upper=border(u,True);lower=border(u,False)
  gap=upper-lower
  crownHeight=.107*(1-.44*u*u)
  top=upper-.002-.006*side**6
  bottom=max(lower+.029,top-crownHeight+.014*side**6)
  y=bottom+(top-bottom)*t
  assert lower+.022<y<upper-.001
  return (x,y,grinZ(x,y)-.012+.006*cos(a)*sin(pi*t))
 grid(tooth,36,10,crown)
enamel_end=len(verts)
def velvet(a,t):
 u=sin(a);x=.209*u;y=-.303+.099*u*u+.123*t*(1-u*u)
 return (x,y,grinZ(x,y)+.022+.016*cos(a)-.012*bell(x,0,.033)*t)
grid(tongue,54,12,velvet)
# Give the commissures depth so enamel never sits in front of the corner from the side.
for sg in (-1,1):
 def corner(a,t):
  u=sg*(.845+.153*t)
  bottom=border(u,False);top=border(u,True)
  y=bottom+(top-bottom)*(.5+.5*sin(a))
  return (.435*u,y,grinZ(.435*u,y)+.026+.028*sin(t*pi)*cos(a))
 grid(mouth,24,12,corner,sg<0)
sm=done()
sm.shape_key_add(name='Basis')
for form in ['Focus','Gasp','Smirk','Disbelief']:
 key=sm.shape_key_add(name=form)
 for idx,v in enumerate(key.data):
  x,z,y=v.co
  if form=='Focus':v.co.z=y*.265+.009;v.co.y-=.22*(v.co.z-y)
  if form=='Gasp':v.co.x=x*.68;v.co.z=1.1*y-.113*(x/.45)**2;v.co.y-=.06*(x/.45)**2
  if form=='Smirk':v.co.z=y*.55+.15*x;v.co.y-=.18*(v.co.z-y)
  if form=='Disbelief':v.co.z=y*.4-.126*(x/.45)**2;v.co.y-=.21*(v.co.z-y)
# Check each deformed enamel vertex against the deformed lip lines.
for shape in sm.data.shape_keys.key_blocks:
 for idx in range(enamel_start,enamel_end):
  x,z,y=shape.data[idx].co
  u=sm.data.vertices[idx].co.x/.435
  def bound(top):
   v=border(u,top)
   if shape.name=='Focus':return .265*v+.009
   if shape.name=='Gasp':return 1.1*v-.113*(.435*u/.45)**2
   if shape.name=='Smirk':return v*.55+.15*x
   if shape.name=='Disbelief':return v*.4-.126*(x/.45)**2
   return v
  assert bound(False)<y<bound(True),shape.name
  assert -z < grinZ(.435*u,sm.data.vertices[idx].co.z)+.04,shape.name
 print('Inside mouth',shape.name,enamel_end-enamel_start)
start('Twist out',head)
# The hairline rises from the nape to the temples and forehead.
# Close taper at nape, straight temple lineup and exposed forehead.
def hairline(a):
 c=cos(a)
 return -.46+.6*min(1,max(0,(c+1)/1.5))+.493*min(1,max(0,(c-.489)/.171))**.85+.022*cos(a*3)
def fade(a,t):
 y=hairline(a)+t*(.99-hairline(a))
 x,_,z=skinSurface(a,.5+math.asin(y)/pi)
 return (x*1.027,y,z*1.024-.005)
grid(curl[2],110,33,fade)
for sg in [-1,1]:
 def temple(a,t):
  y=.086+.682*t
  h=.046+.282*t**1.3
  return (sg*(.769+.037*cos(a)+.018*sin(t*pi)),y,.261+h*sin(a))
 grid(curl[2],32,18,temple,sg<0)
# Continuous base with a gently arched forehead and sides that flare out above the temples.
def base(a,t):
 f=max(cos(a),0)
 low=.132+.54*min(1,max(0,(f-.43)/.265))**.72+.026*f
 y=low+(1.522-low)*t
 r=(.816+.26*sin(pi*t))*(1-t**7)**.5
 return (r*sin(a),y,r*.876*cos(a)-.1)
grid(curl[1],96,32,base)
# Connect the flared crown to the scalp at its entire lower rim.
def lining(a,t):
 low=base(a,0)
 bottom=fade(a,0)
 return tuple(bottom[k]*(1-t)+low[k]*t for k in range(3))
grid(curl[2],96,8,lining)
rng=random.Random(937)
centers=[]
for tier,(count,rad,baseY,sz) in enumerate([(18,.846,.776,.165),(19,.978,.99,.195),(16,.873,1.214,.204),(12,.672,1.384,.202),(7,.354,1.475,.216),(1,.035,1.523,.204)]):
 for j in range(count):
  a=tau*(j+.43*(tier%2))/count+rng.uniform(-.07,.07)
  front=max(cos(a),0)
  height=baseY+(.114*front**2-.088*(1-front) if tier==0 else 0)+.047*sin(a*3.1+tier)+rng.uniform(-.067,.085)+.068*sin(a)
  size=sz*rng.uniform(.82,1.26)
  radius=rad+rng.uniform(-.058,.041)
  pos=V((radius*sin(a),height,.829*radius*cos(a)-.091))
  if tier==0 and front>.5:pos.y=max(pos.y,.646+size)
  centers.append([*pos,size])
  normal=V((sin(a),-.182+tier*.36,cos(a))).normalized()
  side=normal.orthogonal().normalized();up=normal.cross(side)
  phase=rng.random()*tau
  def puff(th,u):
   lat=(u-.5)*pi
   r=size*(1+.116*sin(th*5+phase+lat*5)*cos(lat)+.072*cos(lat*12+th*3)*cos(lat))
   return pos+r*((side*cos(th)+up*sin(th))*cos(lat)+normal*sin(lat))
  grid(rng.choice(curl),24,16,puff)
  for c in range(4):
   def curlPath(t):
    theta=phase+1.58*c+tau*(.43*t+.053*sin(15*t+phase))
    r=.916-.65*t+.062*sin(9*t)
    return pos+size*((side*cos(theta)+up*sin(theta))*r+normal*(sqrt(max(.01,1-r*r))+.026*cos(7*theta)))
   line(curl[c],curlPath,lambda t:size*(.017+.075*sin(t*pi)**.51),22,6)
import json
head['coilCenters']=json.dumps(centers)
done()
start('Hoodie',root)
def torso(a,t):
 y=.015+t*1.824
 f=(1-.68*t**8)*(.948+.064*sin(t*pi)+.035*cos(t*14+4*sin(a))+.015*sin(23*t-5*a)+.016*cos(9*a+9*t))
 return (.978*f*sin(a),y,.684*f*cos(a))
grid(cloth,90,55,torso)
oval(skin,(0,1.756,.01),(.378,.518,.361))
oval(cuff,(0,1.344,.112),(.555,.201,.448),48,30)

# A single draped hood, creased across its outer edge with a recessed liner.
def hood(a,u):
 t=(u-.5)*tau;f=.5-.5*cos(t);r=.135+.196*f**.52
 wrinkle=.043*sin(5*t+3*a)+.022*cos(12*t-2*a)
 w=.414+.474*sin(t/2)**2+r*cos(a)+wrinkle
 return (sin(t)*w,1.147+.869*f+.192*sin(a)+.029*cos(t*3+.9*a)+.018*sin(5*t)+.24*abs(sin(t)),(.607+.123*f+r*cos(a))*cos(t)-.06)
grid(cloth,40,100,hood,True)
line(cuff,lambda u:hood(1.9,u),.035,110,9)
line(stitch,lambda u:hood(1.73,u),.009,110,7)
for s in [-1,1]:
 loop(gold,(s*.337,1.341,.746),.051,.015)
 def drawcord(t):
  return (s*(.338+.106*sin(t*3.6)+.014*t),1.341-.683*t-.05*t*s,.756+.036*sin(t*pi)+.029*t)
 line(cord,drawcord,.031,32,12)
 for j in range(2):
  line(cuff,lambda t:(drawcord(t)[0]+.029*cos(t*69+j*pi),drawcord(t)[1],drawcord(t)[2]+.029*sin(t*69+j*pi)),.003,120,4)
 oval(gold,drawcord(1),(.035,.065,.032))
done()
for s,side in [(-1,'L'),(1,'R')]:
 start('Shoulder'+side,root)
 def upper(a,t):
  b=(t-.5)*pi
  r=(.431+.041*cos(17*t+3*sin(a))+.018*sin(25*t-4*a))*cos(b)
  return (s*(.969-.21*sin(b))+r*sin(a),1.075+.676*sin(b),.254-.239*sin(b)+r*cos(a))
 grid(cloth,54,50,upper)
 line(cuff,lambda t:upper(-s*.38,t),.015,48,8)
 done()
 arm=node('Arm'+side,(s*1.015,.646,.61),root)
 start('Sleeve'+side,arm)
 def sleeve(a,u):
  z=u*1.098-.201
  r=.329+.037*sin(u*pi)-.079*u+.021*cos(a*5+u*8)
  for j in range(4):
   d=u-(.214+j*.196+.056*sin(a*2+j*2.5)+.027*cos(a*3+j)+.054*sin(a+j))
   r+=(.041*bell(d,-.055,.049)-.047*bell(d,0,.031))*(.87+.26*sin(j+3*a))
  return (r*cos(a),r*sin(a),z)
 grid(cloth,62,72,sleeve)
 def hem(a,u):
  x,y,z=sleeve(a,1)
  return (x*(1-u)+.205*u*cos(a),y*(1-u)+.205*u*sin(a),z+.017*sin(u*pi))
 grid(cloth,62,6,hem)

 line(cuff,lambda t:sleeve(2.18,t),.006,88,6)
 for j in range(42):
  line(stitch,lambda t:sleeve(2.221,(j+t*.51)/42),.0037,4,4)
 oval(cuff,(0,0,.915),(.242,.239,.147))
 for j in range(38):
  a=j*tau/38
  line(cuff,lambda t:((.231+.011*sin(t*pi))*cos(a),(.23+.012*sin(t*pi))*sin(a),.894+.098*t),.008,6,5)
 for j in range(2):loop(stitch,(0,0,.852+j*.089),.243,.005)
 if s<0:
  loop(pad,(0,0,.983),.211,.047)
  oval(rim,(0,.195,.982),(.151,.071,.125))
  line(cyan,lambda t:((t-.5)*.155,.266,.977+.016*sin(t*12)),.009)
 done()
 hand=node('Hand'+side,(0,0,1.012),arm)
 start('Palm'+side,hand)
 oval(skin,(0,.002,-.025),(.19,.135,.194))
 oval(skin,(0,0,.115),(.229,.147,.257))
 oval(skin,(-s*.145,-.052,.16),(.105,.105,.152))
 if s>0:
  line(skin,lambda t:(-.201+.174*t**1.5,-.067-.168*t,.111+.086*sin(t*pi*.6)),lambda t:.084-.018*t,20,16)
  oval(skin,(-.027,-.235,.193),(.068,.068,.067),22,16)
  oval(nail,(-.047,-.294,.192),(.041,.015,.038),18,9,.36)
 else:
  line(skin,lambda t:(.214+.064*sin(pi*t)-.023*t,-.031-.135*t,.121+.179*t),lambda t:.08-.016*t,18,12)
  oval(skin,(.191,-.166,.3),(.068,.069,.068),18,14)
 done()
 for j in range(4):
  digit=node('Finger'+side+str(j),((j-1.5)*.119,.008,.226-.036*(j==3)),hand)
  start('Knuckle'+side+str(j),digit)
  length=[.179,.203,.189,.149][j]
  line(skin,lambda t:(0,.012*sin(pi*t),t*length),lambda t:.068-.012*t-.003*sin(pi*t),16,14)
  oval(skin,(0,0,0),(.064,.063,.069),18,12)
  oval(skin,(0,0,length),(.058,.056,.058),20,12)
  if s==1 and j==0:
   for v in (0,.019):
    line(rose,lambda t:((t-.5)*.079,-.061+.013*(2*t-1)**2,length-.024+v+.006*sin(pi*t)),lambda t:.003*sin(pi*t),12,5)
  done()
  tip=node('Distal'+side+str(j),(0,0,length),digit)
  start('Tip'+side+str(j),tip)
  line(skin,lambda t:(0,-.052*t*t,t*length*1.16),lambda t:.059-.009*t,12,10)
  oval(skin,(0,-.052,length*1.16),(.05,.052,.056),14,9)
  oval(nail,(0,.001,length*.977),(.034,.014,.041),18,11)
  done()
# Wearable recording gear and embroidered details
hot=mat('Hot coral','ff385e',.31,.12,.7);thread=mat('Lilac thread','bb83ff',.6)
start('Studio varsity',root)
# A lightning bolt on the chest
oval(ink,(-.483,1.037,.556),(.151,.151,.048))
loop(gold,(-.483,1.037,.587),.132,.011)
tube(cyan,[(-.441,1.135,.611),(-.524,1.029,.614),(-.445,1.043,.614),(-.524,.938,.614)],.018)
done()
# Appearance variants. Kept as named geometry for the runtime.
def variant():
 obj=done();obj.hide_render=True;obj.hide_set(True)
start('Level1Fatigue',head)
for s in [-1,1]:
 for j in range(2):
  line(rose,lambda t:(s*(.23+.30*t),-.237-.026*j+.04*(2*t-1)**2,.815-.158*t),lambda t:.016*sin(pi*t),16)
variant()
start('Level2Spills',root)
for j in range(14):
 x=random.uniform(-.225,.152);y=random.uniform(.86,1.22)
 oval(rose if j%2 else lip,(x,y,.643-x*x*.45),(.022,.041,.012),10,6,.4)
variant()
start('Level4Halo',head)
for s in [-1,1]:
 loop(cyan,(s*.372,.015,.965),.273,.009,2,s*.159)
 for j in range(12):
  a=tau*j/12
  line(gold,lambda t:(s*.372+(.226+.028*t)*cos(a),.015+(.226+.028*t)*sin(a),.994-.045*s*cos(a)),.007,3,6)
loop(cyan,(0,1.944,-.119),.751,.013,1)
loop(gold,(0,1.975,-.119),.684,.008,1)
variant()
# Vertex ambient occlusion in bind pose, excluding dynamic variant layers.
from mathutils.bvhtree import BVHTree
bpy.context.view_layer.update()
source=[o for o in bpy.context.scene.objects if o.type=='MESH' and not o.name.startswith('Level')]
pos=[];indices=[]
for obj in source:
 offset=len(pos);pos.extend(obj.matrix_world@v.co for v in obj.data.vertices)
 indices.extend(tuple(offset+v for v in face.vertices) for face in obj.data.polygons)
tree=BVHTree.FromPolygons(pos,indices)
dirs=[V((cos(i*2.4)*sqrt(1-((i+.5)/16)**2),sin(i*2.4)*sqrt(1-((i+.5)/16)**2),(i+.5)/16)) for i in range(16)]
for obj in source:
 me=obj.data;colors=me.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
 me.color_attributes.active_color=colors;me.color_attributes.render_color_index=0
 basis=obj.matrix_world.to_3x3()
 for v in me.vertices:
  normal=basis@v.normal
  if normal.length<.01:colors.data[v.index].color=(1,1,1,1);continue
  origin=obj.matrix_world@v.co+normal*.006;rot=normal.to_track_quat('Z','Y')
  amount=0
  for direction in dirs:
   d=tree.ray_cast(origin,rot@direction,.22)[3]
   if d is not None:amount+=1-d/.22
  c=max(.30,1-.05*amount)
  if obj.name.startswith(("Tip","Knuckle","Palm")):c=max(.724,c)
  if obj.name=='Hoodie' and v.co.z>1.26:
   c*=1-.52*bell(v.co.x,0,.5)*bell(v.co.z,1.72,.344)
  if obj.name=='Sculpt' and v.co.z<-.58:c*=1-.33*bell(v.co.z,-.932,.184)
  x,z,y=v.co
  if obj.name=='Sculpt' and y<-.32 and z<-.32:c=max(c,.81)
  warm=exp(-((abs(x)-.487)/.23)**2-((y+.25)/.18)**2) if obj.name=='Sculpt' else 0
  colors.data[v.index].color=(c,c**1.1*(1-.26*warm),c**1.04*(1-.12*warm),1)

# The edit file opens at a useful three-quarter portrait angle.
def aim(o,target):o.rotation_euler=(V(xyz(target))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=xyz((3.35,2.7,8.8)));cam=bpy.context.object;aim(cam,(0,2.2,0));cam.data.lens=56;bpy.context.scene.camera=cam
for name,p,c,w in [('Amber key',(3,5,4),(1,.68,.44),485),('Screen',(-2,1.9,3),(.22,.64,1),170),('Purple rim',(-2.4,4,-2),(.68,.11,1),600)]:
 bpy.ops.object.light_add(type='AREA',location=xyz(p));o=bpy.context.object;o.name=name;o.data.energy=w;o.data.color=c;o.data.shape='DISK';o.data.size=3;aim(o,(0,2,0))
sc=bpy.context.scene;sc.world=bpy.data.worlds.new('Midnight');sc.world.color=(.036,.015,.084);sc.render.engine='CYCLES';sc.cycles.use_denoising=False;sc.cycles.samples=32;sc.render.resolution_x=1000;sc.render.resolution_y=1000
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  space=area.spaces.active;space.overlay.show_overlays=False;space.shading.color_type='MATERIAL';space.region_3d.view_location=(0,0,2.2);space.region_3d.view_distance=6;space.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(here/'Dev.blend'),compress=True)
exec((here/'export.py').read_text())
