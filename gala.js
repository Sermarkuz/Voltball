const Gala=(()=>{
 const refs=[['Lina Serra','Rigorosa',.18],['Ken Mori','Lascia correre',-.12],['Luca Vidal','Equilibrato',0],['Ama Mensah','Tutela il possesso',.27]];
 const coaches=[['Eva Costa','Pressing','+4 ai difensori e alle ali'],['Noah Park','Ripartenze','+5 alla punta e alle ali'],['Idris Touré','Blocco basso','+6 al portiere e al difensore']];
 const mods=[['Guanti magnetici','+10% reattività in porta'],['Scudo ionico','+0,25 s di protezione'],['Propulsori','+8% velocità'],['Impulso al plasma','+9% velocità di tiro']];
 function ref(a,b,j=0){return refs[(a+b+j)%refs.length]}
 function bonus(id,i,coach){return [[0,4,4,4,0],[0,0,5,5,5],[6,6,0,0,0]][coach??id%3][i]}
 function staff(c){
   return '<section class="panel vbRank"><h3>Allenatori</h3><p class="note">Scegli una guida per ciascuna squadra. Il bonus di reparto vale in campo e in simulazione.</p>'+[c.club,c.nation].map(id=>'<h4>'+CLUBS[id].name+'</h4><div class="vbStaff">'+coaches.map(([name,type,desc],i)=>action('car:coach:'+id+'-'+i,'<b>'+name+'</b>'+type+'<small>'+desc+'</small>',(c.coaches?.[id]??id%3)===i?'on':'')).join('')+'</div>').join('')+'</section><section class="panel vbRank"><h3>Officina cyborg · '+(c.market.budget/1e6).toFixed(2)+' mln €</h3><p class="note">Un modulo per atleta del club. Il modulo segue il giocatore anche in nazionale. Ogni installazione costa 1 mln € e aggiunge 3 punti al valore in simulazione. La sostituzione rimuove il vecchio modulo.</p>'+Market.roster(c,c.club).map((p,j)=>'<div class="vbGame"><strong>'+p.name+' · '+p.role+'</strong><div class="vbStaff">'+mods.map(([title,desc],i)=>i===0!== (p.role==='Portiere')?'':action('car:upgrade:'+j+'-'+i,'<b>'+title+'</b><small>'+desc+'</small>'+(c.mods?.[p.uid]===i?'Installato':'1 mln €'),c.mods?.[p.uid]===i?'on':'',c.mods?.[p.uid]===i||c.market.budget<1000000?'disabled':'')).join('')+'</div>').join('')+'</section><section class="panel vbRank"><h3>Arbitri</h3><p>Tempo di protezione dopo una conquista del pallone</p>'+refs.map(([n,d,x])=>'<p>'+n+' · '+d+' · '+(x>0?'+':'')+x+' s</p>').join('')+'</section>'
 }
 function manage(c,b,d){
   const [id,i]=d.split('-').map(Number);
   if(b==='coach'){(c.coaches??={})[id]=i;return}
   const p=Market.roster(c,c.club)[id];
   if(c.mods?.[p.uid]!==i&&Market.reward(c,-1000000,mods[i][0]+' · '+p.name))(c.mods??={})[p.uid]=i
 }
 function before(s,go){
   const r=s?.rounds[s.round];
   if(!r)return false;
   if((r.name==='Finale'||r.step===1&&r.pairs?.length===1)&&!s.openedFinal){
     const m=r.matches[0],v=Diary.venue(s.host??m.a);
     s.openedFinal=true;SFX.play('win');
     openBox('Cerimonia di apertura','<div class="vbStage"><small>'+compName(s.mode,s.club)+' · FINALE</small><h2>'+v.name+'</h2><p>'+v.seats.toLocaleString('it-IT')+' spettatori</p><div class="vbWalk">'+crest(m.a)+icon('cup')+crest(m.b)+'</div><h3>'+CLUBS[m.a].name+' – '+CLUBS[m.b].name+'</h3><p>Ingresso delle squadre · Arbitro '+ref(m.a,m.b,s.round)[0]+'</p></div><div class="rowButtons">'+prim(go,'Inizia la finale')+'</div>','pickbox');return true
   }
   if(!s.modern||!['groups','qualifier'].includes(r.stage)||s.seen?.[r.stage])return false;
   draw(s,r.stage,go);return true
 }
 function draw(s,k,go='close'){
   const ts=s.tables.filter(t=>t.stage===k),home=ts.find(t=>t.ids.includes(s.club));
   if(!ts.length)return;
   (s.seen??={})[k]=true;SFX.play('start');
   const groups=ts.slice().sort((a,b)=>Number(b===home)-Number(a===home));
   openBox('Cerimonia del sorteggio','<div class="vbStage"><small>VOLTBALL &nbsp; / &nbsp; '+compName(s.mode,s.club)+'</small><h2>'+(k==='groups'?'Fase finale':'Qualificazioni')+'</h2>'+ (s.host!=null?'<p>'+crest(s.host)+' Ospita '+CLUBS[s.host].name+(s.auto.length>1?' · Wild card '+CLUBS[s.auto[1]].name:'')+'</p>':'')+'<p>Fasce per ranking · Una squadra per fascia in ciascun girone</p></div><div class="vbDraw">'+groups.map(t=>'<section><h4>'+t.name+'</h4>'+t.ids.map((id,j)=>'<div style="--j:'+j+'" class="'+(id===s.club?'vbOwn':'')+'"><small>F'+(j+1)+'</small>'+crest(id)+CLUBS[id].name+'</div>').join('')+'</section>').join('')+'</div><div class="rowButtons">'+prim(go,'Continua','check')+'</div>','pickbox')
 }
 function celebration(id,title,champ){
   const team=CLUBS[id];
   return '<div class="vbParty" style="--team:'+team.color+'"><div class="vbCrowd">'+Array.from({length:110},(_,i)=>'<i style="--i:'+i+';--clr:'+['#ffcc67','#fff','var(--team)','#b9f4ff'][i%4]+'"></i>').join('')+'</div><div class="vbPodium">'+[1,2,3,4,5].map(i=>'<b style="--i:'+i+'">'+(i===3?crest(id):'')+'</b>').join('')+'</div>'+(champ?'<div class="vbCup">'+icon('cup')+'</div>':'')+Array.from({length:36},(_,i)=>'<span style="left:'+(i*29%100)+'%;animation-delay:-'+(i*.17)+'s;background:'+['#ffc95a','#afff53','#37e1ff','#ff6974'][i%4]+'"></span>').join('')+'<strong>'+title+' · '+team.name+'</strong></div>'
 }
 function milestones(s,j){
   const r=s.rounds[j],after=s.rounds[s.round];
   if(s.done)return s.winner===s.club?'Campioni!':'';
   if(r.tag==='cross')return after.inter?'':'Qualificati!';
   if(r.stage==='qualifier'&&after.stage!=='qualifier')return after.inter?'Accesso agli spareggi!':'Qualificati!';
   if(r.tag==='series'&&after.step!==1||r.tag==='away')return '';
   if(r.knockout||after.knockout)return 'Turno superato!';
   return ''
 }
 let penalty;
 function shoot(pair,cb){
   penalty={pair,cb,score:[0,0],step:0,text:'Cinque tiri per parte. Poi a oltranza.'};paint()
 }
 function paint(){
   const p=penalty;
   openBox('Duello ai rigori','<div class="vbStage"><h3>'+CLUBS[p.pair[0]].code+' &nbsp; '+p.score.join(' – ')+' &nbsp; '+CLUBS[p.pair[1]].code+'</h3><p>'+p.text+'</p><h2>'+(p.step%2?'Scegli dove tuffarti':'Scegli dove tirare')+'</h2><div class="vbGoal">'+['Sinistra','Centro','Destra'].map((t,i)=>action('kick:'+i,t)).join('')+'</div><p>Serie '+(1+Math.floor(p.step/2))+'</p></div>','compact',true)
 }
 function kick(i){
   const p=penalty;if(!p)return;
   const side=p.step%2,other=Math.floor(Math.random()*3),goal=i!==other;
   p.step++;if(goal)p.score[side]++;
   p.text=(side?'Loro':'Tu')+' · '+(goal?'Gol!':'Parata!')+' · '+['Sinistra','Centro','Destra'][side?other:i];
   SFX.play(goal?'goal':'dash');
   if(p.step>=10&&!(p.step%2)&&p.score[0]!==p.score[1]){penalty=null;closeBox();p.cb(p.score)}else paint()
 }
 return {before,draw,staff,manage,ref,coaches,bonus,celebration,milestones,shoot,kick}
})();
