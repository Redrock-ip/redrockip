// Each five-bit row is one scanline of a 5×7 sprite. Letter spacing and
// baselines stay on the pixel grid, including on machines without webfonts.
import {rockParts} from './residential-world.js?v=mesa1';
const glyphs={
  ' ':[0,0,0,0,0,0,0], '0':[14,17,19,21,25,17,14], '1':[4,12,4,4,4,4,14],
  '2':[14,17,1,6,8,16,31], '3':[30,1,1,14,1,1,30], '4':[2,6,10,18,31,2,2],
  '5':[31,16,16,30,1,1,30], '6':[6,8,16,30,17,17,14], '7':[31,1,2,4,8,8,8],
  '8':[14,17,17,14,17,17,14], '9':[14,17,17,15,1,2,12],
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
  D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
  G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],
  J:[7,2,2,2,18,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
  a:[0,0,14,1,15,17,15],b:[16,16,30,17,17,17,30],c:[0,0,15,16,16,16,15],
  d:[1,1,15,17,17,17,15],e:[0,0,14,17,31,16,14],f:[6,9,8,28,8,8,8],
  g:[0,15,17,17,15,1,14],h:[16,16,30,17,17,17,17],i:[4,0,12,4,4,4,14],
  j:[2,0,6,2,2,18,12],k:[16,16,18,20,24,20,18],l:[12,4,4,4,4,4,14],
  m:[0,0,26,21,21,17,17],n:[0,0,30,17,17,17,17],o:[0,0,14,17,17,17,14],
  p:[0,30,17,17,30,16,16],q:[0,15,17,17,15,1,1],r:[0,0,23,24,16,16,16],
  s:[0,0,15,16,14,1,30],t:[8,8,30,8,8,9,6],u:[0,0,17,17,17,19,13],
  v:[0,0,17,17,17,10,4],w:[0,0,17,17,21,21,10],x:[0,0,17,10,4,10,17],
  y:[0,17,17,17,15,1,14],z:[0,0,31,2,4,8,31],
  '-':[0,0,0,31,0,0,0],'+':[0,4,4,31,4,4,0],'×':[0,17,10,4,10,17,0],
  "'":[6,6,4,0,0,0,0],',':[0,0,0,0,0,6,4],'.':[0,0,0,0,0,6,6],':':[0,6,6,0,6,6,0],';':[0,6,6,0,6,4,8],
  '(':[2,4,8,8,8,4,2],')':[8,4,2,2,2,4,8],'{':[3,4,4,8,4,4,3],'}':[24,4,4,2,4,4,24],
  '[':[14,8,8,8,8,8,14],']':[14,2,2,2,2,2,14],'<':[1,2,4,8,4,2,1],'>':[16,8,4,2,4,8,16],
  '/':[0,1,2,4,8,16,0],'=':[0,0,31,0,31,0,0],'_':[0,0,0,0,0,0,31],
  '≤':[2,4,8,4,2,0,31],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],
  '*':[0,4,21,14,21,4,0],'#':[10,10,31,10,31,10,10],'%':[25,25,2,4,8,19,19]
};
export function pixelText(g,text,x,y,unit,color,align='center'){
  x-=align==='left'?0:(text.length*6-1)*unit/2;
  x=Math.round(x*2)/2;y=Math.round((y-3.5*unit)*2)/2;
  g.fillStyle=color;
  for(const c of text){
    const glyph=glyphs[c]||glyphs['?'];
    for(let i=0;i<7;i++)for(let j=0;j<5;j++)if(glyph[i]&(16>>j))g.fillRect(x+j*unit,y+i*unit,unit,unit);
    x+=6*unit;
  }
}

