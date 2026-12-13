// Pixel sets share the original No. 02 body, fists, boots and orthographic Earth.
import {createCast,pixelText} from './mesa-cast.js?v=mesa6';
import {sphere} from './residential-world.js?v=mesa1';

const PI = Math.PI, turn = PI*2, {sin,cos,round,floor,abs,min,max,sqrt} = Math;
const clamp = x => min(1,max(0,x));
const mod = (x,d) => (x%d+d)%d;
const mix = (a,b,t) => a+(b-a)*t;
const ramp = (x,a,b) => clamp((x-a)/(b-a));
function ease(x,a=0,b=1) { const f=ramp(x,a,b); return f*f*(3-2*f); }
const noise = i => mod(sin(i*71.79+7.5)*43758,1);
function tint(a,b,t) {
  const c = [1,3,5].map(i=>round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)));
  return 'rgb('+c.join(',')+')';
}
export const posters = {
  'datacenter':1.48, 'mobile':1.53, 'bandwidth':.15, 'short-term-residential':2.08,
  'static-residential':1.4, 'daily-residential':3.35, 'live-connection':2.26
};

export function createFilm(canvas, slug, assets, makeCanvas) {
  const cast=createCast(makeCanvas,assets.rock);
  const role={mobile:'mobile',bandwidth:'runner','short-term-residential':'clock',
    'static-residential':'office','daily-residential':'daily','live-connection':'host'}[slug];
  const world = assets.map && sphere(makeCanvas,assets.map);
  let g=canvas.getContext('2d',{alpha:false});
  const dark='#1a142c', cream='#fff2d6', mint='#69ffda', yellow='#ffcd5b', red='#ff4e4a';
  let day,t;
  function block(x,y,w,h,c) {
    g.fillStyle=c;g.fillRect(round(x),round(y),round(x+w)-round(x),round(y+h)-round(y));
  }
  function path(p) {
    g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2) g.lineTo(p[i],p[i+1]);
  }
  function poly(p,c){ path(p);g.closePath();g.fillStyle=c;g.fill(); }
  function line(p,c,w=1){ path(p);g.lineWidth=w;g.strokeStyle=c;g.stroke(); }
  function circle(x,y,r,c,ry=r) {
    g.beginPath();g.ellipse(x,y,r,ry,0,0,turn);g.fillStyle=c;g.fill();
  }
  function ring(x,y,r,c,w=1,start=0,end=turn) {
    g.beginPath();g.arc(x,y,r,start,end);g.lineWidth=w;g.strokeStyle=c;g.stroke();
  }
  function fade(a,fn){
    if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore();
  }
  function local(x,y,fn,s=1,angle=0) {
    g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore();
  }
  function clip(x,y,w,h,fn) {
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore();
  }
  function gradient(y,h,...colors) {
    const grad=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
    return grad;
  }
  function halo(x,y,r,c) {
    const a=g.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
    g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function label(str,x,y,size,c,align='center'){
    pixelText(g,str,x,y,size/10,c,align);
  }
  // Chamfered pixel housings with a lit top lip and a separate shadow face.
  function housing(x,y,w,h,face,edge=dark,light='#ffffff65',d=3) {
    const cut=(a,b,u,v,k,c)=>{
      block(a+k,b,u-2*k,v,c);block(a,b+k,k,v-2*k,c);block(a+u-k,b+k,k,v-2*k,c);
    };
    cut(x,y,w,h,d,edge);cut(x+2,y+2,w-4,h-4,max(1,d-1),face);
    block(x+d+1,y+2,w-2*d-2,1,light);block(x+d+1,y+h-4,w-2*d-2,2,'#12092642');
  }
  function star(x,y,r,c) {
    block(x-r,y-1,2*r,2,c);block(x-1,y-r,2,2*r,c);
    if(r>4)block(x-2,y-2,4,4,c);
  }
  function stars(seed,count,height,c) {
    for(let i=1;i<=count;i++){
      const x=noise(i+seed)*450, y=noise(3*i+seed)*height;
      const shine=(sin(t*2.4+i*7)+1)/2;
      if(i%8===0)star(x,y,2+shine*3,c);
      else block(x,y,i%6?1:2,i%6?1:2,shine>.35?c:'#ffffff40');
    }
  }
  function backdrop(sunny=day) {
    const {set}=assets, h=set.height/2;
    g.save();g.imageSmoothingEnabled=false;
    g.drawImage(set,0,sunny?h:0,set.width,h,0,0,450,300);
    g.restore();
  }
  function rock(x,y,width,pose){cast.actor(g,role,t,x,y,width,pose);}
  function hand(...args){cast.hand(g,...args);}
  function orb(x,y,color) {halo(x,y,8,color+'82');circle(x,y,2.6,color);block(x-1,y-1,2,2,cream);}
  function mobile(){
    backdrop();
    stars(53,27,174,day?'#ffffffb8':'#bedeff');
    const cx=335,cy=133,r=91;
    const tick=t%3.85,tap=ease(tick,.08,.53)-ease(tick,.64,1.03);
    const send=ramp(tick,.53,1.34);
    halo(cx,cy,145,day?'#fffbd4ee':'#2eabffd0');
    circle(cx,cy,r+2,'#dcffff');
    local(cx,cy,()=>{g.translate(-490,-535);world(g,34+t*10,day);},r/245);
    ring(cx,cy,r-1,'#b9ffffc9',2);
    const beacon=[219,119];
    const pts=[[271,134],[313,71],[373,79],[336,126],[402,140],[307,191],[370,173]];
    for(let i=0;i<pts.length;i++) {
      const [x,y]=pts[i], [a,b]=i?pts[[0,0,1,0,2,3,4][i]]:beacon;
      const k=i?clamp((tick-1.04-.18*i)*1.62):send;
      const my=min(b,y)-(i?29:25);
      const arc=u=>[a+(x-a)*u,b*(1-u)**2+2*my*u*(1-u)+y*u*u];
      const trail=[];
      for(let j=0;j<=34;j++) {
        const [u,v]=arc(j/34);
        if(j%3===0)block(u-1,v-1,2,2,cream);
        trail.push(...arc(k*j/34));
      }
      fade(1-ease(tick,3.29,3.84),()=>{line(trail,'#6d29449e',3.5);line(trail,'#ffdb65',2);});
      if(k>0&&k<1)orb(...arc(k),'#fffbc2');
      circle(x,y,5,'#212346');circle(x,y,4,cream);circle(x,y,2.6,'#f43049');
      fade(ease(k,.82,1)-ease(tick,3.38,3.84),()=>{
        halo(x,y,18,'#ffeca9d2');ring(x,y,6+6*mod(t*1.38-i*.21,1),'#fffadbaf',1.5);
      });
    }
    // Broadcast ripples are phase-locked to the touch on the screen.
    for(let i=0;i<3;i++){
      const p=ramp(tick,.52+i*.22,1.78+i*.22);
      fade(sin(p*PI),()=>{
        ring(...beacon,10+p*50,day?'#e33746':'#7cfff2',4,-1.71,-.42);
        ring(...beacon,11+p*50,cream,1.4,-1.71,-.42);
      });
    }
    local(232+25*sin(t*.53),37+9*cos(t*.68),()=>{
      line([-27,0,25,0],dark,4);
      for(const u of [-32,11]){
        housing(u,-7,21,14,'#386294','#243355','#9dfcff',1);
        for(let j=0;j<3;j++)block(u+4+j*6,-5,1,10,'#7ccef2');
        block(u+1,0,19,1,'#9ce8ff');
      }
      housing(-8,-9,16,18,'#ffbb67',dark,cream,2);
      block(-1,-16,2,8,dark);orb(0,-15,red);poly([-9,8,9,8,0,15],cream);
    },.87,-.38+.09*sin(t));
    circle(142,201,58,'#210b2d9e',7);
    rock(138,199,132,{lean:.07*tap-.024,handL:[-28,-27+4*cos(t*3),.25],handR:false,
      happy:ease(tick,1,1.4)-ease(tick,2.92,3.5),dip:41*tap});
    // A tilted glass phone, caught in the light above the cliff.
    halo(209,157,53,'#57ffff63');
    local(207,156,()=>{
      housing(-22,-40,44,80,'#8680a3',dark,'#faf2ed',5);
      block(-22,-25,1,11,'#dfe7ff');block(-23,-21,2,6,dark);
      block(-18,-36,36,71,gradient(-36,70,'#132349','#186695'));
      block(-7,-36,14,3,dark);block(-6,30,12,1,cream);
      for(let i=0;i<4;i++)block(-11+i*6,-3-i*5,4,6+i*5,i<=floor(4*send)?mint:'#ffffff42');
      circle(0,16,9,tap>.77?yellow:'#ff5958');
      line([-4,16,-1,19,5,13],'white',2);
      if(tap>0)ring(0,16,9+(1-tap)*7,cream,1.4);
      poly([-18,-36,11,-36,-18,-7],'#ffffff19');
    },1,.146);
    hand(175+27*tap,180-9*tap,21,-.38);
    for(let i=0;i<14;i++){
      const p=mod(t*.27+i/14,1);
      fade(sin(p*PI),()=>star(41+i*17+sin(t+i)*6,213-51*p,1+noise(i)*2,'#fff9ac'));
    }
  }

  // The city moves independently of the speed trace. Bake complete rows of
  // buildings once so the windows stay attached as they cross the frame.
  let city,cityDay;
  function district(layer){
    const dest=g, surface=makeCanvas(720,168);
    g=surface.getContext('2d');
    const palette=day?
      [['#9ebde0','#adcce5','#c0d8ef'],['#678bc0','#769dce','#a1c6e5'],['#385894','#436aa3','#7bb6d7']]:
      [['#312751','#392d60','#51416f'],['#201e48','#272356','#3d396e'],['#141835','#1a2145','#32386a']];
    const [side,front,edge]=palette[layer];
    const bulbs=day?['#f7ffff','#dbf5ff','#c9e1fa','#ffedb6']:['#7cb5fc','#74efff','#fff0a1','#ff9970'];
    for(let x=-2,k=0;x<720;k++){
      const seed=layer*81+k*13+93;
      const w=14+floor(noise(seed)*17)+layer*4;
      const h=38+floor(noise(seed+5)*66)-layer*6;
      const roof=168-h, split=x+floor(w*.29);
      block(x,roof,w,h,front);
      block(x,roof,split-x,h,side);
      block(split,roof,w-split+x,1,edge);
      if(k%3===0){
        block(x+3,roof-5,w-9,5,side);
        block(split,roof-5,7,5,front);
        block(x+7,roof-14,1,10,side);
        block(x+6,roof-15,3,2,day?'#fff6b1':'#ff787f');
      }else if(k%4===1)block(x+w-9,roof-5,6,5,front);
      for(let dy=6;dy<h;dy+=6){
        for(let dx=3;dx<w-2;dx+=5){
          const j=noise(seed+dy*33+dx);
          if(j<.47)continue;
          const lit=j>.84-layer*.04&&layer>0;
          block(x+dx,roof+dy,2+(k%3===2),2,lit?bulbs[floor(noise(seed+dy+dx)*4)]:edge);
          if(lit&&layer===2&&!day)block(x+dx,roof+dy+2,2,1,'#3a5582');
        }
      }
      x+=w+floor(noise(seed+3)*6);
    }
    g=dest;
    return surface;
  }
  function skyline(frame){
    if(!city||day!==cityDay){
      city=[0,1,2].map(district);cityDay=day;
    }
    block(0,0,450,263,day?gradient(0,196,'#5cacf2','#bce6ff','#fff0ce'):
      gradient(0,242,'#0d1030','#18153b','#31204d','#5d315a'));
    if(day){
      halo(379,146,68,'#fff7cc9a');
      for(let i=0;i<8;i++){
        const x=mod(i*197-t*3,562)-98,y=96+floor(noise(i)*70);
        const shade=i%2?'#fff9e8':'#f2fbff';
        block(x,y,92,3,shade);block(x+13,y-4,68,4,shade);
        block(x+26,y-9,42,6,shade);block(x+33,y-13,21,4,shade);
        block(x+10,y+5,36,1,'#fff5e3');
      }
    }else{
      stars(38,83,166,'#aecfff');
      for(let i=0;i<8;i++){
        block(0,124+i*8,450,2,'#ff5d8507');
        block(0,127+i*8,450,1,'#ff774308');
      }
    }
    g.save();g.imageSmoothingEnabled=false;
    for(const [i,layer] of city.entries()){
      const x=-floor(mod(frame*(i+1)*2*(450/960),720));
      for(let n=x;n<450;n+=720)g.drawImage(layer,n,94+i*3);
    }
    g.restore();
    const edge=day?'#115582':'#63e9ff';
    block(0,262,450,38,day?'#41567b':'#161126');
    block(0,262,450,2,edge);block(0,264,450,1,day?'#f1fdff':'#495bbd');
    block(0,266,450,1,day?'#81d6fa':'#292252');
    for(let i=0;i<2;i++){
      const period=64*(i+1),offset=-(frame%8)*period/8;
      for(let x=offset;x<960;x+=period){
        block(x*450/960,276+15*i,(30+i*24)*450/960,2+i,day?'#94aace':'#443760');
      }
    }
  }

  // All network coordinates are in the original GIF's 960 × 540 frame.
  // Upper right, upper left, lower right, lower left, twelve frames per hop.
  const nodes=[[57,185],[177,93],[301,169],[393,61],[585,61],[681,165],[801,89],[913,189]];
  const routes=[6,1,5,2];
  function trafficGraph(f){
    const wire=day?'#3976a9':'#40598d',light=day?'#035a91':'#64eeff';
    for(let i=1;i<nodes.length;i++){
      const [a,b]=nodes[i-1],[x,y]=nodes[i];
      const n=max(x-a,abs(y-b))/2;
      for(let j=0;j<n;j++)block(mix(a,x,j/n),mix(b,y,j/n),2,2,wire);
      const u=mod(f/16+i*.29,1);
      block(mix(a,x,u)-2,mix(b,y,u)-2,4,4,day?'#fffce9':'#bcdeff');
    }
    nodes.forEach(([x,y],i)=>{
      const high=(i+floor(f/6))%3===0;
      if(high)halo(x,y,16,day?'#ffffe99c':'#54d8ff70');
      block(x-5,y-5,10,10,high?light:wire);
      block(x-3,y-3,6,6,high?'#f4ffff':day?'#7ac9ed':'#6688c2');
    });
    // Two complete tours of the infinity sign in a single 48-frame loop.
    halo(481,61,80,day?'#fffbc675':'#ff98242f');
    for(const border of [true,false])for(let i=0;i<160;i++){
      const a=turn*i/160,x=481+48*cos(a),y=61+18*sin(2*a);
      if(border)block(x-5,y-5,11,12,day?'#b44729':'#551d36');
      else{
        block(x-4,y-4,8,8,day?'#ff9d2f':'#ffb340');
        block(x-3,y-4,7,3,'#ffdf71');
      }
    }
    for(let j=5;j>=0;j--){
      const a=turn*f/24-.05*j,x=481+48*cos(a),y=61+18*sin(2*a);
      if(j===0){halo(x,y,18,'#ffdb7088');star(x,y,6,'#fffdda');}
      else block(x-3,y-3,7,7,j<4?'#fff6bc':'#ffd969');
    }
    block(386,106,190,20,day?'#23619b':'#67d9ff');
    block(388,108,186,16,'#14264b');
    for(let i=0;i<11;i++){
      const active=mod(i-floor(f/2),4);
      block(392+16*i,110,12,12,active?'#99ffab':'#49c583');
    }
  }
  function packet(f){
    // The map card bobs independently. Its pin drops on each new route
    // and rebounds once, changing colour along with the network handoff.
    const x=541,y=[210,208,206,204,206,208,210,212][f%8];
    const c=['#ff575b','#54d7ff','#6bff87','#ffbd37'][floor(f/12)];
    block(x-35,y-2,70,82,'#301533');block(x-27,y+77,16,8,'#301533');
    block(x-33,y,66,78,f%12<4?'#fffefa':'#fff7dc');
    block(x-25,y+78,12,4,'#fffefa');block(x-22,y+82,6,2,'#fffefa');
    for(let j=-18;j<=18;j+=2){
      const w=2*round(sqrt(max(0,91-j*j/4))),m=2*round(w*.23);
      block(x-w,y+50+j,w*2,2,'#195393');
      if(w>2)block(x-w+2,y+50+j,w*2-4,2,'#378cde');
      block(x-m,y+50+j,2,2,'#84daff');block(x+m,y+50+j,2,2,'#84daff');
    }
    block(x-18,y+50,36,2,'#9fe6ff');
    const py=y+[-10,-4,6,18,20,14,14,20,18,18,18,18][f%12];
    block(x-9,py+3,18,15,c);block(x-7,py,14,21,c);
    block(x-4,py+21,8,3,c);block(x-2,py+24,4,3,c);
    block(x-4,py+5,6,6,'#fff');
  }
  // Start coordinates and colour index of the two packet speeds.
  const streams=[[52,384,0],[68,316,0],[456,356,0],[1006,394,0],
    [854,272,1],[934,270,1],[184,340,1],[1028,316,1],
    [720,398,2],[178,252,2],[72,346,2],[978,304,2],
    [224,318,3],[1088,392,3],[910,298,3],[570,268,3]];
  function bandwidth(){
    // Keep the measured 2.4s loop for the actor and signal. Let scenery
    // scroll continuously, so there is no background cut at the wrap.
    const frame=floor(t*20+1e-6),f=frame%48,phase=f%12;
    skyline(frame);
    g.save();g.scale(450/960,300/540);
    trafficGraph(f);
    const colors=day?['#116df0','#db4054','#00a375','#ff8d19']:['#5decff','#ff739c','#98ff9a','#ffce54'];
    for(const [start,y,color] of streams){
      const x=mod(start+frame*(color%2?12:16)+64,1152)-64;
      for(let j=0;j<7;j++)fade((1-j/7)**2,()=>block(x-j*8,y+(j?2:0),j?5:8,j?4:8,colors[color]));
    }
    circle(378,474,52+7*sin(f*PI/4),'#120d28ae',6);
    rock(380,472,236,{frame:f,happy:phase<5});
    const [dx,dy]=nodes[routes[floor(f/12)]];
    const sx=369,sy=250+[0,2,5,9,12,9,5,2][f%8];
    const n=round(Math.hypot(dx-sx,dy-sy)/8);
    const end=min(1,(phase+1)/3);
    for(let j=0;j<=floor(n*end);j++){
      const u=j/n;
      block(mix(sx,dx,u)-2,mix(sy,dy,u)-2,4,4,(j+f)%5===0?cream:colors[0]);
    }
    if(phase<4)star(sx,sy,7-phase,yellow);
    if(phase>=2){
      if(phase<=6)ring(dx,dy,9+phase*4,day?'#dc7700':'#ffe78d',2);
      block(dx-9,dy-9,18,18,day?'#e97216':'#ffc739');block(dx-5,dy-5,10,10,cream);
    }
    packet(f);
    g.restore();
  }

  // Round bamboo fan. Its handle and all the painted ribs share one pivot
  // at the wrist. Rasterise the paper once so it keeps its tiny pixel motifs.
  let fan;
  function coolingFan(x,y,angle,tilt){
    if(!fan){
      const dest=g;
      fan=makeCanvas(84,126);g=fan.getContext('2d');
      g.translate(42,106);
      const ink='#21183a',wood='#ab593b';
      block(-5,-47,10,63,ink);block(-3,-47,6,61,wood);block(-2,-45,2,58,'#ffdb87');
      for(let j=-35;j<=35;j++){
        const w=round(38*sqrt(1-(j/35.1)**2)),y=j-68;
        block(-w,y,w*2,1,ink);
        if(w>8)block(-w+2,y,w*2-4,1,j<-5?'#9af2e9':'#49c7dc');
        if(w>13&&j>-32&&j<31)block(-w+4,y,w*2-8,1,j<-2?'#daf9eb':'#72e2ec');
      }
      for(let j=-7;j<=7;j++){
        const a=j*.137;
        const h=75-40*(j/7)**2;
        line([0,-26,sin(a)*h,-26-cos(a)*h],'#1795b55c',1);
      }
      // Little setting sun, red mesa and waves on the paper.
      for(let j=-8;j<=8;j++){
        const w=round(sqrt(70-j*j));
        block(12-w,-81+j,2*w,1,'#ff7353');
      }
      for(let j=0;j<7;j++){
        block(-12-j*2,-79+j*3,10+4*j,3,j<3?'#ff7e38':j<5?'#e74433':'#a43140');
        if(j>2)block(3-j,-79+j*3,7+2*j,3,j<5?'#f76138':'#c33637');
      }
      for(let j=0;j<3;j++)for(let k=-24+j*4;k<23-j*4;k+=2){
        const py=-58+j*5+round(1.5*sin(k*.3+j));
        block(k,py,2,2,j===1?'#fff4c7':'#258db5');
      }
      for(let j=-3;j<=3;j++)line([0,-25,j*5,-38],j%2?wood:'#ffc06e',1.6);
      block(-6,-34,12,9,ink);block(-4,-33,8,6,'#dc6142');block(-4,-33,8,2,'#ffcf68');
      g=dest;
    }
    local(x,y,()=>{
      g.scale(tilt,1);g.imageSmoothingEnabled=false;
      g.drawImage(fan,-42,-106);
    },1,angle);
    hand(x,y,28,angle-.15);
  }

  function droplet(x,y,s){
    local(round(x),round(y),()=>{
      // Stepped tip, bright rim and two specular pixels.
      for(let j=0;j<23;j++){
        const r=j<14?1+floor(j*.54):round(sqrt(max(0,64-(j-15)**2)));
        block(-r-1,j-12,2*r+2,1,'#1a2b63');
        if(j>1&&j<22)block(-r,j-12,2*r,1,j>17?'#2999ee':'#5ce1fd');
      }
      block(-3,-3,2,6,'#ebffff');block(-4,3,3,2,'#ebffff');
    },s);
  }

  // A front elevation of the mesa: a tall left butte and two lower pinnacles.
  // The head and torso pivot independently above the planted feet.
  let crown,torso,sole;
  function seatedSprites(){
    if(crown) return;
    crown=makeCanvas(120,84);
    const dest=g;
    g=crown.getContext('2d');
    const ink='#25091c',edge='#31051b',deep='#62091f',shadow='#8c102a',red='#b51b2e',hot='#df3429',
      orange='#fb5e2a',sun='#ff963c',glint='#ffbb58';
    // Fill whole pixels on each scanline, including the stepped horizontal strata.
    function layer(color,...points) {
      for(let y=0;y<g.canvas.height;y++){
        const cross=[];
        for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
          const a=points[j+1],b=points[i+1];
          if((a<=y)===(b<=y))continue;
          cross.push(round(points[j]+(y-a)*(points[i]-points[j])/(b-a)));
        }
        cross.sort((a,b)=>a-b);
        for(let i=0;i<cross.length;i+=2)block(cross[i],y,cross[i+1]-cross[i],1,color);
      }
    }
    layer(edge,1,53,10,46,12,37,19,33,20,25,26,20,26,6,30,2,57,2,63,6,63,15,
      67,15,70,12,83,12,88,16,89,28,94,25,101,25,106,29,106,37,113,43,
      114,49,119,53,119,62,113,68,99,71,90,78,74,82,46,82,29,77,22,72,6,67,1,62);
    layer(deep,4,54,13,46,15,38,22,35,23,26,29,21,29,7,33,5,57,5,60,8,60,19,
      69,20,72,15,83,15,85,18,87,32,94,31,96,28,101,28,103,31,104,39,111,44,111,51,
      116,54,116,61,111,65,98,68,87,75,74,79,43,78,28,72,22,69,7,64);
    layer(shadow,13,48,15,38,22,35,23,26,29,21,29,7,56,5,59,7,60,24,41,32,34,39);
    layer(red,30,7,58,6,59,23,54,25,53,14,49,14,48,26,34,24,34,19,31,18);
    block(36,11,3,12,deep);block(43,11,6,8,shadow);block(52,9,5,11,hot);
    layer(orange,28,8,32,5,56,5,60,8,60,11,52,10,49,12,35,10,28,12);
    block(32,5,23,3,sun);block(34,5,15,1,glint);block(49,9,4,1,red);
    layer(red,64,23,68,19,71,16,83,15,85,20,87,33,78,29,74,23);
    block(78,19,4,11,shadow);block(82,19,2,6,hot);
    layer(orange,68,20,72,15,82,15,85,18,76,18,74,20);
    block(73,15,8,2,sun);block(94,29,8,8,red);block(96,28,5,2,sun);
    layer(hot,22,34,23,27,32,22,45,22,50,20,58,21,64,25,73,26,82,31,
      60,30,47,28,38,28,31,33);
    layer(orange,23,29,32,22,43,23,50,21,59,22,66,26,58,25,51,24,40,27,32,26);
    layer(red,16,45,21,37,29,36,39,30,56,28,64,32,82,31,94,33,103,38,111,46,108,52,79,45,46,43);
    layer(hot,14,48,15,39,21,37,28,39,39,34,56,33,63,36,72,33,92,32,103,38,
      108,43,85,40,58,40,37,44,24,44);
    layer(orange,15,42,17,39,29,40,41,35,54,34,39,38,30,43,22,42);
    layer(shadow,5,54,20,46,33,47,46,40,66,38,76,36,92,38,104,44,111,45,112,53,
      116,56,116,60,99,56,82,55,67,51,49,51,33,55,22,60,4,61);
    layer(red,5,53,20,47,30,50,46,41,67,40,82,37,93,40,105,46,111,46,
      114,54,94,50,71,47,46,48,31,55,17,57,4,60);
    layer(hot,4,54,13,49,29,51,47,43,62,43,76,38,91,39,103,47,110,48,116,55,
      116,58,102,55,90,52,69,47,50,48,34,52,25,57,11,54,4,58);
    layer(orange,5,54,14,50,29,51,46,45,60,44,72,39,86,38,103,47,110,49,115,54,
      101,50,87,45,77,44,66,48,47,49,33,54,24,55,12,53);
    layer(sun,26,52,43,46,60,44,75,39,84,39,99,46,83,42,76,42,62,47,46,47);
    block(78,39,6,1,glint);block(52,45,7,1,glint);block(9,57,12,2,red);
    layer(shadow,11,63,26,60,31,61,44,54,63,52,70,50,90,53,105,57,86,56,
      70,53,50,55,36,61,35,65,27,67);
    layer('#210619',20,70,29,68,42,59,55,55,70,55,84,57,98,64,105,66,
      95,69,87,76,75,81,46,81,31,76);
    layer('#480922',26,69,38,63,32,71,39,76,31,73);
    layer('#480922',95,66,102,66,91,72);

    // Broken ledges across the chest follow the slope of the sandstone crown.
    // Keep the lowest shelf visible when the character slumps to wipe its brow.
    torso=makeCanvas(44,32);
    g=torso.getContext('2d');
    layer(ink,2,16,6,13,6,7,12,3,16,3,16,0,34,0,39,6,39,10,43,13,43,19,
      39,21,39,25,32,28,28,28,24,32,12,32,9,29,4,29,4,26,0,24,0,18);
    layer(deep,2,19,8,14,8,8,14,5,34,3,37,7,37,12,41,14,41,18,36,20,36,24,
      29,26,24,26,21,30,13,30,10,27,6,27,6,24,2,23);
    layer(shadow,8,9,14,4,33,4,37,8,37,14,31,17,26,17,19,20,12,18,8,18);
    layer(red,8,12,13,9,21,9,27,6,34,6,37,8,37,12,29,13,22,16,15,16,15,14,8,15);
    layer(hot,13,11,22,10,27,7,32,7,33,10,37,10,37,12,28,12,24,14,18,14,18,12);
    layer(orange,19,11,23,10,27,7,31,7,30,9,27,9,23,12);
    block(11,14,4,3,deep);block(32,14,6,2,shadow);
    block(32,9,2,3,red);block(14,11,3,1,hot);
    layer(shadow,2,19,9,16,17,18,25,18,30,15,39,13,41,15,37,18,32,19,30,23,
      26,24,23,24,21,28,12,28,8,24,2,23);
    layer(red,2,19,10,16,15,17,19,19,24,18,30,15,38,14,41,15,40,17,31,18,
      25,22,20,22,20,24,13,24,9,22,2,22);
    layer(hot,2,19,9,16,15,17,18,19,24,18,30,15,37,14,40,15,32,16,25,20,
      18,22,12,21,11,19,6,20);
    layer(orange,5,18,10,16,15,17,11,18,9,19);
    layer(orange,18,19,24,18,30,15,36,14,32,16,25,19,22,20);
    block(30,15,4,1,sun);block(13,23,5,1,hot);
    block(23,23,5,2,red);block(29,21,4,2,red);
    block(28,19,2,2,deep);block(8,22,2,3,deep);
    layer(red,10,24,16,25,22,24,20,26,13,27);

    // Pre-render the sole so its scanlines stay solid as the feet rock.
    sole=makeCanvas(36,41);
    g=sole.getContext('2d');
    g.translate(18,20);
    for(let j=-20;j<=20;j++){
      const w=round(16*sqrt(1-(j/21)**2));
      block(-w-2,j,2*w+4,1,ink);
      if(w>7)block(-w,j,2*w,1,j<-11?'#ab6955':j<0?'#814637':'#3f1926');
    }
    for(let j=-14;j<=20;j++){
      const w=round(14*sqrt(1-((j-3)/18)**2));
      block(-w-2,j,2*w+4,1,ink);
      if(w>6)block(-w,j,2*w,1,j<3?'#683639':j<13?'#542638':'#3e1929');
    }
    block(-8,-18,13,2,'#e19864');block(-11,-16,5,2,'#e19864');
    for(let j=0;j<3;j++){
      const w=j===1?10:7;
      block(-w,-5+j*7,2*w,3,'#2b1223');block(1-w,-2+j*7,2*w-2,1,'#955040');
    }
    g=dest;
  }

  function seatedMesa(x,heat,wipe,gust,relief){
    const ink='#25091c',pulse=sin(PI*t*1.5),breath=3*pulse+2*cos(PI*t);
    // Hips rest on the tile. The boots point out at the viewer, soles forward.
    circle(x,257,82,'#1d0d3859',12);
    circle(x,255,57,'#18092296',8);
    for(const q of [-1,1]){
      local(x+q*33,243,()=>{
        housing(-12,-9,30,27,'#593036',ink,'#99574a',6);
        block(-6,4,22,11,'#381624');
      },1,q<0?2.72:.42);
    }
    seatedSprites();
    const height=round(55-breath*.55-wipe*2+relief*5);
    local(x,259,()=>{
      g.imageSmoothingEnabled=false;
      g.drawImage(torso,-36,-height,72,height);
    },1,.018*pulse-.045*wipe);
    const headY=round(182+heat*5+breath+wipe*4-4*relief);
    const lean=.021*sin(t*PI)-.05*wipe-.025*gust;
    local(x,headY,()=>{
      g.imageSmoothingEnabled=false;
      g.drawImage(crown,-94,-101,188,132);
      for(const q of [-1,1]){
        const ex=q*21;
        if(wipe>.35 || gust>.65){
          for(let i=0;i<5;i++)block(ex+q*(5-3*i)-2,3*i-5,6,5,cream);
          for(let i=0;i<5;i++)block(ex+q*(5-3*i)-2,15-2*i,6,5,cream);
        }else if(relief>.45){
          for(let i=0;i<6;i++)block(ex-10+i*3,2+abs(i-2.5)*2,5,4,cream);
        }else{
          // Heavy eyelids sink downwards on the exhale.
          for(let i=0;i<5;i++)block(ex+q*(i*3-6)-2,3+i,5,4,cream);
          if(pulse>-.68)block(ex-4,6,8,4+2*pulse,cream);
        }
        for(let i=-1;i<2;i++){
          block(q*30+i*5,14,3,4,'#ff6057');block(q*30+i*5+1,12,3,3,'#ff9170');
        }
      }
    },1,lean);
    for(const q of [-1,1]){
      circle(x+q*45,265,24,'#1809239c',4);
      local(x+q*43,246,()=>{
        g.imageSmoothingEnabled=false;
        g.drawImage(sole,-18,-20);
      },1,q*(.52+.025*pulse));
    }
    return headY;
  }

  function datacenter(){
    backdrop();
    const cycle=mod(t,8);
    const wipe=ease(cycle,1.9,2.55)-ease(cycle,3.64,4.19);
    const gust=ease(cycle,4.05,4.57)-ease(cycle,6.08,6.61);
    const relief=ease(cycle,5.15,5.81)-ease(cycle,6.97,7.65);
    const heat=1-relief*.92;
    // Stagger activity over real pairs of rack LEDs and their reflections.
    for(const side of [0,1]){
      for(const [i,[x,y]] of [[13,76],[24,82],[72,122],[61,169],[70,184],[95,153],[27,192],[112,140]].entries()){
        const sx=side?450-x:x,sy=y+(side&&i===2?-1:0);
        const glow=ease(sin(t*(i%3+4)+i*3.3+side*2),.05,.92);
        fade(glow,()=>{
          halo(sx,sy,8,'#47faffb0');
          block(sx-1.5,sy-1.5,3,3,i%4?'#93fffb':'#ffef91');
        });
      }
      fade(.35+.23*sin(t*3.6+side),()=>halo(side?377:73,258,25,'#42cfe98a'));
    }
    halo(220,135,142,day?'#ff9a342f':'#ff623035');
    fade(heat*.53,()=>halo(220,130,104,'#ff73295e'));
    const cx=219;
    const headY=seatedMesa(cx,heat,wipe,gust,relief);
    // Three curls of hot air rising above the mesa.
    fade(heat,()=>{
      for(let i=0;i<3;i++){
        const xx=180+i*23,yy=headY-115+5*sin(PI*t+i)-(i===1?8:0);
        for(const rim of [true,false])for(let k=0;k<15;k++){
          const x=xx+round(3.1*sin(k*.46+t*5+i)),y=yy-k*2;
          const w=k===0||k===14?2:4;
          if(rim)block(x-w/2-1,y-1,w+2,4,'#9a2c38');
          else block(x-w/2,y,w,2,k>10?'#ff8551':'#ffdf7b');
        }
      }
      const drop=mod((t+.21)*.75,1);
      const slide=ease(drop,.3,.94);
      fade(1-wipe,()=>droplet(cx-51-5*slide,headY-66+54*slide,
        .32+.94*(ease(drop,0,.36)-ease(drop,.89,1))));
      const bead=mod(t*.875,1);
      fade(sin(PI*bead)**.5,()=>droplet(cx+40,headY-44+28*bead,.73));
    });
    // A folded cold towel follows the left fist, with its free end lagging.
    const dab=sin((cycle-2.55)*turn*1.55),drag=sin(PI*t);
    const tx=147+46*wipe+wipe*18*dab;
    const ty=228+3*drag+(headY-40-228)*wipe-4*wipe*cos(PI*t*3);
    local(tx,ty,()=>{
      local(5,4,()=>{
        housing(-13,-10,26,33,'#93cce3','#30152f','#e3ffff',3);
        block(-9,7,6,12,'#c9f4fb');block(-10,14,20,3,'#3186bc');
        block(-10,18,20,1,'#358ac3');
      },1,.24*drag-.22*dab*wipe);
      housing(-20,-18,39,29,'#b5e4f4','#271634','#fff',5);
      block(-17,-14,30,18,'#edfff5');block(-17,-12,4,14,'#c0eeef');
      block(-9,-13,16,3,'#fff');block(10,-14,4,21,'#2897b4');
      block(6,-14,2,21,'#2da9be');block(-16,4,17,3,'#88cde2');
    },1,.17-.37*wipe+.09*drag);
    hand(tx-9,ty+10,27,-.5+wipe*.7);
    // Faster wrist movement cools the character. The arcs and sparkles
    // travel towards the face in short bursts on each inward stroke.
    const wave=t*turn*1.5+turn*ease(cycle,4.19,6.39);
    const swing=sin(wave),force=1-.6*wipe-.64*relief;
    const hx=292+7*swing*force,hy=224+4*cos(wave)+8*wipe;
    coolingFan(hx,hy,.51+(.35+.12*gust)*swing*force,.73+.24*cos(wave));
    for(let i=0;i<3;i++){
      const p=mod(wave/turn+i*.28,1);
      fade(force*sin(p*PI)*(.6+.4*gust),()=>{
        const x=321-p*45,y=177+12*i-7*sin(PI*p);
        line([x+12,y+4,x+6,y+1,x,y,x-6,y+1],day?'#0a81bf':'#58edff',3);
        line([x+12,y+3,x+6,y,x,y-1,x-6,y],cream,1.5);
      });
    }
    fade(relief,()=>{
      for(let j=0;j<3;j++)star(156+j*37,91-j*13+4*sin(t*5+j),5+sin(t*6+j)*2,cream);
    });
  }

  function shortTerm(){
    // The escapement turns about a fixed axle. The hand follows the upper
    // rail in world space, while the grains keep their own gravity vector.
    const u=t%11.8,cx=263,cy=120;
    const effort=ease(u,.3,1.1)-ease(u,2.2,2.85);
    const tip=.48*ease(u,.72,2.1)-.072*ease(u,2.1,2.55)-.408*ease(u,10,11.34);
    const reset=1-ease(u,9.55,11.05);
    const empty=ramp(u,1.3,8.18)*reset,pile=ramp(u,1.57,8.45)*reset;
    const power=1-ease(u,8.6,9.04)+ease(u,11.05,11.65);
    const lit=power>.1;
    backdrop();
    halo(cx,cy,149,lit?'#0070739a':'#18254491');
    circle(cx,217,89,'#2c112a82',10);
    for(const dx of [-52,52]){
      const x=cx+dx;
      poly([x-6,118,x+6,118,x+13,210,x-12,210],'#251327');
      block(x-4,122,8,83,'#9b4527');block(x-3,122,3,83,'#ffd177');
      housing(x-10,187,20,23,'#9f4d2e',dark,cream);
      block(x-6,191,4,13,'#ffbf51');
    }
    housing(cx-78,205,156,15,'#804134',dark,'#ffe59d');
    housing(cx-72,201,144,9,'#dc893d',dark,cream);
    for(const dx of [-64,-55,55,64])block(cx+dx-2,211,4,4,yellow);
    // Curved bell outlines, glass and brass filigree.
    const cup=[-2,2,-5,8,-22,26,-31,38,-34,50,-34,57,34,57,34,50,31,38,22,26,5,8,2,2];
    const sand=lit?'#ffbc3f':'#c88b4b';
    local(cx,cy,()=>{
      for(const q of [-1,1]){
        const shape=cup.map((n,j)=>j%2===0?n:n*q);
        poly(shape,'#122038');line(shape,'#31102a',6);line(shape,'#abe7e6',3);
        g.save();path(shape);g.closePath();g.clip();
        block(-35,-59,70,118,gradient(-59,118,'#214062','#428b91','#132333'));
        g.rotate(-tip);
        if(q<0 && empty<1){
          const y=-53*sqrt(1-empty);
          block(-58,y,116,58,gradient(y,39,'#ffe591',sand,'#ee701d'));
          block(-58,y,116,2,'#fff8ba');
          for(let j=0;j<46;j++)block(-31+noise(j)*58,y+noise(j+20)*41,2,2,j%2?'#da4e163f':'#fff7b791');
        }else if(q>0){
          const h=69-43*sqrt(pile);
          if(pile>0){
            const top=[-65,h+23,-19,h+7,-5,h,5,h,21,h+7,65,h+19];
            poly([...top,65,86,-65,86],gradient(h,30,'#fffda9',sand,'#e87525'));line(top,cream,1.6);
            for(let i=0;i<52;i++){
              const x=noise(i)*82-54;
              block(x,h+abs(x)*.4+4+noise(25+i)*30,2,2,i%2?'#ffdc76':'#be472a73');
            }
          }
          if(u>1.3 && u<8.45){
            for(let i=0;i<36;i++){
              const f=mod(u/.27+i/36,1);
              if(u-f*.27<1.3||u-f*.27>8.18)continue;
              block(noise(i)*3-2,2+f*f*(h-1),i%3?1:2,2.8,i%3?sand:cream);
            }
          }
        }
        g.restore();
        line([-28,q*54,-28,q*45,-25,q*38,-17,q*28],'#ecffff',3);
        block(24,q*43,3,4,'#e7fff6');block(21,q*38,2,2,cream);
        line([29,q*53,27,q*47,21,q*35],'#97ffe481',2);
        local(0,q*60,()=>{
          housing(-46,-7,92,14,'#bd6429','#38162a','#ffe691');
          for(const x of [-39,-27,21,32])block(x,-3,5,7,yellow);
          block(-22,-4,44,8,'#8a4124');block(-17,-3,34,2,'#ffc85a');
          poly([-8,0,0,-7,8,0,0,7],yellow);poly([-5,0,0,-4,5,0,0,4],lit?mint:dark);
        });
        const x=q*42;
        housing(x-4,-55,8,110,'#bf5628','#381323','#ffe486',2);
        block(x-2,-52,2,102,'#ffce6b');
        for(const z of [-50,-42,42,50])housing(x-7,z-3,14,7,'#f3ae4f',dark,cream,1);
      }
      housing(-64,-14,29,10,'#ad5621','#361324','#ffd078',2);
      housing(-66,-19,10,20,'#e58638','#361324','#ffdb78',2);
      housing(-9,-5,18,10,'#da7232','#552037',cream,2);
      block(-2,-4,4,8,yellow);
    },1,tip);
    for(const side of [-1,1]){
      const x=cx+side*52;
      line([cx+side*34*cos(tip),cy+side*34*sin(tip),x,cy],'#522339',8);
      circle(x,cy,10,'#381326');circle(x,cy,8,'#f6a34c');circle(x,cy,5,'#6a2a2c');
      line([x-3*cos(tip),cy-3*sin(tip),x+3*cos(tip),cy+3*sin(tip)],yellow,2);
    }
    // Feet brace before the push. Relax the pose once the catch locks.
    const grip=ease(u,.05,.65)-ease(u,2.66,3.4);
    const px=cx-69*cos(tip)+9*sin(tip),py=cy-69*sin(tip)-9*cos(tip);
    const who=139+grip*(px-194)*.88-6*ease(u,2.8,3.56)+6*ease(u,10,11.5);
    // Riveted steps bring the lever within reach of both boots.
    circle(143,216,62,'#230f24af',7);
    housing(90,165,100,52,'#602838','#251124','#f69348',5);
    for(let j=0;j<7;j++){
      const x=98+j*13;
      block(x,168,7,41,'#391627');block(x+1,170,2,36,'#aa4724');
      block(x,192,7,2,'#bd6430');
    }
    for(const y of [159,209]){
      housing(85,y,110,10,'#ae5328','#351522','#ffda72');
      for(const x of [93,104,174,185])block(x,y+3,3,3,'#ffdf82');
    }

    circle(who,161,33,'#2b112fa1',4);
    rock(who,161,118,{air:0,lean:.015+.055*effort-.09*(1-power),work:effort,happy:1-power,
      stride:u*9,speed:effort*.27,tall:1+effort*.018,handR:false,
      handL:[-27-8*effort,-24-13*effort,.56*effort]});
    hand(mix(who+28,px,grip),mix(127+sin(t*4),py,grip),21,-.3+tip);
    // A small electromechanical readout is part of the machine base.
    housing(cx-80,224,160,42,'#81412f','#261226','#ffc266',6);
    housing(cx-73,229,146,30,'#171927','#43182e','#472c30',4);
    for(let j=0;j<6;j++){
      const on=j<6-floor(6*empty)&&lit;
      block(cx-65+j*5,248-j*2,3,4+2*j,on?mint:'#413643');
    }
    label('≤24H',cx,244,25,lit?'#ffdb78':'#594446');
    ring(cx+52,244,8,lit?mint:'#554147',2,-.99,PI+.99);
    block(cx+51,234,2,10,lit?mint:'#554147');
    for(const x of [130,333])halo(x,55,48,'#ffa630'+(lit?'55':'00'));
    fade((1-power)*.71,()=>block(0,0,450,300,'#060d23'));
  }

  // Shared browser chrome, with different applications and hardware.
  function browser(x,y,daily,sunny){
    const h=80,w=132;
    local(x,y,()=>{
      if(!daily){
        block(54,h,23,21,dark);block(56,h,18,19,'#684354');
        block(56,h+4,3,15,'#ffc0a1');block(49,h+16,32,4,dark);
        housing(36,97,58,6,'#996865',dark,'#ffcca1',1);
      }
      housing(0,0,w,h,daily?'#595c87':'#794841','#1e1026','#e2bb9e',4);
      block(3,3,w-6,h-9,'#17132b');block(5,5,w-10,66,sunny?'#ffeede':'#1d2851');
      block(5,5,w-10,11,sunny?'#ecd7c9':'#394577');
      for(let i=0;i<3;i++)block(10+6*i,9,3,3,[red,yellow,mint][i]);
      block(31,8,83,5,'#fff3e6');block(34,10,24,1,'#847893');block(118,9,4,3,mint);
      if(daily){
        const phase=t%4,slide=ease(phase,1.85,2.75)-ease(phase,3.42,4);
        block(5,16,w-10,14,'#171f42');
        block(13,19,10,7,'#74d4ff');block(10,26,16,1,'#acdfff');
        block(26,23,72,1,'#4b7b88');block(42,16,41,14,'#171f42');
        label('PROXY',62,23,10,mint);label('WWW',110,23,10,cream);
        const u=(phase*34)%32;
        block(u<16?25+u:66+u,22,3,3,yellow);
        clip(6,30,120,41,()=>{
          local(10,33-slide*28,()=>{
            block(0,0,112,25,'#598ed1');circle(84,8,6,yellow);
            poly([38,25,71,5,88,25],'#324984');poly([69,25,90,12,112,25],'#4967a6');
            block(5,6,38,3,cream);block(5,12,24,2,cream);block(5,17,12,4,red);
            for(let j=0;j<3;j++) {
              block(j*39,28,34,17,['#e46953','#76bfbd','#fcad6b'][j]);
              block(j*39,49,28,2,sunny?'#594264':'#a0a7cf');block(j*39,53,17,2,'#7b87a8');
              block(j*39,58,34,12,'#9577aa');
            }
          });
        });
        local(44+34*slide,48+7*sin(t*3),()=>{
          poly([0,0,1,9,3,7,6,10,8,8,5,5,9,5],'white');
          if(phase>1.45&&phase<1.9)ring(0,0,22*(phase-1.45),cream);
        });
      }else{
        block(11,21,41,43,sunny?'#f6ceb9':'#293964');
        poly([14,42,31,26,49,42],'#ff655e');block(20,42,22,15,cream);block(29,47,6,10,'#d06c57');
        circle(45,55,7,'#14a789');line([42,55,44,57,48,52],cream,1.8);
        label('192.0.2.12',88,29,10,sunny?'#352945':mint);
        for(let j=0;j<20;j++){
          const h=6+sin(j*1.5+t*2.8)*3+noise(j)*14;
          block(59+j*3,62-h,2,h,j%4?'#568be8':red);
        }
        block(58,37,62,1,sunny?'#926882':'#555e87');
      }
      block(63,75,6,1,mint);halo(68,40,85,'#7ffcfa11');
      poly([5,5,47,5,5,59],'#ffffff12');
    });
  }
  function keys(x,y,w,laptop){
    circle(x+w/2,y+13,w*.58,'#230e2590',5);
    local(x,y,()=>{
      poly([0,0,w,0,w+9,13,w+9,17,-8,17,-8,13],dark);
      poly([1,1,w-1,1,w+6,13,-5,13],laptop?'#9894a4':'#ac7161');
      block(-5,13,w+11,2,laptop?'#605472':'#78414a');
      const n=laptop?16:12;
      for(let j=0;j<3;j++)for(let i=0;i<n;i++){
        const u=3+i*(w-3)/n-j;
        block(u,2+j*3,(w-5)/n-1,2,(i+j*2)===floor(t*8)%n?mint:'#2a1936');
      }
      block(w*.33,11,w*.35,2,'#473052');
    });
  }
  function room(){
    backdrop();
    const {cities}=assets,ch=cities.height/4;
    const idx=floor(t/5)%4,blend=ease(t%5,3.94,5);
    function pane(i){
      g.drawImage(cities,0,ch*i,cities.width,ch,176,27,267,172);
    }
    pane(idx);fade(blend,()=>pane((idx+1)%4));
    // Window joinery and a trailing ivy in front of the travelling view.
    block(176,27,267,4,'#2d11255b');
    for(const x of [246,399]){
      block(x,27,6,173,'#3b1926');block(x+1,27,2,173,'#754137');block(x+5,27,1,173,'#e69858');
    }
    for(const [x,h] of [[180,51],[204,72],[214,35],[226,16],[332,7],[402,23],[421,12]]){
      block(x,26,2,h,'#403b12');
      for(let j=0;j<h;j+=7){
        const q=j%2?1:-1,b=28+j;
        block(x-1+q*4,b,7,5,day?'#7b9b32':'#435921');
        block(x-1+q*5,b+4,4,4,day?'#597638':'#2b421b');
        block(x+q*4,b,3,2,day?'#ffd440':'#9d9823');
      }
    }
    for(let j=0;j<12;j++){
      const p=mod(t*.09+j/12,1);
      fade(sin(p*PI)*.65,()=>block(85+noise(j)*328,222-173*p,2,2,'#ffeca7'));
    }
    // Chair and elbows are behind the near edge of the desk.
    clip(60,65,202,182,()=>{
      housing(87,175,91,115,'#76333c','#301225','#d67c52',12);
      housing(94,182,77,92,'#91363b','#481427','#c35440',10);
      for(let j=0;j<5;j++)block(101+j*14,200,1,46,'#561330');
      const nod=sin(t*1.43);
      rock(160,272,152,{seated:true,lean:.045+nod*.039,tilt:nod*.057,look:ease(t%4,2,2.24)-ease(t%4,2.8,3),handL:false,handR:false});
    });
    circle(290,257,104,'#27132e67',9);
    browser(238,151,false,day);
    keys(147,251,84,false);
    // Mouse and keyboard touches fall on different beats.
    circle(253,265,13,'#300e2777',4);
    housing(242,253,21,12,'#b68379',dark,'#ffdfbc');
    block(251,254,2,7,dark);
    const m=ease(t%6,2,2.65)-ease(t%6,4.1,4.72);
    hand(166+6*sin(t*3.2),247-6*max(0,sin(t*12)),23,.72);
    hand(209+39*m,247-(1-m)*6*max(0,-sin(t*12))-7*sin(m*PI),23,-.16);
    for(let i=0;i<4;i++){
      const p=mod(t*.52+i/4,1);
      fade(.48*sin(p*PI),()=>line([409,224-28*p,412,220-28*p,410,216-28*p],cream,1.5));
    }
  }

  function loft(){
    const phase=t%16,light=(1+sin(phase*PI/8))/2;
    const sunshine=ease(light,.27,.73);
    backdrop(false);fade(sunshine,()=>backdrop(true));
    // Rise/set on a single vertical, disappearing behind the mountain ridge.
    const sun=phase<=8,up=abs(sin(phase*PI/8));
    const cy=143-103*up,cx=206;
    fade(1-abs(2*light-1),()=>{
      block(0,0,450,225,gradient(0,225,'#f4357600','#ffab556f','#f0564100'));
    });
    g.save();path([138,0,273,0,273,116,251,123,226,132,206,130,188,136,163,135,138,128]);g.closePath();g.clip();
    halo(cx,cy,65,sun?'#ffd566cc':'#9bedff86');
    for(let j=-19;j<=19;j++){
      const n=round(sqrt(20*20-j*j));
      block(cx-n,cy+j,2*n,1,sun?(j>6?'#ffdf77':'#fffaaa'):(j>7?'#bde0ff':'#fffcdc'));
    }
    if(!sun){
      for(const [dx,dy,w] of [[-10,-5,6],[2,10,5],[8,-13,3],[-5,-10,4]])block(cx+dx,cy+dy,w,w,'#cbddef');
    }
    g.restore();
    for(let i=0;i<30;i++){
      const z=mod(t*.48+i*.3,1);
      fade(.68*sin(PI*z),()=>block(450*noise(i)+5*sin(t+i),223+noise(i+2)*32,5+noise(i+4)*9,1,'#ffe59d'));
    }
    // Slivers of cherry blossom pass the far rail, independently of the desk.
    for(let i=0;i<26;i++){
      const y=mod(i*39+t*(11+noise(i)*9),261)-9,x=mod(i*71+t*9+sin(t*1.7+i)*9,450);
      block(x,y,4,2,'#ec78a2');block(x+1,y-1,2,2,'#ffdde5');
    }
    const wood=tint('#532b43','#bc6943',sunshine),edge=tint('#ad6a66','#ffe39b',sunshine);
    for(const x of [18,110,348,417])block(x,208,10,67,'#33172e');
    block(0,207,450,8,'#301329');block(0,207,450,3,wood);
    block(0,207,450,1,edge);
    clip(218,60,220,186,()=>{
      housing(298,175,96,113,'#2d3b63','#1a1131','#67749b',11);
      local(308,270,()=>{
        g.scale(-1,1);
        rock(0,0,147,{seated:true,lean:.07+.04*sin(t*1.73),night:!sun,handL:false,handR:false});
      });
    });
    block(0,245,450,55,wood);block(0,245,450,2,edge);
    for(const y of [258,281,286]){
      block(0,y,450,2,'#311229');block(0,y+2,450,1,'#ffca943d');
    }
    for(let i=0;i<97;i++)block(noise(i)*448,247+noise(i+8)*52,noise(i+10)*38,1,i%2?'#32102d44':'#ffeab92b');
    block(0,286,450,14,'#21183464');
    halo(187,240,110,'#ffe39854');
    browser(111,174,true,sun);keys(111,253,132,true);
    hand(244+6*sin(t*2),246-4*max(0,sin(t*7)),21,.2);
    hand(317+4*cos(t),248-4*max(0,cos(t*4)),23,.6);
    // Flip a page at dawn, once per complete solar/lunar cycle.
    circle(375,265,37,'#38132c75',4);
    housing(347,219,54,47,'#f8d398','#311028','#fffcef',4);
    block(349,222,50,10,'#de3141');block(349,230,50,2,'#802036');
    const page=String(floor(t/16)%31+1).padStart(2,'0');
    label(page,374,248,30,'#662132');
    if(phase<.58){
      const k=ease(phase,0,.58);
      block(349,232,50,(1-k)*31,'#f9ecbe');block(349,262-k*31,50,2,'#c45549');
    }
    for(const x of [356,388]){block(x,216,4,10,dark);block(x+1,216,2,7,cream);}
  }

  // Rasterise the sneaker on a one-pixel grid, then lift the sprite as a
  // single object. The rim and the stitches stay crisp when it turns.
  let shoe;
  function sneaker(x,y,s,angle) {
    if(!shoe){
      const dest=g;
      shoe=makeCanvas(112,62);g=shoe.getContext('2d');g.translate(55,43);
      const ink='#411b32', leather='#e33840';
      const contour=[-49,-2,-46,-35,-41,-40,-25,-38,-19,-28,-7,-35,1,-32,20,-14,43,-8,
        51,-3,54,4,52,11,40,15,-48,15,-52,11];
      poly(contour,cream);line(contour.concat(contour.slice(0,2)),ink,3);
      poly([-47,-16,-46,-34,-40,-38,-27,-36,-22,-26,-6,-32,14,-12,0,-8,-10,-19,-32,-13],leather);
      poly([-47,-21,-32,-15,-28,4,-49,4],leather);
      poly([16,-13,44,-7,52,0,52,5,37,6,31,-4,16,-4],leather);
      line([-51,4,-15,5,26,7,52,4],ink,2);
      line([-49,11,25,13,50,9],'#b44448',3);
      line([-27,-11,-15,-3,1,-12],ink,4);
      line([-12,-3,-2,-3,6,-9],leather,3);
      for(let i=0;i<4;i++)line([-12+i*6,-27+i*4,-6+i*6,-30+i*4],cream,2.8);
      block(-42,-31,10,3,yellow);block(-44,-11,8,3,'#ff9391');
      for(let j=0;j<6;j++)block(j*6-40,10,2,3,ink);
      line([-47,-24,-34,-19,-27,-20,-18,-27],ink,2);
      line([-43,-37,-31,-35,-27,-31],'#ff9875',2);
      line([34,-3,44,-1,50,3],'#ff9a7f',2);
      line([-49,7,-28,8,-16,8],'#a79ea0',2);
      line([-48,14,-10,14,28,14,43,12,51,10],ink,2);
      for(let i=0;i<4;i++)block(18+i*4,-3+i%2*2,2,2,'#b87b70');
      for(let i=0;i<8;i++)block(-23+i*4,2,2,1,'#c87d7d');
      for(let i=0;i<5;i++)block(-14+i*6,-26+i*4,3,2,ink);
      const rgba=g.getImageData(0,0,112,62);
      for(let j=3;j<rgba.data.length;j+=4)rgba.data[j]=rgba.data[j]<85?0:255;
      g.putImageData(rgba,0,0);g=dest;
    }
    local(x,y,()=>{g.imageSmoothingEnabled=false;g.drawImage(shoe,-55,-43);},s,angle);
  }
  function heart(x,y,s,c) {
    local(x,y,()=>{
      block(-6,-5,5,3,c);block(1,-5,5,3,c);block(-7,-3,14,4,c);
      block(-5,1,10,2,c);block(-3,3,6,2,c);block(-1,5,2,2,c);
      block(-5,-4,2,2,'#ffffffb5');
    },s);
  }
  function live(){
    backdrop();
    const phase=t%5.4,lift=ease(phase,.43,1.48)-ease(phase,3.98,5.17);
    const nod=sin(3*t);
    for(const j of [-1,0,1]){
      local(238+j*96,31,()=>{
        poly([-5,0,5,0,62,180,-62,180],gradient(0,170,'#ffedb23f','#ffe6b100'));
      },1,j*.25+.16*sin(t*1.3));
    }
    const lean=.045*nod-.042*lift;
    const hostX=202+3*nod;
    clip(81,37,247,187,()=>{
      rock(hostX,253,179,{seated:true,lean,wide:1.035,handL:false,handR:false,
        happy:lift,dip:19*cos(t*4),tilt:-lean});
    });
    const wave=sin(t*5.5),wx=153+wave*9,wy=204-lift*31+cos(t*5.5)*5;
    hand(wx,wy,27,.6*wave);
    fade(lift,()=>{
      for(let j=0;j<3;j++){
        const x=wx-20-5*j,y=wy-5-6*j;
        line([x,y,x-7,y-3+j*3],cream,2.5);
      }
    });
    // The product rests on a shoebox between demonstrations.
    const sx=322-6*lift,sy=210-68*lift;
    const angle=lift*(-.10+.12*sin(t*3.1));
    circle(322,253,77,'#48102b6a',7);
    housing(266,228,113,25,'#a22a30','#421525','#ff684a',2);
    housing(263,223,119,10,'#ea4538','#481428','#ff9463',2);
    block(277,237,27,10,'#ffedd4');
    for(let i=0;i<12;i++)block(279+i*2,238,1,4+4*noise(i),'#41152c');
    block(318,233,11,4,'#480d29');
    for(let j=0;j<3;j++)poly([341+j*9,248,348+j*9,236,354+j*9,236,347+j*9,248],'#ffcd8c');
    fade(lift,()=>{
      halo(sx,sy-13,90,'#ffcb63a8');
      for(let i=0;i<11;i++){
        const a=turn*i/11;
        local(sx,sy-15,()=>block(66+4*sin(i+t*4),0,i%2?6:10,2,'#ffdf7b'),1,a);
      }
    });
    hand(sx-33-6*lift,sy+12+9*lift-37*angle,26,angle);
    sneaker(sx,sy-2,1.04+.14*lift,angle);
    fade(lift,()=>{
      star(sx-45,sy-59,6+sin(t*4)*2,cream);
      star(sx+45,sy-37,7+cos(t*5)*2,cream);
      star(sx+50,sy+20,5,yellow);
    });
    // A foreground phone films the presentation through a ring light.
    local(97,185,()=>{
      block(-6,38,12,67,dark);block(-4,41,3,60,'#63577a');
      for(const k of [-1,1])line([0,81,k*32,122],dark,6);
      circle(0,0,45,'#fffbb718');ring(0,0,44,dark,11);ring(0,0,44,'#ffe7bf',6);
      ring(0,0,45,'#fffbe1',3);halo(0,0,59,'#fffaca36');
      block(-4,25,8,20,dark);housing(-17,-30,34,64,'#655776',dark,'#bea7c7',4);
      housing(-14,-27,21,22,'#252138',dark,'#897ca0',2);
      for(const [x,y] of [[-8,-21],[0,-15],[-8,-11]]){
        circle(x,y,4,'#151425');circle(x,y,3,'#484874');block(x-2,y-2,2,2,'#7bbdfa');
      }
      orb(1,19,red);
    });
    local(122,47,()=>{
      housing(-38,-14,76,28,'#dd1237','#791031','#ff8191',4);
      block(-28,-4,8,8,sin(4*t)>.25?'#ffb1a9':'#fff3da');
      label('LIVE',8,0,20,'#fff');
    });
    for(let i=0;i<8;i++){
      const s=mod(t*.275+i/8,1);
      fade(sin(PI*s)**.53,()=>heart(384+11*sin(10*s+i)+3*i,247-211*s,.77+noise(i)*.65,[red,cream,'#ff75a8'][i%3]));
    }
    // The cart gets one more item at the peak of each presentation.
    local(210,250-5*sin(PI*ease(phase,2.4,2.9)),()=>{
      housing(-44,-14,88,29,'#ffd264','#62203a','#fff7cb',5);
      line([-35,-7,-30,-7,-27,3,-15,3,-12,-4,-29,-4],'#7e2634',2);
      circle(-25,7,2,'#7e2634');circle(-17,7,2,'#7e2634');
      label('×'+(1+floor((t+2.81)/5.4)%99),14,0,20,'#702030');
    });
  }

  const scenes = {datacenter, mobile, bandwidth, 'short-term-residential':shortTerm,
    'static-residential':room,'daily-residential':loft,
    'live-connection':live};
  return (seconds,daytime) => {
    day=daytime;
    t=seconds+(slug==='daily-residential'&&!day?8:0);
    g.setTransform(canvas.width/450,0,0,canvas.height/300,0,0);
    g.save();scenes[slug]();g.restore();
  };
}

