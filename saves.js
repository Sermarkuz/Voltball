/* One atomic record per slot. Backups keep event identities even if a player changes clubs. */
const CareerStore=(()=>{
  'use strict';
  const prefix='volt.career.1.',slots=[0,1,2,3],cache=[],catalog=[];
  const db=new Promise(resolve=>{
    try{
      const req=indexedDB.open('VoltballCareers',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('career');
      req.onerror=req.onblocked=()=>resolve(null);
      req.onsuccess=()=>resolve(req.result);
    }catch{resolve(null)}
  });
  const pack=c=>JSON.stringify(c,(key,x)=>key==='goals'&&Array.isArray(x)&&x.length?
    x.map(g=>[g.team,g.player,g.type,g.points,g.time,g.assist===undefined?-1:g.assist,g.playerId,g.playerName]):x);
  function unpack(raw,imported=false){
    const c=JSON.parse(raw,(key,x)=>{
      if(imported&&(/^(?:__proto__|prototype|constructor)$/.test(key)||/[<>"\x00-\x1f]/.test(key)||typeof x==='string'&&(/[<>"\x00-\x1f]/.test(x)||x.length>256)))throw Error();
      if(key==='goals'&&Array.isArray(x)&&x.length)return x.map(([team,player,type,points,time,assist,playerId,playerName])=>({team,player,type,points,time,...(assist===-1?{}:{assist}),playerId,playerName}));
      return x;
    });
    if(![0,1].includes(c.offset)||c.version!==1||!Number.isInteger(c.year)||c.year<1||c.year>10000||!['calcio','hybrid','football'].includes(c.rules)||![1,2].includes(c.legs)||![60,120,180,300].includes(c.duration)||!Number.isInteger(c.club)||CLUBS[c.club]?.kind!=='club'||!Number.isInteger(c.nation)||CLUBS[c.nation]?.kind!=='nation'||!Number.isSafeInteger(c.market?.budget)||!Array.isArray(c.market.ledger)||!Array.isArray(c.log)||!Array.isArray(c.history)||!c.data?.slots?.league)throw Error();
    if(imported){
      if(c.suspended){
        const s=c.suspended;
        if(!Array.isArray(s.players)||s.players.length!==10||s.players.some((p,i)=>p.s!==Math.floor(i/5)||p.i!==i%5||!Number.isFinite(p.x)||!Number.isFinite(p.y))||
          !s.players[s.active]||!s.ball||!s.players[s.ball.last]||!Number.isFinite(s.elapsed)||s.elapsed<0||!['ready','play','goal','golden','freekick'].includes(s.phase)||!Array.isArray(s.goals)||s.individual?.length!==2||s.score?.length!==2)throw Error()
      }
      const ids=new Set();
      for(const team of CLUBS){
        const list=Market.roster(c,team.id,true);
        if(list.length<5||list.length>12||list[0].role!=='Portiere')throw Error();
        for(const p of list){if(ids.has(p.uid))throw Error();ids.add(p.uid)}
      }
      if(ids.size!==CLUBS.reduce((n,t)=>n+(t.kind==="club"?8:5),0)||!Market.validSelection(c))throw Error();
      const t=makeTour(c.data);
      for(const k of ['league','cup',(c.year+c.offset)%2?'nations':'world',...Object.keys(c.data.slots)]){
        const s=t.get(k);
        if(!s||s.mode!==k||s.club!==c[kindOf(k)]||s.rules!==c.rules||!Array.isArray(s.rounds)||!Array.isArray(s.tables)||(!s.done&&!t.next(k)))throw Error();
        for(const r of s.rounds)for(const m of r.matches)if(!CLUBS[m.a]||!CLUBS[m.b]||m.a===m.b)throw Error();
      }
      for(const m of c.log)if(![...modes,'friendly','testnat'].includes(m.mode)||m.a!==c[kindOf(m.mode)]||!CLUBS[m.b]||m.lineups?.length!==2||m.individual?.length!==2||m.score?.length!==2||!Array.isArray(m.goals))throw Error();
    }
    return c;
  }
  async function access(id,entry){
    const con=await db;
    if(!con){
      if(entry)localStorage.setItem(prefix+id,JSON.stringify(entry));
      else return JSON.parse(localStorage.getItem(prefix+id)||'null');
    }else return new Promise((ok,no)=>{
      const tx=con.transaction('career',entry?'readwrite':'readonly'),store=tx.objectStore('career');
      const req=entry?store.put(entry,id):store.get(id);
      tx.oncomplete=()=>ok(req.result);
      tx.onerror=tx.onabort=()=>no(tx.error);
    })
  }
  function update(id,entry){
    cache[id]=entry?.raw;
    catalog[id]=entry?.meta;
  }
  // Archive keys are disjoint from slots 0–3. Read just the index at startup.
  const history=[],indexKey='season-index',archivePrefix='season-';
  async function index(){
    const con=await db;
    if(!con)return JSON.parse(localStorage.getItem(prefix+indexKey)||'[]');
    return await new Promise((ok,no)=>{
      const tx=con.transaction('career'),req=tx.objectStore('career').get(indexKey);
      tx.oncomplete=()=>ok(req.result||[]);tx.onabort=tx.onerror=()=>no(tx.error)
    })
  }
  let failure=false;
  const ready=Promise.all([...slots.map(async id=>{
    try{update(id,await access(id))}catch{failure=true}
  }),index().then(list=>history.push(...list)).catch(()=>{failure=true})]);
  function snapshot(c){
    return {meta:{year:c.year,club:c.club,nation:c.nation,count:c.log.length,paused:!!c.suspended,date:Date.now()},raw:pack(c)}
  }
  function write(id,c){
    const entry=snapshot(c);
    return access(id,entry).then(()=>{update(id,entry);failure=false;return true},()=>{failure=true;return false});
  }
  async function archive(c,reason){
    try{
      const entry=snapshot(c),key=archivePrefix+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
      const row={...entry.meta,key,reason,games:c.log.filter(m=>m.year===c.year).length,done:!!c.prizes};
      const con=await db;
      let list;
      if(con)await new Promise((ok,no)=>{
        const tx=con.transaction('career','readwrite'),store=tx.objectStore('career');
        tx.oncomplete=()=>ok();tx.onabort=tx.onerror=()=>no(tx.error);
        const req=store.get(indexKey);
        req.onsuccess=()=>{
          list=[row,...(req.result||[])];
          store.add(entry,key);store.put(list,indexKey)
        }
      });
      else{
        list=[row,...await index()];
        localStorage.setItem(prefix+key,JSON.stringify(entry));
        try{localStorage.setItem(prefix+indexKey,JSON.stringify(list))}
        catch(e){localStorage.removeItem(prefix+key);throw e}
      }
      history.splice(0,history.length,...list);return true
    }catch{failure=true;return false}
  }
  async function retrieve(key){
    if(!history.some(h=>h.key===key))throw Error();
    return unpack((await access(key)).raw)
  }
  function download(c){
    const url=URL.createObjectURL(new Blob([pack(c)],{type:'application/json'})),a=document.createElement('a');
    a.href=url;a.download='Voltball-'+CLUBS[c.club].code+'-'+(2025+c.year)+'-'+(2026+c.year)+'-'+c.log.length+'-gare.json';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),12000);
  }
  return {ready,write,catalog,slots,download,archive,retrieve,history,load:id=>cache[id]?unpack(cache[id]):null,read:raw=>unpack(raw,true),error:()=>failure};
})();
