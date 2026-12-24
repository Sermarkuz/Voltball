const Season=(()=>{
'use strict';
const area=r=>['NA','SA'].includes(r)?'AM':['AS','OC'].includes(r)?'AP':r;
const zone=id=>area(CLUBS[id].region);
const titles={EU:'Europei',AM:'Coppa delle Americhe',AP:'Coppa Asia e Oceania',AF:'Coppa d’Africa'};
const cupName=id=>titles[zone(id)];
const ids=kind=>CLUBS.filter(t=>t.kind===kind).map(t=>t.id);
const countries=()=>[...new Set(ids('club').map(i=>CLUBS[i].country))];
const members=c=>ids('club').filter(i=>CLUBS[i].country===c);
const division=(i,d)=>d?.[i]||CLUBS[i].tier||'A';
const region=c=>CLUBS[members(c)[0]].region;
const sort=(list,elo)=>list.slice().sort((a,b)=>elo[b]-elo[a]||a-b);
function coefficients(elo,d){
 return countries().map(country=>{
   const teams=sort(members(country).filter(i=>division(i,d)==='A'),elo),points=teams.slice(0,4).reduce((a,i)=>a+elo[i],0)/4;
   return {country,points,region:CLUBS[teams[0]].region}
 }).sort((a,b)=>b.points-a.points).map((t,i,all)=>({...t,second:all.slice(0,i).filter(x=>x.region===t.region).length<all.filter(x=>x.region===t.region).length/2}))
}
function tickets(elo,results={},d){
 const entries={};
 for(const t of coefficients(elo,d)){
   const r=results[t.country],ranking=sort(members(t.country).filter(i=>division(i,d)==='A'),elo),first=r?.first??ranking[0],second=r?.second??ranking[1];
   const direct=t.second?[first,second]:[first],cup=r?.cup??ranking[2];
   const prelim=direct.includes(cup)?[r?.runner,...ranking].find(id=>id!=null&&!direct.includes(id)):cup;
   (entries[t.region]??=[]).push({...t,first,secondId:t.second?second:null,cup,direct,prelim})
 }
 return entries
}
const rules={
 league:'Le prime quattro della stagione regolare disputano semifinali (1ª contro 4ª e 2ª contro 3ª) e finale. Vince ogni serie chi arriva a tre vittorie su cinque. In Serie B salgono le due finaliste. In Serie A, dove esiste la B, scende l’ultima e la perdente del playout tra penultima e terzultima, al meglio delle cinque.',
 continental:'In Europa 24 club, sei gironi da quattro. Agli ottavi le prime due e le quattro migliori terze. I campioni entrano nei gironi. La metà meglio classificata dei campionati di ogni continente porta anche la seconda. I vincitori della coppa nazionale giocano i preliminari. Se già ammessi subentrano i finalisti o il miglior club disponibile per ranking. Dopo i gironi, andata e ritorno con punteggio complessivo e supplementari in caso di parità. Finale in gara unica.',
 world:'40 finaliste · Europa 16, Americhe 10, Asia e Oceania 7, Africa 7. Quattro gironi per area, andata e ritorno. Contano posizione nel girone, punti, differenza e punti segnati per gara, poi vittorie per gara. Ospitante incluso nella quota. Per l’ultimo posto di ogni area le due candidate affrontano le stesse due rivali di un’altra area in casa e fuori. A parità assoluta prevale chi era meglio piazzato nelle qualificazioni. Il campione escluso, se tra i primi 20 al termine degli spareggi, subentra all’ultima qualificata della propria area. Dieci gironi di quattro. Prime agli ottavi, quarte eliminate. Le quattro migliori seconde entrano al secondo turno dei playoff, le altre sei e le dieci terze giocano il primo. Sei vincitrici agli ottavi.',
 nations:'Otto gironi di qualificazione con andata e ritorno. Passano le prime due e le migliori terze fino a 24 squadre (20 nelle Americhe), inclusi i posti riservati. Agli ottavi le prime due e le migliori terze, nelle Americhe le prime tre e la migliore quarta.',
 clubworld:'Dalla seconda stagione, ogni due anni. Partecipano le sei vincitrici continentali della stagione precedente e i 14 migliori altri club del ranking mondiale. Altri quattro posti dagli spareggi intercontinentali tra gli otto club successivi (massimo quattro per continente). Sei gironi, poi ottavi per le prime due e le quattro migliori terze.'
};
function winner(m){const [x,y]=m.pens||[m.score[0]+(m.lead||0),m.score[1]];return x>y?m.a:m.b}
function shoot(random=Math.random){
 let x=0,y=0;
 for(let i=0;i<50;i++){x+=+(random()<.7);y+=+(random()<.7);if(i>=4&&x!==y)return [x,y]}
 return [x+1,y]
}
function seed(s,teams,count,draw){
 const order=sort(teams,s.ratings),groups=Array.from({length:count},()=>[]);
 for(let i=0;i<order.length;i+=count)draw(order.slice(i,i+count)).forEach((id,j)=>groups[j].push(id));
 return groups
}
const quotas={EU:16,AM:10,AP:7,AF:7},labels={EU:'Europa',AM:'Americhe',AP:'Asia e Oceania',AF:'Africa'};
function passport(s){
 if(s.finalSize!==40)return '';
 return '<div class="quota40">'+Object.keys(quotas).map(z=>{
 const teams=s.finalists||s.direct||[s.host],here=teams.filter(i=>zone(i)===z);
 return '<details><summary>'+labels[z]+' <b>'+here.length+' / '+quotas[z]+'</b></summary><p>'+ (here.map(i=>CLUBS[i].name).join(' · ')||'Da assegnare')+'</p>'+
 (s.duels?.[z]||[]).map(r=>'<p>'+CLUBS[r.id].name+' · '+r.pts+' pt · '+r.gf+'–'+r.ga+'</p>').join('')+'</details>'
 }).join('')+'</div>'+(s.replaced!=null?'<p class="note">Wild card · '+CLUBS[s.defender].name+' ('+s.holderRank+'ª) subentra a '+CLUBS[s.replaced].name+'.</p>':'')
}
function drawInfo(s){
 const info=s.host!=null?'<p class="note">Paese ospitante · <b>'+CLUBS[s.host].name+'</b> · Posto garantito'+(s.defender!=null?'<br>Campione uscente · '+CLUBS[s.defender].name+' · '+(s.defender===s.host?'Paese ospitante':s.finalSize===40?(s.finalists?(s.replaced!=null?'Wild card':s.finalists.includes(s.defender)?'Qualificato sul campo':'Eliminato')+' · '+s.holderRank+'º nel ranking':'Wild card solo in caso di eliminazione e top 20'):s.auto.includes(s.defender)?'Wild card · top 10':'Disputa le qualificazioni'):'')+'</p>':'';
 return info+passport(s)+(s.inter?'<p class="note">Spareggi intercontinentali · '+s.inter.map(i=>CLUBS[i].code).join(' · ')+'</p>':'')+['qualifier','groups'].map(k=>s.tables.some(t=>t.stage===k)?action('drawshow:'+s.mode+':'+k,'Sorteggio · '+(k==='groups'?'Gironi':k==='league'?'Campionato':'Qualificazioni'),'vbDrawBtn'):'').join('')
}

function build(api){
 const {round,game,draw,makeTable,appendTables,qualify,rowsOf,compareRates}=api;
 function add(s,name,tag,matches,more={}){
   const r={...round(name,'knockout'),tag,matches,...more};s.rounds.push(r);return r
 }
 function pools(s,teams,stage,direct,extra=0,legs=1,n=teams.length/4){
   const start=s.rounds.length,tt=[],days=(2*Math.ceil(teams.length/n/2)-1)*legs,groups=s.mode==='world'&&stage==='qualifier'?Object.keys(titles).flatMap(a=>seed(s,teams.filter(i=>zone(i)===a),4,draw)):seed(s,teams,n,draw);
   for(let j=0;j<days;j++)s.rounds.push(round((stage==='qualifier'?'Qualificazioni · ':'Gironi · ')+(legs===2?(j<days/2?'Andata ':'Ritorno '):'')+(j+1)+'/'+days,stage));
   for(let i=0;i<n;i++)tt.push(makeTable('Girone '+(i<26?String.fromCharCode(65+i):'A'+String.fromCharCode(39+i)),groups[i],stage,direct,extra));
   appendTables(s,tt,null,legs);
   s.rounds[start+days-1].endPool=true;
 }
 function knockout(s,teams,byes=[]){
   if(teams.length===1){s.winner=teams[0];return}
   const size=teams.length,name={16:'Ottavi',8:'Quarti',4:'Semifinali',2:'Finale'}[size]||'Spareggi';
   const two=s.mode==='continental'&&(size>2||byes.length);
   const lower=draw(teams.slice(size/2));
   const matches=teams.slice(0,size/2).map((id,i)=>game(id,lower[i]));
   add(s,(byes.length?'Semifinale':name)+(two?' · Andata':''),two?'away':'single',matches,{byes,base:byes.length?'Semifinale':name})
 }
 function series(s,pairs,step=1){
   const name=pairs.length===1?'Finale':pairs.length===3?'Semifinali e playout':'Semifinali';
   const matches=pairs.filter(p=>Math.max(p.x,p.y)<3).map(p=>({...([3,4].includes(step)?game(p.b,p.a):game(p.a,p.b)),playout:!!p.playout}));
   add(s,name+' · Gara '+step+'/5','series',matches,{pairs:structuredClone(pairs),step})
 }
 function prelim(s){
   s.direct=[s.host];s.inter=[];s.duels={};
   const zones=draw(Object.keys(quotas));
   for(const z of zones){
     const rows=s.tables.map((t,i)=>zone(t.ids[0])===z?rowsOf(s,i):[]).flatMap(g=>g.map((r,j)=>({...r,j}))).sort((a,b)=>a.j-b.j||compareRates(a,b)||s.ratings[b.id]-s.ratings[a.id]||a.id-b.id);
     const n=quotas[z]-1-Number(zone(s.host)===z);
     s.direct.push(...rows.slice(0,n).map(r=>r.id));
     s.duels[z]=rows.slice(n,n+2).map(({id})=>({id,pts:0,gf:0,ga:0,w:0,p:0}));
     s.inter.push(...s.duels[z].map(r=>r.id))
   }
   for(const t of s.tables)t.qualified=t.ids.filter(i=>s.direct.includes(i));
   for(let j=0;j<4;j++){
     const matches=[];
     for(let i=0;i<8;i+=4)for(let k=0;k<2;k++){
       const a=s.inter[i+k],b=s.inter[i+2+(k^(j%2))];
       matches.push(j<2?game(a,b):game(b,a))
     }
     add(s,'Spareggi intercontinentali · '+(j<2?'Andata':'Ritorno')+' '+(1+j%2),'cross',matches,{inter:true,step:j+1})
   }
 }
 function cross(s,r){
   const rows=Object.values(s.duels).flat();
   for(const m of r.matches)for(const side of [0,1]){
     const a=rows.find(t=>t.id===(side?m.b:m.a)),x=m.score[side],y=m.score[1-side];
     a.p++;a.gf+=x;a.ga+=y;a.pts+=x>y?3:x===y?1:0;a.w+=+(x>y)
   }
   if(r.step<4)return;
   const teams=s.direct.concat(Object.values(s.duels).map(pair=>pair.sort(compareRates)[0].id));
   const elo=s.ratings.slice();
   for(const day of s.rounds)for(const m of day.matches)update(elo,m);
   s.holderRank=sort(ids('nation'),elo).indexOf(s.defender)+1;
   if(s.holderRank>0&&s.holderRank<=20&&!teams.includes(s.defender)){
     const i=teams.findLastIndex(id=>zone(id)===zone(s.defender));
     s.replaced=teams[i];teams[i]=s.defender;s.auto.push(s.defender)
   }
   s.finalists=teams;s.ratings=elo;
   for(const t of s.tables)t.qualified=t.ids.filter(i=>teams.includes(i));
   return pools(s,teams,'groups',3)
 }
 function interRound(s){
   const regionFor=s.mode==='world'?zone:id=>CLUBS[id].region;
       function pair(rest){
         if(!rest.length)return [];
         const [a,...others]=rest;
         for(const b of draw(others.filter(id=>regionFor(id)!==regionFor(a))).sort((x,y)=>Number(s.inter.indexOf(x)<4)-Number(s.inter.indexOf(y)<4))){
           const tail=pair(others.filter(id=>id!==b));
           if(tail)return [game(b,a),...tail]
         }
       }
   return add(s,'Spareggi intercontinentali · Andata','away',pair(s.inter),{base:'Spareggi intercontinentali',inter:true})
 }
 function start(s,config){
   const {mode:k,order:o}=s;s.modern=true;
   s.ratings=config?.elo||CLUBS.map(t=>1500+(t.id*79)%121);
   if(k==='league'){
     for(let i=1;i<=(o.length-1)*s.variant;i++)s.rounds.push(round('Stagione regolare · '+i,'league'));
     appendTables(s,[makeTable(s.scope,o,'league',4)]);s.rounds.at(-1).endPool=true;
   }else if(k==='world'||k==='nations'){
     const am=k==='nations'&&zone(s.club)==='AM';
     s.finalSize=k==='world'?40:am?20:24;
     const key=k==='world'?'world':zone(s.club),count=k==='world'?16:8;
     const last=config?.holders?.[key],top=sort(ids('nation'),s.ratings).slice(0,10);
     s.host=draw(o.filter(i=>i!==config?.hosts?.[key]))[0];
     s.defender=last??null;s.auto=[s.host];
     if(k!=='world'&&last!=null&&last!==s.host&&o.includes(last)&&top.includes(last))s.auto.push(last);
     const direct=k==='world'?1:2;
     pools(s,o.filter(i=>!s.auto.includes(i)),'qualifier',direct,k==='world'?0:s.finalSize-s.auto.length-count*direct,2,count)
   }else if(k==='continental'){
     const entries=config.entries[CLUBS[s.club].region];
     s.direct=entries.flatMap(t=>t.direct);const pre=seed(s,entries.map(t=>t.prelim),entries.length/2,draw).map(g=>g[0]).concat(sort(entries.map(t=>t.prelim),s.ratings).slice(entries.length/2));
     s.order=[...s.direct,...pre];s.finalSize=entries.length*2;
     add(s,'Preliminari · Coppe nazionali','pre',pre.slice(0,pre.length/2).map((a,i)=>game(a,pre.at(-1-i))),{byes:s.direct})
   }else if(k==='clubworld'){
     s.finalSize=24;s.order=config.world.slice();
     if(s.order.length===28){
       s.direct=s.order.slice(0,20);s.inter=s.order.slice(20);interRound(s)
     }else pools(s,s.order,'groups',2,4)
   }
 }
 function advance(s,r){
   const k=s.mode;
   if(r.stage!=='knockout'&&!r.endPool)return;
   if(r.tag==='cross')return cross(s,r);
   if(r.tag==='play40'){
     const eight=r.matches.map(winner);
     return add(s,'Playoff · Turno decisivo','single',[...s.bestSeconds,...eight.slice(0,2)].map((a,i)=>game(a,eight[i+2])),{byes:s.firsts})
   }
   if(r.stage==='league'){
     const t=qualify(s,'league')[0],q=t.qualified;
     const pairs=[0,1].map(i=>({a:q[i],b:q[3-i],x:0,y:0}));
     if(s.tier==='A'&&members(CLUBS[s.club].country).some(i=>CLUBS[i].tier==='B')){
       const rows=rowsOf(s,0);
       s.down=[rows.at(-1).id];pairs.push({a:rows.at(-3).id,b:rows.at(-2).id,x:0,y:0,playout:true})
     }
     return series(s,pairs)
   }
   if(r.tag==='series'){
     for(const m of r.matches){
       const p=r.pairs.find(p=>p.a===m.a||p.b===m.a);
       p[winner(m)===p.a?'x':'y']++;m.series=m.a===p.a?p.x+'–'+p.y:p.y+'–'+p.x
     }
     if(r.pairs.some(p=>Math.max(p.x,p.y)<3))return series(s,r.pairs,r.step+1);
     const play=r.pairs.find(p=>p.playout);
     if(play)s.down.push(play.x===3?play.b:play.a);
     const winners=r.pairs.filter(p=>!p.playout).map(p=>p.x===3?p.a:p.b);
     if(winners.length>1)return series(s,[{a:winners[0],b:winners[1],x:0,y:0}]);
     s.winner=winners[0];s.runner=[r.pairs[0].a,r.pairs[0].b].find(i=>i!==s.winner);return
   }
   if(r.tag==='pre'){
     const group=[...s.direct,...r.matches.map(winner)];
     return pools(s,group,'groups',group.length===4?3:2,group.length===24?4:group.length===12?2:0,2)
   }
   if(r.stage==='qualifier'){
     const q=qualify(s,'qualifier').flatMap(t=>t.qualified);
     if(k==='clubworld'){
       const first=s.tables.map((t,i)=>rowsOf(s,i)[0]).sort(compareRates);
       s.direct=first.slice(0,20).map(r=>r.id);s.inter=[];
       const seconds=first.slice(20).concat(s.tables.map((t,i)=>rowsOf(s,i)[1]).sort(compareRates));
       s.tables.forEach(t=>{t.qualified=t.qualified.filter(i=>s.direct.includes(i))});
       for(const row of seconds){
         if(s.inter.filter(i=>CLUBS[i].region===CLUBS[row.id].region).length<4)s.inter.push(row.id);
         if(s.inter.length===8)break
       }
       s.inter=sort(s.inter,s.ratings);return interRound(s)
     }
     if(k==='world'){
       if(s.finalSize===40)return prelim(s);
       s.direct=[...s.auto,...q];
       const ranked=s.tables.map((t,i)=>rowsOf(s,i)),play=[];
       for(const pos of [1,2,3])for(const row of ranked.map(g=>g[pos]).sort(compareRates)){
         if(play.length===8||q.includes(row.id)||play.filter(i=>zone(i)===zone(row.id)).length>=4)continue;
         play.push(row.id)
       }
       s.inter=sort(play,s.ratings);
       return interRound(s)
     }
     return pools(s,[...s.auto,...q],'groups',s.finalSize===20?3:2,s.finalSize===20?1:4)
   }
   if(r.stage==='groups'){
     const tables=qualify(s,'groups'),q=tables.map(t=>t.qualified);
     if(k==='world'){
       if(s.finalSize===40){
         const rank=j=>tables.map(t=>rowsOf(s,s.tables.indexOf(t))[j]).sort((a,b)=>compareRates(a,b)||s.ratings[b.id]-s.ratings[a.id]||a.id-b.id).map(r=>r.id);
         const seconds=rank(1),thirds=rank(2),matches=[];
         s.firsts=rank(0);s.bestSeconds=seconds.slice(0,4);
         for(const id of seconds.slice(4)){
           const rivals=thirds.filter(i=>!q.some(group=>group.includes(i)&&group.includes(id)));
           matches.push(game(id,thirds.splice(thirds.indexOf(rivals.at(-1)),1)[0]))
         }
         matches.push(game(thirds[0],thirds[3]),game(thirds[1],thirds[2]));
         return add(s,'Playoff · Primo turno','play40',matches,{byes:s.bestSeconds})
       }
       return add(s,'Spareggio · Seconde contro terze','single',q.map((g,i)=>game(g[1],q[i^1][2])),{byes:q.map(g=>g[0])})
     }
     if(k==='continental'&&q.length===1)return knockout(s,q[0].slice(1),[q[0][0]]);
     const seeds=q.flat().map(i=>({i,row:rowsOf(s,s.tables.indexOf(tables.find(t=>t.ids.includes(i)))).find(a=>a.id===i),pos:q.find(g=>g.includes(i)).indexOf(i)}));
     return knockout(s,seeds.sort((a,b)=>a.pos-b.pos||compareRates(a.row,b.row)).map(x=>x.i))
   }
   if(r.tag==='away'){
     return add(s,r.base+' · Ritorno','return',r.matches.map(m=>({...game(m.b,m.a),lead:m.score[1]-m.score[0],firstLeg:m.score.slice().reverse()})),{byes:r.byes,inter:!!r.inter})
   }
   if(r.inter)return pools(s,[...s.direct,...r.matches.map(winner)],'groups',k==='world'?3:2,k==='world'?0:4);
   knockout(s,r.byes.length?[...r.byes,...r.matches.map(winner)]:sort(r.matches.map(winner),s.ratings))
 }
 return {start,advance}
}
function clubPlaces(champions,elo){
 const ranked=sort(ids('club').filter(i=>!champions.includes(i)),elo),challenge=[];
 for(const i of ranked.slice(14)){
   if(challenge.filter(j=>CLUBS[j].region===CLUBS[i].region).length<4)challenge.push(i);
   if(challenge.length===8)break
 }
 return [...champions,...ranked.slice(0,14),...challenge]
}
function init(c){
 c.divisions??={};
 c.elo=CLUBS.map(t=>c.elo?.[t.id]??Math.round(1500+(Market.strength(c,t.id)-77)*9));
 if(c.future?.entries?.EU?.length!==12)delete c.future;
 if(!c.future&&c.history.length){
   const last=c.history.at(-1).titles,winner=k=>last.find(x=>x.k===k)?.winner;
   const country=CLUBS[c.club].country,other=sort(members(country),c.elo).find(i=>i!==winner('league'));
   const entries=tickets(c.elo,{[country]:{first:winner('league'),second:other,cup:winner('cup')}});
   const champions=Object.keys(entries).map(r=>r===CLUBS[c.club].region&&winner('continental')!=null?winner('continental'):sort(ids('club').filter(i=>CLUBS[i].region===r),c.elo)[0]);
   c.future={entries,world:clubPlaces(champions,c.elo)};
   c.holders={};for(const y of c.history)for(const t of y.titles)if(['world','nations'].includes(t.k))c.holders[t.k==='world'?'world':zone(t.winner)]=t.winner;
 }
 c.calendar={divisions:{...c.divisions},elo:c.elo.slice(),holders:c.holders||{},hosts:c.hosts||{},entries:c.future?.entries||tickets(c.elo),world:c.year%2===0?c.future?.world:null};
 c.exhibitions=[];c.windows={};delete c.prizes;delete c.review;c.target=0;
}
function update(elo,m){
 const [x,y]=m.pens||m.score,p=1/(1+10**((elo[m.b]-elo[m.a])/400)),delta=(m.mode==='testnat'?8:24)*((x>y?1:x<y?0:.5)-p);
 elo[m.a]+=delta;elo[m.b]-=delta
}
function live(c,tour){
 const elo=c.elo.slice();
 if(!c.prizes)for(const k of modes)for(const r of tour.get(k)?.rounds||[])for(const m of r.matches)if(m.score)update(elo,m);
 return elo
}
function close(c,tour){
 if(c.prizes)return;
 const results={},champions=[],teams={},rows={},elo=c.elo.slice(),home=CLUBS[c.club];
 function account(s,ctx){
   const team=id=>teams[id]??={id,g:0,w:0,titles:0};
   team(s.winner).titles++;
   for(const [j,r] of s.rounds.entries())for(const m of r.matches){
     update(elo,m);
     const [a,b]=m.pens||m.score;
     team(m.a).g++;team(m.b).g++;
     if(a!==b)team(a>b?m.a:m.b).w++;
     const report=m.replay?simulateFixture.report(ctx,m):c.log.find(l=>l.mode===s.mode&&l.year===c.year&&l.round===j);
     if(!report)continue;
     for(const side of [0,1]){
       const id=side?report.b:report.a,against=report.score[1-side],diff=report.score[side]-against;
       report.individual[side].forEach((stat,i)=>{
         const p=report.lineups[side][i],a=rows[p.uid]??={id,name:p.name,g:0,points:0,saves:0,pm:0,assists:0,clean:0,tackles:0,keeper:i===0||p.role==='Portiere',role:p.role};
         a.g++;a.points+=stat.points;a.saves+=stat.saves;a.pm+=p.entry||p.exit?report.goals.filter(g=>g.time>(p.entry||0)&&g.time<=Math.ceil(p.exit??Infinity)).reduce((sum,g)=>sum+(g.team===id?1:-1)*g.points,0):diff;a.assists+=stat.assists;a.tackles+=stat.tackles;a.clean+=+!against;
       })
     }
   }
 }
 const shadow={...c,lineupPool:[],lineupPoolYear:c.year};
 function resolve(k,id){
   const own=tour.get(k);
   if(own&&CLUBS[own.club].country===CLUBS[id].country&&(k!=='league'||(own.tier||'A')===division(id,c.calendar.divisions)))return own;
   const t=makeTour({},null,{calendar:c.calendar,fixture:(...a)=>simulateFixture.rivals(shadow,...a)});
   t.start(k,id,k==='league'?c.legs:1,c.rules,false,c.duration);
   const s=t.finishSeason(k,c.duration);account(s,shadow);return s
 }
 for(const k of modes)if(tour.get(k))account(tour.get(k),c);
 c.moves=[];
 for(const country of countries()){
   const teams=members(country),id=teams.find(i=>division(i,c.calendar.divisions)==='A'),bid=teams.find(i=>division(i,c.calendar.divisions)==='B');
   const l=resolve('league',id),cup=resolve('cup',id),f=cup.rounds.at(-1).matches[0];
   if(bid!=null&&l.down?.length===2){
     const b=resolve('league',bid),up=[b.winner,b.runner];
     for(const i of l.down)c.divisions[i]='B';
     for(const i of up)c.divisions[i]='A';
     c.moves.push({country,up,down:l.down})
   }
   results[country]={first:l.winner,second:l.runner,cup:cup.winner,runner:f.a===cup.winner?f.b:f.a}
 }
 for(const reg of Object.keys(c.calendar.entries)){
   const id=home.region===reg?c.club:members(c.calendar.entries[reg][0].country)[0];
   champions.push(resolve('continental',id).winner)
 }
 const national=[];
 c.holders={...c.calendar.holders};c.hosts={...c.calendar.hosts};
 if(tour.get('world')){c.holders.world=tour.get('world').winner;c.hosts.world=tour.get('world').host}
 if(tour.get('nations'))for(const a of Object.keys(titles)){
   const id=zone(c.nation)===a?c.nation:ids('nation').find(i=>zone(i)===a);
   const cup=resolve('nations',id);national.push(cup.winner);c.holders[a]=cup.winner;c.hosts[a]=cup.host
 }
 c.elo=elo.map(Math.round);
 c.future={entries:tickets(c.elo,results,c.divisions),world:clubPlaces(champions,c.elo),champions,national};
 c.prizes=Honours.awards(c,rows,teams);
 Honours.settle(c);
}
function stageNav(s,route){
 const active=stageView==='bracket'?(s.rounds[roundIndex]?.inter?'inter':'ko'):s.tables[tableIndex]?.stage;
 const steps=s.mode==='league'?[['league','Classifica'],['ko','Playoff']]:s.mode==='continental'?[['pre','Preliminari'],['groups','Gironi'],['ko','Tabellone']]:[...(s.mode==='clubworld'&&!s.worldLegs?[]:[['qualifier','Qualificazioni']]),['groups','Fase finale · '+s.finalSize],['ko','Tabellone']];
 if(['world','clubworld'].includes(s.mode))steps.splice(s.mode==='world'||s.worldLegs?1:0,0,['inter','Spareggi intercontinentali']);
 return '<div class="optionRow seasonSteps">'+steps.map(([k,label])=>{
   const disabled=k==='inter'?!s.inter:k==='ko'?!s.rounds.some(r=>r.knockout&&!r.inter&&r.tag!=='pre'):k!=='pre'&&!s.tables.some(t=>t.stage===k);
   return action(route+':'+(k==='ko'?'bracket':k),label,(active===k&&!(k==='ko'&&s.rounds[roundIndex]?.tag==='pre')||k==='pre'&&active==='ko'&&s.rounds[roundIndex]?.tag==='pre')?'active':'',disabled?'disabled':'')
 }).join('')+'</div>'+drawInfo(s)+'<p class="note">'+(s.mode==='world'&&s.finalSize===32?'Edizione precedente · 32 finaliste. Il nuovo formato si applica al prossimo Mondiale.':s.worldLegs?phrases.clubworld:rules[s.mode])+'</p>'
}
function tier(c,e){
 const name=id=>CLUBS[id].name;
 return '<div class="ccScrollable"><table class="standings"><thead><tr><th>Campionato</th><th>Indice</th><th>Campione</th><th>Seconda ammessa</th><th>Preliminari</th></tr></thead><tbody>'+Object.values(e).flat().sort((a,b)=>b.points-a.points).map(t=>'<tr class="'+(t.country===CLUBS[c.club].country?'marked':'')+'"><td>'+t.country+'</td><td>'+Math.round(t.points)+'</td><td>'+name(t.first)+'</td><td>'+(t.second?name(t.secondId):'—')+'</td><td>'+name(t.prelim)+'</td></tr>').join('')+'</tbody></table></div>'
}
function ranking(c,tour,kind,reg){
 const elo=live(c,tour),all=sort(ids(kind),elo),regions=kind==='club'?REGIONS:titles;
 const regionOf=i=>kind==='club'?CLUBS[i].region:zone(i);
 const members=all.filter(i=>!reg||reg===regionOf(i)),own=c[kind],next=!!c.prizes;
 return '<section class="panel vbRank"><div class="ccTitle"><h3>Ranking · '+(next?'Fine stagione':'In corso')+'</h3>'+select('vbRegion','Area',[['','Mondo'],...Object.entries(regions)],reg)+'</div><div class="optionRow">'+['club','nation'].map(k=>action('car:rank:'+k,k==='club'?'Club':'Nazionali',k===kind?'active':'')).join('')+'</div><p class="note">Punteggio Elo · '+CLUBS[own].name+' è al '+(all.indexOf(own)+1)+'º posto mondiale. Le amichevoli internazionali valgono un terzo di una gara ufficiale. Le amichevoli di club sono escluse. Le altre competizioni si aggiornano a fine stagione.</p><div class="ccScrollable vbList"><table class="standings"><thead><tr><th>#</th><th>Squadra</th><th>Mondo</th><th>Elo</th></tr></thead><tbody>'+members.map((i,j)=>'<tr class="'+(i===own?'marked':'')+'"><td>'+(j+1)+'</td><td><div class="teamCell">'+crest(i)+CLUBS[i].name+'</div></td><td>'+(all.indexOf(i)+1)+'</td><td>'+Math.round(elo[i])+'</td></tr>').join('')+'</tbody></table></div></section>'+
 '<section class="panel vbRank"><h3>Accesso alle coppe · Stagione '+(c.year+Number(next))+'</h3><p class="note">Indice medio dei quattro migliori club per Paese. Il primo anno si parte dalla forza delle rose. '+rules.continental+'</p>'+tier(c,(next?c.future:c.calendar).entries)+((next?c.future:c.calendar).world&&(c.year+Number(next))%2===0?'<h4>Mondiale per club · Ammesse</h4><p>'+ (next?c.future:c.calendar).world.slice(0,20).map(i=>CLUBS[i].name).join(' · ')+'</p><h4>Spareggi</h4><p>'+(next?c.future:c.calendar).world.slice(20).map(i=>CLUBS[i].name).join(' · ')+'</p>':'')+'</section>'
}
function prizes(c){return Honours.archive(c)}
return {division,update,winner,shoot,drawInfo,zone,cupName,build,init,close,rules,stageNav,ranking,prizes,tickets}
})();
