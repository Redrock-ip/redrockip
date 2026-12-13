// Rotating Residential. All positions use the same 900 x 600 scene coordinates.
const TAU = Math.PI * 2;
const rad = Math.PI / 180;
const clamp = v => Math.min(1, Math.max(0, v));
const ease = v => v * v * (3 - 2 * v);
const mod = (v, n) => (v % n + n) % n;
const X = 490, Y = 535, R = 245, ground = Y - R;
const hopTime = 2.45;
const stops = [
  // Country, continuous eastward longitude, sprite, local city names.
  ['US', -74, 0, 'New York', '纽约', '紐約', 'ニューヨーク', '뉴욕'],
  ['FR',   2, 2, 'Paris', '巴黎', '巴黎', 'パリ', '파리'],
  ['SG', 104, 5, 'Singapore', '新加坡', '新加坡', 'シンガポール', '싱가포르'],
  ['KR', 127, 4, 'Seoul', '首尔', '首爾', 'ソウル', '서울'],
  ['JP', 140, 1, 'Tokyo', '东京', '東京', '東京', '도쿄'],
  ['AU', 151, 3, 'Sydney', '悉尼', '雪梨', 'シドニー', '시드니']
];
const stop = i => stops[mod(i, stops.length)];
const labels = {
  'zh-CN': [4, '住宅 IP'], 'zh-Hant': [5, '住宅 IP'], ja: [6, '住宅 IP'],
  ko: [7, '가정용 IP'], en: [3, 'Residential IP'], fr: [3, 'IP résidentielle'], de: [3, 'Wohn-IP']
};

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

// Inverse orthographic projection. Build the lookup once; a change in
// longitude needs only a texture offset. Coast bands from Natural Earth
// 1:110m public-domain land via world-atlas 2.0.2 (1024 x 512 equirectangular).
export function sphere(makeCanvas, map) {
  const src = makeCanvas(1024, 512).getContext('2d');
  src.drawImage(map, 0, 0);
  const input = src.getImageData(0, 0, 1024, 512).data;
  const tex = new Uint8Array(1024 * 512);
  for (let i = 0; i < tex.length; i++) {
    const band = Math.round(input[i*4] / 40);
    const north = Math.floor(i / 1024);
    const u = i % 1024;
    const grid = u % 85 < 1 || north % 43 < 1;
    tex[i] = (north < 37 && band > 3) || north > 461 ? 7 : band + (grid ? 8 : 0);
  }
  const n = 216;
  const surface = makeCanvas(n, n);
  const ctx = surface.getContext('2d');
  const frame = ctx.createImageData(n, n);
  const pixels = new Uint32Array(frame.data.buffer);
  const index = new Uint32Array(n*n), light = new Uint16Array(n*n);
  // Shading is screen-relative to keep the light source stationary.
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = (x + .5) * 2/n - 1, b = 1 - (y + .5) * 2/n;
    const z = Math.sqrt(1-a*a-b*b);
    if (!Number.isFinite(z)) continue;
    const i = y*n+x;
    const lat = Math.asin(b * .985 + z * .17255);
    const lon = Math.atan2(a, z * .985 - b * .17255);
    index[i] = (Math.floor(256 - lat*512/Math.PI) << 10) + Math.floor(512 + lon*1024/TAU);
    light[i] = 16 * (1 + Math.floor(31 * clamp(.51*z + .59*b - .21*a + .18)));
  }
  function colors(list) {
    const table = new Uint32Array(33*16);
    for (let i = 0; i < 512; i++) {
      const v = list[i%8];
      const strength = .43 + .6*Math.floor(i/16)/31;
      const ch = c => Math.min(255, Math.round((v >> c & 255)*strength + ((i&8) ? 16 : 0)));
      table[16+i] = ch(16) | ch(8)<<8 | ch(0)<<16 | 0xff000000;
    }
    return table;
  }
  const day = colors([0x2374bb,0x288cd1,0x41b5e3,0x81daec,0xf7df9e,0x9bd573,0x53bb79,0xf5ffff]);
  const night = colors([0x103265,0x194789,0x1e599e,0x3887c4,0x6cdbca,0x2ca79c,0x147482,0xbeeff9]);
  let last;
  return (g, angle, sunny) => {
    const offset = Math.round(angle/360*1024);
    const key = offset*2 + Number(sunny);
    if (key !== last) {
      last = key;
      const palette = sunny ? day : night;
      for (let i=0; i<pixels.length; i++) {
        const j = index[i];
        pixels[i] = palette[light[i] + tex[(j & ~1023) | ((j+offset) & 1023)]];
      }
      ctx.putImageData(frame,0,0);
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(surface,X-R,Y-R,R*2,R*2);
    g.imageSmoothingEnabled = true;
  };
}

