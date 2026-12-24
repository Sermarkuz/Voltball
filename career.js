/* Voltball · Carriera con calendario condiviso fra club e nazionale */
const Career=(()=>{
  'use strict';
  let c=null,tour=null,ready=false,tab='home',form=null,view='',loaded=null,saveId=0,status='',topPage=0;
  const tabs={home:'Stagione',dates:'Calendario',events:'Tornei',squad:'Rosa',national:'Nazionale',market:'Mercato',staff:'Staff e cyborg',stats:'Statistiche',ranking:'Ranking',prizes:'Premi',archive:'Palmarès',saves:'Salvataggi'};
  const label=id=>CLUBS[id].name;
  const money=n=>(n/1e6).toLocaleString('it-IT',{maximumFractionDigits:2})+' mln €';
  const worldYear=()=>(c.year+c.offset)%2===0;
  const list=()=>c.calendar?['league','cup','continental',...(c.calendar.world?['clubworld']:[]),worldYear()?'world':'nations']:['league','cup','continental',...(worldYear()?['clubworld','world']:['nations'])];
  const name=k=>compName(k,c[kindOf(k)])+(k==='league'?' · Serie '+Season.division(c.club,c.calendar?.divisions):'');
  const nameOf=r=>r.playerName||CLUBS[r.team].players[r.player].name;
  const nats=()=>worldYear()?'Mondiali':'Coppe continentali';
  const createForm=()=>({club:0,nation:CLUBS.find(t=>t.kind==='nation'&&t.country==='Italia').id,legs:2,offset:0,rules:prefs.rules,duration:prefs.duration});
  function mount(){
    c.divisions??={};if(c.calendar){c.calendar.divisions??={...c.divisions};if(c.elo?.length<CLUBS.length){c.elo=CLUBS.map(t=>c.elo[t.id]??Math.round(1500+(Market.strength(c,t.id)-77)*9));c.calendar.elo=c.elo.slice()}}
    tour=makeTour(c.data,null,{calendar:c.calendar,
      fixture:(...args)=>simulateFixture.rivals(c,...args),
      player:(team,i)=>{const p=Market.lineup(c,team)[i];return {playerId:p.uid,playerName:p.name}},
      strength:team=>Market.strength(c,team)
    });
  }
  function launchSeason(){
    c.moves=[];month=null;c.data={};c.lineupPool=[];Season.init(c);mount();
    for(const k of list())tour.start(k,c[kindOf(k)],k==='league'?c.legs:1,c.rules,false,c.duration);
    plan('club','Prestagione');plan('nation',tour.get(worldYear()?'world':'nations').auto.includes(c.nation)?'Preparazione':'Prima delle qualificazioni');
    tab='home';view='';CareerStats.reset();
  }
  let month=null,rankKind='club',rankZone='';
  function plan(kind,title,first=kind==='club'?5:19,gap=5){
    const teams=CLUBS.filter(t=>t.kind===kind&&t.id!==c[kind]);
    for(let i=1;i<=2;i++){
      const id=teams.splice(Math.floor(Math.random()*teams.length),1)[0].id;
      c.exhibitions.push({kind,title,id,i,day:first+(i-1)*gap})
    }
  }
  function planner(){
    if(!c.exhibitions?.length||c.suspended)return '';
    return '<section class="panel vbRank"><div class="ccTitle"><h3>Organizza amichevoli</h3>'+action('car:skip','Salta tutte')+'</div><p class="note">Scegli gli avversari. Le amichevoli tra nazionali valgono un terzo di una gara ufficiale nel ranking. Quelle dei club non modificano il ranking. Nessuna amichevole vale per i premi.</p>'+c.exhibitions.map((e,i)=>
      '<div class="vbGame"><small>'+CLUBS[c[e.kind]].city+' · '+e.title+' '+e.i+'/2</small>'+select('friendly'+i,'Avversario '+(i+1),CLUBS.filter(t=>t.kind===e.kind&&t.id!==c[e.kind]).sort((a,b)=>a.name.localeCompare(b.name)).map(t=>[t.id,t.name]),e.id)+action('car:skip:'+i,'Salta')+'</div>').join('')+'</section>'
  }
  function auto(){
    const seq=++saveId;
    status='Salvataggio…';
    CareerStore.write(0,c).then(ok=>{
      if(seq!==saveId)return;
      status=ok?'Salvato sul dispositivo':'Salvataggio fallito · Esporta una copia';
      if(!ok)notice(status);
      if($('#saveStatus'))$('#saveStatus').textContent=status;
      if(page==='career'&&tab==='saves'&&arena.hidden&&!modal.open)show()
    });
  }
  CareerStore.ready.then(()=>{
    try{c=CareerStore.load(0);if(c){mount();status='Salvato sul dispositivo'}}
    catch{c=null;notice('Impossibile leggere il salvataggio automatico.')}
    ready=true;
    if(page==='career')show();
    if(page==='play'&&arena.hidden&&c)lobby()
  });
  const caption=()=>c?'Stagione '+c.year+' · '+CLUBS[c.club].code+' / '+CLUBS[c.nation].code:'Club e nazionale';
  // Spread the national fixtures and cup ties between domestic matchdays.
  function order(k){
    const s=tour.get(k),i=s.round,n=tour.get('league').rounds.length;
    if(c.calendar?.divisions)return Diary.day(s);
    if(k==='league')return (i+1)/n;
    if(k==='cup')return [.12,.29,.51,.73,1.48][i];
    if(k==='continental')return 1.1+i/100;
    if(k==='clubworld')return 1.6+i/100;
    if(k==='world'&&s.worldLegs===2){
      const windows=s.legacyOrder?[.23,.54,.88,.92,.96,1.02]:[.16,.31,.46,.61,.76,.93];
      return windows[i]||2+i/100
    }
    return [.23,.54,.88][i]||2+i/100;
  }
  function agenda(){
    return list().filter(k=>tour.next(k)).sort((a,b)=>order(a)-order(b))
  }
  function next(k){
    if(!k&&c.exhibitions?.length){
      const e=c.exhibitions[0],pair=[c[e.kind],e.id];
      return {day:e.day,venue:pair[0],k:e.kind==='club'?'friendly':'testnat',pair,teams:kits(...pair).map(t=>({...t,players:Bench.pool(c,t.id,true).five})),label:e.title+' · '+e.i+'/2',ko:false,seconds:c.duration,exhibition:true}
    }
    k??=agenda()[0];
    if(!k)return null;
    const s=tour.get(k),f=tour.next(k),pair=[s.club,s.club===f.a?f.b:f.a];
    const teams=kits(...pair).map(t=>({...t,players:Bench.pool(c,t.id).five}));
    return {day:Diary.day(s),venue:s.host!=null&&s.rounds[s.round].stage!=='qualifier'&&!s.rounds[s.round].inter?s.host:f.a,k,pair,teams,ref:Gala.ref(...pair,s.round),label:fixtureTitle(s,f),ko:tour.knockout(k),seconds:c.duration};
  }
  function record(info,result,simulated){
    const {k,pair:[a,b],teams,label}=info;
    const lineups=teams.map(t=>t.players.map(({uid,name,number,rating,role,entry,exit,hurt})=>({uid,name,number,rating,role,entry,exit,hurt})));
    const score=[0,0],individual=result.individual;
    individual.flat().forEach(p=>{p.points=0});
    const goals=result.goals.map(g=>{
      const side=Number(g.team===b),p=lineups[side][g.player],points=POINTS[c.rules][g.type];
      score[side]+=points;individual[side][g.player].points+=points;
      return {...g,points,playerId:p.uid,playerName:p.name}
    }).sort((a,b)=>a.time-b.time);
    const m={a,b,label,day:info.day,venue:info.venue,round:tour.get(k)?.round??-1,mode:k,year:c.year,individual,lineups,goals,score,simulated,elapsed:Math.round(result.elapsed),rules:c.rules};
    m.events=result.events||[];Bench.settle(c,m,info.exhibition);
    if(info.exhibition){
      if(k==='testnat'&&c.elo){
        const before=c.elo[a];Season.update(c.elo,m);m.eloDelta=c.elo[a]-before;
        const world=tour.get('world');
        if(world?.finalSize===40&&!world.finalists){world.ratings[a]=c.elo[a];world.ratings[b]=c.elo[b]}
      }
      c.exhibitions.shift();m.message='Amichevole · '+label;m.bonus=0;m.champion=false;c.log.push(m);return m
    }
    const match=tour.next(k);
    const s=tour.record(k,a,b,goals.map(x=>({...x,player:x.slot??x.player})),c.duration,c.rules,result.pens);
    if(match.pens)m.pens=match.a===a?match.pens:match.pens.slice().reverse();
    if(match.lead!=null){m.lead=match.a===a?match.lead:-match.lead;m.total=score.map((v,i)=>v+(match.firstLeg?.[match.a===a?i:1-i]||0))}
    m.cheer=Gala.milestones(s,m.round);m.ref=info.ref?.[0];
    c.log.push(m);
    const budget=c.market.budget;
    if(a===c.club){
      const diff=m.pens?m.pens[0]-m.pens[1]:score[0]-score[1],prize=diff>0?650000:diff===0?350000:150000;
      Market.reward(c,prize,name(k)+' · '+label);
      if(s.done&&s.winner===a)Market.reward(c,{league:5000000,cup:2500000,continental:7000000,clubworld:10000000}[k],'Titolo · '+name(k));
    }
    if(!c.calendar&&k==='league'&&s.done){
      for(const competition of (worldYear()?['continental','clubworld']:['continental'])){
        tour.start(competition,c.club,1,c.rules,true,c.duration)
      }
    }
    if(c.calendar){
      const due=agenda()[0],event=tour.get(due);
      if(event?.rounds[event.round]?.stage==='groups'&&!c.windows[due]){
        c.windows[due]=true;
        const end=Diary.day(event),step=Math.max(1,Math.min(3,Math.floor((end-(m.day||0))/3)));
        plan(kindOf(due),'Prima di '+name(due),end-2*step,step);
      }
      if(!due){Season.close(c,tour);c.pendingGala=true}
    }
    m.bonus=c.market.budget-budget;
    m.champion=s.done&&s.winner===a;
    const phase=s.done?outcome(k):fixtureTitle(s,tour.next(k));
    m.message=m.champion?'Hai vinto · '+name(k):k==='league'?outcome(k):s.done?phase:'Prossimo turno · '+phase;
    return m
  }
  function suspend(snapshot){
    if(snapshot)c.suspended=snapshot;else delete c.suspended;
    tab='home';auto()
  }
  function complete(g){
    delete c.suspended;
    const f={...next(),teams:g.teams},m=record(f,{events:g.events,individual:g.engine.individual,goals:g.goals,elapsed:g.elapsed,pens:g.pens},false);
    auto();tab='home';return m
  }
  function simulate(many){
    closeBox();
    let f=next(),last,count=0;
    while(f){
      last=record(f,simulateFixture(f.teams,c.duration,c.rules,f.ko),true);count++;
      if(!many)break;
      f=next()
    }
    if(!last)return;
    auto();tab='home';show();window.scrollTo(0,0);
    if(many&&c.prizes){gala();return}
    if(many)notice(count+' partite simulate. Stagione conclusa.');
    else if(c.pendingGala){gala()}else {if(last.cheer)SFX.play('win');CareerStats.report(last)}
  }
  function outcome(k){
    const s=tour.get(k);
    if(!s)return k==='continental'?'Si qualificano le prime due':'Andata e ritorno · 24 posti';
    if(s.modern&&s.done&&!s.order.includes(s.club))return 'Non qualificato';
    if(s.modern&&k==='league'&&(s.done||s.rounds[s.round]?.knockout)){
      if(!s.done)return fixtureTitle(s,tour.next(k));
      if(s.down?.includes(s.club))return 'Retrocesso in B';
      if(s.tier==='B'&&[s.winner,s.runner].includes(s.club))return (s.winner===s.club?'Campione · ':'')+'Promosso in A';
      if(s.winner===s.club)return 'Campione';
      if(s.runner===s.club)return 'Finalista';
      if(s.tables[0].qualified.includes(s.club))return 'Semifinalista';
    }
    if(k==='league'){
      const place=tour.tableRows('league',0).findIndex(r=>r.id===c.club)+1;
      return (s.round||s.done)?place+'º posto · '+(s.done?'Concluso':s.round+'/'+s.rounds.length+' giornate'):'Da iniziare'
    }
    if(!s.done)return fixtureTitle(s,tour.next(k));
    if(s.winner===s.club)return 'Campione';
    const r=s.rounds[s.lastHumanRound??0];
    return r.stage==='qualifier'?'Qualificazione mancata':r.stage==='groups'?'Fuori ai gironi':r.name.endsWith('Finale')?'Finalista':'Fuori · '+r.name;
  }
  function honors(){
    return {year:c.year,moves:c.moves,review:c.review,prizes:c.prizes,titles:list().map(k=>{
      const s=tour.get(k);
      return s?.done?{k,winner:s.winner,top:tour.scorers(k)[0],outcome:outcome(k)}:null
    }).filter(Boolean)}
  }
  function confirm(title,body,act,btn){
    openBox(title,'<p>'+body+'</p><div class="rowButtons">'+sec('close','Annulla')+prim('car:'+act,btn,'check')+'</div>','compact')
  }
  function card(k){
    const t=CLUBS[form[k]];
    return action('car:pick:'+k,crest(t.id)+'<span><small>'+(k==='club'?'Club · '+t.country:'Nazionale · '+REGIONS[t.region])+'</small><b>'+t.name+'</b></span>'+icon('edit'),'ccPick');
  }
  function setup(){
    form??=createForm();
    const row=(key,title,values)=>'<h4>'+title+'</h4><div class="optionRow">'+values.map(([id,text])=>action('car:'+key+':'+id,text,form[key]===id?'active':'')).join('')+'</div>';
    return '<div class="ccSetup"><div class="ccIntro panel"><div class="ccEyebrow">'+dot+' Nuova carriera</div><h2>Calcio d’inizio<br><em>2026/27</em></h2><p>Organizza le amichevoli, gioca campionato e coppa e conquista l’accesso alla Champions della prossima stagione. Il Mondiale per club si gioca nelle stagioni pari. Con la nazionale alterni coppa continentale e Mondiale a 40.</p><div class="ccChoices">'+card('club')+card('nation')+'</div></div>'+
      '<section class="ccOptions panel"><div class="vbBudget">'+crest(form.club)+'<div><small>Serie '+(CLUBS[form.club].tier||'A')+' · Budget trasferimenti</small><h3>'+money(Market.grant(form.club))+'</h3></div></div>'+row('offset','Prima stagione',[[0,'Continentali'],[1,'Mondiali']])+row('legs','Campionato',[[1,'Solo andata'],[2,'Andata e ritorno']])+row('duration','Durata partite',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']])+scorePicker('car:rules',form.rules)+
      '<div class="rowButtons">'+(c?sec('car:back','Indietro'):sec('car:tab:saves','Carica','book'))+prim('car:start','Inizia carriera')+'</div></section></div>'
  }
  function standingMini(){
    const rows=tour.tableRows('league',0);
    return '<section class="panel ccLeague"><div class="ccTitle"><h3>'+name('league')+'</h3>'+action('car:open:league','Dettagli ›')+'</div><table class="standings"><thead><tr><th>#</th><th>Club</th><th>G</th><th>Diff.</th><th>Pt</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(r.id===c.club?'marked ':'')+(i<4?'qualified':'')+'"><td>'+(i+1)+'</td><td><div class="teamCell">'+crest(r.id)+'<strong>'+CLUBS[r.id].city+'</strong></div></td><td>'+r.p+'</td><td>'+(r.gf-r.ga)+'</td><td><strong>'+r.pts+'</strong></td></tr>').join('')+'</tbody></table><p class="note">Le prime quattro vanno ai playoff. Semifinali e finale al meglio di cinque.</p></section>';
  }
  function path(){
    return '<section class="panel ccPath"><div class="ccTitle"><h3>Percorso</h3>'+action('car:tab:archive','Palmarès ›')+'</div>'+list().map(k=>{
      const s=tour.get(k),own=c[kindOf(k)],active=s&&!s.done;
      return action('car:open:'+k,crest(own)+'<span><strong>'+name(k)+'</strong><small>'+outcome(k)+'</small></span>'+(s?.done&&s.winner===own?icon('cup'):active?'<b>›</b>':s?'<span class="ccFlag">Fine</span>':icon('clock')),'ccItem',s?'':'disabled')
    }).join('')+'</section>'
  }
  function upcoming(){
    const fixtures=agenda().map(k=>next(k));if(c.exhibitions?.length)fixtures.unshift(null);
    if(fixtures.length<2)return '';
    return '<section class="panel ccPath"><div class="ccTitle"><h3>Prossimi impegni</h3></div>'+fixtures.slice(1).map(f=>{
      const [a,b]=f.pair;
      return action('car:open:'+f.k,crest(a)+'<span><strong>'+CLUBS[a].city+' – '+CLUBS[b].city+'</strong><small>'+name(f.k)+' · '+f.label+'</small></span>'+crest(b),'ccItem')
    }).join('')+'</section>'
  }
  function homeTab(){
    const f=next(),matches=c.log.filter(m=>m.year===c.year),win=honors().titles.filter(t=>t.winner===c[kindOf(t.k)]).length;
    const main=c.suspended?'<div class="ccEyebrow">'+dot+name(f.k)+' · In pausa · '+fmt(c.suspended.elapsed)+'</div>'+matchup(f.pair,false).replace('<i>VS</i>','<i class="ccLive">'+c.suspended.score.join('–')+'</i>')+'<div class="actions">'+prim('car:play','Riprendi')+sec('car:restart','Ricomincia','shuffle')+'</div>':f?'<div class="ccEyebrow">'+dot+(f.day!=null?Diary.date(c,f.day)+' · ':'')+name(f.k)+' · '+f.label+'</div>'+matchup(f.pair,false)+'<div class="actions">'+prim('car:play','Gioca')+sec('car:sim','Simula','sim')+(f.pair[0]===c.nation?sec('car:tab:national','Convocazioni','teams'):'')+action('car:simall','Simula fino a fine stagione','ccSkip')+'</div>':
      '<div class="ccEyebrow">'+dot+'Stagione conclusa</div><h2>'+matches.length+' gare · '+win+' '+(win===1?'titolo':'titoli')+'</h2><div class="actions">'+prim('car:advance','Stagione '+(c.year+1),'sprint')+sec('car:gala:0','Gala dei premi','cup')+sec('car:tab:ranking','Ranking')+'</div>';
    const recent=matches.slice(-3).reverse().map(m=>action('car:match:'+c.log.indexOf(m),crest(m.a)+'<span><strong>'+CLUBS[m.a].city+' – '+CLUBS[m.b].city+'</strong><small>'+name(m.mode)+' · '+m.label+'</small></span><b>'+m.score.join(' – ')+'</b>','ccItem')).join('');
    const draws=list().map(k=>tour.get(k)).filter(s=>s?.modern&&s.mode!=='league');
    const stage=c.calendar?'<section class="panel vbRank"><div class="ccTitle"><h3>Sorteggi e sedi</h3>'+action('car:tab:staff','Staff e cyborg ›')+'</div>'+draws.map(s=>'<h4>'+name(s.mode)+'</h4>'+Season.drawInfo(s)).join('')+(f?.ref?'<p class="note">Arbitro · '+f.ref[0]+' · '+f.ref[1]+'</p>':'')+'</section>':'';
    const parade=!f?honors().titles.filter(t=>t.winner===c[kindOf(t.k)]).map(t=>Gala.celebration(t.winner,name(t.k),true)).join(''):'';
    return Diary.intro(c)+'<div class="ccColumns"><div><section class="ccMatch panel ink'+(f?Math.max(0,modes.indexOf(f.k)):5)+'"><div class="eventArt"></div>'+main+'</section>'+parade+planner()+stage+path()+Bench.health(c)+
      (recent?'<section class="panel ccPath"><div class="ccTitle"><h3>Ultimi risultati</h3>'+action('car:tab:stats','Tutti ›')+'</div>'+recent+'</section>':'')+
      upcoming()+'</div><div>'+(c.calendar?Honours.board(c):'')+standingMini()+'<section class="panel ccFund"><div><small>Fondi per il mercato</small><h3>'+money(c.market.budget)+'</h3></div>'+sec('car:tab:market','Mercato','teams')+'</section></div></div>'
  }
  function competitionTab(){
    if(!view||!tour.get(view)){view=agenda()[0]||'league';roundIndex=null}
    const s=tour.get(view);
    if(roundIndex===null){
      const r=s.rounds[s.done?s.rounds.length-1:s.round];
      tableIndex=s.tables.map((t,i)=>t.ids.includes(s.club)?i:-1).filter(n=>n>=0).at(-1)??0;
      stageView=r.knockout?'bracket':'tables';roundIndex=s.done?s.rounds.length-1:s.round
    }
    const tabs=[...(s.tables.length?['tables']:[]),...(s.rounds.some(r=>r.knockout)?['bracket']:[])];
    const selector=select('careerTour','Competizione',list().filter(k=>tour.get(k)).map(k=>[k,name(k)]),view);
    const head='<div class="ccSelectors">'+selector+tool('car:info','Regolamento','book')+(!s.worldLegs&&!s.modern&&tabs.length>1?navtabs(tabs,stageView,'car:stage'):'')+'</div>';
    const other=c.exhibitions?.length?null:agenda()[0];
    const note=s.done?'Vincitore · '+label(s.winner):'Avversario · '+label(next(view).pair[1]);
    return head+'<div class="summary panel">'+crest(s.club)+'<div><span>'+note+'</span><h3>'+outcome(view)+'</h3></div><div class="actions">'+(other===view?(c.suspended?prim('car:play','Riprendi'):prim('car:play','Gioca')+sec('car:sim','Simula','sim')):sec('car:tab:home','Stagione','home'))+'</div></div>'+
      worldNav(s,'car:stage')+'<div class="columns"><div class="standCol">'+(stageView==='tables'?tableMarkup(s,tour):bracket(s))+'</div><div class="calendarCol">'+calendar(s)+sec('car:top:0','Marcatori','scorers')+sec('car:rivals','Tutti i giocatori','teams')+
      (!tour.get('continental')?'<p class="note">Le coppe internazionali per club si aprono al termine del campionato.</p>':'')+'</div></div>'
  }
  function bindCompetition(){
    $('#careerTour').onchange=e=>openTournament(e.target.value);
    if($('#roundSelect'))$('#roundSelect').onchange=e=>{roundIndex=+e.target.value;show()};
    if($('#tableSel'))$('#tableSel').onchange=e=>{tableIndex=+e.target.value;roundIndex=-1;show()};
  }
  function openTournament(k){
    view=k;roundIndex=null;tab='events';show()
  }
  function findReport(k,j,m){
    const s=tour.get(k),r=s.rounds[j];
    if(!m.score)return null;
    if(m.replay)return simulateFixture.report(c,{...m,mode:k,label:r.name});
    const t=s.tables[m.tableIndex],origin=t?.source===tour.uid('league')&&j<(t.copiedRounds??Infinity)?'league':k;
    return c.log.find(x=>x.year===c.year&&x.mode===origin&&x.round===j&&((x.a===m.a&&x.b===m.b)||(x.b===m.a&&x.a===m.b)))
  }
  function allReports(k){
    return tour.get(k).rounds.flatMap((r,j)=>r.matches.map(m=>findReport(k,j,m)).filter(Boolean))
  }
  function leadersModal(index){
    topPage=index;
    const all=tour.scorers(view),offset=topPage*12,rs=all.slice(offset,offset+12);
    const content=rs.length?'<table class="scoring"><thead><tr><th>#</th><th>Nome</th><th>Squadra</th><th>Gol</th><th>Dist.</th><th>Mete</th><th>Pt</th></tr></thead><tbody>'+rs.map((r,i)=>'<tr><td>'+(offset+i+1)+'</td><td>'+nameOf(r)+'</td><td>'+CLUBS[r.team].code+'</td><td>'+r.goals+'</td><td>'+r.long+'</td><td>'+r.td+'</td><td><strong>'+r.points+'</strong></td></tr>').join('')+'</tbody></table><div class="pager">'+action('car:top:'+(index-1),'Precedenti','',index===0?'disabled':'')+'<span>'+(offset+1)+'–'+(offset+rs.length)+' di '+all.length+'</span>'+action('car:top:'+(index+1),'Successivi','',offset+rs.length>=all.length?'disabled':'')+'</div>':'<p>Ancora nessuna segnatura.</p>';
    openBox('Marcatori','<p>'+name(view)+(tour.get(view).tables.some(t=>t.stage==='qualifier')?' · Qualificazioni incluse':'')+'</p><div class="ccScrollable">'+content+'</div>','pickbox')
  }
  function archiveTab(){
    const years=[honors(),...c.history.slice().reverse()];
    if(!years.some(y=>y.titles.length))return empty('cup','Il primo trofeo','Qui troverai vincitori, piazzamenti e migliori marcatori quando si concluderanno le competizioni.',prim('car:tab:home','Stagione','home'));
    return years.filter(y=>y.titles.length).map(y=>Diary.moves(y)+'<section class="panel ccYear"><div class="ccTitle"><h3>Stagione '+y.year+'</h3><span>'+y.titles.filter(t=>t.winner===c[kindOf(t.k)]).length+' trofei</span></div>'+y.titles.map(t=>'<div class="ccItem">'+crest(t.winner)+'<span><small>'+name(t.k)+'</small><strong>'+label(t.winner)+'</strong>'+(t.top?'<small>Miglior marcatore · '+nameOf(t.top)+' · '+t.top.points+' pt</small>':'')+'</span><strong>'+t.outcome+'</strong></div>').join('')+'</section>').join('');
  }
  let archiving=false;
  async function protect(reason,proceed){
    if(archiving)return;
    const source=c;
    if(!source)return proceed();
    archiving=true;
    try{
      const ok=await CareerStore.archive(source,reason);
      if(!ok){
        openBox('Archivio non disponibile','<p>La stagione attuale è rimasta aperta. Scarica una copia prima di liberare spazio nel browser.</p><div class="rowButtons">'+sec('close','Chiudi')+prim('car:export','Scarica copia','save')+'</div>','compact');return
      }
      if(c===source)proceed()
    }finally{archiving=false}
  }
  function seasons(){
    const list=CareerStore.history;
    const rows=list.map(m=>'<article class="ccSlot"><div><small>'+m.reason+' · '+new Date(m.date).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})+'</small><b>'+Diary.season(m)+' · '+label(m.club)+' / '+label(m.nation)+'</b><small>'+m.games+' gare stagionali · '+(m.paused?'In pausa':m.done?'Conclusa':'In corso')+'</small></div><div class="actions">'+sec('car:seasonFile:'+m.key,'Scarica','save')+prim('car:seasonLoad:'+m.key,'Riprendi','book')+'</div></article>').join('');
    return '<div class="ccSaves panel vbHistory"><div class="ccTitle"><h3>Archivio stagioni</h3>'+(c?prim('car:snapshot','Salva '+Diary.season(c),'save'):'')+'</div><p>Ogni passaggio alla stagione successiva conserva una copia completa. Puoi creare altre copie in qualsiasi momento. Riprendendo una stagione salvi anche quella attuale.</p><p class="note">Le copie restano in questo browser finché c’è spazio. Scaricale per conservarle su un altro dispositivo o prima di cancellare i dati del sito.</p>'+(rows||'<p class="note">Non ci sono ancora stagioni archiviate.</p>')+'</div>'
  }
  function saves(){
    return seasons()+'<div class="ccSaves panel"><div class="ccTitle"><h3>Salvataggi locali</h3>'+(c?action('car:new','Nuova carriera +'):'')+'</div><p>I progressi vengono salvati su questo browser dopo ogni partita e ogni operazione di mercato. Durante la gara scegli Pausa e poi “Salva ed esci”. Puoi salvare tre copie manuali e scaricare un file da trasferire su un altro dispositivo.</p>'+
      (CareerStore.error()?'<p class="warning">Memoria locale non disponibile o piena. Scarica una copia prima di uscire.</p>':'')+
      CareerStore.slots.map(id=>{
        const m=CareerStore.catalog[id];
        return '<article class="ccSlot"><div><small>'+(id?'Salvataggio '+id:'Automatico')+'</small>'+(m?'<b>'+label(m.club)+' · '+label(m.nation)+'</b><small>Stagione '+m.year+' · '+m.count+' gare · '+(m.paused?'In pausa · ':'')+new Date(m.date).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})+'</small>':'<b>Spazio libero</b>')+'</div><div class="actions">'+(id&&c?sec('car:save:'+id,'Salva'):'')+(m?prim('car:load:'+id,'Carica','book'):'')+'</div></article>'
      }).join('')+'<div class="rowButtons">'+(c?sec('car:export','Scarica copia','save'):'')+sec('car:import','Importa file','book')+'<input hidden type="file" id="careerFile" accept=".json,application/json"></div></div>'
  }
  function importFile(){
    const input=$('#careerFile');
    input.onchange=async()=>{
      const file=input.files[0];if(!file)return;
      try{
        if(file.size>48000000)throw Error();
        const raw=await file.text();input.value='';
        loaded=CareerStore.read(raw);
        if(page==='career'&&tab==='saves'&&arena.hidden)confirmLoad();
      }catch{input.value='';notice('File non valido. Seleziona un salvataggio di Voltball.')}
    };input.click();
  }
  function confirmLoad(){
    if(!loaded)return;
    confirm('Caricare la carriera?',label(loaded.club)+' e '+label(loaded.nation)+' · Stagione '+loaded.year+'. Prima di sostituire il salvataggio automatico, conserveremo la carriera attuale nell’archivio stagioni. Le tre copie manuali resteranno invariate.','restore','Carica')
  }
  function show(){
    if(!ready){panelPage('Carriera','','<p>Caricamento…</p>');return}
    const start=tab==='setup'||(!c&&tab!=='saves');
    const header=start?'':c?'<div class="ccHeader">'+[c.club,c.nation].map(id=>'<div>'+crest(id)+'<strong>'+label(id)+'</strong></div>').join('')+
      action('car:tab:saves',icon('save')+'<span id="saveStatus">'+status+'</span>','ccStatus')+'</div>':sec('car:back','Indietro');
    const navBar=!start&&c?'<div class="ccNav">'+Object.entries(tabs).filter(([k])=>c.calendar||!['ranking','prizes'].includes(k)).map(([k,v])=>action('car:tab:'+k,v,k===tab?'active':'','aria-pressed="'+(k===tab)+'"')).join('')+'</div>':'';
    const body=start?setup():tab==='saves'?saves():tab==='staff'?Gala.staff(c):tab==='ranking'?Season.ranking(c,tour,rankKind,rankZone):tab==='prizes'?Season.prizes(c):tab==='dates'?Diary.render(c,tour,list(),next(),month):tab==='home'?homeTab():tab==='events'?competitionTab():tab==='stats'?CareerStats.render(c):tab==='archive'?archiveTab():(tab==='squad'?Bench.health(c):'')+Market.render(c,tab);
    const title=start||!c?'Carriera':'Stagione <em>'+String(c.year).padStart(2,'0')+'</em>';
    panelPage(title,header,navBar+'<div id="careerPanel">'+body+'</div>'+(!start&&c?'<div class="ccFoot">'+nats()+' · '+ruleName[c.rules]+' · '+c.duration/60+' min · '+diff[prefs.difficulty]+' · '+prefs.view+'D '+action('car:rulesInfo','Formato e premi')+'</div>':''));
    $('.page').classList.add('careerPage');
    if(start)return;
    if(tab==='ranking')$('#vbRegion').onchange=e=>{rankZone=e.target.value;show()};
    if(tab==='home'&&!c.suspended)c.exhibitions?.forEach((item,i)=>{$('#friendly'+i).onchange=e=>{item.id=+e.target.value;auto();show()}});
    if(tab==='events')bindCompetition();
    if(tab==='stats')CareerStats.bind(c);
    if(['squad','market','national'].includes(tab))Market.bind(c,tab)
  }
  function rulesInfo(){
    openBox('Formato e premi',Object.values(Season.rules).map(x=>'<p>'+x+'</p>').join('')+'<p>Il club incassa 650.000 € a vittoria, 350.000 € a pareggio e 150.000 € a sconfitta. I titoli aggiungono 2,5 milioni per la coppa nazionale, 5 per il campionato, 7 per la coppa continentale e 10 per il Mondiale. Il contributo annuale dipende dal campionato e dalla divisione.</p>'+howToScore(c.rules)+'<p class="note">Club e giocatori sono di fantasia. Gli importi sono virtuali.</p>','pickbox')
  }
  function gala(i=0){
    if(c?.prizes){delete c.pendingGala;auto();Honours.show(c,i)}
  }
  async function handleCar(b,d){
    switch(b){
      case 'target':if(!c.review&&!c.suspended&&!Honours.progress(c).total&&[0,1,2].includes(+d)){c.target=+d;auto();show()}break;
      case 'gala':gala(+d||0);break;
      case 'palmares':closeBox();tab='prizes';show();window.scrollTo(0,0);break;
      case 'upgrade':case 'coach':if(!c.suspended){Gala.manage(c,b,d);auto();show()}break;
      case 'skip':if(!c.suspended){if(d==null)c.exhibitions=[];else c.exhibitions.splice(+d,1);auto();show()}break;
      case 'rank':rankKind=d;rankZone='';show();break;
      case 'month':month=+d;show();break;
      case 'tab':
        if(c?.suspended&&['market','squad','national','staff'].includes(d)){
          openBox('Partita in pausa','<p>Riprendi o ricomincia l’incontro prima di cambiare la formazione o fare operazioni di mercato.</p><div class="rowButtons">'+sec('close','Chiudi')+prim('car:play','Riprendi')+'</div>','compact');return
        }
        tab=d;if(tab==='dates')month=null;if(tab==='national')window.scrollTo(0,0);if(tab==='events'){view='';roundIndex=null}show();break;
      case 'back':tab=c?'home':'setup';show();break;
      case 'new':tab='setup';form=createForm();show();break;
      case 'pick':startPicker('career',form[d]);break;
      case 'choose':form[picker.kind]=picker.selected;closeBox();show();break;
      case 'offset':case 'legs':case 'duration':case 'rules':form[b]=b==='rules'?d:+d;show();break;
      case 'start':if(c||CareerStore.catalog[0])return confirm('Iniziare una nuova carriera?','Prima di sostituire il salvataggio automatico, conserveremo la carriera attuale nell’archivio stagioni. Le copie manuali resteranno disponibili.','create','Inizia');
      case 'create':return protect('Prima di una nuova carriera',()=>{closeBox();c={version:1,year:1,...form,log:[],history:[]};Market.init(c);launchSeason();auto();form=null;show();window.scrollTo(0,0)});
      case 'restart':confirm('Ricominciare da zero?','Ripartirai dal calcio d’inizio. Il punteggio e le azioni della gara in pausa andranno persi.','discard','Ricomincia');break;
      case 'discard':closeBox();suspend(null);show();break;
      case 'play':if(next()){mode='career';Match.launch()}break;
      case 'sim':simulate(false);break;
      case 'simall':confirm('Simulare le partite rimaste?','Tutti gli incontri del club e della nazionale fino al termine di questa stagione verranno simulati con le formazioni attuali. I risultati saranno salvati.','fast','Simula');break;
      case 'fast':simulate(true);break;
      case 'advance':if(!next())confirm('Stagione '+(c.year+1),'La stagione conclusa verrà archiviata automaticamente. Riparti con le stesse squadre, i giocatori acquistati e un contributo calcolato sul campionato e sulla divisione. '+(worldYear()?'Tornano le coppe continentali per nazionali.':'È la stagione del Mondiale per nazionali.')+' Risultati, statistiche e trofei resteranno consultabili.','year','Continua');break;
      case 'year':if(next())return;return protect('Fine stagione',()=>{delete c.pendingGala;closeBox();c.history.push(honors());c.year++;Market.advance(c);launchSeason();auto();show();window.scrollTo(0,0)});
      case 'match':CareerStats.report(c.log[+d]);break;
      case 'open':openTournament(d);window.scrollTo(0,0);break;
      case 'stage':setStage(tour.get(view),d);show();break;
      case 'result':{
        const [j,i]=d.split('-').map(Number),s=tour.get(view),m=s.rounds[j].matches[i];
        const full=findReport(view,j,m);
        if(full)CareerStats.report(full);else recap(m);break
      }
      case 'rulesInfo':rulesInfo();break;
      case 'info':openBox(name(view),'<p>'+(tour.get(view).modern?Season.rules[view]:phrases[view])+'</p><p class="note">3 punti per vittoria, 1 per pareggio. A parità contano differenza punti, punti segnati, vittorie e sorteggio iniziale. Nei confronti fra gironi contano le medie per gara.</p>'+howToScore(c.rules));break;
      case 'wildcards':wildcards(tour,view);break;
      case 'top':leadersModal(+d);break;
      case 'rivals':CareerStats.rivals(c,view,allReports(view));break;
      case 'save':if(CareerStore.catalog[d])return confirm('Sostituire il salvataggio '+d+'?','La copia in questo spazio verrà sostituita dalla carriera corrente.','saveOK:'+d,'Salva');
      case 'saveOK':{
        closeBox();const ok=await CareerStore.write(+d,c);
        if(page==='career'&&tab==='saves'&&arena.hidden)show();
        notice(ok?'Carriera salvata nello spazio '+d+'.':'Memoria non disponibile. Scarica una copia.');break
      }
      case 'load':try{loaded=CareerStore.load(+d);confirmLoad()}catch{notice('Impossibile leggere il salvataggio.')}break;
      case 'snapshot':return protect('Copia manuale',()=>{show();notice('Stagione salvata in archivio.')});
      case 'seasonFile':case 'seasonLoad':
        try{
          const past=await CareerStore.retrieve(d);
          if(b==='seasonFile')CareerStore.download(past);
          else{loaded=past;confirmLoad()}
        }catch{notice('Impossibile leggere questa stagione.')}
        break;
      case 'restore':if(!loaded)return;return protect('Prima del ripristino',()=>{closeBox();c=loaded;loaded=null;form=null;mount();tab='home';view='';CareerStats.reset();auto();show();window.scrollTo(0,0)});
      case 'export':CareerStore.download(c);break;
      case 'import':importFile();break;
    }
  }
  icons.save='<path d="M4 3h12l5 5v13H3V3zM7 3v6h9V3M7 21v-8h10v8"/>';
  window.careerUpdate=()=>{auto();show()};
  return {state:()=>c,tournament:k=>tour.get(k),next,complete,suspend,caption,page:()=>{if(tab==='events')roundIndex=null;show()},action:handleCar}
})();
