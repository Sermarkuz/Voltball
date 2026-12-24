'use strict';
const descriptions={
  league:'26 Paesi · Playoff al meglio di 5',cup:'26 coppe · Eliminazione diretta',continental:'6 coppe · Europa a 24 squadre',clubworld:'Andata e ritorno · 24 finaliste',nations:'4 coppe · 20 o 24 finaliste',world:'128 nazionali · 40 finaliste'
};
const finalsText=' Alla fase finale partecipano 24 squadre divise in sei gironi da quattro. Le prime due di ciascun girone e le quattro migliori terze accedono agli ottavi. Da lì si gioca a eliminazione diretta.';
const phrases={
  league:Season.rules.league,
  cup:'I club di entrambe le divisioni del Paese giocano a eliminazione diretta. Il sorteggio stabilisce chi disputa il preliminare e chi passa direttamente ai quarti.',
  continental:Season.rules.continental,
  clubworld:'Si giocano 26 gironi nazionali di andata e ritorno. Se importi un campionato breve vale come andata e giochi solo il ritorno. Passano le 20 prime e le quattro migliori seconde per media punti.'+finalsText,
  nations:Season.rules.nations,world:Season.rules.world
};
const stageName={league:'Campionato',qualifier:'Qualificazioni',groups:'Gironi',knockout:'Fase finale'};
const scoreTitle=k=>names[k]+(k==='continental'?' club':k==='nations'?' nazionali':'');
function goHub(kind){
  hubKind=kind;ranking='';nav('rank')
}
function hub(){
  const tabs=navtabs(['club','nation','history'],hubKind,'hub');
  const list=modes.filter(k=>kindOf(k)===hubKind);
  if(hubKind==='history'){
    const hist=Tour.history();
    const rows=hist.map(h=>`<article>${crest(h.winner)}<div><span>${scoreTitle(h.mode)} · ${scope(h.mode,h.club)}</span><h3>${CLUBS[h.winner].name}</h3><span>${h.top?'Miglior marcatore · '+CLUBS[h.top.team].players[h.top.player].name+' ('+(h.top.points??h.top.goals)+' pt)':''}</span></div><b>${new Date(h.date).toLocaleDateString('it-IT')}</b></article>`).join('');
    panelPage('Competizioni',tabs,hist.length?'<div class="panel honor">'+rows+'</div>':empty('cup','Albo d’oro','Qui troverai vincitori e migliori marcatori dei tornei conclusi.',prim('hub:club','Scegli un torneo','cup')));
    return
  }
  const cards=list.map(k=>{
    const saved=Tour.saved(k);
    const current=saved.find(s=>s===Tour.get(k)&&!s.done)||saved.find(s=>!s.done)||Tour.get(k);
    const status=current?(current.done?'Vincitore · '+CLUBS[current.winner].city:CLUBS[current.club].city+' · '+current.rounds[current.round].name):'';
    const actionSet=current?prim('open:'+k+':'+current.club,current.done?'Risultati':'Riprendi',current.done?'scorers':'play')+sec('setup:'+k,'Nuovo torneo'):prim('setup:'+k,'Inizia','play');
    const art=modes.indexOf(k);
    return `<article class="eventTile ink${art}"><div class="eventArt"></div><div class="eventCopy"><h2>${names[k]}</h2><p>${descriptions[k]}</p></div><div class="eventBar">${actionSet}${tool('format:'+k,'Regolamento · '+names[k],'book')}</div>
    ${current?'<div class="eventStatus">'+crest(current.done?current.winner:current.club)+'<span>'+status+'</span>'+(saved.length>1?action('saved:'+k,'Tutti ('+saved.length+')'):'')+'</div>':''}</article>`
  }).join('');
  panelPage('Competizioni',tabs,'<div class="eventGrid">'+cards+'</div>')
}
function showSaved(k){
  openBox(names[k],'<div class="saveList">'+Tour.saved(k).map(s=>action('open:'+k+':'+s.club,crest(s.club)+'<div><b>'+CLUBS[s.club].name+'</b><small>'+scope(k,s.club)+' · '+(s.done?'Conclusa':s.rounds[s.round].name)+'</small></div>'+icon(s.done?'cup':'play'))).join('')+'</div>')
}
function showFormat(k,existing=false){
  const rules=existing?Tour.get(k).rules:prefs.rules;
  openBox(names[k],'<p>'+phrases[k]+'</p><p class="note">Una vittoria vale 3 punti in classifica, un pareggio 1. In caso di parità contano la differenza tra punti segnati e subiti, i punti segnati, le vittorie e il sorteggio iniziale. I confronti tra gironi usano le medie per partita. In caso di parità decisiva, 20 secondi di supplementari e poi rigori.</p><h4>Regole · '+(ruleName[rules]||'Ibrida')+'</h4>'+howToScore(rules)+'<div class="rowButtons">'+(existing?prim('close','Fatto','check'):prim('setup:'+k,'Scegli squadra','teams'))+'</div>')
}
function createSeason(k,id){
  formMode=k;formClub=id??(CLUBS[clubId].kind===kindOf(k)?clubId:kindOf(k)==='club'?0:CLUBS.find(t=>t.country==='Italia'&&t.kind==='nation').id);
  formRules=prefs.rules;variant=1;reuse=false;
  startPicker('setup',formClub);
}
function optionsSeason(){
  const c=CLUBS[formClub],k=formMode;
  const saved=Tour.saved(k).find(s=>scope(k,s.club)===scope(k,formClub));
  const size=CLUBS.filter(t=>t.country===c.country&&t.kind==='club'&&(t.tier||'A')===(c.tier||'A')).length;
  const available=Tour.canReuse(k,formClub,formRules);
  if(!available)reuse=false;
  let opt='';
  if(k==='league'||(k==='cup'&&size===8)){
    const variants=k==='league'?['Solo andata · '+(size-1)+' giornate','Andata e ritorno · '+(size-1)*2+' giornate']:['Eliminazione diretta','Due gironi e finali'];
    opt='<h4>Formula</h4><div class="optionRow">'+variants.map((v,i)=>action('variant:'+(i+1),v,variant===i+1?'active':'')).join('')+'</div>'
  }else variant=1;
  if(available)opt+='<h4>Qualificazioni</h4><div class="optionRow">'+action('reuse:0','Nuovo campionato',!reuse?'active':'')+action('reuse:1','Usa la stagione conclusa',reuse?'active':'')+'</div><p class="note">'+(k==='clubworld'?'Se il campionato era di sola andata, si aggiungono le partite di ritorno.':'Il piazzamento ottenuto determina l’accesso. Se sei fuori, verranno simulati gli incontri rimanenti.')+'</p>';
  const warning=saved?'<p class="warning">La nuova edizione sostituirà quella '+(saved.done?'conclusa':'in corso')+' con '+CLUBS[saved.club].name+'. Le altre competizioni resteranno salvate.</p>':'';
  openBox(names[k],`<div class="confirmedTeam">${crest(c.id)}<div><h3>${c.name}</h3><p>${scope(k,c.id)}</p></div>${tool('revise','Cambia squadra','edit')}</div><p class="formatText">${phrases[k]}</p>
    ${scorePicker('formRule',formRules)}${opt}${warning}
    <div class="rowButtons">${sec('revise','Cambia squadra')+prim('newseason',saved?'Sostituisci':'Conferma','check')}</div>`,'pickbox')
}
function showSeason(k,club){
  if(club!==undefined)Tour.select(k,club);
  const s=Tour.get(k);
  if(!s)return goHub(kindOf(k));
  ranking=k;hubKind=kindOf(k);roundIndex=null;nav('rank')
}
function fixtureTitle(s,m){
  const r=s.rounds[s.round];
  if(s.modern&&m&&!(s.worldLegs&&r.stage==='qualifier')){
    const p=r.pairs?.find(p=>p.a===s.club||p.b===s.club);
    const detail=p?' · Serie '+(p.a===s.club?p.x+'–'+p.y:p.y+'–'+p.x):m.lead!=null?' · Saldo andata '+(m.a===s.club?m.lead:-m.lead):'';
    return (m.playout?'Playout · Gara '+r.step+'/5':r.name)+detail+' · '+(m.a===s.club?'Casa':'Trasferta')
  }
  if(s.worldLegs!==2||r?.stage!=='qualifier'||!m)return r?.name||'';
  const half=s.tables[m.tableIndex].ids.length-1,day=s.round+1;
  return 'Qualificazioni · '+(day<=half?'Andata':'Ritorno')+' '+day+'/'+(2*half)+' · '+(m.a===s.club?'Casa':'Trasferta')
}
function worldNav(s,route){
  if(s.modern)return Season.stageNav(s,route);
  if(!s.worldLegs)return '';
  if(!s.rounds.some(r=>r.stage==='groups'))return '<section class="worldSteps">'+action(route+':qualifier','Qualificazioni')+action(route+':bracket','Tabellone')+'</section><p>Edizione precedente · accesso diretto al tabellone.</p>';
  const pools=s.tables.filter(t=>t.stage==='groups'),ready=pools.length>0;
  const phase=stageView==='bracket'?'bracket':s.tables[tableIndex]?.stage;
  const nation=s.mode==='world',inFinal=pools.some(t=>t.ids.includes(s.club));
  const section=(k,num,title,sub,locked=false)=>action(route+':'+k,'<b>'+num+'</b><span><strong>'+title+'</strong><small>'+sub+'</small></span>',k===phase?'active':'',locked?'disabled':'aria-pressed="'+(k===phase)+'"');
  return '<section class="worldSteps">'+section('qualifier','01','Qualificazioni',nation?'16 gironi · Andata e ritorno':'20 campionati · Andata e ritorno')+
    section('groups','02','Fase finale','24 squadre · 6 gironi',!ready)+section('bracket','03','Tabellone','Dagli ottavi alla finale',!s.rounds.some(r=>r.knockout&&r.matches.length))+
    '</section><p class="worldNote">'+(phase==='qualifier'?(nation?'Sei partite per squadra. Passano le 16 prime e le 8 migliori seconde.':'Le venti migliori prime passano direttamente. Le restanti sei e due seconde (massimo quattro per continente) giocano quattro spareggi intercontinentali di andata e ritorno.'):phase==='groups'?'Passano le prime due di ogni girone e le quattro migliori terze.':'Eliminazione diretta in gara unica.')+
    (ready?' <strong>'+CLUBS[s.club].name+' · '+(inFinal?'Accesso alla fase finale':'Eliminazione nelle qualificazioni')+'</strong>':'')+'</p>'
}
function setStage(s,k){
  if(k==='inter'){stageView='bracket';roundIndex=s.rounds.findIndex(r=>r.inter);return}
  if(k==='bracket'&&s.modern){stageView='bracket';roundIndex=s.rounds.findIndex(r=>r.knockout&&r.tag!=='pre'&&!r.inter&&r.matches.some(m=>!m.score));if(roundIndex<0)roundIndex=s.rounds.length-1;return}
  if(k==='pre'){stageView='bracket';roundIndex=0;return}
  if(k==='qualifier'||k==='groups'||k==='league'){
    let i=s.tables.findIndex(t=>t.stage===k&&t.ids.includes(s.club));
    if(i===-1)i=s.tables.findIndex(t=>t.stage===k);
    if(i<0)return;
    tableIndex=i;stageView='tables'
  }else stageView=k;
  roundIndex=-1
}
function tableMarkup(s,api=Tour){
  const t=s.tables[tableIndex],rows=api.tableRows(s.mode,tableIndex);
  const group=t.stage==='qualifier'&&kindOf(s.mode)==='club'?'campionato':'girone';
  let note=t.qualify?(t.qualify===1?'Si qualifica la prima classificata':'Si qualificano le prime '+t.qualify)+' di ogni '+group+'.':'3 punti per vittoria, 1 per pareggio.';
  if(t.extra)note+=' Passa'+(t.extra===1?' anche la migliore '+(['','seconda','terza','quarta'][t.qualify]):'no anche le migliori '+t.extra+' '+(t.qualify===2?'terze':'seconde'))+'.';
  if(t.complete&&t.qualify)note=(t.qualified.length===1?'Qualificata':'Qualificate')+' · '+t.qualified.map(id=>CLUBS[id].name).join(', ');
  if(s.modern&&s.mode==='world'&&t.stage==='groups')note='Prima agli ottavi · seconda e terza allo spareggio · quarta eliminata.';
  if(s.finalSize===40&&t.stage==='qualifier')note=t.complete?'Qualificate · '+t.qualified.map(i=>CLUBS[i].name).join(', '):'Quattro gironi per area. Contano il piazzamento e le medie per gara.';
  if(s.bestSeconds&&t.stage==='groups')note+=' Migliori seconde al turno decisivo · '+s.bestSeconds.map(i=>CLUBS[i].name).join(', ');
  if(t.stage==='league'&&s.modern)note='Le prime quattro si qualificano per i playoff.';
  if(t.stage==='qualifier'&&s.inter&&s.inter.some(i=>t.ids.includes(i)))note+=' · Agli spareggi: '+s.inter.filter(i=>t.ids.includes(i)).map(i=>CLUBS[i].name).join(', ');
  const selector=s.tables.length>1?select('tableSel','Girone o campionato',s.tables.flatMap((v,i)=>(!s.worldLegs&&!s.modern)||t.stage===v.stage?[[i,stageName[v.stage]+' · '+v.name]]:[]),tableIndex):'<h3>'+t.name+'</h3>';
  return `<div class="panel tableBox">${selector}<table class="standings"><thead><tr><th>#</th><th>Squadra</th><th>G</th><th>V</th><th>N</th><th>P</th><th class="extra">PF</th><th class="extra">PS</th><th>Diff.</th><th>Pt</th></tr></thead><tbody>${rows.map((r,i)=>`<tr class="${r.id===s.club?'marked':''} ${t.qualified.includes(r.id)?'qualified':''}"><td>${i+1}</td><td><div class="teamCell">${tiny(r.id)}</div></td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td class="extra">${r.gf}</td><td class="extra">${r.ga}</td><td>${r.gf-r.ga}</td><td><strong>${r.pts}</strong></td></tr>`).join('')}</tbody></table><p class="note">${note}</p>${t.extra?action(api===Tour?'wildcards':'car:wildcards',icon('scorers')+' Confronta le migliori '+(['','seconde','terze','quarte'][t.qualify]),'compareBtn'):''}</div>`
}
function fixture(s,m,j,i,pair=false){
  const team=(id,reverse)=>pair?tiny(id):reverse?CLUBS[id].code+crest(id):crest(id)+CLUBS[id].code;
  const detail=m.pens?'Rig. '+m.pens.join('–'):m.series?(m.playout?'Playout ':'Serie ')+m.series:m.firstLeg&&m.score?'Tot. '+(m.score[0]+m.firstLeg[0])+'–'+(m.score[1]+m.firstLeg[1]):'';
  return action((page==='career'?'car:result:'+j+'-':'report:'+j+':')+i,`<span>${team(m.a,true)}</span><b>${m.score?m.score.join(' – ')+(detail?'<small style="display:block;font-size:10px">'+detail+'</small>':''):'VS'}</b><span>${team(m.b,false)}</span>`,(pair?'pairRow':'fixture')+(m.a===s.club||m.b===s.club?' highlight':''),'aria-label="'+CLUBS[m.a].name+' '+(m.score?m.score.join(' a '):'contro')+' '+CLUBS[m.b].name+'" '+(m.score?'title="Vedi referto"':'disabled'))
}
function bracket(s){
  return '<div class="panel brackets"><h3>Tabellone</h3>'+s.rounds.map((r,j)=>r.knockout&&(!s.modern||!s.rounds[roundIndex]?.inter||r.inter)?'<section><h4>'+r.name+'</h4>'+ (r.matches.map((m,i)=>fixture(s,m,j,i,true)).join('')||'<p>Da definire</p>')+(r.byes?.length?'<p>Passaggio diretto · '+r.byes.map(id=>CLUBS[id].name).join(', ')+'</p>':'')+'</section>':'').join('')+'</div>'
}
function calendar(s){
  const list=s.rounds.map((r,i)=>[i,r]).filter(([j,r])=>stageView==='bracket'?r.knockout&&(!s.modern||!!r.inter===!!s.rounds[roundIndex]?.inter):r.matches.some(m=>m.tableIndex===tableIndex));
  if(!list.length)return '';
  if(!list.some(([j])=>j===roundIndex))roundIndex=list.find(([,r])=>r.matches.some(m=>!m.score&&(r.knockout||m.tableIndex===tableIndex)))?.[0]??list.at(-1)[0];
  const r=s.rounds[roundIndex], matches=r.matches.map((m,i)=>[m,i]).filter(([m])=>r.knockout||m.tableIndex===tableIndex);
  const tHalf=(s.tables[tableIndex]?.ids.length||1)-1;
  const bye=r.byes?.filter(id=>r.knockout||s.tables[tableIndex]?.ids.includes(id))||[];
  return `<div class="panel calendar"><h3>Calendario</h3>${select('roundSelect','Turno',list.map(([i,round])=>[i,s.mode==='clubworld'&&s.worldLegs&&round.stage==='qualifier'?((i<tHalf?'Andata':'Ritorno')+' · '+(i+1)+'/'+(tHalf*2)):round.name]),roundIndex)}
    ${matches.map(([m,i])=>fixture(s,m,roundIndex,i)).join('')||'<p>Abbinamenti da definire.</p>'}
    ${bye.length?'<p>Riposa · '+bye.map(id=>CLUBS[id].city).join(', ')+'</p>':''}
    ${matches[0]?.[0].score?'<p>Seleziona un risultato per il referto.</p>':''}</div>`
}
function ranks(){
  const s=Tour.get(ranking);
  if(!s)return goHub(hubKind);
  const pair=getPair(ranking),k=s.mode,win=s.done&&s.winner===s.club;
  const tabs=[...(s.tables.length?['tables']:[]),...(s.rounds.some(r=>r.knockout)?['bracket']:[])];
  if(roundIndex===null){
    const r=s.rounds[s.done?s.rounds.length-1:s.round];
    tableIndex=s.tables.map((t,i)=>t.ids.includes(s.club)?i:-1).filter(n=>n>=0).at(-1)??0;
    stageView=r.knockout?'bracket':'tables';
    roundIndex=s.done?s.rounds.length-1:s.round
  }
  let copy=s.done?(win?'Hai vinto il torneo':'Vincitore')+' · '+CLUBS[s.winner].name:fixtureTitle(s,Tour.next(k));
  let label=s.done?(win?'Campione':CLUBS[s.club].name):CLUBS[s.club].city+' <i>vs</i> '+CLUBS[pair[1]].city;
  let actions=s.done?prim('setup:'+k,'Nuova edizione','cup'):prim('playmode:'+k,'Gioca ora')+sec('simulate','Simula','sim');
  const importBtns=s.done&&k==='league'&&Tour.canReuse('continental',s.club,s.rules)?'<div class="followLeague"><p>Usa questa classifica per le qualificazioni</p>'+sec('qualify:continental','Coppa continentale','cup')+sec('qualify:clubworld','Mondiale per club','globe')+'</div>':'';
  const last=s.rounds[s.lastHumanRound??0];
  const where=s.modern&&!s.order.includes(s.club)?'Non qualificato':last.stage==='qualifier'?'Qualificazione mancata':last.stage==='groups'?'Eliminazione ai gironi':'Ultimo turno · '+last.name;
  const extra=s.done&&!win&&k!=='league'?'<span class="rankNote">'+where+'</span>':'';
  const saved=Tour.saved(k);
  const body=`<div class="seasonTools"><div>${action('hub:'+hubKind,icon('globe')+' Tutti i tornei')}${tool('format:'+k+':1','Regolamento','book')}</div>${saved.length>1?select('seasonSel','Tornei salvati',saved.map(v=>[v.club,scope(k,v.club)+' · '+CLUBS[v.club].city]),s.club):''}</div>
    <div class="summary panel">${crest(s.club)}<div><span>${copy}</span><h3>${label}</h3>${extra}${pointStrip(s.rules)}</div><div class="actions">${actions}</div></div>
    ${importBtns}${worldNav(s,'stage')}
    <div class="columns"><div class="standCol">${stageView==='tables'?tableMarkup(s):bracket(s)}</div>
    <div class="calendarCol">${calendar(s)}${sec('scorer:'+k,'Classifica marcatori','scorers')}${s.done?'':sec('setup:'+k,'Nuova edizione','cup')}</div></div>`;
  panelPage(compName(k,s.club),!s.worldLegs&&!s.modern&&tabs.length>1?navtabs(tabs,stageView,'stage'):'',body);
  $('.page').classList.add('seasonPage');
  if($('#roundSelect'))$('#roundSelect').onchange=e=>{roundIndex=+e.target.value;ranks()};
  if($('#tableSel'))$('#tableSel').onchange=e=>{tableIndex=+e.target.value;roundIndex=-1;ranks()};
  if($('#seasonSel'))$('#seasonSel').onchange=e=>showSeason(k,+e.target.value);
}
function simulate(){
  const s=Tour.get(ranking),[a,b]=getPair(ranking);
  openBox('Simula incontro',`<p>${CLUBS[a].name} contro ${CLUBS[b].name}. La simulazione vale per la classifica e fa avanzare il torneo.</p><div class="rowButtons">${sec('close','Annulla')+prim('simOK','Simula','sim')}</div>`,'compact')
}
function simOK(){
  const s=Tour.get(ranking),m=Tour.next(ranking),j=s.round,i=s.rounds[j].matches.indexOf(m);
  closeBox();Tour.simNext(ranking,prefs.duration);roundIndex=null;ranks();
  const after=Tour.get(ranking);
  const cheer=Gala.milestones(after,j);
  recap(after.rounds[j].matches[i],(cheer?Gala.celebration(s.club,cheer,after.done):'')+'<p class="simulationNote">'+(after.done?(after.winner===s.club?'Hai vinto il torneo!':'Vincitore · '+CLUBS[after.winner].name):'Prossimo turno · '+fixtureTitle(after,Tour.next(ranking)))+'</p>');
  window.scrollTo(0,0)
}


