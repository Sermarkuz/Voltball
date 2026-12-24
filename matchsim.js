/* Voltball: advance one possession at a time, never one frame at a time. */
(() => {
  'use strict';
  const empty=()=>({shots:0,passes:0,completed:0,tackles:0,saves:0,assists:0,goal:0,long:0,td:0,points:0,seconds:0,possession:0,distance:0});
  const quality=rating=>Number.isFinite(rating)?Math.max(-1,Math.min(1,(rating-75)/20)):0;
  // Local Mulberry32 stream. A replay must not affect future unscripted fixtures.
  function seeded(seed){
    let state=seed>>>0;
    return ()=>{
      state=(state+0x6D2B79F5)>>>0;
      let v=Math.imul(state^(state>>>15),1|state);
      v^=v+Math.imul(v^(v>>>7),61|v);
      return ((v^(v>>>14))>>>0)/4294967296;
    };
  }
  const attack=[0,.12,.245,.245,.39],defense=[0,.44,.225,.225,.11];
  const draw=(random,weights,quality,exclude=-1)=>{
    let sum=0;
    for(let i=1;i<=4;i++)if(i!==exclude&&!quality.off?.includes(i))sum+=weights[i]*(1+.17*quality[i]);
    let cursor=random()*sum;
    for(let i=1;i<=4;i++)if(i!==exclude&&!quality.off?.includes(i)){
      cursor-=weights[i]*(1+.17*quality[i]);
      if(cursor<=0)return i;
    }
    return exclude===4?3:4;
  };
  function simulateFixture(teams,seconds=120,rules='hybrid',knockout=false,seed,discipline=true){
    const random=Number.isInteger(seed)?seeded(seed):Math.random;
    const chance=p=>random()<p;
    const duration=Number.isFinite(seconds)&&seconds>0?Math.ceil(seconds):120;
    const points=window.POINTS[rules]||window.POINTS.hybrid;
    const goals=[],score=[0,0],individual=[0,1].map(()=>Array.from({length:5},empty));
    const skill=teams.map(t=>Array.from({length:5},(_,i)=>quality(t.players[i]?.rating)));
    const events=[];
    for(const a of skill)a.off=[];
    const shape=skill.map(q=>q.slice(1).reduce((a,b)=>a+b,0)/4);
    let elapsed=0,side=chance(.5)?0:1,carrier=4;
    function possession(limit,decisive=false){
      const s=side,opp=1-s,rows=individual[s],def=individual[opp];
      const q=skill[s],d=skill[opp],edge=shape[s]-shape[opp];
      // A goalkeeper must distribute before an attack. Each completed pass
      // replaces the assist candidate, and possession changes clear it.
      const attempts=(carrier===0||chance(.50)?1:0)+(chance(.30)?1:0)+(chance(.09)?1:0);
      const span=Math.min(limit,1+Math.floor(random()*3.08+.46*attempts));
      const control=span*(.71+random()*.16);
      elapsed+=span;
      let assist=null;
      for(let j=0;j<attempts;j++){
        const sender=rows[carrier];
        sender.possession+=control/(attempts+1);
        sender.passes++;
        if(!decisive&&chance(.135-.019*q[carrier]+.014*shape[opp])){
          // An interception gives the opponent the rest of the sequence.
          carrier=draw(random,defense,d);
          def[carrier].possession+=control*(attempts-j)/(attempts+1);
          side=opp;return;
        }
        sender.completed++;assist=carrier;
        carrier=draw(random,attack,q,assist);
      }
      const player=carrier,row=rows[player];
      row.possession+=control/(attempts+1);
      const marker=draw(random,defense,d);
      if(discipline&&chance(.055)){
        const foul=def[marker],card=random(),actor=teams[opp].players[marker];
        foul.fouls=(foul.fouls||0)+1;
        let what='Fallo';
        if(card<.5){foul.yellow=(foul.yellow||0)+1;what='Giallo'}
        if((card<.065||foul.yellow>=2)&&d.off.length<2){
          d.off.push(marker);shape[opp]-=.42;foul.red=1;what='Espulsione';actor.exit=elapsed
        }
        events.push({time:elapsed,name:actor.name,what});
        if(chance(.12)){
          const p=teams[s].players[player];p.hurt=1+Math.floor(random()*3);q[player]-=.6;
          events.push({time:elapsed,name:p.name,what:Bench.prognosis(p.hurt)})
        }
        return
      }
      const duel=q[player]-d[marker];
      const touch=decisive||!chance(.30-.023*duel-.017*edge);
      const choice=random();
      const type=choice<(rules==='football' ? .265:rules==='calcio' ? .157:.196)?'td':
        choice<(rules==='calcio' ? .49:.47)?'long':'goal';
      const finish=type==='td' ? .45+.041*duel+.02*edge:
        (type==='long' ? .255:.378)+.039*q[player]-.037*d[0]+.01*edge;
      if(touch&&type!=='td')row.shots++;
      if(touch&&(decisive||chance(finish))){
        row[type]++;
        if(assist!==null)rows[assist].assists++;
        goals.push({team:teams[s].id,player,time:elapsed,type,points:points[type],assist});
        score[s]+=points[type];side=opp;carrier=d.off.includes(4)?draw(random,attack,d):4;
      }else if(!touch||type==='td'){
        def[marker].tackles++;side=opp;carrier=marker;
      }else if(chance(type==='long' ? .68:.84)){
        // The live engine also credits outfield blocks as saves.
        carrier=chance(.72)?0:marker;
        def[carrier].saves++;side=opp;
      }else{
        side=chance(.32)?s:opp;
        carrier=draw(random,side===s?attack:defense,skill[side]);
      }
    }
    while(elapsed<duration)possession(duration-elapsed);
    const tied=()=>score[0]+(knockout?.lead||0)===score[1];
    let pens=null;
    if(knockout&&tied()){
      while(elapsed<duration+20)possession(duration+20-elapsed);
      if(tied())pens=Season.shoot(random)
    }
    individual.forEach((squad,s)=>squad.forEach((r,i)=>{
      r.seconds=teams[s].players[i].exit??elapsed;
      const pace=i===0?1.32+random()*.5:i===1?4.08+random()*.76:4.7+random()*.95;
      const effort=i===0?r.saves*2.7:r.possession*.89+r.tackles*2.6+r.shots*1.6;
      r.distance=Math.round((pace*elapsed+effort)*(1+skill[s][i]*.048)*10)/10;
      r.possession=Math.floor(r.possession*100)/100;
    }));
    return {goals,individual,elapsed,pens,events};
  }

  // A transfer, lineup swap, jersey change or rating update creates a new snapshot.
  // Never look up today's squad when reconstructing an earlier match.
  function lineupIndex(c,id){
    const players=window.Market.lineup(c,id).map(({uid,number,name,rating,role})=>({uid,number,name,rating,role}));
    const index=c.lineupPool.findIndex(t=>t.id===id&&t.players.length===players.length&&
      players.every((p,i)=>{
        const q=t.players[i];
        return p.uid===q.uid&&p.rating===q.rating&&p.number===q.number;
      }));
    return index<0?c.lineupPool.push({id,players})-1:index;
  }
  function identify(teams,goals){
    return goals.map(g=>{
      const player=teams[g.team===teams[0].id?0:1].players[g.player];
      return {...g,playerId:player.uid,playerName:player.name};
    });
  }
  simulateFixture.rivals=function(c,a,b,duration=120,rules='hybrid',ko=false){
    if(c.lineupPoolYear!==c.year||!Array.isArray(c.lineupPool)){
      c.lineupPool=[];
      c.lineupPoolYear=c.year;
    }
    const lineups=[lineupIndex(c,a),lineupIndex(c,b)];
    const teams=lineups.map(index=>structuredClone(c.lineupPool[index]));
    const seed=Math.floor(Math.random()*4294967296);
    const {goals,pens}=simulateFixture(teams,duration,rules,ko,seed);
    return {pens,goals:identify(teams,goals),replay:{seed,duration,ko,rules,lineups,discipline:true}};
  };
  simulateFixture.report=function(c,m){
    const r=m?.replay;
    if(!r||!Array.isArray(r.lineups)||r.lineups.length!==2||!Number.isInteger(r.seed)||
      !Number.isInteger(r.duration)||r.duration<1||r.duration>3600||
      !Object.hasOwn(window.POINTS,r.rules)||!Array.isArray(c.lineupPool))return null;
    const teams=r.lineups.map(index=>structuredClone(c.lineupPool[index]));
    if(teams.some((t,i)=>!t||t.id!==(i===0?m.a:m.b)||!Array.isArray(t.players)||
      t.players.length!==5||t.players.some(p=>!p||typeof p.name!=='string')))return null;
    const {goals,individual,elapsed,events}=simulateFixture(teams,r.duration,r.rules,r.ko,r.seed,!!r.discipline);
    const score=[0,0];
    for(const g of goals){
      const side=g.team===m.a?0:1;
      individual[side][g.player].points+=g.points;
      score[side]+=g.points;
    }
    // With old versions or a mismatched save, use the stored recap instead of invented stats.
    if(m.score&&score.some((v,i)=>v!==m.score[i]))return null;
    if(m.goals&&(goals.length!==m.goals.length||goals.some((g,i)=>{
      const h=m.goals[i];
      return !h||g.team!==h.team||g.time!==h.time||g.player!==h.player||g.type!==h.type;
    })))return null;
    return {...m,score,individual,elapsed,events,rules:r.rules,year:m.year??c.year,simulated:true,
      goals:identify(teams,goals),lineups:teams.map(team=>team.players.map(p=>({...p})))};
  };
  window.simulateFixture=simulateFixture;
})();
