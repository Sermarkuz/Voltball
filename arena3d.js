/* Voltball · Arena. Perspective pinhole camera, xyz in simulation units.
   Architecture and field are rasterised once; the players use a moving skeleton. */
(()=>{
'use strict';
const {sin,cos,hypot,abs,min,max,PI,round}=Math,Q=PI*2,F=1100,K=.892,S=.8,C=.6,
      ink='#040c1b',ice='#c9faff',lime='#ceff3d',L=58,R=1142,T=36,B=564;
const clamp=(x,a,b)=>min(b,max(a,x));
function project(x,y,z=0){
  const k=K*F/(F-C*(y-300)-S*z);
  return [600+(x-600)*k,315+(S*(y-300)-C*z)*k,k];
}
function tint(col,f=1,mix=0,alpha=1){
  const rgb=parseInt(col.slice(1),16);
  return 'rgba('+[rgb>>16,rgb>>8&255,rgb&255].map(v=>round((v*f)*(1-mix)+255*mix)).join(',')+','+alpha+')';
}
const ramp=(g,...stops)=>{stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g};
function vertical(c,y,h,...cols){return ramp(c.createLinearGradient(0,y,0,y+h),...cols)}
function path(c,pts,fill,line,w=1){
  c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
}
function line(c,a,b,color,w){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function oval(c,x,y,rx,ry,fill,edge,w=1,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Q);
  if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
}
function light(c,x,y,r,h,clr){
  c.save();c.translate(x,y);c.scale(r,h);
  c.fillStyle=ramp(c.createRadialGradient(0,0,0,0,0,1),clr,'transparent');c.fillRect(-1,-1,2,2);
  c.restore();
}
const proj=pts=>pts.map(a=>project(...a));
function ring(c,x,y,r,color,w,z=0,a=0,b=Q,fill){
  let n=Math.ceil((b-a)*r/6),arr=[];
  for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;arr.push(project(x+r*cos(t),y+r*sin(t),z))}
  path(c,arr,fill,color,w);
}
// The local basis of a painted sign on a wall or on the turf.
function sign(c,str,o,u,v,size,color,weight='900',width=1000){
  const [x,y]=project(...o),u1=project(...o.map((a,i)=>a+u[i])),v1=project(...o.map((a,i)=>a+v[i]));
  c.save();c.transform(u1[0]-x,u1[1]-y,v1[0]-x,v1[1]-y,x,y);
  c.font=weight+' '+size+'px Inter, Arial, "DejaVu Sans", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,0,0,width);c.restore();
}
function architecture(bg,teams){
  const c=bg,[home,away]=teams.map(t=>t.color),steel='#3d5a78',cyan='#51ecff';
  const face=(pts,fill,edge,w)=>path(c,proj(pts),fill,edge,w);
  const stroke=(a,b,color,width)=>line(c,project(...a),project(...b),color,width);
  const quad=(x,y,x2,y2,clr,z=0)=>face([[x,y,z],[x2,y,z],[x2,y2,z],[x,y2,z]],clr);
  const wall=(x,y,x2,y2,a,b,clr)=>face([[x,y,a],[x2,y2,a],[x2,y2,b],[x,y,b]],clr);
  const host=CLUBS[teams[0].site??teams[0].id],venue=Diary.venue(host.id),theme=venue.theme;
  const neon=['#68edff','#ff609c','#ffc64f','#ad97ff','#4cedae','#ff865a'][theme];
  const floorColor=['#175574','#433050','#654530','#303763','#0b604a','#3a4853'][theme];
  let seed=3654681+host.id*1341;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  c.fillStyle=vertical(c,0,600,'#112742','#030b1a','#020713');c.fillRect(-600,-600,2400,1800);
  c.lineJoin='round';
  // Sloped terraces, tunnels, team sections and light banks.
  const fan=(x,y,z,col,row)=>{
    let [u,v,k]=project(x,y,z),d=rand()*2.9;
    if(u<-6||u>1206||v<-8||v>616)return;
    const shirt=rand(),swatch=shirt<.5?col:shirt<.63?'#c3daeb':shirt<.82?'#1f99ab':'#263968';
    const w=(2.65+rand())*k;
    c.fillStyle=tint(swatch,.4+rand()*.45,0,row>10?.61:.9);c.fillRect(u-w,v-d,2*w,4.7*k);
    c.fillStyle=rand()<.4?'#a69986':'#466582';c.fillRect(u-1.6*k,v-d-2.6*k,3.2*k,3*k);
    if(rand()<.18)line(c,[u-w,v+1-d],[u-w-1.4,v-3-d],c.fillStyle,1.3);
    if(rand()<.13){c.fillStyle=rand()>.5?ice:col;c.fillRect(u-3,v-4-d,rand()>.67?5:1.6,1.3)}
  };
  for(let r=17;r>=0;r--){
    const y=4-r*9.5,z=47+r*5.7,Y=project(600,y,z)[1];
    if(Y>=-10){
      c.fillStyle=r%3?'#0c182b':'#152b44';c.fillRect(-200,Y-9,1600,8);
      for(let x=-280;x<1520;x+=7.0)if(abs(x-600)%182>20&&rand()>.035)
        fan(x+rand()*3.2,y,z+rand()*2,x<850?host.color:away,r);
      for(let i=-5;i<=5;i++){
        const x=600+182*i+Math.sign(i)*10;
        quad(x-9,y-9.5,x+9,y,'#21324a',z);stroke([x-9,y,z],[x+9,y,z],'#54799c',.85);
        if(!(r%3))stroke([x-6,y,z+1],[x+6,y,z+1],cyan,1);
      }
    }
    for(const s of [-1,1]){
      const x=600+s*(573+r*9.5),col=s<0?home:away;
      if(r>15)continue;
      quad(x+s*5,25,x-s*5,571,r%2?'#0c182b':'#1c2a43',z);
      for(let t=22;t<581;t+=7.3){
        if(t%126>16)fan(x+rand()*4-2,t+rand()*4,z+rand(),col,r);
        else{quad(x+s*5,t,x-s*5,t+6,'#253451',z);stroke([x,t,z],[x,t+6,z],r%2?steel:cyan,1)}
      }
    }
  }
  for(const d of [-1,1]){
    let col=d<0?home:away;
    const x=600+d*602;
    for(const y of [63,193,326,442]){
      const [u,v]=project(x,y,58);light(c,u,v,109,66,tint(col,1,0,.36));
    }
    const a=600+d*650;
    stroke([a,39,82],[a,577,82],'#040a1a',7);
    stroke([a,39,82],[a,577,82],'#596f87',3);
    stroke([a,39,82],[a,577,82],ice,1);
    for(const y of [85,208,333,455]){
      wall(a,y-28,a,y+24,82,102,ink);
      for(let i=0;i<8;i++){
        wall(a,y-26+i*6,a,y-22+i*6,84,100,ice);
      }
      const [u,v]=project(a,y,92);light(c,u,v,32,63,'#7ae9ff88');
    }
    const [xa,ya]=project(600+d*775,27,118),[xb,yb]=project(600+d*568,24,46);
    line(c,[xa,ya],[xb,yb],ink,10);line(c,[xa,ya],[xb,yb],steel,4.2);line(c,[xa,ya],[xb,yb],ice,1);
  }
  c.fillStyle=vertical(c,0,103,'#03081b9a','#07122636','#050818a6');c.fillRect(-150,0,1500,103);
  // Skyline and roof trusses change with the venue.
  c.save();
  c.fillStyle=vertical(c,0,66,tint(neon,.2),tint(neon,.42),ink);c.fillRect(0,-6,1200,56);
  for(let i=0;i<96;i++){
    const x=i*14-32,h=5+rand()*36;
    if(theme===0||theme===4){
      path(c,[[x-52,49],[x,50-h],[x+38,49]],tint(neon,.12+rand()*.19));
      path(c,[[x-16,50-h*.7],[x,50-h],[x+11,50-h*.72],[x-5,50-h*.85]],theme===0?'#84cbe177':'#31afa14d')
    }else{
      c.fillStyle='#061322';c.fillRect(x,50-h,13,h);
      for(let j=0;j<h-4;j+=4)for(let k=1;k<12;k+=4)if(rand()>.54){c.fillStyle=tint(neon,1,0,.7);c.fillRect(x+k,52-h+j,1.8,1)}
    }
  }
  if(theme===2||theme===3){
    const x=210+host.id*157%785;
    light(c,x,29,100,51,tint(neon,1,0,.8));
    oval(c,x,29,19,19,theme===2?'#ffcd79':'#e4dfff');
    for(let i=0;i<5;i++)line(c,[x-20,29+i*4],[x+20,29+i*4],ink,1+i*.36);
  }
  if(theme===1||theme===5){
    for(const x of [180+host.id%160,1020-host.id%160]){
      path(c,[[x-14,50],[x,1],[x+14,50],[x+8,50],[x,24],[x-8,50]],ink);
      oval(c,x,21,9,3,neon);light(c,x,21,27,19,tint(neon,1,0,.55));
    }
  }
  for(let i=0;i<18;i++){
    const x=i*72,y=46-16*Math.sin(i*(theme+1)*Math.PI/9)**2;
    line(c,[x-72,49],[x,y],ink,5);line(c,[x,y],[x+72,49],ink,5);line(c,[x,y],[x+72,49],neon,1.25)
  }
  c.restore();
  for(const z of [84,92]){
    wall(-320,-78,1580,-78,z,z+7,'#10213b');stroke([-320,-78,z+6],[1580,-78,z+6],'#486681',1.8);
  }
  for(let i=-6;i<=6;i++){
    const x=600+i*156,y=-76,[X,Y,k]=project(x,y,94);
    wall(x-60,y,x+60,y,80,103,'#010817');
    wall(x-57,y,x+57,y,82,101,'#1c3e61');
    const on=abs(i+theme)%2===1;
    if(on)light(c,X,Y+4,157,86,'#78bbff84');
    for(let j=0;j<14;j++){
      const n=x-55+j*8;
      for(let b=0;b<2;b++)wall(n,y,n+6,y,85+b*7,90+b*7,on?'#e6ffff':'#3e5e7d');
    }
    stroke([x-61,y,80],[x+61,y,80],on?'#84f7ff':'#618bb1',1.3);
    if(on){
      light(c,X,Y,81,18,'#8deaffad');light(c,X,Y,127,2.1,'#e1ffffc9');
      for(const delta of [-25,25])light(c,X+delta,Y,15,12,'#efffffbc');
    }
  }
  for(const d of [-1,1]){
    const x=600+d*560,col=d<0?home:away;
    wall(x,15,x,590,0,40,vertical(c,65,520,'#152a46','#0f2030','#2f4562'));
    for(let y=18;y<567;y+=50){
      wall(x,y,x,y+44,4,33,ink);
      wall(x,y+3,x,y+40,13,28,tint(col,.9));
      stroke([x,y+3,22],[x,y+40,22],tint(col,1,.62),2);
    }
    stroke([x,15,42],[x,566,42],'#a0d4f5',2);
    stroke([x,15,39],[x,566,39],col,2);
    stroke([x,15,0],[x,566,0],ink,8);
    quad(600+d*541,20,x,575,'#172943');
    stroke([600+d*546,28,2],[600+d*546,565,2],'#6b8aa8',2.4);
  }
  wall(35,21,1165,21,0,54,vertical(c,103,48,'#406281','#081224','#050c1b','#2d4d69'));
  quad(36,13,1164,21,'#2a4160',54);
  stroke([36,13,54],[1164,13,54],'#8ebcdb',1.6);
  stroke([35,21,51],[1165,21,51],'#10253a',4);
  for(let i=-3;i<=3;i++){
    const x=600+i*162,col=i<0?home:i?away:cyan,logo=i%2===0;
    wall(x-80,22,x+80,22,6,47,'#020a18');
    wall(x-77,22,x+77,22,8,45,logo?'#062744':tint(col,.61));
    for(let z=8;z<=45;z+=3.5)stroke([x-77,22,z],[x+77,22,z],'#c1e6ff20',.6);
    if(i===0){
      wall(x-78,22,x+78,22,6,47,tint(host.color,.4));
      sign(c,host.city.toUpperCase(),[x,22,26],[1,0,0],[0,0,-1],24,ice,'900',142);
    }else if(logo){
      sign(c,'VOLTBALL',[x+9,22,26],[1,0,0],[-.18,0,-1],24,ice,'900',102);
      face([[x-56,22,42],[x-41,22,42],[x-53,22,28],[x-42,22,28],[x-63,22,10],[x-57,22,24],[x-68,22,24]],lime);
    }else{
      sign(c,teams[+(i>0)].code,[x,22,26],[1,0,0],[-.18,0,-1],27,'white','900',62);
      for(const d of [-1,1])for(let n=0;n<3;n++){
        const j=x+d*(40+n*11);path(c,proj([[j+d*6,22,38],[j,22,26],[j+d*6,22,14]]),null,'#ffffffaa',3.3);
      }
    }
    stroke([x-77,22,45],[x+77,22,45],col,2);
    const [u,v]=project(x,22,20);light(c,u,v,97,32,tint(col,1,0,.25));
  }
  quad(38,21,1162,37,'#1d3347');
  stroke([37,24,2],[1163,24,2],cyan,1.8);
  // Field. All markings, graphics and zones are geometry on z=0.
  c.save();path(c,proj([[L,T],[R,T],[R,B],[L,B]]),vertical(c,145,410,tint(floorColor,.62),tint(floorColor,1.12),floorColor,tint(floorColor,.6)));c.clip();
  const pitch=ramp(c.createRadialGradient(600,288,0,600,310,565),'#30a5a951','#1badb119','#062a3e61');
  c.fillStyle=pitch;c.fillRect(0,80,1200,520);
  for(let j=0;j<20;j++){
    const x=L+j*54.2;
    if(j%2)quad(x,T,x+54.2,B,'#021e3533');
    if(theme%3===1)stroke([x,T],[x-260,B],tint(neon,1,0,.05),16);
    if(theme%3===2)for(let j=0;j<10;j++)quad(x,36+j*54,x+52,88+j*54,'#ffffff08');
    if(j<5||j>14)stroke([x,T],[x+54,T],neon,6);
    if(j%2===0)stroke([x,T],[x,B],'#aaeaff26',.8);
  }
  for(let i=0;i<20000;i++){
    const x=rand()*1180,y=140+rand()*410;
    c.fillStyle=i%2?'#b9edff0e':'#04122b16';c.fillRect(x,y,1+rand()*2,1.1);
  }
  for(let i=-3;i<=3;i++){
    const [x,y]=project(600+162*i,36);
    light(c,x,y,86,190,'#9bfcff23');
    if(i%2!==0){
      light(c,x,y,65,92,tint(i<0?home:away,1,0,.27));
      for(let r=0;r<40;r++){
        c.fillStyle='#cef7ff1d';c.fillRect(x+rand()*58-30,y+rand()**2*88,rand()*14,.8);
      }
    }
  }
  for(let i=1;i<10;i++){
    const x=L+108.4*i;
    if(i!==5){
      for(const y of [65,535]){
        sign(c,''+(i>5?10-i:i)*10,[x,y,0],[y<300?-1:1,0,0],[0,y<300?-1:1,0],20,'#b3eaf986');
      }
    }
    if(i>1&&i<9)for(let j=-4;j<=4;j++){
      if(!j)continue;const y=300+j*45;
      stroke([x-5,y],[x+5,y],'#bceefc60',1.5);
    }
    for(const y of [113,487])for(let t=1;t<=9;t++){
      const j=x+t*10.84;stroke([j,y-4],[j,y+4],'#d2f5ff55',1);
    }
  }
  stroke([600,36],[600,564],'#c4f6ffae',2.5);
  ring(c,600,300,99,'#a5e5f359',1);
  ring(c,600,300,89,'#d4f6ffcf',2.4,0,0,Q,'#0a384f65');
  ring(c,600,300,58,'#87ccdf6b',1.3,0,0,Q,'#132d4766');
  for(const v of [0,PI]){
    ring(c,600,300,80,'#adf1fc93',4,0,v+.32,v+PI-.32);
    for(let i=-2;i<=2;i++){let a=v+i*.105;ring(c,600,300,80,'#adf1fca6',5,0,a-.029,a+.029)}
  }
  for(let j=0;j<12;j++)ring(c,600,300,94,neon,2.4,0,j*PI/6,j*PI/6+.22);
  for(const y of [83,517])sign(c,venue.name.toUpperCase(),[600,y,0],[1,0,0],[0,1,0],21,'#c7e9ef86','900',300);
  face([[598,260],[631,260],[603,294],[627,294],[573,343],[591,307],[568,307]],'#bff7ffd1');
  face([[581,267],[591,267],[568,297],[558,297]],'#7de8ff83');
  for(const side of [0,1]){
    const x=side?R:L,d=side?-1:1,col=side?away:home;
    const box=(offset,y,w,h,clr)=>quad(x+d*offset,y,x+d*(offset+w),y+h,clr);
    box(0,205,97,190,'#0628445a');
    path(c,proj([[x,205],[x+97*d,205],[x+97*d,395],[x,395]]),null,'#bcf4ffba',2.1);
    const a=side?PI:0;
    ring(c,x+70*d,300,73,'#c4f5ff9f',2.1,0,a-1.19,a+1.19);
    ring(c,x+d*118,300,3.3,null,0,0,0,Q,ice);
    for(const y of [36,395]){
      box(0,y,78,169,'#051c35');box(0,y,78,169,tint(col,.8,0,.69));
      for(let n=0;n<11;n++){
        const Y=y+n*14;
        face([[x,Y],[x+78*d,Y+11],[x+78*d,Y+18],[x,Y+7]],'#d5ffff13');
      }
      face([[x,y],[x+78*d,y],[x+78*d,y+169],[x,y+169]],null,tint(col,1,.75),2.3);
      box(70,y+2,4,165,tint(col,1,.52));box(5,y+2,1.6,165,'#ffffff71');
      sign(c,'META',[x+d*37,y+84,0],[0,-d,0],[d,0,0],35,'#f1ffff','900',108);
      for(const Y of [y+16,y+152])for(const offset of [26,39,52]){
        path(c,proj([[x+(offset+6)*d,Y-7],[x+offset*d,Y],[x+(offset+6)*d,Y+7]]),null,'#dffbffd8',3);
      }
      const [u,v]=project(x+d*73,y+84);
      light(c,u,v,43,122,tint(col,1,.15,.23));
    }
    for(let y=232;y<383;y+=20)box(3,y,13,3,'#cef7ff8a');
  }
  c.restore();
  face([[L,T],[R,T],[R,B],[L,B]],null,'#cbf3ffdc',2.5);
  // Twin goal frames, sloping roofs and tensioned nets.
  for(const side of [0,1]){
    const x=side?R:L,d=side?1:-1,col=side?away:home,q=x+d*49,A=210,D=390,h=52;
    const ul=[x,A,h],ur=[x,D,h],vl=[q,A,34],vr=[q,D,34];
    quad(x,A,q,D,'#051328');
    wall(q,A,q,D,0,34,tint(col,.48));face([ul,ur,vr,vl],'#9fe4ff1f');
    for(let y=A;y<=D;y+=10){
      stroke([q,y,0],[q,y,34],'#b8e4f983',1);
      stroke([q,y,34],[x,y,h],'#c5edfa85',1);
    }
    for(let i=0;i<=5;i++){
      const xx=x+d*9.8*i,zz=h-3.6*i;
      stroke([xx,A,zz],[xx,D,zz],'#e8ffff87',1);stroke([q,A,i*6.8],[q,D,i*6.8],'#bde7ffaf',1);
    }
    for(const y of [A,D]){
      for(let i=1;i<6;i++)stroke([x+d*i*8,y,0],[x+d*i*8,y,h-i*3],'#dcf7ff9f',1);
      for(let i=1;i<5;i++)stroke([x,y,h*i/5],[q,y,34*i/5],'#cff8ffb0',1);
      for(const [a,b] of [[[q,y,0],[q,y,34]],[[x,y,h],[q,y,34]],[[x,y,0],[x,y,h]]]){
        stroke(a,b,ink,7);stroke(a,b,col,5);stroke(a,b,'#f3ffff',2.4);
      }
      const [u,v]=project(x,y,h);light(c,u,v,35,28,tint(col,1,.28,.72));
    }
    stroke(vl,vr,col,3);stroke(ul,ur,ink,9);stroke(ul,ur,col,7);stroke(ul,ur,'#e5ffff',3.5);
    const [u,v]=project(q,300,30);light(c,u,v,62,151,tint(col,1,0,.44));
  }
  // Floodlights and reflections, with atmospheric falloff towards the turf.
  c.save();c.globalCompositeOperation='screen';
  for(let i=-5;i<=5;i+=2){
    const [x,y]=project(600+i*156,-76,94);
    light(c,x,y,116,43,'#a5eaff5f');
    light(c,x,y,161,4,'#c7ffff99');
    for(let n=0;n<7;n++){
      const delta=-i*16+n*18-50;
      path(c,[[x-36,y+3],[x+36,y+3],[x+delta+126,306],[x+delta-92,306]],vertical(c,y,286,'#78c7ff09','#6cffff03','transparent'));
    }
    light(c,x-i*9,205,157,120,'#bcf7ff14');
  }
  for(const d of [-1,1]){
    const x=600+d*551;
    for(const y of [73,170,423,510]){
      const [u,v]=project(x,y,25);light(c,u,v,104,75,tint(d<0?home:away,1,.28,.37));
      light(c,u,v,57,9,'#94faff59');
    }
  }
  c.restore();
  // Front fascia, recessed tubes and slotted steel panels.
  quad(40,567,1160,637,'#071323');
  for(const [y,col,w] of [[568,'#78bed0',3],[571,'#263f57',3],[580,'#47677f',3],[585,'#0a1828',6],[617,'#3a5872',3],[621,'#19324c',3]])
    stroke([39,y],[1161,y],col,w);
  for(let i=-6;i<=6;i++){
    const x=600+94*i;
    quad(x-46,586,x+46,614,'#12253a');quad(x-42,588,x+42,611,ink);
    for(let j=-5;j<=5;j++)stroke([x+j*7-2,593],[x+j*7+2,607],'#31506a',3.4);
    if(i%2===0){
      const [u,v]=project(x,578);
      quad(x-39,574,x+39,581,cyan);quad(x-37,576,x+37,578,'white');
      light(c,u,v,72,20,'#44d6ffa6');
    }
    for(const j of [-44,44]){
      const [u,v]=project(x+j,599);oval(c,u,v,2,2,steel,ink);
    }
  }
}
function palette(col){
  return {col,black:tint(col,.28),shade:tint(col,.49),bright:tint(col,1,.54),rim:tint(col,1,.76),glass:tint(col,1,.12,.43)};
}
// Articulated sports armour. Local coordinates are forward, lateral, up.
// Legs and arms swing in opposition, with separate ankle and elbow flexion.
function athlete(c,p,e,kit,size){
  const keep=!p.i,own=e.b.owner===p;
  const {col,shade,black,bright,rim}=kit;
  const angle=(keep?Math.atan2(p.dy,p.dx):p.angle)+(p.stun>0?.46*sin(p.stun*22):0);
  const xF=cos(angle),yF=sin(angle),k=size*(keep?1.09:1);
  const speed=min(1,hypot(p.vx,p.vy)/180),stride=sin(p.phase*.86)*speed;
  const bounce=abs(stride)*2+1.05*sin(e.t*3.1+p.i)*(.9-speed);
  const slump=p.stun>0?min(1,p.stun*5):0,slide=p.lunge>0?1:0;
  const lean=3+speed*3+(p.boost?4:0)+10*slide-19*slump;
  const bob=bounce-9*slump-10*slide;
  const point=(a,b,z)=>project(p.x+(xF*a-yF*b)*k,p.y+(yF*a+xF*b)*k,z*k);
  const [X,Y,scale]=point(0,0,0),s=scale*k;
  const capsule=(a,b,w,base,lit,edge=ink)=>{
    line(c,a,b,edge,(w+2.55)*s);
    line(c,a,b,base,w*s);
    if(lit)line(c,[a[0]-s,a[1]-1.5*s],[b[0]-s,b[1]-1.5*s],lit,w*.48*s);
  };
  const armour=(v,r,ry)=>{
    const [x,y]=v,g=ramp(c.createRadialGradient(x-.32*r*s,y-.58*ry*s,0,x,y,r*s),rim,col,col,shade);
    oval(c,x,y,r*s,ry*s,g,ink,1.9*s);
  };
  const led=keep?'#ffe459':p.s?'#ff785f':'#52fcff';
  const joint=(v,r)=>{
    oval(c,v[0],v[1],r*s,r*s,'#0b1323','#a0acbe',1.2*s);
    oval(c,v[0],v[1],r*s*.55,r*s*.55,'#405673',ink,.8*s);
    oval(c,v[0],v[1],r*s*.27,r*s*.27,led)
  };
  const hNear=xF>=0?1:-1;
  const leg=h=>{
    const f=h*stride,fold=max(0,-cos(p.phase*.86)*h)*speed;
    const kick=p.kick>0&&h===1?sin(min(1,p.kick/.21)*1.98):0;
    const legReach=keep?7:4,wide=h*(legReach+3);
    const hip=point(0,h*5,25+bob);
    const knee=point(2+h*4+f*7+6*kick,wide,14+max(f,0)*5+kick*7+bob*.36);
    const foot=8+fold*9+kick*11;
    const ankle=point(-4+5*h+f*13+kick*19,wide,foot);
    const toe=point(3+5*h+f*13+kick*22,wide,foot-3+kick*7);
    capsule(hip,knee,8.5,'#132038',shade);
    capsule(knee,ankle,7.3,'#151c2d','#c5dcf4');
    line(c,[knee[0]-2*s,knee[1]],[ankle[0]-2*s,ankle[1]],led,1.1*s);
    joint(ankle,3.8);
    capsule(ankle,toe,6.8,'#0e1e33','#7794ad');
    oval(c,toe[0]-.9*s,toe[1]-s,2.7*s,1.4*s,ice);
    oval(c,knee[0],knee[1],4.7*s,4*s,'#324355',ink,1.3*s);
    joint(knee,4.4);
  };
  const arm=h=>{
    const f=h*stride,tuck=own&&p.boost&&h===1;
    const twist=-12*h*xF;
    const shoulder=point(lean-1+twist,h*13,43+bob);
    const elbow=point(lean-2+twist-f*9,h*(keep?21:16),30+bob+abs(f)*3);
    const wrist=point(tuck?9:lean+twist+(keep?12:5)-f*12,h*(tuck?18:keep?27:17),tuck?28:(keep?31:21)+bob+abs(f)*8+max(-f,0)*4);
    capsule(shoulder,elbow,8,black,col);
    capsule(elbow,wrist,7.8,'#14283d',col);
    joint(elbow,4.3);
    line(c,elbow,wrist,led,1.4*s);
    armour(shoulder,9.1,8.2);
    c.save();c.translate(shoulder[0],shoulder[1]);c.scale(s,s);
    path(c,[[-9,-4],[-5,-9],[4,-9],[10,-3],[8,3],[2,6],[-8,4]],vertical(c,-9,16,rim,col,black),ink,1.35);
    path(c,[[-6,-2],[-2,2],[5,1]],null,led,1.75);c.restore();
    const [x,y]=shoulder;
    line(c,[x-4*s,y-3*s],[x+2*s,y-4*s],keep?'#ffe587':rim,2.3*s);
    oval(c,wrist[0],wrist[1],(keep?7.4:5.2)*s,(keep?7.7:5.1)*s,keep?'#eabb58':'#263951',ink,2*s);
    line(c,[wrist[0]-2*s,wrist[1]-1.5*s],[wrist[0]+2*s,wrist[1]-2*s],keep?'#ffface':'#88a4c4',2.2*s);
  };
  if(p.stun>0)c.globalAlpha=.77;
  leg(-hNear);arm(-hNear);leg(hNear);
  const waist=point(0,0,25+bob),chest=point(lean,0,41+bob);
  capsule(waist,chest,20,black,shade);
  armour(chest,13.2,10.6);
  for(const d of [-1,1])line(c,point(-2,d*7,22+bob),point(lean,d*12,43+bob),'#bdccdb',2.4*s);
  line(c,point(0,-9,27+bob),point(0,9,27+bob),led,2*s);
  arm(hNear);
  // Raised backplate and number.
  const [u,v]=point(lean*.11,0,28.5+bob);
  c.save();c.translate(u,v);c.rotate(.06*stride+.04*xF);c.scale(s*.93,s*.96);
  const chestPlate=vertical(c,-11,21,bright,col,col,shade);
  path(c,[[-11,-8],[-6,-11],[8,-10],[11,-8],[9,6],[4,9],[-6,9],[-10,6]],chestPlate,ink,1.35);
  c.textAlign='center';c.textBaseline='middle';c.font='900 13.5px Inter, Arial, "DejaVu Sans", sans-serif';
  c.lineWidth=2.7;c.strokeStyle='#071125';c.fillStyle='#fff';
  const n=p.badge||String(e.teams[p.s].players[p.i].number);c.strokeText(n,0,0,16.5);c.fillText(n,0,0,16.5);c.restore();
  // Helmet dome and a curved wraparound visor, each following the head.
  const a=lean+3.4;
  const [hx,hy]=point(a,0,60+bob);
  c.save();c.translate(hx,hy);c.scale(s,s);
  const axis=point(a+8,0,60+bob);c.rotate(Math.atan2(axis[1]-hy,axis[0]-hx));
  const chrome=vertical(c,-11,22,'#efffff','#62768f','#1a2636','#09121e','#8d9aad');
  path(c,[[-11,-6],[-7,-10],[4,-11],[10,-7],[12,-3],[12,5],[6,10],[-5,10],[-11,5]],chrome,ink,1.75);
  path(c,[[-11,-4],[-7,-9],[1,-10],[5,-6],[2,0],[5,6],[-1,9],[-8,6]],vertical(c,-10,20,rim,col,shade,black),ink,1.1);
  for(const d of [-1,1]){
    path(c,[[1,d*9],[7,d*9],[12,d*4],[13,0],[7,0],[5,d*5]],'#090f19',ink,1);
    line(c,[5,d*6.8],[9.6,d*3],led,2.6);
    line(c,[9.6,d*3],[10.8,0],'#f4ffff',1.2);
    oval(c,-3,d*8.6,3.1,2.1,'#3e4d6c',ink,1);
    line(c,[-8,3*d],[-2,3*d],ink,1.5)
  }
  light(c,10,0,8,11,tint(led,1,0,.49));
  path(c,[[-11,0],[-4,-1.7],[1,0],[-4,1.7]],led);
  c.restore();c.globalAlpha=1;
  if(slump)for(let i=0;i<3;i++){
    const t=e.t*11+i*Q/3;oval(c,hx+14*s*cos(t),hy-17*s+4*s*sin(t),2.6*s,2.6*s,'#ffe175');
  }
  return [hx,hy,s];
}
function ground(c,p,e,kit,size){
  const [x,y,k]=project(p.x,p.y),s=k*size;
  const active=e.active===p;
  if(p.boost||p.lunge){
    const dx=p.dx,dy=p.dy;
    for(const i of [-1,0,1]){
      const ax=p.x-dy*12*i,ay=p.y+dx*12*i;
      path(c,proj([[ax-7*dx-4*dy,ay-7*dy+4*dx,22],[ax-dx*(i?53:71),ay-dy*(i?53:71),10],[ax-7*dx+4*dy,ay-7*dy-4*dx,22]]),i?'#62ebff8c':'#a9ffffb9');
    }
  }
  const shade=project(p.x+(600-p.x)*.033,p.y+15);
  const [ax,ay]=shade;
  oval(c,(ax+x)*.5,(ay+y)*.5,18*s,10*s,'#03091555',null,0,Math.atan2(ay-y,ax-x));
  oval(c,x,y+2*s,20*s,10*s,'#04132368');
  oval(c,x,y,15*s,7.5*s,'#0312228b');
  if(e.b.owner===p&&p.protect>.05)ring(c,p.x,p.y,25*size,kit.bright,1.8*s);
  if(active){
    ring(c,p.x,p.y,29*size,ink,6*s);
    ring(c,p.x,p.y,29*size,lime,3.55*s);
    for(const a of [e.t*1.6,e.t*1.6+PI])ring(c,p.x,p.y,34*size,'#eeff9c',2*s,0,a,a+1.02);
  }else if(e.b.recipient===p&&!p.s)ring(c,p.x,p.y,26*size,ice,2.8*s);
  else if(e.b.owner===p)ring(c,p.x,p.y,26*size,kit.col,2.8*s);
}
function label(c,p,e,head,ui,above=0){
  const [hx,hy,k]=head,self=e.active===p,team=e.teams[p.s];
  const text=team.players[p.i].name.trim().split(/\s+/).pop().toUpperCase();
  c.save();c.textAlign='center';c.textBaseline='middle';c.font='900 15px Inter, Arial, "DejaVu Sans", sans-serif';
  const w=min(79,c.measureText(text).width*.5+9),x=clamp(hx,ui*w+4,1196-ui*w);
  let y=hy-k*12-ui*(self?23:19)-above;
  const [bx,by]=project(e.b.x,e.b.y,12);
  if(abs(x-bx)<w*ui+16&&abs(by-y)<28*ui)y-=24*ui;
  c.translate(x,y);c.scale(ui,ui);
  path(c,[[-w+4,-11],[w,-11],[w-4,11],[-w,11]],self?lime:ink,self?ink:team.color,1.8);
  c.fillStyle=self?ink:'white';c.fillText(text,0,.7,2*w-13);
  if(self)path(c,[[-6,12],[6,12],[0,19]],lime,ink,1);
  c.restore();
}
function ballHeight(b,age){
  if(b.owner)return b.owner.boost?25:10+abs(sin(b.owner.phase*.7))*2;
  const r=clamp(age/(b.flight||1),0,1);
  const power=b.type==='shot'?(b.long?38:14):b.type==='pass'?9:0;
  return 10+4*r*(1-r)*power;
}
function football(c,e,ui){
  const b=e.b,z=ballHeight(b,b.age),[x,y,k]=project(b.x,b.y,z),s=k*(1+(ui-1)*.52),ovalBall=b.owner?.boost;
  const [sx,sy]=project(b.x,b.y);
  oval(c,sx,sy+3,10.5*s,5.9*s,z>22?'#04142769':'#03121f99');
  if(e.trail.length&&!b.owner){
    const trail=[[x,y]],warm=b.type==='shot'&&b.long;
    for(const v of e.trail){
      const age=max(0,b.age-e.t+v.t),lift=warm?sin(PI*min(1,age/(b.flight||1)))*18:0;
      trail.push(project(v.x,v.y+lift,ballHeight(b,age)));
    }
    const tail=trail[trail.length-1];
    if(hypot(tail[0]-x,tail[1]-y)>1){
      const beam=ramp(c.createLinearGradient(x,y,tail[0],tail[1]),warm?'#ffad38cc':'#ceff539e','#bcdc5822','transparent');
      path(c,trail,null,beam,17*s);path(c,trail,null,warm?'#ffdf89cf':'#f7ffc5bd',3.3*s);
    }
  }
  c.save();c.translate(x,y);c.scale(s,s);
  light(c,0,0,37,37,'#d7ff459f');
  if(ovalBall){
    c.rotate(b.owner.angle-.4);
    const g=vertical(c,-10,20,'#fff6b8','#ffac2d','#ae3512');
    c.beginPath();c.moveTo(-15,0);c.bezierCurveTo(-8,-13.1,8,-13.1,15,0);c.bezierCurveTo(8,13.1,-8,13.1,-15,0);
    c.fillStyle=g;c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.strokeStyle=lime;c.lineWidth=1.5;c.stroke();
    line(c,[-6,0],[6,0],'#621d0e',4);
    for(let i=-9;i<=9;i+=3)line(c,[i,abs(i)===9?-5.5:-2.3],[i,abs(i)===9?5.5:2.3],'#fff',1.8);
  }else{
    c.rotate(b.owner?b.owner.phase*.5:e.t*14);
    oval(c,0,0,11,11,ramp(c.createRadialGradient(-4,-4,.4,0,0,11),'white','#f6ffdf','#caff45'),ink,2.25);
    path(c,Array.from({length:5},(_,i)=>[4.4*cos(i*Q/5),4.4*sin(i*Q/5)]),ink);
    for(let i=0;i<5;i++){
      line(c,[4,0],[8,0],ink,.85);path(c,[[7,0],[9,-3],[10,0],[9,3]],ink);c.rotate(Q/5);
    }
  }
  c.restore();
}
// Flexible flags are projected strips, with adjacent folds catching the light.
function supporters(c,e,kits){
  const t=e.t;
  for(let f=0;f<6;f++){
    const d=f%2?1:-1,x=600+(f-2.5)*225+d*27;
    const y=-15+4*sin(2*t+f),k=kits[+(x>600)],lean=3*sin(t*2.6+f*7);
    line(c,project(x,y,54),project(x+lean,y,84),'#9bb2cb',1);
    let hi,lo;
    for(let j=0;j<=6;j++){
      const wave=sin(j*.8-4*t+f);
      const u=x+lean+j*4.8*d,v=y+j*wave*.86,z=83+j*wave*.29;
      const a=project(u,v,z),b=project(u,v,z-16);
      if(j){
        path(c,[hi,lo,b,a],wave<-.25?k.shade:k.col);
        const mid=(p,q)=>[(p[0]+q[0])*.5,(p[1]+q[1])*.5];
        line(c,mid(hi,lo),mid(a,b),'#ffffffbb',1.65);
      }
      hi=a;lo=b;
    }
  }
  for(let i=0;i<5;i++){
    const a=sin(t*3+i*8.46),x=600+(i-2)*229;
    const p=project(x,577,1);
    c.globalAlpha=.30+.26*a;light(c,p[0]+a*21,p[1],68,19,'#7dedffbe');
  }
  c.globalAlpha=1;
}
function prepare(e){
  const canvas=e.canvas,dpr=clamp(window.devicePixelRatio||1,1,2.5),cw=canvas.clientWidth||1200,ch=canvas.clientHeight||cw/2;
  const w=round(cw*dpr),h=round(ch*dpr);
  const id=e.teams[0].site+'-'+e.teams.map(t=>t.code+t.color).join('');
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  if(e.arena3D?.id===id&&e.arena3D.floor.width===w&&e.arena3D.floor.height===h)return e.arena3D;
  const floor=document.createElement('canvas');floor.width=w;floor.height=h;
  const c=floor.getContext('2d',{alpha:false}),scale=min(w/1200,h/600),ox=(w-scale*1200)/2,oy=(h-scale*600)/2;
  c.setTransform(scale,0,0,scale,ox,oy);architecture(c,e.teams);
  return e.arena3D={floor,scale,ox,oy,id,kits:e.teams.map(t=>palette(t.color))};
}
window.paint3D=function(e){
  const c=e.ctx,{floor,scale,ox,oy,kits}=prepare(e);
  const ui=clamp(790/(e.canvas.clientWidth||1200),1,1.53),size=1.1+(ui-1)*.27;
  c.save();c.setTransform(1,0,0,1,0,0);
  c.drawImage(floor,0,0);c.setTransform(scale,0,0,scale,ox,oy);
  c.lineCap=c.lineJoin='round';
  supporters(c,e,kits);
  // A soft flash follows the scoring location, including a carried touchdown.
  if(e.done){
    const [x,y]=project(e.b.x,e.b.y,8);
    light(c,x,y,218,191,'#dcff6abc');
    const end=e.b.x>600,goalX=end?R:L,team=kits[+!end];
    for(let j=0;j<52;j++){
      const t=j*2.4,r=22+j*1.7,x=goalX+r*cos(t),y=e.b.y+.82*r*sin(t),z=18+abs(78*sin(t*2.8));
      line(c,project(x,y,z),project(x+7*cos(t),y+7*sin(t),z+7),j%3===0?team.col:j%3===1?lime:ice,2.4);
    }
  }
  if(e.official){
    for(let i=0;i<2;i++)athlete(c,{...e.official,x:385+430*i+sin(e.t*1.6+i)*22,y:42,angle:1.55,badge:'CT',vx:35,vy:0},e,palette(kits[i].shade),.89);
    athlete(c,e.official,e,palette('#ffd32b'),.87)
  }
  const order=e.players.filter(p=>!p.off).sort((a,b)=>a.y-b.y);
  for(const p of order)ground(c,p,e,kits[p.s],size);
  let active,holder;
  for(const p of order){
    if(p.mod!=null)ring(c,p.x,p.y,25*size,['#46f9ff','#a687ff','#8dff38','#ff9646'][p.mod],2);
    const head=athlete(c,p,e,kits[p.s],size);
    if(p===e.active)active=head;if(p===e.b.owner)holder=head;
  }
  for(const a of e.particles){
    const t=a.t/a.life,z=8+sin(t*PI)*18;
    c.globalAlpha=t;line(c,project(a.x,a.y,z),project(a.x+a.vx*.052,a.y+a.vy*.052,z+1.5),a.c,2.3);
  }
  c.globalAlpha=1;
  if(holder&&holder!==active&&e.b.owner.s&&hypot(holder[0]-active[0],holder[1]-active[1])>67*ui)
    label(c,e.b.owner,e,holder,ui,abs(holder[1]-active[1])<26*ui&&abs(holder[0]-active[0])<136*ui?30*ui:0);
  if(active)label(c,e.active,e,active,ui);
  football(c,e,ui);
  c.restore();
};
})();