let scorePage=0,scoreSearch='',scorerTeam='all';
function leaders(){
  scorePage=0;scoreSearch='';scorerTeam='all';
  const saves=Tour.saved(filter),current=Tour.get(filter);
  const links=select('leaderMode','Competizione',[['all','Tutte le competizioni'],['quick',names.quick],...modes.map(k=>[k,scoreTitle(k)])],filter)+(saves.length>1?select('leaderSave','Edizione',saves.map(s=>[s.club,scope(filter,s.club)+' · '+CLUBS[s.club].city]),current.club):'');
  let results=Tour.scorers(filter);
  let teamOptions=unique(results.map(r=>r.team)).sort((a,b)=>CLUBS[a].name.localeCompare(CLUBS[b].name,'it'));
  const emptyBtn=filter==='quick'||filter==='all'?prim('nav:play','Gioca ora'):current?prim('open:'+filter,'Vai al torneo'):prim('setup:'+filter,'Nuovo torneo');
  const top=results[0];
  const body=top?`<div class="columns leaderCols"><div class="panel"><div class="filters"><label class="searchBox">${icon('search')}<input type="search" id="scoreQuery" placeholder="Cerca marcatore" aria-label="Cerca marcatore"></label>${select('leaderTeam','Squadra',[['all','Tutte le squadre'],...teamOptions.map(i=>[i,CLUBS[i].name])],'all')}</div>
    <div id="leaderList"></div><p class="note">La classifica segue i punti segnati. La colonna “Gol” indica le reti dalla metà avversaria, “Dist.” quelle dalla propria metà campo.</p></div>
    <div class="firstCol"><div class="panel first"><h4>Miglior marcatore</h4>${crest(top.team)}<h2>${CLUBS[top.team].players[top.player].name}</h2><p>${CLUBS[top.team].name} · ${top.points} pt</p></div>
    ${current&&modes.includes(filter)?sec('open:'+filter,'Torna al torneo','cup'):filter==='quick'&&current?.last?sec('lastQuick','Ultima partita','book'):''}</div></div>`:empty('scorers','Chi segnerà per primo?','Al fischio finale qui troverai gol, tiri da lontano, mete e punti di ogni giocatore.',emptyBtn);
  panelPage('Marcatori','<div class="filters leaderFilters">'+links+'</div>',body);
  $('#leaderMode').onchange=e=>{filter=e.target.value;leaders()};
  if($('#leaderSave'))$('#leaderSave').onchange=e=>{Tour.select(filter,+e.target.value);leaders()};
  if(!top)return;
  $('#scoreQuery').oninput=e=>{scoreSearch=e.target.value;scorePage=0;drawLeaders()};
  $('#leaderTeam').onchange=e=>{scorerTeam=e.target.value;scorePage=0;drawLeaders()};
  drawLeaders()
}
function drawLeaders(){
  const source=Tour.scorers(filter).map((r,i)=>({...r,rank:i+1})).filter(r=>(scorerTeam==='all'||r.team===+scorerTeam)&&norm(CLUBS[r.team].players[r.player].name).includes(norm(scoreSearch)));
  const start=scorePage*12,rs=source.slice(start,start+12);
  $('#leaderList').innerHTML=rs.length?`<table class="scoring"><thead><tr><th>#</th><th>Giocatore</th><th>Club / Naz.</th><th>Gol</th><th>Dist.</th><th>Mete</th><th>Pt</th></tr></thead><tbody>${rs.map(r=>`<tr><td>${r.rank}</td><td><strong>${CLUBS[r.team].players[r.player].name}</strong></td><td><div class="teamCell">${tiny(r.team)}</div></td><td>${r.goals}</td><td>${r.long}</td><td>${r.td}</td><td><strong>${r.points}</strong></td></tr>`).join('')}</tbody></table>
  <div class="pager">${action('moreScores:-1','Precedenti','',scorePage?'':'disabled')}<span>${start+1}–${start+rs.length} di ${source.length}</span>${action('moreScores:1','Successivi','',start+rs.length===source.length?'disabled':'')}</div>`:'<div class="noneFound"><p>Nessun marcatore corrisponde alla ricerca.</p></div>';
}