function sky(makeCanvas, day) {
  const sky = makeCanvas(900, 600);
  const g = sky.getContext('2d');
  const grad = g.createLinearGradient(0,0,0,600);
  const shades = day ? ['#82cafa','#c7eaff','#fff4dc','#ffc8ae'] :
    ['#0d1031','#182452','#4d315b','#ba535f'];
  shades.forEach((v,i) => grad.addColorStop([0,.43,.72,1][i],v));
  g.fillStyle = grad; g.fillRect(0,0,900,600);
  const halo = g.createRadialGradient(X,Y,R-2,X,Y,R+140);
  halo.addColorStop(0,day?'#fbffff':'#50e8ff');
  halo.addColorStop(.24,day?'#ffffff7a':'#4096f45c');
  halo.addColorStop(1,'#5499ff00');
  g.fillStyle = halo; g.fillRect(0,0,900,600);
  let seed = 87;
  const rand = () => (seed=seed*16807%2147483647)/2147483647;
  if (!day) for (let j=0;j<180;j++) {
    const x=900*rand(), y=500*rand(), w=rand()>.8?3:2;
    g.fillStyle = ['#ffedc7','#ffffff99','#7597d270','#ffa6ae99'][j%4];
    g.fillRect(x,y,w,w);
  }
  // Square-edged clouds at multiple depths.
  for (const [x,y,scale] of [[126,115,1.1],[795,98,.85],[711,161,.52],[248,190,.54],
                              [197,418,1.9],[866,490,2],[160,520,1.4],[896,350,1.1]]) {
    g.save();g.translate(x,y);g.scale(scale,scale);
    g.fillStyle=day?'#ffffffea':'#8068aa40';
    for (const [a,b,w] of [[-90,-5,175],[-55,-13,110],[-40,-24,60],[-28,-32,32],[14,-19,27],[96,-7,20]]) {
      g.fillRect(a,b,w,-b);
    }
    g.fillStyle=day?'#ddecff':'#504475';
    g.fillRect(-61,-6,94,6);g.fillRect(-36,-11,25,5);
    g.restore();
  }
  return sky;
}

// The source artwork is never resketched. These five masks follow gaps between
// the mesa, the two separate floating fists and the two boots on the 1254px sheet.
export function rockParts(makeCanvas, rock) {
  const masks = [
    [0,0,1254,0,1254,806,869,806,869,836,851,836,851,855,824,855,824,867,
     806,867,806,999,771,999,771,1027,757,1027,757,1037,739,1037,739,1053,
     724,1053,724,1068,705,1068,705,1115,539,1115,539,1076,475,1076,441,1076,441,926,0,926],
    [270,926,441,926,441,1068,409,1068,409,1080,270,1080],
    [869,806,1010,806,1010,990,806,990,806,867,824,867,824,855,851,855,851,836,869,836],
    [410,1076,539,1076,539,1115,620,1115,620,1240,350,1240,350,1080,410,1080],
    [771,999,950,999,950,1220,699,1220,699,1080,705,1080,705,1068,724,1068,
     724,1053,739,1053,739,1037,757,1037,757,1027,771,1027]
  ];
  return masks.map(points => {
    const xs=points.filter((_,i)=>!(i%2)), ys=points.filter((_,i)=>i%2);
    const x=Math.min(...xs), y=Math.min(...ys), w=Math.max(...xs)-x, h=Math.max(...ys)-y;
    const tile=makeCanvas(Math.ceil(w/3),Math.ceil(h/3)), ctx=tile.getContext('2d');
    ctx.scale(tile.width/w,tile.height/h);ctx.translate(-x,-y);
    ctx.beginPath();xs.forEach((u,i)=>ctx.lineTo(u,ys[i]));ctx.closePath();ctx.clip();
    ctx.drawImage(rock,0,0);
    return (g, dx=0, dy=0, tilt=0) => {
      g.save();g.translate(x+w/2+dx,y+h/2+dy);g.rotate(tilt);
      g.drawImage(tile,-w/2,-h/2,w,h);g.restore();
    };
  });
}

