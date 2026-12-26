"""Generate original prototype illustrations (requires Pillow only to regenerate)."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import math, json, random
ROOT=Path(__file__).resolve().parents[1]
S=480
def draw_picture(kind, variant, detail):
    im=Image.new('L',(S,S),255); d=ImageDraw.Draw(im); w=6 if detail<4 else 4
    def line(points,width=w): d.line(points,fill=0,width=width,joint='curve')
    def ellipse(box,width=w): d.ellipse(box,outline=0,width=width)
    def rect(box,width=w): d.rounded_rectangle(box,radius=12,outline=0,width=width)
    def poly(pts,width=w): line(pts+[pts[0]],width)
    def arc(box,a,b,width=w): d.arc(box,a,b,fill=0,width=width)
    if kind=='apple':
        ellipse((96,136,250,391));ellipse((230,136,384,391));d.rectangle((223,165,257,358),fill=255); line([(240,151),(240,101),(260,69)]);ellipse((251,78,346,133));arc((155,172,212,267),125,250,4)
        if detail>2: arc((113,170,368,377),15,145,3)
    elif kind=='flower':
        for a in range(0,360,60):
            t=math.radians(a+variant*9);x=240+96*math.cos(t);y=182+96*math.sin(t);ellipse((x-55,y-55,x+55,y+55))
        d.ellipse((185,127,295,237),fill=255,outline=0,width=w);line([(240,237),(240,419)]);poly([(240,334),(148,290),(122,315),(190,365)]);poly([(240,365),(310,312),(360,322),(310,379)])
        if detail>2:
            for a in range(0,360,45):
                t=math.radians(a);x=240+29*math.cos(t);y=182+29*math.sin(t);ellipse((x-5,y-5,x+5,y+5),2)
    elif kind=='cup':
        rect((105,130,330,348));ellipse((106,107,330,161));arc((296,158,410,302),270,90);arc((312,181,383,280),270,90);ellipse((63,340,380,388));line([(170,91),(158,61),(183,32)]);line([(244,91),(256,60),(236,32)])
        if detail>1: poly([(214,182),(229,216),(266,219),(238,244),(247,282),(214,260),(179,282),(190,244),(162,219),(200,216)])
    elif kind=='kite':
        poly([(240,58),(388,218),(240,377),(92,218)]);line([(240,58),(240,377)]);line([(92,218),(388,218)]);line([(240,377),(265,406),(239,430),(271,455)])
        for x,y in [(254,394),(246,422)]:poly([(x,y),(x-22,y-12),(x-22,y+12)]);poly([(x,y),(x+22,y-12),(x+22,y+12)])
    elif kind=='house':
        rect((102,207,378,408));poly([(65,215),(240,68),(415,215)]);rect((206,285,276,408));rect((128,247,189,308));rect((296,247,357,308));line([(158,247),(158,308)]);line([(128,278),(189,278)]);line([(326,247),(326,308)]);line([(296,278),(357,278)]);line([(310,125),(310,76),(344,76),(344,153)])
        if detail>2:
            for y in range(327,405,23):line([(103,y),(205,y)],3);line([(277,y),(377,y)],3)
    elif kind=='fish':
        ellipse((72,125,351,355));poly([(351,240),(427,153),(427,327)]);ellipse((125,189,162,226));d.ellipse((137,201,150,214),fill=0);arc((74,223,142,270),0,100);arc((163,126,262,354),285,75)
        for x in range(215,330,38):
            arc((x,176,x+48,240),270,90,4);arc((x,245,x+48,309),270,90,4)
    elif kind=='cat':
        poly([(110,196),(88,58),(207,144),(273,144),(392,58),(370,196)])
        arc((86,125,394,408),0,180);line([(86,266),(110,196)],w);line([(394,266),(370,196)],w)
        ellipse((133,206,211,255));ellipse((269,206,347,255));d.ellipse((165,212,181,250),fill=0);d.ellipse((299,212,315,250),fill=0)
        poly([(217,280),(263,280),(240,303)]);arc((189,285,240,337),0,125);arc((240,285,291,337),55,180)
        for y in (286,311,336):line([(154,y),(61,y-15)],4);line([(326,y),(419,y-15)],4)
        if detail>2:poly([(116,88),(130,163),(166,145)],3);poly([(364,88),(350,163),(314,145)],3)
    elif kind=='robot':
        rect((133,68,347,218));ellipse((171,115,208,152));ellipse((272,115,309,152));rect((190,169,290,196),4);line([(240,68),(240,33)]);ellipse((227,10,253,36));rect((151,237,329,369));rect((104,249,139,337));rect((341,249,376,337));rect((172,369,217,444));rect((263,369,308,444));ellipse((207,269,273,335))
        for x in range(211,291,20):line([(x,170),(x,195)],3)
    elif kind=='rocket':
        poly([(240,29),(315,140),(315,333),(165,333),(165,140)]);ellipse((199,156,281,238));poly([(165,251),(106,382),(165,343)]);poly([(315,251),(374,382),(315,343)]);poly([(193,333),(240,448),(287,333)]);line([(165,140),(315,140)])
        if detail>2:ellipse((211,168,269,226),3);line([(180,301),(300,301)],3)
    elif kind=='owl':
        ellipse((113,92,367,399));poly([(124,147),(107,52),(205,113)]);poly([(356,147),(373,52),(275,113)])
        ellipse((132,137,239,250));ellipse((241,137,348,250));ellipse((170,175,204,209));ellipse((276,175,310,209));poly([(218,247),(262,247),(240,283)]);arc((126,239,204,385),270,90);arc((276,239,354,385),90,270)
        for x in (185,240,295):
            for y in (298,342):arc((x-18,y-12,x+18,y+18),0,180,4)
        line([(185,399),(185,432),(166,432)]);line([(295,399),(295,432),(314,432)])
    elif kind=='boat':
        poly([(75,311),(405,311),(360,393),(120,393)]);line([(240,308),(240,55)]);poly([(228,72),(228,291),(100,291)]);poly([(252,100),(252,291),(367,291)])
        for x in range(25,440,83):arc((x,400,x+80,439),0,180,4)
        if detail>2:
            for x in (153,210,270,327):ellipse((x-13,333,x+13,359),3)
    elif kind=='portrait':
        ellipse((136,62,344,336));arc((112,42,368,278),180,360);line([(112,162),(96,317),(141,353)]);line([(368,162),(384,317),(339,353)]);ellipse((164,165,215,192),4);ellipse((265,165,316,192),4);line([(240,183),(227,240),(253,241)],4);arc((207,248,275,287),0,180,4)
        line([(196,324),(191,358),(102,392),(67,443)]);line([(284,324),(289,358),(378,392),(413,443)]);poly([(191,358),(240,395),(289,358)])
        for x in range(110,390,35):line([(x,422),(x-19,453)],3)
        if detail>3:
            for x in range(130,360,26):arc((x-10,63,x+35,130),180,360,3)
            for x in (170,282):arc((x,149,x+35,164),180,360,3)
    elif kind=='castle':
        for x in (66,310):
            rect((x,174,x+104,406));poly([(x-12,174),(x-12,135),(x+13,135),(x+13,151),(x+38,151),(x+38,135),(x+63,135),(x+63,151),(x+88,151),(x+88,135),(x+116,135),(x+116,174)])
            for y in (223,300):rect((x+38,y,x+66,y+49),3)
        rect((170,224,310,406));poly([(170,224),(170,191),(198,191),(198,211),(226,211),(226,191),(254,191),(254,211),(282,211),(282,191),(310,191),(310,224)])
        arc((200,278,280,365),180,360);line([(200,322),(200,406),(280,406),(280,322)]);line([(240,277),(240,406)],3);line([(114,135),(114,53),(193,79),(114,103)])
        for y in range(250,401,22):
            line([(172,y),(200 if y>320 else 308,y)],2)
            if y>320:line([(280,y),(308,y)],2)
        for x in (72,316):
            for y in range(190,401,21):line([(x,y),(x+92,y)],2)
    elif kind=='mountains':
        poly([(28,343),(158,99),(267,343)]);poly([(205,343),(337,61),(455,343)]);line([(111,186),(158,211),(196,186)],4);line([(291,168),(337,197),(377,161)],4);ellipse((47,58,114,125))
        for x,y in ((68,332),(125,373),(345,353),(408,382)):
            poly([(x,y-59),(x-35,y+20),(x+35,y+20)]);line([(x,y+20),(x,y+56)],4)
        line([(30,443),(150,407),(240,440),(334,411),(452,443)],4)
        if detail>3:
            for x in range(30,420,65):arc((x,360,x+50,380),180,360,2)
    else: raise ValueError(kind)
    if detail>=4:
        # Distinct surrounding details: stars and small ornaments add complexity.
        for x,y in [(45,45),(435,45),(40,430),(440,430)]:
            line([(x-12,y),(x+12,y)],3);line([(x,y-12),(x,y+12)],3)
    if detail>=5:
        d.rectangle((15,15,465,465),outline=0,width=3)
        for x in range(48,450,42):
            d.ellipse((x,22,x+6,28),outline=0,width=1)
            d.ellipse((x,452,x+6,458),outline=0,width=1)
    if variant%2: im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return im

groups=[['apple','flower','cup','kite','house','rocket'],['fish','cat','owl','boat','robot','flower'],['robot','rocket','portrait','house','owl','fish'],['portrait','castle','mountains','cat','boat','house'],['castle','portrait','mountains','owl','robot','boat']]
catalog=[]
for level,group in enumerate(groups,1):
    for i,kind in enumerate(group):
        id=f'L{level}-{i+1:02}'
        im=draw_picture(kind,i+level,level);im.tobytes()
        (ROOT/'data'/f'{id}.raw').write_bytes(im.tobytes())
        catalog.append(dict(id=id,level=level, title={'apple':'Alma','flower':'Virág','cup':'Bögre','kite':'Papírsárkány','house':'Ház','fish':'Hal','cat':'Macska','robot':'Robot','rocket':'Rakéta','owl':'Bagoly','boat':'Vitorlás','portrait':'Portré','castle':'Kastély','mountains':'Hegyvidék'}[kind],size=S))
(ROOT/'data'/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
# Original studio icon – abstract paint palette and pencil.
for size in (192,512):
    im=Image.new('RGB',(size,size),'#193c39');d=ImageDraw.Draw(im)
    def sc(t):return tuple(round(x*size/512) for x in t)
    d.ellipse(sc((88,95,424,417)),fill='#f4c767');d.ellipse(sc((295,258,452,425)),fill='#193c39')
    for b,col in [((125,170,187,232),'#dd6248'),((204,130,266,192),'#fffdf8'),((282,158,344,220),'#73b5a2'),((120,255,182,317),'#193c39')]:d.ellipse(sc(b),fill=col)
    d.polygon([sc(p) for p in [(277,376),(368,127),(391,114),(412,133),(320,389),(278,413)]],fill='#fffdf8')
    d.polygon([sc(p) for p in [(277,376),(320,389),(278,413)]],fill='#dd6248')
    im.save(ROOT/'public'/'icons'/f'icon-{size}.png')
# A playful paper collage for the home screen.
im=Image.new('RGBA',(480,480),(0,0,0,0));d=ImageDraw.Draw(im)
d.rounded_rectangle((53,35,426,436),radius=20,fill='#f4c767')
d.rounded_rectangle((30,55,404,446),radius=18,fill='#fffdf8',outline='#e3d6af',width=4)
cat=draw_picture('cat',0,2).resize((310,310));cat=Image.merge('RGBA',(cat,cat,cat,Image.new('L',cat.size,255)))
im.alpha_composite(cat,(62,94));d=ImageDraw.Draw(im)
d.line((218,85,218,410),fill='#dd6248',width=7);d.line((53,245,385,245),fill='#dd6248',width=7)
d.ellipse((325,36,416,127),fill='#dd6248');d.line((350,81,391,81),fill='#fffdf8',width=7);d.line((370,60,370,102),fill='#fffdf8',width=7)
im.save(ROOT/'public'/'cover.png')