function wildcards(api=Tour,k=ranking){
  const s=api.get(k),t=s.tables[tableIndex];
  const type=['','seconde','terze','quarte'][t.qualify];
  const rows=s.tables.map((v,i)=>v.stage===t.stage?api.tableRows(s.mode,i)[v.qualify]:null).filter(r=>r?.p>0).sort(api.compareRates);
  const fmtAvg=x=>x.toFixed(2).replace('.',',');
  const expl=t.extra===1?'Un posto disponibile.':t.extra+' posti disponibili.';
  const location=t.complete?'Classifica finale':'Classifica provvisoria';
  const label=expl+' Conta la media dei punti in classifica. A parità si confrontano le medie per gara di differenza punti, punti segnati e vittorie.';
  const list=rows.length?'<table class="standings"><thead><tr><th>#</th><th>Squadra</th><th>G</th><th>Pt</th><th>Diff./G</th><th>Pt/G</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(r.id===s.club?'marked ':'')+(i<t.extra?'qualified':'')+'"><td>'+(i+1)+'</td><td><div class="teamCell">'+tiny(r.id)+'</div></td><td>'+r.p+'</td><td>'+r.pts+'</td><td>'+fmtAvg((r.gf-r.ga)/r.p)+'</td><td>'+fmtAvg(r.pts/r.p)+'</td></tr>').join('')+'</tbody></table>':'<p>Il confronto sarà disponibile dopo la prima giornata.</p>';
  openBox('Migliori '+type,'<p>'+label+'</p><h4>'+location+'</h4>'+list+'<div class="rowButtons">'+prim('close','Fatto','check')+'</div>','pickbox')
}