async function start(canvas) {
  const slug=canvas.dataset.film;
  const load=async file=>{
    const img=new Image();
    img.src='/assets/product-scenes/'+file;
    await img.decode();return img;
  };
  const [rock,map,set,cities]=await Promise.all([
    load('mesa-02.webp'),slug==='mobile' && load('earth-coasts.png'),
    slug!=='bandwidth' && load('sets/'+slug+'.webp?v=mesa6'),
    slug==='static-residential' && load('sets/cities.webp?v=mesa6')
  ]);
  const root=document.documentElement;
  const draw=createFilm(canvas,slug,{rock,map,set,cities},(width,height)=>
    Object.assign(document.createElement('canvas'),{width,height}));
  // Start at the gesture on first play. Paused visitors get the complete tableau.
  let visible=true, id=0, previous=0, time=posters[slug];
  if(root.dataset.motion==='on' && (slug==='bandwidth'||slug==='mobile'||slug==='short-term-residential')) time=0;
  function paint() { draw(time,root.dataset.theme==='day'); }
  function tick(now) {
    if (!previous) previous=now;
    const elapsed=now-previous;
    if(slug==='bandwidth'){
      // Hold each source pose for 50 ms, carrying fractional refresh time
      // over to the next tick on 60, 90 and 120 Hz displays.
      const steps=floor((elapsed+.01)/50);
      if(steps>0){
        time+=steps/20;previous+=steps*50;
        paint();
      }
    }else if(elapsed>=32){
      time+=min(100,elapsed)/1000;previous=now;
      paint();
    }
    id=requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(id);previous=0;
    if (!visible||document.hidden) return;
    paint();
    if (root.dataset.motion==='on') id=requestAnimationFrame(tick);
  }
  update();
  canvas.hidden=false;
  new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme']});
  document.addEventListener('visibilitychange',update);
  if (window.IntersectionObserver) new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;update();
  }).observe(canvas);
}

if(typeof document!=='undefined'){
  const canvas=document.querySelector('canvas[data-film]');
  if(canvas)start(canvas).catch(()=>{canvas.hidden=true;});
}
