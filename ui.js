'use strict';
const $=s=>document.querySelector(s), modal=$('#modal'), stage=$('#stage');
const icons={
  play:'<path fill="currentColor" stroke-width="1" d="M5 3.8Q5 2 6.6 3L20 11q1.6 1 0 2L6.6 21q-1.6 1-1.6-.8Z"/>',
  pause:'<path stroke-width="4" d="M7.5 5v14m9-14v14"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  check:'<path stroke-width="3" d="m4 12 5 5L20 6"/>',
  game:'<path d="M7 5h10q4 0 5 11c0 3-2.5 4-4.5 2l-2.2-2.5H8.7L6.5 18C4.5 20 2 19 2 16Q3 5 7 5Z"/><path d="M6 10.5h4m-2-2v4m7-1h.1m3-2h.1" stroke-width="2.3"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 116 0c0 2-3 2-3 5m0 3h.01"/>',
  settings:'<path d="m9.5 4 .6-2h3.8l.6 2 2 .9 2-.9 2.3 2.4-.8 2 .9 2L23 11v3l-2.2.6-.9 1.8.8 2-2.4 2.3-2-.9-1.9.8-.6 2h-3.6l-.6-2-2-.9-2 .8-2.4-2.3.8-2-.9-1.9L1 13.8v-3.6l2-.5.9-2L3.2 6l2.4-2.4 2 .9z" transform="translate(1 1) scale(.91)"/><circle cx="12" cy="12" r="3.3"/>',
  sound:'<path d="m3 9 4.5 0L13 4v16l-5.5-5H3zm13-1a6 6 0 010 8m3-11a10 10 0 010 14"/>',
  mute:'<path d="m3 9 4.5 0L13 4v16l-5.5-5H3zm14 1 5 5m0-5-5 5"/>',
  shuffle:'<path d="M3 6h2c7 0 6 12 13 12h3m-3-3 3 3-3 3M3 18h2q2.5 0 4.5-3.2M14.5 9.2Q16.5 6 19 6h2m-3-3 3 3-3 3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  level:'<path stroke-width="3.6" stroke-linecap="butt" d="M5 20v-6m7 6V9m7 11V4"/>',
  quick:'<path d="M14 2 3.5 14h7L9 22l11.5-13h-8z" fill="currentColor" stroke-width="1"/>',
  league:'<path d="M3.5 5 12 2l8.5 3v6q0 7-8.5 11Q3.5 18 3.5 11z"/><path fill="currentColor" stroke="none" d="m12 6 1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.6-3.2 1.6.6-3.5-2.5-2.5 3.5-.5z"/>',
  cup:'<path d="M6 3h12v4q0 8-6 8T6 7Zm0 2H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v4m-4 2h8m-6 0v-2h4v2"/>',
  scorers:'<path d="M5 20V10h5v10m0-10V4h5v16m0-7h5v7M2 20h20"/>',
  teams:'<path d="M2 20v-2a5 5 0 015-5h4a5 5 0 015 5v2m1-16a4 4 0 010 7m1 3a5 5 0 014 5v1"/><circle cx="9" cy="7" r="4"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M1 12h6m10 0h6M12 1v6m0 10v6"/>',
  pass:'<path d="m2 12 20-9-8 19-4-8zM10 14 22 3"/>',
  sprint:'<path d="m7 5 7 7-7 7m7-14 7 7-7 7M2 9l3 3-3 3"/>',
  home:'<path d="m2 11 10-8 10 8M5 9v12h5v-7h4v7h5V9"/>',
  ball:'<circle cx="12" cy="12" r="10"/><path d="M3 8q9 7 11-5M4 18q3-7 10-6t8-2M14 12q-1 6 3 8"/>',
  edit:'<path d="m17 3 4 4L8 20l-5 1 1-5zM14 6l4 4"/>'
};
function icon(k){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'}
const names={friendly:'Amichevole club',testnat:'Amichevole nazionale',play:'Gioca',career:'Carriera',rank:'Competizioni',scorers:'Marcatori',teams:'Squadre',history:"Albo d’oro",all:'Tutte le competizioni',quick:'Partita rapida',league:'Campionato',cup:'Coppa nazionale',continental:'Coppa continentale',clubworld:'Mondiale per club',nations:'Coppa continentale',world:'Mondiale per nazionali',club:'Club',nation:'Nazionali',game:'Partite',bracket:'Tabellone',tables:'Classifiche'};
const diff=['Facile','Normale','Pro'],modes=['league','cup','continental','clubworld','nations','world'];
const kindOf=k=>['nations','world','testnat'].includes(k)?'nation':'club';
const scope=(k,id)=>['league','cup'].includes(k)?CLUBS[id].country:['nations','continental'].includes(k)?REGIONS[CLUBS[id].region]:'Mondo';
const compName=(k,id)=>k==='continental'&&CLUBS[id].region==='EU'?'Champions League':k==='nations'?Season.cupName(id):names[k]+(['league','cup','continental','nations'].includes(k)?' · '+scope(k,id):'');
const home=$('#shell'),header=$('#head'), arena=$('#arena');
let prefs={a:0,b:1,rules:"hybrid",sound:true,view:3,difficulty:1,duration:120};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('voltball.ui.v1')))}catch{}
const persist=()=>{try{localStorage.setItem('voltball.ui.v1',JSON.stringify(prefs))}catch{}};
let page='play',mode='quick',ranking='',filter='all',roundIndex=null,clubId=prefs.a,choice,chosenSide=0,formClub,variant;
let hubKind='club',stageView='tables',tableIndex=0,formRules=prefs.rules,formMode='league',reuse=false;
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const dot='<span class="slashes" aria-hidden="true"></span>';
const action=(a,text,cls='',attrs='')=>`<button type="button" class="${cls}" data-act="${a}" ${attrs}>${text}</button>`;
const tool=(a,title,k,cls='')=>action(a,icon(k),'tool '+cls,`aria-label="${title}" title="${title}"`);
const soundButton=()=>tool('sound',prefs.sound?'Disattiva audio':'Attiva audio',prefs.sound?'sound':'mute');
const linkLogo=()=>action('nav:play','<img src="volt.svg" alt=""><b>VOLT<span>BALL</span></b>','brand','aria-label="Voltball, gioca"');
const prim=(a,label,k='play')=>action(a,(k?icon(k):'')+'<span>'+label+'</span>','btn primary');
const sec=(a,label,k='')=>action(a,(k?icon(k):'')+'<span>'+label+'</span>','btn secondary');
const padname=(id)=>CLUBS[id].kind==='nation'?`<span class="clubname"><span>${REGIONS[CLUBS[id].region]}</span><b>${CLUBS[id].country}</b></span>`:`<span class="clubname"><span>${CLUBS[id].city}</span> <b>${CLUBS[id].mascot}</b></span>`;
const tiny=(id)=>crest(id)+'<strong class="desktopName">'+CLUBS[id].name+'</strong><strong class="mobileName">'+CLUBS[id].code+'</strong>';
const navtabs=(keys,active,a)=>`<div class="tabs">${keys.map(k=>action(a+':'+k,names[k],k==active?'active':'','aria-pressed="'+(k==active)+'"')).join('')}</div>`;
const tabnames=['play','career','rank','scorers','teams'];
let msgId;
function notice(message){
  const n=$('#alert');n.textContent=message;n.hidden=false;clearTimeout(msgId);msgId=setTimeout(()=>n.hidden=true,3200)
}
function openBox(title,body,cls='',locked=false){
  modal.className=cls;
  modal.dataset.locked=locked?'true':'false';
  modal.innerHTML=`<div class="boxinner"><div class="boxhead"><h2 id="modalHeading">${title}</h2>${locked?'':tool('close','Chiudi','close')}</div>${body}</div>`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function closeBox(){if(modal.open)modal.close()}
modal.addEventListener('cancel',e=>{e.preventDefault();if(modal.dataset.locked==='true'){if(Match.paused())Match.resume()}else closeBox()});
modal.addEventListener('click',e=>{if(e.target===modal&&modal.dataset.locked!=='true')closeBox()});
function renderHeader(){
  header.innerHTML=linkLogo()+'<nav aria-label="Menu principale">'+tabnames.map(p=>action('nav:'+p,names[p],page===p?'on':'',page===p?'aria-current="page"':'')).join('')+'</nav><div class="tools">'+tool('help','Comandi di gioco','game')+soundButton()+tool('settings','Impostazioni','settings')+'</div>';
}
function nav(p){
  page=p;closeBox();
  renderHeader();
  document.body.classList.toggle('lobby',p==='play');
  if(p==='play'){mode='quick';lobby()}else if(p==='career'){Career.page()}else if(p==='rank'){if(ranking)ranks();else hub()}else if(p==='scorers')leaders();else teams();
  window.scrollTo(0,0);
}
function getPair(k){
  if(k==='career')return Career.next()?.pair;
  if(k==='quick')return [prefs.a,prefs.b];
  const s=Tour.get(k),f=Tour.next(k);
  return f?[s.club,f.a===s.club?f.b:f.a]:null;
}
function matchup(pair,editable){
  const [a,b]=pair;
  const club=(id,n)=>action('picks:'+n,crest(id)+padname(id),'heroClub',editable?'aria-label="Modifica '+CLUBS[id].name+'"':'disabled');
  return `<div class="matchup">${club(a,0)}<i>VS</i>${club(b,1)}</div>`;
}

icons.globe='<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12h20M4 6.5c4 2 12 2 16 0M4 17.5c4-2 12-2 16 0"/>';
icons.search='<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>';
icons.book='<path d="M12 5Q6 2 2 4v15q4-2 10 1 6-3 10-1V4q-4-2-10 1Zm0 0v15"/>';
icons.sim='<path d="M3 5v14l9-7zM12 5v14l9-7z" fill="currentColor"/>';
function lobby(){
  const cards=[['nav:career','quick','league','Carriera',Career.caption()],['hub:club','league','league','Club','400 club · 26 Paesi'],['hub:nation','cup','globe','Nazionali','128 squadre · 6 continenti']].map(([a,k,ic,title,sub])=>action(a,`<span class="art"></span><span class="cardBody">${icon(ic)}<b>${title}</b><span>${sub}</span></span>`,'modeCard '+k+(k==='quick'?' chosen':''))).join('');
  stage.innerHTML=`<section class="lobbyView quick"><div class="backdrop"></div><div class="hero"><div class="heroContent">
    ${action('settings',dot+'<b>5 contro 5 · '+prefs.view+'D</b><i></i>'+icon('clock')+prefs.duration/60+' min<i></i>'+icon('level')+diff[prefs.difficulty],'meta','title="Opzioni di partita"')}
    <h1 class="heroTitle"><span>Partita</span> <em>rapida</em></h1>
    ${action('showRules',pointStrip(prefs.rules)+icon('help'),'scoreLink','title="Regole e punteggio"')}
    ${matchup([prefs.a,prefs.b],true)}<div class="actions">${prim('launch','Gioca ora')+sec('simQuick','Simula','sim')+tool('picks:0','Cambia squadre','shuffle','changeTeams')}</div></div></div>
    <div class="modes" role="group" aria-label="Modalità di gioco">${cards}</div></section>`;
}
const select=(id,aria,options,current)=>'<div class="selectWrap"><select id="'+id+'" aria-label="'+aria+'">'+options.map(([k,label])=>'<option value="'+k+'" '+(String(k)===String(current)?'selected':'')+'>'+label+'</option>').join('')+'</select></div>';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const unique=arr=>[...new Set(arr)];
let picker={};
function startPicker(context,id,reset=true){
  if(reset){
    picker={context,selected:id,kind:CLUBS[id].kind,region:'',country:'',query:'',index:0};
    picker.index=Math.floor(CLUBS.filter(t=>t.kind===picker.kind).findIndex(t=>t.id===id)/pageSize());
  }
  showPicker();
}
function pageSize(){return picker.context==='teams'?12:8}
function showPicker(){
  const {context,kind,selected}=picker;
  const teamPage=context==='teams',setup=context==='setup',isQuick=context==='quick';
  const selector=setup||context==='career'?'':navtabs(['club','nation'],kind,'picktype');
  const top=isQuick?'<div class="chooseSides">'+choice.map((c,i)=>action('side:'+i,'<span>'+(i?'Avversario':'La tua squadra')+'</span><b>'+crest(c)+'<span>'+CLUBS[c].city+'</span></b>',chosenSide===i?'current':'')).join('')+'</div>':'';
  const html=`<div class="choosePanel">${top}<div class="browseLine">${selector}<label class="searchBox">${icon('search')}<input type="search" autocomplete="off" id="teamQuery" aria-label="Cerca squadra" placeholder="Cerca squadra o Paese"></label></div><div class="filters"></div><div id="teamResults"></div></div>`;
  if(teamPage)panelPage('Squadre','<span class="catalogueCount">400 club &nbsp; / &nbsp; 128 nazionali</span>','<div class="columns teamCols"><div class="panel selectClub">'+html+'</div><section class="panel roster" id="roster"></section></div>');
  else openBox(context==='career'?(kind==='club'?'Scegli il club':'Scegli la nazionale'):setup?names[formMode]:'Cambia squadre',html+'<div class="rowButtons">'+(isQuick?sec('swap','Inverti','shuffle')+prim('useTeams','Conferma','check'):sec('close','Annulla')+prim(context==='career'?'car:choose':'nextSetup','Conferma','check'))+'</div>','pickbox worldpicker');
  const search=$('#teamQuery');search.value=picker.query;
  search.oninput=()=>{picker.query=search.value;picker.index=0;updateGrid()};
  drawFilters();updateGrid();
  if(teamPage)drawRoster();
}
function drawFilters(){
  const pool=CLUBS.filter(t=>t.kind===picker.kind&&(!picker.region||t.region===picker.region));
  const countries=unique(pool.map(t=>t.country)).sort((a,b)=>a.localeCompare(b,'it'));
  $('.filters').innerHTML=select('regionSel','Continente',[['','Tutti i continenti'],...Object.entries(REGIONS)],picker.region)+(picker.kind==='club'?select('countrySel','Paese',[['','Tutti i Paesi'],...countries.map(c=>[c,c])],picker.country):'');
  $('#regionSel').onchange=e=>{picker.region=e.target.value;picker.country='';picker.index=0;drawFilters();updateGrid()};
  if($('#countrySel'))$('#countrySel').onchange=e=>{picker.country=e.target.value;picker.index=0;updateGrid()};
}
function updateGrid(){
  const {kind,query,region,country,selected,context}=picker;
  let found=CLUBS.filter(t=>t.kind===kind&&(!region||t.region===region)&&(!country||t.country===country)&&norm([t.name,t.country,t.city,t.code,t.mascot].join(' ')).includes(norm(query)));
  const size=pageSize(),start=picker.index*size,visible=found.slice(start,start+size);
  const show=visible.map(c=>action('pick:'+c.id,crest(c.id)+'<span class="cardLabel">'+(kind==='club'?c.city:c.country)+'</span><small>'+(kind==='club'?c.mascot+' · '+(c.tier||'A'):REGIONS[c.region])+'</small>',selected===c.id?'active':'','aria-label="'+c.name+'" aria-pressed="'+(selected===c.id)+'"')).join('');
  const chosen=CLUBS[selected];
  const selectedLine=context==='setup'||context==='career'?'<div class="currentTeam">'+crest(chosen.id)+'<strong>'+chosen.name+'</strong> · '+(context==='career'?(kind==='club'?chosen.country:REGIONS[chosen.region]):scope(formMode,chosen.id))+'</div>':'';
  $('#teamResults').innerHTML=(show?'<div class="clubGrid worldGrid">'+show+'</div>':'<div class="noneFound"><p>Nessun risultato.</p>'+sec('resetPick','Azzera filtri')+'</div>')+
    (show?'<div class="pager">'+action('browse:-1','Precedenti','',start===0?'disabled':'')+'<span>'+(start+1)+'–'+(start+visible.length)+' di '+found.length+'</span>'+action('browse:1','Successive','',start+size>=found.length?'disabled':'')+'</div>':'')+selectedLine;
}
function drawRoster(){
  const c=CLUBS[clubId],scored=Tour.scorers('all');
  $('#roster').innerHTML=`<div class="clubIntro">${crest(c.id)}<div><h2>${c.name}</h2><p>${c.kind==='club'?c.country+' · ':''}${REGIONS[c.region]}</p></div></div>
    <table><thead><tr><th>N°</th><th>Giocatore</th><th>Gol</th><th>Mete</th><th>Pt</th></tr></thead><tbody>${c.players.map((p,i)=>{
      const r=scored.find(g=>g.team===clubId&&g.player===i);
      return '<tr><td>'+p.number+'</td><td><strong>'+p.name+'</strong>'+(i===0?'<small>Portiere</small>':'')+'</td><td>'+(r?r.goals+r.long:0)+'</td><td>'+(r?.td||0)+'</td><td>'+(r?.points||0)+'</td></tr>'}).join('')}</tbody></table>
      <div class="rowButtons">${sec('clubHub','Competizioni','cup')+prim('useClub','Partita rapida')}</div>`;
}
function teams(){startPicker('teams',clubId)}
function usePick(id){
  const ctx=picker.context;picker.selected=id;
  if(ctx==='quick'){
    if(choice[1-chosenSide]===id)choice.reverse();else choice[chosenSide]=id;
    const buttons=modal.querySelectorAll('.chooseSides button');
    choice.forEach((c,i)=>buttons[i].querySelector('b').innerHTML=crest(c)+'<span>'+CLUBS[c].city+'</span>');
  }else if(ctx==='teams'){clubId=id;drawRoster()}
  else if(ctx==='setup')formClub=id;
  updateGrid()
}
function settings(){
  const group=(name,title,entries,selected)=>'<h4>'+title+'</h4><div class="optionRow">'+entries.map(([key,label])=>action('pref:'+name+':'+key,label,selected==key?'active':'','aria-pressed="'+(selected==key)+'"')).join('')+'</div>';
  openBox('Impostazioni',group('view','Visuale',[[3,'Arena 3D'],[2,'Tattica 2D']],prefs.view)+group('duration','Durata partita',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']],prefs.duration)+group('difficulty','Difficoltà avversari',diff.map((d,i)=>[i,d]),prefs.difficulty)+scorePicker('defaultRule',prefs.rules)+'<p class="note">Il punteggio scelto vale per le partite rapide e come proposta per i nuovi tornei. La carriera mantiene il punteggio e la durata scelti all’inizio.</p>'+group('sound','Effetti sonori',[[1,'Attivi'],[0,'Disattivati']],+prefs.sound)+'<div class="rowButtons">'+(document.fullscreenEnabled?sec('fullscreen',document.fullscreenElement?'Esci da schermo intero':'Schermo intero','full'):'')+prim('close','Fatto','check')+'</div>','compact');
}
function help(fromPause=false){
  const rules=fromPause?activeRules(mode):prefs.rules;
  openBox('Come si gioca',`<p>Attacchi verso destra. Segui il giocatore in verde. Il portiere si muove da solo.</p>
    ${howToScore(rules)}
    <div class="padGuide"><strong>Joypad · Xbox / PlayStation</strong><small id="padStatus">${Joypad.status()}</small>
Levetta sinistra o croce direzionale per muoverti e mirare.<br>
<b>A / ✕</b> Tiro o contrasto　<b>X / □</b> Passaggio o cambio<br>
<b>RT / R2</b> Scatto　<b>Menu / Options</b> Pausa e ripresa
<small>Nei menu usa su e giù per spostarti, sinistra e destra per cambiare valore, A / ✕ per confermare e B / ○ per tornare indietro. Puoi usare anche LB / L1 per passare e RB / R1 per scattare.</small></div>
    <div class="helpRows">${[['game','Movimento','Usa il joystick virtuale per dribblare.','Frecce / WASD'],['target','Tiro o contrasto','Mira in alto o in basso. In difesa, intervieni vicino alla palla.','Spazio'],['pass','Passaggio o cambio','Indica il compagno con la direzione. In difesa, cambia giocatore.','X'],['sprint','Scatto','Tieni premuto per correre con la palla in mano, finché hai energia.','Maiusc'],['pause','Pausa','Tocca il pulsante in alto.','Esc / P']].map(([ic,t,d,k])=>'<div>'+icon(ic)+'<div><strong>'+t+'</strong><span>'+d+'</span></div><kbd>'+k+'</kbd></div>').join('')}</div>
    <div class="rowButtons">${prim(fromPause?'pausemenu':'close',fromPause?'Torna alla pausa':'Ho capito','check')}</div>`,'compact',fromPause)
}
function showRules(){
  openBox('Come si segna',scorePicker('instantRule',prefs.rules)+howToScore(prefs.rules)+'<p class="note">Nelle partite a eliminazione diretta, in caso di pareggio si giocano 20 secondi di supplementari. Se la parità persiste si va ai rigori.</p><div class="rowButtons">'+sec('help','Comandi','game')+prim('close','Fatto','check')+'</div>','compact')
}
function panelPage(title,bar,body){
  stage.innerHTML='<section class="page"><div class="pageHeading"><h1>'+title+'</h1>'+bar+'</div>'+body+'</section>';
}
function empty(iconKey,title,desc,btn=''){
  return '<section class="blank panel">'+icon(iconKey)+'<h2>'+title+'</h2><p>'+desc+'</p>'+btn+'</section>';
}
function goalList(goals){
  return '<div class="goalList">'+(goals.map(g=>'<div><time>'+fmt(g.time)+'</time>'+crest(g.team)+'<strong>'+(g.playerName||CLUBS[g.team].players[g.player].name)+'</strong><span>'+(g.type==='long'?'Distanza':scoreName[g.type]||'Gol')+'</span><b>+'+(g.points||1)+'</b></div>').join('')||'<p>Nessuna segnatura.</p>')+'</div>';
}
function recap(m,sub=''){
  openBox('Referto',`<div class="finalScore">${crest(m.a)}${CLUBS[m.a].code}<b>${m.score.join(' – ')}</b>${CLUBS[m.b].code}${crest(m.b)}</div><p class="recapTeams">${CLUBS[m.a].name} · ${CLUBS[m.b].name}</p>${m.pens?'<h3>Rigori · '+m.pens.join(' – ')+'</h3>':''}${sub}${goalList(m.goals)}<div class="rowButtons">${prim('close','Fatto','check')}</div>`,'compact')
}
