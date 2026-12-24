const Bench=(()=>{
 function diagnosis(n){
   return ['','Contusione','Trauma alla caviglia','Danno al ginocchio bionico'][n]||'Infortunio'
 }
 function prognosis(n){return diagnosis(n)+' · '+n+(n===1?' gara':' gare')+' di stop'}
 const tactics=['Equilibrio','Pressing','Blocco basso','Attacco'];
 const injury=(c,p)=>c.medical?.[p.uid]?.out||0;
 const ban=(c,p,id)=>c.medical?.[p.uid]?.['ban'+CLUBS[id].kind]||0;
 function pool(c,id,ex=false){
   const ps=Market.roster(c,id),ok=p=>!injury(c,p)&&(ex||!ban(c,p,id));
   const starters=Market.lineup(c,id),avail=ps.slice(5).filter(ok);
   const five=starters.map((p,j)=>{
     if(ok(p))return p;
     const i=avail.findIndex(q=>(q.role==='Portiere')===(j===0));
     if(i!==-1)return avail.splice(i,1)[0];
     return {...p,name:'Vivaio '+CLUBS[id].code+' '+(j+1),uid:'y'+id+'-'+j,number:70+j,rating:57,mod:null}
   });
   return {five,bench:avail.map(p=>({...p,mod:c.mods?.[p.uid]}))}
 }
 function init(g,c){
   g.events=[];g.strategy=0;g.changes=0;
   g.bench=g.teams.map(t=>c?pool(c,t.id,!!g.exhibition).bench:Market.roster({year:1,club:t.id},t.id).slice(5));
   g.teams.forEach((t,s)=>{
     t.players=t.players.map((p,i)=>({...p,uid:p.uid||'v'+t.id+'-'+i,role:p.role||['Portiere','Difensore','Ala','Ala','Punta'][i],entry:0}));
     if(!g.bench[s].length&&!c)g.bench[s]=[0,1,2].map((n)=>({uid:'r'+t.id+'-'+n,name:t.code+' Riserva '+(n+1),number:40+n,role:['Portiere','Difensore','Punta'][n],rating:72}));
   });
   g.engine.sent=[[],[]];g.engine.onFoul=(a,b)=>foul(g,a,b)
 }
 function event(g,s,i,what){
   const p=g.teams[s].players[i],item={time:Math.ceil(g.elapsed),side:s,uid:p.uid,name:p.name,what};
   g.events.push(item);$('#liveNote').textContent=what+' · '+p.name;
   return item
 }
 function foul(g,a,b){
   const e=g.engine,s=a.s,i=a.i,p=g.teams[s].players[i],r=e.individual[s][i];
   const risk=.16+e.ref[2]*.4+(s===0&&e.strategy===1?.06:0);
   if(Math.random()>risk)return false;
   r.fouls=(r.fouls||0)+1;
   let what='Fallo',card=Math.random();
   if(card<.55){r.yellow=(r.yellow||0)+1;what='Ammonizione'}
   if((card<.065||r.yellow>=2)&&e.sent[s].length<2){
     r.red=1;what=r.yellow>=2?'Doppio giallo · Espulso':'Rosso diretto';
     e.sent[s].push(i);a.off=true;p.exit=g.elapsed;
     if(e.active===a)e.active=e.nearest(0,b)
   }
   event(g,s,i,what);
   const victim=g.teams[b.s].players[b.i];
   if(!victim.hurt&&Math.random()<.14){
     victim.hurt=1+Math.floor(Math.random()*3);b.hurt=true;
     if(b.s===0)g.medicalPause=true;event(g,b.s,b.i,prognosis(victim.hurt));what+=' · Infortunio';
   }
   a.lunge=0;a.stun=1.1;a.cd=1.6;b.protect=1.6;e.b.assist=null;
   g.phase='freekick';g.left=1.45;g.signal(what,p.name+' · Punizione '+g.teams[b.s].city);SFX.play('end');
   return true
 }
 function menu(g){
   const ps=g.teams[0].players;
   const warning=ps.slice(0,5).filter((p,i)=>p.hurt&&!g.engine.individual[0][i].red).map(p=>'<div style="background:#4c2031;border-left:4px solid #ff7786;padding:12px;color:white"><b>✚ Infortunio · '+p.name+'</b><br>'+prognosis(p.hurt)+'<br>Velocità ridotta al 54%. Puoi effettuare un cambio se hai una riserva disponibile.</div>').join('');
   return '<div class="vbBench">'+warning+'<h4>Tattica</h4><div class="optionRow">'+tactics.map((t,i)=>action('strategy:'+i,t,i===g.strategy?'active':'')).join('')+'</div><p class="note">'+['Assetto standard','Pressione più intensa, più rischio di fallo','Linea bassa e copertura centrale','Ali e punta più avanzate'][g.strategy]+'</p><h4>Sostituzioni · '+g.changes+'/3</h4>'+ps.slice(0,5).map((p,i)=>{
     const r=g.engine.individual[0][i],res=g.bench[0].map((q,j)=>(q.role==='Portiere')===(i===0)?[j,q.name+' · '+q.rating]:null).filter(Boolean);
     return '<div class="subrow"><span>'+p.name+'<small>'+p.role+' · '+(r.red?'🟥 Espulso':(r.yellow?'🟨 ':'')+(p.hurt?'Infortunato':Math.round(g.engine.squads[0][i].energy*100)+'% energia'))+'</small></span>'+(res.length&&!r.red&&g.changes<3?select('sub'+i,'Cambio per '+p.name,res,res[0][0])+action('changeon:'+i,'Cambia','vbDrawBtn'):'')+'</div>'
   }).join('')+(g.bench[0].length?'':'<p class="note">Panchina vuota. Convoca riserve o amplia la rosa.</p>')+events(g.events)+'</div>'
 }
 function change(g,i,j){
   const t=g.teams[0],e=g.engine,sub=g.bench[0][j],a=e.squads[0][i],out=t.players[i];
   if(!sub||a.off||g.changes>=3||(sub.role==='Portiere')!==(i===0))return;
   const archive=t.players.length;
   for(const goal of g.goals)if(goal.team===t.id){
     if(goal.player===i)goal.player=archive;
     if(goal.assist===i)goal.assist=archive
   }
   g.changes++;g.bench[0].splice(j,1);out.exit=g.elapsed;
   t.players.push(out);t.players[i]={...sub,entry:g.elapsed};
   const rs=e.individual[0];rs.push(rs[i]);rs[i]=Object.fromEntries(Object.keys(rs[i]).map(k=>[k,0]));
   Object.assign(a,{energy:1,tired:false,hurt:false,stun:0,mod:sub.mod,quality:Math.max(-1,Math.min(1,(sub.rating-75)/20))});
   if(e.b.assist===a)e.b.assist=null;
   event(g,0,i,'Entra per '+out.name);
 }
 function events(list){
   return !list?.length?'':'<div class="vbLog">'+list.map(x=>'<p>'+fmt(x.time)+' · '+x.name+' · '+x.what+'</p>').join('')+'</div>'
 }
 function settle(c,m,ex){
   const med=c.medical??={},kind=CLUBS[m.a].kind,key='ban'+kind,y='yellow'+kind;
   for(const x of Object.values(med)){
     if(x.out)x.out--;
     if(!ex&&x[key])x[key]--
   }
   for(const [i,p] of m.lineups[0].entries()){
     const stat=m.individual[0][i],x=med[p.uid]??={name:p.name};
     if(p.hurt){x.out=p.hurt;x.reason=diagnosis(p.hurt)}
     if(!ex){
       if(stat.red){x[key]=stat.yellow>=2?1:2;x[y]=0}
       else if(stat.yellow){x[y]=(x[y]||0)+1;if(x[y]>=3){x[key]=1;x[y]=0}}
     }
   }
 }
 function health(c){
   const rows=Object.values(c.medical||{}).filter(x=>x.out||x.banclub||x.bannation||x.yellowclub||x.yellownation);
   return '<section class="panel vbRank"><h3>Infermeria e disciplina</h3>'+(rows.map(x=>'<p><b>'+x.name+'</b> · '+[x.out?(x.reason||'Infortunio')+' · '+x.out+(x.out===1?' gara residua':' gare residue'):'',...['club','nation'].map(k=>x['ban'+k]?'Squalifica '+(k==='club'?'club':'nazionale')+' · '+x['ban'+k]+' gare':x['yellow'+k]?'Gialli '+(k==='club'?'club':'nazionale')+' · '+x['yellow'+k]+'/3':'')].filter(Boolean).join(' · ')+'</p>').join('')||'<p>Nessun provvedimento o infortunio.</p>')+'<p class="note">Tre gialli o doppia ammonizione valgono una gara di stop, rosso diretto due. Le amichevoli non scontano squalifiche. Gli indisponibili sono sostituiti dalla panchina o dal vivaio.</p></section>'
 }
 return {prognosis,init,menu,change,events,settle,health,pool}
})();