export function createScene(canvas, assets, makeCanvas, language) {
  const g = canvas.getContext('2d');
  const globe = sphere(makeCanvas, assets.map);
  const [body,left,right,heel,toe] = rockParts(makeCanvas, assets.rock);
  const [nameIndex, category] = labels[language] || labels.en;
  const roofs = [[41,60,435,440],[568,77,402,423],[1065,40,393,460],
    [25,601,454,367],[548,556,438,412],[1053,566,442,402]];
  const homes = roofs.map(([sx,sy,sw,sh]) => {
    const tile = makeCanvas(216, Math.round(216*sh/sw));
    tile.getContext('2d').drawImage(assets.houses,sx,sy,sw,sh,0,0,tile.width,tile.height);
    return tile;
  });
  let backdrop, daytime;
  const step = 48*rad;
  const dots = [[-147,67,-18,34],[4,35,141,71],[-225,4,56,-30],[-50,-36,212,20]];

  function connections(time, day) {
    g.save();g.translate(X,Y-10);
    const line = day?'#fffdddcc':'#90fcffb8';
    for (const [a,b,c,d] of dots) {
      const cx=(a+c)/2, cy=Math.min(b,d)-81;
      g.strokeStyle=line;g.lineWidth=1.7;
      g.setLineDash([5,5]);
      g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(cx,cy,c,d);g.stroke();
      const u=mod(time/3.5+a,1);
      circle(g,a+(c-a)*u,b*(1-u)**2+2*cy*u*(1-u)+d*u*u,3.2,'#fffbb6');
      for (const [x,y] of [[a,b],[c,d]]) {
        circle(g,x,y,9,'#fff5dc54');circle(g,x,y,5,'#fff6da');
        circle(g,x,y,3,'#ff5647');
      }
    }
    g.restore();
  }

  function houses(index, progress, phase) {
    for (let k=-3;k<=3;k++) {
      const theta = (k+.5-progress)*step;
      if (Math.abs(theta)>2.08) continue;
      const house = homes[stop(index+k)[2]];
      // The passing house recedes behind the crest, clear of the jumping boots.
      const behind = ease(clamp(1.35-Math.abs(theta)/(.34*step)));
      const w=(118-Math.abs(theta)*11)*(1-.23*behind), h=w*house.height/house.width;
      g.save();g.translate(X,Y);g.rotate(theta);
      g.translate(0,-R+5+behind*25);
      g.drawImage(house,-w/2,-h,w,h);
      g.restore();
      // A blinking wireless beacon singles out the home for this IP.
      if (k === 0 && phase<.59) {
        const x = X+Math.sin(theta)*(R-6+h);
        const y = Y-Math.cos(theta)*(R-6+h);
        g.save();g.translate(x,y-11);
        g.globalAlpha = clamp(Math.min((.59-phase)*13,phase*25));
        for (const r of [10,19]) {
          g.beginPath();g.arc(0,0,r,-2.36,-.78);
          g.lineWidth=7;g.strokeStyle='#63192b';g.stroke();
          g.lineWidth=4;g.strokeStyle='#ffdd9c';g.stroke();
        }
        circle(g,0,0,5,'#98172e');circle(g,0,0,3,'#fff6d2');
        g.restore();
      }
    }
  }

  function marker(city, strength) {
    const cityName = language==='fr' && city[0]==='SG' ? 'Singapour' :
      language==='fr' && city[0]==='KR' ? 'Séoul' :
      language==='de' && city[0]==='SG' ? 'Singapur' :
      language==='de' && city[0]==='JP' ? 'Tokio' : city[nameIndex];
    const title = cityName + ' · ' + city[0];
    const compact = canvas.clientWidth && canvas.clientWidth < 490;
    g.save();g.translate(X,ground+(compact?94:83));
    if (compact) g.scale(1.36,1.36);
    g.font = 'bold 23px "DM Sans", "Noto Sans CJK SC", sans-serif';
    const w = Math.max(146,g.measureText(title).width + 78);
    g.fillStyle = '#091b35f2';g.strokeStyle='#d1fcff9c';g.lineWidth=1.5;
    g.beginPath();g.roundRect(-w/2,-26,w,52,26);g.fill();g.stroke();
    g.textBaseline='middle';g.textAlign='center';
    g.fillStyle='#fff';g.fillText(title,15,1);
    const cx= -w/2+26;
    circle(g,cx,-3,11+strength*6,'#ff6a662e');
    circle(g,cx,-3,10,'#ff524a');
    g.fillStyle='#ff524a';g.beginPath();g.moveTo(cx-9,0);g.lineTo(cx,14);g.lineTo(cx+9,0);g.fill();
    circle(g,cx,-3,4,'#fff1d9');
    g.font='bold 18px "DM Sans","Noto Sans CJK SC",sans-serif';
    g.shadowColor='#102f5e';g.shadowBlur=5;g.shadowOffsetY=1;
    g.lineWidth=3.5;g.strokeStyle='#08204080';g.lineJoin='round';
    g.strokeText(category,0,47);
    g.fillStyle='#fff';g.fillText(category,0,47);
    g.restore();
  }

  function mascot(time,phase,air) {
    const before=clamp((phase-.41)/.11);
    const compress=Math.sin(Math.PI*before);
    const impact = phase < .13 ? Math.sin(Math.PI*phase/.13)*(1-phase/.13) : 0;
    // The soles stay planted through the preparatory dip and the landing.
    const bounce = (1-air)*Math.sin(time*TAU/hopTime)*13;
    const dip = compress*36+impact*59;
    const swing = 14*Math.sin(phase*TAU*2);
    g.save();
    g.translate(X+air*7,ground - air*80);
    g.rotate(air*.065);
    g.scale(.158,.158);
    g.translate(-627,-1207);
    heel(g,-air*54,-air*57,air*.26);
    toe(g,air*47,-air*67,-air*.32);
    body(g,0,dip-bounce);
    left(g,-air*84, dip*.6 - bounce + swing - air*160,-air*.28);
    right(g,air*100, dip*.6 - bounce - swing - air*122,air*.2);
    g.restore();
  }
  return function draw(seconds, day) {
    if (!backdrop || day!==daytime) {
      daytime=day;
      backdrop=sky(makeCanvas,day);
    }
    const t=seconds/hopTime, index=Math.floor(t), phase=t-index;
    const jump=clamp((phase-.52)/.48);
    const air=4*jump*(1-jump);
    const progress=.07*phase+.93*ease(jump);
    const lon=stop(index)[1], next=stop(index+1)[1];
    const ripple=clamp(phase*3.3);
    g.setTransform(canvas.width/900,0,0,canvas.height/600,0,0);
    g.drawImage(backdrop,0,0);
    for(let i=0;i<12;i++) {
      const x=150+(167*i)%724,y=28+(89*i)%223;
      const l=(Math.sin(seconds*2.3+i*4)+1)*3+2;
      g.fillStyle = day?'#ffffffd4':'#ffdaa5';
      g.fillRect(x-l,y-1,l*2,2);g.fillRect(x-1,y-l,2,l*2);
    }
    houses(index,progress,phase);
    circle(g,X,Y,R+1,day?'#c5ffff':'#83edff');
    globe(g,lon+progress*mod(next-lon,360),day);
    connections(seconds,day);
    g.save();
    g.translate(X,ground+1);
    g.fillStyle = day?'#10214648':'#0909258c';
    g.beginPath();g.ellipse(0,0,63-air*33,9-air*5,0,0,TAU);g.fill();
    if(ripple<1) {
      g.globalAlpha=1-ripple;g.lineWidth=4;g.strokeStyle='#fff4ab';
      g.beginPath();g.ellipse(0,0,36+ripple*82,8+ripple*13,0,0,TAU);g.stroke();
    }
    g.restore();
    if (language) marker(stop(index),1-ripple);
    mascot(seconds,phase,air);
  };
}

