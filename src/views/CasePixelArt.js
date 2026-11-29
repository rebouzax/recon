import { characters } from '../config/case.js';

const ink = '#151c30', night = '#222b45', slate = '#365267', teal = '#547d83';
const brass = '#bc8e61', honey = '#edba78', light = '#ffe5ac', wine = '#773f4b';
function rect(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
// Fill by scanline, keeping diagonal edges on the native pixel grid.
function poly(c, color, points) {
  for (let y = Math.min(...points.map(p => p[1])); y < Math.max(...points.map(p => p[1])); y++) {
    const xs = [];
    for (let i = 0; i < points.length; i++) {
      const [x1,y1] = points[i], [x2,y2] = points[(i+1) % points.length];
      if ((y1 <= y+.5 && y2 > y+.5) || (y2 <= y+.5 && y1 > y+.5)) xs.push(x1+(y+.5-y1)*(x2-x1)/(y2-y1));
    }
    xs.sort((a,b)=>a-b);
    for (let j=0; j<xs.length-1; j+=2) rect(c,color,Math.ceil(xs[j]),y,Math.ceil(xs[j+1])-Math.ceil(xs[j]),1);
  }
}
function arch(c,x,y,w,h) {
  rect(c, brass,x+3,y,w-6,h); rect(c,brass,x,y+5,w,h-5);
  rect(c,night,x+4,y+3,w-8,h-4); rect(c,slate,x+2,y+6,w-4,h-8);
  for(let i=0;i<w-6;i+=6) rect(c,'#446479',x+3+i,y+8,2,h-12);
  rect(c,brass,x+Math.floor(w/2),y+2,1,h-3);
  rect(c,brass,x+2,y+15,w-4,1);
}
function gem(c,x,y,s) {
  c.save(); c.translate(x,y); c.scale(s,s);
  poly(c,'#bd644b',[[-5,-4],[4,-4],[7,-1],[0,7],[-7,-1]]);
  poly(c,'#f7ad59',[[-5,-4],[4,-4],[2,0],[-4,0]]);
  poly(c,light,[[-5,-4],[-1,-4],[-3,-1],[-6,-1]]);
  poly(c,'#e98c4c',[[-3,0],[2,0],[0,6]]);
  c.restore();
}
function stone(c,x,y,w,h) {
  rect(c,'#62515b',x,y,w,h);
  for(let i=0;i<h;i+=7) {
    rect(c,'#463f50',x,y+i,w,1);
    for(let j=(i%2)*8;j<w;j+=16) rect(c,'#4e4655',x+j,y+i,1,6);
  }
}
function lamp(c,x,y) {
  rect(c,ink,x,y,2,28); rect(c,brass,x-3,y,8,2);
  rect(c,honey,x-3,y-8,8,8); rect(c,light,x-1,y-7,3,6);
  poly(c,ink,[[x-6,y-8],[x,y-14],[x+7,y-8]]);
}
function street(c) {
  rect(c,night,0,0,288,192);
  rect(c,'#433e58',0,24,288,42);
  for(let i=0;i<19;i++) {
    const x=i*17-5, top=20+(i*37)%42;
    rect(c,'#30384e',x,top,19,90); rect(c,'#30384e',x+4,top-4,9,4);
    for(let k=0;k<8;k++) if((i+k)%3) rect(c,(k+i)%2?brass:slate,x+3+k%2*8,top+6+Math.floor(k/2)*8,3,3);
  }
  rect(c,'#242b3b',0,116,288,76);
  for(let i=0;i<150;i++) rect(c,[slate,'#81585a','#484458','#705d67'][i%4],(i*73)%287,120+(i*41)%70,2+(i*7)%17,1);
  stone(c,69,53,220,69); rect(c,'#36323f',64,49,224,6); rect(c,brass,62,49,226,1);
  poly(c,'#544754',[[66,49],[83,38],[274,38],[288,45],[288,49]]);
  for(let x=78;x<283;x+=32) { arch(c,x,62,24,48); rect(c,'#caaa76',x-2,111,28,3); }
  rect(c,ink,142,62,74,62); rect(c,'#9a6b50',146,64,66,56);
  arch(c,152,67,54,51); rect(c,honey,178,75,2,43);
  for(let i=0;i<3;i++) rect(c,['#a4826d','#765e62','#4b424f'][i],141-i*4,118+i*3,75+i*8,3);
  poly(c,wine,[[133,63],[145,53],[213,53],[225,63]]);
  for(let x=138;x<222;x+=12) rect(c,'#b07562',x,62,6,3);
  rect(c,brass,137,45,82,9); rect(c,ink,139,46,78,7);
  sign(c,160,47);
  for(let i=0;i<4;i++) {
    rect(c,honey,156+i*5,72-i,2,3); rect(c,honey,199-i*5,72-i,2,3);
    rect(c,'#987061',155+i*7,127+i*3,4+i,1);
  }
  for(const x of [57,234]) {
    lamp(c,x,94);
    for(let i=0;i<6;i++) rect(c,i%2?honey:'#916e60',x-2+i%3,124+i*4,5+i,1);
  }
  poly(c,'#151e31',[[0,5],[42,24],[42,109],[0,140]]);
  for(let i=0;i<4;i++) { rect(c,slate,5+i*8,45+i*2,4,11); rect(c,brass,6+i*8,46+i*2,1,4); }
  for(let i=0;i<14;i++) rect(c,'#a07c6d',139+(i*23)%77,128+i*4,5+i%6,1);
}
const glyphs={V:[5,5,5,5,2],E:[7,4,6,4,7],L:[4,4,4,4,7],O:[2,5,5,5,2],R:[6,5,6,5,5],I:[7,2,2,2,7],A:[2,5,7,5,5]};
function sign(c,x,y) {
  for(const ch of 'VELLORIA') {
    glyphs[ch].forEach((n,i)=>{for(let bit=0;bit<3;bit++)if(n&(4>>bit))rect(c,honey,x+bit,y+i,1,1);}); x+=5;
  }
}
function vitrine(c, jewel) {
  rect(c,ink,107,62,72,66); rect(c,brass,109,62,68,42); rect(c,slate,111,64,64,38);
  poly(c,'#62848a',[[112,65],[124,65],[161,101],[150,101]]);
  rect(c,'#664254',112,99,62,4); rect(c,'#323042',127,96,33,3);
  if(jewel) gem(c,143,90,1);
  rect(c,honey,106,104,73,3); rect(c,'#675156',110,108,65,16);
  rect(c,brass,113,111,58,1); rect(c,brass,140,109,3,13);
}
function salon(c) {
  rect(c,'#334554',0,0,288,192);
  poly(c,night,[[0,0],[288,0],[251,21],[33,21]]);
  rect(c,brass,32,21,222,2); rect(c,brass,28,101,232,2);
  for(const x of [38,83,163,209]) arch(c,x,31,36,68);
  for(const x of [28,75,120,201,249]) { rect(c,'#293947',x,25,4,74); rect(c,teal,x,26,1,73); }
  rect(c,ink,121,15,50,11); rect(c,brass,122,16,48,1); sign(c,127,19);
  rect(c,'#454759',0,105,288,87);
  for(let i=0;i<11;i++) poly(c,'#505466',[[i*28-2,106],[i*28,106],[i*55-111,192],[i*55-114,192]]);
  for(const y of [109,117,128,144,168]) rect(c,'#626071',0,y,288,1);
  poly(c,wine,[[124,105],[161,105],[208,192],[80,192]]);
  poly(c,brass,[[125,105],[126,105],[88,192],[85,192]]);
  poly(c,brass,[[159,105],[160,105],[203,192],[200,192]]);
  for(const x of [24,143,262]) {
    rect(c,brass,x,0,1,30); poly(c,honey,[[x-7,31],[x-2,24],[x+2,24],[x+8,31]]);
    rect(c,light,x-5,31,12,2);
  }
  rect(c,night,20,66,53,4); rect(c,brass,19,65,55,2);
  for(const x of [23,66]) { rect(c,night,x,70,4,34); rect(c,slate,x+1,70,1,33); }
  for(let i=0;i<8;i++){rect(c,night,71+i*3,68+i*5,6,5);rect(c,brass,71+i*3,68+i*5,6,1);}
  for(let i=0;i<5;i++) {
    const y=126+i*14, w=2+i;
    poly(c,'#986468',[[144,y-w],[144+w*2,y],[144,y+w],[144-w*2,y]]);
    rect(c,wine,143,y-1,3,2);
  }
  vitrine(c,false);
  rect(c,'#4e3640',36,122,48,20); poly(c,brass,[[34,123],[44,116],[89,116],[84,123]]);
  rect(c,light,48,117,25,4); rect(c,'#865e53',61,117,1,4);
  rect(c,'#61464a',220,139,44,23); poly(c,'#ab795c',[[218,139],[229,132],[271,132],[264,139]]);
  rect(c,brass,225,140,3,21); rect(c,brass,257,140,3,21); rect(c,honey,238,143,9,5);
}

// A 32 × 32 head tile doubles as the close-up portrait in dialogue.
function head(c,id,blink,talk) {
  const {skin,hair,coat,accent,style}=characters[id];
  poly(c,coat,[[0,32],[2,27],[10,23],[20,22],[29,26],[32,32]]);
  poly(c,accent,[[8,25],[13,23],[16,28],[20,23],[23,25],[19,32],[13,32]]);
  rect(c,'#72484a',13,19,7,6);
  poly(c,hair,[[5,10],[8,5],[13,3],[21,4],[25,7],[26,17],[23,22],[10,22],[6,17]]);
  poly(c,skin,[[9,9],[20,7],[24,10],[24,17],[21,21],[16,23],[11,21],[9,17]]);
  rect(c,skin,7,13,3,4); rect(c,'#da9c72',20,13,2,4);
  rect(c,ink,11,11,4,1); rect(c,ink,19,10,4,1);
  rect(c,ink,13,13,2,blink?1:2); rect(c,ink,20,12,2,blink?1:2);
  rect(c,talk?'#603746':'#935b54',16,18,talk?4:5,talk?2:1);
  if(style==='detective'||style==='cap'){
    poly(c,style==='cap'?'#654c54':slate,[[4,9],[8,6],[10,2],[18,1],[23,3],[26,7],[30,8],[30,10],[5,11]]);
    rect(c,brass,8,7,15,1);rect(c,ink,3,10,23,1);
    if(style==='detective'){rect(c,'#3a3540',14,17,3,1);rect(c,'#3a3540',18,16,4,1);}
  }else if(style==='glasses'){
    for(const x of [10,18]){rect(c,brass,x,12,7,1);rect(c,brass,x,13,1,3);rect(c,brass,x+6,13,1,3);rect(c,brass,x+1,16,5,1);}
    rect(c,brass,16,13,3,1);
  }else if(style==='bun'){
    rect(c,hair,3,4,7,7);rect(c,'#674456',4,4,4,2);rect(c,honey,7,17,2,3);
  }else{rect(c,hair,5,14,4,10);rect(c,hair,24,11,3,11);rect(c,honey,8,18,2,2);}
}
export function drawPortrait(canvas,id,frame=0,talking=false) {
  if (canvas.width !== 32 || canvas.height !== 32) canvas.width = canvas.height = 32;
  const c=canvas.getContext('2d');
  rect(c,slate,0,0,32,32);poly(c,teal,[[0,0],[22,0],[0,23]]);
  head(c,id,frame%37===34,talking&&frame%4<2);
}
const tiles=new Map();
function figure(c,id,x,y,scale,frame,walking=false) {
  const phase=walking?(Math.floor(frame/2)%4):0, blink=frame%37===34;
  const key=id+phase+blink;
  if(!tiles.has(key)){
    const tile=document.createElement('canvas'); tile.width=tile.height=32;
    const t=tile.getContext('2d'),{coat,skin,accent}=characters[id];
    t.imageSmoothingEnabled=false;
    const foot=[0,2,0,-2][phase];
    rect(t,night,11,23,4,7);rect(t,ink,10-foot,29,6,2);
    rect(t,slate,17,23,4,7);rect(t,ink,17+foot,29,6,2);
    poly(t,coat,[[10,13],[19,12],[22,15],[25,25],[8,25]]);
    poly(t,'#243344',[[18,15],[21,15],[24,24],[18,24]]);
    rect(t,accent,14,15,2,8);rect(t,ink,19,19,2,5);rect(t,skin,20,22,3,3);
    if(id==='marlote'){
      poly(t,teal,[[10,14],[13,13],[15,17],[13,18],[15,21],[10,17]]);
      poly(t,slate,[[17,14],[19,13],[21,15],[16,21]]);
      rect(t,brass,13,21,1,1);rect(t,brass,13,23,1,1);
      rect(t,slate,9,22,3,1);rect(t,ink,17,22,3,1);
    }
    const close=document.createElement('canvas');close.width=close.height=32;
    head(close.getContext('2d'),id,blink,false);
    t.drawImage(close,2,0,28,24,9,1,14,12);
    if(id==='nilo'){rect(t,ink,12,18,9,5);rect(t,teal,15,19,3,3);}
    tiles.set(key,tile);
  }
  c.imageSmoothingEnabled=false;
  c.drawImage(tiles.get(key),Math.round(x-16*scale),Math.round(y-31*scale),32*scale,32*scale);
}
function closeup(c,shot,f,age) {
  rect(c,night,0,0,288,192);
  for(let x=8;x<288;x+=35)arch(c,x,14,28,115);
  rect(c,ink,0,130,288,62);
  if(shot==='flash') {
    poly(c,'#513f4b',[[0,131],[212,97],[288,113],[288,192],[0,192]]);
    for(let i=0;i<3;i++) {
      const x=40+i*64,y=107-i*5+Math.round(Math.max(0,1-age/(460+i*180))*16);
      rect(c,'#e5c797',x,y,58,51);rect(c,slate,x+3,y+3,52,40);
      rect(c,ink,x+13,y+12,29,18);rect(c,teal,x+15,y+13,25,12);
      if(i===2)rect(c,night,x+26,y+9,6,19);
    }
    rect(c,'#302f3e',105,51,71,42);rect(c,brass,101,54,74,4);rect(c,ink,127,58,29,29);
    rect(c,slate,130,61,23,23);rect(c,teal,134,65,15,15);rect(c,light,136,66,4,3);
    rect(c,honey,112,45,18,6);
  } else {
    rect(c,brass,40,22,208,121);rect(c,'#3a5263',44,26,200,113);
    poly(c,'#486475',[[48,28],[69,28],[164,136],[143,136]]);
    poly(c,'#557181',[[78,28],[84,28],[181,136],[175,136]]);
    poly(c,'#563e52',[[55,137],[87,115],[202,115],[234,137]]);
    poly(c,'#8b5260',[[105,124],[119,104],[169,104],[185,124]]);
    rect(c,'#382e42',128,103,32,4); rect(c,brass,38,142,212,4);
    if(shot==='jewel'){
      gem(c,144,80,4);const s=f%18<8?2:1;
      rect(c,light,133,60-s,1,s*2+1);rect(c,light,133-s,60,s*2+1,1);
    }else {rect(c,'#679cb2',141,103,7,1);rect(c,teal,147,102,4,1);}
    for(let i=0;i<5;i++)rect(c,'#81675d',51+i*42,149,2,43);
  }
}
const backdrops = new Map();
function paintBackdrop(context, painter) {
  if (!backdrops.has(painter)) {
    const background = document.createElement('canvas');
    background.width = 288;
    background.height = 192;
    painter(background.getContext('2d'));
    backdrops.set(painter, background);
  }
  context.drawImage(backdrops.get(painter), 0, 0);
}

export function paintCase(c,shot,frame,age) {
  c.imageSmoothingEnabled=false;
  if(['street','title','arrival'].includes(shot)) {
    paintBackdrop(c, street);
    const moving = Math.min(1,age/1800);
    const x = shot==='title' ? 207-13*moving : 77+moving*18;
    const y = shot==='title' ? 172 : 152;
    rect(c,ink,x-20,y+1,40,2);rect(c,ink,x-13,y+3,27,1);
    figure(c,'marlote',x,y,shot==='title'?3:2,frame,moving<1);
    for(let i=0;i<70;i++){
      const y=(i*37+frame*3)%188,x=(i*67+(188-y>>2))%288;
      rect(c,'#708495',x,y,1,2);if(i%3===0)rect(c,'#536678',x-1,y+2,1,2);
    }
  }else if(['flash','jewel','empty'].includes(shot))closeup(c,shot,frame,age);
  else {
    paintBackdrop(c, salon);
    figure(c,'dalia',53,66,1,frame+9);
    for(let x=20;x<73;x+=8)rect(c,brass,x,56,1,9);
    rect(c,honey,20,55,52,1);
    figure(c,'celia',40,113,1,frame+4);
    figure(c,'nilo',197,107,1,frame+17);
    figure(c,'marlote',97,176,2,frame);
    if(shot==='solved'){figure(c,'bento',256,128,1,frame+8);rect(c,ink,222,134,42,6);gem(c,244,131,1);}
  }
}
