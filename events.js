'use strict';
function toggleSound(){
  prefs.sound=!prefs.sound;SFX.enable(prefs.sound);persist();
  if(prefs.sound){SFX.unlock();SFX.play('select')}
  document.querySelectorAll('button[data-act="sound"]').forEach(b=>b.outerHTML=soundButton())
}
function handle(a,b,c){
  const n=+b;
  if(a==='car'&&['sim','play'].includes(b)&&!Career.state().suspended&&Gala.before(Career.tournament(Career.next()?.k),'car:'+b))return;
  if(a==='launch'&&page!=='play'&&mode!=='career'&&mode!=='quick'&&Gala.before(Tour.get(mode),'launch'))return;
  if((a==='playmode'||a==='simulate')&&Gala.before(Tour.get(a==='playmode'?b:ranking),a==='playmode'?a+':'+b:a))return;
  switch(a){
    case 'nav':
      if(b==='rank'){ranking='';if(hubKind==='history')hubKind='club'}
      if(b==='scorers')filter='all';
      nav(b);break;
    case 'drawshow':Gala.draw(page==='career'?Career.tournament(b):Tour.get(b),c);break;
    case 'kick':Gala.kick(+b);break;
    case 'car':Career.action(b,c);break;
    case 'simQuick':{
      const [a,b]=getPair('quick'),sim=simulateFixture(kits(a,b),prefs.duration,prefs.rules,false);
      const q=Tour.record('quick',a,b,sim.goals,prefs.duration,prefs.rules);
      recap(q.last,'<p class="simulationNote">Partita rapida · Simulazione</p>');break
    }
    case 'hub':goHub(b);break;
    case 'format':showFormat(b,c==='1');break;
    case 'open':showSeason(b,c==null?undefined:+c);break;
    case 'stage':setStage(Tour.get(ranking),b);ranks();break;
    case 'saved':showSaved(b);break;
    case 'wildcards':wildcards();break;
    case 'simulate':simulate();break;
    case 'simOK':simOK();break;
    case 'scorer':filter=b;nav('scorers');break;
    case 'moreScores':scorePage+=n;drawLeaders();break;
    case 'clubHub':goHub(CLUBS[clubId].kind);break;
    case 'useClub':
      if(prefs.b===clubId)prefs.b=prefs.a;
      if(CLUBS[prefs.b].kind!==CLUBS[clubId].kind)prefs.b=CLUBS.find(t=>t.kind===CLUBS[clubId].kind&&t.id!==clubId).id;
      prefs.a=clubId;persist();nav('play');break;
    case 'report':recap(Tour.get(ranking).rounds[n].matches[+c]);break;
    case 'lastQuick':recap(Tour.get('quick').last);break;
    case 'settings':settings();break;
    case 'fullscreen':
      (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(settings).catch(()=>notice('Schermo intero non disponibile'));break;
    case 'pref':prefs[b]=b==='sound'?Boolean(+c):+c;persist();if(b==='sound'){SFX.enable(prefs.sound);if(prefs.sound){SFX.unlock();SFX.play('select')}}settings();renderHeader();if(page==='play')lobby();if(page==='career')Career.page();break;
    case 'showRules':showRules();break;
    case 'defaultRule':case 'instantRule':prefs.rules=b;persist();if(page==='play')lobby();if(a==='defaultRule')settings();else showRules();break;
    case 'sound':toggleSound();break;
    case 'close':closeBox();break;
    case 'help':help(Match.paused());break;
    case 'picks':choice=getPair('quick');chosenSide=n;startPicker('quick',choice[n]);break;
    case 'side':chosenSide=n;startPicker('quick',choice[n]);break;
    case 'picktype':picker.kind=b;picker.index=0;picker.region='';picker.country='';picker.query='';showPicker();break;
    case 'resetPick':picker.index=0;picker.region='';picker.country='';picker.query='';showPicker();break;
    case 'browse':picker.index+=n;updateGrid();break;
    case 'pick':usePick(n);break;
    case 'swap':choice.reverse();startPicker('quick',choice[chosenSide]);break;
    case 'useTeams':[prefs.a,prefs.b]=choice;clubId=prefs.a;persist();closeBox();lobby();break;
    case 'setup':createSeason(b);break;
    case 'nextSetup':reuse=Tour.canReuse(formMode,formClub,formRules);optionsSeason();break;
    case 'qualify':{const league=Tour.get('league');formMode=b;formClub=league.club;formRules=league.rules;variant=1;reuse=true;optionsSeason();break}
    case 'revise':startPicker('setup',formClub);break;
    case 'variant':variant=n;optionsSeason();break;
    case 'reuse':reuse=!!n;optionsSeason();break;
    case 'formRule':formRules=b;reuse=Tour.canReuse(formMode,formClub,b);optionsSeason();break;
    case 'newseason':Tour.start(formMode,formClub,variant,formRules,reuse,prefs.duration);clubId=formClub;showSeason(formMode);if(!Tour.isPersistent())notice('Salvataggio disponibile solo in questa sessione.');break;
    case 'playmode':mode=b;Match.launch();break;
    case 'launch':if(page==='play'&&arena.hidden)mode='quick';Match.launch();break;
    default:Match.action(a,b,c)
  }
}
SFX.enable(prefs.sound);
document.addEventListener('pointerdown',()=>{if(prefs.sound)SFX.unlock()},{passive:true});
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-act]');if(!btn||btn.disabled)return;
  const args=btn.dataset.act.split(':');if(prefs.sound)SFX.unlock();
  if(args[0]!=='sound')SFX.play(args[0]==='mode'?'select':'click');
  handle(...args);
});
nav('play');
