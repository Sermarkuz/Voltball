const Honours=(()=>{
 const goals=['Vinci il 30% delle gare del club','Vinci il 50% delle gare del club','Porta a casa un trofeo del club'];
 const money=n=>n.toLocaleString('it-IT')+' €';
 function progress(c){
   const games=c.log.filter(m=>m.year===c.year&&!['friendly','testnat'].includes(m.mode));
   const played=games.filter(m=>m.a===c.club),won=played.filter(m=>(m.pens||m.score)[0]>(m.pens||m.score)[1]).length;
   const trophies=played.filter(m=>m.champion).length;
   const target=c.target||0,rate=won/Math.max(1,played.length);
   const completed=target===2?trophies>0:rate>=[.3,.5][target];
   const national=games.filter(m=>m.a===c.nation&&m.score[0]>m.score[1]).length;
   const bonus=Math.round(Market.grant(c.club,c.calendar?.divisions?.[c.club])*[.04,.1,.22][target]/10000)*10000;
   return {target,won,total:played.length,trophies,completed,national,bonus,rate:Math.round(rate*100)}
 }
 function settle(c){
   const p=progress(c),old=c.reputation??50;
   p.delta=(p.completed?[3,7,13][p.target]:[-2,-5,-8][p.target])+Math.min(p.national,5)+p.trophies*2;
   c.reputation=Math.max(0,Math.min(100,old+p.delta));p.delta=c.reputation-old;
   p.reward=(p.completed?p.bonus:0)+Math.max(0,c.reputation-50)*25000;
   if(p.reward)Market.reward(c,p.reward,'Premi dirigenza e reputazione');
   c.review={...p,reputation:c.reputation}
 }
 function board(c){
   const p=c.review||progress(c);
   if(c.prizes&&!c.review)return '';
   return '<section class="panel vbRank vbBoard"><div class="ccTitle"><h3>Dirigenza</h3><b>Reputazione '+(c.reputation??50)+'/100</b></div>'+
   (!p.total&&!c.review?'<p class="note">Scegli un obiettivo prima della prima gara ufficiale del club. Più rischi, più puoi guadagnare.</p><div class="optionRow">'+goals.map((v,i)=>action('car:target:'+i,['Consolidamento','Ambizione','Titolo'][i],p.target===i?'active':'')).join('')+'</div>':'')+
   '<h4>'+goals[p.target]+'</h4><p>'+p.won+' vittorie su '+p.total+' · '+p.rate+'% · Trofei '+p.trophies+'</p><progress max="100" value="'+(p.target===2?Number(p.completed)*100:Math.min(100,p.rate/[.3,.5][p.target]))+'"></progress><p>'+
   (c.review?(p.completed?'Obiettivo centrato':'Obiettivo mancato')+' · '+money(p.reward)+' incassati':'Bonus obiettivo · '+money(p.bonus))+'</p><small>Vittorie in nazionale · '+p.national+'. Le prime cinque aumentano la reputazione. Ogni punto di reputazione oltre 50 vale 25.000 € a fine anno.</small></section>'
 }
 function awards(c,rows,teams){
   const pool=new Map();
   for(const t of CLUBS)if(t.kind==='club')for(const p of Market.roster(c,t.id))pool.set(p.uid,{club:t.id,country:p.country});
   const all=Object.entries(rows).filter(([uid])=>pool.has(uid)).map(([uid,a])=>({...a,...pool.get(uid)}));
   const award=(title,unit,fn,filter=()=>true)=>{
     const a=all.filter(filter).sort((a,b)=>fn(b)-fn(a))[0];
     return {title,unit,name:a.name,id:a.club,country:a.country,value:Math.round(fn(a)*10)/10}
   };
   const result=[award('Giocatore dell’anno','indice',a=>(a.points+3*a.assists+a.tackles+2*a.saves+.25*a.pm)/(a.g+6)),award('Miglior portiere','indice',a=>(a.saves*2+a.clean*5+a.pm*.35)/(a.g+6),a=>a.keeper),award('Capocannoniere','pt',a=>a.points),award('Miglior assistman','assist',a=>a.assists),award('Miglior difensore','contrasti',a=>a.tackles,a=>a.role==='Difensore')];
   const ranked=Object.values(teams).map(t=>({...t,index:Math.round(100*t.w/t.g+15*t.titles)})).sort((a,b)=>b.index-a.index||b.w-a.w);
   const manager=ranked.slice().sort((a,b)=>(b.index-c.calendar.elo[b.id]/10)-(a.index-c.calendar.elo[a.id]/10))[0];
   const id=manager.id;
   const name=id===c.club||id===c.nation?Gala.coaches[c.coaches?.[id]??id%3][0]:['Ari','Milo','Nora','Dani','Eli','Rui','Sam','Kai','Lia','Elia','Noa'][id%11]+' '+CLUBS[id].players[0].name.split(' ').slice(1).join(' ');
   result.push({title:'Allenatore dell’anno',name,id,value:manager.w,unit:'vittorie',country:CLUBS[id].country});
   for(const k of ['club','nation']){
     const t=ranked.find(a=>CLUBS[a.id].kind===k);
     result.push({title:k==='club'?'Club dell’anno':'Nazionale dell’anno',name:CLUBS[t.id].name,id:t.id,value:t.titles,unit:'trofei',team:true,country:CLUBS[t.id].country,detail:t.w+' vittorie in '+t.g+' gare'})
   }
   return result
 }
 function identity(p){
   const flag=CLUBS.find(t=>t.kind==='nation'&&t.country===p.country);
   return (flag?crest(flag.id)+p.country+' · ':'')+(p.team?p.detail:CLUBS[p.id].name)
 }
 function show(c,i=0){
   const list=c.prizes;if(!list?.[i])return;
   const p=list[i],last=i===list.length-1;
   SFX.play('win');
   openBox('Gala di fine stagione','<div class="honStage"><small>VOLTBALL &nbsp; / &nbsp; '+Diary.season(c)+' &nbsp; / &nbsp; '+(i+1)+' DI '+list.length+'</small><h3>'+p.title+'</h3>'+Gala.celebration(p.id,p.team?'Vincitori':p.name,true)+'<h2>'+p.name+'</h2><p>'+identity(p)+'</p><b>'+p.value+' '+(p.unit||'')+'</b></div><div class="rowButtons">'+sec('car:palmares','Tutti i premi')+prim(last?'car:palmares':'car:gala:'+(i+1),last?'Concludi':'Prossimo premio','cup')+'</div>','pickbox')
 }
 function archive(c){
   const seasons=[...c.history,{year:c.year,prizes:c.prizes,review:c.review}].reverse();
   return (c.prizes?'<section class="panel vbRank">'+prim('car:gala:0','Rivedi il gala','cup')+'</section>':'')+seasons.map(y=>!y.prizes?(y.year===c.year?'<section class="panel vbRank"><h3>Premi di fine stagione</h3><p>Completa la stagione per scoprire i vincitori.</p></section>':''):'<section class="panel vbRank"><h3>Premi · '+Diary.season(y)+'</h3>'+(y.review?'<p>Reputazione '+y.review.reputation+'/100 · '+(y.review.delta>=0?'+':'')+y.review.delta+' · Bonus '+money(y.review.reward)+'</p>':'')+'<div class="honGrid">'+y.prizes.map((p,j)=>'<article>'+crest(p.id)+'<div><small>'+p.title+'</small><strong>'+p.name+'</strong><span>'+identity(p)+'</span><b>'+p.value+' '+(p.unit||['indice','indice','pt','assist','contrasti'][j])+'</b></div></article>').join('')+'</div></section>').join('')+'<p class="note">I premi individuali considerano i professionisti dei club e tutte le loro gare ufficiali, anche in nazionale. Per le squadre contano percentuale di vittorie e 15 punti per trofeo. Per i tecnici si premiano i risultati rispetto all’Elo iniziale.</p>'
 }
 return {awards,archive,board,settle,show,progress}
})();
