/* Voltball · Five-a-side arena football. All geometry is in arena units. */
(() => {
'use strict';
const W=1200,H=600,L=58,R=W-L,T=36,B=H-T,M=300,PI=Math.PI,TAU=2*PI;
const min=Math.min,max=Math.max,clamp=(n,a,b)=>max(a,min(n,b)),rand=(a,b)=>a+(b-a)*Math.random();
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),dir=s=>1-2*s;
const END=136,EDGE=205;
const ownHalf=p=>(p.x-W/2)*dir(p.s)<0;
const inEndZone=p=>(p.s?p.x:W-p.x)<=END&&(p.y<=EDGE||p.y>=H-EDGE);
const lineDist=(p,a,b)=>{
  const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
  return Math.hypot(p.x-a.x-x*t,p.y-a.y-y*t);
};
const pulse=(a,b,t)=>a+(b-a)*clamp(t,0,1);
const metersPerUnit=40/(R-L); // 40 m between goal lines.
const statLine=()=>({shots:0,passes:0,completed:0,tackles:0,saves:0,assists:0,goal:0,long:0,td:0,points:0,seconds:0,possession:0,distance:0});
const quality=rating=>Number.isFinite(rating)?clamp((rating-75)/20,-1,1):0;
class VoltEngine{
  constructor(canvas,options){
    this.ref=options.ref||['Arbitro','Equilibrato',0];this.official={x:600,y:200,vx:0,vy:0,angle:0,phase:0,i:1,s:0,badge:'R'};
    this.canvas=canvas; this.ctx=canvas.getContext('2d',{alpha:false});
    this.teams=options.teams; this.level=clamp(options.difficulty??1,0,2);
    this.onGoal=options.onGoal||(()=>{}); this.sound=options.onSound||(()=>{});
    this.individual=[0,1].map(()=>Array.from({length:5},statLine));
    this.stats=[statLine(),statLine()];
    this.t=0; this.keys={};this.sprites={};this.reset(0);
  }
  tally(p,key,amount=1){
    this.individual[p.s][p.i][key]+=amount;
    this.stats[p.s][key]+=amount;
  }
  reset(side=0){
    this.done=false;this.scored=null;this.particles=[];this.trail=[];this.nextPass=0;this.shake=0;this.keys={};
    this.players=[];
    this.squads=[0,1].map(s=>[[98,300],[291,299],[413,145],[413,455],[s===side?500:412,300]].map(([x,y],i)=>{
      const p={x:s?W-x:x,y,s,i,vx:0,vy:0,angle:s?PI:0,dx:dir(s),dy:0,energy:1,cd:0,lock:0,stun:0,lunge:0,phase:0,boost:false,protect:0,kick:0};
      p.off=!!this.sent?.[s].includes(i);p.hurt=!!this.teams?.[s]?.players?.[i]?.hurt;
      p.mod=this.teams?.[s]?.players?.[i]?.mod;
      p.quality=quality(this.teams?.[s]?.players?.[i]?.rating);
      this.players.push(p);return p;
    }));
    this.active=this.squads[0].findLast(p=>!p.off);const kicker=this.squads[side].findLast(p=>!p.off);
    this.b={owner:kicker,last:kicker,age:0,vx:0,vy:0,type:'carry',recipient:null,assist:null};
    this.anchor();this.b.owner.protect=side ? .78 : [1.55,1.28,1.05][this.level];
    if(side)this.plan(this.b.owner);
  }
  info(){return {playerIndex:this.active.i,energy:this.active.energy,possession:this.b.owner?.s??-1,longRange:ownHalf(this.active)}}
  anchor(kick=false){
    const b=this.b,p=b.owner;
    // Alternate touches ahead of the feet. A sprint tucks the ball against the outside arm.
    const tucked=p.boost&&!kick,move=p.i?min(1,Math.hypot(p.vx,p.vy)/185):0;
    const advance=kick?25:tucked?10:25+10*move*Math.abs(Math.sin(p.phase*.72));
    const across=kick?0:tucked?19:5*move*Math.sin(p.phase*.72);
    b.x=clamp(p.x+advance*p.dx-across*p.dy,L+10,R-10);
    b.y=clamp(p.y+advance*p.dy+across*p.dx,T+10,B-10);
  }
  score(p,type){
    if(this.done)return;
    this.done=true;this.scored=type;this.shake=0;
    this.tally(p,type);
    const helper=this.b.assist;
    const assist=helper?.s===p.s&&helper.i!==p.i?helper.i:null;
    if(assist!==null)this.tally(helper,'assists');
    this.burst(this.b.x,this.b.y,'#e1ff62',26);
    this.onGoal(p.s,p.i,type,assist);
  }
  plan(p){
    const near=Math.abs(p.y-M)>83;
    // Check both lanes for a free safety before committing to a run.
    const space=y=>min(...this.squads[0].slice(1).filter(o=>!o.off).map(o=>Math.hypot(o.x-END,o.y-y)));
    p.lane=near?Math.sign(p.y-M):space(127)+rand(-65,65)>space(473)?-1:1;
    p.plan=ownHalf(p)&&p.x<960&&Math.random()<.30?'long':Math.random()<(near ? .53 : .23)?'run':'goal';
    p.gap=rand(125,190);
  }
  burst(x,y,c,n=8){
    for(let i=0;i<n;i++){
      const a=rand(0,TAU),v=rand(45,235),life=rand(.14,.37);
      this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,t:life,life});
    }
  }
  nearest(s,point,skip=null){
    let best,d=Infinity;
    for(const p of this.squads[s]){
      if(p.off||!p.i||p===skip)continue;
      const r=dist(p,point)+p.stun*280;
      if(r<d){best=p;d=r}
    }return best;
  }
  gain(p,action='catch'){
    const b=this.b,old=b.last;
    // Only the final completed pass survives. A loose ball, save or turnover clears the assist.
    b.assist=b.type==='pass'&&action==='catch'&&old?.s===p.s&&old!==p?old:null;
    if(b.assist)this.tally(old,'completed');
    if(action==='tackle')this.tally(p,'tackles');
    Object.assign(b,{owner:p,last:p,vx:0,vy:0,type:'carry',age:0,recipient:null});
    this.trail.length=0;
    if(p.s&&p.i)this.plan(p);
    p.protect=p.i ? (p.s ? [.38,.49,.58][this.level] : .64) : .75;
    if(p.i)p.protect+=this.ref[2]+(p.mod===1?.25:0);
    if(p.s===0&&p.i)this.active=p;
    else if(p.s===1&&old?.s===0&&p.i&&!this.moving)this.active=this.nearest(0,p);
    if(!p.i){p.dx=dir(p.s);p.dy=0}
    this.anchor();this.sound(action);
    if(action==='save'){this.tally(p,'saves');this.shake=.11;this.burst(p.x,p.y,'#a8f4ff',13)}
  }
  throwBall(p,target,type,receiver=null){
    const b=this.b,d=dist(p,target)||1,s=p.s,dx=(target.x-p.x)/d,dy=(target.y-p.y)/d;
    // A kick's value depends only on the kicker's position at the moment of release.
    const long=type==='shot'&&ownHalf(p);
    const speed=type==='shot'?(s===0?916:([803,850,919][this.level]))*(long?1.115:1)*(1+.035*p.quality)*(p.mod===3?1.09:1):716*(1+.025*p.quality);
    p.dx=dx;p.dy=dy;p.lock=.18;p.lunge=0;p.kick=type==='shot' ? .205 : .13;
    p.angle=Math.atan2(dy,dx);
    this.anchor(true);Object.assign(b,{owner:null,vx:dx*speed,vy:dy*speed,age:0,last:p,recipient:receiver,type,long,flight:max(.03,(d-25)/speed)});
    this.burst(b.x,b.y,type==='shot'?'#d7ff32':'#edffff',type==='shot'?12:5);
    this.sound(type==='shot'?'shoot':'pass');
    if(type==='shot'){
      this.tally(p,'shots');
      const g=this.squads[1-s][0],rank=s===0?this.level:1;
      g.react=rand(.10,.31)+[.065,0,-.045][rank]+(long ? .047 : 0)-.018*g.quality;
      // Close shots occasionally trigger an early dive, especially on Pro.
      if(s===0&&d<430&&Math.random()<[.10,.23,.39][rank])g.react=-.06;
      g.aim=target.y+rand(-14,14);this.shake=.065;
    }else this.tally(p,'passes');
  }
  shoot(p,vertical=0){
    const opponent=this.squads[1-p.s],g=opponent[0];
    const x=p.s?L:R;
    let sign=Math.abs(vertical)>.24?Math.sign(vertical):Math.abs(g.y-M)>7?Math.sign(M-g.y):Math.random()>.5?1:-1;
    const y=M+sign*rand(58,77);
    const error=p.s?rand(-1,1)*[35,23,14][this.level]:rand(-1,1)*max(0,(Math.abs(p.x-x)-425)/13);
    this.throwBall(p,{x,y:y+error*(1-.14*p.quality)},'shot');
  }
  choosePass(p,x=0,y=0){
    let best,score=-Infinity;
    for(const q of this.squads[p.s]){
      if(q.off||q===p||!q.i)continue;
      const d=dist(q,p)||1,forward=(q.x-p.x)*dir(p.s);
      const crowd=dist(q,this.nearest(1-p.s,q));
      const blocked=this.squads[1-p.s].some(r=>!r.off&&r.i&&lineDist(r,p,q)<29);
      const aim=(x*(q.x-p.x)+y*(q.y-p.y))/d;
      const v=aim*445 + forward*(p.i ? .55 : .38)-d*.35 + min(crowd,132)*.72 -q.stun*400 -(blocked?135:0)+rand(0,10);
      if(v>score){best=q;score=v}
    }
    return best;
  }
  pass(p,q){
    const t=min(.28,dist(p,q)/(716*(1+.025*p.quality))*.66);
    this.throwBall(p,{x:clamp(q.x+q.vx*t,L+38,R-38),y:clamp(q.y+q.vy*t,T+25,B-25)},'pass',q);
  }
  tackle(p,q){
    if(p.cd>0||p.stun>0)return;
    const d=dist(p,q)||1;
    p.dx=(q.x-p.x)/d;p.dy=(q.y-p.y)/d;
    p.lunge=.145;p.cd=.88;
    if(p===this.active)this.sound('dash');
  }
  runKeeper(p,h){
    const b=this.b,shot=b.type==='shot'&&b.last.s!==p.s;
    if(b.owner===p&&b.age>.58)this.pass(p,this.choosePass(p));
    const aim=shot?(p.react>0?p.y:p.aim):M+clamp((b.y-M)*.29,-56,56);
    p.react=(p.react||0)-h;
    const speed=shot?(p.s?[122,152,180][this.level]:[166,155,134][this.level])*(1+.07*p.quality)*(p.mod===0?1.1:1):148;
    p.vy=clamp((aim-p.y)*16,-speed,speed);
    p.y=clamp(p.y+p.vy*h,227,373);p.phase+=h*Math.abs(p.vy)/15;
    if(b.owner!==p){
      const a=Math.atan2(b.y-p.y,b.x-p.x);p.dx=Math.cos(a);p.dy=Math.sin(a);
    }
  }
  cpu(p,h){
    const b=this.b,s=p.s,D=dir(s),i=p.i,opp=this.squads[1-s];
    const strength=s?this.level:1,base=s?[151,180,210][strength]:183;
    let x,y,speed=base;
    if(b.owner===p){
      const enemy=this.nearest(1-s,p),pressure=dist(enemy,p);
      const g=opp[0],range=(s?p.x-L:R-p.x);
      const blocked=opp.some(q=>!q.off&&q.i&&lineDist(q,p,g)<38);
      if(p.plan==='long'&&ownHalf(p)&&p.x<867&&b.age>.175){
        // Aim for the open post. If both corridors are closed, keep the ball.
        const lane=value=>min(...opp.slice(1).filter(o=>!o.off).map(o=>lineDist(o,p,{x:L,y:M+value*69})));
        const upper=lane(-1),lower=lane(1);
        if(max(upper,lower)>19){
          const target=Math.abs(upper-lower)<12?Math.sign(M-g.y):upper>lower?-1:1;
          this.shoot(p,target);return;
        }
        p.plan='goal';
      }
      const rush=p.plan==='run'&&b.age<4.2;
      if(!rush&&b.age>.46&&(range<224||range<[312,372,414][strength]&&!blocked||range<405&&pressure<55)){
        this.shoot(p);return;
      }
      if(b.age>.425&&pressure<(rush?68:123)&&this.t>this.nextPass&&(!rush||range>300)){
        const q=this.choosePass(p),clear=dist(q,this.nearest(1-s,q))>77;
        if(clear&&(q.x-p.x)*D>-100&&!opp.some(o=>o.i&&lineDist(o,p,q)<21)){
          this.nextPass=this.t+rand(.64,.9);this.pass(p,q);return;
        }
      }
      const avoid=pressure<148&&(enemy.x-p.x)*D>-20;
      if(rush){
        x=p.x+D*136;y=M+p.lane*p.gap;
        if(avoid){
          const cut=p.y>=enemy.y?1:-1;
          y=clamp(p.y+cut*95,T+35,B-35);
          if(range<255)y=p.lane<0?min(188,y):max(412,y);
        }
        if(range<157)y=M+p.lane*p.gap;
        if(!p.tired&&(range<452||pressure<142)){
          p.boost=true;speed=[226,258,283][strength];
        }
      }else{
        x=p.x+D*116;y=M+(p.y-M)*.57+Math.sin(this.t*3)*38;
        if(avoid)y=p.y+(p.y>M+103?-1:p.y<M-103?1:p.y>=enemy.y?1:-1)*97;
        speed*=.97;
      }
    } else if(!b.owner&&b.recipient===p){
      const t=clamp(((p.x-b.x)*b.vx+(p.y-b.y)*b.vy)/(b.vx*b.vx+b.vy*b.vy||1),0,.35);
      x=b.x+b.vx*t;y=b.y+b.vy*t;speed*=1.17;
    } else if(!b.owner&&this.chasers[s]===p&&!b.recipient){
      x=b.x+b.vx*.085;y=b.y+b.vy*.085;speed*=1.08;
    } else if((b.owner||b.recipient)?.s===s){
      const progress=s?W-b.x:b.x;
      // Stagger the passing lanes and keep a sweeper behind the play.
      const rise=i===1?clamp(progress*.57,176,645):i===4?clamp(progress+198,455,1014):clamp(progress+(i===2?117:152),347,974);
      x=s?W-rise:rise;
      y=i===1?M+(b.y-M)*.31:i===4?M+(b.y>M?-49:49):i===2?137:463;
      if(dist(p,b)<125&&Math.abs(y-b.y)<83)y+=b.y>M?-85:85;
    } else if(this.chasers[s]===p||this.cover===p){
      const carrier=b.owner;
      const sweeping=!!carrier&&this.cover===p;
      const lead=sweeping ? .31 : .11;
      x=(carrier||b).x+(carrier?.vx||0)*lead;y=(carrier||b).y+(carrier?.vy||0)*lead;
      if(sweeping){
        x=s?min(W-END-12,max(x,carrier.x+48)):max(END+12,min(x,carrier.x-48));
        y=carrier.y<M?clamp(y,65,194):clamp(y,406,535);speed*=1.11;
      }
      if(carrier&&carrier.i&&carrier.protect<=.06&&b.age>.3&&dist(p,carrier)<[53,63,73][strength]){
        if(p.cd<=0&&Math.random()<h*[4.5,9,13][strength])this.tackle(p,carrier);
      }
    } else {
      const advance=clamp(s?W-b.x:b.x,0,W);
      const depth=i===1?clamp(advance*.56,142,402):i===4?clamp(advance*.84+105,358,722):clamp(advance*.64+28,186,534);
      x=s?W-depth:depth;
      y=i===1?M+(b.y-M)*.48:i===4?M-(b.y-M)*.32:(i===2?171:429)+(b.y-M)*.34;
    }
    if(!s&&this.strategy){
      if(this.strategy===1&&b.owner?.s===1){speed*=1.14;x+=(b.x-x)*.32;y+=(b.y-y)*.32}
      if(this.strategy===2&&this.chasers[0]!==p){x-=116;y=M+(y-M)*.76}
      if(this.strategy===3&&this.chasers[0]!==p)x+=i===1?52:116
    }
    const tx=clamp(x,L+24,R-24)-p.x,ty=clamp(y,T+22,B-22)-p.y,d=max(14,Math.hypot(tx,ty));
    this.move(p,tx/d,ty/d,speed,h);
  }
  move(p,x,y,speed,h){
    speed*=(p.hurt?.54:1)*(1+.05*p.quality)*(p.mod===2?1.08:1);
    if(p.stun>0){p.vx*=1-h*8;p.vy*=1-h*8}
    else if(p.lunge>0){p.vx=p.dx*432;p.vy=p.dy*432}
    else {
      const damp=min(1,h*(p===this.active?21:13));
      p.vx=pulse(p.vx,x*speed,damp);p.vy=pulse(p.vy,y*speed,damp);
      if(p.lock<=0){
        let a;
        if(Math.hypot(x,y)>.23)a=Math.atan2(y,x);
        else if(this.b.owner===p)a=Math.atan2(M-p.y,(p.s?L:R)-p.x);
        else a=Math.atan2(this.b.y-p.y,this.b.x-p.x);
        p.dx=Math.cos(a);p.dy=Math.sin(a);
      }
    }
    p.x+=p.vx*h;p.y+=p.vy*h;p.phase+=Math.hypot(p.vx,p.vy)*h/11;
  }
  contacts(){
    const a=this.players,b=this.b;
    for(let i=0;i<a.length;i++){
      const p=a[i];
      for(let j=i+1;j<a.length;j++){
        const q=a[j];if(q.off||p.off)continue;const r=dist(p,q);
        if(r>48)continue;
        if(p.s!==q.s&&p.i&&q.i&&(p===b.owner||q===b.owner)){
          const attacker=p===b.owner?q:p,holder=p===b.owner?p:q;
          if(attacker.lunge>0&&holder.protect<=0){
            if(this.onFoul?.(attacker,holder))return;
            holder.stun=.38;holder.vx=attacker.dx*370;holder.vy=attacker.dy*370;
            attacker.lunge=0;this.gain(attacker,'tackle');
            this.shake=.13;this.burst(holder.x,holder.y,'#ffb355',12);
          }
        }
        const desired=p.i&&q.i?39:45;
        if(r>=desired)continue;
        const x=r?(q.x-p.x)/r:1,y=r?(q.y-p.y)/r:0;
        const delta=(desired-r)*(p.i&&q.i ? .5 : 1);
        if(p.i){p.x-=delta*x;p.y-=delta*y}
        if(q.i){q.x+=delta*x;q.y+=delta*y}
      }
    }
    for(const p of a)if(p.i){
      p.x=clamp(p.x,L+20,R-20);p.y=clamp(p.y,T+21,B-21);
    }
  }
  free(h){
    const b=this.b;
    b.x+=b.vx*h;b.y+=b.vy*h;
    const shot=b.type==='shot',pass=b.type==='pass';
    if(b.x<=L||b.x>=R){
      if(b.y>217&&b.y<383&&shot){
        b.x=b.last.s?L-17:R+17;
        this.score(b.last,b.long?'long':'goal');return;
      }
    }
    let bounce=false;
    if((b.x<L+9||b.x>R-9)&&!(shot&&b.y>217&&b.y<383)){
      b.x=clamp(b.x,L+9,R-9);b.vx*=-.66;bounce=true;
    }
    if(b.y<T+9||b.y>B-9){b.y=clamp(b.y,T+9,B-9);b.vy*=-.72;bounce=true}
    if(bounce){
      this.burst(b.x,b.y,'#ffdc7e',7);this.sound('post');b.type='loose';b.recipient=null;
    }
    if((pass&&b.age>1.62)||(shot&&b.age>1.5)){b.type='loose';b.recipient=null}
    if(b.type==='loose'){b.vx*=1-h*1.72;b.vy*=1-h*1.72}
    for(const p of this.players){
      if(p.off||p.stun>0||p===b.last&&b.age<.22)continue;
      if(b.type==='shot'&&p.s===b.last.s)continue;
      if(b.type==='pass'&&p.s===b.last.s&&p!==b.recipient)continue;
      // A lofted long kick can clear outfield players near the top of its arc.
      const radius=!p.i?31:b.type==='shot'?(this.lift()>15?9:15):p===b.recipient?35:p===this.active?33:26;
      if(dist(b,p)>radius)continue;
      this.gain(p,b.type==='shot'?'save':'catch');break;
    }
    if(b.type==='pass'&&b.recipient&&(b.recipient.x-b.x)*b.vx+(b.recipient.y-b.y)*b.vy<-26500){b.type='loose';b.recipient=null}
  }
  tick(h,input,fire,pass){
    const official=this.official,tx=clamp(this.b.x*.62+228,190,1010),ty=clamp(this.b.y*.54+88,105,467);
    official.vx=clamp((tx-official.x)*2,-155,155);official.vy=clamp((ty-official.y)*2,-135,135);
    official.x+=official.vx*h;official.y+=official.vy*h;official.phase+=h*13;official.angle=Math.atan2(this.b.y-official.y,this.b.x-official.x);
    this.t+=h;this.shake=max(0,this.shake-h);const b=this.b;b.age+=h;
    if(b.owner)this.tally(b.owner,'possession',h);
    let x=input.x||0,y=input.y||0,len=max(1,Math.hypot(x,y));x/=len;y/=len;
    this.moving=!!(x||y);
    if(pass&&b.owner!==this.active){
      const target=b.owner||b;this.active=this.nearest(0,target,this.active);
      this.sound('switch');
    }
    const a=this.active;
    if(a.stun<=0&&a.lock<=0){
      if(fire){
        if(b.owner===a)this.shoot(a,y);
        else {
          const q=b.owner?.s===1?b.owner:b;
          this.tackle(a,dist(a,q)<130||!this.moving?q:{x:a.x+x*100,y:a.y+y*100});
        }
      } else if(pass&&b.owner===a)this.pass(a,this.choosePass(a,x,y));
    }
    const target=b.owner||b;
    this.chasers=[this.nearest(0,target),this.nearest(1,target)];
    this.cover=null;
    if(b.owner?.i&&Math.abs(target.y-M)>64&&!ownHalf(target)){
      const defense=1-target.s;
      this.cover=this.nearest(defense,{x:defense?W-END:END,y:target.y},this.chasers[defense]);
    }
    for(const p of this.players){
      p.startX=p.x;p.startY=p.y;if(p.off)continue;
      this.tally(p,'seconds',h);
      p.kick=max(0,p.kick-h);
      if(!p.i){this.runKeeper(p,h);continue}
      for(const f of ['stun','lock','lunge','cd','protect'])p[f]=max(0,p[f]-h);
      const dash=p===a&&input.dash&&this.moving&&p.stun<=0&&!p.tired;
      if(dash&&!p.boost)this.sound('dash');p.boost=dash;
      if(p===a)this.move(p,x,y,dash?307:211,h);
      else this.cpu(p,h);
      p.energy=clamp(p.energy+h*(p.boost?-.62:.29),0,1);
      if(!p.energy)p.tired=true;else if(p.energy>.22)p.tired=false;
      const angle=Math.atan2(p.dy,p.dx);
      p.angle+=Math.atan2(Math.sin(angle-p.angle),Math.cos(angle-p.angle))*min(1,h*24);
      if(p.boost&&Math.random()<h*32)this.burst(p.x-p.dx*19,p.y-p.dy*19,'#9bfcff',1);
    }
    this.contacts();
    for(const p of this.players){
      this.tally(p,'distance',Math.hypot(p.x-p.startX,p.y-p.startY)*metersPerUnit);
    }
    if(b.owner)this.anchor();else this.free(h);
    // The carrier must enter either marked pad. A pass or a loose ball by itself never scores.
    if(b.owner?.i&&inEndZone(b.owner))this.score(b.owner,'td');
    for(const e of this.particles){e.x+=e.vx*h;e.y+=e.vy*h;e.t-=h}
    this.particles=this.particles.filter(e=>e.t>0);
    if(!b.owner)this.trail.unshift({x:b.x,y:b.y-this.lift(),t:this.t});
    while(this.trail.length&&this.t-this.trail[this.trail.length-1].t>.118)this.trail.pop();
  }
  step(dt,input={}){
    if(this.done||!Number.isFinite(dt)||dt<=0)return;
    let fire=input.shoot&&!this.keys.shoot,pass=input.pass&&!this.keys.pass;
    this.keys={shoot:input.shoot,pass:input.pass};
    dt=min(dt,.08);
    const n=Math.ceil(dt*100);
    for(let i=0;i<n&&!this.done;i++){
      this.tick(dt/n,input,fire,pass);fire=pass=false;
    }
  }
  prepare(){
    const canvas=this.canvas;
    const dpr=clamp(window.devicePixelRatio||1,1,2.5);
    const cw=canvas.clientWidth||W,ch=canvas.clientHeight||cw/2;
    const width=Math.round(cw*dpr),height=Math.round(ch*dpr);
    this.uiScale=clamp(760/cw,1,1.48);
    if(this.floor&&canvas.width===width&&canvas.height===height)return;
    const scale=this.scale=Math.min(width/W,height/H);
    canvas.width=width;canvas.height=height;
    const floor=this.floor=document.createElement('canvas');
    floor.width=width;floor.height=height;
    const bg=floor.getContext('2d');
    bg.fillStyle='#061322';bg.fillRect(0,0,width,height);
    this.ox=(width-W*scale)/2;this.oy=(height-H*scale)/2;
    bg.setTransform(scale,0,0,scale,this.ox,this.oy);
    paintArena(bg,this.teams);
  }
  sprite(p){
    const id=p.s+(p.i?'field':'keeper');
    if(this.sprites[id])return this.sprites[id];
    const sprite=this.sprites[id]=document.createElement('canvas');
    sprite.width=sprite.height=240;
    const c=sprite.getContext('2d');c.translate(120,120);c.scale(4,4);
    const col=this.teams[p.s].color,ink='#060d1b',shine='#fff',steel='#7799b7';
    const rgb=parseInt(col.slice(1),16);
    const shade=(scale)=>'rgb('+[rgb>>16,rgb>>8&255,rgb&255].map(n=>Math.round(n*scale)).join(',')+')';
    const grad=(x,y,x2,y2,...colors)=>{
      const g=c.createLinearGradient(x,y,x2,y2);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    };
    const poly=(a,fill,line=ink,w=1.6)=>{
      c.beginPath();for(let j=0;j<a.length;j+=2)c[j?'lineTo':'moveTo'](a[j],a[j+1]);
      c.closePath();c.fillStyle=fill;c.fill();
      if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
    };
    c.lineJoin='round';
    // Ribbed pressure suit and bilateral, faceted shoulder armour.
    poly([-15,-8,-10,-14,8,-13,15,-9,15,9,8,13,-10,14,-15,8],shade(.42),ink,2.8);
    for(const h of [-1,1]){
      c.save();c.scale(1,h);
      poly([-12,9,-2,7,9,9,12,14,9,21,0,24,-9,20,-13,15],grad(-8,9,3,22,shine,col,col,shade(.44)),ink,2.4);
      poly([-10,12,0,9,7,11,8,14,-5,13,-11,15],'#ffffff9a',null);
      poly([-3,20,7,18,8,21,1,23],p.i?shine:'#ffec7f',null);
      poly([-8,8,0,7,3,12,-7,14],ink,null);
      poly([-15,1,-14,10,-10,12,-9,4],col,ink,1.3);
      if(!p.i)poly([8,12,16,10,21,16,19,23,12,24,7,19],grad(10,11,17,23,shine,col,steel),ink,1.8);
      c.restore();
    }
    // Raised central shell, tinted visor and cooling ridges.
    poly([-15,-7,-9,-11,3,-12,9,-7,9,7,3,12,-9,11,-15,7],grad(-6,-11,-6,11,shade(.55),col,col,shade(.51)));
    poly([-10,-8,-3,-9,-4,9,-10,8],shade(.6),null);
    poly([-4,-10,2,-13,10,-12,17,-7,19,0,17,7,10,12,2,13,-4,10,-6,0],grad(0,-12,0,12,shine,col,col,shade(.6)),ink,1.7);
    poly([7,-11,15,-8,20,-4,20,4,15,8,7,11,11,6,12,0,11,-6],ink,ink,1.2);
    poly([14,-7,18,-4,18,4,14,7,16,2,16,-2],p.s?'#ffede8':'#c3fcff',null);
    poly([-3,-7,3,-11,10,-10,7,-7,1,-6],'#ffffffb5',null);
    poly([0,-2,11,-2,12,2,0,2],p.i?'#ecf8ff':'#ffe479',null);
    return sprite;
  }
  drawPlayer(c,p){
    const team=this.teams[p.s],col=team.color,active=p===this.active;
    const speed=min(1,Math.hypot(p.vx,p.vy)/156),stride=Math.sin(p.phase)*speed;
    const kit=this.sprite(p),owner=this.b.owner===p;
    const ring=(r,color,w=2,start=0,end=TAU)=>{
      c.beginPath();c.arc(0,0,r,start,end);c.lineWidth=w;c.strokeStyle=color;c.stroke();
    };
    c.save();c.translate(p.x,p.y);
    c.fillStyle='#010917a6';c.beginPath();c.ellipse(2,7,24,19,0,0,TAU);c.fill();
    if(p.boost||p.lunge>0){
      c.save();c.rotate(p.angle);
      const exhaust=c.createLinearGradient(-58,0,-10,0);
      exhaust.addColorStop(0,'#89e9ff00');exhaust.addColorStop(1,'#acffffdc');c.fillStyle=exhaust;
      for (const y of [-12,0,12]){
        c.beginPath();c.moveTo(-14,y-4);c.lineTo(y?-48:-61,y);c.lineTo(-14,y+4);c.fill();
      }
      c.restore();
    }
    if(owner&&p.protect>.05){
      c.globalAlpha=clamp(p.protect*1.6,0,.8);
      ring(26,col,2);c.globalAlpha=1;
    }
    if(active){
      ring(30,'#061a28',5);ring(30,'#c7ff30',3.3);
      for(const s of [-1,1])ring(34,'#deff7e',1.8,this.t*2+s*PI/2-.49,this.t*2+s*PI/2+.49);
    }else if(this.b.recipient===p&&p.s===0)ring(27,'#f3ffff',2.2);
    const size=1+(this.uiScale-1)*.32;
    c.save();c.scale(size,size);c.rotate(p.angle+(p.stun>0?Math.sin(p.stun*29)*.48:0));
    if(p.stun>0)c.globalAlpha=.68;
    if(!p.i)c.scale(1.09,1.09);
    for(const h of [1,-1]){
      c.save();c.scale(1,h);
      // Stagger the boots, then extend the striking leg through a kick.
      const strike=h===1&&p.kick>0?Math.sin(min(1,p.kick/.166)*PI*.6):0;
      const touch=owner&&!p.boost?Math.max(0,Math.cos(p.phase*.72)*h)*speed:0;
      const boot=-13+h*stride*13+touch*18+strike*42;
      c.fillStyle='#061322';c.fillRect(min(boot,0),3,Math.abs(boot),8);
      c.fillStyle='#2e475b';c.fillRect(min(boot,0),5,Math.abs(boot),3.7);
      c.translate(boot,7);
      c.fillStyle='#030d19';c.fillRect(-8,-5,18,10);
      c.fillStyle='#36556e';c.fillRect(-6,-3.6,12,7.2);
      c.fillStyle=col;c.fillRect(-6,-3,4,6);
      c.fillStyle='#edfaff';c.fillRect(4,-3.2,3.8,6.4);c.restore();
      if(p.i){
        c.save();c.scale(1,h);
        if(owner&&p.boost&&h===1)c.translate(17,17);
        else c.translate(10-h*stride*6,16);
        c.fillStyle='#061122';c.beginPath();c.arc(0,0,7,0,TAU);c.fill();
        c.fillStyle='#87a9bd';c.fillRect(-3,-4,7,8);c.fillStyle=col;c.fillRect(-4,-5,5,10);
        c.restore();
      }
    }
    c.drawImage(kit,-30,-30,60,60);c.restore();
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    const number=team.players[p.i].number;
    c.font='900 '+Math.round(14*size)+'px Arial, sans-serif';c.lineWidth=3.6;c.strokeStyle='#071327';
    const offset=-6*Math.cos(p.angle),dy=-6*Math.sin(p.angle)+1;
    c.strokeText(number,offset,dy);c.fillStyle='#ffffff';c.fillText(number,offset,dy);
    if(p.stun>0){
      c.fillStyle='#ffdc7e';for(let j=0;j<3;j++){
        const a=this.t*10+TAU*j/3;c.beginPath();c.arc(Math.cos(a)*15,-27+Math.sin(a)*4,2.8,0,TAU);c.fill();
      }
    }
    c.restore();
  }
  label(c,p){
    const self=p===this.active,player=this.teams[p.s].players[p.i];
    const text=player.name.trim().split(/\s+/).slice(-1)[0].toUpperCase();
    c.save();c.font='900 15px Arial, sans-serif';c.textBaseline='middle';c.textAlign='center';
    const w=c.measureText(text).width/2+9;
    const n=this.uiScale;
    const sign=p.y<98?1:-1;
    const extra=this.b.owner===p&&(this.b.y-p.y)*sign>16?13:0;
    const x=clamp(p.x,12+w*n,W-12-w*n),y=p.y+sign*((self?52:45)+18*(n-1)+extra);
    c.translate(x,y);c.scale(n,n);
    c.fillStyle=self?'#ceff34':'#091a2b';c.strokeStyle=self?'#071723':this.teams[p.s].color;
    c.lineWidth=1.8;c.beginPath();c.moveTo(-w+4,-11);c.lineTo(w,-11);c.lineTo(w-4,11);c.lineTo(-w,11);c.closePath();c.fill();c.stroke();
    c.fillStyle=self?'#06151b':'white';c.fillText(text,0,1);
    if(self){
      c.fillStyle='#ceff34';c.beginPath();c.moveTo(-5,-sign*12);c.lineTo(5,-sign*12);c.lineTo(0,-sign*18);c.fill();
    } c.restore();
  }
  lift(){
    const b=this.b;
    return b.type==='shot'&&b.long?Math.sin(PI*min(1,b.age/b.flight))*18:0;
  }
  drawBall(c){
    const b=this.b;
    const tucked=b.owner?.boost,lift=this.lift();
    c.save();
    c.beginPath();c.ellipse(b.x,b.y+6,10,6,0,0,TAU);c.fillStyle='#0614259d';c.fill();
    if(this.trail.length){
      c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(b.x,b.y-lift);for(const q of this.trail)c.lineTo(q.x,q.y);
      c.lineWidth=lift?20:15;c.strokeStyle=lift?'#ffbf4761':'#d2ff3c47';c.stroke();
      c.lineWidth=5;c.strokeStyle=lift?'#ffe786ee':'#fdff9ea6';c.stroke();
    }
    c.translate(b.x,b.y-lift);
    const ball=(radius,fill,line,w=1)=>{
      c.beginPath();c.arc(0,0,radius,0,TAU);c.fillStyle=fill;c.fill();
      if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
    };
    const g=c.createRadialGradient(0,0,6,0,0,34);
    g.addColorStop(0,'#ccff389d');g.addColorStop(1,'#daff2d00');ball(34,g);
    const enlarge=1+(this.uiScale-1)*.6+lift/75;c.scale(enlarge,enlarge);
    if(tucked){
      c.rotate(b.owner.angle-.38);
      const leather=c.createLinearGradient(0,-10,0,10);
      leather.addColorStop(0,'#fff2bb');leather.addColorStop(.37,'#ffb32f');leather.addColorStop(1,'#ba4410');
      c.beginPath();c.moveTo(-15,0);c.bezierCurveTo(-8,-13.5,8,-13.5,15,0);c.bezierCurveTo(8,13.5,-8,13.5,-15,0);
      c.fillStyle=leather;c.fill();c.lineWidth=4;c.strokeStyle='#061425';c.stroke();
      c.lineWidth=1.75;c.strokeStyle='#e3ff52';c.stroke();
      c.fillStyle='#52200c';c.fillRect(-7,-2,14,4);
      c.fillStyle='#fff';for(let j=-4.5;j<5;j+=3)c.fillRect(j-1,-3,2,6);
      for(const x of [-9,9])c.fillRect(x-1,-6,2,12);
    }else{
      c.rotate(b.owner?b.owner.phase*.5:this.t*16);
      const skin=c.createRadialGradient(-4,-4,.8,0,0,11);
      skin.addColorStop(0,'#fff');skin.addColorStop(.52,'#f7ffec');skin.addColorStop(.92,'#c9ee62');
      ball(11,'#e1ff66','#101d0f',2.5);ball(9.7,skin);
      c.fillStyle='#112237';
      c.beginPath();for(let j=0;j<5;j++)c.lineTo(4.5*Math.cos(j*TAU/5),4.5*Math.sin(j*TAU/5));
      c.closePath();c.fill();
      for(let j=0;j<5;j++){
        c.fillRect(4,-.52,4,1.04);c.beginPath();c.moveTo(7,0);c.lineTo(9,-3);c.lineTo(10,0);c.lineTo(9,3);c.fill();c.rotate(TAU/5);
      }
    }
    c.restore();
  }
  draw(){
    this.prepare();
    const c=this.ctx,scale=this.scale;
    c.setTransform(1,0,0,1,0,0);
    c.drawImage(this.floor,0,0);
    const v=this.shake*12;
    c.setTransform(scale,0,0,scale,this.ox+rand(-v,v),this.oy+rand(-v,v));
    if(this.done){
      const x=this.b.x>600?R:L,y=this.scored==='td'?this.b.y:M;
      const fire=c.createRadialGradient(x,y,1,x,y,174);
      fire.addColorStop(0,'#e1ff8aee');fire.addColorStop(.4,'#c7fd55a0');fire.addColorStop(1,'#caff4100');
      c.fillStyle=fire;c.fillRect(x-180,y-180,360,360);
    }
    for(const [x,y,t,col] of [[this.official.x,this.official.y,'R','#ffe64a'],[400,40,'CT',this.teams[0].color],[800,40,'CT',this.teams[1].color]]){
      c.save();c.fillStyle=col;c.beginPath();c.arc(x,y,15,0,TAU);c.fill();c.fillStyle='#06132b';c.textAlign='center';c.font='bold 14px sans-serif';c.fillText(t,x,y+5);c.restore()
    }
    for(const p of this.players)if(!p.off&&p!==this.active)this.drawPlayer(c,p);
    this.drawPlayer(c,this.active);
    for(const e of this.particles){
      c.globalAlpha=clamp(e.t/e.life,0,1);c.strokeStyle=e.c;c.lineWidth=2;
      c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+e.vx*.052,e.y+e.vy*.052);c.stroke();
    }
    c.globalAlpha=1;
    if(this.b.owner?.s===1&&dist(this.b.owner,this.active)>80)this.label(c,this.b.owner);
    this.label(c,this.active);
    this.drawBall(c);
  }
}
function paintArena(ctx, teams) {
  // Static court, in world coordinates. Paint once for the current resolution.
  const c = ctx;
  const band = (x, y, w, h, style) => { c.fillStyle = style; c.fillRect(x,y,w,h); };
  function path(points, style, width, fill) {
    c.beginPath();
    for (let i=0; i<points.length; i+=2) c[i?'lineTo':'moveTo'](points[i],points[i+1]);
    if (fill) { c.closePath(); c.fillStyle=fill; c.fill(); }
    if (style) { c.lineWidth=width; c.strokeStyle=style; c.stroke(); }
  }
  const line = (x,y,x2,y2,style,w=1) => path([x,y,x2,y2],style,w);
  const grad = (g,colors) => {
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  };
  const vertical = (y,h,...colors) => grad(c.createLinearGradient(0,y,0,y+h),colors);
  const horizontal = (x,w,...colors) => grad(c.createLinearGradient(x,0,x+w,0),colors);
  const tint = (hex,alpha) => {
    const n=parseInt(hex.slice(1),16);
    return 'rgba('+[n>>16,n>>8&255,n&255,alpha].join(',')+')';
  };
  function glow(x,y,w,h,color) {
    c.save(); c.translate(x,y); c.scale(w,h);
    band(-1,-1,2,2,grad(c.createRadialGradient(0,0,0,0,0,1),[color,'rgba(0,0,0,0)']));
    c.restore();
  }
  function arc(x,y,r,style,width=1,fill=null,a=0,b=2*Math.PI) {
    c.beginPath(); c.arc(x,y,r,a,b);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (style) { c.strokeStyle=style; c.lineWidth=width; c.stroke(); }
  }
  function sides(fn) {
    c.save(); fn(0); c.translate(1200,0); c.scale(-1,1); fn(1); c.restore();
  }
  function ends(fn) {
    c.save(); fn(); c.translate(0,600); c.scale(1,-1); fn(); c.restore();
  }
  let seed=2743;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ice='#d0f7ff', paint='rgba(195,237,255,.77)', paintDim='rgba(158,225,249,.42)';
  const cyan='#6fe3ff', ink='#030a13';
  c.save();
  c.lineCap='butt'; c.lineJoin='round'; c.setLineDash([]);
  band(0,0,1200,600,ink);
  c.save(); c.beginPath(); c.rect(58,36,1084,528); c.clip();
  band(58,36,1084,528,vertical(36,528,'#0c1827','#133048','#17354b','#132e42','#0a1a2c'));
  glow(600,294,660,492,'rgba(84,150,185,.36)');
  glow(600,300,440,360,'rgba(105,185,215,.12)');
  // Bevels between large metal-composite tiles.
  for (let i=-3;i<=3;i++) for (let j=-2;j<=2;j++) {
    const x=600+i*156-78,y=300+j*108-54;
    const pts=[x+7,y,x+149,y,x+156,y+7,x+156,y+101,x+149,y+108,x+7,y+108,x,y+101,x,y+7];
    c.save(); c.translate(.6,1);
    path(pts,'rgba(179,239,255,.065)',1);
    c.restore();
    path(pts,'rgba(3,10,26,.17)',1,rand()<.5?'rgba(147,204,238,.024)':'rgba(2,10,19,.025)');
    for (const u of [7,149]) for (const v of [7,101]) arc(x+u,y+v,1.3,null,0,'rgba(2,12,25,.22)');
  }
  // Fine brushed surface and shallow cleat marks from previous rallies.
  c.save();
  for(let i=0;i<3200;i++){
    const x=58+rand()*1080, y=36+rand()*528, len=5+rand()*110;
    band(x,y,len,.45,rand()<.5?'rgba(207,239,255,.04)':'rgba(0,8,24,.055)');
  }
  c.strokeStyle='rgba(184,229,255,.062)'; c.lineWidth=.6;
  for(let i=0;i<320;i++) {
    const x=58+rand()*1080,y=36+rand()*528,l=rand()*65+3,a=rand()*6.28;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a)); c.stroke();
  }
  c.restore();
  ends(()=>{
    band(58,36,1084,45,vertical(36,45,'rgba(0,3,14,.82)','rgba(0,4,15,.20)','rgba(0,5,20,0)'));
    for (let x=168;x<1150;x+=216) {
      glow(x,43,122,82,'rgba(56,191,255,.32)');
      glow(x,39,73,25,'rgba(102,223,255,.37)');
    }
    line(59,50,1141,50,paintDim,1);
  });
  // Ten-yard strips and hash marks. The subdued markings leave a clear ball lane.
  const strip=(W-2*END)/10;
  for(let n=0;n<10;n++){
    const x=END+n*strip;
    if(n%2===0)band(x,T,strip,H-2*T,'rgba(84,186,225,.048)');
    if(n&&n!==5)line(x,50,x,H-50,'rgba(183,225,249,.16)',1.55);
  }
  for(let n=1;n<100;n++){
    const x=END+n*strip/10,major=n%10===0,mid=n%5===0;
    ends(()=>{
      if(n!==50){
        line(x,50,x,major?67:mid?61:56,major?paint:paintDim,major?2.75:1.55);
        line(x,186,x,major?203:mid?198:194,major?paintDim:'rgba(177,223,246,.23)',major?2.2:1.5);
      }
    });
    if(major&&n!==50){
      for (const edge of [-1,1]){
        c.save();c.translate(x,M+edge*213);c.rotate(edge===1?0:PI);
        c.scale(.83,1);c.textAlign='center';c.textBaseline='middle';
        c.font='900 22px Arial, sans-serif';c.fillStyle='rgba(179,224,242,.38)';
        const label=String(min(n,100-n));
        c.fillText(label[0],-10,0);c.fillText(label[1],10,0);
        const sign=n<50?edge:-edge;
        path([-sign*19,-4,-sign*25,0,-sign*19,4],null,0,'rgba(184,229,248,.36)');
        c.restore();
      }
    }
  }
  // Crease, breakaway arc and penalty spot.
  sides(i=>{
    const col=teams[i].color;
    band(58,36,46,528,horizontal(58,46,'rgba(0,5,19,.7)','rgba(0,5,19,0)'));
    glow(56,300,242,265,tint(col,.38));
    glow(60,300,101,156,tint(col,.64));
    c.save();c.beginPath();c.rect(END,T,W-END*2,H-T*2);
    c.rect(L,EDGE,END-L,H-2*EDGE);c.clip();
    arc(58,300,159,paint,2.5,tint(col,.085),-Math.PI/2,Math.PI/2);
    arc(58,300,154,paintDim,1,null,-Math.PI/2,Math.PI/2);
    arc(58,300,111,tint(col,.85),2,tint(col,.14),-Math.PI/2,Math.PI/2);
    c.setLineDash([12,10]);
    arc(58,300,217,paintDim,2.5,null,-Math.PI/2,Math.PI/2);
    c.setLineDash([]);
    line(60,210,60,390,paint,2);
    line(168,289,168,311,paint,3);
    line(217,293,217,307,paint,3);
    arc(249,300,3.8,null,0,paint);
    for(const a of [-.79,.79]){
      line(58+155*Math.cos(a),300+155*Math.sin(a),58+163*Math.cos(a),300+163*Math.sin(a),paint,2);
    }
    c.restore();
    // Both goal-line pads glow in the defending team's colour.
    ends(()=>{
      c.save();c.beginPath();c.rect(L,T,END-L,EDGE-T);c.clip();
      band(L,T,END-L,EDGE-T,'#071522');
      band(L,T,END-L,EDGE-T,horizontal(L,END-L,tint(col,.74),tint(col,.30),tint(col,.56)));
      for(let y=T-80;y<EDGE;y+=15)line(L,y,END,y+78,tint(col,.20),7);
      band(L,T,END-L,EDGE-T,vertical(T,EDGE-T,'#09162a82','#0a14290e','#040b1e69'));
      line(L+10,T+9,L+10,EDGE-10,tint(col,.92),2);
      line(L+14,T+9,L+14,EDGE-10,tint(col,.43),1);
      for(const y of [59,182])path([105,y-6,99,y,105,y+6],ice,3.2);
      c.restore();
      path([END,T,END,EDGE,L,EDGE],tint(col,.84),6);
      path([END,T,END,EDGE,L,EDGE],ice,2.5);
      line(END+5,T+6,END+5,EDGE-8,tint(col,.8),1.5);
      for(const y of [T+7,EDGE]){
        glow(END,y,45,43,tint(col,.72));
        arc(END,y,5,ink,1.8,col);
        arc(END,y,2.8,null,0,'white');
      }
    });
  });
  for (const side of [0,1]) for(const y of [(T+EDGE)/2,H-(T+EDGE)/2]){
    c.save();c.translate(side?W-99:99,y);c.rotate(side?PI/2:-PI/2);
    c.font='900 30px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#06132297';
    c.strokeText('META',0,1);c.fillStyle='#edfbffe8';c.fillText('META',0,1);c.restore();
  }
  // Center-line and a recessed, split-ring medallion.
  ends(()=>{
    line(600,36,600,213,paint,2.5);
    line(595,49,595,147,paintDim,1); line(605,49,605,147,paintDim,1);
    line(590,66,610,66,paintDim,2);
  });
  arc(600,300,88,paint,2.4,'rgba(1,18,36,.18)');
  arc(600,300,83,paintDim,1);
  arc(600,300,67,'rgba(159,231,255,.18)',1,'rgba(2,13,28,.12)');
  for (let i=0;i<4;i++){
    const a=i*Math.PI/2;
    arc(600,300,92,paintDim,1.3,null,a+.20,a+1.37);
    arc(600,300,76,paintDim,3.2,null,a+.56,a+1.01);
  }
  for (let i=0;i<60;i++) {
    const a=i*Math.PI/30,x=Math.cos(a),y=Math.sin(a),r=i%5?81:84;
    line(600+78*x,300+78*y,600+r*x,300+r*y,paintDim,i%5?1:2.5);
  }
  path([602,252,635,252,604,288,639,288,568,351,593,308,560,308],null,0,'rgba(164,222,242,.23)');
  path([583,263,594,263,563,301,554,301],null,0,'rgba(164,222,242,.18)');
  c.restore();

  // Armoured rails and recessed strip lights.
  function railPanel(x,w,lit) {
    const face=[x+1,3,x+w-2,3,x+w-2,21,x+w-10,29,x+9,29,x+1,21];
    path(face,'#020916',1,vertical(3,26,'#1c3447','#456079','#182b42','#23374b'));
    line(x+3,4,x+w-4,4,'#567381',1);
    line(x+8,26,x+w-9,26,'#49647d',1);
    line(x+8,28,x+w-9,28,'#0a1b29',1);
    for(const u of [x+8,x+w-9]){
      arc(u,10,2.7,'#4e6679',.7,ink);
      arc(u,10,1,null,0,'#556e81');
    }
    if(lit){
      band(x+15,9,w-30,14,ink);
      band(x+16,10,w-32,3,'#11445e');
      band(x+16,14,w-32,6,'#138ab9');
      band(x+16,15,w-32,3,ice);
      for(let u=x+25;u<x+w-16;u+=10) band(u,10,1,11,'#061b2b');
      glow(x+w/2,18,w*.69,21,'rgba(64,202,255,.38)');
    } else {
      band(x+15,9,w-30,13,'#0b1723');
      for(let u=x+17;u<x+w-20;u+=6) {
        line(u,20,u+4,11,'#263f52',3); line(u+1,20,u+5,11,'#456074',1);
      }
    }
  }
  ends(()=>{
    band(58,0,1084,36,vertical(0,36,'#102133','#304453','#060f1b',ink));
    for(let i=0;i<=10;i++) railPanel(60+i*108-54,108,i%2===1);
    band(58,30,1084,6,vertical(30,6,'#405e72','#081a29','#55c3ea'));
    for(let x=168;x<1150;x+=216) {
      band(x-41,33,82,3,cyan); band(x-39,34,78,1.5,'white');
      glow(x,33,73,20,'rgba(30,203,255,.49)');
    }
  });
  sides(i=>{
    const col=teams[i].color;
    ends(()=>{
      band(0,0,58,212,horizontal(0,58,'#04101b','#1d3243','#091527','#02070e'));
      c.save(); c.translate(20,210); c.rotate(-Math.PI/2);
      railPanel(2,83,true); railPanel(85,77,false); c.restore();
      band(51,35,7,176,horizontal(51,7,'#49677b','#0d1728',cyan));
      band(5,42,6,154,'#12253a');
      for(let j=48;j<200;j+=9) band(6,j,4,4,j%27?'#3e5b70':tint(col,.8));
      path([0,0,61,0,75,14,75,34,59,34,55,38,55,51,13,51,0,37],ink,2,vertical(0,51,'#344e64','#172940','#0c1620'));
      path([1,1,53,1,65,13,65,22,44,22,44,39,15,39,1,26], '#4a6074',1,'#0c1724');
      for (let j=0;j<3;j++) line(11+9*j,26,18+9*j,11,tint(col,.86),5);
      line(46,27,64,27,ice,2); line(49,27,49,41,ice,2);
    });
    // Goal housing. Net, team glow, and luminous uprights.
    band(0,210,58,180,horizontal(0,58,'#21364c','#0e1520','#0a1624','#071321'));
    band(5,212,51,176,ink);
    band(18,213,40,174,horizontal(18,40,tint(col,.51),tint(col,.14)));
    c.save(); c.beginPath(); c.rect(20,211,38,178); c.clip();
    for (let y=175;y<=430;y+=12) {
      line(20,y,58,y+38,tint(col,.75),1); line(20,y,58,y-38,tint(col,.75),1);
    }
    c.restore();
    band(15,210,6,180,col);
    band(17,212,2,176,ice);
    for(let y=219;y<385;y+=9) band(6,y,5,5,tint(col,.86));
    glow(27,300,53,135,tint(col,.54));
    ends(()=>{
      path([12,199,50,199,63,207,63,213,15,213],ink,2,col);
      line(20,209,59,209,ice,3);
      arc(58,210,6,ink,1.2,col);
      arc(58,210,3,null,0,'white');
      glow(58,210,46,46,tint(col,.65));
    });
  });
  c.restore();
}
window.VoltEngine=VoltEngine;})();