if (typeof document !== 'undefined') {
  const canvas = document.querySelector('.residential-world');
  if (canvas) start(canvas);
}

async function start(canvas) {
  const load = async name => {
    const image = new Image();
    image.src = '/assets/product-scenes/' + name;
    await image.decode();
    return image;
  };
  try {
    const [map,rock,houses] = await Promise.all(['earth-coasts.png','mesa-02.webp','world-homes.webp'].map(load));
    const root = document.documentElement;
    const draw = createScene(canvas, {map,rock,houses}, (width,height) =>
      Object.assign(document.createElement('canvas'), {width,height}), root.lang);
    let visible = false, id = 0, elapsed = 380, previous = 0;
    const paint = () => draw(elapsed/1000, root.dataset.theme==='day');
    function tick(now) {
      if (!previous) previous=now;
      if (now-previous >= 32) {
        elapsed+=Math.min(100, now-previous);
        previous=now;
        paint();
      }
      id=requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(id);
      previous=0;
      paint();
      if (visible && !document.hidden && root.dataset.motion==='on') id=requestAnimationFrame(tick);
    }
    update();
    canvas.hidden=false;
    new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme']});
    document.addEventListener('visibilitychange', update);
    new ResizeObserver(paint).observe(canvas);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();}).observe(canvas);
  } catch {
    // Keep the theme-specific still frame if images or canvas aren't available.
  }
}
