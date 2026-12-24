(() => {
  'use strict';
  const PAGE=8;
  const fields=['fouls','yellow','red','against','delta','clean','allowed','shots','passes','completed','tackles','saves','assists','goal','long','td','points','seconds','possession','distance'];
  const labels={fouls:'Falli',yellow:'Gialli',red:'Rossi',against:'Pt subiti',delta:'+ / −',clean:'Porta inviolata',allowed:'Gol subiti',saveRate:'% parate',name:'Giocatore',games:'Gare',shots:'Tiri',passes:'Passaggi',completed:'Riusciti',tackles:'Contrasti',saves:'Parate',assists:'Assist',goal:'Gol',long:'Da lontano',td:'Mete',points:'Punti',seconds:'Tempo',possession:'Possesso',distance:'Metri',accuracy:'Prec.',conversion:'Gol / tiri',avg:'Pt / gara'};
  const groups={
    keepers:['Portieri','delta','games','saves','saveRate','allowed','against','clean'],
    attack:['Attacco','points','games','goal','long','td','assists','shots','conversion','avg'],
    game:['Manovra','passes','completed','accuracy','assists','possession','seconds','distance'],
    cards:['Disciplina','fouls','yellow','red','games'],
    defense:['Difesa','saves','tackles','games','passes','completed','accuracy','seconds','distance']
  };
  const nfmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:1});
  const nf=n=>nfmt.format(n);
  const esc=x=>String(x??'').replace(/[<>"'&]/g,z=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[z]);
  const tally=()=>Object.fromEntries(fields.map(k=>[k,0]));
  const ratio=(n,d)=>d?100*n/d:null;
  const pct=(n,d)=>d?Math.round(ratio(n,d))+'%':'–';
  const ids=m=>[m.a,m.b];
  const player=(m,s,i)=>m.lineups?.[s]?.[i]??CLUBS[ids(m)[s]].players[i];
  const outcome=m=>m.pens?(m.pens[0]>m.pens[1]?'V':'P'):m.score[0]===m.score[1]?'N':m.score[0]>m.score[1]?'V':'P';
  const outcomeName={V:'Vittoria',N:'Pareggio',P:'Sconfitta'};
  const outcomeTag=m=>'<span class="csTag cs'+outcome(m)+'" title="'+outcomeName[outcome(m)]+'" aria-label="'+outcomeName[outcome(m)]+'">'+outcome(m)+'</span>';
  const duration=m=>fmt(Math.round(m.elapsed));
  const desc=m=>'Anno '+m.year+' · '+compName(m.mode,m.a)+(m.label?' · '+esc(m.label):'');
  const source=m=>m.simulated?'Simulata':'Giocata';
  const btn=(key,text,cl='',attrs='')=>'<button type="button" class="'+cl+'" data-cs="'+key+'" '+attrs+'>'+text+'</button>';
  const initialTable=()=>({group:'attack',sort:'points',desc:true});
  let state;
  function reset(){
    state={year:'current',kind:'all',mode:'all',source:'all',page:0,table:initialTable()};
  }
  reset();

  function filtered(c){
    return c.log.filter(m=>(state.year==='all'||m.year===Number(state.year)) &&
      (state.kind==='all'||CLUBS[m.a].kind===state.kind) &&
      (state.mode==='all'||m.mode===state.mode) &&
      (state.source==='all'||!!m.simulated===(state.source==='sim')));
  }
  // Score events carry the original rules' point values, including for transferred players.
  function rowsOf(m,s){
    const id=ids(m)[s], scores=m.individual[s].map(()=>0);
    for(const g of m.goals) if(g.team===id) scores[g.player]+=g.points??POINTS[m.rules||'hybrid'][g.type];
    return m.individual[s].map((r,i)=>{
      const p=player(m,s,i);
      const played=m.goals.filter(g=>g.time>(p.entry||0)&&g.time<=Math.ceil(p.exit??Infinity));
      const against=played.filter(g=>g.team!==id).reduce((a,g)=>a+g.points,0),allowed=played.filter(g=>g.team!==id&&g.type!=='td').length;
      return {fouls:0,yellow:0,red:0,...r,keeper:p.role==='Portiere'||i===0,against,allowed,delta:played.filter(g=>g.team===id).reduce((a,g)=>a+g.points,0)-against,clean:+!against,points:scores[i],name:p.name,number:p.number,role:p.role,uid:p.uid??(id+'/'+p.name)};
    });
  }
  function summarize(matches,side,teamId=null) {
    const total=tally(), roster=new Map();
    const sides=side===null?[0,1]:[side];
    for(const m of matches)for(const s of sides){
      if(teamId!==null&&ids(m)[s]!==teamId)continue;
      for(const row of rowsOf(m,s)){
        if(!roster.has(row.uid)) roster.set(row.uid,{...tally(),games:0,keeper:row.keeper,name:row.name,teams:new Set()});
        const p=roster.get(row.uid);
        p.games++;
        p.teams.add(ids(m)[s]);
        for(const k of fields){p[k]+=row[k];total[k]+=row[k]}
      }
    }
    const players=Array.from(roster.values(),p=>({...p,saveRate:ratio(p.saves,p.saves+p.allowed),accuracy:ratio(p.completed,p.passes),conversion:ratio(p.goal+p.long,p.shots),avg:p.points/p.games}));
    return {total,players};
  }
  function controls(c,hasResults){
    const years=Array.from({length:c.year},(_,i)=>[c.year-i,'Anno '+(c.year-i)]);
    const comps=[...modes,'friendly','testnat'].filter(k=>state.kind==='all'||kindOf(k)===state.kind)
      .map(k=>[k,compName(k,kindOf(k)==='club'?c.club:c.nation)]);
    return '<div class="csControls">'+
      select('csYear','Stagione',[['all','Tutti gli anni'],...years],state.year)+
      select('csKind','Squadra',[['all','Club e nazionale'],['club','Club'],['nation','Nazionale']],state.kind)+
      select('csMode','Competizione',[['all','Tutte le competizioni'],...comps],state.mode)+
      select('csSource','Partite',[['all','Tutte le gare'],['play','Giocate'],['sim','Simulate']],state.source)+
      btn('csv','<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg> CSV','btn secondary','aria-label="Esporta le statistiche delle gare filtrate in CSV" title="Esporta i dati di ogni giocatore per partita" '+(hasResults?'':'disabled'))+'</div>';
  }
  function summary(list){
    const count=k=>list.filter(m=>outcome(m)===k).length;
    const w=count('V'),d=count('N'),n=list.length;
    const f=list.reduce((s,m)=>s+m.score[0],0),a=list.reduce((s,m)=>s+m.score[1],0);
    const kpi=(title,v,note)=>'<div><span>'+title+'</span><b>'+v+'</b><small>'+note+'</small></div>';
    return '<section class="panel csSummary">'+
      kpi('Partite',n,w+' vinte · '+d+' pari · '+(n-w-d)+' perse')+
      kpi('Vittorie',pct(w,n),list.filter(m=>m.score[1]===0).length+' senza subire punti')+
      kpi('Punti fatti',nf(f),nf(f/n)+' per gara')+
      kpi('Punti subiti',nf(a),'Differenza '+(f>a?'+':'')+nf(f-a))+
      '<div><span>Ultime gare</span><div class="csForm">'+list.slice(-5).map(outcomeTag).join('')+'</div><small>La più recente a destra</small></div></section>';
  }
  function compare(totals,legend){
    const [l,r]=totals;
    function bar(label,a,b,values,percent=false) {
      const rate=a+b?100*a/(a+b):50;
      return '<div class="csMetric"><div><b>'+values[0]+'</b>'+label+'<b>'+values[1]+'</b></div><div class="csTrack'+(a+b?'':' csZero')+'"><i style="width:'+rate+'%"></i></div></div>';
    }
    const cells=[
      ['Possesso',l.possession,r.possession,[pct(l.possession,l.possession+r.possession),pct(r.possession,l.possession+r.possession)]],
      ['Tiri',l.shots,r.shots],['Gol',l.goal,r.goal],['Gol da lontano',l.long,r.long],['Mete',l.td,r.td],
      ['Assist',l.assists,r.assists],['Passaggi riusciti',l.completed,r.completed,[l.completed+'/'+l.passes,r.completed+'/'+r.passes]],
      ['Precisione passaggi',ratio(l.completed,l.passes)||0,ratio(r.completed,r.passes)||0,[pct(l.completed,l.passes),pct(r.completed,r.passes)]],
      ['Contrasti',l.tackles,r.tackles],['Parate',l.saves,r.saves],
      ['Tiri convertiti',ratio(l.goal+l.long,l.shots)||0,ratio(r.goal+r.long,r.shots)||0,[pct(l.goal+l.long,l.shots),pct(r.goal+r.long,r.shots)]],
      ['Metri percorsi',l.distance,r.distance]
    ];
    return '<div class="csLegend"><b>'+legend[0]+'</b><b>'+legend[1]+'</b></div><div class="csCompare">'+cells.map(([k,a,b,values])=>bar(k,a,b,values||[nf(a),nf(b)])).join('')+'</div>';
  }
  const value=(p,k)=>{
    if(k==='name')return '<strong>'+esc(p.name)+'</strong>';
    if(p[k]==null)return '–';
    if(k==='seconds'||k==='possession')return fmt(Math.round(p[k]));
    if(k==='delta'&&p[k]>0)return '+'+p[k];
    if(k==='saveRate'||k==='accuracy'||k==='conversion')return Math.round(p[k])+'%';
    return nf(p[k]);
  };
  function table(roster,t,one=false,paging=null){
    const [name,...keys]=groups[t.group];
    const cols=['name',...keys.filter(k=>!one||!['avg','games'].includes(k))];
    const s=t.sort;
    const rows=roster.filter(p=>t.group!=='keepers'||p.keeper).sort((a,b)=>{
      if(a[s]==null||b[s]==null)return Number(a[s]==null)-Number(b[s]==null);
      const alpha=a.name.localeCompare(b.name,'it');
      return ((s==='name'?alpha:a[s]-b[s])*(t.desc?-1:1))||alpha;
    });
    const tabs=Object.entries(groups).map(([k,[title]])=>btn('group:'+k,title,'','aria-pressed="'+(k===t.group)+'"')).join('');
    const heads=cols.map(k=>'<th scope="col" aria-sort="'+(s===k?(t.desc?'descending':'ascending'):'none')+'">'+btn('sort:'+k,labels[k]+(s===k?'<i class="'+(t.desc?'':'csUp')+'"></i>':''),'','title="Ordina per '+labels[k]+'"')+'</th>').join('');
    let body='',footer='';
    if(paging){
      const ranked=rows.map((p,i)=>({p,rank:i+1})).filter(({p})=>norm(p.name).includes(paging.query));
      const count=ranked.length,start=paging.page*PAGE,visible=ranked.slice(start,start+PAGE);
      body=visible.map(({p,rank})=>{
        const teamNames=Array.from(p.teams,id=>esc(CLUBS[id].name)).join(' · ');
        const who='<div class="csPlayerRank"><span>'+rank+'</span><div>'+value(p,'name')+'<small>'+teamNames+'</small></div></div>';
        return '<tr>'+cols.map(k=>'<td class="'+(k===s?'csSorted':'')+'">'+(k==='name'?who:value(p,k))+'</td>').join('')+'</tr>';
      }).join('');
      if(!count)body='<tr><td class="csNoPlayer" colspan="'+cols.length+'">Nessun giocatore trovato.</td></tr>';
      else footer='<div class="pager">'+btn('prev','Precedenti','',start===0?'disabled':'')+'<span aria-live="polite">'+(start+1)+'–'+(start+visible.length)+' di '+count+'</span>'+btn('next','Successivi','',start+PAGE>=count?'disabled':'')+'</div>';
    }else{
      body=rows.map(p=>'<tr>'+cols.map(k=>'<td class="'+(k===s?'csSorted':'')+'">'+value(p,k)+'</td>').join('')+'</tr>').join('');
    }
    const note={cards:'Tre gialli o due nella stessa gara comportano una squalifica. Il rosso diretto vale due gare.',keepers:'Il +/− è la differenza tra punti fatti e subiti in campo, mete comprese. La percentuale di parate esclude le mete. Porta inviolata con zero punti subiti.',attack:'I gol da lontano sono conteggiati a parte. La percentuale sui tiri include entrambi i tipi di gol.',game:'La precisione indica la quota di passaggi riusciti. Possesso e tempo di gioco sono in minuti e secondi. Le distanze sono stimate su un campo di 40 metri.',defense:'La precisione indica la quota di passaggi riusciti. Il tempo di gioco è in minuti e secondi.'};
    return '<div class="csTabs" role="group" aria-label="Tipo di statistiche">'+tabs+'</div><div class="csScroll" tabindex="0" role="region" aria-label="Statistiche dei giocatori, scorri in orizzontale"><table aria-label="'+name+'"><thead><tr>'+heads+'</tr></thead><tbody>'+body+'</tbody></table></div>'+footer+'<p class="note">'+note[t.group]+'</p>';
  }
  function listenTable(el,players,t,one=false,paging=null){
    el.onclick=e=>{
      const hit=e.target.closest('button[data-cs]');
      if(!hit||hit.disabled)return;
      const [a,k]=hit.dataset.cs.split(':');
      if(a==='group'){t.group=k;t.sort=groups[k][1];t.desc=true}
      else if(a==='sort'){t.desc=k===t.sort?!t.desc:k!=='name';t.sort=k}
      else if(paging&&(a==='next'||a==='prev'))paging.page+=a==='next'?1:-1;
      else return;
      if(paging&&(a==='group'||a==='sort'))paging.page=0;
      const left=a==='group'?0:el.querySelector('.csScroll').scrollLeft;
      el.innerHTML=table(players,t,one,paging);
      el.querySelector('.csScroll').scrollLeft=left;
      el.querySelector('[data-cs="'+hit.dataset.cs+'"]').focus({preventScroll:true});
    };
  }
  function history(list) {
    const start=state.page*PAGE, rows=list.slice().reverse().slice(start,start+PAGE);
    const items=rows.map((m,i)=>btn('match:'+(list.length-1-start-i),
      '<span class="csFixture"><span>'+tiny(m.a)+'</span><b>'+m.score.join(' – ')+'</b><span>'+tiny(m.b)+'</span></span>'+
      '<span class="csRound">'+desc(m)+'<small>'+source(m)+' · '+duration(m)+'</small></span>'+outcomeTag(m)+icon('book'),'csResult','title="Apri referto"')).join('');
    return items+(list.length>PAGE?'<div class="pager">'+btn('newer','Più recenti','',start?'':'disabled')+'<span>'+(start+1)+'–'+(start+rows.length)+' di '+list.length+'</span>'+btn('older','Precedenti','',start+PAGE<list.length?'':'disabled')+'</div>':'');
  }
  function render(c){
    if(state.year==='current')state.year=String(c.year);
    const list=filtered(c);
    state.page=Math.max(0,Math.min(state.page,Math.ceil(list.length/PAGE)-1));
    let out=controls(c,list.length);
    if(!list.length){
      out+=c.log.length?empty('scorers','Nessuna gara con questi filtri','Puoi consultare anche le stagioni precedenti.',btn('all','Mostra tutte le gare','btn secondary')):empty('scorers','Il tuo esordio','Gioca o simula la prima partita per vedere le prestazioni della squadra e dei singoli giocatori.');
    }else{
      const home=summarize(list,0),away=summarize(list,1);
      const legend=state.kind==='all'?'Le tue squadre':state.kind==='nation'?'Nazionale':'Club';
      out+=summary(list)+'<section class="panel"><h3>Confronto con gli avversari</h3>'+compare([home.total,away.total],[legend,'Avversari'])+'</section>'+
        '<section class="panel"><h3>Rendimento individuale</h3><div id="csPlayers">'+table(home.players,state.table)+'</div></section>'+
        '<section class="panel"><h3>Risultati e referti</h3><div id="csHistory">'+history(list)+'</div></section>';
    }
    return '<div class="csRoot">'+out+'</div>';
  }
  function bind(c){
    const panel=document.querySelector('#careerPanel'),root=panel?.querySelector('.csRoot');
    if(!root)return;
    const refresh=id=>{
      panel.innerHTML=render(c);
      bind(c);
      if(id)panel.querySelector('#'+id)?.focus({preventScroll:true});
    };
    const list=filtered(c);
    for(const key of ['year','kind','mode','source']){
      const id='cs'+key[0].toUpperCase()+key.slice(1);
      root.querySelector('#'+id).onchange=e=>{
        state[key]=e.target.value;
        if(key==='kind'&&state.mode!=='all'&&state.kind!=='all'&&kindOf(state.mode)!==state.kind)state.mode='all';
        state.page=0;
        refresh(id);
      };
    }
    if(list.length)listenTable(root.querySelector('#csPlayers'),summarize(list,0).players,state.table);
    root.onclick=e=>{
      const hit=e.target.closest('button[data-cs]');
      if(!hit||hit.disabled)return;
      const [a,arg]=hit.dataset.cs.split(':');
      if(a==='all'){reset();state.year='all';refresh()}
      if(a==='match')report(list[+arg]);
      if(a==='csv')download(list);
      if(a==='older'||a==='newer'){
        state.page+=a==='older'?1:-1;
        const h=root.querySelector('#csHistory');
        h.innerHTML=history(list);
        h.scrollIntoView({block:'nearest'});
      }
    };
  }
  function download(list) {
    const rows=[['Anno','Competizione','Turno','Partita','Regole','Squadra','Avversaria','Punti fatti','Punti subiti','Durata (s)','ID','N°','Giocatore','Ruolo','Valore',...fields.map(k=>k==='seconds'?'Tempo (s)':k==='possession'?'Possesso (s)':labels[k])]];
    for (const m of list)for(const side of [0,1]){
      rowsOf(m,side).forEach((r,i)=>{
        const p=player(m,side,i);
        rows.push([m.year,compName(m.mode,m.a),m.label,source(m),ruleName[m.rules]||m.rules,CLUBS[ids(m)[side]].name,CLUBS[ids(m)[1-side]].name,m.score[side],m.score[1-side],m.elapsed,r.uid,r.number,r.name,r.role,p.rating,...fields.map(k=>r[k])]);
      });
    }
    const cell=x=>{
      let value=typeof x==='number'?String(Math.round(x*100)/100).replace('.',','):String(x??'');
      if(/^\s*[=+@-]/.test(value))value="'"+value;
      return '"'+value.replace(/"/g,'""')+'"';
    };
    const csv='\ufeff'+rows.map(row=>row.map(cell).join(';')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='Voltball-statistiche-'+(state.year==='all'?'carriera':'anno-'+state.year)+'.csv';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
  }
  function timeline(m){
    if(!m.goals.length)return '<p>Nessuna segnatura.</p>';
    return '<div class="csEvents">'+m.goals.map(g=>{
      const s=g.team===m.a?0:1,scorer=g.playerName||player(m,s,g.player).name;
      const assist=g.assist==null?'':'<small>Assist di '+esc(player(m,s,g.assist).name)+'</small>';
      return '<div><time>'+fmt(g.time)+'</time>'+crest(g.team)+'<div><strong>'+esc(scorer)+'</strong>'+assist+'</div><span>'+scoreName[g.type]+'</span><b>+'+g.points+'</b></div>';
    }).join('')+'</div>';
  }
  function report(m,live=false){
    const sides=ids(m),agg=sides.map((_,s)=>summarize([m],s)),codes=sides.map(i=>CLUBS[i].code);
    const title=live?outcomeName[outcome(m)]:'Referto';
    const rows=agg.map((a,i)=>'<details class="csRoster"><summary>'+crest(sides[i])+esc(CLUBS[sides[i]].name)+'</summary><div id="csSide'+i+'">'+table(a.players,initialTable(),true)+'</div></details>').join('');
    const info=m.message?'<section class="ccReward'+(m.champion?' ccTrophy':'')+'">'+(m.champion?icon('cup'):'')+'<strong>'+esc(m.message)+'</strong>'+(m.bonus?'<span>+'+nf(m.bonus)+' €</span>':'')+'</section>':'';
    const body='<div class="csReport">'+(m.cheer?Gala.celebration(m.a,m.cheer,m.champion):'')+'<p>'+desc(m)+'</p><div class="finalScore">'+crest(m.a)+codes[0]+'<b>'+m.score.join(' – ')+'</b>'+codes[1]+crest(m.b)+'</div>'+
      (m.total?'<h3>Totale · '+m.total.join(' – ')+'</h3>':'')+(m.pens?'<h3>Rigori · '+m.pens.join(' – ')+'</h3>':'')+(m.ref?'<p>Arbitro · '+esc(m.ref)+'</p>':'')+'<p>'+esc(CLUBS[m.a].name)+' · '+esc(CLUBS[m.b].name)+'</p><p>'+source(m)+' · '+duration(m)+' · '+(ruleName[m.rules]||'Ibrida')+'</p>'+info+
      (m.eloDelta!=null?'<p>Ranking internazionale · '+(m.eloDelta>=0?'+':'')+m.eloDelta.toFixed(2)+' Elo</p>':'')+Bench.events(m.events)+'<h4>Statistiche di squadra</h4>'+compare(agg.map(a=>a.total),codes)+
      '<h4>Giocatori</h4>'+rows+'<h4>Marcatori</h4>'+timeline(m)+'</div>'+
      '<div class="rowButtons">'+(live?prim('exit','Carriera','check'):prim('close','Fatto','check'))+'</div>';
    openBox(title,body,'csReportBox',live);
    agg.forEach((a,i)=>listenTable(document.querySelector('#csSide'+i),a.players,initialTable(),true));
  }
  function rivals(c,k,fixtures){
    const title='Tutti i giocatori',kind=kindOf(k),qual=['world','continental','clubworld'].includes(k);
    const heading='<p class="csCompLabel">'+esc(compName(k,c[kind]))+' · Anno '+esc(c.year)+(qual?' · Qualificazioni incluse':'')+'</p>';
    const completed=fixtures.filter(m=>m?.individual?.[0]?.length&&m.individual[1]?.length);
    if(!completed.length){
      openBox(title,heading+'<p>Le statistiche saranno disponibili dopo la prima gara.</p>','csRivalsBox');
      return;
    }
    const idsPresent=Array.from(new Set(completed.flatMap(ids))).sort((a,b)=>CLUBS[a].name.localeCompare(CLUBS[b].name,'it'));
    const options=[['all',kind==='club'?'Tutti i club':'Tutte le nazionali'],...idsPresent.map(id=>[id,esc(CLUBS[id].name)])];
    const search='<label class="searchBox">'+icon('search')+'<input type="search" autocomplete="off" id="csRivalSearch" placeholder="Cerca giocatore" aria-label="Cerca giocatore"></label>';
    const filters='<div class="csRivalFilters">'+search+select('csRivalTeam','Squadra',options,'all')+'</div>';
    const list='<div id="csRivalTable"></div>';
    const note='<p class="note">La classifica generale somma i risultati di ogni giocatore anche dopo un trasferimento. Scegli una squadra per vedere solo le gare disputate con quella maglia.</p>';
    openBox(title,heading+filters+list+(kind==='club'?note:''),'csRivalsBox');
    const t=initialTable(),paging={page:0,query:''};
    const query=document.querySelector('#csRivalSearch'),team=document.querySelector('#csRivalTeam'),el=document.querySelector('#csRivalTable');
    let roster;
    function draw(recount=false){
      paging.page=0;
      if(recount){
        roster=summarize(completed,null,team.value==='all'?null:Number(team.value)).players;
        listenTable(el,roster,t,false,paging);
      }
      el.innerHTML=table(roster,t,false,paging);
    }
    team.onchange=()=>draw(true);
    query.oninput=()=>{paging.query=norm(query.value);draw()};
    draw(true);
  }
  window.CareerStats={render,bind,report,reset,rivals};
})();
