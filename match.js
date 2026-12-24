'use strict';
const Match=(()=>{
  let game=null,frameId=0,t0=0,keys=new Set(),sticks={},latched={},padDir=[0,0];
  const touch=()=>matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0||innerWidth<800;
  const text=(el,v)=>{if(el.textContent!==v)el.textContent=v};
  function renderMatch([a,b],label){
    const club=(t,i)=>'<div class="scoreClub side'+i+'" style="--team:'+t.color+'">'+crest(t.id)+'<strong class="desktopName">'+t.name+'</strong><strong class="mobileName">'+t.code+'</strong><b id="score'+i+'">0</b></div>';
    const pad=(k,ic,name)=>'<button type="button" class="padBtn '+k+'" data-held="'+k+'">'+icon(ic)+'<b>'+name+'</b></button>';
    arena.innerHTML=`<div class="matchTop"><div class="matchLabel">${dot}<span>${label}</span></div>
        <div class="scorebar">${club(a,0)}<div class="counter"><span id="modeClock">Tempo</span><strong id="clock">${fmt(prefs.duration)}</strong></div>${club(b,1)}</div>
        <div class="matchTools">${soundButton()}${tool('pause','Pausa','pause')}</div>
      </div>
      <div class="rinkWrap">
       <div class="rink">
         <canvas id="court" width="1200" height="600" aria-label="Campo di Voltball, attacca verso destra"></canvas>
         <div class="ribbon" id="ribbon"><strong></strong><span></span></div>
       </div>
      </div>
      <div class="matchBottom">
       <div class="energy">${icon('quick')}<span id="runner"></span><div class="meter"><div id="power"></div></div></div>
       <div class="bindings joyKeys"><span><kbd>LS</kbd> Muovi</span><span><kbd>A / ✕</kbd> Tiro / Contrasto</span><span><kbd>X / □</kbd> Passa / Cambia</span><span><kbd>RT / R2</kbd> Scatto</span><span><kbd>☰</kbd> Pausa</span></div>
       <div class="bindings keyKeys"><span><kbd>WASD</kbd> Muovi</span><span><kbd>Spazio</kbd> Tiro / Contrasto</span><span><kbd>X</kbd> Passa / Cambia</span><span><kbd>Maiusc</kbd> Scatto</span><span><kbd>Esc</kbd> Pausa</span></div>
       <div id="possession"></div>
      </div>
      <div class="liveNote" id="liveNote">Ruota lo schermo per ingrandire il campo.</div>
      <div class="controller">
        <div id="stick" aria-label="Joystick"><div></div></div>
        <div class="padButtons">${pad('dash','sprint','Scatto')}${pad('pass','pass','Passa')}${pad('shoot','target','Tira')}</div>
      </div>`;
    arena.classList.toggle('touch',touch());
    $('#stick').addEventListener('pointerdown',stickPress);
    $('#stick').addEventListener('pointermove',stickMove);
    for(const el of arena.querySelectorAll('[data-held]'))el.addEventListener('pointerdown',e=>{
      if(!game||game.paused||game.ended)return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      sticks[e.pointerId]=el.dataset.held;
      latched[el.dataset.held]=true;el.classList.add('pressed')
    });
  }
  function stickPress(e){
    if(!game||game.paused||game.ended)return;
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);sticks[e.pointerId]='stick';stickMove(e)
  }
  function stickMove(e){
    if(sticks[e.pointerId]!=='stick')return;
    const rect=e.currentTarget.getBoundingClientRect();
    let x=e.clientX-rect.x-rect.width/2,y=e.clientY-rect.y-rect.height/2;
    const radius=rect.width*.31,d=Math.max(radius,Math.hypot(x,y));
    padDir=[x/d,y/d];if(Math.hypot(...padDir)<.13)padDir=[0,0];
    e.currentTarget.firstElementChild.style.transform='translate('+padDir[0]*radius+'px,'+padDir[1]*radius+'px)'
  }
  function release(e){
    let k=sticks[e.pointerId];if(!k)return;
    delete sticks[e.pointerId];
    if(k==='stick'){padDir=[0,0];if($('#stick'))$('#stick div').style.transform='none'}
    else $('[data-held="'+k+'"]')?.classList.remove('pressed')
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,release,true);
  function clear(){
    keys.clear();latched={};padDir=[0,0];sticks={};
    if($('#stick'))$('#stick div').style.transform='none';
    arena.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'))
  }
  function input(){
    const down=(...codes)=>codes.some(k=>keys.has(k));
    const hold=k=>Object.values(sticks).includes(k)||!!latched[k];
    const joy=typeof Joypad==="undefined"?{}:Joypad.read();
    const v={
      x:(joy.x||0)+padDir[0]+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
      y:(joy.y||0)+padDir[1]+down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),
      shoot:joy.shoot||hold('shoot')||down('Space','KeyZ'),
      pass:joy.pass||hold('pass')||down('KeyX'),
      dash:joy.dash||hold('dash')||down('ShiftLeft','ShiftRight','KeyC')
    };
    latched={};return v
  }
  function ribbon(title,subtitle=''){
    const el=$('#ribbon');el.hidden=!title;
    if(title){text(el.firstElementChild,title);text(el.lastElementChild,subtitle)}
  }
  function paint(e){
    if(prefs.view===3){
      try{paint3D(e);return}catch(error){
        console.warn('Arena 3D',error);prefs.view=2;
        notice('Visuale tattica attivata');e.floor=null;
      }
    }
    e.draw()
  }
  function suspend(){
    if(!game?.paused||game.mode!=='career'||game.ended)return;
    const {elapsed,score,goals,phase,extra,left,restart,engine:e}=game;
    const {t,players,individual,stats,level,trail,particles,nextPass,scored,done}=e;
    const ball={...e.b};
    for(const key of ['owner','last','recipient','assist'])ball[key]=players.indexOf(ball[key]);
    const snap={management:{events:game.events,changes:game.changes,bench:game.bench,teams:game.teams,strategy:game.strategy,sent:e.sent},elapsed,score,goals,phase,extra,left,restart,
      t,players,individual,stats,level,trail,particles,nextPass,scored,done,ball,active:players.indexOf(e.active)};
    Career.suspend(JSON.parse(JSON.stringify(snap)));exit('career')
  }
  function restore(saved){
    const g=game,e=g.engine,s=JSON.parse(JSON.stringify(saved));
    for(const key of ['elapsed','score','goals','extra','restart'])g[key]=s[key];
    for(const key of ['t','players','individual','stats','level','trail','particles','nextPass','scored','done'])e[key]=s[key];
    if(s.management){Object.assign(g,s.management);e.teams=g.teams;e.sent=g.sent;e.strategy=g.strategy}
    e.squads=[e.players.slice(0,5),e.players.slice(5)];e.active=e.players[s.active];e.b=s.ball;
    for(const key of ['owner','last','recipient','assist'])e.b[key]=e.players[e.b[key]]||null;
    if(s.phase==='goal'){g.phase='goal';g.left=s.left;ribbon('Ripresa',g.score.join(' – '))}
    else {g.phase='ready';g.left=2.1}
    if(g.extra)text($('#modeClock'),'Extra');
    g.score.forEach((v,i)=>text($('#score'+i),String(v)))
  }
  function launch(){
    closeBox();clear();
    cancelAnimationFrame(frameId);
    const pair=getPair(mode);
    if(!pair){return exit('rank')}
    const career=mode==='career'?Career.next():null;
    const teams=career?career.teams:kits(...pair),s=Tour.get(mode);
    const label=career?career.label:mode==='quick'?names.quick:fixtureTitle(s,Tour.next(mode));
    home.hidden=true;arena.hidden=false;document.body.classList.add('playing');
    const current=s?.rounds?.[s.round];
    const site=career?.venue??(s?.host!=null&&current?.stage!=='qualifier'&&!current?.inter?s.host:Tour.next(mode)?.a??pair[0]);
    teams[0].site=site;
    const ref=career?.ref||Gala.ref(...pair,s?.round||0);
    renderMatch(teams,label+' · '+Diary.venue(site).name);
    $('#liveNote').textContent='Arbitro · '+ref[0]+' · '+ref[1]+'   /   '+teams.map(t=>Gala.coaches[t.players[0].coach??t.id%3][0]).join(' vs ');
    game={pair,teams,label,mode,rules:activeRules(mode),seconds:career?career.seconds:prefs.duration,elapsed:0,goals:[],score:[0,0],ko:career?career.ko:Tour.knockout(mode),extra:false,paused:false,ended:false,phase:'ready',left:2.55};
    game.engine=new VoltEngine($('#court'),{teams,ref,difficulty:prefs.difficulty,onGoal:goal,onSound:k=>SFX.play(k)});
    game.exhibition=career?.exhibition;game.signal=ribbon;Bench.init(game,career?Career.state():null);
    if(career&&Career.state().suspended)restore(Career.state().suspended);
    paint(game.engine);showInfo();SFX.arena(true);
    t0=performance.now();frameId=requestAnimationFrame(loop)
  }
  function goal(side,index,type,assist=null){
    const g=game;if(g.phase!=='play')return;
    const points=pointsOf(g.rules)[type];g.score[side]+=points;
    g.goals.push({team:g.pair[side],player:index,slot:index,playerId:g.teams[side].players[index].uid,playerName:g.teams[side].players[index].name,assist,time:Math.max(1,Math.ceil(g.elapsed-1e-7)),type,points});
    g.phase='goal';g.left=1.65;g.restart=1-side;
    text($('#score'+side),String(g.score[side]));
    SFX.play('goal');
    const scorer=g.teams[side].players[index];
    $('#liveNote').innerHTML=crest(g.pair[side])+'<span><small>Ultima segnatura · '+fmt(g.goals.at(-1).time)+'</small><strong>'+scorer.name+'</strong></span><b>'+scoreName[type]+' +'+points+'</b>';
    ribbon(scoreName[type]+' +'+points,g.teams[side].players[index].name+' · '+g.teams[side].city);
  }
  function showInfo(){
    const g=game,{playerIndex,energy,possession,longRange}=g.engine.info();
    const kick=pointsOf(g.rules)[longRange?'long':'goal'];
    const p=g.teams[0].players[playerIndex];
    text($('#runner'),p.number+' '+p.name);
    $('#power').style.transform='scaleX('+energy+')';
    text($('#possession'),possession<0?'Palla libera':possession===0?'Tiro +'+kick+' · Meta +'+pointsOf(g.rules).td:'In difesa');
    text($('.padBtn.shoot b'),possession===0?'Tira +'+kick:'Contrasto');
    text($('.padBtn.pass b'),possession===0?'Passa':'Cambia');
    text($('#clock'),fmt(Math.ceil(Math.max(0,g.seconds+(g.extra?20:0)-g.elapsed))));
    $('.counter').classList.toggle('last',g.extra||g.seconds-g.elapsed<=10);
  }
  function timeUp(){
    const g=game;
    if(g.ko&&g.score[0]+(g.ko.lead||0)===g.score[1]){
      if(g.extra){g.phase='pens';clear();SFX.arena(false);Gala.shoot(g.pair,pens=>{g.pens=pens;finish()});return}
      g.extra=true;g.phase='golden';g.left=2.2;g.elapsed=g.seconds;g.engine.reset(Math.random()<.5?0:1);
      text($('#modeClock'),'Extra');ribbon('Supplementari','20 secondi, poi rigori');SFX.play('start');
    }else finish()
  }
  function loop(now){
    const g=game;if(!g||g.paused||g.ended)return;
    const dt=Math.max(0,Math.min(.25,(now-t0)/1000));t0=now;
    const moving=g.phase==='play';
    if(g.phase==='play'){
      let left=Math.min(dt,g.seconds+(g.extra?20:0)-g.elapsed);
      while(left>0&&g.phase==='play'){
        const h=Math.min(left,1/60);
        g.elapsed+=h;g.engine.step(h,input());left-=h;
      }
      if(g.elapsed>=g.seconds+(g.extra?20:0)-1e-6&&g.phase==='play')timeUp()
    }else{
      g.left-=dt;
      if(g.phase==='ready'&&g.count!==Math.ceil(g.left)&&g.left>0){
        g.count=Math.ceil(g.left);SFX.play('count');ribbon(String(g.count),'Attacca verso destra · '+ruleName[g.rules]);
      }
      if(g.left<=0){
        if(g.phase==='goal'&&g.elapsed>=g.seconds+(g.extra?20:0)-1e-6)timeUp();
        else{
          if(g.phase==='goal')g.engine.reset(g.restart);
          g.phase='play';ribbon('');SFX.play('start');
        }
      }
    }
    if(moving||g.phase==='play')paint(g.engine);showInfo();
    if(g.medicalPause&&!g.ended){g.medicalPause=false;pauseMenu();return}
    if(!g.ended&&g.phase!=='pens')frameId=requestAnimationFrame(loop);
  }
  function finish(){
    const g=game;if(g.ended)return;
    g.ended=true;clear();ribbon('');SFX.arena(false);SFX.play('end');
    const [a,b]=g.pair,[x,y]=g.score,q=g.mode==='quick';
    if(g.mode==='career'){
      const m=Career.complete(g);
      CareerStats.report(m,true);
      setTimeout(()=>{if(game===g)SFX.play(x>y?'win':x<y?'lose':'select')},630);return
    }
    const j=Tour.get(g.mode)?.round,result=Tour.record(g.mode,a,b,g.goals.map(x=>({...x,player:x.slot??x.player})),g.seconds,g.rules,g.pens);
    const cheer=q?'':Gala.milestones(result,j);
    const won=!q&&result.done&&result.winner===a;
    const title=won?(g.mode==='league'?'Hai vinto il campionato!':['clubworld','world'].includes(g.mode)?'Campione del mondo!':'Hai vinto la coppa!'):x>y?'Vittoria!':x===y?'Pareggio':'Sconfitta';
    setTimeout(()=>{if(game===g)SFX.play(x>y||won?'win':x<y?'lose':'select')},630);
    let status=q?'':result.done?'Vincitore · '+CLUBS[result.winner].name:fixtureTitle(result,Tour.next(g.mode))+' · '+CLUBS[getPair(g.mode)[1]].city;
    let stats=Object.entries({shots:'Tiri',passes:'Passaggi',tackles:'Contrasti',saves:'Parate'}).map(([k,name])=>'<div><b>'+g.engine.stats[0][k]+'</b>'+name+'<b>'+g.engine.stats[1][k]+'</b></div>').join('');
    const secondary=q?sec('exit','Menu','home'):sec('exitRank','Torneo','cup');
    const primary=q?prim('launch','Rivincita'):result.done?prim('exitLeaders','Marcatori','scorers'):prim('launch','Prossima');
    openBox(title,`${cheer?Gala.celebration(a,cheer,won):''}${g.pens?'<h3>Rigori · '+g.pens.join(' – ')+'</h3>':''}<div class="finalScore">${crest(a)}${CLUBS[a].code}<b>${x} – ${y}</b>${CLUBS[b].code}${crest(b)}</div>
      ${status?'<p class="postInfo">'+status+'</p>':''}
      <div class="totals">${stats}</div><h4>Marcatori</h4>${goalList(g.goals)}${Bench.events(g.events)}
      ${!Tour.isPersistent()?'<p class="warning">Progressi disponibili solo in questa sessione.</p>':''}
      <div class="rowButtons">${secondary+primary}</div>`,'postGame',true);
  }
  function pauseMenu(){
    if(!game||game.ended||game.phase==='pens')return;
    const g=game;
    game.paused=true;cancelAnimationFrame(frameId);clear();SFX.arena(false);
    openBox('Pausa',`<div class="finalScore">${crest(g.pair[0])}${g.teams[0].code}<b>${g.score.join(' – ')}</b>${g.teams[1].code}${crest(g.pair[1])}</div>
    ${Bench.menu(g)}<div class="pauseButtons">${pointStrip(g.rules)+prim('resume','Riprendi')}${g.mode==='career'?sec('suspend','Salva ed esci','save'):''}${sec('camera',prefs.view===3?'Passa alla tattica 2D':'Passa all’arena 3D','full')}${sec('help','Comandi','game')}${sec('abandon','Abbandona partita','home')}</div>`,'pauseBox',true)
  }
  function resume(){
    if(!game||game.ended||!game.paused)return;
    closeBox();clear();game.paused=false;t0=performance.now();
    SFX.arena(true);frameId=requestAnimationFrame(loop)
  }
  function exit(dest='play'){
    SFX.arena(false);cancelAnimationFrame(frameId);clear();game=null;
    closeBox();arena.innerHTML='';arena.hidden=true;home.hidden=false;document.body.classList.remove('playing');
    if(dest==='rank'){ranking=mode;hubKind=kindOf(mode);roundIndex=null}
    if(dest==='scorers')filter=mode;
    nav(dest);if(dest==="career"&&Career.state()?.pendingGala)Career.action("gala","0")
  }
  function action(k,v){
    switch(k){
      case 'strategy':if(game?.paused){game.engine.strategy=game.strategy=+v;pauseMenu()}break;
      case 'changeon':if(game?.paused){Bench.change(game,+v,+$('#sub'+v).value);pauseMenu()}break;
      case 'pause':case 'pausemenu':pauseMenu();break;
      case 'resume':resume();break;
      case 'suspend':suspend();break;
      case 'camera':if(game?.paused){prefs.view=prefs.view===3?2:3;persist();game.engine.floor=null;paint(game.engine);pauseMenu()}break;
      case 'abandon':openBox('Abbandonare la partita?','<p>Il risultato di questa partita andrà perso. Potrai rigiocarla dall’inizio.</p><div class="rowButtons">'+sec('pausemenu','Annulla')+prim('exit','Abbandona','home')+'</div>','compact',true);break;
      case 'exit':if(game?.mode==='career'&&!game.ended&&Career.state().suspended)Career.suspend(null);exit(game?.mode==='career'?'career':game?.mode==='quick'?'play':'rank');break;
      case 'exitRank':exit('rank');break;
      case 'exitLeaders':exit('scorers');break;
    }
  }
  const codes=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','ShiftLeft','ShiftRight','Space','KeyZ','KeyX','KeyC'];
  document.addEventListener('keydown',e=>{
    if(!game||game.ended||game.phase==='pens')return;
    if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP')){
      e.preventDefault();if(game.paused)resume();else pauseMenu();return
    }
    if(game.paused||!codes.includes(e.code))return;
    e.preventDefault();keys.add(e.code);
    if(!e.repeat&&game.phase==='play'){
      if(e.code==='Space'||e.code==='KeyZ')latched.shoot=true;
      if(e.code==='KeyX')latched.pass=true
    }
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&!game.ended&&!game.paused)pauseMenu()});
  window.addEventListener('resize',()=>{if(game){arena.classList.toggle('touch',touch());paint(game.engine)}});
  return {launch,action,resume,running:()=>!!game&&!game.ended&&!game.paused&&game.phase!=='pens',paused:()=>game?.paused&&!game.ended}
})();
