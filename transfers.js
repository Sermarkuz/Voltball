/* Voltball · Rose e mercato. La carriera salva solo le rose modificate. */
(() => {
'use strict';
const roles=['Portiere','Difensore','Ala','Ala','Punta'];
const slots=['Portiere','Difesa','Fascia alta','Fascia bassa','Attacco'];
const maxSize=12, pageSize=10;
const byRating=(a,b)=>b.rating-a.rating || a.age-b.age || a.uid.localeCompare(b.uid);
const keeper=p=>p.role===roles[0];
const intFmt=new Intl.NumberFormat('it-IT');
const money=v=>intFmt.format(v)+' €';
const shortFmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
const short=v=>v<1e6?intFmt.format(v/1000)+' mila €':shortFmt.format(v/1e6)+' mln €';
const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
const hash=t=>{let h=2166136261;for(const k of t)h=Math.imul(h^k.charCodeAt(0),16777619);return h>>>0};
let clubs,players,initial,leagues;
function catalogue(){
  if(initial)return;
  clubs=CLUBS.filter(t=>t.kind==='club');
  leagues=[...new Set(clubs.map(t=>t.country))].sort((a,b)=>a.localeCompare(b,'it'));
  players=new Map();initial={};
  const pool={},taken=new Set();
  for(const t of CLUBS)for(const p of t.players){
    taken.add(p.name);
    if(t.kind==='club')(pool[t.country]??=[]).push(p.name.split(' '));
  }
  function academy(t,i){
    const list=pool[t.country], n=list.length;
    for(let k=0;k<200;k++){
      const given=list[hash(t.id+'/'+i+'g'+k)%n][0];
      const surname=list[hash(t.id+'/'+i+'s'+k)%n].slice(1).join(' ');
      if(!surname)continue;
      const name=given+' '+surname;
      if(!taken.has(name)){taken.add(name);return name}
    }
    return list[0][0]+' '+list[1].at(-1)+' '+list[i%n].at(-1);
  }
  for(const t of CLUBS){
    const depth=t.kind==='club'?8:5;
    const strong=['EU','SA','NA'].includes(t.region)||t.code==='JPN'||t.country==='Giappone';
    const base=(strong?76:69)+hash('club'+t.id)%10-(t.tier==='B'?12:0);
    initial[t.id]=Array.from({length:depth},(_,i)=>{
      const uid='v'+t.id+'-'+i, key=hash(uid+'a');
      const p=t.players[i]||{name:academy(t,i),number:[24,26,28][i-5]};
      const star=i===hash('ace'+t.id)%5&&hash('star'+t.id)%(t.tier==='B'?15:5)===0;
      const rating=star?92+key%6:base+(hash('r'+uid)%11)-5-(i<5?0:i===7?4:7);
      const role=i===5?roles[0]:i===6?roles[1]:i===7?(t.id%2?roles[4]:roles[2]):roles[i];
      players.set(uid,{uid,country:t.country,origin:t.id,name:p.name,role,number:p.number,rating,age:i<5?20+key%13:18+key%7});
      return uid;
    });
  }
  // Give every country without a domestic league a pool of professionals abroad.
  // Assign by original UID once, independently of transfers or the chosen career.
  const abroad=CLUBS.filter(t=>t.kind==='nation'&&!clubs.some(q=>q.id<338&&q.country===t.country));
  const available=new Set(clubs.filter(t=>t.id!==0&&t.id<338).flatMap(t=>initial[t.id]));
  for(const n of abroad){
    const used=new Set();
    for(const [j,role] of ['Portiere','Difensore','Ala','Ala','Punta','Portiere','Difensore','Punta'].entries()){
      const candidates=[...available].map(uid=>players.get(uid)).filter(p=>p.role===role&&!used.has(p.origin));
      const region=candidates.filter(p=>CLUBS[p.origin].region===n.region);
      const pool=region.length?region:candidates;
      const p=pool[hash(n.country+'/'+j)%pool.length];
      p.country=n.country;
      used.add(p.origin);available.delete(p.uid);
    }
  }
}
function grant(id,tier=CLUBS[id].tier||'A'){
  const t=CLUBS[id],market=({Italia:58,Inghilterra:87,Germania:63,Spagna:64,Francia:52,'Stati Uniti':44,Giappone:32,Brasile:36,Argentina:24,Cina:28,Russia:30,Australia:16})[t.country]||({EU:26,AF:10,NA:23,AS:17,OC:8})[t.region]||18;
  return Math.round(market*(.46+(hash('club'+id)%10)*.116)*(tier==='B'?.22:1)*10)*100000
}
function init(c){
  catalogue();
  if(!c.market){
    const budget=grant(c.club);
    c.market={budget,squads:{},ledger:[{year:c.year,amount:budget,label:'Fondo iniziale'}]};
  }
  return c.market;
}
function reward(c,amount,label){
  const m=init(c);
  if(!Number.isSafeInteger(amount)||!Number.isSafeInteger(m.budget+amount)||m.budget+amount<0)return false;
  m.budget+=amount;
  m.ledger.push({year:c.year,amount,label});
  return true;
}
function advance(c){
  reward(c,Math.round(grant(c.club,c.divisions?.[c.club])*.45/10000)*10000,'Contributo stagionale');
}
function roster(c,id,original=false){
  const m=init(c),national=CLUBS[id].kind==='nation';
  const used=new Set();
  const ids=national?(id===c.nation&&!original&&c.callups?c.callups:initial[id]):m.squads[id]||initial[id];
  return ids.map((uid,i)=>{
    const p=players.get(uid);
    const age=p.age+Math.max(0,c.year-1);
    // Progressione nelle prime stagioni, con penalità graduale per i veterani.
    const delta=CLUBS[p.origin].kind==='nation'?0:Math.min(Math.max(0,25-p.age),age-p.age)-Math.min(10,Math.max(0,age-32));
    const rating=Math.min(99,Math.max(40,p.rating+delta));
    let number=p.number;
    while(used.has(number))number=number%99+1;
    used.add(number);
    const value=10000*Math.max(15,Math.round(190*Math.exp((rating-69)/6.7)*Math.max(.32,1+(25-age)*.057)));
    return {...p,rating,number,age,value,team:id,starter:i<5};
  });
}
function lineup(c,id){return roster(c,id).slice(0,5).map((p,i)=>{
 const mod=c.mods?.[p.uid],coach=c.coaches?.[id]??id%3;
 return {...p,mod,coach,rating:Math.min(99,p.rating+Gala.bonus(id,i,coach)+(mod!=null?3:0))}
})}
function strength(c,id){return lineup(c,id).reduce((a,p)=>a+p.rating,0)/5}
function store(c,id,ps){c.market.squads[id]=ps.map(p=>p.uid)}
function replacements(ps,p){
  return ps.filter(q=>q.starter!==p.starter&&keeper(q)===keeper(p))
    .sort((a,b)=>Number(b.role===p.role)-Number(a.role===p.role)||byRating(a,b));
}
function movable(ps,p){return !p.starter||replacements(ps,p).length>0}
function change(c,a,b,id=c.club){
  const ps=roster(c,id),i=ps.findIndex(p=>p.uid===a),j=ps.findIndex(p=>p.uid===b);
  if(i<0||j<0||i===j||keeper(ps[i])!==keeper(ps[j]))return false;
  [ps[i],ps[j]]=[ps[j],ps[i]];
  if(id===c.nation)return saveSelection(c,ps);
  store(c,c.club,ps);
  return true;
}
function best(ps){
  const rank=[...ps].sort(byRating);
  const five=[rank.find(keeper),...rank.filter(p=>!keeper(p)).slice(0,4)];
  const starters=roles.map(role=>five.splice(Math.max(0,five.findIndex(p=>p.role===role)),1)[0]);
  return [...starters,...ps.filter(p=>!starters.includes(p))];
}
function bidder(c,p){
  const seed=hash(p.uid+'/'+c.year);
  for(let i=0;i<clubs.length;i++){
    const t=clubs[(seed+i)%clubs.length];
    if(t.id!==c.club&&roster(c,t.id).length<maxSize)return t.id;
  }
}
function quote(c,from,uid){
  const seller=CLUBS[from];
  if(seller?.kind!=='club')return {error:'Club non disponibile.'};
  const source=roster(c,from),p=source.find(q=>q.uid===uid);
  if(!p)return {error:'Giocatore non disponibile.'};
  if(!movable(source,p))return {error:'Occorrono almeno un portiere e quattro giocatori di movimento.'};
  const sell=from===c.club,to=sell?bidder(c,p):c.club;
  if(to==null)return {error:'Nessuna offerta disponibile.'};
  const target=roster(c,to);
  if(target.length>=maxSize)return {error:'Rosa completa. Cedi un giocatore per liberare un posto.'};
  const amount=sell?Math.round(p.value*.9/10000)*10000:-p.value;
  if(c.market.budget+amount<0)return {error:'Budget insufficiente. Mancano '+money(-amount-c.market.budget)+'.'};
  return {source,target,p,amount,sell,to,from,uid};
}
function transfer(c,offer,swap){
  const {source,target,p,amount,sell,to,from,uid,error}=quote(c,offer.from,offer.uid);
  if(error||offer.amount!==amount||offer.to!==to)return error||'Offerta scaduta.';
  if(p.starter)source[source.indexOf(p)]=source.splice(source.indexOf(replacements(source,p)[0]),1)[0];
  else source.splice(source.indexOf(p),1);
  target.push(p);
  if(!sell&&swap){
    const ix=target.findIndex(q=>q.uid===swap&&q.starter&&keeper(q)===keeper(p));
    if(ix<0||ix>=5)return 'Cambio non disponibile.';
    [target[ix],target[target.length-1]]=[p,target[ix]];
  }
  if(!reward(c,amount,(sell?'Cessione · ':'Acquisto · ')+p.name))return 'Saldo non valido.';
  Object.assign(c.market.ledger.at(-1),{uid,from,to});
  store(c,from,source);
  store(c,to,sell?best(target):target);
  return '';
}

// Filtri e paginazione sono locali alla schermata, mai scritti nel salvataggio.
const views=new WeakMap();
const filters=()=>({q:'',country:'',role:'',sort:'rating',affordable:false,page:0});
function view(c){
  if(!views.has(c))views.set(c,{...filters(),mode:'buy'});
  return views.get(c);
}
const button=(key,text,cl='',attrs='')=>'<button type="button" class="tm-btn '+cl+'" data-market="'+key+'" '+attrs+'>'+text+'</button>';
const options=(list,val)=>list.map(([k,label])=>'<option value="'+esc(k)+'"'+(k===val?' selected':'')+'>'+esc(label)+'</option>').join('');
const stat=(key,value,en='')=>'<div class="tm-stat '+en+'"><span>'+key+'</span><b>'+value+'</b></div>';
const team=id=>'<span class="tm-team">'+crest(id)+'<strong>'+esc(CLUBS[id].name)+'</strong></span>';
const grade=p=>'<b class="tm-score '+(p.rating>=85?'tm-elite':p.rating>=75?'tm-good':'')+'">'+p.rating+'</b>';
const caption=(p,desc='')=>grade(p)+'<span class="tm-name"><strong>'+esc(p.name)+'</strong><small>'+esc(p.role)+' · '+p.age+' anni'+desc+'</small></span>';
function listRows(ps,mode){
  return ps.map(p=>{
    const sale=mode==='sell'||mode==='squad';
    return '<div class="tm-row">'+caption(p,' · N° '+p.number+' · '+esc(p.country))+
      (mode==='squad'||mode==='nation'?'':team(p.team))+
      (mode==='nation'?'':'<span class="tm-price">'+short(p.value)+'</span>')+
      '<span class="tm-actions">'+(mode==='squad'?button('swap:'+p.uid,p.starter?'Cambia':'Schiera','tm-soft'):'')+
      (mode==='nation'?'':sale?button('sell:'+p.uid,'Vendi','tm-sell'):button('buy:'+p.team+':'+p.uid,'Acquista','tm-bright'))+'</span></div>';
  }).join('');
}
function pitch(c,id,ps){
  const markers=ps.slice(0,5).map((p,i)=>{
    const body='<svg viewBox="0 0 52 46" aria-hidden="true"><path d="M17 3 3 10 1 21 9 25 13 19 13 43 39 43 39 19 43 25 51 21 49 10 35 3Q26 14 17 3Z" fill="'+(i?CLUBS[id].color:'#ffd065')+'" stroke="#ffffffad" stroke-width="1.5"/><path d="M14 37H38" stroke="#fff6" stroke-width="3"/><text x="26" y="30" text-anchor="middle" fill="#fff" stroke="#061321" stroke-width="3" paint-order="stroke" font-size="21" font-family="Barlow,sans-serif">'+p.number+'</text></svg><span>'+esc(p.name.split(' ').at(-1))+'</span>';
    return button((id===c.club?'swap:':'nswap:')+p.uid,body,'tm-pin','aria-label="Cambia '+esc(p.name)+'"');
  }).join('');
  return '<aside class="tm-side">'+team(id)+'<div class="tm-pitch"><i></i><div>'+markers+'</div></div>'+
    '<div class="tm-sums">'+stat('Forza media',shortFmt.format(strength(c,id)),'tm-pos')+
    stat('Età media',shortFmt.format(ps.slice(0,5).reduce((a,p)=>a+p.age,0)/5))+'</div>'+
    (id===c.club?button('best',icon('quick')+' Miglior quintetto','tm-auto')+'<p>Seleziona una maglia per cambiare titolare. I quattro giocatori di movimento possono scambiarsi di posto.</p>':button('nbest',icon('quick')+' Miglior quintetto','tm-auto')+'<p>Seleziona una maglia per cambiare titolare. Il quintetto vale per le gare giocate e simulate.</p>')+'</aside>';
}
function squad(c){
  const ps=roster(c,c.club);
  return '<div class="tm-top"><h3>Formazione del club</h3>'+action('car:tab:national',crest(c.nation)+' Nazionale','tm-btn tm-soft')+'</div>'+
    '<div class="tm-split">'+pitch(c,c.club,ps)+'<div class="tm-players"><div class="tm-th"><span>Titolari · 5</span><span>Valore di mercato</span></div>'+
    listRows(ps.slice(0,5),'squad')+'<div class="tm-th"><span>Riserve · '+(ps.length-5)+'</span><span>Rosa '+ps.length+'/'+maxSize+'</span></div>'+
      (ps.length>5?listRows(ps.slice(5),'squad'):'<p>Nessuna riserva. Cerca rinforzi sul mercato.</p>')+'</div></div>';
}
function search(c){
  const s=view(c);
  return '<div class="tm-filters"><input type="search" aria-label="Cerca giocatore o squadra" placeholder="Giocatore o club" value="'+esc(s.q)+'" data-filter="q">'+
    '<select aria-label="Ruolo" data-filter="role">'+options([['','Tutti i ruoli'],...[...new Set(roles)].map(k=>[k,k])],s.role)+'</select>'+
    '<select aria-label="Campionato" data-filter="country">'+options([['','Tutti i paesi'],...leagues.map(k=>[k,k])],s.country)+'</select>'+
    '<select aria-label="Ordina per" data-filter="sort">'+options([['rating','Più forti'],['value','Più economici'],['age','Più giovani']],s.sort)+'</select>'+
    '<label><input type="checkbox" data-filter="affordable" '+(s.affordable?'checked':'')+'> Nel budget</label>'+button('clear','Azzera')+'</div>';
}
function marketRows(c){
  const s=view(c),q=norm(s.q);
  const ps=clubs.filter(t=>t.id!==c.club&&(!s.country||t.country===s.country)).flatMap(t=>{
    const rosterList=roster(c,t.id);
    return rosterList.filter(p=>(!s.role||p.role===s.role)&&(!s.affordable||p.value<=c.market.budget)&&
      (!q||norm(p.name+' '+t.name+' '+t.code).includes(q))&&movable(rosterList,p));
  }).sort((a,b)=>s.sort==='rating'?byRating(a,b):a[s.sort]-b[s.sort]||byRating(a,b));
  const pages=Math.max(1,Math.ceil(ps.length/pageSize));s.page=Math.max(0,Math.min(pages-1,s.page));
  const pager='<div class="tm-pager">'+button('prev','‹','','aria-label="Pagina precedente" '+(!s.page?'disabled':''))+'<span>'+(s.page+1)+' / '+pages+'</span>'+button('next','›','','aria-label="Pagina successiva" '+(s.page>=pages-1?'disabled':''))+'</div>';
  return '<div class="tm-th"><span>'+intFmt.format(ps.length)+' disponibili</span>'+pager+'</div>'+
    (ps.length?listRows(ps.slice(s.page*pageSize,(s.page+1)*pageSize),'buy'):'<p>Nessun giocatore trovato. Prova a cambiare i filtri.</p>');
}
function ledger(c){
  const rows=c.market.ledger.slice().reverse(),current=rows.filter(t=>t.year===c.year);
  const sum=positive=>money(current.reduce((a,t)=>a+((t.amount>=0)===positive?Math.abs(t.amount):0),0));
  return '<div class="tm-sums">'+stat('Entrate · S'+c.year,sum(true),'tm-pos')+stat('Uscite · S'+c.year,sum(false),'tm-neg')+'</div>'+
    rows.map(t=>'<div class="tm-line"><small>S'+t.year+'</small><strong>'+esc(t.label)+'</strong>'+(t.uid?team(t.from===c.club?t.to:t.from):'')+
      '<b class="'+(t.amount<0?'tm-neg':'tm-pos')+'">'+(t.amount>0?'+':'')+money(t.amount)+'</b></div>').join('');
}
function market(c){
  const s=view(c),ps=roster(c,c.club);
  return '<div class="tm-top"><div class="tm-tabs">'+[['buy','Acquista'],['sell','Vendi'],['ledger','Registro']].map(([k,label])=>button('mode:'+k,label,s.mode===k?'tm-on':'')).join('')+
    '</div><div class="tm-wallet">'+stat('Rosa',ps.length+' / '+maxSize)+stat('Budget',money(c.market.budget),'tm-pos')+'</div></div>'+
    (s.mode==='buy'?search(c)+'<div class="tm-players" id="tmResults">'+marketRows(c)+'</div>':
      s.mode==='sell'?'<p>Gli altri club offrono il 90% del valore di mercato, arrotondato a 10.000 €. Puoi valutare ogni proposta prima di firmare.</p><div class="tm-players">'+listRows(ps,'sell')+'</div>':ledger(c));
}
// The call-up list is an ordered set of references. It never owns a club contract.
function validSelection(c,ids=c.callups){
  catalogue();
  if(ids===undefined)return true;
  return Array.isArray(ids)&&ids.length>=5&&ids.length<=8&&new Set(ids).size===ids.length&&
    ids.every((uid,i)=>{
      const p=players.get(uid);
      return p&&p.country===CLUBS[c.nation].country&&(i>=5||keeper(p)===(i===0))
    });
}
function saveSelection(c,ps){
  const ids=ps.map(p=>p.uid);
  if(c.suspended||!validSelection(c,ids))return false;
  c.callups=ids;return true
}
function callPool(c){
  const country=CLUBS[c.nation].country;
  const pool=clubs.flatMap(t=>roster(c,t.id).filter(p=>p.country===country)).concat(roster(c,c.nation,true));
  const stats=new Map(pool.map(p=>[p.uid,{games:0,points:0,assists:0,saves:0}]));
  function count(m){
    for(let i=0;i<2;i++){
      m.lineups[i].forEach((p,j)=>{
        const row=stats.get(p.uid);
        if(!row)return;
        const r=m.individual[i][j];
        row.games++;row.points+=r.points;row.assists+=r.assists;row.saves+=r.saves
      })
    }
  }
  for(const m of c.log)if(m.year===c.year&&CLUBS[m.a].kind==='club')count(m);
  // Exclude league results imported as qualifiers and fixtures already in the coach's log.
  const relevant=new Set();
  (c.lineupPool||[]).forEach((t,i)=>{if(t.players.some(p=>stats.has(p.uid)))relevant.add(i)});
  for(const k of ['league','cup','continental','clubworld']){
    const s=c.data.slots[k]?.[c.data.active[k]];
    if(!s)continue;
    for(const [j,r] of s.rounds.entries())for(const m of r.matches){
      const table=s.tables[m.tableIndex];
      if(!m.replay||(table?.source&&j<(table.copiedRounds??Infinity))||!m.replay.lineups.some(i=>relevant.has(i)))continue;
      const game=simulateFixture.report(c,m);if(game)count(game)
    }
  }
  return pool.map(p=>({...p,...stats.get(p.uid)}))
}
const callViews=new WeakMap();
function callView(c){
  if(!callViews.has(c))callViews.set(c,{search:'',role:'',sort:'rating',page:0,browse:false,own:false});
  return callViews.get(c)
}
function originLabel(c,p){
  return p.team===c.nation?'Selezione federale':CLUBS[p.team].name
}
function nationalPanel(c){
  const state=callView(c),ps=roster(c,c.nation),pool=callPool(c),lookup=new Map(pool.map(p=>[p.uid,p]));
  state.pool=pool;
  const head='<div class="tm-top na-top"><div>'+team(c.nation)+'<span>'+ps.length+' / 8 convocati</span></div><div class="tm-tabs">'+button('nlist','Convocati',state.browse?'':'tm-on')+button('nsearch','Convoca',state.browse?'tm-bright tm-on':'tm-bright')+'</div></div>';
  if(state.browse){
    return head+'<div class="na-filters"><input type="search" data-na="search" aria-label="Cerca per giocatore o club" placeholder="Giocatore o club" value="'+esc(state.search)+'">'+
      '<select data-na="role" aria-label="Ruolo">'+options([['','Tutti i ruoli'],...Array.from(new Set(roles),r=>[r,r])],state.role)+'</select>'+
      '<select data-na="sort" aria-label="Ordina per">'+options([['rating','Più forti'],['games','Presenze'],['points','Punti'],['assists','Assist'],['saves','Parate'],['age','Più giovani']],state.sort)+'</select>'+
      '<label><input type="checkbox" data-na="own" '+(state.own?'checked':'')+'> Il mio club</label></div>'+
      '<p>Prestazioni nei club nella stagione '+c.year+' per le gare registrate in carriera. I giocatori della selezione federale sono disponibili anche senza un club.</p>'+
      '<div id="naResults">'+callResults(c)+'</div>'
  }
  const row=(p,i)=>{
    const source=lookup.get(p.uid);
    return '<div class="tm-row na-row">'+caption(p,' · N° '+p.number)+'<span class="tm-team">'+crest(source.team)+'<strong>'+esc(originLabel(c,source))+'</strong></span>'+
      '<span class="tm-actions">'+button('nswap:'+p.uid,i<5?'Cambia':'Schiera','tm-soft')+
      (i>=5?button('ndrop:'+p.uid,'Escludi','tm-sell'):'')+'</span></div>'
  };
  return head+'<div class="tm-split na-split">'+pitch(c,c.nation,ps)+'<div class="tm-players">'+
    '<div class="tm-th"><span>Titolari · 5</span><span>Un portiere e quattro di movimento</span></div>'+ps.slice(0,5).map(row).join('')+
    '<div class="tm-th"><span>Riserve · '+(ps.length-5)+'/3</span></div>'+ps.slice(5).map((p,i)=>row(p,i+5)).join('')+
    '<div class="na-tools">'+button('nsearch',icon('teams')+' Convoca giocatori','tm-bright')+button('nauto','Selezione automatica','tm-soft')+'</div>'+
    '<p>Puoi sostituire i convocati prima di ogni partita. La scelta resta valida nelle prossime stagioni e non cambia i contratti dei club.</p></div></div>'
}
function callResults(c){
  const state=callView(c),list=roster(c,c.nation),chosen=new Set(list.map(p=>p.uid)),q=norm(state.search);
  const items=state.pool.filter(p=>(!state.own||p.team===c.club)&&(!state.role||p.role===state.role)&&
    norm(p.name+' '+originLabel(c,p)).includes(q)).sort((a,b)=>
      (state.sort==='age'?a.age-b.age:b[state.sort]-a[state.sort])||byRating(a,b));
  const pages=Math.max(1,Math.ceil(items.length/10));
  state.page=Math.max(0,Math.min(pages-1,state.page));
  return '<div class="tm-th"><span>'+items.length+' giocatori</span><div class="tm-pager">'+button('nprev','‹','','aria-label="Precedenti" '+(!state.page?'disabled':''))+'<span>'+(state.page+1)+' / '+pages+'</span>'+button('nnext','›','','aria-label="Successivi" '+(state.page===pages-1?'disabled':''))+'</div></div>'+
    (items.slice(state.page*10,state.page*10+10).map(p=>'<div class="na-player">'+caption(p)+'<span class="tm-team">'+crest(p.team)+'<strong>'+esc(originLabel(c,p))+'</strong></span>'+
     '<div class="na-performance">'+[['Gare',p.games],['Punti',p.points],['Assist',p.assists],['Parate',p.saves]].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
     (chosen.has(p.uid)?button('nlist',list.slice(0,5).some(t=>t.uid===p.uid)?'Titolare':'Riserva','tm-soft'):button('ncall:'+p.uid,'Convoca','tm-bright','aria-label="Convoca '+esc(p.name)+'"'))+'</div>').join('')||
      '<p>Nessun giocatore trovato.</p>'+button('nclear','Azzera filtri','tm-soft'))
}
function bindNational(c,root){
  const state=callView(c);
  function refresh(){root.innerHTML=nationalPanel(c)}
  function showResults(){root.querySelector('#naResults').innerHTML=callResults(c)}
  function apply(ps,message){
    if(!saveSelection(c,ps))return notice('Selezione non valida.');
    complete(message)
  }
  root.oninput=e=>{
    const el=e.target,k=el.dataset.na;if(!k)return;
    state[k]=el.type==='checkbox'?el.checked:el.value;
    state.page=0;showResults()
  };
  root.onclick=e=>{
    const btn=e.target.closest('button[data-market]');if(!btn||btn.disabled||!root.contains(btn))return;
    const [key,uid]=btn.dataset.market.split(':'),ps=roster(c,c.nation),p=state.pool.find(q=>q.uid===uid);
    switch(key){
      case 'nlist':case 'nsearch':state.browse=key==='nsearch';refresh();root.scrollIntoView({block:'start'});break;
      case 'nnext':case 'nprev':state.page+=key==='nnext'?1:-1;showResults();break;
      case 'nclear':Object.assign(state,{search:'',role:'',own:false,page:0});refresh();break;
      case 'nswap':substitution(c,uid,c.nation);break;
      case 'nbest':apply(best(ps),'Schierati i cinque migliori convocati.');break;
      case 'ndrop':if(ps.slice(5).some(q=>q.uid===uid))apply(ps.filter(q=>q.uid!==uid),p.name+' escluso dalla lista.');break;
      case 'nauto':{
        const sorted=best(state.pool.slice().sort(byRating)),reserves=sorted.slice(5);
        const reserveKeeper=reserves.find(keeper);
        const suggested=[...sorted.slice(0,5),reserveKeeper,...reserves.filter(q=>!keeper(q)).slice(0,2)];
        dialog('Selezione automatica','<p>Gli otto migliori per valore, con due portieri. La conferma sostituisce la tua lista.</p>'+
          suggested.map((v,i)=>'<div class="tm-choice">'+caption(v)+'<b>'+(i<5?slots[i]:'Riserva')+'</b></div>').join('')+
          '<div class="tm-confirm">'+button('cancel','Annulla','tm-soft')+button('accept','Conferma','tm-bright')+'</div>',
          answer=>{if(answer==='accept')apply(suggested,'Convocazioni aggiornate.')});
        break
      }
      case 'ncall':{
        if(!p||ps.some(q=>q.uid===uid))return;
        const place=ps.length<8;
        const pick=(v,i)=>button('select:'+i,caption(v)+'<b>'+slots[i]+'</b>','tm-choice');
        dialog('Convocazione · '+esc(CLUBS[c.nation].country),'<div class="tm-focus">'+caption(p,' · '+esc(originLabel(c,p)))+'</div>'+
          (place?button('bench','Aggiungi alle riserve','tm-auto tm-bright'):'<p>Lista completa. Scegli il giocatore da escludere.</p>')+
          '<p>'+(place?'Oppure schieralo subito. Il titolare passerà tra le riserve.':'Al posto di un titolare')+'</p>'+
          ps.slice(0,5).map((v,i)=>keeper(v)===keeper(p)?pick(v,i):'').join('')+
          (!place?'<p>Al posto di una riserva</p>'+ps.slice(5).map((v,i)=>button('select:'+(i+5),caption(v)+'<b>Riserva</b>','tm-choice')).join(''):''),
          answer=>{
            const index=Number(answer.split(':')[1]);
            if(answer==='bench'&&place)ps.push(p);
            else if(Number.isInteger(index)&&ps[index]){
              if(place)ps.push(ps[index]);
              ps[index]=p
            }else return;
            apply(ps,p.name+' convocato · '+(index<5?'Titolare':'Riserva'))
          });
        break
      }
    }
  }
}

function render(c,tab){
  init(c);
  return '<section class="tm-root" data-tm-root>'+(tab==='national'?nationalPanel(c):tab==='squad'?squad(c):market(c))+'</section>';
}
function dialog(title,body,cb){
  openBox(title,'<div class="tm-root tm-dialog">'+body+'</div>');
  const root=document.querySelector('#modal .tm-dialog');
  root.onclick=e=>{
    const btn=e.target.closest('button[data-market]');
    if(!btn||!root.contains(btn))return;
    if(btn.dataset.market==='cancel')return closeBox();
    cb(btn.dataset.market,root);
  };
}
function complete(message){
  closeBox();
  window.careerUpdate();
  notice(message);
}
function substitution(c,uid,id=c.club){
  const ps=roster(c,id),p=ps.find(q=>q.uid===uid);
  if(!p)return;
  const opts=ps.filter(q=>q.uid!==uid&&keeper(q)===keeper(p)&&(p.starter||q.starter));
  if(!opts.length)return notice('Non ci sono sostituti disponibili per questo ruolo.');
  dialog(p.starter?'Cambia giocatore':'Schiera titolare',
    '<div class="tm-focus">'+caption(p)+'</div><p>'+(p.starter?'Scegli una riserva o scambia la posizione con un altro titolare.':'Scegli chi sostituire nel quintetto iniziale.')+'</p>'+
    opts.map(q=>button(q.uid,caption(q)+'<b>'+(q.starter?slots[ps.indexOf(q)]:'Riserva')+'</b>','tm-choice')).join(''),
    key=>{if(change(c,uid,key,id))complete('Quintetto aggiornato.')});
}
function proposal(c,from,uid){
  const offer=quote(c,from,uid);
  if(offer.error)return notice(offer.error);
  const {p,amount,sell,to,source,target}=offer;
  const starter=sell&&p.starter?replacements(source,p)[0]:null;
  const choice=target.slice(0,5).filter(q=>keeper(q)===keeper(p));
  const info=sell?(starter?esc(starter.name)+' entra nel quintetto titolare.':'Il quintetto titolare resta invariato.'):'';
  dialog(sell?'Offerta di acquisto':'Acquista giocatore',
    '<div class="tm-focus">'+caption(p)+'</div><div class="tm-route">'+team(from)+'<b>→</b>'+team(to)+'</div>'+
    '<div class="tm-sums">'+stat(sell?'Incasso':'Costo',money(Math.abs(amount)))+stat('Saldo finale',money(c.market.budget+amount),'tm-pos')+'</div>'+
    (sell?'<p>'+info+'</p>':'<label>Inserimento in rosa<select data-lineup>'+options([['','In panchina'],...choice.map(q=>[q.uid,'Titolare al posto di '+q.name+' · '+q.rating])],'')+'</select></label>')+
    '<div class="tm-confirm">'+button('cancel','Annulla','btn secondary')+button('sign',sell?'Conferma vendita':'Conferma acquisto','btn primary')+'</div>',
    (key,root)=>{
      if(key!=='sign')return;
      const error=transfer(c,offer,root.querySelector('[data-lineup]')?.value);
      if(error){closeBox();notice(error);return}
      complete(p.name+(sell?' ceduto a '+CLUBS[to].name+'.':' acquistato.'));
    });
}
function bind(c,tab){
  const root=document.querySelector('#careerPanel [data-tm-root]');
  if(!root)return;
  if(tab==='national')return bindNational(c,root);
  const s=view(c);
  function refresh(){root.innerHTML=tab==='squad'?squad(c):market(c)}
  function refreshResults(){root.querySelector('#tmResults').innerHTML=marketRows(c)}
  root.oninput=e=>{
    const el=e.target,k=el.dataset.filter;
    if(!k)return;
    s[k]=el.type==='checkbox'?el.checked:el.value;
    s.page=0;refreshResults();
  };
  root.onclick=e=>{
    const btn=e.target.closest('button[data-market]');
    if(!btn||btn.disabled||!root.contains(btn))return;
    const [key,a,b]=btn.dataset.market.split(':');
    switch(key){
      case 'mode':s.mode=a;refresh();break;
      case 'best':store(c,c.club,best(roster(c,c.club)));window.careerUpdate();notice('In campo i cinque più forti.');break;
      case 'swap':substitution(c,a);break;
      case 'buy':proposal(c,Number(a),b);break;
      case 'sell':proposal(c,c.club,a);break;
      case 'clear':Object.assign(s,filters());refresh();break;
      case 'prev':case 'next':s.page+=key==='next'?1:-1;refreshResults();break;
    }
  };
}
window.Market={grant,validSelection,init,roster,lineup,strength,advance,reward,render,bind};
})();