// Poses use the original mesa coordinates. The five parts have independent
// pivots, so the planted foot, the hand on a prop and the gaze can stay put.
export function createCast(makeCanvas,image){
  const [body,left,right,heel,toe]=rockParts(makeCanvas,image);
  const {sin,cos,abs,max,min,round}=Math;
  const ink='#260311',cream='#fff3b3',coral='#ff5f56',amber='#ffbe3e',blue='#69ecff';
  function hand(g,x,y,w,angle=0){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(w/150,w/150);left(g,-367,-1000);g.restore();
  }
  function actor(g,role,t,x,y,width,p={}){
    const {stride=0,speed=0,lean=0,handL,handR,seated=false,air=0,work=0,happy=0,look=0,tilt=0,night=false}=p;
    const scale=width/1125,step=sin(stride)*speed;
    const blink= t%3.75>3.6, wave=sin(t*5);
    const rise=-abs(step)*83+sin(t*(role==='daily'?2:4))*13+(p.dip||0);
    const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    function pixelPath(points,c,w=20){
      for(let k=2;k<points.length;k+=2){
        const x=points[k-2],y=points[k-1],dx=points[k]-x,dy=points[k+1]-y,n=max(1,Math.ceil(max(abs(dx),abs(dy))/13));
        for(let j=0;j<=n;j++)b(round((x+dx*j/n)/10)*10-w/2,round((y+dy*j/n)/10)*10-w/2,w,w,c);
      }
    }
    function plate(x,y,w,h,c,r=14){
      b(x+r,y,w-2*r,h,c);b(x,y+r,w,h-2*r,c);
    }
    function shine(x,y,s,c){
      b(x-s,y-s*.32,s*2,s*.64,c);b(x-s*.32,y-s,s*.64,s*2,c);
    }
    function eye(x,y,style){
      if(style==='blink')b(x-42,y+6,84,20,cream);
      if(style==='happy')pixelPath([x-43,y+18,x-12,y-16,x+12,y-16,x+43,y+18],cream,22);
      if(style==='sleep')pixelPath([x-44,y,x-17,y+23,x+20,y+23,x+44,y],cream,19);
      if(style==='bright'){plate(x-30,y-48,60,96,cream,12);b(x-20,y-42,23,25,'#fff');}
    }
    function face(){
      // A stepped patch follows the undercut in the sandstone, leaving the
      // strata and chin intact. Facial animation stays on the same local plane.
      pixelPath([535,768,624,716,742,694,836,692],ink,81);
      plate(553,714,317,116,ink,22);
      plate(586,776,221,88,ink,20);
      g.save();g.translate(716,746);g.rotate(-.155+tilt);
      for(const q of [-1,1]){
        if(role==='daily'){
          plate(q*121-26,43,54,23,coral,6);
          b(q*121-15,40,11,16,'#ffaf89');
        }else{
          plate(q*122-24,56,48,18,coral,5);
          b(q*122-17,54,11,13,'#ffaf89');
        }
      }
      // Express every mood with eyes and cheeks only.
      if(role==='runner'){
        for(const q of [-1,1])eye(q*85,-5,happy?'happy':'bright');
      }else if(role==='clock'||role==='mobile'){
        // A single warm pixel shape per eye, even during the power cut.
        for(const q of [-1,1]){
          if(role==='clock'&&work>.45){
            pixelPath([q*121,-35,q*57,3,q*121,34],cream,27);
          }else{
            const x=q*85+9, h=blink?19:83+round(happy*17);
            plate(x-28,-h/2,56,h,cream,9);
          }
        }
      }else if(role==='office'){
        // Unframed eyes track the monitor, then briefly glance at the keys.
        for(const q of [-1,1]){
          const x=q*89+7,y=round(look*22)-4;
          if(blink)b(x-33,y+6,66,18,cream);
          else{
            plate(x-32,y-47,64,92,'#fff1ae',11);
            b(x-21,y+29,42,16,'#ffbb52');
            b(x-20,y-38,22,24,'#fffef2');
          }
        }
      }else if(role==='daily'){
        const sleepy=night&&(t%4.8<2.55);
        for(const q of [-1,1])eye(q*85,-5,sleepy?'sleep':blink?'blink':night?'bright':'happy');
      }else if(role==='host'){
        // Both chevrons face the centre throughout the live presentation.
        for(const q of [-1,1]){
          const k=q*93,h=39+round(6*happy);
          pixelPath([k+q*32,-h,k-q*32,0,k+q*32,h],cream,30);
        }
      }
      g.restore();
    }
    function costume(){
      if(role==='clock'){
        // Brass lamp and hard hat, perched on the highest mesa.
        plate(286,42,325,109,ink,30);plate(303,53,290,92,'#ef8619',30);
        plate(349,26,178,109,ink,24);plate(363,42,150,95,amber,19);
        plate(252,112,402,53,ink,10);b(269,123,367,24,cream);
        plate(448,43,80,86,'#442a45',12);plate(465,59,48,52,cream,10);
        if(work>.3){
          const a=200+round((t*255)%151);
          pixelPath([167,a,143,a+60,175,a+65,167,a],blue,26);
          b(141,a+28,16,26,'#f6fcff');
        }
      }else if(role==='host'){
        pixelPath([278,689,242,576,293,418,451,299,643,309,766,385],'#341537',55);
        pixelPath([278,689,242,576,293,418,451,299,643,309,766,385],'#884598',24);
        plate(228,597,170,203,ink,35);plate(247,614,131,165,'#514582',31);
        plate(272,637,79,106,'#fa718d',18);shine(312,690,31,cream);
        pixelPath([336,763,392,836,548,856],'#160e2b',28);
        plate(510,825,81,53,'#2a213b',11);b(525,837,40,12,'#a392ca');
        for(const j of [-1,1])plate(591+j*90,891,94,90,amber,13);
        plate(595,897,72,69,'#bb2245',13);
      }else if(role==='daily'){
        // Knitted cap with a pompom.
        plate(252,61,370,125,'#27204c',21);
        plate(274,48,323,101,'#4c59a1',21);
        plate(318,12,232,70,'#514776',24);
        plate(291,-33+wave*9,85,85,cream,19);
        for(let j=0;j<7;j++)b(268+j*50,111,30,54,'#87c4e4');
        shine(479,74,32,yellow);
      }else if(role==='mobile'){
        pixelPath([479,911,552,952,713,996],'#2c3472',45);
        plate(626,934,99,101,'#193454',20);b(644,954,60,34,blue);
        plate(299,364,175,165,'#431032',25);plate(314,378,145,134,'#243864',19);
        for(let i=0;i<3;i++)b(338+i*36,454-i*22,24,31+i*22,blue);
      }else if(role==='office'){
        pixelPath([604,919,630,947,616,1018],amber,33);
        b(594,927,69,25,'#8d3350');
      }
    }
    const yellow='#ffce55';
    if(role==='runner'){
      // Joint centres measured in the supplied 960 × 540 loop. A full
      // left/right stride takes sixteen frames. The stance foot travels
      // straight back, then comes forward on a lifted arc.
      const n=p.frame%16,i=n%8,j=(n+8)%16;
      const xBoot=[324,326,334,344,356,368,378,386,388,380,372,364,356,348,340,332];
      const lift=[0,6,12,16,18,16,12,6,0,0,0,0,0,0,0,0];
      const swing=[0,6,10,14,14,14,10,6,0,-4,-8,-10,-12,-10,-8,-4][n];
      const bob=[0,0,2,4,6,4,2,0][i];
      const part=(draw,x,y,px,py)=>{
        g.save();g.translate(x,y);g.scale(.21,.21);draw(g,-px,-py);g.restore();
      };
      part(heel,xBoot[n],459-lift[n],477,1141);
      part(left,331-swing,421+bob,364,1001);
      // The shell flattens slightly at foot contact. The hands and feet
      // keep their own dimensions through the compression.
      const top=[226,228,232,242,246,242,232,228][i];
      const w=[236,236,236,244,248,244,236,236][i];
      g.save();g.translate(x,top);g.scale(w/1122,(434+bob-top)/1000);
      g.translate(-615,-98);body(g);face();g.restore();
      part(toe,xBoot[j]+36,455-lift[j],798,1084);
      part(right,435+swing,400+bob,900,889);
      return;
    }
    g.save();g.translate(x,y);g.scale(scale,scale);g.translate(-627,-1207);
    if(!seated) {
      heel(g,-step*157-air*118,-max(0,cos(stride))*speed*122-air*49,-step*.47+air*.38);
      toe(g,step*151+air*110,46+min(0,cos(stride))*speed*117-air*96,step*.49-air*.39);
    }
    g.save();g.translate(627,1085+rise);g.rotate(lean+.044*step);
    g.scale(p.wide||1,p.tall||1);g.translate(-627,-1085);
    body(g);face();costume();
    g.restore();
    function fist(draw,pos,bx,by,dx,dy,angle){
      if(pos===false)return;
      if(!pos)draw(g,dx,dy+rise,angle);
      else draw(g,627+pos[0]/scale-bx,1207+pos[1]/scale-by,pos[2]||0);
    }
    fist(left,handL,367,1000,step*123-air*92,wave*22-abs(step)*95-air*134,.48*step);
    fist(right,handR,900,900,-step*119+air*179,cos(t*5)*16-abs(step)*78-air*161,-.48*step);
    g.restore();
  }
  return {actor,hand};
}
