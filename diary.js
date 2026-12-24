const Diary=(()=>{
 const start=c=>2025+c.year;
 const asDate=(c,n)=>new Date(Date.UTC(start(c),6,1+n,12));
 const date=(c,n)=>asDate(c,n).toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
 const season=c=>start(c)+'/'+String(start(c)+1).slice(-2);
 function day(s,i=s.round){
   const r=s.rounds[i];
   if(s.mode==='league'){
     const n=(s.order.length-1)*s.variant;
     return i<n?38+10*Math.round(i*21/(n-1)):251+4*(i-n)
   }
   if(s.mode==='cup')return [61,101,161,211,293][i+5-s.rounds.length];
   if(s.mode==='continental')return [31,51,71,81,91,111,131,141,151,171,191,201,221,241][i];
   if(s.mode==='clubworld')return [296,299,308,311,314,317,320,323,326][i];
   if(r.stage==='qualifier')return 44+10*(s.mode==='world'?i:Math.round(i*13/5));
   if(r.inter)return 214+10*(i-14);
   if(s.finalSize===40)return 332+4*(i-s.rounds.findIndex(r=>r.stage==='groups'));
   return 336+(i-s.rounds.findIndex(r=>r.stage==='groups'))*4
 }
 function venue(id){
   const t=CLUBS[id],special=({Bolzano:[0,'Dolomiti Dome'],Roma:[2,'Foro Solare'],Milano:[3,'Navigli Arena'],Tokyo:[1,'Shin Neon'],Italia:[0,'Arena Azzurra'],Brasile:[4,'Aurora Verde'],Shanghai:[1,'Pearl Dome'],Madrid:[2,'Sol Arena'],Londra:[5,'Thames Foundry'],Parigi:[3,'Seine Lumière']})[t.city],theme=special?.[0]??id%6;
   const name=['Glacier Dome','Pulse Park','Solar Bowl','Orbit Hall','Jade Arena','Titan Ground'][theme];
   return {name:t.city+' · '+(special?.[1]||name),theme,seats:(t.tier==='B'?7200:18000)+((id*1297+711)% (t.tier==='B'?9500:41800))}
 }
 function moves(c){
   if(!c.moves?.length)return '';
   return '<section class="panel vbRank"><h3>Promozioni e retrocessioni</h3>'+c.moves.map(m=>'<div class="vbMove"><b>'+m.country+'</b><span>↑ '+m.up.map(i=>CLUBS[i].city).join(' · ')+'</span><span>↓ '+m.down.map(i=>CLUBS[i].city).join(' · ')+'</span></div>').join('')+'</section>'
 }
 function render(c,tour,keys,f,month){
   const entries=c.log.flatMap((m,i)=>m.year===c.year?[{day:m.day??i,mode:m.mode,title:m.label,id:m.b,score:m.score,act:'car:match:'+i}]:[]);
   for(const e of c.exhibitions||[])entries.push({day:e.day??e.i,mode:e.kind==='club'?'friendly':'testnat',id:e.id,title:e.title,act:'car:tab:home'});
   for(const k of keys){
     const s=tour.get(k);if(!s||s.done)continue;
     s.rounds.forEach((r,i)=>{
       const m=r.matches.find(x=>!x.score&&(x.a===s.club||x.b===s.club));
       if(m)entries.push({day:day(s,i),mode:k,title:(m.a===s.club?'Casa':'Trasferta')+' · '+r.name,id:m.a===s.club?m.b:m.a,act:'car:open:'+k})
     })
   }
   entries.sort((a,b)=>a.day-b.day);
   const blocks=['Lug','Ago','Set','Ott','Nov','Dic','Gen','Feb','Mar','Apr','Mag','Giu'];
   const current=entries.find(x=>!x.score);
   const mo=x=>(asDate(c,x.day).getUTCMonth()+6)%12;
   const filter=month??(current?mo(current):-1);
   const buttons=[[-1,'Tutto'],...blocks.map((x,i)=>[i,x])].map(([i,v])=>action('car:month:'+i,v,filter===i?'on':'')).join('');
   const rows=entries.filter(x=>filter===-1||mo(x)===filter);
   return '<section class="panel vbRank"><div class="ccTitle"><h3>Calendario '+season(c)+'</h3>'+action('car:tab:home','Torna alla stagione ›')+'</div><div class="vbMonths">'+buttons+'</div><p class="note">Le gare a eliminazione diretta si aggiungono al passaggio del turno. Seleziona un risultato per il referto.</p>'+ (rows.map(x=>action(x.act,'<time>'+date(c,x.day)+'</time>'+crest(x.id)+'<span><small>'+compName(x.mode,c[kindOf(x.mode)])+' · '+x.title+'</small><b>'+CLUBS[x.id].name+'</b></span><strong>'+(x.score?x.score.join('–'):x===current?'Prossima':'›')+'</strong>','vbDate'+(x===current?' on':''))).join('')||'<p>Nessun incontro confermato nel mese.</p>')+'</section>'+moves(c)
 }
 function intro(c){
   const t=CLUBS[c.club],v=venue(t.id),tier=Season.division(t.id,c.calendar?.divisions);
   return '<section class="vbIntro" style="--club:'+t.color+'">'+crest(c.club)+'<div><small>STAGIONE '+season(c)+' · SERIE '+tier+'</small><h3>'+v.name+'</h3><span>'+v.seats.toLocaleString('it-IT')+' posti · '+(tier==='B'?'Obiettivo promozione':'Obiettivo playoff')+'</span></div>'+action('car:tab:dates','Calendario ›')+'</section>'
 }
 return {day,date,venue,moves,render,intro,season}
})();
